import json
import os
import shutil
import uuid
from pathlib import Path

import pytest
from PIL import Image

from tests.integration.test_audio_video_pipeline import (
    decode,
    make_alpha,
    make_animation,
    make_audio,
    probe,
    run,
    tool,
)

pytestmark = [pytest.mark.e2e, pytest.mark.render]
ROOT = Path(__file__).resolve().parents[2]


def test_cross_engine_smoke(tmp_path: Path) -> None:
    js = ROOT / "remotion_engine"
    stage = js / "public" / "smoke-assets" / uuid.uuid4().hex
    stage.mkdir(parents=True)
    try:
        make_audio(stage / "tone.wav")
        make_alpha(stage / "alpha.png")
        shutil.copyfile(make_animation(tmp_path), stage / "animation.mp4")
        full = os.environ.get("ALEXTECH_FULL_RENDER") == "1"
        width, height = (1080, 1920) if full else (360, 640)
        props = {
            "title": "ALEXTECH",
            "audio": f"smoke-assets/{stage.name}/tone.wav",
            "animation": f"smoke-assets/{stage.name}/animation.mp4",
            "alpha": f"smoke-assets/{stage.name}/alpha.png",
        }
        manifest = tmp_path / "test props.json"
        manifest.write_text(json.dumps(props), encoding="utf-8")
        output = tmp_path / "cross engine.mp4"
        node = os.environ.get("ALEXTECH_NODE_PATH", "node")
        run(
            node,
            str(js / "scripts" / "cross-engine.mjs"),
            str(manifest),
            str(output),
            str(width),
            str(height),
            cwd=js,
        )
        data = probe(output)
        v = next(s for s in data["streams"] if s["codec_type"] == "video")
        a = next(s for s in data["streams"] if s["codec_type"] == "audio")
        assert output.stat().st_size > 0
        assert (v["codec_name"], a["codec_name"]) == ("h264", "aac")
        assert (v["width"], v["height"]) == (width, height)
        assert v["avg_frame_rate"] == "30/1"
        assert int(v["nb_frames"]) == 90
        assert a["sample_rate"] == "48000"
        for duration in (v["duration"], a["duration"], data["format"]["duration"]):
            assert abs(float(duration) - 3) < 0.15
        decode(output)
        frame = tmp_path / "frame.png"
        run(
            tool("ffmpeg"),
            "-v",
            "error",
            "-i",
            str(output),
            "-frames:v",
            "1",
            "-threads",
            "1",
            str(frame),
        )
        with Image.open(frame) as image:
            rgb = image.convert("RGB")
            scale = width / 360
            corner = rgb.getpixel((int(12 * scale), int(12 * scale)))
            center = rgb.getpixel((int(30 * scale), int(30 * scale)))
            assert all(abs(c - target) < 30 for c, target in zip(corner, (15, 23, 42)))
            assert center[1] > 150 and center[0] < 80 and center[2] < 80
        artifacts = os.environ.get("ALEXTECH_TEST_ARTIFACTS")
        if artifacts:
            destination = Path(artifacts)
            destination.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(output, destination / "cross-engine.mp4")
            (destination / "ffprobe.json").write_text(
                json.dumps({"streams": data["streams"]}, indent=2), encoding="utf-8"
            )
    finally:
        shutil.rmtree(stage)
