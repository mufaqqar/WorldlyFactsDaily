---
name: Video Quality Gate
description: Run schema, asset, audio, still-frame OCR and final-MP4 checks, and report precise defects before delivery
---

# Video quality gate

Use this skill before every render and again on the final MP4. A gate is not a
vibe check; it is a command with a report.

## Pre-render

```bash
python scripts/video-qa.py --project <slug> --stills --ocr
```

Report: `production/<slug>/qa/report.json`; stills go to an OS temp folder.

### What is checked

| Area | Failure examples |
| --- | --- |
| Schema | missing field, unknown scene type, bad format size, duplicate ids |
| Research | claim without source, unknown source id, unresolved conflict |
| Assets | missing file, < 8 KB, duplicate hash, no manifest license |
| Audio | no narration, short file, > 85% silence, clipping, caption overlap |
| Text | heading/body too long for the frame |
| Stills | render failed, near-black frame, OCR text outside safe area, OCR boxes overlap |
| Timeline | < 20 s or > 180 s for the short format |

## Visual pass with OCR

OCR boxes are the reliable proxy when you cannot view the image:

- expected headline present and inside margins;
- captions not covering headline/chart labels;
- map/chart labels not colliding;
- source line readable;
- no repeated brand line competing with the HUD.

Tune the scene, not the threshold. A warning that points at real overlap is a
defect.

## Final MP4

```bash
python scripts/pipeline.py qa --project <slug> --video out/<slug>.mp4
```

Checks streams, resolution, fps, duration against the spec timeline, black
frames (if `blackdetect` exists) and loudness. If a filter is unavailable, the
report says so; that is a limitation, not a pass.

## Delivery contract

- `out/<slug>.mp4` — final video only.
- `out/<slug>-metadata.txt` — SEO package.
- No thumbnails, no QA PNGs, no intermediates in `out/`.

## Honesty rule

State what you verified and with which command. Never report "looks good" when
you only ran a schema check. If you cannot inspect something (for example a
visual model is unavailable), say exactly that.
