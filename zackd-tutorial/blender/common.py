"""Shared "look" for every shot of the honey Short.

Each scene script imports this file, so every shot gets the same
soft lighting, color grade, camera lens and materials. That shared look
is what makes a Zack D.-style video feel like one film instead of
a pile of random clips.
"""
import bpy
import math
import random
import os
import sys

FPS = 24
RES_X, RES_Y = 540, 960          # rendered at half size, upscaled to 1080x1920 later
OUT_ROOT = os.environ.get("RENDER_OUT", "/tmp/honey_renders")


# ---------------------------------------------------------------- scene setup
def new_scene(name, seconds, samples=12):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    prefs = bpy.context.preferences.edit
    prefs.keyframe_new_interpolation_type = 'BEZIER'
    sc = bpy.context.scene
    sc.name = name
    sc.render.fps = FPS
    sc.frame_start = 1
    sc.frame_end = max(1, round(seconds * FPS))
    sc.render.resolution_x = RES_X
    sc.render.resolution_y = RES_Y
    sc.render.resolution_percentage = 100
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = samples
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.04
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 6
    sc.cycles.transmission_bounces = 6
    sc.cycles.glossy_bounces = 3
    sc.cycles.diffuse_bounces = 2
    sc.cycles.caustics_reflective = False
    sc.cycles.caustics_refractive = False
    sc.render.image_settings.file_format = 'PNG'
    sc.render.filepath = os.path.join(OUT_ROOT, name, "f_")
    # filmic-style grade: soft highlights, a bit of punch
    sc.view_settings.view_transform = 'AgX'
    for look in ('AgX - Medium High Contrast', 'Medium High Contrast'):
        try:
            sc.view_settings.look = look
            break
        except TypeError:
            pass
    return sc


def sec(t):
    """seconds -> frame number (frame 1 = 0.0 s)"""
    return 1 + round(t * FPS)


