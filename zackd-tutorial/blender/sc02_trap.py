"""SHOT 2 (8.8-13.4s, 4.6s)
VO: "That's because, to a bacterium, honey is a trap."
We shrink down: camera sweeps low over a glossy honey 'landscape'
and finds our little green microbe drifting above it.
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

sc = new_scene("sc02", 4.6)
world(top=(0.25, 0.12, 0.04), bottom=(0.05, 0.02, 0.01), strength=1.0)
honey_floor()
bokeh_lights(20, (0, 9, 2.5), (8, 2, 2), color=(1.0, 0.65, 0.25), strength=4, r=0.12)

m, disp, hairs = microbe((0, 0, 1.6), size=0.6, name="Microbe")
m.rotation_euler = (math.radians(70), 0, math.radians(20))
key(m, "location", sec(0))
key(m, "rotation_euler", sec(0))
m.location = (0.1, 0.0, 1.05)
m.rotation_euler = (math.radians(80), math.radians(10), math.radians(50))
key(m, "location", sec(4.6))
key(m, "rotation_euler", sec(4.6))
# hairs wiggle
for i, h in enumerate(hairs):
    for f in range(1, sec(4.6) + 1, 6):
        h.rotation_euler = (0, 0, math.sin(f * 0.5 + i) * 0.25)
        h.keyframe_insert("rotation_euler", frame=f)

area_light((-3, -3, 5), (0, 0, 1), energy=800, size=4, name="Key", glossy=False)
area_light((3, 4, 3), (0, 0, 1), energy=600, size=3, color=(1.0, 0.75, 0.4), name="Rim", glossy=False)

# swoop: from high above, down to microbe's eye level
cam, tgt = camera((0, -1.5, 7), (0, 1.5, 0), lens=30, fstop=0.6, focus=m)
key(cam, "location", sec(0))
key(tgt, "location", sec(0))
cam.location = (-0.6, -2.8, 1.5)
tgt.location = (0, 0, 1.2)
key(cam, "location", sec(2.2))
key(tgt, "location", sec(2.2))
# slow ominous push-in on "honey is a trap"
cam.location = (-0.35, -1.9, 1.3)
tgt.location = (0.1, 0, 1.05)
key(cam, "location", sec(4.6))
key(tgt, "location", sec(4.6))

render()
