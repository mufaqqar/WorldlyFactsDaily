"""YouTube publishing package: title, description, chapters, tags, thumbnail."""

from __future__ import annotations

import re
from pathlib import Path
from typing import Any

from .audio import scene_timeline
from .project import Project
from .util import OUT, WfdError, human_seconds, write_json

STOPWORDS = {
    "the",
    "a",
    "an",
    "of",
    "in",
    "on",
    "and",
    "or",
    "to",
    "for",
    "with",
    "that",
    "this",
    "is",
    "are",
    "was",
    "were",
    "from",
    "by",
    "at",
    "as",
    "its",
    "it",
    "their",
    "they",
    "you",
    "your",
    "we",
    "our",
    "most",
    "top",
    "world",
    "what",
    "why",
    "how",
    "el",
    "la",
    "los",
    "las",
    "de",
    "del",
    "en",
    "y",
    "o",
    "que",
    "un",
    "una",
    "por",
    "para",
    "con",
    "es",
    "son",
}


def _truncate(value: str, limit: int) -> str:
    value = re.sub(r"\s+", " ", value).strip()
    if len(value) <= limit:
        return value
    cut = value[: limit - 1].rsplit(" ", 1)[0].rstrip(" ,.;:-")
    return cut + "…"


def _hashtag(value: str) -> str:
    cleaned = re.sub(r"[^\w\s]", "", value, flags=re.UNICODE)
    parts = [part for part in cleaned.split() if part]
    if not parts:
        return ""
    return "#" + "".join(part[:1].upper() + part[1:] for part in parts[:4])


def _keywords(spec: dict[str, Any], research: dict[str, Any]) -> list[str]:
    text = " ".join(
        [
            str(spec.get("title") or ""),
            str(spec.get("subtitle") or ""),
            " ".join(str(scene.get("heading") or "") for scene in spec.get("scenes", [])),
            " ".join(str(entity.get("name") or entity.get("label") or "") for entity in research.get("entities", [])),
        ]
    )
    words = re.findall(r"[A-Za-zÀ-ÿ][A-Za-zÀ-ÿ0-9'-]{2,}", text)
    counts: dict[str, int] = {}
    for word in words:
        key = word.lower().strip("'-")
        if len(key) < 3 or key in STOPWORDS:
            continue
        counts[key] = counts.get(key, 0) + 1
    ranked = sorted(counts, key=lambda item: (-counts[item], item))
    base = [
        "documentary",
        "world facts",
        "explainer",
        "ranking",
        "educational video",
    ]
    if spec.get("language", "en").startswith("es"):
        base = ["documental", "datos del mundo", "ranking", "explicación", "educación"]
    return list(dict.fromkeys(base + ranked))[:30]


def _chapters(spec: dict[str, Any]) -> list[dict[str, Any]]:
    timeline = scene_timeline(spec)
    entries = []
    cursor = 0
    for index, scene in enumerate(spec.get("scenes", [])):
        entry = timeline[index] if index < len(timeline) else {"startMs": cursor}
        start_ms = int(entry["startMs"])
        cursor = start_ms
        heading = str(scene.get("heading") or scene.get("type") or f"Scene {index + 1}")
        heading = heading.strip().rstrip(".")
        if not heading:
            continue
        entries.append(
            {
                "startMs": start_ms,
                "time": human_seconds(start_ms),
                "label": _truncate(heading, 48),
            }
        )
    return entries


