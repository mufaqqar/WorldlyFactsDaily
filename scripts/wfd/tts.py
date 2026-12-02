"""Provider-based text-to-speech with caching, fallback and word timings.

Providers
---------
edge        Microsoft Edge neural voices (free, default, word boundaries)
openai      OpenAI Speech API (paid)
elevenlabs  ElevenLabs (paid)
google      Google Cloud Text-to-Speech (paid)
gtts        Google Translate endpoint (free, unofficial, emergency fallback)

Keys are read from the environment / `.env` and are never logged. Every
generation is cached by a hash of the spoken text, voice and settings, so a
re-render of an unchanged script costs nothing.
"""

from __future__ import annotations

import asyncio
import base64
import json
import math
from datetime import datetime, timezone
import re
import shutil
import urllib.error
import urllib.parse
import urllib.request
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

from .captions import estimate_word_timings, normalize_words, words_from_edge_boundaries
from .project import Project
from .util import (
    CACHE,
    WfdError,
    audio_duration_ms,
    clamp,
    eleven_key,
    env_value,
    public_path,
    public_relative,
    read_json,
    sha256_text,
    write_json,
)

CACHE_VERSION = "tts-v1"
PROVIDER_KIND = {
    "edge": "free",
    "gtts": "free-unofficial",
    "openai": "paid",
    "elevenlabs": "paid",
    "google": "paid",
}

DEFAULT_VOICES = {
    "edge": {"en": "en-US-ChristopherNeural", "es": "es-ES-AlvaroNeural"},
    "openai": {"en": "onyx", "es": "alloy"},
    "elevenlabs": {"en": "pNInz6obpgDQGcFmaJgB", "es": "pNInz6obpgDQGcFmaJgB"},
    "google": {"en": "en-US-Neural2-D", "es": "es-ES-Neural2-B"},
    "gtts": {"en": "en", "es": "es"},
}
OPENAI_VOICES = {
    "alloy",
    "ash",
    "ballad",
    "coral",
    "echo",
    "fable",
    "onyx",
    "nova",
    "sage",
    "shimmer",
    "verse",
    "marin",
    "cedar",
}
DEFAULT_FALLBACKS = ["edge", "gtts"]


class TTSError(RuntimeError):
    pass


class ProviderUnavailable(TTSError):
    pass


@dataclass
class VoicePreset:
    provider: str = "edge"
    voice: str = ""
    language: str = "en"
    model: str | None = None
    rate: str = "+0%"
    pitch: str = "+0Hz"
    volume: str = "+0%"
    style: float | None = None
    stability: float | None = None
    similarity_boost: float | None = None
    speaker_boost: bool = True
    instructions: str | None = None
    fallbacks: list[str] = field(default_factory=list)

    @classmethod
    def from_dict(cls, data: dict[str, Any] | None) -> "VoicePreset":
        data = data or {}
        provider = _normalize_provider(str(data.get("provider") or "edge"))
        language = str(data.get("language") or "en")
        voice = _valid_voice(provider, language, str(data.get("voice") or ""))
        fallbacks = data.get("fallbacks")
        if not isinstance(fallbacks, list):
            fallbacks = DEFAULT_FALLBACKS if provider != "edge" else ["gtts"]
        return cls(
            provider=provider,
            voice=voice,
            language=language,
            model=data.get("model"),
            rate=str(data.get("rate") or "+0%"),
            pitch=str(data.get("pitch") or "+0Hz"),
            volume=str(data.get("volume") or "+0%"),
            style=_optional_float(data.get("style")),
            stability=_optional_float(data.get("stability")),
            similarity_boost=_optional_float(data.get("similarity_boost")),
            speaker_boost=bool(data.get("speaker_boost", True)),
            instructions=data.get("instructions"),
            fallbacks=[_normalize_provider(str(item)) for item in fallbacks if item],
        )

    def as_dict(self) -> dict[str, Any]:
        return {
            "provider": self.provider,
            "voice": self.voice,
            "language": self.language,
            "model": self.model,
            "rate": self.rate,
            "pitch": self.pitch,
            "volume": self.volume,
            "style": self.style,
            "stability": self.stability,
            "similarity_boost": self.similarity_boost,
            "speaker_boost": self.speaker_boost,
            "instructions": self.instructions,
            "fallbacks": self.fallbacks,
        }


