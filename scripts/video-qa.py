#!/usr/bin/env python3
"""Universal pre-render and post-render QA gate."""

from __future__ import annotations

import argparse
import json
import sys

from wfd.project import resolve_project
from wfd.qa import check_project, print_report, render_stills
from wfd.util import WfdError


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Run asset, audio, caption and video checks.")
    parser.add_argument("--project", required=True)
    parser.add_argument("--stills", action="store_true", help="Render representative frames to an OS temp folder")
    parser.add_argument("--ocr", action="store_true", help="OCR rendered stills (slower)")
    parser.add_argument("--video", help="Check a specific MP4 (default: out/<slug>.mp4 if present)")
    parser.add_argument("--no-research", action="store_true", help="Do not fail on research errors")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)
    try:
        project = resolve_project(args.project)
        report = check_project(
            project,
            stills=args.stills,
            ocr=args.ocr,
            video=args.video,
            require_research=not args.no_research,
        )
        if args.json:
            print(json.dumps(report, ensure_ascii=False, indent=2))
        else:
            print_report(report)
            print(f"Report: {project.qa_dir / 'report.json'}")
            for check in report["checks"]:
                if check.get("check") == "stills":
                    for still in check.get("frames", []):
                        print(f"  still frame {still.get('frame')}: {still.get('path')}")
        return 0 if report["ok"] else 1
    except WfdError as error:
        print(f"ERROR {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
