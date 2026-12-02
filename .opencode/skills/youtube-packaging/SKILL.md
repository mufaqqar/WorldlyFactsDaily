---
name: YouTube Packaging
description: Build a searchable, honest YouTube title, description, tags, hashtags, chapters and thumbnail brief
---

# YouTube packaging

Use this skill after the final MP4 exists. The package must match the video and
the research, not an imagined better video.

## Generate the draft

```bash
python scripts/seo-package.py --project <slug> --print
```

Outputs `out/<slug>-metadata.txt` and `production/<slug>/seo.json`. Review and
edit the text file; keep the JSON as the machine record.

## Title

- <= 70 characters; ~55 for mobile.
- Front-load the subject and the stake: "Why the Sahara Is Bigger Than the US".
- One concrete idea, no colon-stuffed keyword lists.
- No fake urgency, no "you won't believe", no all caps.
- The video must pay off the title in the first 10 seconds.

## Description

```text
Hook line (<= 125 chars, visible before "more").

3-5 sentence summary with the key facts and the methodology.

Sources
- Publisher — Title (date) — URL

Credits
- Image/music attribution required by the licenses.
```

150-300 words. Include 2-3 natural keyword phrases; no keyword stuffing.

## Tags and hashtags

- 12-20 tags: subject, region, era, format ("documentary short", "explained").
- 3-5 hashtags, all relevant; include the series tag.
- No competitor names, no unrelated trending tags.

## Thumbnail brief

One focal subject, <= 4 words, high contrast, readable at 320x180. Provide an
image-generation prompt and the licensed base image source. Do not write a
thumbnail PNG into `out/`.

## Spanish

Localise the title and description; do not machine-translate idioms. Keep
sources and credits identical.

## Honesty checks

- Every number in the title/description appears in the video and research.
- Dates and "as of" statements are current for the data.
- No claim that the video does not support.
