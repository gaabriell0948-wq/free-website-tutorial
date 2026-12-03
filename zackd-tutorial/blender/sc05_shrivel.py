"""SHOT 5 (24.2-31.4s, 7.2s)
VO: "This is called osmosis. The microbe shrivels up and dries out,
     before it ever gets the chance to multiply."
Close-up. Water keeps leaving, the microbe wrinkles, shrinks, turns
brown and dull. On "multiply" it tries to bud a baby cell... which
pops and fades before it can split off.
"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

sc = new_scene("sc05", 7.2)
world(top=(0.25, 0.12, 0.04), bottom=(0.05, 0.02, 0.01), strength=1.0)
honey_floor()
bokeh_lights(20, (0, 9, 2.5), (8, 2, 2), color=(1.0, 0.65, 0.25), strength=4, r=0.12)

mmat = mat_bacterium("MicrobeMat")
m, disp, hairs = microbe((0, 0, 0.12), size=0.6, name="Microbe", mat=mmat)
m.rotation_euler = (math.radians(90), 0, math.radians(35))
m.scale = (0.9, 0.9, 0.85)

# shrivel: shrink + flatten + deep wrinkles + colour drains
key(m, "scale", sec(1.6))
m.scale = (0.62, 0.62, 0.45)
key(m, "scale", sec(5.0))
disp.strength = 0.02
disp.keyframe_insert("strength", frame=sec(1.6))
disp.strength = 0.16
disp.keyframe_insert("strength", frame=sec(5.0))
b = bsdf(mmat)
key_socket(b.inputs['Base Color'], sec(1.6), (0.35, 0.85, 0.25, 1))
key_socket(b.inputs['Base Color'], sec(5.0), (0.32, 0.26, 0.12, 1))
key_socket(b.inputs['Emission Strength'], sec(1.6), 0.15)
key_socket(b.inputs['Emission Strength'], sec(5.0), 0.0)
key_socket(b.inputs['Roughness'], sec(1.6), 0.35)
key_socket(b.inputs['Roughness'], sec(5.0), 0.85)

# hairs slow down and droop
for i, h in enumerate(hairs):
    for f in range(1, sec(7.2) + 1, 3):
        life = max(0.0, 1 - (f / sec(5.0)))
        h.rotation_euler = (0.5 * (1 - life), 0, math.sin(f * 0.9 + i) * 0.5 * life)
        h.keyframe_insert("rotation_euler", frame=f)

# last water drops escaping
rnd = random.Random(9)
water = mat_water()
for i in range(20):
    st = rnd.uniform(0.0, 4.0)
    ang = rnd.uniform(0, 2 * math.pi)
    d = sphere((math.cos(ang) * 0.3, math.sin(ang) * 0.3, 0.16), rnd.uniform(0.035, 0.06), water, seg=16, name=f"Drop{i}")
    d.scale = (0, 0, 0)
    key(d, "scale", sec(st))
    d.scale = (1, 1, 1.3)
    key(d, "scale", sec(st + 0.15))
    key(d, "location", sec(st))
    d.location = (math.cos(ang) * 0.8, math.sin(ang) * 0.8, 0.03)
    key(d, "location", sec(st + 0.9))
    key(d, "scale", sec(st + 1.0))
    d.scale = (1.4, 1.4, 0.0)
    key(d, "scale", sec(st + 1.3))

# failed attempt to multiply: a bud swells... then collapses
bud = sphere((0, 0, 0), 0.12, mmat, name="Bud")
bud.parent = m
bud.location = (0, 0, -0.62)
bud.scale = (0, 0, 0)
key(bud, "scale", sec(5.4))
bud.scale = (1, 1, 1)
key(bud, "scale", sec(6.1))
bud.scale = (0, 0, 0)
key(bud, "scale", sec(6.7))

area_light((-3, -3, 5), (0, 0, 0.1), energy=800, size=4, name="Key", glossy=False)
area_light((3, 4, 3), (0, 0, 0.1), energy=600, size=3, color=(1.0, 0.75, 0.4), name="Rim", glossy=False)

cam, tgt = camera((-0.7, -2.4, 0.7), (0, 0, 0.15), lens=50, fstop=0.6, focus=m)
key(cam, "location", sec(0))
cam.location = (-0.45, -1.8, 0.5)       # creep in as it dies
key(cam, "location", sec(7.2))
handheld(cam, 1, sec(7.2), amount=0.01)

render()
