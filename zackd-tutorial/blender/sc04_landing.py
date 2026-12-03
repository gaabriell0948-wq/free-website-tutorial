"""SHOT 4 (17.8-24.2s, 6.4s)
VO: "So when a microbe lands on it, all that sugar starts pulling
     the water out of its body."
The microbe touches down (1.25s), sinks in a little, then blue water
droplets get sucked out of it and down into the honey (from 3.3s).
"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

sc = new_scene("sc04", 6.4)
world(top=(0.25, 0.12, 0.04), bottom=(0.05, 0.02, 0.01), strength=1.0)
honey_floor()
bokeh_lights(20, (0, 9, 2.5), (8, 2, 2), color=(1.0, 0.65, 0.25), strength=4, r=0.12)

m, disp, hairs = microbe((0, 0, 1.4), size=0.6, name="Microbe")
m.rotation_euler = (math.radians(85), 0, math.radians(30))
key(m, "location", sec(0))
m.location = (0, 0, 0.22)                 # touch down
key(m, "location", sec(1.25))
m.location = (0, 0, 0.12)                 # sinks in, stuck
key(m, "location", sec(2.0))
key(m, "rotation_euler", sec(0))
m.rotation_euler = (math.radians(90), 0, math.radians(35))
key(m, "rotation_euler", sec(1.25))

# landing splash ring
ring = sphere((0, 0, 0.02), 0.3, mat_honey_surface("Splash"), name="Splash")
ring.scale = (0, 0, 0)
key(ring, "scale", sec(1.2))
ring.scale = (2.2, 2.2, 0.08)
key(ring, "scale", sec(1.6))
ring.scale = (0, 0, 0)
key(ring, "scale", sec(2.3))

# the panic: hairs thrash after landing
for i, h in enumerate(hairs):
    for f in range(1, sec(6.4) + 1, 3):
        amp = 0.2 if f < sec(1.25) else 0.6
        h.rotation_euler = (0, 0, math.sin(f * 0.9 + i) * amp)
        h.keyframe_insert("rotation_euler", frame=f)

# water being pulled out
rnd = random.Random(4)
water = mat_water()
for i in range(34):
    st = rnd.uniform(3.2, 5.8)
    ang = rnd.uniform(0, 2 * math.pi)
    # start just OUTSIDE the skin so we see each drop squeeze out
    start = (math.cos(ang) * 0.36, math.sin(ang) * 0.36, 0.15 + rnd.uniform(0.0, 0.25))
    d = sphere(start, rnd.uniform(0.045, 0.075), water, seg=16, name=f"Drop{i}")
    d.scale = (0, 0, 0)
    key(d, "scale", sec(st))
    d.scale = (1, 1, 1.3)
    key(d, "scale", sec(st + 0.15))
    key(d, "location", sec(st))
    d.location = (math.cos(ang) * rnd.uniform(0.7, 1.1), math.sin(ang) * rnd.uniform(0.7, 1.1), 0.04)
    key(d, "location", sec(st + 0.9))     # slide down onto the honey...
    key(d, "scale", sec(st + 1.0))
    d.scale = (1.4, 1.4, 0.0)              # ...and soak in
    key(d, "scale", sec(st + 1.3))

# microbe starts losing water: slight shrink
m.scale = (1, 1, 1)
key(m, "scale", sec(3.2))
m.scale = (0.9, 0.9, 0.85)
key(m, "scale", sec(6.4))

area_light((-3, -3, 5), (0, 0, 0.3), energy=800, size=4, name="Key", glossy=False)
area_light((3, 4, 3), (0, 0, 0.3), energy=600, size=3, color=(1.0, 0.75, 0.4), name="Rim", glossy=False)

cam, tgt = camera((-1.0, -3.2, 1.6), (0, 0, 0.9), lens=40, fstop=0.6, focus=m)
key(cam, "location", sec(0))
key(tgt, "location", sec(0))
tgt.location = (0, 0, 0.2)
cam.location = (-0.8, -2.6, 0.75)
key(cam, "location", sec(1.6))
key(tgt, "location", sec(1.6))
cam.location = (-0.55, -2.0, 0.6)
key(cam, "location", sec(6.4))

render()
