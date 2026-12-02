#!/usr/bin/env python3
"""WorldlyFactsDaily pipeline CLI.

Examples
--------
python scripts/pipeline.py new --topic "The Silk Road" --project silk-road
python scripts/pipeline.py all --project silk-road
python scripts/pipeline.py status --project silk-road
"""

from __future__ import annotations

import argparse
import json
import sys

from wfd.project import PRODUCTION, Project, new_project, resolve_project
from wfd.util import OUT, WfdError, now_iso, read_json


def cmd_new(args: argparse.Namespace) -> int:
    project = new_project(
        args.topic,
        slug=args.project,
        language=args.language,
        fmt=args.format,
        provider=args.provider,
        voice=args.voice,
    )
    print(f"Created production/{project.slug}/")
    for name in ("research", "script", "storyboard", "spec"):
        print(f"  {project.path(name).relative_to(project.directory.parent.parent)}")
    print("\nNext:")
    print(f"  1. python scripts/research.py build --topic \"{args.topic}\" --project {project.slug}")
    print(f"  2. Fill the TODO narration in production/{project.slug}/script.json")
    print(f"  3. python scripts/voiceover.py --project {project.slug}")
    print(f"  4. python scripts/pipeline.py all --project {project.slug}")
    return 0


def cmd_status(args: argparse.Namespace) -> int:
    from wfd.pipeline import status

    project = resolve_project(args.project)
    data = status(project)
    print(json.dumps(data, ensure_ascii=False, indent=2))
    return 0


def cmd_list(args: argparse.Namespace) -> int:
    rows = []
    if PRODUCTION.exists():
        for directory in sorted(PRODUCTION.iterdir()):
            if not directory.is_dir() or directory.name.startswith("."):
                continue
            spec = directory / "spec.json"
            rows.append(
                {
                    "slug": directory.name,
                    "ready": spec.exists(),
                    "output": (OUT / f"{directory.name}.mp4").exists(),
                }
            )
    for row in rows:
        mark = "done" if row["output"] else ("ready" if row["ready"] else "partial")
        print(f"{row['slug']:<40} {mark}")
    if not rows:
        print("No projects yet. Run: python scripts/pipeline.py new --topic \"...\"")
    return 0


def cmd_voice(args: argparse.Namespace) -> int:
    from wfd.tts import synthesize_project

    project = resolve_project(args.project)
    results = synthesize_project(
        project,
        force=args.force,
        provider=args.provider,
        voice=args.voice,
    )
    print(f"Voice: {len(results)} scenes")
    return 0


def cmd_captions(args: argparse.Namespace) -> int:
    from wfd.captions import write_project_captions

    project = resolve_project(args.project)
    result = write_project_captions(project)
    print(f"Captions: {result['cues']} cues -> {result['srt']}")
    return 0


def cmd_mix(args: argparse.Namespace) -> int:
    from wfd.audio import mix_project

    project = resolve_project(args.project)
    report = mix_project(project)
    print(
        f"Mix: {report['duration_ms'] / 1000:.1f}s, "
        f"{report.get('integrated_lufs')} LUFS, peak {report.get('max_db')} dB"
    )
    return 0


def cmd_qa(args: argparse.Namespace) -> int:
    from wfd.qa import check_project, print_report

    project = resolve_project(args.project)
    report = check_project(
        project,
        stills=args.stills,
        ocr=args.ocr,
        video=args.video,
        require_research=not args.no_research,
    )
    print_report(report)
    return 0 if report["ok"] else 1


def cmd_render(args: argparse.Namespace) -> int:
    from wfd.pipeline import qa_gate, render_and_finalize
    from wfd.qa import check_project, print_report
    from wfd.seo import build_seo, write_seo

    project = resolve_project(args.project)
    if not args.skip_qa:
        report = qa_gate(project, stills=args.stills, ocr=args.ocr)
        if not report["ok"] and not args.force:
            print("Render blocked by QA. Fix errors or pass --force.", file=sys.stderr)
            return 1
    output, loudness = render_and_finalize(project)
    print(
        f"Loudness: {loudness.get('after', {}).get('integrated_lufs')} LUFS, "
        f"{loudness.get('after', {}).get('true_peak_db')} dBTP"
    )
    final = check_project(project, video=output)
    print_report(final)
    if args.seo:
        package = build_seo(project)
        _, metadata = write_seo(project, package)
        print(f"Metadata: {metadata}")
    return 0 if final["ok"] else 1


