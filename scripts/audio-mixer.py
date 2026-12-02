#!/usr/bin/env python3
"""Build a scene-accurate preview mix with narration, music ducking and SFX."""

from __future__ import annotations

import argparse
import json
import sys

from wfd.audio import analyze_audio, mix_project, normalize_video_audio
from wfd.project import resolve_project
from wfd.util import WfdError


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Mix narration, music and SFX for a project.")
    parser.add_argument("--project")
    parser.add_argument("--music", help="Override the spec music bed (public/... path)")
    parser.add_argument("--no-sfx", action="store_true")
    parser.add_argument("--no-ducking", action="store_true")
    parser.add_argument("--analyze", help="Only analyse an existing audio file")
    parser.add_argument(
        "--normalize-video",
        help="Loudness-normalise the audio track of a finished MP4 in place",
    )
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)
    try:
        if args.normalize_video:
            report = normalize_video_audio(args.normalize_video)
            if args.json:
                print(json.dumps(report, ensure_ascii=False, indent=2, default=str))
            else:
                before = report.get("before", {})
                after = report.get("after", {})
                print(f"Video: {args.normalize_video}")
                print(f"  before: {before.get('integrated_lufs')} LUFS, {before.get('true_peak_db')} dBTP")
                print(f"  after:  {after.get('integrated_lufs')} LUFS, {after.get('true_peak_db')} dBTP")
                print(f"  normalized: {report.get('normalized')} ({report.get('reason', 'applied')})")
            return 0
        if args.analyze:
            report = analyze_audio(args.analyze)
        else:
            if not args.project:
                parser.error("--project is required unless --analyze or --normalize-video is used")
            project = resolve_project(args.project)
            report = mix_project(
                project,
                music=args.music,
                with_sfx=not args.no_sfx,
                ducking=not args.no_ducking,
            )
        if args.json:
            print(json.dumps(report, ensure_ascii=False, indent=2))
        else:
            print(f"Mix: {report.get('path')}")
            print(f"  duration: {int(report.get('duration_ms') or 0) / 1000:.2f}s")
            print(f"  integrated: {report.get('integrated_lufs')} LUFS")
            print(f"  peak: {report.get('max_db')} dB")
            print(f"  silence: {float(report.get('silence_ratio') or 0):.1%}")
            for warning in report.get("warnings", []):
                print(f"  WARNING {warning}")
        peak = report.get("max_db")
        silence = float(report.get("silence_ratio") or 0)
        if isinstance(peak, (int, float)) and peak > -0.1:
            print("ERROR audio clips; lower narration/music gain", file=sys.stderr)
            return 1
        if silence > 0.85:
            print("ERROR mix is mostly silence; check narration files", file=sys.stderr)
            return 1
        return 0
    except WfdError as error:
        print(f"ERROR {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
