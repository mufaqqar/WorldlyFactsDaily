# WorldlyFactsDaily — Repository Audit

**Audit date:** 2026-12-02
**Auditor:** OpenCode (senior video-production architecture pass)
**Scope:** Full repository inspection. No production files were modified during the audit.

---

## 1. Executive summary

This repository is a **mature Remotion showcase**, not a greenfield
`WorldlyFactsDaily` project. It already contains **22 registered compositions**,
roughly **240 React/TSX source files**, **19 voice-over generators**, **13 asset
fetchers**, and **20 QA/OCR scripts**. It has real, finished videos in `out/` and
a large tracked media library in `public/`.

The foundation is strong:

- Audio-driven scene timing (`calculateMetadata` + `getAudioDuration`) is already
  the house pattern and is correct for documentary work.
- Visual language is consistent: dark palettes, gold accents, spring-driven
  motion, `staticFile()` assets, reusable scene/HUD/profile structure.
- Edge TTS, ElevenLabs, Google Translate TTS, numpy score synthesis, OCR QA and
  ffprobe validation all already exist somewhere in the repo.

The gaps are **systemic, not cosmetic**:

1. There is no single production pipeline — each video is a bespoke copy.
2. Voice-over logic is duplicated across 19 scripts, with no cache and several
   provider-specific copies.
3. There is no research layer, no source schema, and no fact-check artifact.
4. There are no captions/subtitles at all.
5. QA is per-video and mostly manual/OCR; there is no universal gate.
6. There is no SEO/publishing package generator.
7. There are no OpenCode agents/skills for this workflow, and no `opencode.json`.
8. `.env` is **tracked by git** — the ElevenLabs key is in repository history.
9. `.gitignore` ignores `src/` and `public/`, which is stale and will silently
   drop new source/media files.

The upgrade therefore is **additive**: keep every existing composition and video
untouched, introduce a shared `wfd` Python toolkit, a spec-driven documentary
template, cinematic components, agents, skills and hard QA gates. Existing videos
remain buildable exactly as before.

---

## 2. What exists today

### 2.1 Compositions (`src/Root.tsx`)

| Composition | Format | Audio |
| --- | --- | --- |
| `TopEducatedCountries` | 1080×1920 | narration + score |
| `TopBeautifulCapitals` | 1080×1920 | narration + score |
| `TopLargestEconomies` | 1080×1920 | narration + score |
| `TopLargestCompanies` | 1080×1920 | narration + score |
| `TopWarplanes` | 1080×1920 | narration + score |
| `TopCricketPlayers` | 1080×1920 | narration + score |
| `TopFastestHumans` | 1080×1920 | narration + score |
| `TopExpensiveThings` | 1080×1920 | narration + score |
| `TopBillionaireMansions` | 1080×1920 | narration + score |
| `TopLuxuryBikes` | 1080×1920 | narration + score |
| `TopLuxuryCars` | 1080×1920 | narration + score |
| `TopFootballPlayers` | 1080×1920 | narration + score |
| `BeautifulPlaces` | 1080×1920 | narration + score |
| `MostDangerousArmies` | 1080×1920 | narration + score |
| `TopUniversities` | 1080×1920 | narration + score |
| `TopUniversitiesTablet` | landscape | narration + score |
| `MostPopulousCountries` | 1080×1920 | narration + score |
| `MostExpensiveCities` | 1080×1920 | narration + score |
| `RichestPeople` | 1080×1920 | narration + score |
| `SteelProducers` | 1080×1920 | narration + score |
| `RichestCountries` | 1080×1920 | narration + score |
| `MufaqarVertical` | 1080×1920 | silent |
| `MufaqarIntro` | 1920×1080 | silent |
| `ShowcaseIntro` | 1920×1080 | silent |

**Reusable patterns worth keeping:**

- `src/fonts.ts` — Inter + Space Grotesk + mono, already loaded through
  `@remotion/google-fonts`.
- `src/luxury-cars/MainVideo.tsx` — canonical audio-driven timing, music bed,
  SFX, global fade, named sequences. This is the reference implementation.
- Scene structure: `IntroScene` → `Profile` per item → `OutroScene`, plus
  `Background`, `Hud`, `RankingBadge`, counters and bars.
