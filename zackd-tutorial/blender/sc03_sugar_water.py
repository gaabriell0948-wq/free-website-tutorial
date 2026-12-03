"""SHOT 3 (13.4-17.8s, 4.4s)
VO: "Honey is about eighty percent sugar, and less than twenty percent water."
Inside the honey: a slow orbit through a crowd of sugar crystals.
On "less than twenty percent water" a few blue water drops light up.
"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

sc = new_scene("sc03", 4.4)
world(top=(0.55, 0.28, 0.05), bottom=(0.15, 0.06, 0.01), strength=1.2)
bokeh_lights(15, (0, 7, 0), (6, 1.5, 4), color=(1.0, 0.7, 0.3), strength=4, r=0.1)

rnd = random.Random(11)
sugar = principled("Sugar", (1.0, 0.98, 0.94), rough=0.08,
                   **{"Transmission Weight": 0.35, "IOR": 1.55, "Coat Weight": 0.5, "Emission Color": (1, 0.97, 0.9, 1), "Emission Strength": 0.25})
for i in range(44):
    p = (rnd.uniform(-1.6, 1.6), rnd.uniform(-1.2, 2.5), rnd.uniform(-2.6, 2.6))
    c = box(p, (0.32, 0.32, 0.32), sugar, bevel=0.03, name=f"Sugar{i}")
    c.rotation_euler = (rnd.uniform(0, 3), rnd.uniform(0, 3), rnd.uniform(0, 3))
    key(c, "rotation_euler", sec(0))
    c.rotation_euler = (c.rotation_euler.x + 0.4, c.rotation_euler.y + 0.3, c.rotation_euler.z)
    key(c, "rotation_euler", sec(4.4))

water = mat_water("WaterGlow")
glow = bsdf(water).inputs['Emission Strength']
key_socket(glow, sec(0), 0.0)
key_socket(glow, sec(2.2), 0.0)
key_socket(glow, sec(2.8), 1.2)   # light up on "less than twenty percent water"
drops = [(-0.7, 0.2, 0.6), (0.8, 0.6, -0.5), (0.2, -0.3, -1.4), (-0.4, 1.4, 1.6), (1.1, 1.8, 1.0)]
for i, p in enumerate(drops):
    d = sphere(p, 0.15, water, name=f"Water{i}")
    d.scale = (1, 1, 1.15)

area_light((-3, -4, 3), (0, 0, 0), energy=700, size=4, name="Key", glossy=False)
area_light((3, 3, -2), (0, 0, 0), energy=400, size=3, color=(1.0, 0.7, 0.3), name="Rim")

cam, tgt = camera((-2.4, -4.2, 0.6), (0, 0.4, 0), lens=35, fstop=0.6)
key(cam, "location", sec(0))
cam.location = (1.6, -4.4, -0.4)
key(cam, "location", sec(4.4))

render()
