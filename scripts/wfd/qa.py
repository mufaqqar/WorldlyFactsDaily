"""Pre-render and post-render quality gates.

The gate is deliberately opinionated: missing narration, missing sources,
duplicate or unlicensed images, clipped audio and caption drift are errors or
warnings that must be resolved before a video is published.
"""

from __future__ import annotations

import json
import re
import shutil
import subprocess
from pathlib import Path
from typing import Any

from .audio import analyze_audio, scene_timeline, total_duration_ms
from .captions import build_cues, word_count_in_duration
from .project import Project
from .research import check_research
from .schema import validate_project, validate_research, validate_spec
from .util import (
    OUT,
    WfdError,
    ffmpeg_bin,
    filter_available,
    now_iso,
    public_path,
    probe,
    run,
    temp_dir,
    write_json,
)

SHARED_PREFIXES = ("flags/", "audio/", "data/", "fonts/")


def _image_dimensions(path: Path) -> tuple[int, int] | None:
    try:
        from PIL import Image  # type: ignore

        with Image.open(path) as image:
            return image.size
    except Exception:  # noqa: BLE001 - QA should report, not crash
        return None


def _dhash(path: Path) -> str | None:
    try:
        from PIL import Image  # type: ignore

        with Image.open(path) as image:
            small = image.convert("L").resize((9, 8), Image.Resampling.LANCZOS)
            pixels = list(small.getdata())
    except Exception:  # noqa: BLE001
        return None
    bits = []
    for row in range(8):
        for column in range(8):
            left = pixels[row * 9 + column]
            right = pixels[row * 9 + column + 1]
            bits.append("1" if left > right else "0")
    return "".join(bits)


def _image_mean(path: Path) -> float | None:
    try:
        from PIL import Image, ImageStat  # type: ignore

        with Image.open(path) as image:
            return float(sum(ImageStat.Stat(image.convert("L")).mean))
    except Exception:  # noqa: BLE001
        return None


def _collect_images(spec: dict[str, Any]) -> list[tuple[str, str]]:
    images: list[tuple[str, str]] = []

    def add(scene_id: str, value: Any) -> None:
        if isinstance(value, str) and value.strip():
            images.append((scene_id, value.strip()))
        elif isinstance(value, list):
            for item in value:
                if isinstance(item, str) and item.strip():
                    images.append((scene_id, item.strip()))

    add("cover", spec.get("cover"))
    for scene in spec.get("scenes", []):
        scene_id = str(scene.get("id") or "scene")
        add(scene_id, scene.get("image"))
        add(scene_id, scene.get("images"))
        comparison = scene.get("comparison") or {}
        for side in ("left", "right"):
            add(scene_id, (comparison.get(side) or {}).get("image"))
    return images


def check_assets(project: Project, spec: dict[str, Any]) -> tuple[list[str], list[str], list[dict[str, Any]]]:
    errors: list[str] = []
    warnings: list[str] = []
    checks: list[dict[str, Any]] = []
    manifest = {}
    if project.assets_manifest.exists():
        try:
            manifest = json.loads(project.assets_manifest.read_text(encoding="utf-8"))
        except json.JSONDecodeError:
            warnings.append("assets/manifest.json is not valid JSON")
    manifest_assets = {
        str(item.get("path", "")).replace("\\", "/"): item
        for item in manifest.get("assets", [])
        if isinstance(item, dict)
    }

    images = _collect_images(spec)
    seen: dict[str, str] = {}
    for scene_id, relative in images:
        if relative.startswith(("http://", "https://")):
            warnings.append(f"{scene_id}: remote image not checked locally: {relative}")
            continue
        path = public_path(relative)
        if not path.exists():
            errors.append(f"{scene_id}: image missing: public/{relative}")
            checks.append({"check": "asset", "scene": scene_id, "path": relative, "ok": False})
            continue
        size = path.stat().st_size
        dimensions = _image_dimensions(path)
        entry: dict[str, Any] = {
            "check": "asset",
            "scene": scene_id,
            "path": relative,
            "bytes": size,
            "dimensions": dimensions,
            "ok": size > 8_000,
        }
        if size <= 8_000:
            errors.append(f"{scene_id}: image is suspiciously small ({size} bytes): {relative}")
        if dimensions:
            width, height = dimensions
            ratio = width / max(1, height)
            entry["aspect"] = round(ratio, 3)
            if min(width, height) < 480:
                warnings.append(
                    f"{scene_id}: low-resolution image {width}x{height}: {relative}"
                )
            if ratio < 0.35 or ratio > 3.2:
                warnings.append(
                    f"{scene_id}: extreme aspect ratio {width}x{height}: {relative}"
                )
        digest = _dhash(path)
        if digest:
            if digest in seen:
                errors.append(
                    f"{scene_id}: duplicate image of {seen[digest]} (perceptual hash)"
                )
            else:
                seen[digest] = relative
        if relative not in manifest_assets and not relative.startswith(SHARED_PREFIXES):
            warnings.append(
                f"{scene_id}: no license/source entry in assets/manifest.json: {relative}"
            )
        else:
            asset = manifest_assets.get(relative, {})
            if not asset.get("license"):
                warnings.append(f"{scene_id}: manifest entry has no license: {relative}")
            if not asset.get("source"):
                warnings.append(f"{scene_id}: manifest entry has no source URL: {relative}")
            scene_ids = asset.get("sceneIds") or asset.get("scenes") or []
            if scene_ids and scene_id not in scene_ids and scene_id != "cover":
                warnings.append(
                    f"{scene_id}: manifest entry is assigned to {scene_ids}, not this scene"
                )
        checks.append(entry)
    return errors, warnings, checks


