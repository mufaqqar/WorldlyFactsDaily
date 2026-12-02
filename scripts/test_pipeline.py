"""Offline tests for the WorldlyFactsDaily toolkit.

Run:
    python scripts/test_pipeline.py -v
Optional live edge-tts integration:
    $env:WFD_LIVE_TEST=1; python scripts/test_pipeline.py -v
"""

from __future__ import annotations

import json
import math
import os
import struct
import sys
import tempfile
import unittest
import wave
from pathlib import Path
from unittest import mock

sys.path.insert(0, str(Path(__file__).resolve().parent))

from wfd.audio import analyze_audio, scene_frames, scene_timeline, total_duration_ms
from wfd.captions import (
    build_cues,
    cues_to_srt,
    estimate_word_timings,
    normalize_words,
    words_from_edge_boundaries,
)
from wfd.project import Project, new_project
from wfd.qa import _frame_positions, _layout_warnings
from wfd.research import check_research, detect_conflicts
from wfd.schema import validate_research, validate_script, validate_spec
from wfd.seo import build_seo
from wfd.tts import VoicePreset, apply_pronunciation
from wfd.util import filter_available, ffmpeg_filters


class TestCaptions(unittest.TestCase):
    def test_estimate_covers_duration_without_overlap(self) -> None:
        words = estimate_word_timings(
            "Rome was not built in a day, but its aqueducts still stand.",
            4200,
            "en",
        )
        self.assertGreater(len(words), 5)
        self.assertEqual(words[0]["startMs"], 0)
        self.assertEqual(words[-1]["endMs"], 4200)
        for previous, current in zip(words, words[1:]):
            self.assertLessEqual(previous["endMs"], current["startMs"] + 1)

    def test_normalize_clamps_overlaps(self) -> None:
        words = normalize_words(
            [
                {"text": "one", "startMs": 0, "endMs": 900},
                {"text": "two", "startMs": 500, "endMs": 1200},
            ],
            1500,
        )
        self.assertLessEqual(words[0]["endMs"], words[1]["startMs"])

    def test_edge_boundaries(self) -> None:
        events = [
            {"text": "Hello", "offset": 1000000, "duration": 4000000},
            {"text": "world", "offset": 5500000, "duration": 3000000},
        ]
        words = words_from_edge_boundaries(events, "Hello world", 1000)
        self.assertEqual([word["text"] for word in words], ["Hello", "world"])
        self.assertEqual(words[0]["startMs"], 100)
        self.assertEqual(words[-1]["endMs"], 1000)

    def test_cues_respect_width(self) -> None:
        text = (
            "The aqueducts carried water across valleys using nothing but gravity "
            "and a carefully surveyed gradient."
        )
        words = estimate_word_timings(text, 7000)
        cues = build_cues(words, "en")
        self.assertGreaterEqual(len(cues), 2)
        for cue in cues:
            self.assertLessEqual(len(cue["text"]), 45)
            self.assertTrue(cue["text"].strip())
        for previous, current in zip(cues, cues[1:]):
            self.assertLessEqual(previous["endMs"], current["startMs"])

    def test_srt(self) -> None:
        words = estimate_word_timings("One two.", 1000)
        srt = cues_to_srt(build_cues(words))
        self.assertIn("-->", srt)
        self.assertIn("One two.", srt)


class TestSchema(unittest.TestCase):
    def _research(self) -> dict:
        return {
            "topic": "Test",
            "as_of": "2026-12-02",
            "methodology": "Unit test",
            "sources": [
                {
                    "id": "src-a",
                    "title": "Official source",
                    "url": "https://example.com/report",
                    "publisher": "Example",
                    "accessed": "2026-12-02",
                }
            ],
            "claims": [
                {
                    "id": "claim-a",
                    "text": "The value is 10.",
                    "status": "verified",
                    "source_ids": ["src-a"],
                    "reference_date": "2026-01-01",
                }
            ],
            "conflicts": [],
        }

    def test_valid_research(self) -> None:
        report = validate_research(self._research())
        self.assertTrue(report.ok, report.errors)

    def test_unknown_source_fails(self) -> None:
        data = self._research()
        data["claims"][0]["source_ids"] = ["src-missing"]
        report = validate_research(data)
        self.assertFalse(report.ok)
        self.assertTrue(any("unknown source" in error for error in report.errors))

    def test_verified_without_source_fails(self) -> None:
        data = self._research()
        data["claims"][0]["source_ids"] = []
        report = validate_research(data)
        self.assertFalse(report.ok)

    def test_script_placeholders_fail(self) -> None:
        report = validate_script(
            {
                "slug": "x",
                "title": "x",
                "language": "en",
                "hook": "TODO",
                "scenes": [{"id": "01", "type": "intro", "narration": "TODO"}],
            }
        )
        self.assertFalse(report.ok)

    def test_spec_dimensions(self) -> None:
        report = validate_spec(
            {
                "slug": "x",
                "title": "x",
                "language": "en",
                "format": "vertical",
                "width": 1920,
                "height": 1080,
                "scenes": [
                    {
                        "id": "01",
                        "type": "intro",
                        "narration": "x",
                        "audio": "voiceover/x/01.mp3",
                    }
                ],
            }
        )
        self.assertFalse(report.ok)
        self.assertTrue(any("vertical must be" in error for error in report.errors))


