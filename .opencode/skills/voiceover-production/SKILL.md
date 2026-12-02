---
name: Voiceover Production
description: Generate scene narration with Edge TTS or a configured paid provider, with caching, pronunciation and real word timings
---

# Voiceover production

Use this skill before any composition timing work: **narration comes first**,
durations come from the audio files.

## Providers

| Provider | Cost | Key | Notes |
| --- | --- | --- | --- |
| `edge` | free | none | default; returns word boundaries |
| `gtts` | free/unofficial | none | emergency fallback only |
| `openai` | paid | `OPENAI_API_KEY` | good quality, no word boundaries |
| `elevenlabs` | paid | any `*ELEVEN*` var | expressive, slower |
| `google` | paid | `GOOGLE_TTS_API_KEY` | cloud voices |

Never describe a paid provider as free. Never print a key.

## Commands

```bash
python scripts/voiceover.py --list-providers
python scripts/voiceover.py --project <slug> --dry-run
python scripts/voiceover.py --project <slug> --provider edge
python scripts/voiceover.py --project <slug> --only 03-map --force
```

Output: `public/voiceover/<slug>/<scene-id>.mp3`, with `durationMs`,
`audioDurationMs` and `captions` written into `spec.json`.

## Voice selection

- English: `en-US-GuyNeural` (warm documentary), `en-GB-RyanNeural` (authority).
- Spanish: `es-ES-AlvaroNeural` (neutral), `es-MX-JorgeNeural` (LatAm).
- Keep one voice per series unless the format calls for a second narrator.
- Match pace to genre: history 145-155 wpm, explainer 155-165 wpm.

## Pronunciation

Add audio-only respellings in the project pronunciation map for names, acronyms
and foreign terms. Captions are re-estimated from the original text, so the
phonetic spelling never appears on screen.

## Caching

Narration is cached by provider + voice + text + settings. A cache hit is
reused; `--force` is only for changed text. Do not regenerate the whole project
to fix one scene.

## Verification

- Duration matches the file within 180 ms.
- No clipping, no long leading silence, no cut final word.
- Word timings monotonic and inside the file duration.
- Captions exist for every scene, or the reason is recorded.

## Fallback ladder

`edge` -> `gtts` -> stop. If the key is invalid (`401`), fall back and report.
If the network is down, stop; never synthesize a placeholder tone.
