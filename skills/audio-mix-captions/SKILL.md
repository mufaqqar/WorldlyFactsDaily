---
name: Audio Mix And Captions
description: Mix narration, music and SFX with ducking and loudness targets, and produce word-synced English or Spanish captions
---

# Audio mix and captions

Use this skill after narration exists and before rendering.

## Targets

| Metric | Target |
| --- | --- |
| Integrated loudness | -16 LUFS |
| True peak | <= -1.5 dBTP |
| Music under voice | at least 12 dB down |
| Silence ratio | < 0.6 per scene |
| Caption line | <= 42 chars, <= 2 lines |

## Mix

```bash
python scripts/audio-mixer.py --project <slug>
python scripts/audio-mixer.py --project <slug> --analyze <file>
```

Writes `production/<slug>/audio/mix.wav` and `mix-report.json`, using the same
scene timeline as Remotion (padding 0.25 s, min 45 frames).

### Ducking on the bundled ffmpeg

The Remotion ffmpeg is a stripped build. It often lacks `sidechaincompress`,
`volumedetect`, `highpass` and `blackdetect`.

- The mixer checks capabilities and uses **window ducking** (music reduced over
  each narration span) with `ducking_method: "window"`.
- Peak falls back to `loudnorm` `input_tp` when `volumedetect` is missing.
- This is expected, not an error. Report the method.

## Captions

```bash
python scripts/generate-captions.py --project <slug>
```

Writes `public/voiceover/<slug>/captions/full.<lang>.srt` / `.vtt` and keeps
word timings in `spec.json`.

- Edge TTS provides real `WordBoundary` timings; other providers are estimated.
- Pronunciation respellings are audio-only; captions are rebuilt from the
  original text.
- Cues must not overlap and must end inside the audio duration.
- Keep numbers and units intact; do not split "9.2" from "million".
- English sentence case, Spanish accents and inverted punctuation.

## Listening checks

- First word starts at the scene start, not 0.5 s late.
- No SFX over a key word or number.
- Scene joins have no click or abrupt cut.
- Music does not mask consonants on phone speakers.

## Failure handling

- Clipping: lower narration gain or music volume before rendering.
- Mostly silent file: the narration is missing or empty — regenerate that scene.
- Caption drift > 120 ms: regenerate with the current audio; do not hand-nudge
  unless the provider has no timings.