def check_audio(project: Project, spec: dict[str, Any]) -> tuple[list[str], list[str], list[dict[str, Any]]]:
    errors: list[str] = []
    warnings: list[str] = []
    checks: list[dict[str, Any]] = []
    language = str(spec.get("language") or "en")
    for scene in spec.get("scenes", []):
        scene_id = scene.get("id")
        relative = scene.get("audio")
        if not relative:
            errors.append(f"{scene_id}: no narration audio; run scripts/voiceover.py")
            checks.append({"check": "audio", "scene": scene_id, "ok": False, "error": "missing"})
            continue
        path = public_path(str(relative))
        if not path.exists():
            errors.append(f"{scene_id}: narration missing: public/{relative}")
            checks.append({"check": "audio", "scene": scene_id, "ok": False, "error": "file missing"})
            continue
        try:
            analysis = analyze_audio(path)
        except Exception as error:  # noqa: BLE001
            errors.append(f"{scene_id}: could not analyse audio: {error}")
            continue
        duration = int(analysis.get("duration_ms") or 0)
        declared = scene.get("durationMs")
        if declared and abs(int(declared) - duration) > 180:
            warnings.append(
                f"{scene_id}: spec duration {declared}ms differs from file {duration}ms"
            )
        if duration < 500:
            errors.append(f"{scene_id}: narration is shorter than 0.5s")
        silence = float(analysis.get("silence_ratio") or 0)
        if silence > 0.85:
            errors.append(f"{scene_id}: {silence:.0%} silence; narration may be empty")
        elif silence > 0.55:
            warnings.append(f"{scene_id}: {silence:.0%} silence; check pacing")
        peak = analysis.get("max_db")
        if isinstance(peak, (int, float)):
            if peak > -0.1:
                errors.append(f"{scene_id}: audio clips at {peak:.1f} dB")
            elif peak > -1.0:
                warnings.append(f"{scene_id}: peaks at {peak:.1f} dB; leave headroom")
        words = scene.get("captions") or []
        if not words:
            warnings.append(f"{scene_id}: no word timings; captions will be unavailable")
        else:
            word_report = word_count_in_duration(words, duration)
            if word_report["wpm"] > 215:
                warnings.append(
                    f"{scene_id}: {word_report['wpm']:.0f} wpm is very fast; tighten the script"
                )
            elif 0 < word_report["wpm"] < 80:
                warnings.append(
                    f"{scene_id}: {word_report['wpm']:.0f} wpm is very slow; add visual breathing room"
                )
            last_end = max(int(word.get("endMs", 0)) for word in words)
            if last_end > duration + 120:
                warnings.append(
                    f"{scene_id}: last caption ends at {last_end}ms, beyond audio ({duration}ms)"
                )
            cues = build_cues(words, language)
            for index in range(1, len(cues)):
                if cues[index]["startMs"] < cues[index - 1]["endMs"] - 1:
                    warnings.append(f"{scene_id}: caption cue {index} overlaps the previous cue")
                    break
            checks.append(
                {
                    "check": "audio",
                    "scene": scene_id,
                    "ok": True,
                    "duration_ms": duration,
                    "silence_ratio": silence,
                    "peak_db": peak,
                    "wpm": round(word_report["wpm"], 1),
                    "cues": len(cues),
                }
            )
    return errors, warnings, checks


