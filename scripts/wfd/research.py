"""Source-first research: Wikipedia, Wikidata and direct URLs.

The module never invents a fact. It records what a source says, when it was
retrieved, and whether a structured claim carries a real reference. Conflicts
are surfaced, not silently resolved.
"""

from __future__ import annotations

import json
import re
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone
from html.parser import HTMLParser
from typing import Any
from urllib.parse import urlparse

from .project import Project
from .schema import validate_research
from .util import WfdError, now_iso, read_json, sha256_text, today, write_json

USER_AGENT = "WorldlyFactsDaily/1.0 (research; contact: local-production)"
WIKIDATA_PROPERTIES = {
    "P1082": ("population", ""),
    "P2046": ("area", " km²"),
    "P2131": ("nominal GDP", ""),
    "P2299": ("GDP (PPP)", ""),
    "P1120": ("deaths", ""),
    "P571": ("inception", ""),
    "P625": ("coordinates", ""),
    "P36": ("capital", ""),
    "P38": ("currency", ""),
    "P1128": ("employees", ""),
    "P2196": ("students", ""),
    "P1448": ("official name", ""),
    "P474": ("calling code", ""),
}


class ResearchError(WfdError):
    pass


class _PageParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.title = ""
        self.meta: dict[str, str] = {}
        self.paragraphs: list[str] = []
        self._in_title = False
        self._in_paragraph = False
        self._skip = 0
        self._buffer: list[str] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        attributes = {key.lower(): value or "" for key, value in attrs}
        if tag in {"script", "style", "noscript", "svg"}:
            self._skip += 1
        if tag == "title":
            self._in_title = True
        if tag == "meta":
            name = (
                attributes.get("property")
                or attributes.get("name")
                or attributes.get("itemprop")
                or ""
            ).lower()
            content = attributes.get("content") or ""
            if name and content:
                self.meta[name] = content.strip()
        if tag == "p":
            self._in_paragraph = True
            self._buffer = []

    def handle_endtag(self, tag: str) -> None:
        if tag in {"script", "style", "noscript", "svg"} and self._skip:
            self._skip -= 1
        if tag == "title":
            self._in_title = False
        if tag == "p" and self._in_paragraph:
            text = re.sub(r"\s+", " ", " ".join(self._buffer)).strip()
            if len(text) > 60:
                self.paragraphs.append(text)
            self._in_paragraph = False
            self._buffer = []

    def handle_data(self, data: str) -> None:
        if self._skip:
            return
        if self._in_title:
            self.title += data
        if self._in_paragraph:
            self._buffer.append(data)


