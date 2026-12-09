import asyncio
import importlib
import json
import os
import subprocess
import sys
from pathlib import Path

import pytest

pytestmark = pytest.mark.integration


def run(*args: str, cwd: Path | None = None) -> str:
    return subprocess.run(
        args, cwd=cwd, check=True, capture_output=True, text=True, timeout=180
    ).stdout


def tool(name: str) -> str:
    return os.environ.get(f"ALEXTECH_{name.upper()}_PATH", name)


def probe(path: Path) -> dict:
    return json.loads(
        run(
            tool("ffprobe"),
            "-v",
            "error",
            "-show_streams",
            "-show_format",
            "-of",
            "json",
            str(path),
        )
    )


@pytest.mark.parametrize("module", ["manim", "edge_tts"])
def test_imports(module: str) -> None:
    assert importlib.import_module(module)


@pytest.mark.parametrize("name", ["ffmpeg", "ffprobe"])
def test_executable(name: str) -> None:
    assert name in run(tool(name), "-version")


def test_media(tmp_path: Path) -> None:
    video = tmp_path / "sample video.mp4"
    audio = tmp_path / "audio.wav"
    png = tmp_path / "frame.png"
    ffmpeg = tool("ffmpeg")
    run(
        ffmpeg,
        "-v",
        "error",
        "-f",
        "lavfi",
        "-i",
        "color=blue:s=160x240:r=30",
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=440:sample_rate=48000",
        "-t",
        "1",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-c:a",
        "aac",
        str(video),
    )
    streams = probe(video)["streams"]
    assert {s["codec_name"] for s in streams} == {"h264", "aac"}
    v = next(s for s in streams if s["codec_type"] == "video")
    assert (v["width"], v["height"]) == (160, 240)
    assert v["r_frame_rate"] == "30/1"
    run(
        ffmpeg,
        "-v",
        "error",
        "-i",
        str(video),
        "-vn",
        "-af",
        "volume=0.5",
        "-c:a",
        "pcm_s16le",
        str(audio),
    )
    assert probe(audio)["streams"][0]["codec_name"] == "pcm_s16le"
    run(ffmpeg, "-v", "error", "-i", str(video), "-frames:v", "1", "-threads", "1", str(png))
    assert probe(png)["streams"][0]["codec_name"] == "png"


@pytest.mark.render
def test_manim_render(tmp_path: Path) -> None:
    scene = tmp_path / "smoke.py"
    scene.write_text(
        "from manim import Scene, Rectangle, Circle, Text, VGroup, Create, DOWN\n"
        "class Smoke(Scene):\n"
        "    def construct(self):\n"
        "        shapes = VGroup(Rectangle(), Circle(), Text('Alex Tech')).arrange(DOWN)\n"
        "        self.play(Create(shapes), run_time=0.5)\n",
        encoding="utf-8",
    )
    run(
        sys.executable,
        "-m",
        "manim",
        "--renderer",
        "cairo",
        "-r",
        "360,640",
        "--fps",
        "15",
        "--media_dir",
        str(tmp_path / "media"),
        "--disable_caching",
        str(scene),
        "Smoke",
        cwd=tmp_path,
    )
    videos = [
        p for p in (tmp_path / "media").rglob("Smoke.mp4") if "partial_movie_files" not in p.parts
    ]
    assert len(videos) == 1
    data = probe(videos[0])
    stream = next(s for s in data["streams"] if s["codec_type"] == "video")
    assert (stream["width"], stream["height"]) == (360, 640)
    assert float(data["format"]["duration"]) > 0


@pytest.mark.network
def test_voice(tmp_path: Path) -> None:
    import edge_tts

    audio = tmp_path / "voice.mp3"

    async def generate() -> list[dict]:
        boundaries = []
        voice = edge_tts.Communicate(
            "Bienvenue dans Alex Tech Academy.", "fr-FR-DeniseNeural", boundary="WordBoundary"
        )
        with audio.open("wb") as output:
            async for event in voice.stream():
                if event["type"] == "audio":
                    output.write(event["data"])
                elif event["type"] == "WordBoundary":
                    boundaries.append(event)
        return boundaries

    boundaries = asyncio.run(asyncio.wait_for(generate(), timeout=60))
    assert audio.stat().st_size > 0
    assert float(probe(audio)["format"]["duration"]) > 0
    assert boundaries and all(e["offset"] >= 0 and e["duration"] > 0 for e in boundaries)
