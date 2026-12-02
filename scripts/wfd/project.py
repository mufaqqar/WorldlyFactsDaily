"""Project layout and lifecycle for WorldlyFactsDaily videos."""

from __future__ import annotations

from dataclasses import dataclass
from pathlib import Path
from typing import Any

from .util import (
    PRODUCTION,
    PUBLIC,
    ROOT,
    WfdError,
    now_iso,
    read_json,
    slugify,
    today,
    write_json,
)

FORMATS = {
    "vertical": (1080, 1920),
    "landscape": (1920, 1080),
    "square": (1080, 1080),
}

FILES = ("research", "script", "storyboard", "spec")


@dataclass(frozen=True)
class Project:
    """A single video project under production/<slug>/."""

    slug: str
    directory: Path

    @property
    def voice_dir(self) -> Path:
        return PUBLIC / "voiceover" / self.slug

    @property
    def captions_dir(self) -> Path:
        return self.voice_dir / "captions"

    @property
    def public_dir(self) -> Path:
        return PUBLIC / self.slug

    @property
    def qa_dir(self) -> Path:
        return self.directory / "qa"

    @property
    def audio_dir(self) -> Path:
        return self.directory / "audio"

    @property
    def assets_manifest(self) -> Path:
        return self.directory / "assets" / "manifest.json"

    def path(self, name: str) -> Path:
        return self.directory / f"{name}.json"

    def exists(self, name: str) -> bool:
        return self.path(name).exists()

    def load(self, name: str, default: Any = None) -> Any:
        if name not in FILES:
            raise WfdError(f"Unknown project file: {name}")
        return read_json(self.path(name), default)

    def save(self, name: str, data: Any) -> Path:
        if name not in FILES:
            raise WfdError(f"Unknown project file: {name}")
        data.setdefault("updated_at", now_iso())
        return write_json(self.path(name), data)

    def ensure(self) -> "Project":
        for directory in (
            self.directory,
            self.directory / "assets",
            self.qa_dir,
            self.audio_dir,
            self.voice_dir,
            self.captions_dir,
            self.public_dir,
        ):
            directory.mkdir(parents=True, exist_ok=True)
        return self

    def require(self, *names: str) -> None:
        missing = [name for name in names if not self.exists(name)]
        if missing:
            raise WfdError(
                f"Project '{self.slug}' is missing "
                + ", ".join(f"production/{self.slug}/{name}.json" for name in missing)
            )


def resolve_project(value: str | Path | None) -> Project:
    """Resolve a slug, project directory, research.json or spec.json path."""
    if value is None:
        candidates = sorted(
            p
            for p in PRODUCTION.iterdir()
            if p.is_dir() and not p.name.startswith(".") and (p / "spec.json").exists()
        ) if PRODUCTION.exists() else []
        if len(candidates) == 1:
            return Project(candidates[0].name, candidates[0])
        raise WfdError("Pass --project <slug|path> (multiple or zero projects found)")

    text = str(value).replace("\\", "/").rstrip("/")
    candidate = Path(text)
    if candidate.suffix == ".json":
        candidate = candidate.parent
    if candidate.is_dir() and (candidate / "spec.json").exists():
        return Project(candidate.name, candidate.resolve())
    if (PRODUCTION / text).is_dir():
        return Project(text, (PRODUCTION / text).resolve())
    if (ROOT / text).is_dir() and (ROOT / text / "spec.json").exists():
        return Project((ROOT / text).name, (ROOT / text).resolve())
    raise WfdError(f"Unknown project: {value}")


def new_project(
    topic: str,
    *,
    slug: str | None = None,
    language: str = "en",
    fmt: str = "vertical",
    provider: str = "edge",
    voice: str | None = None,
    series: str = "WorldlyFactsDaily",
) -> Project:
    slug = slugify(slug or topic)[:64].strip("-")
    if not slug:
        raise WfdError("Could not derive a slug; pass --slug")
    directory = PRODUCTION / slug
    if directory.exists() and any(directory.iterdir()):
        raise WfdError(f"Project already exists: production/{slug}")
    project = Project(slug, directory).ensure()
    width, height = FORMATS.get(fmt, FORMATS["vertical"])
    if voice is None:
        voice = "es-ES-AlvaroNeural" if language.startswith("es") else "en-US-ChristopherNeural"

    research = {
        "topic": topic,
        "slug": slug,
        "language": language,
        "as_of": today(),
        "methodology": "TODO: state the ranking/selection method and reference date.",
        "created_at": now_iso(),
        "sources": [],
        "claims": [],
        "entities": [],
        "conflicts": [],
        "notes": [],
    }
    script = {
        "slug": slug,
        "topic": topic,
        "language": language,
        "title": topic,
        "hook": "TODO: a concrete, surprising opening line.",
        "methodology": "TODO",
        "as_of": today(),
        "scenes": [
            {
                "id": "01-intro",
                "type": "intro",
                "narration": "TODO: 2-3 sentences that set up the question.",
                "heading": topic,
            },
            {
                "id": "02-fact-one",
                "type": "fact",
                "narration": "TODO: one verified fact from research.json.",
                "heading": "TODO",
            },
            {
                "id": "12-outro",
                "type": "outro",
                "narration": "TODO: payoff and follow prompt.",
                "heading": "Which one surprised you?",
            },
        ],
    }
    storyboard = {
        "slug": slug,
        "aspect": fmt,
        "visual_language": {
            "palette": "obsidian / parchment / amber",
            "motion": "slow push-ins, parallax, one idea per scene",
            "captions": True,
        },
        "scenes": [
            {
                "id": scene["id"],
                "intent": "TODO",
                "shot": "TODO (map, archive photo, stat card, timeline)",
                "assets": [],
                "transition": "cut" if scene["type"] != "intro" else "fade",
            }
            for scene in script["scenes"]
        ],
    }
    spec = {
        "slug": slug,
        "title": topic,
        "subtitle": "",
        "hook": script["hook"],
        "language": language,
        "format": fmt,
        "fps": 30,
        "width": width,
        "height": height,
        "series": series,
        "brand": "WORLDLY FACTS",
        "accent": "#E8B44A",
        "asOf": today(),
        "voice": {
            "provider": provider,
            "voice": voice,
            "language": language,
            "rate": "+0%",
            "pitch": "+0Hz",
            "fallbacks": ["edge", "gtts"] if provider != "edge" else ["gtts"],
        },
        "music": "audio/music-billionaires.wav",
        "musicVolume": 0.16,
        "sfx": {"whoosh": "audio/sfx-whoosh.wav", "impact": "audio/sfx-impact.wav"},
        "sources": [],
        "scenes": [
            {
                "id": scene["id"],
                "type": scene["type"],
                "narration": scene["narration"],
                "heading": scene.get("heading", ""),
                "kicker": series,
                "durationHint": 6,
                "audio": f"voiceover/{slug}/{scene['id']}.mp3",
                "captions": [],
            }
            for scene in script["scenes"]
        ],
    }
    project.save("research", research)
    project.save("script", script)
    project.save("storyboard", storyboard)
    project.save("spec", spec)
    write_json(
        project.assets_manifest,
        {"slug": slug, "updated_at": now_iso(), "assets": []},
    )
    return project
