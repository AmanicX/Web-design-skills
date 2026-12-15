"""Optional authoring tool, not needed to play the included original clip."""
import json
import math
from pathlib import Path
import subprocess
import sys

from PIL import Image, ImageDraw

model = json.loads((Path(__file__).parent / "site/boat.json").read_text())
if len(sys.argv) != 2 or Path(sys.argv[1]).suffix != ".webm":
    sys.exit("supply a new .webm output path")
frames = bytearray()
for n in range(48):
    angle = n * math.pi / 47
    c, s = math.cos(angle), math.sin(angle)
    points = []
    for x, y, z in model["points"]:
        depth = -s*x + c*z
        points.append((160 + 135*(x*c+z*s), 126 - 125*(.92*y-.39*depth), .39*y+.92*depth))
    image = Image.new("RGB", (320, 240), "#ce592f")
    draw = ImageDraw.Draw(image)
    for a, b, d, light in sorted(model["faces"], key=lambda f: sum(points[i][2] for i in f[:3])):
        draw.polygon([points[i][:2] for i in (a, b, d)], fill=tuple(round(light*k) for k in (255, 246, 210)))
    frames.extend(image.tobytes())
subprocess.run(["ffmpeg", "-nostdin", "-n", "-loglevel", "error", "-f", "rawvideo",
                "-s", "320x240", "-pix_fmt", "rgb24", "-framerate", "24", "-i", "pipe:0",
                "-c:v", "libvpx-vp9", "-pix_fmt", "yuv420p", "-g", "6", "-crf", "28",
                "-b:v", "0", str(Path(sys.argv[1]).resolve())], check=True, input=frames)
