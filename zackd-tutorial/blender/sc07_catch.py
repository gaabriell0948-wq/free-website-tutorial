"""SHOT 7 (39.8-47.4s, 7.6s)
VO: "There's just one catch. If honey soaks up enough water from the air,
     the trap stops working, and it can spoil."
Back in the kitchen. Lid off. Humid air drifts into the open jar,
the honey turns pale and foamy, and fuzzy spots bloom on top.
"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

sc = new_scene("sc07", 7.6)
world(top=(0.62, 0.68, 0.78), bottom=(0.22, 0.2, 0.18), strength=0.45)
plane((0, 0, 0), 12, mat_wood(), name="Counter")
wall = plane((0, 3.0, 2), 12, principled("Wall", (0.78, 0.76, 0.74), rough=0.9), name="Wall")
wall.rotation_euler = (math.pi / 2, 0, 0)

parts = honey_jar((0, 0, 0), with_lid=False)
lid = cylinder((1.25, -0.3, 0.065), 0.45, 0.13,
               principled("Lid", (0.85, 0.62, 0.20), rough=0.25, Metallic=1.0), name="LidOff")

# the honey top surface we will 'spoil'
top = cylinder((0, 0, 0.915), 0.392, 0.02, None, name="HoneyTop")
tm = principled("HoneyTopMat", (0.95, 0.55, 0.08), rough=0.05, **{'Coat Weight': 0.8})
assign(top, tm)
tb = bsdf(tm)
key_socket(tb.inputs['Base Color'], sec(4.6), (0.95, 0.55, 0.08, 1))
key_socket(tb.inputs['Base Color'], sec(6.0), (0.88, 0.78, 0.55, 1))   # pale, watery
key_socket(tb.inputs['Roughness'], sec(4.6), 0.05)
key_socket(tb.inputs['Roughness'], sec(6.0), 0.55)

# humid air: little vapour droplets drifting in and dropping into the jar
rnd = random.Random(13)
vap = principled("Vapour", (0.8, 0.9, 1.0), rough=0.1,
                 **{'Transmission Weight': 0.8, 'Emission Color': (0.6, 0.8, 1.0, 1), 'Emission Strength': 0.6})
for i in range(45):
    st = rnd.uniform(2.0, 4.6)
    start = (rnd.uniform(-2.4, -1.4), rnd.uniform(-0.5, 0.5), rnd.uniform(1.2, 2.0))
    d = sphere(start, rnd.uniform(0.02, 0.045), vap, seg=12, name=f"Vap{i}")
    d.scale = (0, 0, 0)
    key(d, "scale", sec(st - 0.3))
    d.scale = (1, 1, 1)
    key(d, "scale", sec(st))
    key(d, "location", sec(st))
    d.location = (rnd.uniform(-0.25, 0.25), rnd.uniform(-0.25, 0.25), 0.92)
    key(d, "location", sec(st + 1.4))
    key(d, "scale", sec(st + 1.3))
    d.scale = (0, 0, 0)
    key(d, "scale", sec(st + 1.45))

# spoilage: fizzy foam + fuzzy colonies on top
foam = principled("Foam", (0.97, 0.93, 0.82), rough=0.6)
for i in range(30):
    a = rnd.uniform(0, 2 * math.pi); r = rnd.uniform(0, 0.33)
    f = sphere((math.cos(a) * r, math.sin(a) * r, 0.93), rnd.uniform(0.015, 0.04), foam, seg=12, name=f"Foam{i}")
    f.scale = (0, 0, 0)
    t0 = rnd.uniform(5.0, 6.4)
    key(f, "scale", sec(t0))
    f.scale = (1, 1, 0.7)
    key(f, "scale", sec(t0 + 0.3))
moldm = principled("Mold", (0.4, 0.55, 0.35), rough=0.9, **{'Sheen Weight': 1.0})
for i in range(14):
    a = rnd.uniform(0, 2 * math.pi); r = rnd.uniform(0, 0.3)
    f = sphere((math.cos(a) * r, math.sin(a) * r, 0.935), rnd.uniform(0.03, 0.07), moldm, seg=12, name=f"Mold{i}")
    f.scale = (0, 0, 0)
    t0 = rnd.uniform(6.2, 7.0)
    key(f, "scale", sec(t0))
    f.scale = (1, 1, 0.35)
    key(f, "scale", sec(t0 + 0.4))

key_l = area_light((3, -2.5, 4), (0, 0, 0.6), energy=800, size=3, name="Key")
area_light((-3, -3, 2), (0, 0, 0.6), energy=160, size=4, color=(0.75, 0.85, 1.0), name="Fill")
# mood drops when it spoils
key_l.data.energy = 800
key_l.data.keyframe_insert("energy", frame=sec(4.6))
key_l.data.energy = 380
key_l.data.keyframe_insert("energy", frame=sec(6.4))

cam, tgt = camera((-1.6, -2.6, 2.4), (-0.3, 0, 0.9), lens=35, fstop=2.4)
key(cam, "location", sec(0))
key(tgt, "location", sec(0))
cam.location = (-0.45, -1.3, 1.9)
tgt.location = (0, 0, 0.9)
key(cam, "location", sec(4.8))
key(tgt, "location", sec(4.8))
cam.location = (-0.25, -0.75, 1.75)       # look down into the ruined honey
key(cam, "location", sec(7.6))

render()
