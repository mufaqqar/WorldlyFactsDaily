"""Stage orchestration for a WorldlyFactsDaily video."""

from __future__ import annotations

import shutil
from pathlib import Path
from typing import Any

from .audio import mix_project, normalize_video_audio
from .project import Project, resolve_project
from .qa import check_project, print_report
from .seo import build_seo, write_seo
from .tts import synthesize_project
from .util import OUT, WfdError, now_iso, read_json, run, write_json


def _npx() -> str:
    found = shutil.which("npx.cmd") or shutil.which("npx")
    if not found:
        raise WfdError("npx not found")
    return found


def render_video(project: Project, *, composition: str = "WorldlyFactsVideo") -> Path:
    spec_path = project.path("spec")
    if not spec_path.exists():
        raise WfdError(f"Missing {spec_path}")
    output = OUT / f"{project.slug}.mp4"
    OUT.mkdir(parents=True, exist_ok=True)
    print(f"Rendering {composition} -> {output}")
    result = run(
        [
            _npx(),
            "remotion",
            "render",
            composition,
            str(output),
            f"--props={spec_path.resolve()}",
            "--overwrite",
            "--concurrency=4",
        ],
        timeout=3600,
        check=False,
    )
    if result.returncode != 0 or not output.exists():
        tail = (result.stderr or result.stdout).strip().splitlines()[-20:]
        raise WfdError("Render failed:\n  " + "\n  ".join(tail))
    print(f"Rendered {output} ({output.stat().st_size / 1_048_576:.1f} MB)")
    return output


def render_and_finalize(
    project: Project, *, composition: str = "WorldlyFactsVideo"
) -> tuple[Path, dict[str, Any]]:
    """Render the MP4, then loudness-normalise its audio track.

    Returning both keeps the CLI paths (``render`` and ``all``) in sync: a
    render is not finished until the delivered file hits the loudness target.
    """
    output = render_video(project, composition=composition)
    spec = project.load("spec") or {}
    target = float(spec.get("loudnessTarget") or -14.0)
    print(f"Normalising final audio to {target:g} LUFS")
    loudness = normalize_video_audio(output, target_lufs=target)
    return output, loudness


def qa_gate(project: Project, *, stills: bool = False, ocr: bool = False) -> dict[str, Any]:
    report = check_project(project, stills=stills, ocr=ocr)
    print_report(report)
    return report


def run_all(
    project: Project,
    *,
    force_voice: bool = False,
    stills: bool = False,
    ocr: bool = False,
    render: bool = True,
    seo: bool = True,
) -> dict[str, Any]:
    summary: dict[str, Any] = {"slug": project.slug, "started_at": now_iso(), "stages": {}}
    project.require("research", "script", "spec")

    print("\n[1/6] Voice-over")
    voices = synthesize_project(project, force=force_voice)
    summary["stages"]["voice"] = {"ok": True, "scenes": len(voices), "results": voices}

    print("\n[2/6] Captions")
    from .captions import write_project_captions

    captions = write_project_captions(project)
    summary["stages"]["captions"] = {
        "ok": bool(captions["cues"]),
        "cues": captions["cues"],
        "srt": str(captions["srt"]),
    }

    print("\n[3/6] Audio mix")
    mix = mix_project(project)
    summary["stages"]["mix"] = {
        "ok": bool(mix.get("duration_ms")),
        "duration_ms": mix.get("duration_ms"),
        "lufs": mix.get("integrated_lufs"),
        "peak_db": mix.get("max_db"),
    }

    print("\n[4/6] Quality gate")
    report = qa_gate(project, stills=stills, ocr=ocr)
    summary["stages"]["qa"] = {
        "ok": report["ok"],
        "errors": report["errors"],
        "warnings": report["warnings"],
    }
    if not report["ok"]:
        summary["ok"] = False
        write_json(project.qa_dir / "run.json", summary)
        raise WfdError("QA failed; fix the errors above before rendering")

    if render:
        print("\n[5/6] Render")
        output, loudness = render_and_finalize(project)
        final_report = check_project(project, video=output)
        print_report(final_report)
        summary["stages"]["render"] = {
            "ok": final_report["ok"],
            "output": str(output),
            "loudness": {
                "before": loudness.get("before", {}).get("integrated_lufs"),
                "after": loudness.get("after", {}).get("integrated_lufs"),
                "true_peak_db": loudness.get("after", {}).get("true_peak_db"),
                "normalized": loudness.get("normalized"),
            },
            "errors": final_report["errors"],
            "warnings": final_report["warnings"],
        }
        if not final_report["ok"]:
            summary["ok"] = False
            write_json(project.qa_dir / "run.json", summary)
            raise WfdError("Final video QA failed")
    else:
        summary["stages"]["render"] = {"ok": True, "skipped": True}

    print("\n[6/6] SEO package")
    if seo:
        package = build_seo(project)
        seo_json, metadata = write_seo(project, package)
        summary["stages"]["seo"] = {
            "ok": True,
            "json": str(seo_json),
            "metadata": str(metadata),
            "title": package["title"],
        }
        print(f"SEO: {package['title']}")
        print(f"Metadata: {metadata}")
    else:
        summary["stages"]["seo"] = {"ok": True, "skipped": True}

    summary["ok"] = True
    summary["finished_at"] = now_iso()
    write_json(project.qa_dir / "run.json", summary)
    return summary


def status(project: Project) -> dict[str, Any]:
    spec = project.load("spec") or {}
    report = None
    report_path = project.qa_dir / "report.json"
    if report_path.exists():
        report = read_json(report_path)
    files = {name: project.path(name).exists() for name in ("research", "script", "storyboard", "spec")}
    audio = [
        scene.get("audio")
        for scene in spec.get("scenes", [])
        if scene.get("audio")
    ]
    from .util import public_path

    missing_audio = [
        path for path in audio if not public_path(str(path)).exists()
    ]
    return {
        "slug": project.slug,
        "directory": str(project.directory),
        "files": files,
        "scenes": len(spec.get("scenes", [])),
        "audio_files": len(audio),
        "missing_audio": missing_audio,
        "qa": report.get("summary") if report else None,
        "qa_ok": report.get("ok") if report else None,
        "audio_mix": (project.audio_dir / "mix.wav").exists(),
        "output": (OUT / f"{project.slug}.mp4").exists(),
    }


def resolve(value: str | None) -> Project:
    return resolve_project(value)
