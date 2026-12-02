"""Audio inspection, normalisation, ducking and scene-aware mixing."""

from __future__ import annotations

import json
import math
import re
from pathlib import Path
from typing import Any

from .project import Project
from .util import (
    WfdError,
    audio_duration_ms,
    ffmpeg_bin,
    filter_available,
    now_iso,
    public_path,
    run,
    write_json,
)

SCENE_PADDING_SECONDS = 0.25
MIN_SCENE_FRAMES = 45
DUCK_RATIO = 0.45


def scene_frames(duration_ms: int, fps: int) -> int:
    return max(MIN_SCENE_FRAMES, math.ceil((duration_ms / 1000.0 + SCENE_PADDING_SECONDS) * fps))


def scene_timeline(spec: dict[str, Any]) -> list[dict[str, Any]]:
    fps = int(spec.get("fps", 30))
    cursor_frames = 0
    timeline = []
    for scene in spec.get("scenes", []):
        duration_ms = int(scene.get("durationMs") or 0)
        if duration_ms <= 0:
            duration_ms = int(float(scene.get("durationHint") or 5) * 1000)
        frames = scene_frames(duration_ms, fps)
        timeline.append(
            {
                "id": scene.get("id"),
                "startMs": int(round(cursor_frames / fps * 1000)),
                "durationMs": duration_ms,
                "frames": frames,
            }
        )
        cursor_frames += frames
    return timeline


def total_duration_ms(spec: dict[str, Any]) -> int:
    fps = int(spec.get("fps", 30))
    frames = sum(scene_frames(int(s.get("durationMs") or 5000), fps) for s in spec.get("scenes", []))
    return int(round(frames / fps * 1000))


def _parse_volume(stderr: str) -> dict[str, float | None]:
    mean = re.search(r"mean_volume:\s*(-?[\d.]+) dB", stderr)
    max_value = re.search(r"max_volume:\s*(-?[\d.]+) dB", stderr)
    return {
        "mean_db": float(mean.group(1)) if mean else None,
        "max_db": float(max_value.group(1)) if max_value else None,
    }


def _parse_loudnorm(stderr: str) -> dict[str, float | None]:
    match = re.search(r"\{\s*\"input_i\".*?\}", stderr, re.S)
    if not match:
        return {
            "integrated_lufs": None,
            "true_peak_db": None,
            "loudness_range": None,
            "loudness_threshold": None,
        }
    try:
        data = json.loads(match.group(0))
    except json.JSONDecodeError:
        return {
            "integrated_lufs": None,
            "true_peak_db": None,
            "loudness_range": None,
            "loudness_threshold": None,
        }
    def number(key: str) -> float | None:
        try:
            return float(data.get(key))
        except (TypeError, ValueError):
            return None
    return {
        "integrated_lufs": number("input_i"),
        "true_peak_db": number("input_tp"),
        "loudness_range": number("input_lra"),
        "loudness_threshold": number("input_thresh"),
    }


def _analysis_base(path: Path, audio_filter: str) -> list[str]:
    """ffmpeg args that analyse audio only.

    ``-vn``/``-sn``/``-dn`` matter: a container with a video stream (MP4) makes
    ffmpeg map video to the ``null`` muxer, which needs a video encoder this
    ffmpeg build does not ship, so the run fails before the audio filter reports.
    """
    return [
        ffmpeg_bin(),
        "-hide_banner",
        "-nostats",
        "-i",
        str(path),
        "-vn",
        "-sn",
        "-dn",
        "-af",
        audio_filter,
        "-f",
        "null",
        "-",
    ]


