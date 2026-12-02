"""Word-level captions: timings, cue building, SRT/VTT/Remotion output."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any, Iterable

from .util import WfdError, write_json

TOKEN_RE = re.compile(r"\S+")
SENTENCE_END = re.compile(r"[.!?…]$")
CLAUSE_END = re.compile(r"[,;:—–-]$")

CAPTION_LIMITS = {
    "en": {"max_chars": 42, "max_words": 9, "max_duration_ms": 3200},
    "es": {"max_chars": 38, "max_words": 9, "max_duration_ms": 3200},
}


def _clean_token(value: str) -> str:
    return re.sub(r"^[^\w'’-]+|[^\w'’%.-]+$", "", value, flags=re.UNICODE)


def estimate_word_timings(
    text: str, duration_ms: int, language: str = "en"
) -> list[dict[str, Any]]:
    """Deterministic fallback timing when a provider has no word boundaries.

    Weights favour longer words and add a small pause after punctuation. This is
    not a substitute for forced alignment, but it produces captions that stay in
    sync within a scene and never overlap.
    """
    tokens = TOKEN_RE.findall(text or "")
    if not tokens:
        return []
    duration_ms = max(1, int(duration_ms))
    weights: list[float] = []
    for token in tokens:
        clean = _clean_token(token)
        weight = max(2.0, len(clean) * 0.95 + 1.0)
        if SENTENCE_END.search(token):
            weight += 3.0
        elif CLAUSE_END.search(token):
            weight += 1.4
        if clean.isupper() and len(clean) > 1:
            weight += len(clean) * 0.25
        weights.append(weight)
    total = sum(weights)
    words: list[dict[str, Any]] = []
    cursor = 0.0
    for index, token in enumerate(tokens):
        share = weights[index] / total
        start = cursor
        end = cursor + share * duration_ms
        cursor = end
        words.append(
            {
                "text": token,
                "startMs": int(round(start)),
                "endMs": int(round(end)),
                "estimated": True,
            }
        )
    words[-1]["endMs"] = duration_ms
    return normalize_words(words, duration_ms)


def words_from_edge_boundaries(
    events: Iterable[dict[str, Any]], text: str, duration_ms: int
) -> list[dict[str, Any]]:
    """Convert edge-tts WordBoundary events (100 ns units) to milliseconds."""
    words: list[dict[str, Any]] = []
    for event in events:
        word = str(event.get("text") or "").strip()
        if not word:
            continue
        try:
            offset = int(event.get("offset") or 0) / 10_000
            length = int(event.get("duration") or 0) / 10_000
        except (TypeError, ValueError):
            continue
        words.append(
            {
                "text": word,
                "startMs": int(round(offset)),
                "endMs": int(round(offset + length)),
            }
        )
    if len(words) < 2:
        return estimate_word_timings(text, duration_ms)
    return normalize_words(words, duration_ms)


def normalize_words(
    words: Iterable[dict[str, Any]], duration_ms: int
) -> list[dict[str, Any]]:
    cleaned: list[dict[str, Any]] = []
    for word in words:
        if not isinstance(word, dict):
            continue
        text = str(word.get("text") or "").strip()
        if not text:
            continue
        try:
            start = max(0, int(round(float(word.get("startMs", 0)))))
            end = max(start + 1, int(round(float(word.get("endMs", start + 1)))))
        except (TypeError, ValueError):
            continue
        cleaned.append(
            {
                "text": text,
                "startMs": min(start, max(0, duration_ms - 1)),
                "endMs": min(end, duration_ms),
                **({"estimated": True} if word.get("estimated") else {}),
            }
        )
    cleaned.sort(key=lambda item: (item["startMs"], item["endMs"]))
    for index, word in enumerate(cleaned):
        if index and word["startMs"] < cleaned[index - 1]["endMs"]:
            cleaned[index - 1]["endMs"] = word["startMs"]
        if word["endMs"] <= word["startMs"]:
            word["endMs"] = word["startMs"] + 1
    if cleaned:
        cleaned[-1]["endMs"] = max(cleaned[-1]["endMs"], duration_ms)
    return cleaned


def build_cues(
    words: list[dict[str, Any]], language: str = "en"
) -> list[dict[str, Any]]:
    limits = CAPTION_LIMITS.get(language[:2], CAPTION_LIMITS["en"])
    max_chars = limits["max_chars"]
    max_words = limits["max_words"]
    max_duration = limits["max_duration_ms"]

    cues: list[dict[str, Any]] = []
    current: list[dict[str, Any]] = []

    def flush() -> None:
        nonlocal current
        if not current:
            return
        text = " ".join(word["text"] for word in current).strip()
        cues.append(
            {
                "text": text,
                "startMs": current[0]["startMs"],
                "endMs": current[-1]["endMs"],
                "words": current,
            }
        )
        current = []

    for word in words:
        if not current:
            current = [word]
            continue
        candidate_text = " ".join([w["text"] for w in current] + [word["text"]])
        duration = word["endMs"] - current[0]["startMs"]
        clause_break = bool(CLAUSE_END.search(current[-1]["text"])) and len(
            " ".join(w["text"] for w in current)
        ) >= 14
        if (
            len(candidate_text) > max_chars
            or len(current) >= max_words
            or duration > max_duration
            or clause_break
        ):
            flush()
            current = [word]
        else:
            current.append(word)
    flush()

    for index, cue in enumerate(cues):
        if index + 1 < len(cues):
            cue["endMs"] = max(cue["startMs"] + 1, min(cue["endMs"], cues[index + 1]["startMs"]))
    return cues


def _time(ms: int, separator: str = ",") -> str:
    ms = max(0, int(ms))
    hours, remainder = divmod(ms, 3_600_000)
    minutes, remainder = divmod(remainder, 60_000)
    seconds, millis = divmod(remainder, 1_000)
    return f"{hours:02d}:{minutes:02d}:{seconds:02d}{separator}{millis:03d}"


def cues_to_srt(cues: list[dict[str, Any]]) -> str:
    blocks = []
    for index, cue in enumerate(cues, start=1):
        blocks.append(
            f"{index}\n{_time(cue['startMs'])} --> {_time(cue['endMs'])}\n"
            f"{cue['text']}\n"
        )
    return "\n".join(blocks)


def cues_to_vtt(cues: list[dict[str, Any]]) -> str:
    blocks = ["WEBVTT\n"]
    for cue in cues:
        blocks.append(
            f"{_time(cue['startMs'], '.')} --> {_time(cue['endMs'], '.')}\n"
            f"{cue['text']}\n"
        )
    return "\n".join(blocks)


def write_captions(
    words: list[dict[str, Any]],
    base_path: Path | str,
    *,
    language: str = "en",
    duration_ms: int | None = None,
) -> dict[str, Any]:
    base = Path(base_path)
    base.parent.mkdir(parents=True, exist_ok=True)
    cues = build_cues(words, language)
    payload = {
        "language": language,
        "durationMs": duration_ms,
        "words": words,
        "cues": cues,
    }
    write_json(base.with_suffix(".json"), payload)
    base.with_suffix(".srt").write_text(cues_to_srt(cues), encoding="utf-8")
    base.with_suffix(".vtt").write_text(cues_to_vtt(cues), encoding="utf-8")
    return payload


def read_caption_file(path: Path | str) -> dict[str, Any]:
    path = Path(path)
    if not path.exists():
        raise WfdError(f"Caption file not found: {path}")
    return json.loads(path.read_text(encoding="utf-8"))


def merge_scene_words(
    scenes: list[dict[str, Any]], scene_durations_ms: list[int], gap_ms: int = 0
) -> list[dict[str, Any]]:
    merged: list[dict[str, Any]] = []
    offset = 0
    for scene, duration in zip(scenes, scene_durations_ms):
        for word in scene.get("captions", []):
            merged.append(
                {
                    **word,
                    "startMs": int(word["startMs"]) + offset,
                    "endMs": int(word["endMs"]) + offset,
                    "sceneId": scene.get("id"),
                }
            )
        offset += duration + gap_ms
    return merged


def word_count_in_duration(
    words: list[dict[str, Any]], duration_ms: int
) -> dict[str, float]:
    if not words or duration_ms <= 0:
        return {"wpm": 0.0, "coverage": 0.0}
    spoken = sum(w["endMs"] - w["startMs"] for w in words)
    return {
        "wpm": len(words) / (duration_ms / 60_000),
        "coverage": spoken / duration_ms,
    }


def write_project_captions(project: Any, *, only: set[str] | None = None) -> dict[str, Any]:
    """Write per-scene and full-length captions for a project.

    Missing word timings are estimated from the declared scene duration so a
    silent placeholder still gets a reviewable caption track; the QA gate warns
    about missing narration separately.
    """
    spec = project.load("spec")
    if not spec:
        raise WfdError(f"Missing spec for {project.slug}")
    language = str(spec.get("language") or "en")
    written = []
    for scene in spec.get("scenes", []):
        scene_id = str(scene.get("id") or "scene")
        if only and scene_id not in only:
            continue
        words = scene.get("captions") or []
        duration = int(scene.get("durationMs") or 0)
        if not duration:
            duration = int(float(scene.get("durationHint") or 5) * 1000)
        if not words and scene.get("narration"):
            words = estimate_word_timings(
                str(scene["narration"]), duration, language
            )
            scene["captions"] = words
        if words:
            payload = write_captions(
                words,
                project.captions_dir / scene_id,
                language=language,
                duration_ms=duration or None,
            )
            written.append(
                {
                    "id": scene_id,
                    "cues": len(payload["cues"]),
                    "words": len(payload["words"]),
                    "estimated": bool(words and words[0].get("estimated")),
                }
            )
    durations = [int(scene.get("durationMs") or 0) for scene in spec.get("scenes", [])]
    merged = merge_scene_words(spec.get("scenes", []), durations, gap_ms=250)
    full = write_captions(
        merged,
        project.captions_dir / f"full.{language}",
        language=language,
        duration_ms=sum(durations) + 250 * max(0, len(durations) - 1),
    )
    write_json(
        project.directory / "captions.json",
        {
            "language": language,
            "scenes": written,
            "full": {
                "cues": len(full["cues"]),
                "words": len(full["words"]),
                "srt": str(project.captions_dir / f"full.{language}.srt"),
                "vtt": str(project.captions_dir / f"full.{language}.vtt"),
            },
        },
    )
    project.save("spec", spec)
    return {
        "language": language,
        "scenes": written,
        "cues": len(full["cues"]),
        "words": len(full["words"]),
        "srt": project.captions_dir / f"full.{language}.srt",
        "vtt": project.captions_dir / f"full.{language}.vtt",
    }