def world(top=(0.55, 0.62, 0.75), bottom=(0.10, 0.08, 0.07), strength=0.6):
    w = bpy.data.worlds.new("World")
    bpy.context.scene.world = w
    try:
        w.use_nodes = True
    except Exception:
        pass
    nt = w.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld')
    bg = nt.nodes.new('ShaderNodeBackground')
    grad = nt.nodes.new('ShaderNodeTexGradient')
    sep = nt.nodes.new('ShaderNodeTexCoord')
    mapn = nt.nodes.new('ShaderNodeMapping')
    mapn.inputs['Rotation'].default_value = (0, -math.pi / 2, 0)
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (*bottom, 1)
    ramp.color_ramp.elements[1].color = (*top, 1)
    nt.links.new(sep.outputs['Generated'], mapn.inputs['Vector'])
    nt.links.new(mapn.outputs['Vector'], grad.inputs['Vector'])
    nt.links.new(grad.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = strength
    nt.links.new(bg.outputs['Background'], out.inputs['Surface'])
    return w


def area_light(loc, target=(0, 0, 0), energy=300, size=2.0, color=(1, 0.92, 0.82), name="Light", glossy=True):
    d = bpy.data.lights.new(name, 'AREA')
    d.energy = energy
    d.size = size
    d.color = color
    o = bpy.data.objects.new(name, d)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.visible_camera = False          # never see the light panel itself
    o.visible_glossy = glossy         # optionally hide its mirror reflection too
    look_at(o, target)
    return o


def look_at(obj, target):
    from mathutils import Vector
    direction = Vector(target) - Vector(obj.location)
    obj.rotation_euler = direction.to_track_quat('-Z', 'Y').to_euler()


def camera(loc, target, lens=50, fstop=2.8, focus=None):
    d = bpy.data.cameras.new("Cam")
    d.lens = lens
    d.sensor_width = 36
    o = bpy.data.objects.new("Cam", d)
    bpy.context.collection.objects.link(o)
    o.location = loc
    bpy.context.scene.camera = o
    # aim with a constraint so animating the target = animating the framing
    tgt = bpy.data.objects.new("CamTarget", None)
    bpy.context.collection.objects.link(tgt)
    tgt.location = target
    c = o.constraints.new('TRACK_TO')
    c.target = tgt
    c.track_axis = 'TRACK_NEGATIVE_Z'
    c.up_axis = 'UP_Y'
    d.dof.use_dof = True
    d.dof.aperture_fstop = fstop
    d.dof.focus_object = focus if focus else tgt
    return o, tgt


def key(obj, path, frame, value=None):
    if value is not None:
        setattr(obj, path, value)
    obj.keyframe_insert(data_path=path, frame=frame)


def key_socket(sock, frame, value):
    sock.default_value = value
    sock.keyframe_insert("default_value", frame=frame)


def handheld(cam, start, end, amount=0.004, seed=1):
    """Tiny camera drift, so shots feel filmed rather than computer-perfect."""
    rnd = random.Random(seed)
    base = cam.location.copy()
    for f in range(start, end + 1, 12):
        cam.location = (base.x + rnd.uniform(-amount, amount),
                        base.y + rnd.uniform(-amount, amount),
                        base.z + rnd.uniform(-amount, amount))
        cam.keyframe_insert("location", frame=f)
    cam.location = base


# ---------------------------------------------------------------- materials
def principled(name, color, rough=0.5, **inputs):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    b = m.node_tree.nodes.get("Principled BSDF")
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    for k, v in inputs.items():
        b.inputs[k].default_value = v
    return m


def bsdf(mat):
    return mat.node_tree.nodes.get("Principled BSDF")


def mat_honey(name="Honey", deep=False):
    """Amber honey. deep=True adds a volume so thick honey glows inside."""
    m = principled(name, (1.0, 0.62, 0.08), rough=0.04,
                   **{'Transmission Weight': 1.0, 'IOR': 1.49,
                      'Coat Weight': 0.3})
    if deep:
        nt = m.node_tree
        vol = nt.nodes.new('ShaderNodeVolumeAbsorption')
        vol.inputs['Color'].default_value = (1.0, 0.55, 0.05, 1)
        vol.inputs['Density'].default_value = 1.0
        nt.links.new(vol.outputs['Volume'], nt.nodes['Material Output'].inputs['Volume'])
    return m


def mat_honey_surface(name="HoneySurface"):
    """Cheap opaque honey for big macro surfaces: glossy, warm, slightly glowing."""
    m = principled(name, (0.85, 0.36, 0.02), rough=0.05,
                   **{'Coat Weight': 1.0, 'Coat Roughness': 0.02,
                      'Emission Color': (1.0, 0.45, 0.05, 1),
                      'Emission Strength': 0.35})
    return m


def mat_glass(name="Glass", tint=(0.95, 0.97, 1.0)):
    return principled(name, tint, rough=0.02,
                      **{'Transmission Weight': 1.0, 'IOR': 1.45})


def mat_water(name="Water"):
    return principled(name, (0.55, 0.80, 1.0), rough=0.02,
                      **{'Transmission Weight': 1.0, 'IOR': 1.33,
                         'Emission Color': (0.3, 0.6, 1.0, 1),
                         'Emission Strength': 0.25})


def mat_bacterium(name="Microbe"):
    """Squishy translucent green - our little 'victim' character."""
    m = principled(name, (0.35, 0.85, 0.25), rough=0.35,
                   **{'Subsurface Weight': 0.6,
                      'Subsurface Radius': (0.4, 0.9, 0.3),
                      'Coat Weight': 0.6,
                      'Emission Color': (0.3, 1.0, 0.2, 1),
                      'Emission Strength': 0.15})
    # bumpy, organic skin
    nt = m.node_tree
    noise = nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 12
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.3
    nt.links.new(noise.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], bsdf(m).inputs['Normal'])
    return m


def mat_wood(name="Wood"):
    m = principled(name, (0.35, 0.2, 0.1), rough=0.45)
    nt = m.node_tree
    wave = nt.nodes.new('ShaderNodeTexWave')
    tc = nt.nodes.new('ShaderNodeTexCoord')
    nt.links.new(tc.outputs['Object'], wave.inputs['Vector'])
    wave.inputs['Scale'].default_value = 0.6
    wave.inputs['Distortion'].default_value = 6
    wave.inputs['Detail'].default_value = 4
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].color = (0.18, 0.09, 0.04, 1)
    ramp.color_ramp.elements[1].color = (0.42, 0.25, 0.12, 1)
    nt.links.new(wave.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bsdf(m).inputs['Base Color'])
    return m