def analyze_audio(path: Path | str) -> dict[str, Any]:
    path = Path(path)
    if not path.exists():
        return {"path": str(path), "exists": False, "error": "missing"}
    info = {
        "path": str(path),
        "exists": True,
        "duration_ms": audio_duration_ms(path),
    }
    caps: list[str] = []
    if filter_available("volumedetect"):
        volume = run(
            _analysis_base(path, "volumedetect"),
            check=False,
            timeout=180,
        )
        info.update(_parse_volume(volume.stderr))
    else:
        caps.append("volumedetect unavailable; peak derived from loudnorm true peak")
    if filter_available("silencedetect"):
        silence = run(
            _analysis_base(path, "silencedetect=noise=-40dB:d=0.35"),
            check=False,
            timeout=180,
        )
        silent_ms = sum(
            float(value) * 1000 for value in re.findall(r"silence_duration:\s*([\d.]+)", silence.stderr)
        )
    else:
        caps.append("silencedetect unavailable; silence not measured")
        silent_ms = 0.0
    info["silence_ms"] = int(round(silent_ms))
    info["silence_ratio"] = round(min(1.0, silent_ms / max(1, info["duration_ms"])), 4)
    if filter_available("loudnorm"):
        loud = run(
            _analysis_base(path, "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json"),
            check=False,
            timeout=180,
        )
        info.update(_parse_loudnorm(loud.stderr))
        if info.get("max_db") is None and info.get("true_peak_db") is not None:
            info["max_db"] = info["true_peak_db"]
            info["max_db_source"] = "loudnorm.input_tp"
    else:
        caps.append("loudnorm unavailable; loudness not measured")
    info["filter_capabilities"] = caps
    return info


def normalize_audio(
    source: Path | str,
    destination: Path | str,
    *,
    target_lufs: float = -16.0,
    true_peak: float = -1.5,
) -> Path:
    source, destination = Path(source), Path(destination)
    destination.parent.mkdir(parents=True, exist_ok=True)
    chain = []
    if filter_available("highpass"):
        chain.append("highpass=f=70")
    chain.append(f"loudnorm=I={target_lufs}:TP={true_peak}:LRA=11")
    run(
        [
            ffmpeg_bin(),
            "-y",
            "-hide_banner",
            "-loglevel",
            "error",
            "-i",
            str(source),
            "-af",
            ",".join(chain),
            "-ar",
            "48000",
            "-ac",
            "2",
            str(destination),
        ],
        timeout=300,
    )
    return destination


def _reencode_video_audio(video: Path, audio_filter: str, *, video_copy: bool) -> None:
    temporary = video.with_name(video.stem + ".loudnorm" + video.suffix)
    if temporary.exists():
        temporary.unlink()
    command = [
        ffmpeg_bin(),
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        "-i",
        str(video),
    ]
    if video_copy:
        command += ["-c:v", "copy"]
    else:
        command += ["-c:v", "libx264", "-crf", "18", "-preset", "medium"]
    command += [
        "-af",
        audio_filter,
        "-c:a",
        "aac",
        "-b:a",
        "192k",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-movflags",
        "+faststart",
        str(temporary),
    ]
    run(command, timeout=1800)
    temporary.replace(video)


def normalize_video_audio(
    video: Path | str,
    *,
    target_lufs: float = -14.0,
    true_peak: float = -1.5,
    video_copy: bool = True,
) -> dict[str, Any]:
    """Loudness-normalise the audio track of a finished MP4 in place.

    Remotion mixes its audio at unity, so a narration/music bed rendered at
    speech level lands well below the -14 LUFS YouTube reference. Two-pass
    ``loudnorm`` (linear gain where the peak allows, dynamic otherwise) fixes
    that without re-rendering the video frames. A short measured correction
    pass removes the residual overshoot AAC encoding introduces.
    """
    video = Path(video)
    if not video.exists():
        raise WfdError(f"Video not found: {video}")
    before = analyze_audio(video)
    measured = before.get("integrated_lufs")
    peak = before.get("true_peak_db")
    if measured is None or peak is None:
        return {
            "normalized": False,
            "reason": "loudness unavailable for this file",
            "before": before,
        }
    if abs(float(measured) - target_lufs) <= 0.5 and float(peak) <= true_peak:
        return {
            "normalized": False,
            "reason": "already within 0.5 LU of target",
            "before": before,
            "after": before,
        }

    lra = before.get("loudness_range")
    threshold = before.get("loudness_threshold")
    loudnorm = (
        f"loudnorm=I={target_lufs}:TP={true_peak}:LRA=11:linear=true"
        f":measured_I={measured}:measured_TP={peak}"
    )
    if lra is not None:
        loudnorm += f":measured_LRA={lra}"
    if threshold is not None:
        loudnorm += f":measured_thresh={threshold}"
    loudnorm += f":offset={target_lufs - float(measured):.2f}"
    _reencode_video_audio(video, loudnorm, video_copy=video_copy)

    first = analyze_audio(video)
    steps = [{"filter": "loudnorm", "integrated_lufs": first.get("integrated_lufs"),
              "true_peak_db": first.get("true_peak_db")}]
    correction = 0.0
    first_lufs = first.get("integrated_lufs")
    first_peak = first.get("true_peak_db")
    if first_lufs is not None:
        correction = target_lufs - float(first_lufs)
        if correction > 0 and first_peak is not None:
            headroom = true_peak - float(first_peak)
            correction = min(correction, max(0.0, headroom))
        if abs(correction) > 0.3:
            _reencode_video_audio(
                video, f"volume={correction:.2f}dB", video_copy=video_copy
            )
            steps.append({"filter": f"volume={correction:.2f}dB"})

    after = analyze_audio(video)
    return {
        "normalized": True,
        "target_lufs": target_lufs,
        "target_true_peak": true_peak,
        "before": before,
        "steps": steps,
        "correction_db": round(correction, 2),
        "after": after,
    }