- Shared audio beds: `public/audio/music-*.wav`,
  `public/audio/sfx-{whoosh,tick,impact,shimmer}.wav`.
- `TopUniversities` already proves the codebase can do both portrait and
  landscape from one component set.

### 2.2 Scripts

- **Voice-over:** 19 scripts. Most call ElevenLabs directly with urllib; some use
  edge-tts; fallback logic differs per file. No cache, no pronunciation
  dictionary, no provider abstraction, no scene-level metadata.
- **Assets:** 13 Wikipedia/Openverse/flagcdn fetchers. Working but duplicated.
  Only the places video writes a `photos.json` credit manifest.
- **Audio:** numpy synthesis for music/SFX, plus
  `check_audio_alignment.py` (envelope NCC) and several OCR QA scripts.
- **No tests.** No schema validation. No single entry point.

### 2.3 Assets

- `public/audio/` — 4 music beds + 4 SFX.
- `public/voiceover/` — per-video scene MP3s.
- `public/flags/` — 51 flags; `public/portraits/`, `public/images/`,
  `public/places/`, `public/cars/`, etc.
- `public/` and `src/` are listed in `.gitignore` even though their files are
  already tracked. New files in those trees will be invisible to git.

### 2.4 Build and render

- `remotion.config.ts`: JPEG frames at 95, concurrency 4, overwrite on.
- `package.json` has per-video `build:*` and `still:*` scripts.
- `out/` currently contains finished MP4s and metadata (ignored by git).
- Bundled `ffmpeg`/`ffprobe` are available under
  `node_modules/@remotion/compositor-win32-x64-msvc/`.

### 2.5 Skills

- Only `remotion-best-practices` is installed, at
  `.agents/skills/remotion-best-practices`, locked by `skills-lock.json`.
- No project skills for research, scripting, voice, audio, captions, QA or SEO.
- No OpenCode agents and no `opencode.json`.

---

## 3. Findings and risks

| # | Severity | Finding | Impact |
| --- | --- | --- | --- |
| 1 | **Critical** | `.env` is tracked by git and contains an ElevenLabs key. | Secret exposure. Rotate key; untrack; add `.env` to `.gitignore`. |
| 2 | **High** | `.gitignore` ignores `src/` and `public/`. | New components/assets may never be committed. |
| 3 | **High** | 19 divergent voice-over scripts. | Inconsistent voices, no cache, expensive re-generation, hard to fix globally. |
| 4 | **High** | No research/fact-check artifact. | Facts are hardcoded in `data.ts`; no source URL/date trail, no conflict flags. |
| 5 | **High** | No captions. | Silent-autoplay reach is lost; Spanish accessibility missing. |
| 6 | **High** | No universal pre-render gate. | Broken audio, missing images, overflow and clipping can reach `out/`. |
| 7 | **Medium** | No SEO package generator. | Titles/descriptions/hashtags are manual and inconsistent. |
| 8 | **Medium** | Every video copies ~10 components. | 4–6 hours of rework per video, drift between designs. |
| 9 | **Medium** | No asset license manifest for most videos. | Publishing risk for third-party photos. |
| 10 | **Medium** | No automated tests. | Regressions are only caught by rendering/OCR. |
| 11 | **Low** | No shared logging/report format. | Hard to compare runs. |
| 12 | **Low** | `out/` contains metadata from old videos. | Fine, but output hygiene depends on discipline. |

---

## 4. Upgrade strategy

**Additive, non-destructive.** No existing composition, script, asset or output
is deleted or rewritten. The new system lives beside the old one and can produce
new videos without touching the 22 existing compositions.

### 4.1 New production model

One generic, spec-driven composition (`WorldlyFactsVideo`) renders any project
from a JSON `VideoSpec`. A project is a directory under `production/<slug>/`:

```
production/<slug>/
├── research.json      # sources, claims, conflicts, as-of date
├── script.json        # hook, narration, scenes, language
├── storyboard.json    # visual intent per scene
├── spec.json          # render contract used by Remotion
├── qa/report.json     # generated gate report
└── seo.json           # generated publishing package
```

Narration and captions are written to `public/voiceover/<slug>/`. No per-video
React files are required for a standard documentary.

