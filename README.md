# Remotion videos

> **Start here:** [`AGENTS.md`](./AGENTS.md) is the canonical daily-workflow file.
> Read it before any new video task — it holds the standing format, voice,
> asset, QA and render rules, plus the job log.

## WorldlyFactsDaily production system

The repository also runs **WorldlyFactsDaily**, a spec-driven documentary short
factory. A topic becomes research, a checked script, narration, word-synced
captions, a cinematic Remotion composition, an audio mix, a QA report and a
YouTube package — driven by JSON files in `production/<slug>/`.

| Start | File |
| --- | --- |
| Pipeline commands | [`docs/PIPELINE.md`](./docs/PIPELINE.md) |
| System design | [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) |
| Project folder contract | [`production/README.md`](./production/README.md) |
| Repo audit and plan | [`docs/AUDIT.md`](./docs/AUDIT.md) |
| Agent team | [`.opencode/agents/`](./.opencode/agents) (mirror in [`agents/`](./agents)) |
| Production skills | [`.opencode/skills/`](./.opencode/skills) (mirror in [`skills/`](./skills)) |

```bash
python scripts/pipeline.py new --topic "<topic>" --project <slug>
python scripts/pipeline.py all --project <slug> --stills --ocr
python scripts/pipeline.py status --project <slug>
```

The cinematic template is the single `WorldlyFactsVideo` composition
(`src/templates/documentary/`), rendered with
`--props=production/<slug>/spec.json`. It supports vertical 1080×1920,
landscape 1920×1080 and square, nine scene types, maps from bundled Natural
Earth data, word-synced captions, music ducking and scene-level SFX. Rendered
MP4s are loudness-normalised to -14 LUFS (true peak <= -1.5 dBTP) and the final
file is re-measured by QA.

`production/demo-sahara/` is an end-to-end test project, not a queued video.

---

