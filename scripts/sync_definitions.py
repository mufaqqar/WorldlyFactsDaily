"""Copy runtime agent/skill definitions into the human-readable mirror.

The OpenCode runtime loads agents from `.opencode/agents/` and skills from
`.opencode/skills/`. `agents/` and `skills/` mirror those files for readers and
code review. Run this after editing a definition; `--check` fails when the
mirror is stale (useful in CI).

Usage:
  python scripts/sync_definitions.py
  python scripts/sync_definitions.py --check
"""

from __future__ import annotations

import argparse
import filecmp
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MIRRORS = [
    (ROOT / ".opencode" / "agents", ROOT / "agents"),
    (ROOT / ".opencode" / "skills", ROOT / "skills"),
]


def iter_sources(root: Path):
    if not root.exists():
        return
    for path in sorted(root.rglob("*.md")):
        yield path, path.relative_to(root)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Sync agent/skill definitions")
    parser.add_argument("--check", action="store_true", help="Report drift only")
    args = parser.parse_args(argv)

    drift: list[str] = []
    copied = 0
    for source_root, mirror_root in MIRRORS:
        for source, relative in iter_sources(source_root):
            target = mirror_root / relative
            if target.exists() and filecmp.cmp(source, target, shallow=False):
                continue
            drift.append(str(relative).replace("\\", "/"))
            if not args.check:
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, target)
                copied += 1

    if args.check and drift:
        print("Mirror is stale; run python scripts/sync_definitions.py:")
        for item in drift:
            print(f"  {item}")
        return 1
    if args.check:
        print("Agent/skill mirror is in sync.")
        return 0
    print(f"Synced {copied} file(s).")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
