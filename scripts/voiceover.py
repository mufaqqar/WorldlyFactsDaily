#!/usr/bin/env python3
"""Generate scene-by-scene narration with a provider chain and cache.

Examples
--------
python scripts/voiceover.py --project roman-aqueducts
python scripts/voiceover.py --project roman-aqueducts --provider openai --voice onyx
python scripts/voiceover.py --list-providers
"""

from __future__ import annotations

import argparse
import json
import sys

from wfd.project import resolve_project
from wfd.tts import (
    DEFAULT_VOICES,
    PROVIDER_KIND,
    TTSError,
    VoicePreset,
    synthesize_project,
)
from wfd.util import WfdError, eleven_key, env_value


def list_providers() -> int:
    print("TTS providers")
    print(f"  {'provider':<12} {'kind':<16} default voice (en)")
    for provider, kind in PROVIDER_KIND.items():
        default = DEFAULT_VOICES.get(provider, {}).get("en", "")
        print(f"  {provider:<12} {kind:<16} {default}")
    print("\nKeys (values are never printed):")
    print(f"  ElevenLabs: {'set' if eleven_key() else 'missing'}")
    print(f"  OpenAI:     {'set' if env_value('OPENAI_API_KEY') else 'missing'}")
    print(f"  Google:     {'set' if env_value('GOOGLE_TTS_API_KEY', 'GOOGLE_TTS_ACCESS_TOKEN') else 'missing'}")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Generate narration for a project.")
    parser.add_argument("--project", help="Project slug or path")
    parser.add_argument("--provider", choices=["edge", "openai", "elevenlabs", "google", "gtts"])
    parser.add_argument("--voice")
    parser.add_argument("--force", action="store_true", help="Ignore the cache and regenerate")
    parser.add_argument("--only", help="Comma-separated scene ids")
    parser.add_argument("--dry-run", action="store_true")
    parser.add_argument("--list-providers", action="store_true")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args(argv)

    if args.list_providers:
        return list_providers()
    if not args.project:
        parser.error("--project is required unless --list-providers is used")

    try:
        project = resolve_project(args.project)
        spec = project.load("spec")
        if not spec:
            raise WfdError(f"Missing {project.path('spec')}")
        preset = VoicePreset.from_dict({**(spec.get("voice") or {}), "provider": args.provider or (spec.get("voice") or {}).get("provider", "edge"), "voice": args.voice or (spec.get("voice") or {}).get("voice", "")})
        print(f"Project: {project.slug}")
        print(f"Provider: {preset.provider} ({PROVIDER_KIND.get(preset.provider, 'unknown')})")
        print(f"Voice: {preset.voice}")
        print(f"Scenes: {len(spec.get('scenes', []))}")
        results = synthesize_project(
            project,
            force=args.force,
            only={item.strip() for item in args.only.split(",")} if args.only else None,
            provider=args.provider,
            voice=args.voice,
            dry_run=args.dry_run,
        )
        if args.json:
            print(json.dumps(results, ensure_ascii=False, indent=2))
        if args.dry_run:
            print("Dry run only; no audio generated.")
        else:
            total = sum(int(item.get("durationMs") or 0) for item in results)
            print(f"Done: {len(results)} scenes, {total / 1000:.1f}s narration")
            for item in results:
                for warning in item.get("warnings", []):
                    print(f"  WARNING {warning}")
        return 0
    except (WfdError, TTSError) as error:
        print(f"ERROR {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