@dataclass
class TTSResult:
    audio: Path
    audio_relative: str
    provider: str
    voice: str
    duration_ms: int
    words: list[dict[str, Any]]
    cache_hit: bool = False
    warnings: list[str] = field(default_factory=list)


def _normalize_provider(value: str) -> str:
    value = value.strip().lower()
    aliases = {
        "eleven": "elevenlabs",
        "elevenlabs": "elevenlabs",
        "eleven_labs": "elevenlabs",
        "googlecloud": "google",
        "google_cloud": "google",
        "gtss": "gtts",
    }
    return aliases.get(value, value)


def _optional_float(value: Any) -> float | None:
    if value is None or value == "":
        return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def _valid_voice(provider: str, language: str, voice: str) -> str:
    default = DEFAULT_VOICES.get(provider, DEFAULT_VOICES["edge"]).get(
        language[:2], DEFAULT_VOICES[provider]["en"] if provider in DEFAULT_VOICES else "en-US-ChristopherNeural"
    )
    voice = voice.strip()
    if not voice:
        return default
    if provider == "edge" and "Neural" not in voice:
        return default
    if provider == "openai" and voice.lower() not in OPENAI_VOICES:
        return default
    if provider == "elevenlabs" and ("Neural" in voice or "-" in voice):
        return default
    if provider == "google" and not re.fullmatch(r"[a-z]{2,3}-[A-Z]{2}-[A-Za-z0-9-]+", voice):
        return default
    if provider == "gtts" and not re.fullmatch(r"[a-z]{2,3}(-[A-Z]{2})?", voice):
        return default
    return voice


def _rate_percent(value: str) -> int:
    match = re.search(r"([+-]?\d+(?:\.\d+)?)\s*%", value or "")
    return int(round(float(match.group(1)))) if match else 0


def _rate_speed(value: str) -> float:
    return clamp(1.0 + _rate_percent(value) / 100.0, 0.25, 4.0)


def _pitch_hz(value: str) -> float:
    match = re.search(r"([+-]?\d+(?:\.\d+)?)\s*Hz", value or "")
    return float(match.group(1)) if match else 0.0


def _volume_db(value: str) -> float:
    percent = _rate_percent(value)
    return clamp(20.0 * math.log10(max(0.01, 1.0 + percent / 100.0)), -10.0, 10.0)


def _language_code(language: str, voice: str) -> str:
    parts = voice.split("-")
    if len(parts) >= 2 and len(parts[0]) == 2:
        return f"{parts[0]}-{parts[1]}"
    return "es-ES" if language.startswith("es") else "en-US"


def apply_pronunciation(
    text: str, dictionary: dict[str, str] | list[dict[str, str]] | None
) -> tuple[str, list[dict[str, str]]]:
    """Replace spoken forms without changing the caption text.

    Dictionary keys are matched as whole words/phrases, case-insensitively,
    longest first. Returns the spoken text and the replacements actually used.
    """
    if not dictionary:
        return text, []
    if isinstance(dictionary, list):
        pairs = [
            (str(item.get("term") or ""), str(item.get("say") or ""))
            for item in dictionary
            if isinstance(item, dict)
        ]
    else:
        pairs = [(str(key), str(value)) for key, value in dictionary.items()]
    pairs = [(key, value) for key, value in pairs if key.strip() and value.strip()]
    pairs.sort(key=lambda pair: len(pair[0]), reverse=True)
    spoken = text
    used: list[dict[str, str]] = []
    for term, say in pairs:
        pattern = re.compile(r"(?<![\w-])" + re.escape(term) + r"(?![\w-])", re.IGNORECASE)
        if pattern.search(spoken):
            spoken = pattern.sub(say, spoken)
            used.append({"term": term, "say": say})
    return spoken, used


