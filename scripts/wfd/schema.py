"""Schema validation for research, scripts and render specs.

The validators return explicit errors with JSON paths so an agent can fix the
artifact without guessing. They are deliberately strict about source
attribution and narration, because those are the two things that most often
break a documentary at render time.
"""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any
from urllib.parse import urlparse

SCENE_TYPES = {
    "intro",
    "fact",
    "map",
    "timeline",
    "stats",
    "quote",
    "comparison",
    "ranking",
    "outro",
}
FORMATS = {
    "vertical": (1080, 1920),
    "landscape": (1920, 1080),
    "square": (1080, 1080),
}
LANGUAGES = {"en", "es"}
CLAIM_STATUS = {"verified", "conflicting", "unverified"}
URL_RE = re.compile(r"^https?://[^\s]+$", re.IGNORECASE)


@dataclass
class SchemaReport:
    kind: str
    errors: list[str] = field(default_factory=list)
    warnings: list[str] = field(default_factory=list)

    @property
    def ok(self) -> bool:
        return not self.errors

    def merge(self, other: "SchemaReport") -> "SchemaReport":
        self.errors.extend(other.errors)
        self.warnings.extend(other.warnings)
        return self

    def as_dict(self) -> dict[str, Any]:
        return {
            "kind": self.kind,
            "ok": self.ok,
            "errors": self.errors,
            "warnings": self.warnings,
        }

    def raise_if_invalid(self) -> None:
        if self.errors:
            raise ValueError("\n".join(self.errors))


def _is_text(value: Any) -> bool:
    return isinstance(value, str) and bool(value.strip())


def _is_url(value: Any) -> bool:
    return isinstance(value, str) and bool(URL_RE.match(value.strip()))


def _words(value: Any) -> int:
    return len(re.findall(r"\S+", value or "")) if isinstance(value, str) else 0


def _minutes(value: Any) -> float | None:
    if not isinstance(value, str) or not value:
        return None
    match = re.match(r"^(\d+):([0-5]\d)$", value.strip())
    if not match:
        return None
    return int(match.group(1)) + int(match.group(2)) / 60


