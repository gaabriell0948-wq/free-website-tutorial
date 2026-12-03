"""SHOT 1 (0.0-9.9s)
The narration starts at 0.0s (no silence), so every beat sits 1.1s later
than in the first plan: OFF shifts them all.
VO: "Leave bread on the counter, and in about a week, it's covered in mold.
     But leave honey out... and it can stay good for years. Even centuries."
Camera starts on the bread, mold blooms, pans to the honey jar,
then pulls wide while the light time-lapses (days flying by).
"""
import os, sys, random, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

OFF = 1.1
sc = new_scene("sc01", 9.9)
world(top=(0.75, 0.78, 0.85), bottom=(0.25, 0.2, 0.17), strength=0.5)

# kitchen counter + soft back wall
plane((0, 0, 0), 12, mat_wood(), name="Counter")
wall = plane((0, 3.0, 2), 12, principled("Wall", (0.82, 0.78, 0.72), rough=0.9), name="Wall")
wall.rotation_euler = (math.pi / 2, 0, 0)

# bread slice
bread = box((-0.62, 0, 0.12), (1.0, 0.95, 0.22), mat_bread(), bevel=0.08, name="Bread")
crust = box((-0.62, 0, 0.115), (1.06, 1.01, 0.2), principled("Crust", (0.30, 0.14, 0.05), rough=0.6),
            bevel=0.09, name="Crust")

# mold: fuzzy spots that grow out of the bread
rnd = random.Random(7)
mold_mats = [principled(f"Mold{i}", c, rough=0.9, **{'Sheen Weight': 1.0})
             for i, c in enumerate([(0.35, 0.55, 0.3), (0.55, 0.65, 0.5), (0.85, 0.88, 0.8), (0.2, 0.35, 0.25)])]
for i in range(160):
    x = -0.62 + rnd.uniform(-0.46, 0.46)
    y = rnd.uniform(-0.43, 0.43)
    r = rnd.uniform(0.02, 0.07)
    s = sphere((x, y, 0.225), r, rnd.choice(mold_mats), seg=12, name=f"Mold{i}")
    s.scale = (1, rnd.uniform(0.7, 1.3), 0.3)
    final = s.scale.copy()
    if i < 80:   # first wave: grows during "covered in mold"
        t0 = rnd.uniform(0.6, 1.9)
    else:        # second wave: bread is totally gone by the time-lapse
        t0 = rnd.uniform(6.6, 8.2)
    s.scale = (0, 0, 0)
    key(s, "scale", sec(t0 + OFF))
    s.scale = final
    key(s, "scale", sec(t0 + 0.6 + OFF))

# the honey jar: completely unbothered
jar = honey_jar((0.62, 0, 0))

# lights: warm window key + cool fill
key_l = area_light((3, -2.5, 4), (0, 0, 0.4), energy=900, size=3, name="Key")
area_light((-3, -3, 2), (0, 0, 0.4), energy=150, size=4, color=(0.8, 0.88, 1.0), name="Fill")
area_light((0, 1.4, 2.4), (0, 0, 0.6), energy=200, size=1.5, name="Rim")

# camera move
cam, tgt = camera((-0.62, -2.9, 1.1), (-0.62, 0, 0.18), lens=40, fstop=2.0)
key(cam, "location", sec(0.0))
key(tgt, "location", sec(0.0))
cam.location = (-0.8, -1.9, 0.75)
key(cam, "location", sec(2.6 + OFF))
tgt.location = (-0.62, 0, 0.18)
key(tgt, "location", sec(2.6 + OFF))
# whip-pan to honey on "But leave honey out"
cam.location = (0.5, -2.0, 1.0)
tgt.location = (0.62, 0, 0.55)
key(cam, "location", sec(3.3 + OFF))
key(tgt, "location", sec(3.3 + OFF))
cam.location = (0.6, -1.75, 0.95)
key(cam, "location", sec(6.2 + OFF))
key(tgt, "location", sec(6.2 + OFF))
# pull wide: honey perfect, bread destroyed
cam.location = (0.0, -5.0, 1.25)
tgt.location = (0.0, 0, 0.5)
key(cam, "location", sec(8.8 + OFF))
key(tgt, "location", sec(8.8 + OFF))

# time-lapse: the window light swings and pulses like days passing
for i, t in enumerate([6.4, 6.9, 7.4, 7.9, 8.4, 8.8]):
    ang = (i % 2) * 2 - 1
    key_l.location = (3 * ang, -2.5, 4)
    look_at(key_l, (0, 0, 0.4))
    key(key_l, "location", sec(t + OFF))
    key(key_l, "rotation_euler", sec(t + OFF))
    key_l.data.energy = 900 if i % 2 == 0 else 120
    key_l.data.keyframe_insert("energy", frame=sec(t + OFF))

render()
