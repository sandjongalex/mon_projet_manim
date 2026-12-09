import json
import os
import subprocess
import sys
from pathlib import Path

import pytest
from PIL import Image, ImageDraw

pytestmark = pytest.mark.integration


def run(*args: str, cwd: Path | None = None) -> str:
    result = subprocess.run(args, cwd=cwd, capture_output=True, text=True, timeout=600, check=False)
    assert result.returncode == 0, result.stderr
    return result.stdout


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


def decode(path: Path) -> None:
    run(tool("ffmpeg"), "-v", "error", "-xerror", "-i", str(path), "-f", "null", "-")


def make_audio(path: Path) -> None:
    run(
        tool("ffmpeg"),
        "-v",
        "error",
        "-f",
        "lavfi",
        "-i",
        "sine=frequency=440:sample_rate=48000:duration=3",
        "-af",
        "volume=0.2",
        "-c:a",
        "pcm_s16le",
        str(path),
    )
    data = probe(path)
    stream = data["streams"][0]
    assert stream["codec_name"] == "pcm_s16le"
    assert stream["codec_type"] == "audio"
    assert stream["sample_rate"] == "48000"
    assert stream["channels"] == 1
    assert data["format"]["format_name"] == "wav"
    assert abs(float(data["format"]["duration"]) - 3) < 0.001
    decode(path)


def make_animation(folder: Path) -> Path:
    scene = folder / "scene.py"
    scene.write_text(
        "from manim import Scene, Rectangle, Circle, Text, Create, FadeIn, LEFT, RIGHT, DOWN\n"
        "class PhaseOne(Scene):\n"
        "    def construct(self):\n"
        '        r = Rectangle(color="#38BDF8").shift(LEFT)\n'
        '        c = Circle(color="#FACC15").shift(RIGHT)\n'
        "        t = Text('MANIM', font_size=32).shift(DOWN*2)\n"
        "        self.play(Create(r), FadeIn(c), FadeIn(t), run_time=1)\n"
        "        self.play(c.animate.shift(LEFT), run_time=1)\n"
        "        self.wait(1)\n",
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
        "30",
        "--media_dir",
        str(folder / "media"),
        "--disable_caching",
        str(scene),
        "PhaseOne",
        cwd=folder,
    )
    videos = list((folder / "media").rglob("PhaseOne.mp4"))
    assert len(videos) == 1
    video = videos[0]
    stream = probe(video)["streams"][0]
    assert (stream["width"], stream["height"]) == (360, 640)
    assert stream["avg_frame_rate"] == "30/1"
    assert abs(float(stream["duration"]) - 3) < 0.04
    decode(video)
    return video


def make_alpha(path: Path) -> None:
    image = Image.new("RGBA", (60, 60))
    ImageDraw.Draw(image).rectangle((15, 15, 44, 44), fill=(0, 255, 0, 255))
    image.save(path)
    with Image.open(path) as result:
        assert result.getpixel((0, 0)) == (0, 0, 0, 0)
        assert result.getpixel((30, 30)) == (0, 255, 0, 255)


def test_synthetic_audio(tmp_path: Path) -> None:
    make_audio(tmp_path / "tone.wav")


def test_png_alpha(tmp_path: Path) -> None:
    make_alpha(tmp_path / "alpha.png")