def _request_json(url: str, timeout: int = 60) -> dict[str, Any]:
    request = urllib.request.Request(
        url,
        headers={"User-Agent": USER_AGENT, "Accept": "application/json"},
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            return json.loads(response.read().decode("utf-8"))
    except urllib.error.HTTPError as error:
        raise ResearchError(f"Source returned HTTP {error.code}: {url}") from error
    except (urllib.error.URLError, json.JSONDecodeError) as error:
        raise ResearchError(f"Could not read source: {url} ({error})") from error


def _source_id(url: str) -> str:
    return "src-" + sha256_text(url)[:10]


def _add_source(research: dict[str, Any], source: dict[str, Any]) -> dict[str, Any]:
    url = str(source.get("url") or "")
    if not url:
        raise ResearchError("A source needs a URL")
    for existing in research.setdefault("sources", []):
        if existing.get("url") == url:
            return existing
    source.setdefault("id", _source_id(url))
    source.setdefault("accessed", today())
    research["sources"].append(source)
    return source


def _add_claim(research: dict[str, Any], claim: dict[str, Any]) -> dict[str, Any]:
    claims = research.setdefault("claims", [])
    claim.setdefault("id", "claim-" + sha256_text(json.dumps(claim, sort_keys=True))[:10])
    claims.append(claim)
    return claim


def wiki_search(topic: str, language: str = "en", limit: int = 5) -> list[dict[str, Any]]:
    url = (
        f"https://{language}.wikipedia.org/w/api.php?action=query&list=search"
        f"&srsearch={urllib.parse.quote(topic)}&srlimit={limit}"
        "&format=json&formatversion=2&utf8=1"
    )
    data = _request_json(url)
    return [
        {
            "title": item.get("title"),
            "pageid": item.get("pageid"),
            "snippet": re.sub(r"<[^>]+>", "", item.get("snippet") or ""),
        }
        for item in data.get("query", {}).get("search", [])
    ]


def wiki_page(title: str, language: str = "en") -> dict[str, Any]:
    url = (
        f"https://{language}.wikipedia.org/w/api.php?action=query&prop=extracts|pageimages|"
        "revisions|info&inprop=url&explaintext=1&redirects=1&pithumbsize=1600"
        f"&titles={urllib.parse.quote(title)}&rvprop=timestamp&rvslots=main"
        "&format=json&formatversion=2&utf8=1"
    )
    data = _request_json(url)
    pages = data.get("query", {}).get("pages", [])
    if not pages:
        raise ResearchError(f"Wikipedia page not found: {title}")
    page = pages[0]
    if page.get("missing"):
        raise ResearchError(f"Wikipedia page missing: {title}")
    revision = (page.get("revisions") or [{}])[0].get("timestamp")
    return {
        "title": page.get("title") or title,
        "pageid": page.get("pageid"),
        "url": page.get("fullurl")
        or f"https://{language}.wikipedia.org/wiki/{urllib.parse.quote((page.get('title') or title).replace(' ', '_'))}",
        "extract": page.get("extract") or "",
        "revision": revision,
        "thumbnail": (page.get("thumbnail") or {}).get("source"),
    }


def wikidata_search(topic: str, language: str = "en", limit: int = 3) -> list[dict[str, Any]]:
    url = (
        "https://www.wikidata.org/w/api.php?action=wbsearchentities"
        f"&search={urllib.parse.quote(topic)}&language={language}&uselang={language}"
        f"&limit={limit}&format=json&formatversion=2"
    )
    data = _request_json(url)
    return [
        {
            "id": item.get("id"),
            "label": item.get("label"),
            "description": item.get("description"),
            "url": item.get("concepturi") or f"https://www.wikidata.org/wiki/{item.get('id')}",
        }
        for item in data.get("search", [])
    ]


def wikidata_entity(entity_id: str, language: str = "en") -> dict[str, Any]:
    url = (
        "https://www.wikidata.org/w/api.php?action=wbgetentities"
        f"&ids={urllib.parse.quote(entity_id)}&props=labels|descriptions|claims|sitelinks"
        f"&languages={language}|en&format=json&formatversion=2"
    )
    data = _request_json(url)
    entity = (data.get("entities") or {}).get(entity_id)
    if not entity or entity.get("missing") is not None:
        raise ResearchError(f"Wikidata entity not found: {entity_id}")
    return entity


def _entity_label(entity: dict[str, Any], language: str) -> str:
    labels = entity.get("labels") or {}
    return (
        (labels.get(language) or {}).get("value")
        or (labels.get("en") or {}).get("value")
        or entity.get("id")
        or "Unknown entity"
    )


def _time_to_date(value: str | None) -> str | None:
    if not value:
        return None
    match = re.match(r"[+-](\d{4})-(\d{2})-(\d{2})", value)
    if not match:
        return None
    year, month, day = match.groups()
    if month == "00" or day == "00":
        return f"{year}-{month if month != '00' else '01'}-{day if day != '00' else '01'}"
    return f"{year}-{month}-{day}"


def _reference_urls(claim: dict[str, Any]) -> list[str]:
    urls: list[str] = []
    for reference in claim.get("references") or []:
        snaks = reference.get("snaks") or {}
        for values in snaks.values():
            for snak in values:
                if snak.get("property") != "P854":
                    continue
                value = (snak.get("datavalue") or {}).get("value")
                if isinstance(value, str) and value.startswith("http"):
                    urls.append(value)
    return list(dict.fromkeys(urls))


def wikidata_claims(
    entity_id: str, language: str = "en"
) -> tuple[list[dict[str, Any]], list[dict[str, Any]], dict[str, Any]]:
    entity = wikidata_entity(entity_id, language)
    label = _entity_label(entity, language)
    entity_url = f"https://www.wikidata.org/wiki/{entity_id}"
    source = {
        "id": _source_id(entity_url),
        "title": f"Wikidata entity: {label} ({entity_id})",
        "publisher": "Wikidata",
        "url": entity_url,
        "accessed": today(),
        "type": "structured-data",
        "license": "CC0",
        "note": "Community-maintained structured data; references are recorded per claim.",
    }
    claims: list[dict[str, Any]] = []
    reference_sources: list[dict[str, Any]] = [source]
    claims_data = entity.get("claims") or {}
    for property_id, (metric, suffix) in WIKIDATA_PROPERTIES.items():
        for index, statement in enumerate(claims_data.get(property_id, [])):
            mainsnak = statement.get("mainsnak") or {}
            if mainsnak.get("snaktype") != "value":
                continue
            datavalue = mainsnak.get("datavalue") or {}
            value = datavalue.get("value")
            if isinstance(value, dict):
                if "amount" in value:
                    raw = str(value.get("amount") or "").lstrip("+")
                    try:
                        value = float(raw)
                    except ValueError:
                        value = raw
                elif "time" in value:
                    value = _time_to_date(value.get("time"))
                elif "id" in value:
                    value = value.get("id")
                elif "latitude" in value:
                    value = f"{value.get('latitude')},{value.get('longitude')}"
                elif "text" in value:
                    value = value.get("text")
            qualifiers = statement.get("qualifiers") or {}
            reference_date = None
            for qualifier in qualifiers.get("P585", []):
                date_value = (qualifier.get("datavalue") or {}).get("value") or {}
                reference_date = _time_to_date(date_value.get("time"))
                if reference_date:
                    break
            refs = _reference_urls(statement)
            source_ids = []
            for ref_url in refs:
                holder = {"sources": reference_sources, "claims": []}
                ref_source = _add_source(
                    holder,
                    {
                        "title": f"Reference for {label} — {metric}",
                        "publisher": urlparse(ref_url).netloc or "reference",
                        "url": ref_url,
                        "accessed": today(),
                        "type": "reference",
                    },
                )
                source_ids.append(ref_source["id"])
            if not source_ids:
                source_ids = [source["id"]]
            text = f"{metric.capitalize()} of {label}: {value}{suffix}"
            claims.append(
                {
                    "id": f"wd-{entity_id}-{property_id}-{index}",
                    "text": text,
                    "status": "verified" if refs else "unverified",
                    "source_ids": source_ids,
                    "value": value,
                    "unit": suffix.strip() or None,
                    "metric": metric,
                    "property": property_id,
                    "entity": label,
                    "entity_id": entity_id,
                    "reference_date": reference_date,
                    "note": "Extracted from Wikidata; confirm against the underlying reference before publishing.",
                }
            )
    entity_summary = {
        "id": entity_id,
        "label": label,
        "description": (entity.get("descriptions") or {}).get(language, {}).get("value")
        or (entity.get("descriptions") or {}).get("en", {}).get("value")
        or "",
        "url": entity_url,
    }
    return claims, reference_sources, entity_summary


def fetch_url_source(url: str, timeout: int = 60) -> dict[str, Any]:
    request = urllib.request.Request(
        url,
        headers={"User-Agent": USER_AGENT, "Accept": "text/html,application/xhtml+xml"},
    )
    try:
        with urllib.request.urlopen(request, timeout=timeout) as response:
            content_type = response.headers.get("Content-Type", "")
            charset = response.headers.get_content_charset() or "utf-8"
            raw = response.read(3_000_000)
    except urllib.error.HTTPError as error:
        raise ResearchError(f"Source returned HTTP {error.code}: {url}") from error
    except urllib.error.URLError as error:
        raise ResearchError(f"Could not reach source: {url} ({error.reason})") from error
    if "html" not in content_type and "text" not in content_type:
        raise ResearchError(f"Source is not HTML/text: {url} ({content_type})")
    parser = _PageParser()
    parser.feed(raw.decode(charset, "replace"))
    title = (parser.meta.get("og:title") or parser.title or url).strip()
    published = (
        parser.meta.get("article:published_time")
        or parser.meta.get("citation_publication_date")
        or parser.meta.get("date")
        or parser.meta.get("og:updated_time")
    )
    publisher = (
        parser.meta.get("og:site_name")
        or urlparse(url).netloc.replace("www.", "")
    )
    excerpt = " ".join(parser.paragraphs[:4])[:1600]
    return {
        "id": _source_id(url),
        "title": title[:240],
        "publisher": publisher[:120],
        "url": url,
        "published": (published or "")[:40] or None,
        "accessed": today(),
        "type": "web",
        "excerpt": excerpt,
    }


def build_research(
    topic: str,
    *,
    language: str = "en",
    wiki_limit: int = 4,
    wikidata_id: str | None = None,
    urls: list[str] | None = None,
    as_of: str | None = None,
    methodology: str | None = None,
) -> dict[str, Any]:
    research: dict[str, Any] = {
        "topic": topic,
        "language": language,
        "as_of": as_of or today(),
        "generated_at": now_iso(),
        "methodology": methodology
        or "Source-first compilation. Claims in this file are limited to what the cited sources state; ranking/selection method is set by the scriptwriter.",
        "sources": [],
        "claims": [],
        "entities": [],
        "conflicts": [],
        "notes": [
            "Wikipedia is used for orientation, not as a primary source.",
            "Every verified claim should cite a primary/official source where one exists.",
            "Check the source's own publication date, not only the retrieval date.",
        ],
    }

    warnings: list[str] = []
    for result in wiki_search(topic, language, wiki_limit):
        try:
            page = wiki_page(result["title"], language)
        except ResearchError as error:
            warnings.append(str(error))
            continue
        source = _add_source(
            research,
            {
                "title": page["title"],
                "publisher": f"Wikipedia ({language})",
                "url": page["url"],
                "published": page.get("revision"),
                "accessed": today(),
                "type": "encyclopedia",
                "license": "CC BY-SA 4.0",
                "excerpt": re.sub(r"\s+", " ", page.get("extract") or "")[:1800],
            },
        )
        research["entities"].append(
            {
                "name": page["title"],
                "type": "encyclopedia-article",
                "url": page["url"],
                "source_id": source["id"],
                "image": page.get("thumbnail"),
            }
        )

    if not wikidata_id:
        matches = wikidata_search(topic, language, 1)
        if matches:
            wikidata_id = matches[0]["id"]
            research["notes"].append(
                f"Wikidata match selected automatically: {matches[0].get('label')} ({wikidata_id})."
            )
    if wikidata_id:
        try:
            claims, sources, entity = wikidata_claims(wikidata_id, language)
            for source in sources:
                _add_source(research, source)
            for claim in claims:
                research["claims"].append(claim)
            research["entities"].append({**entity, "type": "wikidata-entity"})
        except ResearchError as error:
            warnings.append(str(error))

    for url in urls or []:
        try:
            source = fetch_url_source(url)
            _add_source(research, source)
        except ResearchError as error:
            warnings.append(str(error))

    research["warnings"] = warnings
    research["conflicts"] = detect_conflicts(research)
    return research


def detect_conflicts(research: dict[str, Any]) -> list[dict[str, Any]]:
    groups: dict[str, list[dict[str, Any]]] = {}
    for claim in research.get("claims", []):
        metric = claim.get("metric")
        value = claim.get("value")
        if not metric or isinstance(value, (dict, list)) or value is None:
            continue
        groups.setdefault(str(metric).lower(), []).append(claim)
    conflicts: list[dict[str, Any]] = []
    for metric, claims in groups.items():
        numeric: list[tuple[dict[str, Any], float]] = []
        for claim in claims:
            try:
                numeric.append((claim, float(claim.get("value"))))
            except (TypeError, ValueError):
                continue
        if len(numeric) < 2:
            continue
        values = [value for _, value in numeric]
        low, high = min(values), max(values)
        if high == 0:
            continue
        spread = (high - low) / abs(high)
        if spread > 0.01:
            conflicts.append(
                {
                    "topic": metric,
                    "detail": f"Values range from {low:g} to {high:g} ({spread * 100:.1f}% spread).",
                    "source_ids": list(
                        dict.fromkeys(
                            ref
                            for claim, _ in numeric
                            for ref in claim.get("source_ids", [])
                        )
                    ),
                    "claim_ids": [claim.get("id") for claim, _ in numeric],
                }
            )
    return conflicts


def check_research(data: dict[str, Any]) -> dict[str, Any]:
    report = validate_research(data)
    data["conflicts"] = detect_conflicts(data)
    issues = list(report.errors)
    warnings = list(report.warnings)
    for claim in data.get("claims", []):
        if claim.get("status") == "verified" and len(claim.get("source_ids", [])) < 2:
            warnings.append(
                f"{claim.get('id')}: single-source verified claim; corroborate it."
            )
    if not data.get("claims"):
        warnings.append(
            "No structured claims yet. Add claims extracted by the scriptwriter/fact-checker."
        )
    return {
        "ok": not issues,
        "errors": issues,
        "warnings": warnings,
        "conflicts": data.get("conflicts", []),
        "sources": len(data.get("sources", [])),
        "claims": len(data.get("claims", [])),
    }


def save_research(project: Project, research: dict[str, Any]) -> None:
    project.save("research", research)


def add_claim(
    project: Project,
    text: str,
    source_ids: list[str],
    *,
    status: str = "verified",
    value: Any = None,
    unit: str | None = None,
    metric: str | None = None,
    reference_date: str | None = None,
) -> dict[str, Any]:
    research = project.load("research")
    if not research:
        raise ResearchError("research.json is missing")
    known = {source.get("id") for source in research.get("sources", [])}
    missing = [source_id for source_id in source_ids if source_id not in known]
    if missing:
        raise ResearchError(f"Unknown source ids: {', '.join(missing)}")
    claim = _add_claim(
        research,
        {
            "id": "claim-" + sha256_text(text)[:10],
            "text": text,
            "status": status,
            "source_ids": source_ids,
            "value": value,
            "unit": unit,
            "metric": metric,
            "reference_date": reference_date or today(),
        },
    )
    research["conflicts"] = detect_conflicts(research)
    project.save("research", research)
    return claim


def add_source(project: Project, source: dict[str, Any]) -> dict[str, Any]:
    research = project.load("research")
    if not research:
        raise ResearchError("research.json is missing")
    added = _add_source(research, source)
    project.save("research", research)
    return added


def load_research(path: str) -> dict[str, Any]:
    data = read_json(path)
    if not isinstance(data, dict):
        raise ResearchError(f"Not a research object: {path}")
    return data
