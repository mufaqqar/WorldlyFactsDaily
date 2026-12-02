# Production pipeline

Every command runs from the repository root. Python 3.10+ with `edge-tts`,
`numpy`, `Pillow`, `opencv-python`, `rapidocr-onnxruntime` and `requests`.
Remotion 4.x and Node are required for stills and rendering.

## 0. Queue and intake

Read `AGENTS.md` and `todo.md` first. Do not build a `DONE` or unapproved topic.

```bash
python scripts/pipeline.py list
python scripts/pipeline.py new --topic "The Silk Road" --project silk-road \
  --language en --format vertical --provider edge
```

This creates `production/<slug>/research.json`, `script.json`, `storyboard.json`
and `spec.json` scaffolding.

## 1. Research

```bash
python scripts/research.py build --topic "The Silk Road" --project silk-road \
  --wikidata Q154 --url "https://whc.unesco.org/en/list/144"
python scripts/research.py add-source --project silk-road --url "https://..."
python scripts/research.py add-claim --project silk-road \
  --text "The Silk Road network peaked between the 2nd century BCE and 15th century CE." \
  --source src-xxxxxxxxxx --source src-yyyyyyyyyy --metric period --date 2024-01-01
python scripts/research.py check --project silk-road
```

Exit non-zero = blocking errors. Warnings include single-source claims and
conflicts.

## 2. Fact-check

Re-read the sources, resolve conflicts, and set claim status. The fact-checker
agent writes `production/<slug>/qa/fact-check.md`. Script writing starts only
when there are no blocking errors.

## 3. Script

Fill `production/<slug>/script.json` (see the `factual-scriptwriting` skill) and
`storyboard.json`. Scene types: `intro`, `fact`, `map`, `timeline`, `stats`,
`quote`, `comparison`, `ranking`, `outro`.

## 4. Voice

```bash
python scripts/voiceover.py --list-providers
python scripts/voiceover.py --project silk-road --dry-run
python scripts/voiceover.py --project silk-road --provider edge
```

Writes `public/voiceover/<slug>/<scene-id>.mp3`, fills `durationMs`,
`audioDurationMs` and `captions` in `spec.json`, and caches by text + voice.
Re-run a single scene with `--only 03-map` (add `--force` only if the text
changed).

## 5. Captions

```bash
python scripts/generate-captions.py --project silk-road
```

Writes `public/voiceover/<slug>/captions/full.<lang>.srt` and `.vtt`, and checks
cue overlap and drift.

## 6. Compose

Build `production/<slug>/spec.json` from the script, narration, assets and map
data. Preview:

```bash
npx remotion studio --no-open
```

Stills during layout work go to an OS temp folder:

```bash
npx remotion still WorldlyFactsVideo "$env:TEMP\qa-01.png" \
  --props=production/silk-road/spec.json --frame=120
```

## 7. Mix

```bash
python scripts/audio-mixer.py --project silk-road
```

Writes `production/silk-road/audio/mix.wav` and `mix-report.json`. Targets:
-16 LUFS, peak <= -1.5 dBTP, music ducked under narration.

## 8. QA gate

```bash
python scripts/video-qa.py --project silk-road --stills --ocr
```

Fails on schema, missing assets, missing audio, clipping, duplicate images,
caption overlap, text outside the safe area and near-black stills. Final-video
QA also checks loudness against the spec target (default -14 LUFS). Report:
`production/<slug>/qa/report.json`.

## 9. Render and package

```bash
python scripts/pipeline.py render --project silk-road --seo
```

Renders `out/silk-road.mp4`, loudness-normalises the audio track to the spec's
`loudnessTarget` (default -14 LUFS, true peak <= -1.5 dBTP) without re-encoding
the video, re-runs QA on the MP4, writes `out/silk-road-metadata.txt` and
`production/silk-road/seo.json`.

Normalise an already-rendered file on its own:

```bash
python scripts/audio-mixer.py --normalize-video out/silk-road.mp4
```

Or the whole chain in one command:

```bash
python scripts/pipeline.py all --project silk-road --stills --ocr
```

## 10. Delivery

- `out/<slug>.mp4` — final video only.
- `out/<slug>-metadata.txt` — title, description, tags, hashtags, thumbnail brief.
- QA stills stay in the OS temp directory.
- If the topic came from `todo.md`, mark it `DONE` with the output path.

## Status and troubleshooting

```bash
python scripts/pipeline.py status --project silk-road
python scripts/test_pipeline.py              # offline suite
WFD_LIVE_TEST=1 python scripts/test_pipeline.py   # includes live Edge TTS
```

| Symptom | Cause | Fix |
| --- | --- | --- |
| `No such filter: sidechaincompress` | stripped bundled ffmpeg | mixer already falls back to window ducking; check `ducking_method` |
| `volumedetect`/`blackdetect` unavailable | same build | report as a limitation; loudness uses `loudnorm` |
| QA fails: audio missing | voice not generated | run `voiceover.py` |
| QA fails: image license | no manifest entry | add `assets/manifest.json` record |
| Render blocked by QA | real error | fix it; `--force` is not a QA strategy |
| Duration mismatch | stale `durationMs` | re-run voice or captions |
