"""Build the DS3231 educational workshop in Blender 4.5 LTS.

Run with Blender, not the project's Python interpreter.
The geometry is an original schematic 3D reconstruction, not manufacturer CAD.
"""

import argparse
import math
import sys
import time
from pathlib import Path

import bpy

FPS = 30
ROOT = Path(__file__).resolve().parents[1]


def material(name, color, metallic=0.0, roughness=0.45, emission=0.0):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*color, 1)
    mat.use_nodes = True
    shader = mat.node_tree.nodes.get("Principled BSDF")
    shader.inputs["Base Color"].default_value = (*color, 1)
    shader.inputs["Metallic"].default_value = metallic
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Emission Color"].default_value = (*color, 1)
    shader.inputs["Emission Strength"].default_value = emission
    return mat


def empty(name, location=(0, 0, 0)):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    obj.location = location
    return obj


def attach(obj, parent, mat):
    if parent is not None:
        obj.parent = parent
    if mat is not None:
        obj.data.materials.append(mat)
    return obj


def cube(name, loc, dim, mat, parent=None, bevel=0.035):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.object
    obj.name = name
    obj.dimensions = dim
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        mod = obj.modifiers.new("Machined edges", "BEVEL")
        mod.width = bevel
        mod.segments = 3
        mod = obj.modifiers.new("Surface normals", "WEIGHTED_NORMAL")
    return attach(obj, parent, mat)


def cylinder(name, loc, radius, depth, mat, parent=None, vertices=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=vertices, radius=radius, depth=depth, location=loc)
    obj = bpy.context.object
    obj.name = name
    return attach(obj, parent, mat)


def text(name, value, loc, size, mat, parent=None):
    data = bpy.data.curves.new(name, "FONT")
    data.body = value
    data.size = size
    data.align_x = "CENTER"
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    return attach(obj, parent, mat)


def cable(name, points, radius, mat, parent=None):
    data = bpy.data.curves.new(name, "CURVE")
    data.dimensions = "3D"
    data.resolution_u = 20
    data.bevel_depth = radius
    data.bevel_resolution = 4
    spline = data.splines.new("BEZIER")
    spline.bezier_points.add(len(points) - 1)
    for point, co in zip(spline.bezier_points, points, strict=True):
        point.co = co
        point.handle_left_type = "AUTO"
        point.handle_right_type = "AUTO"
    obj = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(obj)
    return attach(obj, parent, mat)


def key(obj, prop, value, frame):
    setattr(obj, prop, value)
    obj.keyframe_insert(data_path=prop, frame=frame)


def frame(seconds):
    return min(1350, round(seconds * FPS) + 1)


def movement(obj, poses):
    for seconds, location, rotation in poses:
        key(obj, "location", location, frame(seconds))
        key(obj, "rotation_euler", tuple(math.radians(x) for x in rotation), frame(seconds))


def show(obj, seconds, visible):
    key(obj, "hide_render", not visible, frame(seconds))
    key(obj, "hide_viewport", not visible, frame(seconds))


def light(name, pos, power, size, color):
    bpy.ops.object.light_add(type="AREA", location=pos)
    obj = bpy.context.object
    obj.name = name
    obj.data.energy = power
    obj.data.shape = "DISK"
    obj.data.size = size
    obj.data.color = color
    obj.rotation_euler = (-obj.location).to_track_quat("-Z", "Y").to_euler()


def chip(parent, loc, size, name, mats, leads=8):
    x, y, z = loc
    w, h = size
    cube(name, (x, y, z), (w, h, 0.18), mats["chip"], parent)
    for side in (-1, 1):
        for i in range(leads):
            px = x - w * 0.42 + i * w * 0.84 / (leads - 1)
            cube(
                "IC lead",
                (px, y + side * (h / 2 + 0.07), z - 0.05),
                (0.055, 0.17, 0.06),
                mats["silver"],
                parent,
                0.009,
            )
    text(name + " marking", name, (x, y, z + 0.096), w * 0.13, mats["ink"], parent)