Fifteen compositions built with [Remotion](https://remotion.dev): three landscape
1920×1080 videos and ten vertical 1080×1920 videos, most of them data stories
with voiceover.

| Composition | Output | What it is |
|---|---|---|
| `TopCricketPlayers` | `out/top-cricket-players-2026.mp4` | ~127s narrated vertical (9:16) countdown — top 10 cricketers of 2026 by highest current ICC rating |
| `TopLuxuryBikes` | `out/top-luxury-bikes-2026.mp4` | ~136s narrated vertical (9:16) countdown — the 10 most expensive bikes in India 2026 by ex-showroom price |
| `BeautifulPlaces` | `out/most-beautiful-places.mp4` | 88s narrated vertical (9:16) short — the 10 most beautiful places on Earth, curated, voice + score |
| `TopUniversitiesTablet` | `out/top-universities-2027-tablet.mp4` | 1920×1080 landscape cut of the universities countdown |
| `TopUniversities` | `out/top-universities-2027.mp4` | Long-form vertical (9:16) countdown — QS World University Rankings 2027 |
| `MostDangerousArmies` | `out/most-dangerous-armies.mp4` | 55s vertical (9:16) data story with voiceover + original score — the world's 10 most powerful armies, Global Firepower 2026 |
| `MostPopulousCountries` | `out/most-populous-countries.mp4` | 78s vertical (9:16) data story with voiceover + original score — the world's 10 most populous countries, UN 2026 estimates |
| `MostExpensiveCities` | `out/most-expensive-cities.mp4` | 60s vertical (9:16) data story with voiceover + original score — the world's 10 most expensive cities, Numbeo 2026 Mid-Year |
| `RichestPeople` | `out/richest-people.mp4` | 58s vertical (9:16) data story with voiceover + original score — the world's 10 richest people, Forbes 2026 |
| `SteelProducers` | `out/steel-producers.mp4` | 58s vertical (9:16) data story with voiceover — the largest steel producers in the world, 2024 |
| `RichestCountries` | `out/richest-countries-1960-2024.mp4` | 76s vertical (9:16) data story with voiceover — top 10 richest countries, 1960 vs 2024 |
| `MufaqarVertical` | `out/mufaqar-vertical.mp4` | 24s vertical (9:16) personal intro — hero, track record, services, stack, contact |
| `MufaqarIntro` | `out/mufaqar-intro.mp4` | Personal brand intro — Mufaqar · WordPress Developer · mufaqar.com |
| `ShowcaseIntro` | `out/showcase-intro.mp4` | Generic Remotion showcase intro |

## MufaqarVertical (9:16)

**Output:** `out/mufaqar-vertical.mp4` — 1080×1920, H.264, 24s, 30fps, silent.
Poster: `out/mufaqar-vertical-poster.png` (frame 140).

| # | Frames | Scene |
|---|--------|-------|
| 01 | 0–168 | Monogram + "Mufaqar Islam" letter-by-letter, role line, Lahore, availability badge |
| 02 | 156–312 | Track record: count-up 15+ years · 880+ projects · 200+ clients |
| 03 | 300–468 | What I build: Custom WordPress, React & Next.js Apps, WooCommerce Stores |
| 04 | 456–582 | Tech stack marquee: WordPress / PHP / React / Next.js / Tailwind / Vercel |
| 05 | 570–720 | "Let's build something fast." + `mufaqar.com`, email, phone |

Designed with reel-safe framing: key content stays above the bottom third and
inside ~80px side margins.

### Editing the vertical

- **Name / role / location** — `src/vertical/HeroScene.tsx`
- **Stats** — the `STATS` array in `src/vertical/StatsScene.tsx`
- **Services** — the `SERVICES` array in `src/vertical/ServicesScene.tsx`
- **Stack pills** — `ROW_A` / `ROW_B` in `src/vertical/StackScene.tsx`
- **CTA + contact** — `src/vertical/OutroScene.tsx`
- **Scene timing** — `src/vertical/timeline.ts`

## RichestCountries (9:16, with voiceover)

**Output:** `out/richest-countries-1960-2024.mp4` — 1080×1920, 76s, 30fps, H.264 + AAC voiceover.
Poster: `out/richest-countries-poster.png` (frame 1330).

Top 10 richest countries by GDP per capita (current US$) in 1960 and 2024,
from World Bank indicator `NY.GDP.PCAP.CD`, ranked across sovereign states.

| # | Scene | Narration |
|---|-------|-----------|
| 01 | Title — TOP 10 · Richest Countries · 1960 → 2024 | intro + methodology |
| 02 | 1960 list — US #1 at $3,000, then NZ, Canada, Luxembourg, Sweden, Switzerland | "In 1960, the United States led the world…" |
| 03 | 2024 list — Monaco, Liechtenstein, Luxembourg, Ireland, Switzerland, Singapore, Norway, US (#8), Iceland, Qatar | "By 2024, the map had been rewritten…" |
| 04 | What changed — Ireland, Singapore, Norway & Qatar, 6 drop-outs | "So what changed?…" |
| 05 | Same planet. New ranking. | "Which country surprised you the most?" |

Scene lengths are **computed from the audio** in `calculateMetadata`
(`getAudioDuration`), so re-generating the voiceover re-times the whole video.

### Regenerating the voiceover

```bash
pip install edge-tts          # free Microsoft neural voices, no API key
python scripts/voiceover_countries.py
```

- Voice: `en-US-GuyNeural` at `+6%` — change `VOICE` / `RATE` in the script.
- Narration text: the `SCENES` list in `scripts/voiceover_countries.py`.
- Audio lands in `public/voiceover/countries/*.mp3`.
- To use ElevenLabs instead, swap the request in that script for
  `POST https://api.elevenlabs.io/v1/text-to-speech/{voiceId}` with
  `ELEVENLABS_API_KEY`; the Remotion side needs no changes.

### Editing the data

- **Country rows / values / rank moves** — `src/countries/data.ts`
- **Narration** — `scripts/voiceover_countries.py`
- **Scenes** — `src/countries/*.tsx` (`IntroScene`, `ListScene`, `ShiftsScene`, `OutroScene`)

## SteelProducers (9:16, with voiceover)

**Output:** `out/steel-producers.mp4` — 1080×1920, 58s, 30fps, H.264 + AAC voiceover.
Poster: `out/steel-producers-poster.png` (frame 950).

Top 10 crude steel producers in 2024, from World Steel Association (worldsteel)
figures in million tonnes.

| Rank | Country | Mt | % of world | YoY |
|---|---|---|---|---|
| 1 | China | 1,005.1 | 53.3% | −2.3% |
| 2 | India | 149.4 | 7.9% | +6.1% |
| 3 | Japan | 84.0 | 4.5% | −3.4% |
| 4 | United States | 79.5 | 4.2% | −2.3% |
| 5 | Russia | 71.0 | 3.8% | −6.6% |
| 6 | South Korea | 63.6 | 3.4% | −4.7% |
| 7 | Germany | 37.3 | 2.0% | +5.4% |
| 8 | Türkiye | 36.9 | 2.0% | +9.5% |
| 9 | Brazil | 33.9 | 1.8% | +5.9% |
| 10 | Iran | 31.4 | 1.7% | +2.3% |

World total: **1,886.3 Mt** in 2024, down 0.9% from 1,904.1 Mt in 2023.

| # | Scene | Narration |
|---|-------|-----------|
| 01 | Title — STEEL · The largest producers · 1,886.3 Mt · 2024 | "Nearly two billion tonnes of steel are poured every year…" |
| 02 | Animated top-10 bar chart with country codes, Mt and % of world | "China alone produced just over one billion tonnes…" |
| 03 | The outlier — 53.3% of world output, China vs the next nine (1.7×) | "That is fifty-three percent of all steel made on Earth…" |
| 04 | Momentum — 2023 → 2024 change, Türkiye +9.5% to Russia −6.6% | "But the momentum is shifting…" |
| 05 | One country. Half the steel. + source credit | "Which producer surprised you the most?" |

Scene lengths are **computed from the audio** in `calculateMetadata`
(`getAudioDuration`), so re-generating the voiceover re-times the whole video.

### Regenerating the voiceover

```bash
python scripts/voiceover_steel.py
```

- Voice: `en-US-GuyNeural` at `+6%` — change `VOICE` / `RATE` in the script.
- Narration text: the `SCENES` list in `scripts/voiceover_steel.py`.
- Audio lands in `public/voiceover/steel/*.mp3`.

### Editing the data

- **Producers / values / YoY / shares** — `src/steel/data.ts`
- **Narration** — `scripts/voiceover_steel.py`
- **Scenes** — `src/steel/*.tsx` (`IntroScene`, `TopProducersScene`, `DominanceScene`, `MomentumScene`, `OutroScene`)
- **Palette** — `src/steel/theme.ts` (gunmetal, molten orange, steel)

## RichestPeople (9:16, with voiceover + original score)

**Output:** `out/richest-people.mp4` — 1080×1920, 58.18s, 30fps, H.264 + AAC
voiceover and music.
Thumbnail: `out/richest-people-thumbnail.png` (frame 1630).
Publish copy: `out/richest-people-metadata.md`.

The top 10 from **Forbes World's Billionaires 2026** — the 40th annual list,
published **March 10, 2026**. Net worths are USD billions and are a snapshot at
publication; they are not live values.

| Rank | Person | Net worth | Company | Country |
|---|---|---|---|---|
| 1 | Elon Musk | $839B | Tesla · SpaceX | United States |
| 2 | Larry Page | $257B | Google · Alphabet | United States |
| 3 | Sergey Brin | $237B | Google · Alphabet | United States |
| 4 | Jeff Bezos | $224B | Amazon | United States |
| 5 | Mark Zuckerberg | $222B | Meta Platforms | United States |
| 6 | Larry Ellison | $190B | Oracle | United States |
| 7 | Bernard Arnault & family | $171B | LVMH | France |
| 8 | Jensen Huang | $154B | Nvidia | Taiwan · U.S. |
| 9 | Warren Buffett | $149B | Berkshire Hathaway | United States |
| 10 | Amancio Ortega | $148B | Inditex · Zara | Spain |

The wealth rail on every profile compares that fortune with Musk's $839B, so the
scale of the #1 position is visible at a glance (Ortega is 18%, Musk is 100%).

| # | Scene | Content |
|---|-------|---------|
| 01 | Intro | Count-up to 10, title, countdown pill, Forbes date |
| 02–11 | Ranks 10 → 1 | Portrait, flag, animated rank numeral, gold net-worth counter, company, descriptor, wealth rail |
| 12 | Outro | Crown question, follow CTA, 2026 champion recap, source |

Scene lengths are **computed from the audio** in `calculateMetadata`
(`getAudioDuration`) plus 0.2s of breathing room per scene. The final narration
is 56.0s and the composition is 1,745 frames.

### Regenerating the voiceover

```bash
python scripts/voiceover_billionaires.py
```

- Primary engine: ElevenLabs **Adam** (`pNInz6obpgDQGcFmaJgB`), model
  `eleven_multilingual_v2`, speed 1.18, stability 0.42, similarity 0.82,
  style 0.28, speaker boost on.
- The script reads any key containing `ELEVEN` from `.env`.
- If ElevenLabs is unavailable it falls back to edge-tts `en-US-GuyNeural` at
  `+8%`; the video is never silent.
- Narration text: the `SCENES` list in `scripts/voiceover_billionaires.py`.
- Audio lands in `public/voiceover/billionaires/*.mp3`.

### Regenerating the music + SFX

```bash
python scripts/audio_billionaires.py
```

Everything is synthesised from scratch with numpy — no samples and no licensing
obligations. Outputs in `public/audio/`:

- `music-billionaires.wav` — 62s D-minor documentary cue (drone, pad, arpeggio,
  soft kick/hats, riser into the #1 reveal)
- `sfx-whoosh.wav`, `sfx-tick.wav`, `sfx-impact.wav`, `sfx-shimmer.wav`

The music is looped and sits at roughly 0.34 volume under the narration; the
whoosh is 0.30, impacts 0.42–0.50, and the shimmer 0.24.

### Editing the data and visuals

- **People, net worths, companies, flags, portraits** — `src/billionaires/data.ts`
- **Narration** — `scripts/voiceover_billionaires.py`
- **Composition, scenes, audio mix** — `src/billionaires/MainVideo.tsx`
- **Palette / gradients** — `src/billionaires/theme.ts`
- **Reusable components** — `WealthCounter`, `AnimatedProgressBar`,
  `RankingBadge`, `PortraitCard`, `BillionaireProfile`, `BillionairesBackground`,
  `BillionairesHud`, `IntroScene`, `OutroScene`

### Asset credits

- Portraits: Wikimedia Commons contributors; per-file URLs and dimensions are
  listed in `portrait-sources.json`. Licenses vary by file; check the original
  file page before commercial reuse. `10-amancio-ortega.webp` is the only freely
  available portrait (Malen Perez, CC BY-SA 4.0) and is intentionally treated
  with grain and a heavier grade.
- Flags: [flagcdn.com](https://flagcdn.com) PNGs.
- Music and SFX: original synthesis by `scripts/audio_billionaires.py`.

## MostExpensiveCities (9:16, with voiceover + original score)

**Output:** `out/most-expensive-cities.mp4` — 1080×1920, 60.42s, 30fps, H.264 +
AAC voiceover and music.
Thumbnail: `out/most-expensive-cities-thumbnail.png` (frame 1700).
Publish copy: `out/most-expensive-cities-metadata.md`.

The top 10 from the **Numbeo Cost of Living Index 2026 Mid-Year** (New York City
= 100), published as a periodic snapshot at
<https://www.numbeo.com/cost-of-living/rankings.jsp>. Figures are copied from that
edition, not from the continuously updated current index.

| Rank | City | Country | Index | Rent | Groceries | Dining |
|---|---|---|---|---|---|---|
| 1 | Zurich | Switzerland | 123.1 | 74.5 | 125.0 | 121.7 |
| 2 | George Town | Cayman Islands | 116.5 | 77.1 | 129.8 | 100.7 |
| 3 | Lucerne | Switzerland | 112.7 | 48.6 | 106.5 | 123.0 |
| 4 | Basel | Switzerland | 111.9 | 48.0 | 108.5 | 110.6 |
| 5 | Geneva | Switzerland | 111.3 | 64.3 | 107.3 | 114.5 |
| 6 | Lugano | Switzerland | 110.4 | 43.4 | 107.3 | 130.7 |
| 7 | St. Gallen | Switzerland | 108.7 | 41.1 | 104.2 | 113.5 |
| 8 | Lausanne | Switzerland | 108.7 | 53.2 | 107.5 | 109.2 |
| 9 | Bern | Switzerland | 108.7 | 44.5 | 105.7 | 108.3 |
| 10 | Honolulu | United States | 105.4 | 63.9 | 128.3 | 107.8 |

St. Gallen, Lausanne and Bern all publish as 108.7 and are kept in the exact
order the source table lists them (7th, 8th, 9th).

Every profile shows the city photo, country flag, gold index counter, a
comparison rail with the New York = 100 marker, and rent / groceries / dining
sub-indices. The finale adds the gold pin, "the most expensive city on Earth"
badge and a longer index count.

| # | Scene | Content |
|---|-------|---------|
| 01 | Intro | 1 → 10 count-up, "The World's Most Expensive Cities on Earth", edition pill |
| 02–11 | Ranks 10 → 1 | City card, flag, animated rank numeral, index counter, comparison rail, sub-index boxes, descriptor |
| 12 | Outro | Gold pin, follow CTA, Zurich recap, source |

Scene lengths are **computed from the audio** in `calculateMetadata`
(`getAudioDuration`) plus 0.2s of breathing room per scene. The final narration
is 57.86s, the scene lengths are 171, 143, 150, 119, 140, 139, 158, 161, 136,
197, 211, 87 frames, and the composition is 1,812 frames / 60.40s.
`FALLBACK_FRAMES` in `src/cities/MainVideo.tsx` mirrors those numbers so the
studio preview and stills stay correctly timed when metadata is not evaluated.

`scripts/check_audio_alignment.py` correlates each narration clip's loudness
envelope against the rendered mix and reports the gap to the previous clip;
the current render passes with every speech gap at 0.20s or more.
`scripts/qc_cities_frames.py` OCRs the settled frame of all twelve scenes from
the MP4 and checks every index and country against `data.ts`.

### Regenerating the voiceover

```bash
python scripts/voiceover_cities.py
```

- Primary engine: ElevenLabs **Adam** (`pNInz6obpgDQGcFmaJgB`), model
  `eleven_multilingual_v2`, speed 1.18, stability 0.42, similarity 0.82,
  style 0.28, speaker boost on.
- The script reads any key containing `ELEVEN` from `.env`. It fails loudly if
  no key is available, so the final render is never silent.
- Narration text: the `SCENES` list in `scripts/voiceover_cities.py`.
- Audio lands in `public/voiceover/cities/*.mp3`.

### Regenerating the music + SFX

```bash
python scripts/audio_cities.py
```

The score is original numpy synthesis — no samples, no licensing obligations.

- `music-cities.wav` — 68s E-minor documentary cue at 96 BPM: string pad,
  marimba pattern, soft kick/hats, bell accents and a lift in the final third.
  It is looped under the narration at 0.32 volume.
- SFX are shared with the billionaires video: whoosh 0.28, tick 0.16, impacts
  0.42–0.50, shimmer 0.24.

### Editing the data and visuals

- **Cities, indices, sub-indices, flags, images, audio** — `src/cities/data.ts`
- **Narration** — `scripts/voiceover_cities.py`
- **Composition, scenes, audio mix** — `src/cities/MainVideo.tsx`
- **Palette / gradients** — `src/cities/theme.ts` (inherits the shared navy /
  gold / electric-blue system from `src/billionaires/theme.ts`)
- **Reusable components** — `IndexCounter`, `CityProgressBar`,
  `CityRankWatermark`, `CityCard`, `CityProfile`, `CitiesBackground`, `CityHud`,
  `CityIntro`, `CityOutro`

### Asset credits

- City photos: Wikimedia Commons contributors. Per-file URLs and page links are
  stored in `public/cities/sources.json`; licenses vary by file, so check the
  original file page before commercial reuse. Downloaded with
  `scripts/fetch_cities.py` and `scripts/replace_city_images.py`.
- Flags: [flagcdn.com](https://flagcdn.com) 256×192 PNGs.
- Music and SFX: original synthesis by `scripts/audio_cities.py`.

## MostPopulousCountries (9:16, with voiceover + original score)

**Output:** `out/most-populous-countries.mp4` — 1080×1920, 77.6s (2,329 frames),
30fps, H.264 + AAC voiceover and music.
Thumbnail: `out/most-populous-countries-thumbnail.png` (frame 2138).

The top 10 from Worldometer's 2026 country table, which is based on the latest
United Nations Population Division estimates. Figures are a 2026 snapshot, not
live counters.

| Rank | Country | Population | World share | Yearly change | Median age | Density |
|---|---|---|---|---|---|---|
| 1 | India | 1,476,625,576 | 17.8% | +0.87% | 29.2 | 497/km² |
| 2 | China | 1,412,914,089 | 17.0% | −0.22% | 40.6 | 151/km² |
| 3 | United States | 349,035,494 | 4.2% | +0.51% | 38.7 | 38/km² |
| 4 | Indonesia | 287,886,782 | 3.5% | +0.76% | 30.7 | 159/km² |
| 5 | Pakistan | 259,299,792 | 3.1% | +1.60% | 20.8 | 303/km² |
| 6 | Nigeria | 242,431,832 | 2.9% | +2.06% | 18.3 | 266/km² |
| 7 | Brazil | 213,562,666 | 2.6% | +0.35% | 35.2 | 26/km² |
| 8 | Bangladesh | 177,818,044 | 2.1% | +1.21% | 26.3 | 1,366/km² |
| 9 | Russia | 143,394,458 | 1.7% | −0.42% | 40.7 | 9/km² |
| 10 | Ethiopia | 138,902,185 | 1.7% | +2.53% | 19.3 | 127/km² |

Every profile shows a museum-style flag plate (the flag letterboxed over a
blurred copy of itself), the country code, the region, a count-up population,
a world-share rail with a "1 in 10 humans" marker, and world share / yearly
change / median age boxes. The finale adds the gold globe, dust and the
"most populous country on Earth" badge.

The outro makes the headline explicit: India and China together hold **35% of
humanity** (17.8% + 17.0%), and recaps both populations.

| # | Scene | Narration |
|---|-------|-----------|
| 01 | Title — TOP 10 · Most Populous Countries · 2026 | "Two countries hold more than a third of humanity…" |
| 02–11 | Ranks 10 → 1 | Ethiopia, Russia, Bangladesh, Brazil, Nigeria, Pakistan, Indonesia, US, China, India |
| 12 | Outro — Same planet. 35% of humanity in two countries. | "India and China together: thirty-five percent of humanity." |

Scene lengths are **computed from the audio** in `calculateMetadata`
(`getAudioDuration`) plus 0.2s of breathing room per scene. The final narration
is 75.8s and the composition is 2,329 frames / 77.6s.
`FALLBACK_FRAMES` in `src/population/MainVideo.tsx` mirrors the audio durations
so the studio preview and stills stay correctly timed.

### Regenerating the voiceover

```bash
python scripts/voiceover_population.py
```

- Primary engine: ElevenLabs **Adam** (`pNInz6obpgDQGcFmaJgB`), model
  `eleven_multilingual_v2`, speed 1.18, stability 0.42, similarity 0.82,
  style 0.28, speaker boost on.
- The script reads any key containing `ELEVEN` from `.env`.
- Narration text: the `SCENES` list in `scripts/voiceover_population.py`.
- Audio lands in `public/voiceover/population/*.mp3`.

### Regenerating the music + SFX

```bash
python scripts/audio_population.py
```

The score is original numpy synthesis — no samples, no licensing obligations.

- `music-population.wav` — 76s D-minor documentary cue at 104 BPM: detuned
  strings, low drone, mallet arpeggios, soft kick/hats and a lift in the final
  third. Looped under the narration at 0.32 volume.
- SFX are shared with the other data stories: whoosh 0.28, tick 0.16, impacts
  0.42–0.50, shimmer 0.24.

### Editing the data and visuals

- **Countries, populations, shares, growth, density, flags, audio** — `src/population/data.ts`
- **Narration** — `scripts/voiceover_population.py`
- **Composition, scenes, audio mix** — `src/population/MainVideo.tsx`
- **Palette** — `src/population/theme.ts` (shared navy / gold system plus an
  ocean-teal planet accent)
- **Reusable components** — `PopulationCounter`, `ShareBar`, `RankWatermark`,
  `CountryCard`, `CountryProfile`, `PopulationBackground`, `PopulationHud`,
  `PopulationIntro`, `PopulationOutro`

### Asset credits

- Flags: [flagcdn.com](https://flagcdn.com) `w1280` PNGs.
- Music and SFX: original synthesis by `scripts/audio_population.py`.
- Population figures: Worldometer's 2026 table, based on United Nations
  Population Division estimates.

## MostDangerousArmies (9:16, with voiceover + original score)

**Output:** `out/most-dangerous-armies.mp4` — 1080×1920, 54.7s (1,641 frames),
30fps, H.264 + AAC voiceover and music.
Thumbnail: `out/most-dangerous-armies-thumbnail.png` (frame 60).

The top 10 from **Global Firepower's Military Strength Ranking 2026**, which
scores 145 nations across 60+ factors. The **Power Index (PwrIndx)** runs upward
from a theoretically perfect `0.0000`, so a **lower score means a stronger
military** — the list below is therefore ordered by ascending PwrIndx.

| Rank | Country | PwrIndx | Active | Reserve | Total | Aircraft | Tanks | Defence budget |
|---|---|---|---|---|---|---|---|---|
| 1 | United States | 0.0741 | 1,333,030 | 799,500 | 2,132,530 | 13,032 | 4,666 | $831.5B |
| 2 | Russia | 0.0791 | 1,320,000 | 2,000,000 | 3,570,000 | 4,237 | 5,630 | $212.6B |
| 3 | China | 0.0919 | 2,035,000 | 510,000 | 3,170,000 | 3,529 | 5,870 | $303.0B |
| 4 | India | 0.1346 | 1,431,000 | 1,000,000 | 4,958,000 | 2,183 | 3,913 | $109.0B |
| 5 | South Korea | 0.1642 | 450,000 | 3,100,000 | 3,670,000 | 1,540 | 1,831 | $44.8B |
| 6 | France | 0.1798 | 264,000 | 43,444 | 457,444 | 974 | 427 | $67.2B |
| 7 | Japan | 0.1876 | 251,500 | 56,000 | 332,500 | 1,429 | 734 | $58.0B |
| 8 | United Kingdom | 0.1881 | 141,330 | 31,940 | 173,270 | 625 | 288 | $88.5B |
| 9 | Türkiye | 0.1975 | 481,000 | 380,000 | 1,011,000 | 1,101 | 2,284 | $51.4B |
| 10 | Italy | 0.2211 | 165,500 | 18,300 | 288,800 | 714 | 203 | $37.3B |

The big animated number on every profile is **active personnel**, and the strength
rail compares it with the largest active force in the top 10 — China's 2,035,000 —
so the size gap is visible at a glance. The four stat boxes cover Power Index,
defence budget, warplanes and tanks; the card carries the flag plate, country code,
region and a GFP 2026 chip.

| # | Scene | Narration |
|---|-------|-----------|
| 01 | Title — TOP 10 · Most Dangerous Armies · 2026 | "Ten armies. The most dangerous fighting forces on Earth, twenty twenty-six." |
| 02–11 | Ranks 10 → 1 | Italy, Türkiye, UK, Japan, France, South Korea, India, China, Russia, United States |
| 12 | Outro — the follow CTA + top-3 recap | "Ten armies. Follow for more military rankings." |

Scene lengths are **computed from the audio** in `calculateMetadata`
(`getAudioDuration`) plus 0.2s of breathing room per scene. The final narration
is 52.5s and the composition is 1,641 frames / 54.7s — deliberately under one
minute.
`FALLBACK_FRAMES` in `src/armies/MainVideo.tsx` mirrors the audio durations so
the studio preview and stills stay correctly timed.

### Regenerating the voiceover

```bash
python scripts/voiceover_armies.py
```

- Primary engine: ElevenLabs **Adam** (`pNInz6obpgDQGcFmaJgB`), model
  `eleven_multilingual_v2`, speed 1.18, stability 0.42, similarity 0.82,
  style 0.28, speaker boost on.
- The script reads any key containing `ELEVEN` from `.env`; if ElevenLabs is
  unavailable it falls back to edge-tts `en-US-GuyNeural` at `+8%`.
- Narration text: the `SCENES` list in `scripts/voiceover_armies.py`.
- Audio lands in `public/voiceover/armies/*.mp3`.

### Music and SFX

The score is `public/audio/music-armies.wav`, a copy of the population cue, looped
under the narration at 0.32 volume. SFX are shared across the data stories:
whoosh 0.28, tick 0.16, impacts 0.42–0.50, shimmer 0.24.

### Editing the data and visuals

- **Armies, PwrIndx, personnel, equipment, budgets, flags, audio** — `src/armies/data.ts`
- **Narration** — `scripts/voiceover_armies.py`
- **Composition, scenes, audio mix** — `src/armies/MainVideo.tsx`
- **Palette** — `src/armies/theme.ts` (shared navy / gold system plus a steel accent)
- **Reusable components** — `TroopCounter`, `StrengthBar`, `RankWatermark`,
  `ArmyCard`, `ArmyProfile`, `ArmyBackground`, `ArmyHud`, `ArmyIntro`, `ArmyOutro`

### Asset credits

- Flags: [flagcdn.com](https://flagcdn.com) PNGs.
- Music and SFX: original synthesis by `scripts/audio_population.py`.
- Strength figures: Global Firepower's 2026 Military Strength Ranking,
  <https://www.globalfirepower.com/countries-listing.php>.

## BeautifulPlaces (9:16, short)

**Output:** `out/most-beautiful-places.mp4` — 1080×1920, 88.3s (2,649 frames),
30fps, H.264 + AAC with narration, music and SFX.
Thumbnail: `out/most-beautiful-places-thumbnail.png` (frame 2353).

A curated top 10, ranked 10 → 1: Ubud, Cappadocia, Serengeti, Banff, Bora Bora,
Santorini, Iguazú Falls, Ha Long Bay, Machu Picchu, Jökulsárlón. There is no
official ranking of beautiful places, so the order is editorial — and both the
intro and outro cards say so.

Timing is driven by the narration: `calculateMetadata` decodes all twelve voice
clips and sizes each scene to its spoken length plus 0.2s of air. The measured
lengths live in `public/voiceover/places/durations.json` and seed
`FALLBACK_FRAMES` for the studio. Every settled frame is checked against
`data.ts` by `scripts/qc_places_frames.py`, which reads the same manifest, OCRs
the rendered MP4 and asserts the frame count matches.

The voiceover is generated by `scripts/voiceover_places.py` — one MP3 per scene,
in place order. It prefers ElevenLabs (Adam, `eleven_multilingual_v2`) and falls
back to edge-tts (`en-US-GuyNeural`); the current clips use the fallback because
the ElevenLabs key in `.env` has **0 credits remaining** (`quota_exceeded`), even
though its text-to-speech permission is valid. All twelve clips use the same
fallback voice, so the narrator never changes mid-video.

| # | Scene | Content |
|---|-------|---------|
| 01 | Intro | 1 → 10 count-up, "TOP 10", title, duration pill, editorial note |
| 02–11 | Ranks 10 → 1 | Place photo, flag chip, rank numeral, name, location, blurb, two stat boxes |
| 12 | Outro | "10 places. One planet.", save prompt, question, attribution |

### Editing the places

- **Places, facts, chip labels** — `src/places/data.ts`
- **Terrain palettes** — `src/places/theme.ts`
- **Silhouettes and motifs** — `RIDGES` / `Motif` in `src/places/PlaceCard.tsx`
- **Narration script / voice** — `scripts/voiceover_places.py` (`SCENES`)
- **Scene lengths** — derived from audio by `calculateMetadata` in
  `src/places/PlacesVideo.tsx`; `FALLBACK_FRAMES` is the studio fallback
- **Mix** — `MusicBed` volume and SFX levels in `src/places/PlacesVideo.tsx`
- **Photos + credits** — `scripts/fetch_place_photos.py` (Openverse) → `public/places/photos.json`
- **Flags** — `scripts/fetch_place_flags.py` (flagcdn.com)

Each card shows one photograph of the place, downloaded from
[Openverse](https://openverse.org) by `scripts/fetch_place_photos.py`. The
script keeps Creative-Commons / public-domain, tall, high-resolution images,
publishes the full per-photo credit and source link in
`public/places/photos.json`, and resizes them to ~700–850 × 1024 for the
postcard. Generated terrain art remains as the fallback if an `image` path is
missing; the Ken Burns push and scrim apply to both.

To swap any photo, replace `public/places/<rank>-<slug>.jpg` (or point `image`
in `data.ts` at a different file) and re-render. Attribution notes and the
editorial basis live in `public/places/sources.json`. Most of the photos are
CC BY / CC BY-SA, so include `photos.json` credits in the caption or post
description if you publish this publicly.

## MufaqarIntro

**Output:** `out/mufaqar-intro.mp4` — H.264, ~3.9 MB, 12s, silent.

| # | Frames | Scene |
|---|--------|-------|
| 01 | 0–130 | "Mufaqar" springs in letter by letter, over an aurora + dot-matrix background with floating PHP snippets (`add_action`, `wp_enqueue_style`, `wc_get_products`). Role and `mufaqar.com` follow. |
| 02 | 112–234 | "Fast, custom WordPress" with three glass service cards: Custom Themes, WooCommerce, Speed & SEO. |
| 03 | 226–360 | "Let's build something fast." inside a rotating halo, ending on the `mufaqar.com` CTA pill. |

The corner HUD carries `mufaqar.com`, the role, and a render progress bar.

### Editing the content

- **Name / role / site** — `src/mufaqar/MufaqarIntroScene.tsx` (`NAME`, the role line, the site line).
- **Services** — the `SERVICES` array in `src/mufaqar/MufaqarServicesScene.tsx`.
- **Tagline + CTA** — `src/mufaqar/MufaqarOutroScene.tsx`.
- **Palette** — `src/mufaqar/theme.ts` (`wp.*`, `nameGradient`, `ctaGradient`).
- **Scene timing** — `src/timeline.ts` (shared by both compositions).

## ShowcaseIntro

Generic demo: wordmark reveal → "Everything is a component" feature cards → "Build videos like you build UIs."

## Commands

```bash
npm install              # install dependencies
npm run dev              # Remotion Studio — preview all compositions

npm run build            # render out/mufaqar-intro.mp4
npm run build:showcase   # render out/showcase-intro.mp4
npm run build:vertical   # render out/mufaqar-vertical.mp4 (9:16)
npm run build:countries  # render out/richest-countries-1960-2024.mp4 (9:16 + voice)
npm run build:steel      # render out/steel-producers.mp4 (9:16 + voice)
npm run build:billionaires # render out/richest-people.mp4 (9:16 + voice + score)
npm run build:cities     # render out/most-expensive-cities.mp4 (9:16 + voice + score)
npm run build:population # render out/most-populous-countries.mp4 (9:16 + voice + score)
npm run build:armies     # render out/most-dangerous-armies.mp4 (9:16 + voice + score)
npm run build:places     # render out/most-beautiful-places.mp4 (9:16 short + score)

npm run still            # out/mufaqar-poster.png (frame 60)
npm run still:showcase   # out/poster.png (frame 60)
npm run still:vertical   # out/mufaqar-vertical-poster.png (frame 140)
npm run still:countries  # out/richest-countries-poster.png (frame 1330)
npm run still:steel      # out/steel-producers-poster.png (frame 950)
npm run still:billionaires # out/richest-people-thumbnail.png (frame 1630)
npm run still:cities     # out/most-expensive-cities-thumbnail.png (frame 1700)
npm run still:population # out/most-populous-countries-thumbnail.png (frame 2138)
npm run still:armies     # out/most-dangerous-armies-thumbnail.png (frame 60)
npm run still:places     # out/most-beautiful-places-thumbnail.png (frame 2353)
```

Render any single frame:

```bash
npx remotion still MufaqarIntro out/frame.png --frame=175
```

## Project layout

```
src/
  index.ts                  registerRoot entry point
  Root.tsx                  all <Composition> definitions
  timeline.ts               frame counts + scene offsets
  fonts.ts                  shared Google Fonts + palette
  ShowcaseIntro.tsx         demo composition
  components/               demo scenes (Background, Intro, Features, Outro, Hud)
  mufaqar/
    theme.ts                WordPress palette + JetBrains Mono for code chips
    MufaqarIntro.tsx        composes background, scenes, HUD
    MufaqarBackground.tsx   aurora, light beams, dot matrix, floating code chips
    MufaqarHud.tsx          site / role / progress bar
    MufaqarIntroScene.tsx   scene 01 — name reveal
    MufaqarServicesScene.tsx scene 02 — services
    MufaqarOutroScene.tsx   scene 03 — CTA
  vertical/                 vertical 9:16 reel (1080×1920)
    timeline.ts             vertical frame counts + scene offsets
    MufaqarVertical.tsx     composes background, 5 scenes, HUD, global fade
    VerticalBackground.tsx  mobile-tuned aurora, dots, code chips
    VerticalHud.tsx         progress rail, brand, scene counter
    HeroScene.tsx           scene 01 — name / role / location
    StatsScene.tsx          scene 02 — count-up track record
    ServicesScene.tsx       scene 03 — service cards
    StackScene.tsx          scene 04 — tech marquee
    OutroScene.tsx          scene 05 — CTA + contact
  countries/                vertical data story with voiceover
    data.ts                 World Bank values, ranks and rank moves
    theme.ts                gold / teal palette
    RichestCountries.tsx    audio-driven scene timing + composition
    CountryBackground.tsx   wireframe globe + gold aurora
    CountryHud.tsx          progress rail, year chip, source line
    IntroScene.tsx          scene 01 — title card
    ListScene.tsx           scenes 02/03 — animated top-10 lists
    ShiftsScene.tsx         scene 04 — biggest changes
    OutroScene.tsx          scene 05 — closing card
  steel/                    vertical steel data story with voiceover
    data.ts                 worldsteel 2024 values, shares, YoY moves
    theme.ts                gunmetal / molten orange / steel palette
    SteelProducers.tsx      audio-driven scene timing + composition
    SteelBackground.tsx     furnace glow, roller lines, sparks, I-beams
    SteelHud.tsx            progress rail, label chip, source line
    IntroScene.tsx          scene 01 — title card
    TopProducersScene.tsx   scene 02 — animated top-10 bar chart
    DominanceScene.tsx      scene 03 — 53.3% world share + comparison
    MomentumScene.tsx       scene 04 — diverging YoY change bars
    OutroScene.tsx          scene 05 — closing card
  billionaires/             vertical Forbes 2026 data story + score
    data.ts                 top 10 people, net worths, portraits, flags, audio
    theme.ts                navy / gold / electric-blue palette
    MainVideo.tsx           audio-driven scenes, music bed, SFX, global fade
    BillionairesBackground.tsx aurora, grid, ticker, market line, gold dust
    BillionairesHud.tsx     progress bar, countdown rail, source line
    IntroScene.tsx          scene 01 — 1 → 10 count and title
    BillionaireProfile.tsx  scenes 02–11 — portrait, name, counter, wealth rail
    PortraitCard.tsx        framed portrait, flag chips, grain, light sweep
    WealthCounter.tsx       gold count-up net worth
    AnimatedProgressBar.tsx wealth vs. world #1
    RankingBadge.tsx        oversized rank numeral + 10-step rail
    OutroScene.tsx          scene 12 — crown question + follow CTA
  cities/                   vertical Numbeo 2026 cost-of-living story + score
    data.ts                 top 10 cities, indices, sub-indices, flags, audio
    theme.ts                re-exports the shared navy / gold palette
    MainVideo.tsx           audio-driven scenes, music bed, SFX, global fade
    CitiesBackground.tsx    skyline silhouette, floating index values, ticker
    CityHud.tsx             progress bar, 10-step countdown rail, source line
    CityIntro.tsx           scene 01 — 1 → 10 count and title
    CityProfile.tsx         scenes 02–11 — card, index, rail, sub-indices
    CityCard.tsx            framed city photo, flag chips, grain, light sweep
    IndexCounter.tsx        gold cost-of-living count-up
    CityProgressBar.tsx     index vs. world #1, with New York marker
    CityRankWatermark.tsx   oversized rank numeral + 10-step rail
    CityOutro.tsx           scene 12 — gold pin + follow CTA
  population/               vertical UN 2026 population story + score
    data.ts                 top 10 countries, populations, shares, flags, audio
    theme.ts                shared navy / gold palette + ocean-teal accent
    MainVideo.tsx           audio-driven scenes, music bed, SFX, global fade
    PopulationBackground.tsx wireframe globe, floating values, dust, ticker
    PopulationHud.tsx       progress bar, 10-step countdown rail, source line
    PopulationIntro.tsx     scene 01 — 1 → 10 count and title
    CountryProfile.tsx      scenes 02–11 — flag plate, population, share, stats
    CountryCard.tsx         letterboxed flag over a blurred copy, chips, sweep
    PopulationCounter.tsx   gold population count-up
    ShareBar.tsx            share of world population + "1 in 10" marker
    RankWatermark.tsx       oversized rank numeral + 10-step rail
    PopulationOutro.tsx     scene 12 — globe, 35% recap + follow CTA
  armies/                   vertical Global Firepower 2026 military story + score    data.ts                 top 10 armies, PwrIndx, personnel, equipment, audio
    theme.ts                shared navy / gold palette + steel accent
    MainVideo.tsx           audio-driven scenes, music bed, SFX, global fade
    ArmyBackground.tsx      wireframe globe, grid, dust and value ticker
    ArmyHud.tsx             progress bar, 10-step countdown rail, source line
    ArmyIntro.tsx           scene 01 — 1 → 10 count and title
    ArmyProfile.tsx         scenes 02–11 — emblem, troops counter, rail, stats
    ArmyCard.tsx            flag plate card, rank and GFP 2026 chips
    TroopCounter.tsx        gold active-personnel count-up
    StrengthBar.tsx         active personnel vs. the largest army (China)
    RankWatermark.tsx       oversized rank numeral + 10-step rail
    ArmyOutro.tsx           scene 12 — top-3 recap + follow CTA
  places/                   vertical short — curated 10 most beautiful places
    data.ts                 places, facts, chip labels, photo + audio paths
    theme.ts                shared navy / gold palette + terrain palettes
    PlacesVideo.tsx         audio-driven timing, narration, score, SFX, global fade
    PlaceBackground.tsx     aurora, grid, drifting dust, vignette
    PlacesHud.tsx           progress rail, scene counter, series label
    PlaceIntro.tsx          scene 01 — TOP 10 count-up and title
    PlaceProfile.tsx        scenes 02–11 — postcard, name, blurb, stat boxes
    PlaceCard.tsx           terrain art / photo card, flag chip, rank numeral
    PlaceOutro.tsx          scene 12 — recap, save prompt, question
scripts/
  voiceover_countries.py    edge-tts narration generator (countries)
  voiceover_steel.py        edge-tts narration generator (steel)
  voiceover_billionaires.py ElevenLabs/edge-tts narration generator (billionaires)
  voiceover_cities.py       ElevenLabs narration generator (cities)
  voiceover_population.py   ElevenLabs narration generator (population)
  voiceover_armies.py       ElevenLabs/edge-tts narration generator (armies)
  audio_billionaires.py     original numpy music + SFX synthesis
  audio_cities.py           original numpy score synthesis (cities)
  audio_population.py       original numpy score synthesis (population)
  fetch_cities.py           Wikimedia city photos + flags
  fetch_place_flags.py      flagcdn flags for the places short
  fetch_place_photos.py     Openverse place photos + credits (photos.json)
  replace_city_images.py    swap specific city images via Wikipedia media list
  check_audio_alignment.py  QA: narration clips vs. rendered mix (envelope NCC)
  qc_cities_frames.py       QA: OCR every settled scene from the MP4
  qc_armies_frames.py       QA: OCR every army scene (PwrIndx, troops, country)
  qc_places_frames.py       QA: OCR every places scene (name, stat, chip)
public/voiceover/countries/ scene-by-scene MP3 narration
public/voiceover/steel/     scene-by-scene MP3 narration
public/voiceover/billionaires/ scene-by-scene MP3 narration
public/voiceover/cities/    scene-by-scene MP3 narration
public/voiceover/population/ scene-by-scene MP3 narration
public/voiceover/armies/    scene-by-scene MP3 narration
public/cities/              city photos + sources.json
public/audio/               original music and SFX for the data-story videos
```

## Skills

The `remotion-best-practices` skill is installed at project level in
`.agents/skills/remotion-best-practices` (tracked by `skills-lock.json`), so any
agent working here gets Remotion-specific guidance.

The WorldlyFactsDaily studio adds eight production skills in `.opencode/skills/`:
`research-sourcing`, `factual-scriptwriting`, `voiceover-production`,
`visual-assets-licensing`, `remotion-documentary-scenes`, `audio-mix-captions`,
`video-quality-gate` and `youtube-packaging`. They are mirrored to `skills/` for
reading; run `python scripts/sync_definitions.py` after editing either copy.

```bash
npx skills add remotion-dev/skills --skill remotion-best-practices --agent opencode --copy
npx skills update
```

## Notes

- All animation is driven by `useCurrentFrame()` / `spring()` / `interpolate()` —
  no CSS animations or transitions, per Remotion rendering rules.
- `MufaqarIntro`, `ShowcaseIntro` and `MufaqarVertical` are silent. The data
  stories carry a voiceover; `RichestPeople`, `MostExpensiveCities`,
  `MostPopulousCountries` and `MostDangerousArmies` also have original,
  royalty-free music beds and SFX synthesised with numpy.
- `TOTAL_FRAMES` in `src/timeline.ts` is 360 (12s at 30fps). If you change scene
  offsets, update the composition `durationInFrames` in `src/Root.tsx` to match.