def _cache_key(preset: VoicePreset, spoken_text: str, original_text: str = "") -> str:
    payload = {
        "version": CACHE_VERSION,
        "original_text": original_text,
        "provider": preset.provider,
        "voice": preset.voice,
        "model": preset.model,
        "language": preset.language,
        "text": spoken_text,
        "rate": preset.rate,
        "pitch": preset.pitch,
        "volume": preset.volume,
        "style": preset.style,
        "stability": preset.stability,
        "similarity_boost": preset.similarity_boost,
        "speaker_boost": preset.speaker_boost,
        "instructions": preset.instructions,
    }
    return sha256_text(json.dumps(payload, sort_keys=True, ensure_ascii=False))


def _http_bytes(
    request: urllib.request.Request, timeout: int = 180, provider: str = "tts"
) -> bytes:
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return response.read()
    except urllib.error.HTTPError as error:
        body = error.read(600).decode("utf-8", "replace")
        body = re.sub(r"(key|token|authorization)[\"']?\s*[:=]\s*[\"']?[^\"'\s,}]+", r"\1=***", body, flags=re.I)
        raise TTSError(f"{provider} HTTP {error.code}: {body.strip()[:300]}") from error
    except urllib.error.URLError as error:
        raise TTSError(f"{provider} network error: {error.reason}") from error


def _post_json(
    url: str,
    payload: dict[str, Any],
    headers: dict[str, str] | None = None,
    timeout: int = 180,
    provider: str = "tts",
) -> bytes:
    request = urllib.request.Request(
        url,
        data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Accept": "audio/mpeg, application/json",
            "User-Agent": "WorldlyFactsDaily/1.0",
            **(headers or {}),
        },
        method="POST",
    )
    return _http_bytes(request, timeout=timeout, provider=provider)


async def _edge_provider(
    spoken_text: str, preset: VoicePreset, destination: Path
) -> list[dict[str, Any]]:
    try:
        import edge_tts  # type: ignore
    except ImportError as error:
        raise ProviderUnavailable("edge-tts is not installed (pip install edge-tts)") from error

    communicate = edge_tts.Communicate(
        spoken_text,
        preset.voice,
        rate=preset.rate,
        volume=preset.volume,
        pitch=preset.pitch,
        boundary="WordBoundary",
    )
    audio = bytearray()
    events: list[dict[str, Any]] = []
    async for chunk in communicate.stream():
        if chunk.get("type") == "audio":
            audio.extend(chunk.get("data") or b"")
        elif chunk.get("type") in {"WordBoundary", "SentenceBoundary"}:
            events.append(chunk)
    if not audio:
        raise TTSError("edge-tts returned no audio")
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(bytes(audio))
    duration = audio_duration_ms(destination)
    return words_from_edge_boundaries(events, spoken_text, duration)


async def _openai_provider(
    spoken_text: str, preset: VoicePreset, destination: Path
) -> list[dict[str, Any]]:
    key = env_value("OPENAI_API_KEY")
    if not key:
        raise ProviderUnavailable("OPENAI_API_KEY is not set")
    model = preset.model or env_value("OPENAI_TTS_MODEL") or "gpt-4o-mini-tts"
    payload: dict[str, Any] = {
        "model": model,
        "voice": preset.voice,
        "input": spoken_text[:4000],
        "response_format": "mp3",
    }
    if preset.instructions:
        payload["instructions"] = preset.instructions
    speed = _rate_speed(preset.rate)
    if abs(speed - 1.0) > 0.01:
        payload["speed"] = round(speed, 3)
    data = _post_json(
        "https://api.openai.com/v1/audio/speech",
        payload,
        {"Authorization": f"Bearer {key}"},
        timeout=240,
        provider="openai",
    )
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(data)
    duration = audio_duration_ms(destination)
    return estimate_word_timings(spoken_text, duration, preset.language)