def header(parent, x, y, count, mats, labels=()):
    cube("Female header", (x, y, 0.25), (count * 0.24, 0.27, 0.30), mats["chip"], parent)
    for i in range(count):
        px = x + (i - (count - 1) / 2) * 0.24
        cube("Gold socket", (px, y, 0.405), (0.11, 0.11, 0.018), mats["gold"], parent, 0.005)
        cube("Socket cavity", (px, y, 0.419), (0.062, 0.062, 0.015), mats["chip"], parent, 0)
        if labels:
            mark = text(
                "Pin " + labels[i],
                labels[i],
                (px, y - 0.25 if y > 0 else y + 0.20, 0.082),
                0.105,
                mats["ink"],
                parent,
            )
            if len(labels[i]) > 2:
                mark.rotation_euler.z = math.pi / 2


def board(name, w, h, mat, mats):
    root = empty(name)
    cube(name + " PCB", (0, 0, 0), (w, h, 0.15), mat, root, 0.05)
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = sx * (w / 2 - 0.18), sy * (h / 2 - 0.18)
            cylinder("Mounting pad", (x, y, 0.083), 0.10, 0.02, mats["gold"], root)
            cylinder("Mounting recess", (x, y, 0.096), 0.065, 0.02, mats["dark"], root)
    return root


