"""Shared helpers for the WorldlyFactsDaily production pipeline."""

from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
from dataclasses import dataclass
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any, Iterable

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public"
PRODUCTION = ROOT / "production"
OUT = ROOT / "out"
CACHE = ROOT / ".cache"


class WfdError(RuntimeError):
    """A user-facing pipeline error."""


def now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat()


def today() -> str:
    return date.today().isoformat()


def slugify(value: str) -> str:
    value = value.strip().lower()
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return re.sub(r"-{2,}", "-", value).strip("-")


def read_json(path: Path | str, default: Any = None) -> Any:
    path = Path(path)
    if not path.exists():
        return default
    return json.loads(path.read_text(encoding="utf-8"))


def write_json(path: Path | str, data: Any) -> Path:
    path = Path(path)
    path.parent.mkdir(parents=True, exist_ok=True)
    payload = json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    tmp = path.with_suffix(path.suffix + ".tmp")
    tmp.write_text(payload, encoding="utf-8")
    tmp.replace(path)
    return path


def sha256_text(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def file_sha256(path: Path | str, chunk: int = 1 << 20) -> str:
    digest = hashlib.sha256()
    with Path(path).open("rb") as handle:
        while True:
            block = handle.read(chunk)
            if not block:
                break
            digest.update(block)
    return digest.hexdigest()


def load_env(path: Path | str | None = None, override: bool = False) -> dict[str, str]:
    """Load .env without ever printing values.

    Accepts the legacy repo convention where any variable containing ``ELEVEN``
    is treated as the ElevenLabs key.
    """
    path = Path(path or ROOT / ".env")
    values: dict[str, str] = {}
    if not path.exists():
        return values
    for raw in path.read_text(encoding="utf-8-sig").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        if line.startswith("export "):
            line = line[7:].strip()
        key, value = line.split("=", 1)
        key = key.strip()
        value = value.strip().strip('"').strip("'")
        if key:
            values[key] = value
            if override or key not in os.environ:
                os.environ[key] = value
    return values


def env_value(*names: str) -> str | None:
    load_env()
    for name in names:
        value = os.environ.get(name)
        if value:
            return value
    return None


def eleven_key() -> str | None:
    explicit = env_value("ELEVENLABS_API_KEY", "ELEVEN_LABS_API_KEY")
    if explicit:
        return explicit
    for key, value in load_env().items():
        if "ELEVEN" in key.upper() and value:
            return value
    return None


def ffmpeg_bin() -> str:
    override = os.environ.get("FFMPEG")
    if override:
        return override
    bundled = (
        ROOT
        / "node_modules"
        / "@remotion"
        / "compositor-win32-x64-msvc"
        / "ffmpeg.exe"
    )
    if bundled.exists():
        return str(bundled)
    found = shutil.which("ffmpeg")
    if found:
        return found
    raise WfdError("ffmpeg not found. Install it or keep the bundled Remotion compositor.")


_FILTERS: set[str] | None = None


def ffmpeg_filters() -> set[str]:
    """Names of filters compiled into the resolved ffmpeg build.

    The bundled Remotion ffmpeg is a stripped build (``--disable-filters``), so
    the pipeline must probe capabilities instead of assuming a full ffmpeg.
    """
    global _FILTERS
    if _FILTERS is None:
        result = run([ffmpeg_bin(), "-hide_banner", "-filters"], check=False, timeout=60)
        output = result.stdout + result.stderr
        _FILTERS = set(re.findall(r"^\s*[.TSC]{3}\s+([A-Za-z0-9_]+)\s+[AVN|]+->", output, re.M))
    return _FILTERS


def filter_available(name: str) -> bool:
    return name in ffmpeg_filters()


def ffprobe_bin() -> str:
    override = os.environ.get("FFPROBE")
    if override:
        return override
    bundled = (
        ROOT
        / "node_modules"
        / "@remotion"
        / "compositor-win32-x64-msvc"
        / "ffprobe.exe"
    )
    if bundled.exists():
        return str(bundled)
    found = shutil.which("ffprobe")
    if found:
        return found
    raise WfdError("ffprobe not found. Install it or keep the bundled Remotion compositor.")


@dataclass
class CommandResult:
    args: list[str]
    returncode: int
    stdout: str
    stderr: str


def run(args: Iterable[str | os.PathLike[str]], timeout: int = 600, check: bool = True) -> CommandResult:
    command = [str(a) for a in args]
    try:
        completed = subprocess.run(
            command,
            cwd=ROOT,
            capture_output=True,
            text=True,
            encoding="utf-8",
            errors="replace",
            timeout=timeout,
        )
    except FileNotFoundError as error:
        raise WfdError(f"Command not found: {command[0]}") from error
    except subprocess.TimeoutExpired as error:
        raise WfdError(f"Command timed out after {timeout}s: {command[0]}") from error
    result = CommandResult(command, completed.returncode, completed.stdout, completed.stderr)
    if check and completed.returncode != 0:
        tail = (completed.stderr or completed.stdout).strip().splitlines()[-12:]
        raise WfdError("Command failed:\n  " + "\n  ".join(tail))
    return result


def probe(path: Path | str) -> dict[str, Any]:
    path = Path(path)
    if not path.exists():
        raise WfdError(f"Media file not found: {path}")
    result = run(
        [
            ffprobe_bin(),
            "-v",
            "error",
            "-print_format",
            "json",
            "-show_format",
            "-show_streams",
            str(path),
        ],
        timeout=120,
    )
    return json.loads(result.stdout)


def probe_audio(path: Path | str) -> dict[str, Any]:
    data = probe(path)
    streams = data.get("streams", [])
    audio = next((s for s in streams if s.get("codec_type") == "audio"), None)
    video = next((s for s in streams if s.get("codec_type") == "video"), None)
    duration_ms = int(round(float(data.get("format", {}).get("duration") or 0) * 1000))
    return {
        "path": str(path),
        "duration_ms": duration_ms,
        "audio": audio,
        "video": video,
        "format": data.get("format", {}),
    }


def audio_duration_ms(path: Path | str) -> int:
    info = probe_audio(path)
    if not info["audio"]:
        raise WfdError(f"No audio stream: {path}")
    return info["duration_ms"]


def human_seconds(ms: int | float) -> str:
    total = int(round(ms / 1000))
    minutes, seconds = divmod(total, 60)
    return f"{minutes}:{seconds:02d}"


def temp_dir(prefix: str = "wfd-") -> Path:
    base = Path(tempfile.gettempdir()) / "opencode"
    base.mkdir(parents=True, exist_ok=True)
    return Path(tempfile.mkdtemp(prefix=prefix, dir=base))


def public_path(relative: str) -> Path:
    return PUBLIC / relative.replace("\\", "/").lstrip("/")


def public_relative(path: Path | str) -> str:
    path = Path(path)
    try:
        return path.resolve().relative_to(PUBLIC.resolve()).as_posix()
    except ValueError:
        return path.as_posix()


def ensure_within_public(value: str) -> str:
    normalized = value.replace("\\", "/").lstrip("/")
    if normalized.startswith("http://") or normalized.startswith("https://"):
        return normalized
    if ".." in Path(normalized).parts:
        raise WfdError(f"Asset path escapes public/: {value}")
    return normalized


def parse_rate(value: str | float | int | None) -> float:
    if value is None:
        return 1.0
    if isinstance(value, (int, float)):
        return float(value)
    text = str(value).strip()
    if text.endswith("%"):
        return 1.0 + float(text[:-1]) / 100.0
    return float(text)


def clamp(value: float, low: float, high: float) -> float:
    return max(low, min(high, value))


def redact(value: str | None, keep: int = 4) -> str:
    if not value:
        return "(missing)"
    if len(value) <= keep:
        return "*" * len(value)
    return value[:2] + "*" * (len(value) - keep) + value[-2:]


def word_count(text: str) -> int:
    return len(re.findall(r"\S+", text or ""))