def mat_bread(name="Bread"):
    m = principled(name, (0.85, 0.65, 0.38), rough=0.8)
    nt = m.node_tree
    noise = nt.nodes.new('ShaderNodeTexNoise')
    noise.inputs['Scale'].default_value = 25
    noise.inputs['Detail'].default_value = 10
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position = 0.42
    ramp.color_ramp.elements[0].color = (0.45, 0.30, 0.15, 1)
    ramp.color_ramp.elements[1].position = 0.55
    ramp.color_ramp.elements[1].color = (0.93, 0.78, 0.52, 1)
    nt.links.new(noise.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bsdf(m).inputs['Base Color'])
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.6
    nt.links.new(noise.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], bsdf(m).inputs['Normal'])
    return m


def mat_emit(name, color, strength=5):
    m = bpy.data.materials.new(name)
    try:
        m.use_nodes = True
    except Exception:
        pass
    nt = m.node_tree
    nt.nodes.clear()
    e = nt.nodes.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = (*color, 1)
    e.inputs['Strength'].default_value = strength
    o = nt.nodes.new('ShaderNodeOutputMaterial')
    nt.links.new(e.outputs['Emission'], o.inputs['Surface'])
    return m


# ---------------------------------------------------------------- objects
def assign(obj, mat):
    obj.data.materials.clear()
    obj.data.materials.append(mat)
    return obj


def smooth(obj):
    for p in obj.data.polygons:
        p.use_smooth = True
    return obj


def sphere(loc, r, mat=None, seg=48, name="Sphere"):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, radius=r, location=loc)
    o = bpy.context.object
    o.name = name
    smooth(o)
    if mat:
        assign(o, mat)
    return o


def cylinder(loc, r, depth, mat=None, verts=96, name="Cyl"):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=depth, location=loc)
    o = bpy.context.object
    o.name = name
    if mat:
        assign(o, mat)
    bev = o.modifiers.new("Bevel", 'BEVEL')
    bev.width = min(r, depth) * 0.08
    bev.segments = 4
    bpy.ops.object.shade_auto_smooth() if hasattr(bpy.ops.object, "shade_auto_smooth") else None
    return o


def box(loc, size, mat=None, bevel=0.05, name="Box"):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o = bpy.context.object
    o.name = name
    o.scale = (size[0] / 2, size[1] / 2, size[2] / 2)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel:
        b = o.modifiers.new("Bevel", 'BEVEL')
        b.width = bevel
        b.segments = 5
    smooth(o)
    if mat:
        assign(o, mat)
    return o


def plane(loc, size, mat=None, name="Plane", cuts=0):
    bpy.ops.mesh.primitive_plane_add(size=size, location=loc)
    o = bpy.context.object
    o.name = name
    if cuts:
        bpy.ops.object.mode_set(mode='EDIT')
        bpy.ops.mesh.subdivide(number_cuts=cuts)
        bpy.ops.object.mode_set(mode='OBJECT')
    if mat:
        assign(o, mat)
    return o


def honey_jar(loc=(0, 0, 0), honey_level=0.88, with_lid=True):
    """A glass jar of honey, built from cylinders. Returns dict of parts."""
    x, y, z = loc
    glass = mat_glass()
    parts = {}
    jar = cylinder((x, y, z + 0.5), 0.42, 1.0, glass, name="Jar")
    sol = jar.modifiers.new("Thick", 'SOLIDIFY')
    sol.thickness = 0.03
    jar.visible_shadow = False        # glass would otherwise throw a black shadow on the honey
    parts['jar'] = jar
    h = 1.0 * honey_level
    honey = cylinder((x, y, z + h / 2 + 0.02), 0.385, h, mat_honey(deep=True), name="HoneyFill")
    honey.visible_shadow = False
    parts['honey'] = honey
    label = cylinder((x, y, z + 0.2), 0.435, 0.18,
                     principled("Label", (0.95, 0.88, 0.70), rough=0.7), name="Label")
    parts['label'] = label
    if with_lid:
        lid = cylinder((x, y, z + 1.06), 0.45, 0.13,
                       principled("Lid", (0.85, 0.62, 0.20), rough=0.25, Metallic=1.0), name="Lid")
        parts['lid'] = lid
    return parts