class TestResearch(unittest.TestCase):
    def test_conflict_detection(self) -> None:
        research = {
            "claims": [
                {"metric": "population", "value": 100, "source_ids": ["a"], "id": "1"},
                {"metric": "population", "value": 120, "source_ids": ["b"], "id": "2"},
            ]
        }
        conflicts = detect_conflicts(research)
        self.assertEqual(len(conflicts), 1)
        self.assertIn("population", conflicts[0]["topic"])

    def test_single_source_warning(self) -> None:
        research = {
            "topic": "T",
            "as_of": "2026-12-02",
            "methodology": "m",
            "sources": [
                {
                    "id": "a",
                    "title": "A",
                    "url": "https://example.com/a",
                    "publisher": "A",
                    "accessed": "2026-12-02",
                }
            ],
            "claims": [
                {
                    "id": "c",
                    "text": "Fact",
                    "status": "verified",
                    "source_ids": ["a"],
                    "reference_date": "2026-01-01",
                }
            ],
        }
        report = check_research(research)
        self.assertTrue(report["ok"])
        self.assertTrue(any("single-source" in warning for warning in report["warnings"]))


class TestTiming(unittest.TestCase):
    def test_scene_frames_padding(self) -> None:
        # Short scenes are padded up to the 1.5s minimum.
        self.assertEqual(scene_frames(1000, 30), 45)
        # Long scenes get the fixed padding and round up.
        self.assertEqual(scene_frames(5000, 30), 158)  # 5.25s * 30 = 157.5 -> 158
        spec = {
            "fps": 30,
            "scenes": [
                {"id": "a", "durationMs": 1000},
                {"id": "b", "durationMs": 2000},
            ],
        }
        timeline = scene_timeline(spec)
        self.assertEqual(timeline[0]["frames"], 45)
        self.assertEqual(timeline[1]["frames"], 68)  # 2.25s * 30 = 67.5 -> 68
        self.assertEqual(timeline[1]["startMs"], 1500)
        self.assertEqual(total_duration_ms(spec), 3767)

    def test_voice_preset_validation(self) -> None:
        preset = VoicePreset.from_dict(
            {"provider": "openai", "voice": "en-US-ChristopherNeural", "language": "en"}
        )
        self.assertEqual(preset.provider, "openai")
        self.assertEqual(preset.voice, "onyx")


class TestVoiceHelpers(unittest.TestCase):
    def test_pronunciation_respects_word_boundaries(self) -> None:
        spoken, used = apply_pronunciation(
            "NATO met in 1949. The NATO treaty held.",
            {"NATO": "N A T O", "1949": "nineteen forty-nine"},
        )
        self.assertIn("N A T O", spoken)
        self.assertIn("nineteen forty-nine", spoken)
        self.assertEqual(len(used), 2)

    def test_pronunciation_does_not_touch_substrings(self) -> None:
        spoken, _ = apply_pronunciation("The NATION watched.", {"NATO": "N A T O"})
        self.assertEqual(spoken, "The NATION watched.")