def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "BLENDER_EEVEE" if bpy.app.version >= (5, 0, 0) else "BLENDER_EEVEE_NEXT"
    scene.render.resolution_x = 1080
    scene.render.resolution_y = 1920
    scene.render.fps = FPS
    scene.frame_start = 1
    scene.frame_end = 1350
    scene.world = bpy.data.worlds.new("Workshop ambient")
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0.12, 0.17, 0.2, 1)
    scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.20

    mats = {
        "mat": material("Green cutting mat", (0.012, 0.085, 0.043), roughness=0.88),
        "grid": material("Printed grid", (0.035, 0.14, 0.09)),
        "uno": material("Teal solder mask", (0.012, 0.17, 0.21), metallic=0.15),
        "rtc": material("Blue solder mask", (0.016, 0.045, 0.27), metallic=0.15),
        "chip": material("Black epoxy", (0.012, 0.016, 0.022)),
        "silver": material("Brushed nickel", (0.55, 0.61, 0.66), 0.82, 0.27),
        "gold": material("Gold plating", (0.68, 0.43, 0.10), 0.7),
        "ink": material("White silk screen", (0.86, 0.91, 0.92)),
        "dark": material("Dark recess", (0.008, 0.012, 0.014)),
        "red": material("Red insulation", (0.75, 0.025, 0.035)),
        "black": material("Black insulation", (0.025, 0.03, 0.035)),
        "green": material("Green insulation", (0.03, 0.58, 0.18)),
        "yellow": material("Yellow insulation", (0.88, 0.57, 0.025)),
        "led": material("Power LED", (0.08, 1.0, 0.2), emission=3),
        "signal": material("Logical signal", (0.1, 0.8, 1.0), emission=2),
    }
    cube("Workshop mat", (0, 0, -0.2), (50, 50, 0.25), mats["mat"], bevel=0.04)
    for i in range(-25, 26):
        cube("Mat grid X", (i, 0, -0.071), (0.008, 50, 0.005), mats["grid"], bevel=0)
        cube("Mat grid Y", (0, i, -0.071), (50, 0.008, 0.005), mats["grid"], bevel=0)

    uno = board("Arduino Uno - illustrative reconstruction", 5.3, 3.9, mats["uno"], mats)
    chip(uno, (0.6, -0.45, 0.23), (2.1, 0.63), "ATmega328P", mats, leads=14)
    chip(uno, (-1.38, 0.54, 0.22), (0.7, 0.48), "USB", mats)
    cube("USB type B shield", (-2.4, 0.8, 0.38), (1.05, 1.02, 0.63), mats["silver"], uno)
    cube("USB opening", (-2.94, 0.8, 0.38), (0.025, 0.74, 0.44), mats["dark"], uno)
    cube("DC jack", (-2.12, -1.2, 0.40), (0.84, 0.7, 0.65), mats["chip"], uno)
    # Pin order follows Arduino A000066 full pinout (board USB end at left).
    header(
        uno, -0.80, 1.55, 10, mats, ("SCL", "SDA", "AREF", "GND", "13", "12", "11", "10", "9", "8")
    )
    header(uno, 1.49, 1.55, 8, mats, ("7", "6", "5", "4", "3", "2", "1", "0"))
    power_names = ("NC", "IOREF", "RST", "3V3", "5V", "GND", "GND", "VIN")
    analog_names = ("A0", "A1", "A2", "A3", "A4", "A5")
    header(uno, -1.12, -1.55, len(power_names), mats, power_names)
    header(uno, 1.45, -1.55, len(analog_names), mats, analog_names)
    # Smaller metal / plastic details and PCB silk-screen.
    for x, y in [(-1.4, -1.0), (-0.98, -1.0)]:
        cylinder("Electrolytic capacitor", (x, y, 0.26), 0.17, 0.36, mats["silver"], uno)
        cylinder("Capacitor top", (x, y, 0.445), 0.145, 0.025, mats["dark"], uno)
    cube("Reset switch base", (-1.95, 1.43, 0.17), (0.27, 0.27, 0.18), mats["silver"], uno)
    cylinder("Reset button", (-1.95, 1.43, 0.29), 0.085, 0.09, mats["red"], uno)
    cube("Quartz resonator", (-0.62, 0.37, 0.13), (0.44, 0.18, 0.10), mats["silver"], uno)
    for i in range(3):
        for j in range(2):
            cube(
                "ICSP pin",
                (2.03 + i * 0.17, -0.05 + j * 0.17, 0.25),
                (0.065, 0.065, 0.35),
                mats["gold"],
                uno,
                0.004,
            )
    text("UNO label", "UNO", (0.1, 0.62, 0.085), 0.43, mats["ink"], uno)
    for i in range(18):
        cube(
            "SMD passive",
            (-1.4 + (i % 6) * 0.34, -0.8 + (i // 6) * 0.33, 0.12),
            (0.18, 0.09, 0.07),
            mats["silver"],
            uno,
            0.012,
        )
    cube("Power LED", (1.98, 0.8, 0.15), (0.14, 0.20, 0.12), mats["led"], uno)

    rtc = board("DS3231 - illustrative reconstruction", 3.6, 2.7, mats["rtc"], mats)
    chip(rtc, (-0.75, -0.20, 0.23), (1.2, 0.62), "DS3231", mats, leads=8)
    # Generic four-pin breakout, not the exact layout of every DS3231 module.
    header(rtc, 0.0, 1.03, 4, mats, ("VCC", "GND", "SDA", "SCL"))
    cylinder("Coin cell holder base", (0.75, -0.20, 0.12), 0.83, 0.09, mats["chip"], rtc)
    bpy.ops.mesh.primitive_torus_add(
        major_radius=0.78, minor_radius=0.045, location=(0.75, -0.20, 0.19)
    )
    holder = bpy.context.object
    holder.name = "Coin cell retaining ring"
    attach(holder, rtc, mats["chip"])
    cylinder("Battery contact", (0.75, -0.20, 0.175), 0.20, 0.025, mats["silver"], rtc)
    battery = cylinder("Coin cell", (0.75, -0.20, 0.27), 0.73, 0.16, mats["silver"], rtc)
    plus = text("Battery polarity", "+", (0, 0, 0.095), 0.42, mats["dark"], battery)
    plus.rotation_euler = (0, 0, 0)
    for i in range(5):
        cube(
            "RTC passive",
            (-1.30 + i * 0.22, 0.49, 0.115),
            (0.12, 0.075, 0.06),
            mats["silver"],
            rtc,
            0.008,
        )
    text("RTC PCB mark", "RTC", (-0.9, -0.92, 0.083), 0.19, mats["ink"], rtc)
    trace = cable(
        "Conceptual backup supply path",
        [(0.72, -0.20, 0.40), (0.16, -0.18, 0.46), (-0.45, -0.20, 0.40)],
        0.025,
        mats["signal"],
        rtc,
    )
    show(trace, 0, False)
    show(trace, 27.5, True)
    show(trace, 29.8, False)
    show(trace, 39.4, True)
    show(trace, 41, False)

    movement(
        uno,
        [
            (0, (0, 0, 0.20), (0, 0, 0)),
            (5, (0, 0, 0.20), (0, 0, 0)),
            (11, (0, 0, 0.20), (0, 0, 0)),
            (14, (0, 24, 0.20), (0, 0, 0)),
            (28, (0, 24, 0.20), (0, 0, 0)),
            (31, (0, 2.25, 0.20), (0, 0, 0)),
            (45, (0, 2.25, 0.20), (0, 0, 0)),
        ],
    )
    movement(
        rtc,
        [
            (0, (0, -24, 0.20), (0, 0, 0)),
            (12, (0, -24, 0.20), (0, 0, 0)),
            (16, (0, 0, 0.20), (0, 0, 360)),
            (28, (0, 0, 0.20), (0, 0, 360)),
            (31, (0, -2.0, 0.20), (0, 0, 360)),
            (45, (0, -2.0, 0.20), (0, 0, 360)),
        ],
    )
    for sec, z in [(0, 0.27), (20, 0.27), (22, 1.05), (25, 1.05), (27.5, 0.27)]:
        key(battery, "location", (0.75, -0.20, z), frame(sec))
    # Keep the physical LED in place; animate emission, not its visibility.
    power_led = mats["led"].node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"]
    for sec, emission in [
        (0, 3),
        (7.1, 3),
        (7.3, 0),
        (9.4, 0),
        (9.5, 3),
        (39, 3),
        (39.4, 0),
        (40.9, 0),
        (41, 3),
    ]:
        key(power_led, "default_value", emission, frame(sec))

    plug = empty("USB power plug")
    cube("USB plug housing", (0, 0, 0), (0.9, 0.75, 0.40), mats["black"], plug)
    cube("USB plug metal", (0.53, 0, 0), (0.48, 0.60, 0.30), mats["silver"], plug)
    cable("USB cable", [(-0.45, 0, 0), (-1.3, 0, 0), (-2.4, -0.3, 0)], 0.10, mats["black"], plug)
    movement(
        plug,
        [
            (0, (-3.85, 0.8, 0.58), (0, 0, 0)),
            (7, (-3.85, 0.8, 0.58), (0, 0, 0)),
            (7.7, (-5.4, 0.8, 0.58), (0, 0, 0)),
            (9, (-5.4, 0.8, 0.58), (0, 0, 0)),
            (9.5, (-3.85, 0.8, 0.58), (0, 0, 0)),
            (14, (-9, 0.8, 0.58), (0, 0, 0)),
            (37, (-9, 3.05, 0.58), (0, 0, 0)),
            (38.5, (-3.85, 3.05, 0.58), (0, 0, 0)),
            (39.4, (-5.4, 3.05, 0.58), (0, 0, 0)),
            (40.5, (-5.4, 3.05, 0.58), (0, 0, 0)),
            (41, (-3.85, 3.05, 0.58), (0, 0, 0)),
        ],
    )
    for i, name in enumerate(("VCC", "GND", "SDA", "SCL")):
        # 5V and GND on POWER, A4 and A5 on ANALOG IN.
        # Coordinates are derived from the same header pitch and centres.
        x1 = (-1.12 + 0.5 * 0.24, -1.12 + 1.5 * 0.24, 1.45 + 1.5 * 0.24, 1.45 + 2.5 * 0.24)[i]
        x2 = (i - 1.5) * 0.24
        points = [
            (x1, 0.70, 0.63),
            (x1, 0.23, 1.12 + i * 0.16),
            (x2, -0.50, 1.12 + i * 0.16),
            (x2, -0.97, 0.63),
        ]
        wire = cable(name + " jumper", points, 0.048, mats[("red", "black", "green", "yellow")[i]])
        for sec, value in [(0, 0.0), (31 + i * 1.1, 0.0), (32 + i * 1.1, 1.0)]:
            key(wire.data, "bevel_factor_end", value, frame(sec))
        show(wire, 0, False)
        show(wire, 31 + i * 1.1, True)

    # Camera follows the action using real 3D perspective, not 2D transforms.
    target = empty("Camera focus", (0, 0, 0.35))
    bpy.ops.object.camera_add()
    camera = bpy.context.object
    camera.name = "Workshop camera"
    scene.camera = camera
    camera.data.lens = 48
    constraint = camera.constraints.new("TRACK_TO")
    constraint.target = target
    constraint.track_axis = "TRACK_NEGATIVE_Z"
    constraint.up_axis = "UP_Y"
    for sec, loc, focus, lens in [
        (0, (8, -11, 16), (0, 0, 0.35), 48),
        (5, (4, -8, 13), (0, 0, 0.35), 48),
        (7, (-5, -8, 12), (-1.0, 0, 0.3), 47),
        (11, (-4, -8, 14), (0, 0, 0.3), 46),
        (16, (5, -7, 12), (0, 0, 0.4), 55),
        (20, (4, -5, 10), (0, 0, 0.5), 55),
        (24, (4, -4, 10), (0, 0, 0.85), 57),
        (29, (0, -4, 18), (0, 0, 0.3), 46),
        (32, (0, -3, 20), (0, 0, 0.2), 46),
        (38, (3, -5, 19), (0, 0, 0.2), 47),
        (42, (1, -2, 20), (0, 0, 0.2), 47),
        (45, (-2, -4, 20), (0, 0, 0.2), 47),
    ]:
        key(camera, "location", loc, frame(sec))
        key(target, "location", focus, frame(sec))
        key(camera.data, "lens", lens * 0.81, frame(sec))
    light("Softbox key", (3, -4, 10), 1300, 6, (1, 0.92, 0.82))
    light("Cool fill", (-6, 2, 7), 650, 5, (0.64, 0.82, 1))
    light("Back rim", (2, 7, 6), 1050, 4, (0.85, 1, 0.9))
    scene.frame_set(1)
    return scene


# Separate outputs prevent mixing PNGs from different quality settings.
PROFILES = {
    "draft": (50, 8, 2),
    "fast": (100, 16, 1),
    "quality": (100, 64, 1),
}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--mode", choices=("build", "preview", "benchmark", "render"), default="build"
    )
    parser.add_argument("--profile", choices=tuple(PROFILES), default="draft")
    parser.add_argument("--output", type=Path, default=ROOT / "build" / "ds3231_3d")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else [])
    percent, samples, step = PROFILES[args.profile]
    output = args.output / args.profile
    output.mkdir(parents=True, exist_ok=True)
    scene = build()
    scene.render.image_settings.file_format = "PNG"
    scene.render.image_settings.color_mode = "RGB"
    scene.render.image_settings.compression = 15
    scene.render.resolution_percentage = percent
    scene.eevee.taa_render_samples = samples
    scene.render.filepath = str(output / "frame_")
    scene.render.use_overwrite = False
    scene.render.use_placeholder = False
    scene.frame_step = step
    print(f"PROFILE {args.profile}: {percent}% / {samples} samples / step {step}", flush=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(output / "workshop.blend"))
    if args.mode in ("preview", "benchmark"):
        frames = (
            [frame(sec) for sec in (2, 8, 17, 24, 36, 41)]
            if args.mode == "preview"
            else [1, 3, 1081, 1231]
        )
        times = []
        for index, number in enumerate(frames):
            scene.frame_set(number)
            scene.render.filepath = str(output / f"{args.mode}_{number:04d}.png")
            start = time.perf_counter()
            bpy.ops.render.render(write_still=True)
            elapsed = time.perf_counter() - start
            print(f"BENCH frame={number} seconds={elapsed:.2f}", flush=True)
            if index > 0:
                times.append(elapsed)
        if args.mode == "benchmark":
            average = sum(times) / len(times)
            count = len(range(scene.frame_start, scene.frame_end + 1, step))
            print(
                f"BENCH average={average:.2f}s frames={count} estimated_render_minutes={average * count / 60:.1f}",
                flush=True,
            )
    elif args.mode == "render":
        bpy.ops.render.render(animation=True)


if __name__ == "__main__":
    main()