def validate_research(data: Any) -> SchemaReport:
    report = SchemaReport("research")
    if not isinstance(data, dict):
        report.errors.append("research: root must be an object")
        return report

    for key in ("topic", "as_of", "methodology"):
        if not _is_text(data.get(key)):
            report.errors.append(f"research.{key}: required non-empty string")

    as_of = data.get("as_of")
    if _is_text(as_of) and not re.match(r"^\d{4}-\d{2}-\d{2}$", as_of):
        report.errors.append("research.as_of: expected YYYY-MM-DD")

    sources = data.get("sources")
    if not isinstance(sources, list):
        report.errors.append("research.sources: required array")
        sources = []
    source_ids: set[str] = set()
    for index, source in enumerate(sources):
        path = f"research.sources[{index}]"
        if not isinstance(source, dict):
            report.errors.append(f"{path}: must be an object")
            continue
        sid = source.get("id")
        if not _is_text(sid):
            report.errors.append(f"{path}.id: required")
        elif sid in source_ids:
            report.errors.append(f"{path}.id: duplicate '{sid}'")
        else:
            source_ids.add(sid)
        for key in ("title", "url", "accessed"):
            if not _is_text(source.get(key)):
                report.errors.append(f"{path}.{key}: required")
        if _is_text(source.get("url")) and not _is_url(source.get("url")):
            report.errors.append(f"{path}.url: must start with http:// or https://")
        if not _is_text(source.get("publisher")):
            report.warnings.append(f"{path}.publisher: recommended (who published it?)")

    claims = data.get("claims", [])
    if not isinstance(claims, list):
        report.errors.append("research.claims: must be an array")
        claims = []
    claim_ids: set[str] = set()
    for index, claim in enumerate(claims):
        path = f"research.claims[{index}]"
        if not isinstance(claim, dict):
            report.errors.append(f"{path}: must be an object")
            continue
        cid = claim.get("id")
        if not _is_text(cid):
            report.errors.append(f"{path}.id: required")
        elif cid in claim_ids:
            report.errors.append(f"{path}.id: duplicate '{cid}'")
        else:
            claim_ids.add(cid)
        for key in ("text", "status"):
            if not _is_text(claim.get(key)):
                report.errors.append(f"{path}.{key}: required")
        status = claim.get("status")
        if _is_text(status) and status not in CLAIM_STATUS:
            report.errors.append(
                f"{path}.status: must be one of {sorted(CLAIM_STATUS)}"
            )
        source_refs = claim.get("source_ids", [])
        if not isinstance(source_refs, list) or not all(
            isinstance(ref, str) for ref in source_refs
        ):
            report.errors.append(f"{path}.source_ids: must be an array of strings")
            source_refs = []
        for ref in source_refs:
            if ref not in source_ids:
                report.errors.append(f"{path}.source_ids: unknown source '{ref}'")
        if status == "verified" and not source_refs:
            report.errors.append(
                f"{path}: verified claim needs at least one source_id"
            )
        if status in {"verified", "conflicting"} and len(source_refs) < 2:
            report.warnings.append(
                f"{path}: only one source; corroborate with a second independent source"
            )
        value = claim.get("value")
        if value is not None and not isinstance(value, (str, int, float, bool)):
            report.errors.append(f"{path}.value: must be scalar")
        if not _is_text(claim.get("reference_date")) and status in {
            "verified",
            "conflicting",
        }:
            report.warnings.append(
                f"{path}.reference_date: recommended (the data's actual date)"
            )

    conflicts = data.get("conflicts", [])
    if not isinstance(conflicts, list):
        report.errors.append("research.conflicts: must be an array")
    else:
        for index, conflict in enumerate(conflicts):
            path = f"research.conflicts[{index}]"
            if not isinstance(conflict, dict):
                report.errors.append(f"{path}: must be an object")
                continue
            for key in ("topic", "detail"):
                if not _is_text(conflict.get(key)):
                    report.errors.append(f"{path}.{key}: required")
            refs = conflict.get("source_ids", [])
            if not isinstance(refs, list) or not refs:
                report.warnings.append(f"{path}.source_ids: record both sides")

    if not sources:
        report.warnings.append("research.sources: empty; a documentary needs sources")
    return report


def validate_script(data: Any, *, allow_placeholder: bool = False) -> SchemaReport:
    report = SchemaReport("script")
    if not isinstance(data, dict):
        report.errors.append("script: root must be an object")
        return report

    for key in ("slug", "title", "language", "hook"):
        if not _is_text(data.get(key)):
            report.errors.append(f"script.{key}: required non-empty string")
    if _is_text(data.get("language")) and data["language"][:2] not in LANGUAGES:
        report.warnings.append(
            f"script.language: '{data['language']}' has no tuned caption/voice preset"
        )
    hook_words = _words(data.get("hook"))
    if hook_words and not 6 <= hook_words <= 45:
        report.warnings.append(
            f"script.hook: {hook_words} words; aim for 8-30 for a short"
        )
    if not allow_placeholder and "TODO" in (data.get("hook") or ""):
        report.errors.append("script.hook: replace the TODO placeholder")

    scenes = data.get("scenes")
    if not isinstance(scenes, list) or not scenes:
        report.errors.append("script.scenes: required non-empty array")
        return report

    seen: set[str] = set()
    total_words = 0
    for index, scene in enumerate(scenes):
        path = f"script.scenes[{index}]"
        if not isinstance(scene, dict):
            report.errors.append(f"{path}: must be an object")
            continue
        sid = scene.get("id")
        if not _is_text(sid):
            report.errors.append(f"{path}.id: required")
        elif sid in seen:
            report.errors.append(f"{path}.id: duplicate '{sid}'")
        else:
            seen.add(sid)
        if scene.get("type") not in SCENE_TYPES:
            report.errors.append(
                f"{path}.type: must be one of {sorted(SCENE_TYPES)}"
            )
        narration = scene.get("narration")
        if not _is_text(narration):
            report.errors.append(f"{path}.narration: required")
        else:
            words = _words(narration)
            total_words += words
            if words > 190:
                report.warnings.append(
                    f"{path}.narration: {words} words is long for one scene"
                )
            if not allow_placeholder and "TODO" in narration:
                report.errors.append(f"{path}.narration: replace the TODO placeholder")
        if not _is_text(scene.get("heading")) and scene.get("type") != "quote":
            report.warnings.append(f"{path}.heading: recommended for on-screen text")

    if total_words and total_words / 2.6 > 90:
        report.warnings.append(
            f"script: ~{total_words} words ≈ {total_words / 2.6:.0f}s at 156 wpm; "
            "short-form should usually stay under 90s"
        )
    return report


