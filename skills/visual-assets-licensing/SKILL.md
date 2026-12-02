---
name: Visual Assets And Licensing
description: Find relevant, high-resolution images and maps, verify licenses, record provenance and avoid slideshow visuals
---

# Visual assets and licensing

Use this skill whenever a scene needs a photo, map, flag or archival image.

## License decision table

| License | Use | Credit |
| --- | --- | --- |
| Public domain / CC0 | yes | recommended |
| CC BY | yes | required |
| CC BY-SA | yes, share-alike applies to the image | required |
| Government open license | yes, check attribution terms | usually required |
| "Fair use" / unknown | no | — |
| Stock preview / watermark | no | — |
| AI-generated | only as illustration, never as evidence | label it |

Verify on the source page, not in a search result. Keep `licenseUrl`.

## Manifest entry

`production/<slug>/assets/manifest.json`:

```json
{
  "assets": [
    {
      "path": "images/<slug>/file.jpg",
      "title": "What it shows",
      "source": "https://source-page",
      "author": "Creator / agency",
      "license": "CC BY 4.0",
      "licenseUrl": "https://license",
      "sceneIds": ["02-map"],
      "downloaded": "2026-12-02",
      "credit": "Creator / agency"
    }
  ]
}
```

## Downloading

- Wikimedia: use the original upload URL, strip `?utm...`/tracking params, send a
  browser User-Agent, retry `429` with exponential backoff.
- Prefer PNG/JPEG at the largest reasonable size; avoid upscaling.
- Reject images whose shortest side is < 900 px for full-bleed use.
- Never use a photo of a different person, place or model as a stand-in.

## Avoid the slideshow trap

A documentary short should not be five photos with captions. Aim for a mix:
map, timeline, stats, comparison, ranking, quote, photo parallax. Use photos
where the subject is the evidence; use data scenes where the number is the
point.

## Built-in assets

- Flags: `public/flags/<iso>.png` (flagcdn, w160).
- Map geometry: `public/data/geo/ne_110m_*.geojson` (Natural Earth, public
  domain).
- Music/SFX: `public/audio/music-*.wav`, `sfx-*.wav` — shared, do not regenerate.

## Verification

```bash
python scripts/video-qa.py --project <slug>
```

Fails on missing files, tiny files, duplicate perceptual hashes, missing
manifest entries and missing licenses.
