# Production projects

One folder per video: `production/<slug>/`. The folder is the source of truth
between research and render; `src/` only contains the generic template.

```
production/<slug>/
  research.json          sources, claims, conflicts, as_of
  script.json            scenes, narration, on-screen copy, hook
  storyboard.json        visual plan per scene, claim ids, transitions
  spec.json              VideoSpec used by WorldlyFactsVideo
  assets/manifest.json   license + source for every non-shared image
  audio/mix.wav          preview mix (not shipped)
  audio/mix-report.json  loudness, peak, silence, ducking method
  qa/report.json         latest quality-gate report
  qa/stills.json         still frames + OCR boxes (paths in OS temp)
  qa/fact-check.md       fact-checker verdicts (when used)
  seo.json               machine-readable YouTube package
  run.json               stage-by-stage run summary
```

Shared media lives outside the project:

- `public/voiceover/<slug>/` — narration MP3s and `captions/`
- `public/images/<slug>/` — topic images
- `public/flags/`, `public/audio/`, `public/data/geo/` — shared, do not duplicate

## Demo

`production/demo-sahara/` is a pipeline test, not a queued publication. It
exercises all nine scene types with free Edge TTS narration.

```bash
python scripts/pipeline.py status --project demo-sahara
python scripts/pipeline.py qa --project demo-sahara --stills --ocr
```

## Create a real project

```bash
python scripts/pipeline.py new --topic "<topic>" --project <slug>
```

Then follow `docs/PIPELINE.md`. Do not copy a previous project's spec blindly:
narration, claims and assets must match the new topic.

## Rules

- Never store keys or tokens in a project file.
- Never put QA stills or thumbnails in `out/`.
- Keep `spec.json` durations in sync with the actual MP3s.
- Update `assets/manifest.json` when an image changes.
- A project is deliverable only when `qa/report.json` passes and the final MP4
  exists in `out/`.