async def _eleven_provider(
    spoken_text: str, preset: VoicePreset, destination: Path
) -> list[dict[str, Any]]:
    key = eleven_key()
    if not key:
        raise ProviderUnavailable("no ElevenLabs key found (ELEVENLABS_API_KEY / ELEVEN*)")
    model = preset.model or "eleven_multilingual_v2"
    settings: dict[str, Any] = {
        "stability": preset.stability if preset.stability is not None else 0.42,
        "similarity_boost": preset.similarity_boost
        if preset.similarity_boost is not None
        else 0.82,
        "style": preset.style if preset.style is not None else 0.28,
        "use_speaker_boost": preset.speaker_boost,
        "speed": round(_rate_speed(preset.rate), 3),
    }
    voice = preset.voice or DEFAULT_VOICES["elevenlabs"]["en"]
    data = _post_json(
        f"https://api.elevenlabs.io/v1/text-to-speech/{urllib.parse.quote(voice)}",
        {"text": spoken_text, "model_id": model, "voice_settings": settings},
        {"xi-api-key": key},
        timeout=240,
        provider="elevenlabs",
    )
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(data)
    duration = audio_duration_ms(destination)
    return estimate_word_timings(spoken_text, duration, preset.language)


async def _google_provider(
    spoken_text: str, preset: VoicePreset, destination: Path
) -> list[dict[str, Any]]:
    key = env_value("GOOGLE_TTS_API_KEY")
    token = env_value("GOOGLE_TTS_ACCESS_TOKEN")
    if not key and not token:
        raise ProviderUnavailable(
            "GOOGLE_TTS_API_KEY or GOOGLE_TTS_ACCESS_TOKEN is not set"
        )
    language_code = _language_code(preset.language, preset.voice)
    payload = {
        "input": {"text": spoken_text[:4800]},
        "voice": {"languageCode": language_code, "name": preset.voice},
        "audioConfig": {
            "audioEncoding": "MP3",
            "speakingRate": round(_rate_speed(preset.rate), 3),
            "pitch": round(_pitch_hz(preset.pitch), 2),
            "volumeGainDb": round(_volume_db(preset.volume), 2),
            "sampleRateHertz": 48000,
        },
    }
    url = "https://texttospeech.googleapis.com/v1/text:synthesize"
    headers = {}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    else:
        url += "?key=" + urllib.parse.quote(key or "")
    raw = _post_json(url, payload, headers, timeout=240, provider="google")
    try:
        audio_b64 = json.loads(raw.decode("utf-8"))["audioContent"]
    except (KeyError, json.JSONDecodeError) as error:
        raise TTSError("google returned no audioContent") from error
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(base64.b64decode(audio_b64))
    duration = audio_duration_ms(destination)
    return estimate_word_timings(spoken_text, duration, preset.language)


def _gtts_provider_sync(
    spoken_text: str, preset: VoicePreset, destination: Path
) -> list[dict[str, Any]]:
    chunks: list[str] = []
    current = ""
    for word in spoken_text.split():
        candidate = f"{current} {word}".strip()
        if len(candidate) > 170 and current:
            chunks.append(current)
            current = word
        else:
            current = candidate
    if current:
        chunks.append(current)
    language = preset.voice if re.fullmatch(r"[a-z]{2,3}(-[A-Z]{2})?", preset.voice) else preset.language[:2]
    audio = bytearray()
    for chunk in chunks:
        url = (
            "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob"
            f"&tl={urllib.parse.quote(language)}&q={urllib.parse.quote(chunk)}"
        )
        request = urllib.request.Request(
            url,
            headers={
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
                "Accept": "audio/mpeg,*/*",
            },
        )
        audio.extend(_http_bytes(request, timeout=60, provider="gtts"))
    if not audio:
        raise TTSError("gtts returned no audio")
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(bytes(audio))
    duration = audio_duration_ms(destination)
    return estimate_word_timings(spoken_text, duration, preset.language)


