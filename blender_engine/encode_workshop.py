"""Encode ordered Blender PNGs with explicit timestamps and verify the MP4."""

import argparse
import json
import subprocess
from pathlib import Path


def encode(directory: Path, profile: str) -> None:
    step = 2 if profile == "draft" else 1
    source_fps = 30 // step
    paths = [directory / f"frame_{i:04d}.png" for i in range(1, 1351, step)]
    for path in paths:
        if not path.is_file() or path.stat().st_size == 0:
            raise RuntimeError(f"Missing or empty image: {path}")
    output = directory / "workshop.mp4"
    temporary = directory / "workshop.encoding.mp4"
    command = [
        "ffmpeg",
        "-hide_banner",
        "-nostdin",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        str(source_fps),
        "-c:v",
        "png",
        "-i",
        "pipe:0",
        "-an",
        "-vf",
        "fps=30",
        "-c:v",
        "libx264",
        "-preset",
        "fast",
        "-crf",
        "18",
        "-pix_fmt",
        "yuv420p",
        "-frames:v",
        "1350",
        "-movflags",
        "+faststart",
        str(temporary),
    ]
    print(f"Encoding {len(paths)} PNGs at {source_fps} fps.", flush=True)
    try:
        with subprocess.Popen(command, stdin=subprocess.PIPE) as process:
            assert process.stdin is not None
            try:
                for path in paths:
                    process.stdin.write(path.read_bytes())
                process.stdin.close()
            except BaseException:
                process.kill()
                raise
            if process.wait():
                raise RuntimeError("FFmpeg encoding failed")
        probe = subprocess.check_output(
            [
                "ffprobe",
                "-v",
                "error",
                "-select_streams",
                "v:0",
                "-show_entries",
                "stream=nb_frames,duration,r_frame_rate,width,height",
                "-of",
                "json",
                str(temporary),
            ],
            text=True,
        )
        stream = json.loads(probe)["streams"][0]
        expected = (540, 960) if profile == "draft" else (1080, 1920)
        if (
            int(stream["nb_frames"]) != 1350
            or stream["r_frame_rate"] != "30/1"
            or abs(float(stream["duration"]) - 45) > 0.001
            or (stream["width"], stream["height"]) != expected
        ):
            raise RuntimeError(f"Unexpected video metadata: {stream}")
        temporary.replace(output)
        print(f"Validated: {output} | {stream}", flush=True)
    finally:
        temporary.unlink(missing_ok=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--profile", choices=("draft", "fast", "quality"), required=True)
    parser.add_argument("--directory", type=Path, required=True)
    args = parser.parse_args()
    encode(args.directory, args.profile)
