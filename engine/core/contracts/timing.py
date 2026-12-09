"""Integer boundaries and half-open time intervals."""

from fractions import Fraction


def milliseconds_to_frames(milliseconds: int, fps: int) -> int:
    if type(milliseconds) is not int or type(fps) is not int or milliseconds < 0 or fps <= 0:
        raise ValueError("Invalid time or FPS")
    return (milliseconds * fps + 999) // 1000


def frames_to_milliseconds(frames: int, fps: int) -> Fraction:
    if type(frames) is not int or type(fps) is not int or frames < 0 or fps <= 0:
        raise ValueError("Invalid frame count or FPS")
    return Fraction(frames * 1000, fps)


def frame_count(duration_ms: int, fps: int) -> int:
    return milliseconds_to_frames(duration_ms, fps)


def validate_interval(start_ms: int, end_ms: int, limit_ms: int) -> bool:
    return 0 <= start_ms < end_ms <= limit_ms


def interval_frames(start_ms: int, end_ms: int, fps: int) -> int:
    if not validate_interval(start_ms, end_ms, end_ms):
        raise ValueError("Invalid interval")
    return milliseconds_to_frames(end_ms, fps) - milliseconds_to_frames(start_ms, fps)


def overlaps(a_start: int, a_end: int, b_start: int, b_end: int) -> bool:
    return max(a_start, b_start) < min(a_end, b_end)