def microbe(loc=(0, 0, 0), size=1.0, name="Microbe", seed=0, mat=None):
    """Rod-shaped bacterium with wiggly little hairs (flagella)."""
    rnd = random.Random(seed)
    body = sphere(loc, 0.5 * size, mat or mat_bacterium(name + "Mat"), seg=48, name=name)
    body.scale = (1.0, 1.0, 2.0)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    disp_tex = bpy.data.textures.new(name + "Wrinkle", 'CLOUDS')
    disp_tex.noise_scale = 0.18
    disp = body.modifiers.new("Wrinkles", 'DISPLACE')
    disp.texture = disp_tex
    disp.strength = 0.02
    sub = body.modifiers.new("Smooth", 'SUBSURF')
    sub.levels = 1
    sub.render_levels = 2
    hair_mat = principled(name + "Hair", (0.45, 0.9, 0.35), rough=0.4)
    hairs = []
    for i in range(7):
        cu = bpy.data.curves.new(name + f"Flag{i}", 'CURVE')
        cu.dimensions = '3D'
        cu.bevel_depth = 0.012 * size
        cu.bevel_resolution = 2
        sp = cu.splines.new('BEZIER')
        n = 5
        sp.bezier_points.add(n - 1)
        ang = rnd.uniform(0, 2 * math.pi)
        zz = rnd.uniform(-0.8, 0.8) * size
        for j, bp in enumerate(sp.bezier_points):
            rr = (0.48 + j * 0.13) * size
            wob = math.sin(j * 1.7 + i) * 0.08 * size
            bp.co = (math.cos(ang) * rr + wob, math.sin(ang) * rr - wob, zz - j * 0.12 * size)
            bp.handle_left_type = bp.handle_right_type = 'AUTO'
        ob = bpy.data.objects.new(name + f"Flag{i}", cu)
        bpy.context.collection.objects.link(ob)
        ob.data.materials.append(hair_mat)
        ob.parent = body
        ob.location = (0, 0, 0)
        hairs.append(ob)
    body.location = loc
    return body, disp, hairs


def bokeh_lights(count, center, spread, color=(1.0, 0.7, 0.3), strength=3, seed=3, r=0.05):
    """Out-of-focus glowing dots far behind the subject = dreamy macro background."""
    rnd = random.Random(seed)
    m = mat_emit("Bokeh", color, strength)
    out = []
    for i in range(count):
        p = (center[0] + rnd.uniform(-spread[0], spread[0]),
             center[1] + rnd.uniform(-spread[1], spread[1]),
             center[2] + rnd.uniform(-spread[2], spread[2]))
        out.append(sphere(p, r * rnd.uniform(0.6, 1.4), m, seg=12, name=f"Bokeh{i}"))
    return out


def render():
    args = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    sc = bpy.context.scene
    if args and args[0] == "still":
        f = int(args[1]) if len(args) > 1 else (sc.frame_start + sc.frame_end) // 2
        sc.frame_set(f)
        sc.render.filepath = os.path.join(OUT_ROOT, "stills", f"{sc.name}_{f:04d}.png")
        bpy.ops.render.render(write_still=True)
    elif args and args[0] == "blend":
        bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT_ROOT, f"{sc.name}.blend"))
    else:
        sc.render.use_overwrite = False     # resume: skip frames that already exist
        bpy.ops.render.render(animation=True)


