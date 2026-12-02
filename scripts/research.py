#!/usr/bin/env python3
"""Source-first research builder and validator.

Examples
--------
python scripts/research.py build --topic "Roman aqueducts" --project roman-aqueducts
python scripts/research.py check --project roman-aqueducts
python scripts/research.py add-claim --project roman-aqueducts --text "..." --source src-abc123
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from wfd.project import Project, resolve_project
from wfd.research import (
    ResearchError,
    add_claim,
    add_source,
    build_research,
    check_research,
    fetch_url_source,
)
from wfd.util import PRODUCTION, WfdError, now_iso, read_json, slugify, today, write_json


def _project_for(args: argparse.Namespace) -> Project:
    if getattr(args, "project", None):
        try:
            return resolve_project(args.project)
        except WfdError:
            slug = args.slug or slugify(args.topic or args.project)
            if not slug:
                raise WfdError("Pass --slug for a new project")
            return Project(slug, PRODUCTION / slug).ensure()
    if getattr(args, "topic", None):
        slug = args.slug or slugify(args.topic)
        return Project(slug, PRODUCTION / slug).ensure()
    raise WfdError("Pass --project or --topic")


def cmd_build(args: argparse.Namespace) -> int:
    research = build_research(
        args.topic,
        language=args.language,
        wiki_limit=args.wiki_limit,
        wikidata_id=None if args.no_wikidata else args.wikidata,
        urls=args.url or [],
        as_of=args.as_of,
        methodology=args.methodology,
    )
    research["built_at"] = now_iso()
    if args.out:
        write_json(args.out, research)
        destination = Path(args.out)
    else:
        project = _project_for(args)
        project.save("research", research)
        destination = project.path("research")
    print(f"Research written: {destination}")
    print(f"  sources: {len(research.get('sources', []))}")
    print(f"  claims:  {len(research.get('claims', []))}")
    print(f"  entities:{len(research.get('entities', []))}")
    print(f"  conflicts: {len(research.get('conflicts', []))}")
    for warning in (research.get("warnings") or [])[:8]:
        print(f"  WARNING {warning}")
    if args.json:
        print(json.dumps({k: research.get(k) for k in ("topic", "as_of", "sources", "claims", "conflicts")}, ensure_ascii=False, indent=2))
    return 0


def cmd_check(args: argparse.Namespace) -> int:
    if args.path:
        data = read_json(args.path)
        if not isinstance(data, dict):
            raise WfdError(f"Not a research object: {args.path}")
    else:
        project = resolve_project(args.project)
        data = project.load("research")
        if not data:
            raise WfdError(f"Missing {project.path('research')}")
        if args.save:
            project.save("research", data)
    report = check_research(data)
    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        print(f"Research: {'PASS' if report['ok'] else 'FAIL'}")
        for error in report["errors"]:
            print(f"  ERROR   {error}")
        for warning in report["warnings"]:
            print(f"  WARNING {warning}")
        for conflict in report["conflicts"]:
            print(f"  CONFLICT {conflict['topic']}: {conflict['detail']}")
    return 0 if report["ok"] else 1


def cmd_add_claim(args: argparse.Namespace) -> int:
    project = resolve_project(args.project)
    claim = add_claim(
        project,
        args.text,
        args.source or [],
        status=args.status,
        value=args.value,
        unit=args.unit,
        metric=args.metric,
        reference_date=args.date,
    )
    print(f"Added claim {claim['id']}")
    print(json.dumps(claim, ensure_ascii=False, indent=2))
    return 0


def cmd_add_source(args: argparse.Namespace) -> int:
    project = resolve_project(args.project)
    source = {}
    if args.url:
        try:
            source = fetch_url_source(args.url)
        except ResearchError as error:
            print(f"WARNING could not fetch metadata: {error}", file=sys.stderr)
    source.update(
        {
            "url": args.url,
            "title": args.title or source.get("title") or args.url,
            "publisher": args.publisher or source.get("publisher") or "",
            "published": args.published or source.get("published"),
            "accessed": args.accessed or today(),
            "type": args.type,
        }
    )
    added = add_source(project, source)
    print(f"Added source {added['id']}: {added['title']}")
    return 0


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Build and validate sourced research JSON.")
    sub = parser.add_subparsers(dest="command", required=True)

    build = sub.add_parser("build", help="Search Wikipedia/Wikidata and write research.json")
    build.add_argument("--topic", required=True)
    build.add_argument("--project")
    build.add_argument("--slug")
    build.add_argument("--out")
    build.add_argument("--language", default="en", choices=["en", "es"])
    build.add_argument("--wiki-limit", type=int, default=4)
    build.add_argument("--wikidata", help="Wikidata entity id, e.g. Q142")
    build.add_argument("--no-wikidata", action="store_true")
    build.add_argument("--url", action="append", help="Additional primary source URL")
    build.add_argument("--as-of", default=today())
    build.add_argument("--methodology")
    build.add_argument("--json", action="store_true")
    build.set_defaults(func=cmd_build)

    check = sub.add_parser("check", help="Validate sources, claims and conflicts")
    check.add_argument("--project")
    check.add_argument("--path")
    check.add_argument("--save", action="store_true", help="Persist detected conflicts")
    check.add_argument("--json", action="store_true")
    check.set_defaults(func=cmd_check)

    claim = sub.add_parser("add-claim", help="Record a sourced claim")
    claim.add_argument("--project", required=True)
    claim.add_argument("--text", required=True)
    claim.add_argument("--source", action="append", required=True)
    claim.add_argument("--status", default="verified", choices=["verified", "conflicting", "unverified"])
    claim.add_argument("--value")
    claim.add_argument("--unit")
    claim.add_argument("--metric")
    claim.add_argument("--date", default=today())
    claim.set_defaults(func=cmd_add_claim)

    source = sub.add_parser("add-source", help="Add a primary/web source")
    source.add_argument("--project", required=True)
    source.add_argument("--url", required=True)
    source.add_argument("--title")
    source.add_argument("--publisher")
    source.add_argument("--published")
    source.add_argument("--accessed", default=today())
    source.add_argument("--type", default="web")
    source.set_defaults(func=cmd_add_source)
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)
    try:
        return int(args.func(args))
    except (WfdError, ResearchError) as error:
        print(f"ERROR {error}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
