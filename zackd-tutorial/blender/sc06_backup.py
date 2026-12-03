"""SHOT 6 (31.4-39.8s, 8.4s)
VO: "And honey has backup. It's acidic, and an enzyme the bees add
     slowly makes tiny amounts of hydrogen peroxide."
Wider macro: a few more microbes on the honey. 'Acidic' = a hot orange
pulse rolls through the honey. A bee flies through on 'the bees add'.
'Hydrogen peroxide' = fizzing bubbles rise around the microbes.
"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

sc = new_scene("sc06", 8.4)
world(top=(0.25, 0.12, 0.04), bottom=(0.05, 0.02, 0.01), strength=1.0)
floor = honey_floor()
bokeh_lights(20, (0, 10, 2.5), (9, 2, 2), color=(1.0, 0.65, 0.25), strength=4, r=0.12)

# acid pulse: honey glows hotter for a beat
hb = bsdf(floor.data.materials[0])
key_socket(hb.inputs['Emission Strength'], sec(2.2), 0.35)
key_socket(hb.inputs['Emission Strength'], sec(2.7), 1.6)
key_socket(hb.inputs['Emission Strength'], sec(3.5), 0.35)
key_socket(hb.inputs['Emission Color'], sec(2.2), (1.0, 0.45, 0.05, 1))
key_socket(hb.inputs['Emission Color'], sec(2.7), (1.0, 0.25, 0.02, 1))
key_socket(hb.inputs['Emission Color'], sec(3.5), (1.0, 0.45, 0.05, 1))

rnd = random.Random(21)
microbes = []
for i, p in enumerate([(-0.9, 0.4), (0.6, -0.2), (1.4, 1.2), (-0.2, 1.6)]):
    m, disp, hairs = microbe((p[0], p[1], 0.12), size=0.45, name=f"M{i}", seed=i)
    m.rotation_euler = (math.radians(90), 0, rnd.uniform(0, 3))
    m.scale = (1, 1, 1)
    key(m, "scale", sec(2.6))
    m.scale = (0.8, 0.8, 0.85)          # flinch on the acid pulse
    key(m, "scale", sec(2.9))
    m.scale = (0.6, 0.6, 0.5)           # peroxide finishes the job
    key(m, "scale", sec(8.0))
    disp.strength = 0.02
    disp.keyframe_insert("strength", frame=sec(5.5))
    disp.strength = 0.14
    disp.keyframe_insert("strength", frame=sec(8.0))
    microbes.append(m)

# the bee flies through (3.4s - 5.6s), wings buzzing
b, wings = bee((-4, 2.5, 1.6), size=0.5)
b.rotation_euler = (0, 0, math.radians(-10))
key(b, "location", sec(3.3))
b.location = (0.0, 2.0, 1.35)
key(b, "location", sec(4.5))
b.location = (4.5, 2.8, 1.9)
key(b, "location", sec(5.8))
flap(wings, sec(3.3), sec(5.8), step=1, amp=0.7)

# hydrogen peroxide fizz
bubbles(70, (2.0, 2.0), 0.02, 1.4, 5.6, 8.4, rmin=0.015, rmax=0.045, seed=8)

area_light((-3, -3, 5), (0, 0.5, 0.3), energy=900, size=4, name="Key", glossy=False)
area_light((3, 5, 3), (0, 0.5, 0.3), energy=600, size=3, color=(1.0, 0.75, 0.4), name="Rim", glossy=False)

cam, tgt = camera((-1.8, -3.8, 1.7), (-0.2, 0.6, 0.3), lens=32, fstop=0.6)
key(cam, "location", sec(0))
key(tgt, "location", sec(0))
cam.location = (0.6, -3.4, 1.3)
tgt.location = (0.3, 0.6, 0.4)
key(cam, "location", sec(8.4))
key(tgt, "location", sec(8.4))

render()