async def _synthesize_one(
    spoken_text: str, preset: VoicePreset, destination: Path
) -> list[dict[str, Any]]:
    if preset.provider == "edge":
        return await _edge_provider(spoken_text, preset, destination)
    if preset.provider == "openai":
        return await _openai_provider(spoken_text, preset, destination)
    if preset.provider == "elevenlabs":
        return await _eleven_provider(spoken_text, preset, destination)
    if preset.provider == "google":
        return await _google_provider(spoken_text, preset, destination)
    if preset.provider == "gtts":
        return await asyncio.to_thread(_gtts_provider_sync, spoken_text, preset, destination)
    raise ProviderUnavailable(f"Unknown TTS provider: {preset.provider}")


def _read_cache(key: str) -> dict[str, Any] | None:
    directory = CACHE / "tts"
    mp3 = directory / f"{key}.mp3"
    meta = directory / f"{key}.json"
    if not mp3.exists() or not meta.exists():
        return None
    try:
        data = read_json(meta)
    except (OSError, json.JSONDecodeError):
        return None
    if not isinstance(data, dict) or not data.get("duration_ms"):
        return None
    data["cache_path"] = str(mp3)
    return data


def synthesize_text(
    text: str,
    preset: VoicePreset,
    destination: Path,
    *,
    pronunciation: dict[str, str] | list[dict[str, str]] | None = None,
    force: bool = False,
) -> TTSResult:
    """Synthesize one line of narration, with cache and provider fallback."""
    if not (text or "").strip():
        raise WfdError("Cannot synthesize empty narration")
    spoken_text, replacements = apply_pronunciation(text, pronunciation)
    chain = [preset.provider] + [
        item for item in preset.fallbacks + DEFAULT_FALLBACKS if item != preset.provider
    ]
    seen: set[str] = set()
    chain = [item for item in chain if not (item in seen or seen.add(item))]
    warnings: list[str] = []
    last_error: Exception | None = None
    for provider in chain:
        if provider not in PROVIDER_KIND:
            warnings.append(f"skipped unknown provider '{provider}'")
            continue
        active = VoicePreset.from_dict(
            {
                **preset.as_dict(),
                "provider": provider,
                "voice": _valid_voice(provider, preset.language, preset.voice)
                if provider == preset.provider
                else "",
                "fallbacks": [],
            }
        )
        key = _cache_key(active, spoken_text, text)
        cached = None if force else _read_cache(key)
        if cached:
            destination.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(cached["cache_path"], destination)
            return TTSResult(
                audio=destination,
                audio_relative=public_relative(destination),
                provider=str(cached.get("provider", provider)),
                voice=str(cached.get("voice", active.voice)),
                duration_ms=int(cached["duration_ms"]),
                words=normalize_words(
                    cached.get("words") or [], int(cached["duration_ms"])
                )
                or estimate_word_timings(
                    spoken_text, int(cached["duration_ms"]), preset.language
                ),
                cache_hit=True,
                warnings=warnings,
            )

        temporary = destination.with_suffix(destination.suffix + ".part")
        try:
            words = asyncio.run(_synthesize_one(spoken_text, active, temporary))
            duration = audio_duration_ms(temporary)
            words = normalize_words(words, duration) or estimate_word_timings(
                text if replacements else spoken_text, duration, preset.language
            )
            if replacements:
                # Captions must show the original spelling, not the phonetic
                # respelling used by the voice. Keep the audio as spoken and
                # approximate timings against the original text.
                words = estimate_word_timings(text, duration, preset.language)
            destination.parent.mkdir(parents=True, exist_ok=True)
            temporary.replace(destination)
            cache_dir = CACHE / "tts"
            cache_dir.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(destination, cache_dir / f"{key}.mp3")
            write_json(
                cache_dir / f"{key}.json",
                {
                    "provider": provider,
                    "voice": active.voice,
                    "duration_ms": duration,
                    "words": words,
                    "spoken_text": spoken_text,
                    "replacements": replacements,
                    "original_text": text,
                    "created_at": datetime.now(timezone.utc).isoformat(),
                },
            )
            if provider != preset.provider:
                warnings.append(
                    f"fell back from {preset.provider} to {provider}"
                )
            return TTSResult(
                audio=destination,
                audio_relative=public_relative(destination),
                provider=provider,
                voice=active.voice,
                duration_ms=duration,
                words=words,
                warnings=warnings,
            )
        except Exception as error:  # noqa: BLE001 - fallback chain must continue
            last_error = error
            warnings.append(f"{provider} failed: {error}")
            if temporary.exists():
                temporary.unlink(missing_ok=True)
    raise WfdError(
        "All TTS providers failed for this line: "
        + "; ".join(warnings[-4:])
        + (f" (last error: {last_error})" if last_error else "")
    )


