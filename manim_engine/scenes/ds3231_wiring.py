from pathlib import Path

from manim import (
    AnimationGroup,
    Create,
    DOWN,
    Dot,
    FadeIn,
    GREEN,
    GREY_B,
    Group,
    ImageMobject,
    Line,
    MoveAlongPath,
    RED,
    RoundedRectangle,
    Scene,
    Text,
    VGroup,
    YELLOW,
)


ROOT = Path(__file__).resolve().parents[2]
ASSETS = ROOT / "remotion_engine" / "public" / "pilot"


class DS3231Wiring(Scene):
    """Associe les photos reelles Arduino/RTC a un schema de cablage anime."""

    def construct(self) -> None:
        arduino_path = ASSETS / "arduino.jpg"
        rtc_path = ASSETS / "rtc.jpg"
        if not arduino_path.is_file() or not rtc_path.is_file():
            raise FileNotFoundError(
                "Photos manquantes. Executer d'abord remotion_engine/scripts/download-pilot-assets.mjs."
            )

        self.camera.background_color = "#070e1c"

        arduino = ImageMobject(str(arduino_path)).set_height(2.35)
        rtc = ImageMobject(str(rtc_path)).set_height(2.35)
        arduino_card = RoundedRectangle(
            width=3.75, height=2.85, corner_radius=0.16, stroke_color="#45e4ff"
        ).move_to([-2.15, 2.25, 0])
        rtc_card = RoundedRectangle(
            width=3.75, height=2.85, corner_radius=0.16, stroke_color="#79ffc1"
        ).move_to([2.15, 2.25, 0])
        arduino.move_to(arduino_card.get_center())
        rtc.move_to(rtc_card.get_center())

        arduino_name = Text("ARDUINO UNO", font_size=25, color="#45e4ff", font="DejaVu Sans").next_to(
            arduino_card, DOWN, buff=0.16
        )
        rtc_name = Text("MODULE RTC DS3231", font_size=19, color="#79ffc1", font="DejaVu Sans").next_to(
            rtc_card, DOWN, buff=0.16
        )
        photos = Group(arduino_card, rtc_card, arduino, rtc, arduino_name, rtc_name)
        self.play(FadeIn(photos, shift=0.18 * 0.5 * DOWN), run_time=0.8)

        rows = [
            ("5V", "VCC", RED),
            ("GND", "GND", GREY_B),
            ("A4 / SDA", "SDA", GREEN),
            ("A5 / SCL", "SCL", YELLOW),
        ]
        traces = VGroup()
        moving_dots = VGroup()
        labels = VGroup()
        for index, (source, target, color) in enumerate(rows):
            y = 0.25 - index * 0.78
            left = Text(source, font_size=25, color=color, font="DejaVu Sans").move_to([-3.1, y, 0])
            right = Text(target, font_size=25, color=color, font="DejaVu Sans").move_to([3.1, y, 0])
            path = Line([-1.95, y, 0], [1.95, y, 0], color=color, stroke_width=5)
            path.set_opacity(0.88)
            dot = Dot(radius=0.075, color=color).move_to(path.get_start())
            labels.add(left, right)
            traces.add(path)
            moving_dots.add(dot)

        self.play(FadeIn(labels, shift=0.12 * DOWN), run_time=0.45)
        self.play(
            AnimationGroup(*[Create(path) for path in traces], lag_ratio=0.16),
            run_time=1.6,
        )
        self.play(
            AnimationGroup(
                *[
                    MoveAlongPath(dot, path, rate_func=lambda value: value)
                    for dot, path in zip(moving_dots, traces, strict=True)
                ],
                lag_ratio=0,
            ),
            run_time=1.7,
        )
        self.play(FadeIn(moving_dots), run_time=0.2)
        self.wait(3.25)
