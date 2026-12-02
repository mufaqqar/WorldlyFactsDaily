---
name: Remotion Documentary Scenes
description: Build cinematic documentary scenes in the shared Remotion template with map, timeline, stats, comparison, ranking and caption primitives
---

# Remotion documentary scenes

Use this skill when authoring `spec.json` or extending
`src/components/cinematic/`. The composition `WorldlyFactsVideo` is generic and
driven by props; do not create a new composition per topic.

## Files

| Path | Role |
| --- | --- |
| `src/templates/documentary/spec.ts` | `VideoSpec` types, `normalizeSpec`, timing |
| `src/templates/documentary/MainVideo.tsx` | sequences, audio, music, SFX, HUD |
| `src/templates/documentary/SceneRouter.tsx` | scene type -> component |
| `src/templates/documentary/scenes/*` | one file per scene type |
| `src/components/cinematic/*` | reusable primitives |
| `production/<slug>/spec.json` | the actual content |

## Scene payloads

```jsonc
{ "type": "map", "map": { "markers": [{ "label": "Algeria", "lat": 28, "lon": 2.6, "value": "2.38M km²", "iso": "DZA" }] } }
{ "type": "timeline", "timeline": [{ "year": "7,000 BP", "title": "Green peak", "detail": "..." }] }
{ "type": "stats", "stats": [{ "label": "Area", "value": "9.2M km²", "detail": "31% of Africa" }] }
{ "type": "comparison", "comparison": { "left": { "label": "Sahara", "value": "9.2" }, "right": { "label": "USA", "value": "9.8" }, "verdict": "..." } }
{ "type": "ranking", "ranking": { "title": "Area · M km²", "items": [{ "rank": 1, "label": "Sahara", "value": "9.2" }] } }
{ "type": "quote", "quote": { "text": "...", "author": "...", "role": "..." } }
```

## Timing contract

Python and Remotion must agree:

```text
frames(scene) = max(45, ceil((durationMs / 1000 + 0.25) * fps))
```

`calculateMetadata` reads the real audio durations. Never hardcode a duration
that disagrees with the MP3.

## Motion rules

- Only `useCurrentFrame()`, `interpolate()`, `spring()`.
- Stagger word reveals ~4 frames; keep titles on screen long enough to read
  (about 0.3 s per word plus 1 s).
- Camera moves are slow: scale 1.0 -> 1.08 over the scene, never a snap.
- Every transition has a reason (place change, time jump, scale shift).
- Reserve the caption band: content must end above it.

## Layout rules

- Vertical safe margins: `safeTop 138`, `safeBottom 132`, side `6.8%`.
- One focal element; headline <= 2 lines at the fitted size.
- Charts need units, a readable axis/label, and values from `research.json`.
- Use `staticFile()` for every asset; audio paths are relative to `public/`.

## Commands

```bash
npx remotion studio --no-open
npx tsc --noEmit
npx remotion still WorldlyFactsVideo <os-temp>/qa.png \
  --props=production/<slug>/spec.json --frame=<n>
npx remotion render WorldlyFactsVideo out/<slug>.mp4 \
  --props=production/<slug>/spec.json
```

QA stills go to an OS temp folder, never `out/`.

## Pitfalls

- Duplicating captions inside a scene (the template already renders them).
- Text below the caption band or off the safe area.
- A map marker without a value or a chart without units.
- CSS animations, timers or randomness — they break deterministic rendering.
- Editing existing topic compositions instead of the shared template.