def check_text(spec: dict[str, Any]) -> tuple[list[str], list[str], list[dict[str, Any]]]:
    errors: list[str] = []
    warnings: list[str] = []
    checks: list[dict[str, Any]] = []
    title = str(spec.get("title") or "")
    if not 8 <= len(title) <= 90:
        warnings.append(f"title length is {len(title)}; aim for 8-90 characters")
    vertical = spec.get("format") == "vertical"
    for scene in spec.get("scenes", []):
        scene_id = scene.get("id")
        heading = str(scene.get("heading") or "")
        body = str(scene.get("body") or "")
        subtitle = str(scene.get("subtitle") or "")
        friendly = 32 if vertical else 52
        if len(heading) > friendly * 2:
            warnings.append(
                f"{scene_id}: heading is {len(heading)} chars; may overflow two lines"
            )
        if len(body) > (150 if vertical else 240):
            warnings.append(f"{scene_id}: body copy is long; consider splitting the scene")
        if len(subtitle) > (120 if vertical else 180):
            warnings.append(f"{scene_id}: subtitle is long for a lower third")
        checks.append(
            {
                "check": "text",
                "scene": scene_id,
                "heading_chars": len(heading),
                "body_chars": len(body),
            }
        )
    if title and spec.get("format") == "vertical" and len(title) > 56:
        warnings.append("vertical title may need three lines; preview the intro still")
    return errors, warnings, checks