class TestProjectAndSeo(unittest.TestCase):
    def test_scaffold_and_seo(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            with mock.patch("wfd.project.PRODUCTION", root / "production"), mock.patch(
                "wfd.project.PUBLIC", root / "public"
            ):
                project = new_project("A Test Topic", slug="a-test-topic")
                self.assertTrue(project.path("spec").exists())
                self.assertTrue(project.voice_dir.exists())
                spec = project.load("spec")
                self.assertEqual(spec["format"], "vertical")
                self.assertEqual(spec["width"], 1080)
                seo = build_seo(project)
                self.assertIn("A Test Topic", seo["title"])
                self.assertTrue(seo["description"])
                self.assertTrue(seo["thumbnail"]["prompt"])


class TestAudioCapabilities(unittest.TestCase):
    def test_core_filters_detected(self) -> None:
        filters = ffmpeg_filters()
        for name in ("amix", "volume", "adelay", "loudnorm"):
            self.assertIn(name, filters)
        self.assertTrue(filter_available("amix"))
        self.assertFalse(filter_available("definitely-not-a-filter"))

    def _write_wav(self, path: Path, segments: list[tuple[float, float]]) -> None:
        rate = 24000
        with wave.open(str(path), "wb") as handle:
            handle.setnchannels(1)
            handle.setsampwidth(2)
            handle.setframerate(rate)
            for seconds, amplitude in segments:
                for index in range(int(rate * seconds)):
                    value = int(
                        amplitude * 32767 * math.sin(2 * math.pi * 220 * index / rate)
                    )
                    handle.writeframes(struct.pack("<h", value))

    def test_analysis_survives_stripped_ffmpeg(self) -> None:
        with tempfile.TemporaryDirectory() as temporary:
            path = Path(temporary) / "tone.wav"
            self._write_wav(path, [(0.6, 0.0), (0.4, 0.5)])
            report = analyze_audio(path)
            self.assertTrue(report["exists"])
            self.assertGreaterEqual(report["duration_ms"], 900)
            self.assertIn("silence_ratio", report)
            self.assertGreater(report["silence_ratio"], 0.3)
            self.assertIn("filter_capabilities", report)
            self.assertIsNotNone(report.get("max_db"), "peak must come from loudnorm")
            self.assertLess(report["max_db"], 0.0)

    def test_analysis_reads_audio_from_mp4_with_video(self) -> None:
        """Regression: a video stream must not be mapped to the null muxer."""
        from PIL import Image

        from wfd.util import ffmpeg_bin, run

        with tempfile.TemporaryDirectory() as temporary:
            root = Path(temporary)
            frame = root / "frame.png"
            Image.new("RGB", (160, 90), (20, 20, 20)).save(frame)
            video = root / "clip.mp4"
            run(
                [
                    ffmpeg_bin(),
                    "-y",
                    "-hide_banner",
                    "-loglevel",
                    "error",
                    "-loop",
                    "1",
                    "-i",
                    str(frame),
                    "-f",
                    "lavfi",
                    "-i",
                    "sine=frequency=440:duration=2",
                    "-t",
                    "2",
                    "-r",
                    "30",
                    "-c:v",
                    "libx264",
                    "-pix_fmt",
                    "yuv420p",
                    "-c:a",
                    "aac",
                    str(video),
                ],
                timeout=300,
            )
            report = analyze_audio(video)
            self.assertGreater(report["duration_ms"], 1500)
            self.assertIsNotNone(
                report.get("integrated_lufs"), "MP4 loudness must be measured"
            )
            self.assertIsNotNone(report.get("true_peak_db"))


class TestLayoutWarnings(unittest.TestCase):
    def _box(self, text: str, x0: float, y0: float, x1: float, y1: float) -> dict:
        return {
            "text": text,
            "score": 0.9,
            "box": [[x0, y0], [x1, y0], [x1, y1], [x0, y1]],
        }

    def test_edge_overflow_is_reported(self) -> None:
        boxes = [self._box("clipped headline", -10, 400, 1080, 470)]
        issues = _layout_warnings(boxes, {"width": 1080, "height": 1920})
        self.assertTrue(any("outside safe area" in issue for issue in issues))

    def test_overlap_is_reported(self) -> None:
        boxes = [
            self._box("headline", 80, 400, 700, 500),
            self._box("caption", 90, 430, 900, 520),
        ]
        issues = _layout_warnings(boxes, {"width": 1080, "height": 1920})
        self.assertTrue(any("overlap" in issue for issue in issues))

    def test_clean_layout_passes(self) -> None:
        boxes = [
            self._box("WORLDLYFACTSDAILY", 80, 44, 470, 62),
            self._box("The Sahara by the numbers", 80, 180, 960, 250),
            self._box("caption line", 200, 1650, 880, 1690),
        ]
        self.assertEqual(_layout_warnings(boxes, {"width": 1080, "height": 1920}), [])

    def test_qa_sample_is_mid_scene(self) -> None:
        spec = {
            "fps": 30,
            "width": 1080,
            "height": 1920,
            "scenes": [
                {"id": f"scene-{index}", "durationMs": 6000} for index in range(9)
            ],
        }
        timeline = scene_timeline(spec)
        frames = _frame_positions(spec)
        self.assertEqual(len(frames), 4)
        for frame in frames:
            entry = next(
                item
                for item in timeline
                if item["startMs"] * 30 // 1000 <= frame
                < (item["startMs"] + item["durationMs"]) * 30 // 1000
            )
            offset = frame - entry["startMs"] * 30 // 1000
            self.assertGreaterEqual(offset, 30)
            self.assertLessEqual(offset, 90)


@unittest.skipUnless(os.environ.get("WFD_LIVE_TEST"), "set WFD_LIVE_TEST=1 for live TTS")
class TestLiveTts(unittest.TestCase):
    def test_edge_and_cache(self) -> None:
        from wfd.tts import synthesize_text

        with tempfile.TemporaryDirectory() as temporary:
            output = Path(temporary) / "line.mp3"
            preset = VoicePreset.from_dict(
                {"provider": "edge", "voice": "en-US-ChristopherNeural", "language": "en"}
            )
            text = "In 79 AD, Mount Vesuvius buried Pompeii."
            first = synthesize_text(text, preset, output, pronunciation={"AD": "A D"})
            self.assertGreater(first.duration_ms, 500)
            self.assertTrue(output.exists())
            self.assertGreater(len(first.words), 4)
            self.assertFalse(first.cache_hit)
            second = synthesize_text(text, preset, output, pronunciation={"AD": "A D"})
            self.assertTrue(second.cache_hit)
            self.assertTrue(all("A D" not in word["text"] for word in second.words))


if __name__ == "__main__":
    unittest.main(verbosity=2)