### 4.2 Shared Python toolkit (`scripts/wfd/`)

| Module | Responsibility |
| --- | --- |
| `schema.py` | Validate research, script and spec; clear error paths. |
| `project.py` | Resolve project paths, load/save JSON atomically. |
| `tts.py` | Provider registry: edge, OpenAI, ElevenLabs, Google Cloud; cache, fallback, pronunciation, word boundaries. |
| `captions.py` | Word timings → cues → SRT/VTT/Remotion JSON; English + Spanish wrapping. |
| `audio.py` | ffprobe, loudness normalisation, music ducking, scene-aware mix, silence/clipping detection. |
| `research.py` | Wikipedia/Wikidata research with source URLs + revision dates + claim status. |
| `qa.py` | Asset, audio, caption, safe-area, duplicate-image and final-MP4 checks. |
| `seo.py` | Titles, description, chapters, hashtags, keywords, thumbnail concept. |
| `pipeline.py` | Stage orchestration with `--dry-run`, per-stage reports. |
| `test_pipeline.py` | Offline unit tests + opt-in live integration test. |

### 4.3 Remotion layer

- `src/templates/documentary/` — generic composition and scene renderers.
- `src/components/cinematic/` — map, timeline, title, kinetic text, counters,
  ranked bars, parallax, camera rig, captions, grain, vignette, transitions.
- `src/videos/` — demo spec and future bespoke videos.
- Registered once in `src/Root.tsx`; all existing compositions untouched.

### 4.4 Agents and skills

- 10 OpenCode agents with explicit inputs, outputs and quality gates.
- 8 project skills that encode the work instructions.
- `opencode.json` wires the skills directory and permissions.
- `.opencode/agents/` is the runtime discovery path; `agents/` keeps the
  human-readable mirror. A sync check keeps them identical.

### 4.5 Quality gates

A render is allowed only when:

1. Every claim has a source and an as-of date.
2. Every scene has narration audio with valid duration.
3. Captions exist for both languages when requested.
4. No duplicate/missing assets; aspect ratios valid.
5. No clipping, no excessive silence, narration/music balance validated.
6. Representative stills render without errors.
7. Final MP4 has expected duration, resolution, audio stream and no black gaps.

---

## 5. Implementation order

| Phase | Work | Acceptance |
| --- | --- | --- |
| 0 | Security: untrack `.env`, add `.env.example`, fix `.gitignore` | `git check-ignore .env` passes; key still local; template has no secrets |
| 1 | Python toolkit + schemas | `python scripts/test_pipeline.py` passes offline |
| 2 | Research + script + voice + captions + mix + QA + SEO CLIs | `--help` works for every CLI; live edge-tts smoke test passes |
| 3 | Cinematic components + documentary template | `npx tsc --noEmit` passes; demo still renders |
| 4 | Agents, skills, `opencode.json` | Agent/skill files validate; mirror in sync |
| 5 | Docs + queue integration | `docs/PIPELINE.md` is sufficient to run a video end-to-end |
| 6 | End-to-end demo (infrastructure only) | demo project passes QA, mix and still render |

**Out of scope for this pass:** rendering a new public topic video. Per
`AGENTS.md`, that requires an explicit “go ahead” and a `todo.md` topic.

---

## 6. Preserved work

The following are explicitly preserved and must not be overwritten:

- All 22 compositions in `src/Root.tsx` and their folders.
- `src/luxury-cars/`, `src/football-players/`, `src/cricket-players/`,
  `src/warplanes/`, `src/billionaire-mansions/`, `src/expensive-things/`,
  `src/fastest-humans/`, `src/luxury-bikes/`, `src/largest-companies/`,
  `src/largest-economies/`, `src/beautiful-capitals/`, `src/educated-countries/`,
  `src/universities/`, `src/population/`, `src/cities/`, `src/armies/`,
  `src/countries/`, `src/steel/`, `src/places/`, `src/billionaires/`,
  `src/mufaqar/`, `src/vertical/`.
- Existing voice-over generators, fetchers, QA scripts and audio assets.
- Existing `out/` videos and metadata.
- Existing user edits in `package.json`, `src/Root.tsx`, and shared assets.

Changes to those files are additive: new imports/scripts/composition entries
only.