def build_seo(project: Project, *, language: str | None = None) -> dict[str, Any]:
    spec = project.load("spec")
    if not spec:
        raise WfdError(f"Missing spec for {project.slug}")
    research = project.load("research") or {}
    language = (language or spec.get("language") or "en")[:2]
    spanish = language == "es"

    raw_title = str((spec.get("seo") or {}).get("title") or spec.get("title") or "").strip()
    if not raw_title:
        raise WfdError("Spec has no title")
    series = str(spec.get("series") or "WorldlyFactsDaily")
    title = raw_title
    if len(title) < 46:
        suffix = f" | {series}"
        if len(title) + len(suffix) <= 70:
            title += suffix
    title = _truncate(title, 70)

    hook = str((spec.get("seo") or {}).get("hook") or spec.get("hook") or "").strip()
    as_of = str(spec.get("asOf") or research.get("as_of") or "")
    methodology = str(research.get("methodology") or "").strip()
    if methodology.startswith("TODO"):
        methodology = ""

    chapters = _chapters(spec)
    description_lines = []
    if hook and not hook.startswith("TODO"):
        description_lines.append(hook)
        description_lines.append("")
    if methodology:
        description_lines.append(methodology)
        description_lines.append("")
    description_lines.append(
        f"{'Datos actualizados a' if spanish else 'Data as of'}: {as_of}."
        if as_of
        else ""
    )
    if chapters:
        description_lines.append("")
        description_lines.append("CAPÍTULOS:" if spanish else "CHAPTERS:")
        for chapter in chapters:
            description_lines.append(f"{chapter['time']} {chapter['label']}")
    sources = spec.get("sources") or [
        {"label": source.get("title"), "url": source.get("url")}
        for source in research.get("sources", [])
    ][:6]
    if sources:
        description_lines.append("")
        description_lines.append("FUENTES / SOURCES:" if spanish else "SOURCES:")
        for source in sources[:6]:
            label = str(source.get("label") or source.get("title") or "Source").strip()
            url = str(source.get("url") or "").strip()
            description_lines.append(f"{label}: {url}" if url else label)

    hashtags = []
    for candidate in [
        "WorldlyFacts",
        "Documentary" if not spanish else "Documental",
        "WorldFacts" if not spanish else "DatosCuriosos",
        series,
        raw_title,
    ]:
        tag = _hashtag(candidate)
        if tag and tag.lower() not in {item.lower() for item in hashtags}:
            hashtags.append(tag)
    hashtags = hashtags[:5]
    description_lines.append("")
    description_lines.append(" ".join(hashtags))
    description = "\n".join(line for line in description_lines if line is not None).strip()

    keywords = _keywords(spec, research)
    if spanish:
        thumbnail_headline = _truncate(raw_title, 34)
        thumbnail_subline = "Datos que no sabías"
        thumbnail_prompt = (
            "Editorial documentary thumbnail, dramatic side-lit archival map and a single "
            "bold oversized Spanish headline, obsidian background, amber rim light, high "
            "contrast, no logos, no real-person likeness, 16:9 safe area."
        )
    else:
        thumbnail_headline = _truncate(raw_title, 34)
        thumbnail_subline = "The facts behind the ranking"
        thumbnail_prompt = (
            "Editorial documentary thumbnail, dramatic side-lit archival map with one "
            "illuminated country, bold condensed headline, obsidian background, amber rim "
            "light, subtle film grain, high contrast, no logos, no real-person likeness, "
            "16:9 safe area."
        )

    thumbnail = {
        "headline": thumbnail_headline,
        "subline": thumbnail_subline,
        "visual": "Map + one hero archive image; left-weighted subject, right side for text."
        if not spanish
        else "Mapa + una imagen de archivo; sujeto a la izquierda, texto a la derecha.",
        "prompt": thumbnail_prompt,
    }
    seo = {
        "slug": project.slug,
        "language": language,
        "title": title,
        "titleAlternatives": [
            _truncate(f"{raw_title} — {series}", 70),
            _truncate(f"{hook} {raw_title}" if hook else raw_title, 70),
        ],
        "description": description,
        "chapters": chapters,
        "hashtags": hashtags,
        "keywords": keywords,
        "thumbnail": thumbnail,
        "asOf": as_of,
        "sources": sources,
        "category": "Education" if not spanish else "Educación",
        "madeForKids": False,
    }
    return seo


def write_seo(project: Project, seo: dict[str, Any]) -> tuple[Path, Path]:
    project_json = project.directory / "seo.json"
    write_json(project_json, seo)
    OUT.mkdir(parents=True, exist_ok=True)
    metadata = OUT / f"{project.slug}-metadata.txt"
    lines = [
        f"TITLE: {seo['title']}",
        "",
        "ALTERNATIVE TITLES:",
        *[f"- {item}" for item in seo.get("titleAlternatives", [])],
        "",
        "DESCRIPTION:",
        seo.get("description", ""),
        "",
        "HASHTAGS:",
        " ".join(seo.get("hashtags", [])),
        "",
        "KEYWORDS:",
        ", ".join(seo.get("keywords", [])),
        "",
        "THUMBNAIL CONCEPT:",
        f"Headline: {seo['thumbnail']['headline']}",
        f"Subline: {seo['thumbnail']['subline']}",
        f"Visual: {seo['thumbnail']['visual']}",
        f"Prompt: {seo['thumbnail']['prompt']}",
        "",
        f"CATEGORY: {seo['category']}",
        f"DATA AS OF: {seo.get('asOf') or 'unknown'}",
        f"MADE FOR KIDS: {seo['madeForKids']}",
        "",
    ]
    metadata.write_text("\n".join(lines), encoding="utf-8")
    return project_json, metadata