def honey_floor(size=30, cuts=80, ripple=0.04, name="HoneyFloor"):
    """A huge, slightly rippled honey surface for when the camera is 'microscopic'."""
    o = plane((0, 0, 0), size, mat_honey_surface(), name=name, cuts=cuts)
    tex = bpy.data.textures.new(name + "Ripple", 'CLOUDS')
    tex.noise_scale = 1.5
    d = o.modifiers.new("Ripple", 'DISPLACE')
    d.texture = tex
    d.strength = ripple
    smooth(o)
    return o


def bee(loc=(0, 0, 0), size=1.0, name="Bee"):
    """Cute stylised honeybee: striped body, glassy wings. Returns (body, [wings])."""
    body_mat = principled(name + "Body", (1, 1, 1), rough=0.55, **{'Sheen Weight': 0.8})
    nt = body_mat.node_tree
    tc = nt.nodes.new('ShaderNodeTexCoord')
    wave = nt.nodes.new('ShaderNodeTexWave')
    wave.wave_type = 'BANDS'
    wave.bands_direction = 'X'
    wave.inputs['Scale'].default_value = 2.2
    nt.links.new(tc.outputs['Object'], wave.inputs['Vector'])
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.interpolation = 'CONSTANT'
    ramp.color_ramp.elements[0].color = (0.02, 0.015, 0.01, 1)
    ramp.color_ramp.elements[1].position = 0.5
    ramp.color_ramp.elements[1].color = (1.0, 0.65, 0.05, 1)
    nt.links.new(wave.outputs['Fac'], ramp.inputs['Fac'])
    nt.links.new(ramp.outputs['Color'], bsdf(body_mat).inputs['Base Color'])
    body = sphere(loc, 0.5 * size, body_mat, name=name)
    body.scale = (1.5, 1.0, 1.0)
    head = sphere((0, 0, 0), 0.32, principled(name + "Head", (0.03, 0.02, 0.02), rough=0.4), name=name + "Head")
    head.parent = body
    head.location = (0.62, 0, 0.08)
    for side in (-1, 1):
        eye = sphere((0, 0, 0), 0.11, principled(name + "Eye", (0.01, 0.01, 0.01), rough=0.05), name=name + "Eye")
        eye.parent = body
        eye.location = (0.78, 0.17 * side, 0.18)
    wings = []
    wmat = principled(name + "Wing", (0.9, 0.95, 1.0), rough=0.05,
                      **{'Transmission Weight': 1.0, 'IOR': 1.2, 'Alpha': 0.6})
    for side in (-1, 1):
        w = sphere((0, 0, 0), 0.4, wmat, seg=24, name=name + f"Wing{side}")
        w.scale = (0.45, 1.0, 0.04)
        w.parent = body
        w.location = (0.0, 0.45 * side, 0.45)
        wings.append(w)
    return body, wings


def flap(wings, start, end, step=2, amp=0.6):
    for f in range(start, end + 1, step):
        a = amp if (f // step) % 2 == 0 else -amp
        for i, w in enumerate(wings):
            side = -1 if i == 0 else 1
            w.rotation_euler = (a * side, 0, 0)
            w.keyframe_insert("rotation_euler", frame=f)


def bubbles(count, area, z0, z1, t0, t1, rmin=0.02, rmax=0.07, seed=5, mat=None):
    """Tiny bubbles rising (fizzing) between times t0 and t1."""
    rnd = random.Random(seed)
    m = mat or principled("Bubble", (1, 1, 1), rough=0.0, **{'Transmission Weight': 1.0, 'IOR': 1.1})
    out = []
    for i in range(count):
        x = rnd.uniform(-area[0], area[0])
        y = rnd.uniform(-area[1], area[1])
        b = sphere((x, y, z0), rnd.uniform(rmin, rmax), m, seg=16, name=f"Bub{i}")
        st = rnd.uniform(t0, t1 - 1.0)
        b.scale = (0, 0, 0)
        key(b, "scale", sec(st))
        b.scale = (1, 1, 1)
        key(b, "scale", sec(st + 0.2))
        key(b, "location", sec(st))
        b.location = (x + rnd.uniform(-0.1, 0.1), y, z1 + rnd.uniform(-0.2, 0.2))
        key(b, "location", sec(min(t1, st + rnd.uniform(1.0, 2.0))))
        out.append(b)
    return out