def _narration_windows(
    scenes: list[dict[str, Any]], by_id: dict[str, dict[str, Any]]
) -> list[tuple[float, float]]:
    windows: list[tuple[float, float]] = []
    for scene in scenes:
        entry = by_id.get(scene.get("id"))
        if not entry:
            continue
        start = entry["startMs"] / 1000.0
        end = (entry["startMs"] + max(0, entry["durationMs"])) / 1000.0
        if end > start:
            windows.append((start, end))
    return windows


def _scene_audio_path(scene: dict[str, Any]) -> Path:
    value = scene.get("audio")
    if not value:
        raise WfdError(f"Scene {scene.get('id')} has no audio; run scripts/voiceover.py")
    return public_path(str(value))


def mix_project(
    project: Project,
    *,
    music: str | None = None,
    with_sfx: bool = True,
    ducking: bool = True,
) -> dict[str, Any]:
    """Build a preview mix that matches the Remotion scene timeline.

    The result is intentionally a full-length WAV, not a replacement for the
    Remotion audio. It is used for listening, loudness checks and a final
    narration/music balance gate before rendering.
    """
    spec = project.load("spec")
    if not spec:
        raise WfdError(f"Missing spec for {project.slug}")
    scenes = [scene for scene in spec.get("scenes", []) if scene.get("audio")]
    if not scenes:
        raise WfdError("No scene audio found; run scripts/voiceover.py first")

    timeline = scene_timeline(spec)
    by_id = {entry["id"]: entry for entry in timeline}
    fps = int(spec.get("fps", 30))
    total_ms = int(round(sum(entry["frames"] for entry in timeline) / fps * 1000))
    total_seconds = max(1.0, total_ms / 1000.0)

    narration_inputs = [_scene_audio_path(scene) for scene in scenes]
    for path in narration_inputs:
        if not path.exists():
            raise WfdError(f"Narration not found: {path}")

    music_value = music if music is not None else spec.get("music")
    music_path = public_path(str(music_value)) if music_value else None
    music_volume = float(spec.get("musicVolume", 0.16))
    warnings: list[str] = []
    if music_path and not music_path.exists():
        warnings.append(f"music missing, skipped: {music_value}")
        music_path = None

    sfx_inputs: list[tuple[Path, int, float]] = []
    if with_sfx:
        sfx = spec.get("sfx") or {}
        whoosh = public_path(str(sfx.get("whoosh"))) if sfx.get("whoosh") else None
        impact = public_path(str(sfx.get("impact"))) if sfx.get("impact") else None
        if whoosh and whoosh.exists():
            for entry in timeline[1:]:
                sfx_inputs.append((whoosh, entry["startMs"], 0.22))
        if impact and impact.exists():
            if timeline:
                sfx_inputs.append((impact, 0, 0.32))
                sfx_inputs.append((impact, timeline[-1]["startMs"], 0.3))

    inputs: list[str] = []
    for path in narration_inputs:
        inputs += ["-i", str(path)]
    input_offset = len(narration_inputs)
    for path, _, _ in sfx_inputs:
        inputs += ["-i", str(path)]
    sfx_offset = input_offset
    if music_path:
        inputs += ["-stream_loop", "-1", "-i", str(music_path)]
        music_index = input_offset + len(sfx_inputs)
    else:
        music_index = None

    filters: list[str] = []
    for index, scene in enumerate(scenes):
        start = by_id.get(scene.get("id"), {"startMs": 0})["startMs"]
        filters.append(
            f"[{index}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
            f"adelay={start}:all=1[a{index}]"
        )

    sfx_labels: list[str] = []
    for j, (path, start, volume) in enumerate(sfx_inputs):
        label = f"s{j}"
        filters.append(
            f"[{sfx_offset + j}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
            f"volume={volume},adelay={start}:all=1[{label}]"
        )
        sfx_labels.append(f"[{label}]")

    narration_labels = "".join(f"[a{index}]" for index in range(len(scenes)))
    if sfx_labels:
        filters.append(
            f"{narration_labels}{''.join(sfx_labels)}"
            f"amix=inputs={len(scenes) + len(sfx_labels)}:duration=longest:normalize=0[narr]"
        )
    else:
        filters.append(
            f"{narration_labels}amix=inputs={len(scenes)}:duration=longest:normalize=0[narr]"
        )

    if music_index is not None:
        filters.append(
            f"[{music_index}:a]aformat=sample_rates=48000:channel_layouts=stereo,"
            f"volume={music_volume}[music]"
        )
        duck_method: str | None = None
        if ducking and filter_available("sidechaincompress"):
            filters.append(
                "[music][narr]sidechaincompress=threshold=0.025:ratio=7:attack=20:"
                "release=350:makeup=1[ducked]"
            )
            filters.append(
                "[narr][ducked]amix=inputs=2:duration=first:normalize=0[mixed]"
            )
            duck_method = "sidechain"
        elif ducking:
            # The bundled ffmpeg has no sidechaincompress. Duck statically over the
            # narration windows so music still drops under speech instead of
            # fighting it at a constant level.
            windows = _narration_windows(scenes, by_id)
            if windows:
                expression = "+".join(
                    f"between(t,{start:.3f},{end:.3f})" for start, end in windows
                )
                filters.append(
                    f"[music]volume={DUCK_RATIO}:eval=frame:enable='{expression}'[music-ducked]"
                )
                filters.append(
                    "[narr][music-ducked]amix=inputs=2:duration=first:normalize=0[mixed]"
                )
                duck_method = "window"
            else:
                filters.append(f"[music]volume={DUCK_RATIO:.3f}[music-reduced]")
                filters.append(
                    "[narr][music-reduced]amix=inputs=2:duration=first:normalize=0[mixed]"
                )
                duck_method = "static-fallback"
        else:
            filters.append(
                "[narr][music]amix=inputs=2:duration=first:normalize=0[mixed]"
            )
        filters.append(
            "[mixed]loudnorm=I=-16:TP=-1.5:LRA=11,"
            "aformat=sample_rates=48000:channel_layouts=stereo[out]"
        )
    else:
        duck_method = None
        filters.append(
            "[narr]loudnorm=I=-16:TP=-1.5:LRA=11,"
            "aformat=sample_rates=48000:channel_layouts=stereo[out]"
        )

    output = project.audio_dir / "mix.wav"
    output.parent.mkdir(parents=True, exist_ok=True)
    command = [
        ffmpeg_bin(),
        "-y",
        "-hide_banner",
        "-loglevel",
        "error",
        *inputs,
        "-filter_complex",
        ";".join(filters),
        "-map",
        "[out]",
        "-t",
        f"{total_seconds:.3f}",
        "-ar",
        "48000",
        "-ac",
        "2",
        "-c:a",
        "pcm_s16le",
        str(output),
    ]
    run(command, timeout=900)

    report = analyze_audio(output)
    if duck_method == "window":
        warnings.append(
            "sidechaincompress unavailable in this ffmpeg build; used window ducking over narration"
        )
    elif duck_method == "static-fallback":
        warnings.append(
            "sidechaincompress unavailable and no narration windows; music reduced statically"
        )
    report.update(
        {
            "generated_at": now_iso(),
            "slug": project.slug,
            "timeline": timeline,
            "total_ms": total_ms,
            "music": str(music_value) if music_path else None,
            "music_volume": music_volume,
            "ducking": bool(duck_method),
            "ducking_method": duck_method,
            "duck_ratio": DUCK_RATIO if duck_method else None,
            "sfx_count": len(sfx_inputs),
            "warnings": warnings,
        }
    )
    write_json(project.audio_dir / "mix-report.json", report)
    return report
