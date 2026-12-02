# Architecture

WorldlyFactsDaily is a spec-driven documentary short factory layered on top of
the existing Remotion showcase. Nothing in the old per-topic compositions was
removed: the new system adds one generic composition, a Python pipeline and an
agent team.

```
topic
  │
  ▼
production/<slug>/research.json   ← sources, claims, conflicts
  │
  ▼
production/<slug>/script.json     ← scenes + narration + on-screen copy
  │
  ▼
public/voiceover/<slug>/*.mp3     ← one file per scene + word timings
  │
  ▼
production/<slug>/spec.json       ← VideoSpec (the render contract)
  │
  ├── audio mix  → production/<slug>/audio/mix.wav
  ├── captions   → public/voiceover/<slug>/captions/*.srt|vtt
  ▼
WorldlyFactsVideo (Remotion)
  │
  ▼
out/<slug>.mp4 + out/<slug>-metadata.txt
```

## Layers

| Layer | Location | Responsibility |
| --- | --- | --- |
| Agents | `.opencode/agents/*.md` | Ten roles: orchestration, research, facts, script, voice, visuals, motion, audio, QA, SEO |
| Skills | `.opencode/skills/*/SKILL.md` | Procedural knowledge loaded on demand |
| CLI | `scripts/*.py` | Thin command wrappers |
| Library | `scripts/wfd/` | Research, schema, TTS, audio, captions, QA, SEO, orchestration |
| Template | `src/templates/documentary/` | Generic composition, scenes, timing |
| Primitives | `src/components/cinematic/` | Backgrounds, titles, captions, map, stats, charts, timeline |
| Projects | `production/<slug>/` | Research, script, storyboard, spec, assets manifest, audio, QA |
| Media | `public/` | Audio, flags, images, map data (served by `staticFile`) |
| Output | `out/` | Final MP4 + metadata only |

## Data contracts

- `research.json` — `sources[]` with `id`, `url`, `publisher`, `accessed`,
  `published`; `claims[]` with `source_ids`, `status`, `value`, `metric`,
  `reference_date`; `conflicts[]`. Validated by `scripts/wfd/schema.py`.
- `script.json` — `slug`, `title`, `language`, `hook`, `scenes[]` with `id`,
  `type`, `narration`, `heading`/`body`, visual payload.
- `spec.json` — `VideoSpec` in `src/templates/documentary/spec.ts`: title,
  format, dimensions, audio, captions, scene payloads, sources, music/SFX.
- `assets/manifest.json` — one entry per non-shared image with `source`,
  `license`, `licenseUrl`, `sceneIds`.

## Timing

The only timing source of truth is the narration file. Python and Remotion apply
the same formula:

```text
frames = max(45, ceil((durationMs / 1000 + 0.25) * fps))
```

`calculateMetadata` re-reads audio durations at render time, so re-generating one
scene re-times the video automatically. `spec.json` never stores a duration that
contradicts the MP3.

## Audio

`WorldlyFactsVideo` places one `<Audio>` per scene at its cumulative offset, a
looped music bed at `musicVolume`, and SFX at scene changes. The Python mixer
builds a preview WAV with the identical timeline for loudness and ducking checks.
On the bundled stripped ffmpeg it uses window ducking instead of
`sidechaincompress` and records the method in `mix-report.json`.

Remotion renders audio at unity, so the delivered MP4 is quieter than a published
video should be. After every render the pipeline runs `normalize_video_audio()`:
measure with `loudnorm`, apply a two-pass linear/dynamic pass with the video
stream copied, then a measured gain correction so the file lands on the spec's
`loudnessTarget` (default -14 LUFS) with true peak <= -1.5 dBTP. QA re-measures
the final MP4 and warns if it drifts more than 2 LU from target.

## Visuals

The template supports nine scene types: intro, fact, map, timeline, stats,
comparison, ranking, quote, outro. Maps are rendered from Natural Earth GeoJSON
at runtime via `staticFile`, so no tile server or network is needed. Captions are
word-synced and reserved their own band; scene content must stay above it.

## Safety and provenance

- `.env` is untracked and ignored; `.env.example` documents variable names only.
- Keys are never printed. Edge TTS is the free default; paid providers require an
  explicit choice.
- Every published claim traces to `research.json`; the fact-checker blocks
  unsupported statements and surfaces conflicts instead of resolving them
  silently.
- Every non-shared image has a license and source entry.

## Extending

- New scene type: add it to `SCENE_TYPES` in `spec.ts` and `wfd/schema.py`, add a
  component under `src/templates/documentary/scenes/`, route it in
  `SceneRouter.tsx`, and document it in the `remotion-documentary-scenes` skill.
- New provider: add it to `wfd/tts.py` and the `voiceover.py` choices, with cost
  and key handling stated in the `voiceover-production` skill.
- New agent: add `.opencode/agents/<id>.md`, run
  `python scripts/sync_definitions.py`, and update the orchestrator handoff list.
