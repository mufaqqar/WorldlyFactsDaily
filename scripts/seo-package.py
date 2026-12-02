#!/usr/bin/env python3
"""Generate the YouTube publishing package for a project."""

from __future__ import annotations

import argparse
import json
import sys

from wfd.project import resolve_project
from wfd.seo import build_seo, write_seo
from wfd.util import WfdError


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Generate YouTube SEO metadata and thumbnail concept.")
    parser.add_argument("--project", required=True)
    parser.add_argument("--language", choices=["en", "es"])
    parser.add_argument("--print", dest="print_package", action="store_true")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)
    try:
        project = resolve_project(args.project)
        package = build_seo(project, language=args.language)
        seo_json, metadata = write_seo(project, package)
        if args.json:
            print(json.dumps(package, ensure_ascii=False, indent=2))
        else:
            print(f"SEO JSON:  {seo_json}")
            print(f"Metadata:  {metadata}")
            print(f"Title:     {package['title']}")
            print(f"Hashtags:  {' '.join(package['hashtags'])}")
            print(f"Keywords:  {', '.join(package['keywords'][:12])}")
        if args.print_package:
            print("\n" + "=" * 72 + "\n")
            print(metadata.read_text(encoding="utf-8"))
        return 0
    except WfdError as error:
        print(f"ERROR {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
