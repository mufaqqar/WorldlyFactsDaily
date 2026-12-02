#!/usr/bin/env python3
"""Generate per-scene and full-length captions (JSON, SRT, VTT)."""

from __future__ import annotations

import argparse
import json
import sys

from wfd.captions import write_project_captions
from wfd.project import resolve_project
from wfd.util import WfdError


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Generate captions for a project.")
    parser.add_argument("--project", required=True)
    parser.add_argument("--only", help="Comma-separated scene ids")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)
    try:
        project = resolve_project(args.project)
        result = write_project_captions(
            project,
            only={item.strip() for item in args.only.split(",")} if args.only else None,
        )
        if args.json:
            print(
                json.dumps(
                    {
                        **result,
                        "srt": str(result["srt"]),
                        "vtt": str(result["vtt"]),
                    },
                    ensure_ascii=False,
                    indent=2,
                )
            )
        else:
            print(f"Captions: {result['cues']} cues, {result['words']} words")
            print(f"  {result['srt']}")
            print(f"  {result['vtt']}")
            for scene in result["scenes"]:
                marker = "estimated" if scene["estimated"] else "aligned"
                print(f"  {scene['id']:<24} {scene['cues']:>3} cues  {marker}")
        return 0
    except WfdError as error:
        print(f"ERROR {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