def synthesize_project(
    project: Project,
    *,
    force: bool = False,
    only: set[str] | None = None,
    provider: str | None = None,
    voice: str | None = None,
    dry_run: bool = False,
) -> list[dict[str, Any]]:
    """Generate scene narration, embed word timings into spec.json."""
    spec = project.load("spec")
    if not spec:
        raise WfdError(f"Missing spec for {project.slug}")
    voice_data = dict(spec.get("voice") or {})
    if provider:
        voice_data["provider"] = provider
    if voice:
        voice_data["voice"] = voice
    preset = VoicePreset.from_dict(voice_data)
    pronunciation = spec.get("pronunciation")
    pronunciation_file = project.directory / "pronunciation.json"
    if pronunciation is None and pronunciation_file.exists():
        pronunciation = read_json(pronunciation_file)
    if pronunciation is not None and not isinstance(pronunciation, (dict, list)):
        raise WfdError("pronunciation.json must be an object or an array of {term, say}")

    results: list[dict[str, Any]] = []
    scenes = spec.get("scenes", [])
    for index, scene in enumerate(scenes):
        if only and scene.get("id") not in only:
            continue
        narration = str(scene.get("narration") or "")
        if not narration.strip():
            raise WfdError(f"Scene {scene.get('id')} has no narration")
        relative = str(
            scene.get("audio") or f"voiceover/{project.slug}/{scene.get('id')}.mp3"
        )
        destination = public_path(relative)
        entry = {
            "id": scene.get("id"),
            "index": index + 1,
            "audio": relative,
            "provider": preset.provider,
            "voice": preset.voice,
            "status": "planned" if dry_run else "ok",
        }
        if dry_run:
            results.append(entry)
            continue
        result = synthesize_text(
            narration,
            preset,
            destination,
            pronunciation=pronunciation,
            force=force,
        )
        scene["audio"] = result.audio_relative
        scene["durationMs"] = result.duration_ms
        scene["captions"] = result.words
        scene["narrationHash"] = sha256_text(
            json.dumps(
                {
                    "text": narration,
                    "provider": result.provider,
                    "voice": result.voice,
                },
                sort_keys=True,
                ensure_ascii=False,
            )
        )
        entry.update(
            {
                "provider": result.provider,
                "voice": result.voice,
                "durationMs": result.duration_ms,
                "words": len(result.words),
                "cache": result.cache_hit,
                "warnings": result.warnings,
            }
        )
        from .captions import write_captions

        write_captions(
            result.words,
            project.captions_dir / str(scene.get("id")),
            language=str(spec.get("language") or "en"),
            duration_ms=result.duration_ms,
        )
        results.append(entry)
        cache_label = "cache" if result.cache_hit else "new"
        print(
            f"  [{entry['index']:02d}] {entry['id']:<22} "
            f"{result.provider:<10} {result.duration_ms / 1000:6.2f}s  {cache_label}"
        )

    if not dry_run:
        spec["voice"] = preset.as_dict()
        project.save("spec", spec)
    return results
