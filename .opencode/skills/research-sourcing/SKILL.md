---
name: Research Sourcing
description: Source-first research for documentary shorts - finding primary sources, recording claims with dates, and surfacing conflicts before scripting
---

# Research sourcing

Use this skill when a project needs `research.json`, when a claim has no
citation, or when sources disagree. The goal is a small set of **checkable**
facts, not a long bibliography.

## Source hierarchy

1. **Primary/official** — statistics agencies, government open data, UN/World
   Bank/IMF, court records, official federation rankings (FIFA, ICC, IOC),
   museum/archive catalogues, peer-reviewed papers.
2. **Specialist reference** — Encyclopaedia Britannica, Oxford Reference,
   specialist histories.
3. **Encyclopedia** — Wikipedia: orientation only; follow its citations to the
   primary source before publishing.
4. **News** — useful for events, weak for evergreen numbers; check the date and
   the underlying report.

## What every claim must carry

| Field | Meaning |
| --- | --- |
| `id` | stable `claim-...` id |
| `text` | the exact claim, with scope and year |
| `status` | `verified`, `conflicting` or `unverified` |
| `source_ids` | >= 2 independent sources for published claims |
| `value`, `unit`, `metric` | machine-comparable number |
| `reference_date` | the date the **data** describes, not today |

## Fast path

```bash
python scripts/pipeline.py new --topic "<topic>" --project <slug>
python scripts/research.py build --topic "<topic>" --project <slug> \
  --wikidata <Q-id> --url "<primary-url>"
python scripts/research.py add-source --project <slug> --url "<url>"
python scripts/research.py add-claim --project <slug> --text "<claim>" \
  --source <src-id> --source <src-id> --value <n> --unit <unit> \
  --metric <metric> --date <data-date>
python scripts/research.py check --project <slug>
```

## Conflict handling

`detect_conflicts()` compares numeric claims sharing a `metric` and flags a
spread > 1%. When that fires:

- Check definitions first (nominal vs PPP, metro vs city, hot desert vs desert).
- Prefer the most authoritative and most recent source with the right scope.
- If unresolved, record both values and instruct the scriptwriter to avoid the
  number or state the range with attribution.
- Never average conflicting figures into a new one.

## Selection and rankings

State the methodology in one spoken sentence: what is included, what is
excluded, which metric, which date. A ranking must be reproducible from the
research file alone.

## Failure modes

- Wikipedia-only sourcing for a headline number.
- A retrieved date standing in for a publication date.
- Superlatives without a defined comparison set.
- A source that mentions the topic but not the claimed number.
- Silently dropping a conflict because it complicates the script.