def validate_spec(data: Any, *, allow_missing_audio: bool = False) -> SchemaReport:
    report = SchemaReport("spec")
    if not isinstance(data, dict):
        report.errors.append("spec: root must be an object")
        return report

    for key in ("slug", "title", "language", "format"):
        if not _is_text(data.get(key)):
            report.errors.append(f"spec.{key}: required non-empty string")
    fmt = data.get("format")
    if _is_text(fmt) and fmt not in FORMATS:
        report.errors.append(f"spec.format: must be one of {sorted(FORMATS)}")
    expected = FORMATS.get(fmt) if fmt in FORMATS else None
    width, height = data.get("width"), data.get("height")
    if expected and (width, height) != expected:
        if width is None and height is None:
            report.warnings.append(
                f"spec.width/height: omitted; template will use {expected[0]}x{expected[1]}"
            )
        else:
            report.errors.append(
                f"spec.width/height: {fmt} must be {expected[0]}x{expected[1]}"
            )
    fps = data.get("fps", 30)
    if not isinstance(fps, int) or fps < 12 or fps > 60:
        report.errors.append("spec.fps: integer between 12 and 60")

    scenes = data.get("scenes")
    if not isinstance(scenes, list) or not scenes:
        report.errors.append("spec.scenes: required non-empty array")
        return report

    seen: set[str] = set()
    for index, scene in enumerate(scenes):
        path = f"spec.scenes[{index}]"
        if not isinstance(scene, dict):
            report.errors.append(f"{path}: must be an object")
            continue
        sid = scene.get("id")
        if not _is_text(sid):
            report.errors.append(f"{path}.id: required")
        elif sid in seen:
            report.errors.append(f"{path}.id: duplicate '{sid}'")
        else:
            seen.add(sid)
        if scene.get("type") not in SCENE_TYPES:
            report.errors.append(f"{path}.type: must be one of {sorted(SCENE_TYPES)}")
        if not _is_text(scene.get("narration")):
            report.errors.append(f"{path}.narration: required")
        audio = scene.get("audio")
        if not allow_missing_audio and not _is_text(audio):
            report.errors.append(
                f"{path}.audio: required (run scripts/voiceover.py first)"
            )
        duration = scene.get("durationMs")
        if audio and duration is not None and (
            not isinstance(duration, (int, float)) or duration <= 0
        ):
            report.errors.append(f"{path}.durationMs: must be a positive number")

        stats = scene.get("stats", [])
        if stats is not None and not isinstance(stats, list):
            report.errors.append(f"{path}.stats: must be an array")
        elif isinstance(stats, list):
            for j, stat in enumerate(stats):
                if not isinstance(stat, dict) or not _is_text(stat.get("label")):
                    report.errors.append(f"{path}.stats[{j}].label: required")

        map_spec = scene.get("map")
        if map_spec is not None:
            if not isinstance(map_spec, dict):
                report.errors.append(f"{path}.map: must be an object")
            else:
                markers = map_spec.get("markers", [])
                if not isinstance(markers, list) or not markers:
                    report.warnings.append(f"{path}.map.markers: empty map")
                for j, marker in enumerate(markers if isinstance(markers, list) else []):
                    if not isinstance(marker, dict):
                        report.errors.append(f"{path}.map.markers[{j}]: must be an object")
                        continue
                    for key in ("label", "lat", "lon"):
                        if marker.get(key) is None:
                            report.errors.append(
                                f"{path}.map.markers[{j}].{key}: required"
                            )
                    lat, lon = marker.get("lat"), marker.get("lon")
                    if isinstance(lat, (int, float)) and not -90 <= lat <= 90:
                        report.errors.append(f"{path}.map.markers[{j}].lat: out of range")
                    if isinstance(lon, (int, float)) and not -180 <= lon <= 180:
                        report.errors.append(f"{path}.map.markers[{j}].lon: out of range")

        timeline = scene.get("timeline")
        if timeline is not None and not isinstance(timeline, list):
            report.errors.append(f"{path}.timeline: must be an array")
        elif isinstance(timeline, list):
            for j, event in enumerate(timeline):
                if not isinstance(event, dict):
                    report.errors.append(f"{path}.timeline[{j}]: must be an object")
                    continue
                for key in ("year", "title"):
                    if not _is_text(event.get(key)):
                        report.errors.append(f"{path}.timeline[{j}].{key}: required")

        comparison = scene.get("comparison")
        if comparison is not None:
            if not isinstance(comparison, dict):
                report.errors.append(f"{path}.comparison: must be an object")
            else:
                for side in ("left", "right"):
                    value = comparison.get(side)
                    if not isinstance(value, dict) or not _is_text(value.get("label")):
                        report.errors.append(
                            f"{path}.comparison.{side}.label: required"
                        )

        captions = scene.get("captions", [])
        if captions is not None:
            if not isinstance(captions, list):
                report.errors.append(f"{path}.captions: must be an array of words")
            else:
                previous_end = -1
                for j, word in enumerate(captions):
                    if not isinstance(word, dict) or not _is_text(word.get("text")):
                        report.errors.append(f"{path}.captions[{j}].text: required")
                        continue
                    start, end = word.get("startMs"), word.get("endMs")
                    if not isinstance(start, (int, float)) or not isinstance(
                        end, (int, float)
                    ):
                        report.errors.append(
                            f"{path}.captions[{j}]: startMs/endMs required"
                        )
                        continue
                    if end <= start:
                        report.errors.append(
                            f"{path}.captions[{j}]: endMs must be greater than startMs"
                        )
                    if start < previous_end - 1:
                        report.warnings.append(
                            f"{path}.captions[{j}]: overlaps the previous word"
                        )
                    previous_end = max(previous_end, end)

    sources = data.get("sources", [])
    if sources is None or not isinstance(sources, list):
        report.errors.append("spec.sources: must be an array")
    else:
        for index, source in enumerate(sources):
            if not isinstance(source, dict) or not _is_text(source.get("label")):
                report.errors.append(f"spec.sources[{index}].label: required")
            elif not _is_text(source.get("url")):
                report.warnings.append(f"spec.sources[{index}].url: recommended")

    if not data.get("asOf"):
        report.warnings.append("spec.asOf: add the data reference date to the HUD")

    intro = [s for s in scenes if isinstance(s, dict) and s.get("type") == "intro"]
    outro = [s for s in scenes if isinstance(s, dict) and s.get("type") == "outro"]
    if not intro:
        report.errors.append("spec.scenes: at least one intro scene is required")
    if not outro:
        report.warnings.append("spec.scenes: no outro scene; add a payoff/CTA")
    return report


def validate_project(project: Any, *, allow_missing_audio: bool = False) -> SchemaReport:
    report = SchemaReport("project")
    research = project.load("research")
    script = project.load("script")
    spec = project.load("spec")
    if research is None:
        report.errors.append("production/<slug>/research.json: missing")
    else:
        report.merge(validate_research(research))
    if script is None:
        report.errors.append("production/<slug>/script.json: missing")
    else:
        report.merge(validate_script(script))
    if spec is None:
        report.errors.append("production/<slug>/spec.json: missing")
    else:
        report.merge(validate_spec(spec, allow_missing_audio=allow_missing_audio))
    return report


def load_and_validate(path: Path, kind: str) -> SchemaReport:
    import json

    try:
        data = json.loads(Path(path).read_text(encoding="utf-8"))
    except FileNotFoundError:
        return SchemaReport(kind, [f"{path}: file not found"])
    except json.JSONDecodeError as error:
        return SchemaReport(kind, [f"{path}: invalid JSON ({error})"])
    if kind == "research":
        return validate_research(data)
    if kind == "script":
        return validate_script(data)
    if kind == "spec":
        return validate_spec(data)
    return SchemaReport(kind, [f"Unknown schema kind: {kind}"])