def cmd_seo(args: argparse.Namespace) -> int:
    from wfd.seo import build_seo, write_seo

    project = resolve_project(args.project)
    package = build_seo(project, language=args.language)
    seo_json, metadata = write_seo(project, package)
    print(f"SEO: {seo_json}")
    print(f"Metadata: {metadata}")
    return 0


def cmd_all(args: argparse.Namespace) -> int:
    from wfd.pipeline import run_all

    project = resolve_project(args.project)
    summary = run_all(
        project,
        force_voice=args.force_voice,
        stills=args.stills,
        ocr=args.ocr,
        render=not args.no_render,
        seo=not args.no_seo,
    )
    print("\nRun summary:")
    print(json.dumps(summary, ensure_ascii=False, indent=2))
    return 0 if summary.get("ok") else 1


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="WorldlyFactsDaily production pipeline")
    sub = parser.add_subparsers(dest="command", required=True)

    new = sub.add_parser("new", help="Scaffold a new video project")
    new.add_argument("--topic", required=True)
    new.add_argument("--project", help="Slug for production/<slug>/")
    new.add_argument("--language", default="en", choices=["en", "es"])
    new.add_argument("--format", default="vertical", choices=["vertical", "landscape", "square"])
    new.add_argument("--provider", default="edge", choices=["edge", "openai", "elevenlabs", "google", "gtts"])
    new.add_argument("--voice")
    new.set_defaults(func=cmd_new)

    listing = sub.add_parser("list", help="List projects")
    listing.set_defaults(func=cmd_list)

    status = sub.add_parser("status", help="Show project readiness")
    status.add_argument("--project", required=True)
    status.set_defaults(func=cmd_status)

    voice = sub.add_parser("voice", help="Generate narration")
    voice.add_argument("--project", required=True)
    voice.add_argument("--provider", choices=["edge", "openai", "elevenlabs", "google", "gtts"])
    voice.add_argument("--voice")
    voice.add_argument("--force", action="store_true")
    voice.set_defaults(func=cmd_voice)

    captions = sub.add_parser("captions", help="Generate captions")
    captions.add_argument("--project", required=True)
    captions.set_defaults(func=cmd_captions)

    mix = sub.add_parser("mix", help="Mix narration, music and SFX")
    mix.add_argument("--project", required=True)
    mix.set_defaults(func=cmd_mix)

    qa = sub.add_parser("qa", help="Run the quality gate")
    qa.add_argument("--project", required=True)
    qa.add_argument("--stills", action="store_true")
    qa.add_argument("--ocr", action="store_true")
    qa.add_argument("--video")
    qa.add_argument("--no-research", action="store_true")
    qa.set_defaults(func=cmd_qa)

    render = sub.add_parser("render", help="QA then render the final MP4")
    render.add_argument("--project", required=True)
    render.add_argument("--stills", action="store_true")
    render.add_argument("--ocr", action="store_true")
    render.add_argument("--skip-qa", action="store_true")
    render.add_argument("--force", action="store_true")
    render.add_argument("--seo", action="store_true")
    render.set_defaults(func=cmd_render)

    seo = sub.add_parser("seo", help="Generate the YouTube package")
    seo.add_argument("--project", required=True)
    seo.add_argument("--language", choices=["en", "es"])
    seo.set_defaults(func=cmd_seo)

    all_cmd = sub.add_parser("all", help="Voice, captions, mix, QA, render, SEO")
    all_cmd.add_argument("--project", required=True)
    all_cmd.add_argument("--force-voice", action="store_true")
    all_cmd.add_argument("--stills", action="store_true")
    all_cmd.add_argument("--ocr", action="store_true")
    all_cmd.add_argument("--no-render", action="store_true")
    all_cmd.add_argument("--no-seo", action="store_true")
    all_cmd.set_defaults(func=cmd_all)
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        return int(args.func(args))
    except WfdError as error:
        print(f"ERROR {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
