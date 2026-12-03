"""SHOT 8 (47.4-50.6s, 3.2s)
VO: "So... keep the lid on."
Fresh golden jar. The lid drops in and twists shut right on 'lid on'.
Ends on a clean hero frame (loops nicely back to the start).
"""
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

sc = new_scene("sc08", 3.2)
world(top=(0.75, 0.78, 0.85), bottom=(0.25, 0.2, 0.17), strength=0.5)
plane((0, 0, 0), 12, mat_wood(), name="Counter")
wall = plane((0, 3.0, 2), 12, principled("Wall", (0.82, 0.78, 0.72), rough=0.9), name="Wall")
wall.rotation_euler = (math.pi / 2, 0, 0)

parts = honey_jar((0, 0, 0))
lid = parts['lid']
lid.location = (0, 0, 2.4)
lid.rotation_euler = (0, 0, 0)
key(lid, "location", sec(0.6))
key(lid, "rotation_euler", sec(0.6))
lid.location = (0, 0, 1.12)
key(lid, "location", sec(1.15))
lid.rotation_euler = (0, 0, math.radians(-30))
key(lid, "rotation_euler", sec(1.15))
lid.location = (0, 0, 1.06)               # twist + seat
lid.rotation_euler = (0, 0, math.radians(-200))
key(lid, "location", sec(1.75))
key(lid, "rotation_euler", sec(1.75))

area_light((3, -2.5, 4), (0, 0, 0.5), energy=900, size=3, name="Key")
area_light((-3, -3, 2), (0, 0, 0.5), energy=150, size=4, color=(0.8, 0.88, 1.0), name="Fill")
area_light((0, 1.4, 2.4), (0, 0, 0.6), energy=220, size=1.5, name="Rim")

cam, tgt = camera((0, -3.0, 1.3), (0, 0, 0.75), lens=40, fstop=2.2)
key(cam, "location", sec(0))
cam.location = (0, -2.6, 1.15)
key(cam, "location", sec(3.2))

render()