def _frame_positions(spec: dict[str, Any]) -> list[int]:
    timeline = scene_timeline(spec)
    if not timeline:
        return [30]
    indices = sorted(
        {
            0,
            max(0, len(timeline) // 2),
            max(0, len(timeline) - 2),
            len(timeline) - 1,
        }
    )
    frames = []
    for index in indices:
        entry = timeline[index]
        # Sample mid-scene so word-stagger reveals have finished, but early
        # enough that in-scene animations are still representative.
        offset = min(90, max(30, entry["frames"] // 2))
        frames.append(entry["startMs"] * int(spec.get("fps", 30)) // 1000 + offset)
    return frames


def _npx() -> str:
    found = shutil.which("npx.cmd") or shutil.which("npx")
    if not found:
        raise WfdError("npx not found; cannot render QA stills")
    return found


def render_stills(
    project: Project,
    spec: dict[str, Any],
    *,
    frames: list[int] | None = None,
    composition: str = "WorldlyFactsVideo",
    ocr: bool = False,
) -> list[dict[str, Any]]:
    """Render representative frames to an OS temp folder, never to out/."""
    destination = temp_dir(f"wfd-qa-{project.slug}-")
    frames = frames or _frame_positions(spec)
    props = project.path("spec")
    results: list[dict[str, Any]] = []
    for frame in frames:
        output = destination / f"qa-{project.slug}-{frame:05d}.png"
        result = run(
            [
                _npx(),
                "remotion",
                "still",
                composition,
                str(output),
                f"--frame={frame}",
                f"--props={props}",
                "--overwrite",
                "--log=error",
            ],
            timeout=900,
            check=False,
        )
        entry: dict[str, Any] = {
            "frame": frame,
            "path": str(output),
            "ok": output.exists() and output.stat().st_size > 8_000,
        }
        if not entry["ok"]:
            entry["error"] = (result.stderr or result.stdout)[-800:]
        else:
            mean = _image_mean(output)
            entry["mean_luma"] = round(mean, 1) if mean is not None else None
            if mean is not None and mean < 4:
                entry["warning"] = "frame is almost black"
            if ocr:
                entry["ocr"] = _ocr_image(output)
        results.append(entry)
    write_json(project.qa_dir / "stills.json", {"directory": str(destination), "frames": results})
    return results


def _ocr_image(path: Path) -> dict[str, Any]:
    try:
        from rapidocr_onnxruntime import RapidOCR  # type: ignore
    except Exception:  # noqa: BLE001
        return {"available": False, "text": "", "boxes": []}
    try:
        engine = RapidOCR()
        result, _ = engine(str(path))
        text = " ".join(item[1] for item in (result or []))
        boxes = [
            {
                "text": item[1],
                "score": round(float(item[2]), 3),
                "box": [[round(float(x), 1), round(float(y), 1)] for x, y in item[0]],
            }
            for item in (result or [])
        ]
        return {"available": True, "text": text, "boxes": boxes}
    except Exception as error:  # noqa: BLE001
        return {"available": False, "text": "", "boxes": [], "error": str(error)}


def _layout_warnings(
    boxes: list[dict[str, Any]], spec: dict[str, Any], frame: int | None = None
) -> list[str]:
    """Flag OCR boxes that leave the safe area or collide with each other.

    OCR is only a proxy for rendering, but text that is clipped or pushed off
    the frame shows up here before it reaches a viewer.
    """
    width = int(spec.get("width") or 1080)
    height = int(spec.get("height") or 1920)
    margin_x = max(24, round(width * 0.045))
    # The HUD deliberately sits above safeTop, so use a small edge margin here.
    margin_y = max(20, round(height * 0.02))
    issues: list[str] = []
    where = f"frame {frame}: " if frame is not None else ""
    rects: list[tuple[float, float, float, float, str]] = []
    for entry in boxes:
        if float(entry.get("score") or 0) < 0.45:
            continue
        points = entry.get("box") or []
        if not points:
            continue
        xs = [float(p[0]) for p in points]
        ys = [float(p[1]) for p in points]
        x0, x1 = min(xs), max(xs)
        y0, y1 = min(ys), max(ys)
        label = str(entry.get("text") or "")[:40]
        if x0 < margin_x or x1 > width - margin_x or y0 < margin_y or y1 > height - margin_y:
            issues.append(f"{where}text outside safe area ({x0:.0f},{y0:.0f})-({x1:.0f},{y1:.0f}): {label}")
        rects.append((x0, y0, x1, y1, label))
    for index, first in enumerate(rects):
        for second in rects[index + 1 :]:
            overlap_x = min(first[2], second[2]) - max(first[0], second[0])
            overlap_y = min(first[3], second[3]) - max(first[1], second[1])
            if overlap_x > 12 and overlap_y > 8:
                issues.append(
                    f"{where}text boxes overlap: '{first[4]}' and '{second[4]}'"
                )
    return issues


def check_final_video(path: Path | str, spec: dict[str, Any]) -> tuple[list[str], list[str], dict[str, Any]]:
    errors: list[str] = []
    warnings: list[str] = []
    path = Path(path)
    if not path.exists():
        return [f"final video missing: {path}"], [], {"exists": False}
    data = probe(path)
    streams = data.get("streams", [])
    video = next((s for s in streams if s.get("codec_type") == "video"), None)
    audio = next((s for s in streams if s.get("codec_type") == "audio"), None)
    duration_ms = int(round(float(data.get("format", {}).get("duration") or 0) * 1000))
    expected = total_duration_ms(spec)
    report: dict[str, Any] = {
        "exists": True,
        "path": str(path),
        "duration_ms": duration_ms,
        "expected_ms": expected,
        "video": bool(video),
        "audio": bool(audio),
        "width": video.get("width") if video else None,
        "height": video.get("height") if video else None,
        "fps": video.get("r_frame_rate") if video else None,
        "size_bytes": path.stat().st_size,
    }
    if not video:
        errors.append("final video has no video stream")
    if not audio:
        errors.append("final video has no audio stream")
    if video:
        if (video.get("width"), video.get("height")) != (spec.get("width"), spec.get("height")):
            warnings.append(
                f"final resolution {video.get('width')}x{video.get('height')} "
                f"does not match spec {spec.get('width')}x{spec.get('height')}"
            )
    if expected and abs(duration_ms - expected) > max(1200, expected * 0.02):
        warnings.append(
            f"final duration {duration_ms}ms differs from spec timeline {expected}ms"
        )
    if filter_available("blackdetect"):
        black = run(
            [
                ffmpeg_bin(),
                "-hide_banner",
                "-nostats",
                "-i",
                str(path),
                "-vf",
                "blackdetect=d=0.8:pix_th=0.08",
                "-an",
                "-f",
                "null",
                "-",
            ],
            check=False,
            timeout=600,
        )
        black_events = re.findall(r"black_start:([\d.]+)", black.stderr)
        report["black_events"] = [float(value) for value in black_events]
        if black_events:
            warnings.append(f"black video detected at {', '.join(black_events[:5])}s")
    else:
        report["black_events"] = None
        report["black_detect"] = "unavailable in this ffmpeg build"
    if audio:
        try:
            report["loudness"] = analyze_audio(path)
        except Exception as error:  # noqa: BLE001
            warnings.append(f"could not analyse final audio: {error}")
        loudness = report.get("loudness") or {}
        integrated = loudness.get("integrated_lufs")
        peak = loudness.get("true_peak_db")
        target = float(spec.get("loudnessTarget") or -14.0)
        if isinstance(integrated, (int, float)):
            if abs(float(integrated) - target) > 2.0:
                warnings.append(
                    f"final audio is {float(integrated):.1f} LUFS; "
                    f"target is {target:g} LUFS (YouTube reference)"
                )
            if float(integrated) > -9.0:
                warnings.append(
                    f"final audio is very loud at {float(integrated):.1f} LUFS; "
                    "YouTube will attenuate it"
                )
        if isinstance(peak, (int, float)):
            if peak > -0.1:
                errors.append(f"final audio clips at {float(peak):.1f} dBTP")
            elif peak > -1.0:
                warnings.append(
                    f"final true peak is {float(peak):.1f} dBTP; leave headroom"
                )
    return errors, warnings, report


def check_project(
    project: Project,
    *,
    stills: bool = False,
    ocr: bool = False,
    video: str | Path | None = None,
    require_research: bool = True,
) -> dict[str, Any]:
    errors: list[str] = []
    warnings: list[str] = []
    checks: list[dict[str, Any]] = []

    schema_report = validate_project(project)
    errors.extend(schema_report.errors)
    warnings.extend(schema_report.warnings)
    checks.append({"check": "schema", "ok": schema_report.ok, "errors": schema_report.errors})

    research = project.load("research")
    if research:
        research_report = check_research(research)
        if require_research:
            errors.extend(research_report["errors"])
        else:
            warnings.extend(research_report["errors"])
        warnings.extend(research_report["warnings"])
        checks.append({"check": "research", **research_report})
        if research_report["conflicts"]:
            warnings.append(
                f"{len(research_report['conflicts'])} conflicting claim group(s); resolve before publishing"
            )
    elif require_research:
        errors.append("research.json is missing")

    spec = project.load("spec") or {}
    if spec:
        asset_errors, asset_warnings, asset_checks = check_assets(project, spec)
        audio_errors, audio_warnings, audio_checks = check_audio(project, spec)
        text_errors, text_warnings, text_checks = check_text(spec)
        errors.extend(asset_errors + audio_errors + text_errors)
        warnings.extend(asset_warnings + audio_warnings + text_warnings)
        checks.extend(asset_checks + audio_checks + text_checks)
        timeline = scene_timeline(spec)
        total = total_duration_ms(spec)
        checks.append({"check": "timeline", "scenes": len(timeline), "total_ms": total})
        if total > 180_000:
            warnings.append(
                f"video timeline is {total / 1000:.0f}s; default short format is 60-150s"
            )
        if total < 20_000:
            warnings.append(f"video timeline is only {total / 1000:.0f}s")

    if stills and spec:
        still_results = render_stills(project, spec, ocr=ocr)
        checks.append({"check": "stills", "frames": still_results})
        for still in still_results:
            if not still.get("ok"):
                errors.append(f"QA still failed at frame {still.get('frame')}")
            elif still.get("warning"):
                warnings.append(f"frame {still.get('frame')}: {still['warning']}")
            if ocr and still.get("ocr", {}).get("available"):
                text = still["ocr"].get("text", "")
                if len(text.strip()) < 8:
                    warnings.append(
                        f"frame {still.get('frame')}: OCR found almost no text; check fonts"
                    )
                layout_issues = _layout_warnings(
                    still["ocr"].get("boxes", []), spec, still.get("frame")
                )
                still["layout_issues"] = layout_issues
                warnings.extend(layout_issues)

    final_path = Path(video) if video else OUT / f"{project.slug}.mp4"
    if video or final_path.exists():
        video_errors, video_warnings, video_report = check_final_video(final_path, spec)
        errors.extend(video_errors)
        warnings.extend(video_warnings)
        checks.append({"check": "final-video", **video_report})

    report = {
        "slug": project.slug,
        "generated_at": now_iso(),
        "ok": not errors,
        "errors": list(dict.fromkeys(errors)),
        "warnings": list(dict.fromkeys(warnings)),
        "checks": checks,
        "summary": {
            "errors": len(errors),
            "warnings": len(warnings),
            "scenes": len(spec.get("scenes", [])) if spec else 0,
            "duration_ms": total_duration_ms(spec) if spec else 0,
        },
    }
    write_json(project.qa_dir / "report.json", report)
    return report


def print_report(report: dict[str, Any]) -> None:
    print(
        f"QA {report['slug']}: "
        f"{'PASS' if report['ok'] else 'FAIL'} "
        f"({report['summary']['errors']} errors, {report['summary']['warnings']} warnings)"
    )
    for error in report["errors"]:
        print(f"  ERROR   {error}")
    for warning in report["warnings"]:
        print(f"  WARNING {warning}")
