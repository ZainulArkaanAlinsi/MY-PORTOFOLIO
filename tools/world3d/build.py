"""Build and render the Living World island.

    blender -b -P build.py -- --state day --w 1280 --samples 48 --out out/day.png [--json layout.json]
"""
import json
import math
import random
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Euler, Vector

sys.path.insert(0, str(Path(__file__).parent))
import lib  # noqa: E402
from lib import (box, cyl, dashes, emit_mat, facade, frond_material, mat, new_obj, noisy, prism, pyramid, ribbon,
                 set_driver, sphere, tiles)  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
opt = {"phase": 0, "state": "day", "w": 1280, "samples": 48, "out": "out/test.png", "json": "", "seed": 7}
for i in range(0, len(argv), 2):
    k = argv[i].lstrip("-")
    opt[k] = type(opt.get(k, ""))(argv[i + 1]) if k in opt else argv[i + 1]
STATE = opt["state"]
PHI = 2 * math.pi * int(opt["phase"]) / 4

# ------------------------------------------------------------------ states
# sun elevation/rotation in degrees, sky density, window/lamp/wet levels, overcast 0..1
STATES = {
    "morning": dict(elev=13, rot=100, dust=1.4, air=1.2, windows=0.04, lamps=0.0, wet=0.0, over=0.0, expo=0.2, sun=1.0),
    "day":     dict(elev=54, rot=205, dust=0.15, air=1.0, windows=0.0, lamps=0.0, wet=0.0, over=0.0, expo=0.0, sun=1.0),
    "golden":  dict(elev=6.5, rot=238, dust=2.4, air=1.4, windows=0.12, lamps=0.0, wet=0.0, over=0.0, expo=0.2, sun=1.0),
    "blue":    dict(elev=-3.5, rot=245, dust=1.0, air=1.0, windows=0.62, lamps=1.0, wet=0.0, over=0.0, expo=0.6, sun=1.0),
    "night":   dict(elev=-20, rot=245, dust=0.6, air=0.8, windows=0.5, lamps=1.0, wet=0.0, over=0.0, expo=1.5, sun=1.0, moon=1),
    "cloudy":  dict(elev=44, rot=205, dust=0.4, air=1.0, windows=0.08, lamps=0.0, wet=0.05, over=0.85, expo=0.3, sun=1.0),
    "rain":    dict(elev=34, rot=205, dust=1.0, air=1.0, windows=0.3, lamps=0.35, wet=1.0, over=1.0, expo=0.5, sun=1.0),
    "after":   dict(elev=24, rot=225, dust=1.2, air=1.1, windows=0.04, lamps=0.0, wet=0.9, over=0.35, expo=0.1, sun=1.0),
}
S = STATES[STATE]

# ------------------------------------------------------------------ scene reset
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
rnd = random.Random(opt["seed"])
Z = 2.5  # plateau height above sea

# ------------------------------------------------------------------ island shape
A, B = 58.0, 40.0


def rad(th):
    return 1 + 0.09 * math.sin(2 * th + 0.6) + 0.06 * math.sin(3 * th + 1.9) + 0.035 * math.sin(5 * th + 0.3)


def beach(th):
    """0 = vertical stone wall, 1 = sand ramp. Beach faces the camera side (south-east) and wraps round."""
    d = math.atan2(math.sin(th + 0.55), math.cos(th + 0.55))  # centre at -31 degrees
    return max(0.0, min(1.0, 1.25 - abs(d) / 0.95))


def pt(th, k):
    r = rad(th) * k
    return (A * r * math.cos(th), B * r * math.sin(th))


# (radius factor, height) rings from the plateau edge down to the sea floor
RING_WALL = [(0.80, Z), (0.813, 1.8), (0.830, 1.0), (0.846, 0.35), (0.860, 0.0), (0.885, -3.0)]
RING_BEACH = [(0.80, Z), (0.850, 1.6), (0.910, 0.9), (0.960, 0.35), (0.990, 0.0), (1.040, -3.0)]
SEA_K = 4  # ring that touches the water line


def r_sea(b):
    return RING_WALL[SEA_K][0] + (RING_BEACH[SEA_K][0] - RING_WALL[SEA_K][0]) * b


def build_island():
    N = 180
    me = bpy.data.meshes.new("island")
    bm = bmesh.new()
    rings = []
    spec = [  # (radius factor base, beach extra, z at wall, z at beach)
        (0.00, 0.00, Z, Z),
    ]
    layers = []
    for i in range(N):
        th = 2 * math.pi * i / N
        b = beach(th)
        b = b * b * (3 - 2 * b)
        ring = []
        for k, ((r0, z0), (r1, z1)) in enumerate(zip(RING_WALL, RING_BEACH)):
            r = r0 + (r1 - r0) * b
            z = z0 + (z1 - z0) * b
            if k > 0 and z > -2.9:
                # irregular cliff / dune edge: jitter radius and height per vertex
                r += 0.014 * math.sin(th * 9 + k * 1.7) + 0.009 * math.sin(th * 17 + k * 0.6) + rnd.uniform(-0.006, 0.006)
                z += rnd.uniform(-0.22, 0.22) * (1 - 0.6 * b) * (1 if z > 0.05 else 0)
            ring.append((r, z, b))
        layers.append((th, b, ring))
    bw = bm.verts.layers.float.new("beach")
    kid = bm.verts.layers.float.new("ring")
    center = bm.verts.new((0, 0, Z))
    vr = []
    for th, b, ring in layers:
        row = []
        for k, (rk, z, bb) in enumerate(ring):
            x, y = pt(th, rk)
            row.append(bm.verts.new((x, y, z)))
        vr.append(row)
    bm.verts.ensure_lookup_table()
    # plateau fan + sides
    for i in range(N):
        j = (i + 1) % N
        bm.faces.new((center, vr[i][0], vr[j][0]))
        for k in range(len(RING_WALL) - 1):
            bm.faces.new((vr[i][k], vr[j][k], vr[j][k + 1], vr[i][k + 1]))
    # per-vertex beach weight + ring id stored as vertex colours via attributes
    center[bw] = 0.0
    center[kid] = 0.0
    for i, (th, b, ring) in enumerate(layers):
        for k in range(len(RING_WALL)):
            vr[i][k][bw] = ring[k][2]
            vr[i][k][kid] = float(k)
    bm.to_mesh(me)
    bm.free()
    for p in me.polygons:
        p.use_smooth = False
    # material: grass on top, wall rock / sand ramp by beach weight
    m = bpy.data.materials.new("island_mat")
    m.use_nodes = True
    nt = m.node_tree
    p = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    at = lib.node(nt, "ShaderNodeAttribute")
    at.attribute_name = "beach"
    at.attribute_type = "GEOMETRY"
    at2 = lib.node(nt, "ShaderNodeAttribute")
    at2.attribute_name = "ring"
    at2.attribute_type = "GEOMETRY"
    tc = lib.node(nt, "ShaderNodeTexCoord")
    n1 = lib.node(nt, "ShaderNodeTexNoise")
    n1.inputs["Scale"].default_value = 0.55
    n1.inputs["Detail"].default_value = 9
    nt.links.new(tc.outputs["Object"], n1.inputs["Vector"])
    # sand: pale warm with wet darker near the water
    sand = lib.node(nt, "ShaderNodeValToRGB")
    sand.color_ramp.elements[0].color = (0.62, 0.50, 0.33, 1)
    sand.color_ramp.elements[1].color = (0.86, 0.74, 0.52, 1)
    nt.links.new(n1.outputs["Fac"], sand.inputs["Fac"])
    rock = lib.node(nt, "ShaderNodeValToRGB")
    rock.color_ramp.elements[0].color = (0.30, 0.25, 0.20, 1)
    rock.color_ramp.elements[1].color = (0.56, 0.48, 0.38, 1)
    n2 = lib.node(nt, "ShaderNodeTexNoise")
    n2.inputs["Scale"].default_value = 1.4
    n2.inputs["Detail"].default_value = 12
    nt.links.new(tc.outputs["Object"], n2.inputs["Vector"])
    nt.links.new(n2.outputs["Fac"], rock.inputs["Fac"])
    grass = lib.node(nt, "ShaderNodeValToRGB")
    grass.color_ramp.elements[0].color = (0.10, 0.22, 0.05, 1)
    grass.color_ramp.elements[1].color = (0.24, 0.42, 0.10, 1)
    n3 = lib.node(nt, "ShaderNodeTexNoise")
    n3.inputs["Scale"].default_value = 0.35
    n3.inputs["Detail"].default_value = 6
    nt.links.new(tc.outputs["Object"], n3.inputs["Vector"])
    nt.links.new(n3.outputs["Fac"], grass.inputs["Fac"])
    # blend: ring 0 -> grass ; ring>=1 -> rock/sand by beach weight
    mix_bs = lib.node(nt, "ShaderNodeMix")
    mix_bs.data_type = "RGBA"
    nt.links.new(at.outputs["Fac"], mix_bs.inputs["Factor"])
    nt.links.new(rock.outputs["Color"], mix_bs.inputs[6])
    nt.links.new(sand.outputs["Color"], mix_bs.inputs[7])
    mix_top = lib.node(nt, "ShaderNodeMix")
    mix_top.data_type = "RGBA"
    cmp = lib.node(nt, "ShaderNodeMath", operation="LESS_THAN")
    cmp.inputs[1].default_value = 0.5
    nt.links.new(at2.outputs["Fac"], cmp.inputs[0])
    # the plateau fan has ring 0 everywhere, the vertical wall starts at ring 0 too, so use normal.z
    geo = lib.node(nt, "ShaderNodeNewGeometry")
    sepn = lib.node(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(geo.outputs["Normal"], sepn.inputs["Vector"])
    up = lib.node(nt, "ShaderNodeMath", operation="GREATER_THAN")
    up.inputs[1].default_value = 0.97
    nt.links.new(sepn.outputs["Z"], up.inputs[0])
    nt.links.new(up.outputs[0], mix_top.inputs["Factor"])
    nt.links.new(mix_bs.outputs[2], mix_top.inputs[6])
    nt.links.new(grass.outputs["Color"], mix_top.inputs[7])
    nt.links.new(mix_top.outputs[2], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.92
    bp = lib.node(nt, "ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.5
    nt.links.new(n2.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], p.inputs["Normal"])
    me.materials.append(m)
    return new_obj("island", me)


island = build_island()


# ------------------------------------------------------------------ ocean
def build_ocean():
    W, step = 900.0, 3.0
    n = int(W / step) + 1
    xs = np.linspace(-W / 2, W / 2, n)
    X, Y = np.meshgrid(xs, xs)
    # distance to the sea-level shoreline polygon
    ths = np.linspace(0, 2 * math.pi, 900, endpoint=False)
    shore = np.array([pt(t, r_sea((lambda b: b * b * (3 - 2 * b))(beach(t)))) for t in ths])
    D = np.full(X.shape, 1e9)
    for sx, sy in shore:
        D = np.minimum(D, np.hypot(X - sx, Y - sy))
    me = bpy.data.meshes.new("ocean")
    verts = np.column_stack([X.ravel(), Y.ravel(), np.zeros(X.size)])
    faces = []
    for r in range(n - 1):
        for c in range(n - 1):
            a = r * n + c
            faces.append((a, a + 1, a + 1 + n, a + n))
    me.from_pydata(verts.tolist(), [], faces)
    me.update()
    attr = me.attributes.new("shore", "FLOAT", "POINT")
    attr.data.foreach_set("value", D.ravel().astype(np.float32))
    ob = new_obj("ocean", me)

    m = bpy.data.materials.new("ocean_mat")
    m.use_nodes = True
    nt = m.node_tree
    p = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    at = lib.node(nt, "ShaderNodeAttribute")
    at.attribute_name = "shore"
    at.attribute_type = "GEOMETRY"
    # depth colour: turquoise shallows -> deep teal-blue
    ramp = lib.node(nt, "ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "EASE"
    els = ramp.color_ramp.elements
    els[0].position, els[0].color = 0.0, (0.15, 0.55, 0.50, 1)
    els[1].position, els[1].color = 1.0, (0.012, 0.075, 0.12, 1)
    e2 = els.new(0.10)
    e2.color = (0.10, 0.48, 0.47, 1)
    e3 = els.new(0.32)
    e3.color = (0.035, 0.24, 0.30, 1)
    div = lib.node(nt, "ShaderNodeMath", operation="DIVIDE")
    div.inputs[1].default_value = 48.0
    nt.links.new(at.outputs["Fac"], div.inputs[0])
    clamp = lib.node(nt, "ShaderNodeMath", operation="MINIMUM")
    clamp.inputs[1].default_value = 1.0
    nt.links.new(div.outputs[0], clamp.inputs[0])
    nt.links.new(clamp.outputs[0], ramp.inputs["Fac"])
    # foam: bands near the shore, broken up by noise
    tc = lib.node(nt, "ShaderNodeTexCoord")
    nz = lib.node(nt, "ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 0.9
    nz.inputs["Detail"].default_value = 6
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    wob = lib.node(nt, "ShaderNodeMath", operation="MULTIPLY_ADD")
    wob.inputs[1].default_value = 3.2
    nt.links.new(nz.outputs["Fac"], wob.inputs[0])
    wob.inputs[2].default_value = -1.2
    d2 = lib.node(nt, "ShaderNodeMath", operation="ADD")
    nt.links.new(at.outputs["Fac"], d2.inputs[0])
    nt.links.new(wob.outputs[0], d2.inputs[1])
    foam = lib.node(nt, "ShaderNodeMapRange")
    foam.inputs["From Min"].default_value = 0.5
    foam.inputs["From Max"].default_value = 2.6
    foam.inputs["To Min"].default_value = 1.0
    foam.inputs["To Max"].default_value = 0.0
    foam.clamp = True
    nt.links.new(d2.outputs[0], foam.inputs["Value"])
    # second, thinner foam line further out (breaking wave)
    bands = lib.node(nt, "ShaderNodeMath", operation="SINE")
    bm = lib.node(nt, "ShaderNodeMath", operation="MULTIPLY_ADD")
    bm.inputs[1].default_value = 1.05
    nt.links.new(d2.outputs[0], bm.inputs[0])
    bm.inputs[2].default_value = -PHI
    nt.links.new(bm.outputs[0], bands.inputs[0])
    bgate = lib.node(nt, "ShaderNodeMapRange")
    bgate.inputs["From Min"].default_value = 0.82
    bgate.inputs["From Max"].default_value = 1.0
    nt.links.new(bands.outputs[0], bgate.inputs["Value"])
    near = lib.node(nt, "ShaderNodeMapRange")
    near.inputs["From Min"].default_value = 9.0
    near.inputs["From Max"].default_value = 3.5
    near.clamp = True
    nt.links.new(at.outputs["Fac"], near.inputs["Value"])
    bandmask = lib.node(nt, "ShaderNodeMath", operation="MULTIPLY")
    nt.links.new(bgate.outputs[0], bandmask.inputs[0])
    nt.links.new(near.outputs[0], bandmask.inputs[1])
    foam_all = lib.node(nt, "ShaderNodeMath", operation="MAXIMUM")
    nt.links.new(foam.outputs[0], foam_all.inputs[0])
    nt.links.new(bandmask.outputs[0], foam_all.inputs[1])
    mixc = lib.node(nt, "ShaderNodeMix")
    mixc.data_type = "RGBA"
    nt.links.new(foam_all.outputs[0], mixc.inputs["Factor"])
    nt.links.new(ramp.outputs["Color"], mixc.inputs[6])
    mixc.inputs[7].default_value = (0.93, 0.97, 0.97, 1)
    nt.links.new(mixc.outputs[2], p.inputs["Base Color"])
    # waves: two crossing noise bumps
    wv = lib.node(nt, "ShaderNodeTexWave")
    wv.wave_type = "BANDS"
    wv.inputs["Scale"].default_value = 0.35
    wv.inputs["Distortion"].default_value = 6.0
    wv.inputs["Detail"].default_value = 3.0
    wv.inputs["Phase Offset"].default_value = PHI
    nt.links.new(tc.outputs["Object"], wv.inputs["Vector"])
    n4 = lib.node(nt, "ShaderNodeTexNoise")
    n4.inputs["Scale"].default_value = 0.8
    n4.inputs["Detail"].default_value = 7
    nt.links.new(tc.outputs["Object"], n4.inputs["Vector"])
    hm = lib.node(nt, "ShaderNodeMath", operation="ADD")
    nt.links.new(wv.outputs["Fac"], hm.inputs[0])
    nt.links.new(n4.outputs["Fac"], hm.inputs[1])
    bp = lib.node(nt, "ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.35
    bp.inputs["Distance"].default_value = 0.4
    nt.links.new(hm.outputs[0], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], p.inputs["Normal"])
    p.inputs["Roughness"].default_value = 0.07
    p.inputs["Specular IOR Level"].default_value = 0.8
    p.inputs["IOR"].default_value = 1.33
    ob.data.materials.append(m)
    return ob


ocean = build_ocean()
lib.collection()  # ensure

# ------------------------------------------------------------------ shared materials
M = dict(
    asphalt=None, curb=mat("curb", (0.62, 0.61, 0.58), 0.8), white=mat("white", (0.86, 0.85, 0.82), 0.7),
    concrete=noisy("concrete", (0.50, 0.50, 0.48), (0.66, 0.66, 0.63), 14, 0.85, 0.05),
    plaster=noisy("plaster", (0.82, 0.80, 0.74), (0.92, 0.90, 0.84), 9, 0.9, 0.04),
    wood=noisy("wood", (0.30, 0.17, 0.08), (0.46, 0.28, 0.13), 7, 0.6, 0.2),
    darkwood=noisy("darkwood", (0.14, 0.08, 0.04), (0.26, 0.15, 0.07), 7, 0.55, 0.2),
    metal=mat("metal", (0.55, 0.57, 0.60), 0.35, 0.9),
    steel=mat("steel", (0.30, 0.32, 0.35), 0.3, 0.9),
    solar=mat("solar", (0.03, 0.07, 0.16), 0.18, 0.5, 0.9),
    clay=tiles("clay"), sandstone=noisy("sandstone", (0.62, 0.52, 0.38), (0.78, 0.68, 0.50), 10, 0.9, 0.1),
    red=mat("red", (0.62, 0.08, 0.06), 0.55), teal=mat("teal", (0.06, 0.38, 0.36), 0.5),
    yellow=mat("yellow", (0.85, 0.62, 0.12), 0.55), grass_flat=noisy("lawn", (0.10, 0.22, 0.05), (0.22, 0.40, 0.09), 1.2, 0.9, 0.3),
    leaf=frond_material(), banana=frond_material(),
    trunk=noisy("trunk", (0.22, 0.15, 0.09), (0.36, 0.27, 0.17), 5, 0.8, 0.5),
    bush=noisy("bush", (0.06, 0.18, 0.04), (0.18, 0.38, 0.08), 3, 0.7, 0.3),
    lamp=emit_mat("lamp", (1.0, 0.78, 0.45), "lamps", 55.0),
    redlight=emit_mat("redlight", (1.0, 0.1, 0.05), None, 18.0),
)
# asphalt reacts to wetness: glossy and darker with puddles
if "asphalt" not in bpy.data.materials:
    m = bpy.data.materials.new("asphalt")
    m.use_nodes = True
    nt = m.node_tree
    p = next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")
    tc = lib.node(nt, "ShaderNodeTexCoord")
    n1 = lib.node(nt, "ShaderNodeTexNoise")
    n1.inputs["Scale"].default_value = 3.5
    n1.inputs["Detail"].default_value = 10
    nt.links.new(tc.outputs["Object"], n1.inputs["Vector"])
    base = lib.node(nt, "ShaderNodeValToRGB")
    base.color_ramp.elements[0].color = (0.055, 0.055, 0.06, 1)
    base.color_ramp.elements[1].color = (0.13, 0.13, 0.135, 1)
    nt.links.new(n1.outputs["Fac"], base.inputs["Fac"])
    nt.links.new(base.outputs["Color"], p.inputs["Base Color"])
    n2 = lib.node(nt, "ShaderNodeTexNoise")
    n2.inputs["Scale"].default_value = 0.22
    n2.inputs["Detail"].default_value = 3
    nt.links.new(tc.outputs["Object"], n2.inputs["Vector"])
    wetv = lib.value_node(nt, "wet", 0.0)
    pud = lib.node(nt, "ShaderNodeMapRange")
    pud.inputs["From Min"].default_value = 0.42
    pud.inputs["From Max"].default_value = 0.5
    nt.links.new(n2.outputs["Fac"], pud.inputs["Value"])
    pm = lib.node(nt, "ShaderNodeMath", operation="MULTIPLY")
    nt.links.new(pud.outputs[0], pm.inputs[0])
    nt.links.new(wetv.outputs[0], pm.inputs[1])
    # roughness: dry 0.85 ; wet 0.35 ; puddle 0.04
    r1 = lib.node(nt, "ShaderNodeMath", operation="MULTIPLY_ADD")
    r1.inputs[1].default_value = -0.5
    nt.links.new(wetv.outputs[0], r1.inputs[0])
    r1.inputs[2].default_value = 0.85
    r2 = lib.node(nt, "ShaderNodeMath", operation="MULTIPLY")
    r2.inputs[1].default_value = -0.8
    nt.links.new(pm.outputs[0], r2.inputs[0])
    r3 = lib.node(nt, "ShaderNodeMath", operation="ADD")
    nt.links.new(r1.outputs[0], r3.inputs[0])
    nt.links.new(r2.outputs[0], r3.inputs[1])
    r4 = lib.node(nt, "ShaderNodeMath", operation="MAXIMUM")
    r4.inputs[1].default_value = 0.04
    nt.links.new(r3.outputs[0], r4.inputs[0])
    nt.links.new(r4.outputs[0], p.inputs["Roughness"])
    bp = lib.node(nt, "ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.15
    nt.links.new(n1.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], p.inputs["Normal"])
    p.inputs["Specular IOR Level"].default_value = 0.6
M["asphalt"] = bpy.data.materials["asphalt"]
M["line"] = mat("line", (0.85, 0.84, 0.78), 0.6)

# ------------------------------------------------------------------ roads
ROADS = {
    "main": [(-44, -4), (-24, -8), (-2, -12), (20, -15), (42, -14)],
    "north": [(-2, -12), (4, 4), (12, 18), (14, 30)],
    "tower": [(4, 4), (-14, 6), (-27, 1)],
    "gallery": [(20, -15), (30, -6), (38, 4)],
    "pier": [(42, -14), (48, -15), (55, -17)],
}
road_paths = {}
for rn, pts in ROADS.items():
    w = 7.0 if rn == "main" else 5.4
    cb, _ = ribbon(f"curb_{rn}", pts, w + 2.4, Z + 0.03, M["curb"], 1.0)
    rb, path = ribbon(f"road_{rn}", pts, w, Z + 0.06, M["asphalt"], 1.0)
    dashes(f"dash_{rn}", path, Z + 0.075, M["line"])
    road_paths[rn] = path


def near_road(x, y, d):
    for path in road_paths.values():
        for (px, py) in path[::2]:
            if (px - x) ** 2 + (py - y) ** 2 < d * d:
                return True
    return False


def inside(x, y, k=0.74):
    th = math.atan2(y / B, x / A)
    return (x / A) ** 2 + (y / B) ** 2 < (k * rad(th)) ** 2


RECTS = []  # (cx, cy, hw, hh) keep-out footprints


def reserve(cx, cy, w, d, pad=2.5):
    RECTS.append((cx, cy, w / 2 + pad, d / 2 + pad))


def free(x, y):
    return not any(abs(x - cx) < hw and abs(y - cy) < hh for cx, cy, hw, hh in RECTS)


# ------------------------------------------------------------------ buildings
def tower(cx, cy):
    reserve(cx, cy, 24, 24)
    g = facade("fac_tower", 2.6, 3.6, glass=(0.03, 0.09, 0.12))
    g2 = facade("fac_podium", 3.4, 3.2, glass=(0.04, 0.10, 0.12), frame=(0.8, 0.8, 0.78))
    base = Z
    box("podium", (cx, cy, base), (24, 24, 6.4), g2)
    box("podium_slab", (cx, cy, base + 6.4), (25.4, 25.4, 0.7), M["white"])
    box("tower", (cx, cy, base + 7.1), (14, 14, 42), g)
    for sx in (-1, 1):
        for sy in (-1, 1):
            box("fin", (cx + sx * 7.15, cy + sy * 7.15, base + 7.1), (0.9, 0.9, 42), M["white"])
    box("crown", (cx, cy, base + 49.1), (15.2, 15.2, 1.3), M["white"])
    box("plant", (cx, cy, base + 50.4), (8, 8, 3.4), M["concrete"])
    cyl("mast", (cx, cy, base + 53.8), 0.28, 14, M["metal"], 8, 0.08)
    sphere("beacon", (cx, cy, base + 68.1), 0.4, M["redlight"], 8)
    for i in range(4):
        box("tower_steps", (cx, cy - 13.4 - i * 0.6, base + (3 - i) * 0.18), (10 + (3 - i), 0.8, 0.18 * (i + 1)), M["white"])
    return (cx, cy, base + 30)


def house_joglo(cx, cy, rot=0.0):
    reserve(cx, cy, 20, 18)
    base = Z
    box("joglo_plinth", (cx, cy, base), (19, 15, 0.9), M["sandstone"], rot)
    fw = facade("fac_house", 2.2, 3.0, glass=(0.05, 0.09, 0.10), frame=(0.20, 0.11, 0.05), mortar=0.22, metal_glass=0.1)
    box("joglo_walls", (cx, cy, base + 0.9), (11, 9, 3.4), fw, rot)
    c, s = math.cos(rot), math.sin(rot)

    def L(dx, dy):
        return (cx + dx * c - dy * s, cy + dx * s + dy * c)

    for dx in (-8, -4, 0, 4, 8):
        for dy in (-6.2, 6.2):
            x, y = L(dx, dy)
            cyl("col", (x, y, base + 0.9), 0.22, 3.6, M["darkwood"], 8)
    for dy in (-6.2, 6.2):
        x, y = L(0, dy)
        box("beam", (x, y, base + 4.5), (17.4, 0.4, 0.4), M["darkwood"], rot)
    for dx in (-8.2, 8.2):
        x, y = L(dx, 0)
        box("beam", (x, y, base + 4.5), (0.4, 12.6, 0.4), M["darkwood"], rot)
    pyramid("roof_lo", (cx, cy, base + 4.6), 21, 16.6, 3.6, M["clay"], 0, 0, rot)
    for dx, dy in ((-3, -2.5), (3, -2.5), (3, 2.5), (-3, 2.5)):
        x, y = L(dx, dy)
        cyl("upper_post", (x, y, base + 7.8), 0.25, 3.4, M["darkwood"], 8)
    pyramid("roof_hi", (cx, cy, base + 11.0), 10.5, 9.0, 3.8, M["clay"], 0, 0, rot)
    cyl("finial", (cx, cy, base + 14.7), 0.12, 1.6, M["darkwood"], 6, 0.04)
    for k in range(5):
        x, y = L(-6 + k * 3, -9.6)
        box("step", (x, y, base), (2.2, 0.9, 0.5), M["sandstone"], rot)
    return (cx, cy, base + 4)


def dev_lab(cx, cy, rot=0.0):
    reserve(cx, cy, 28, 20)
    base = Z
    g = facade("fac_lab", 2.4, 3.4, glass=(0.04, 0.10, 0.13))
    box("lab_core", (cx, cy, base), (24, 16, 10.2), g, rot)
    box("lab_plinth", (cx, cy, base), (26, 18, 0.5), M["concrete"], rot)
    box("lab_roof_slab", (cx, cy, base + 10.2), (25, 17, 0.5), M["white"], rot)
    c, s = math.cos(rot), math.sin(rot)
    for i in range(6):
        for j in range(3):
            dx = -9.6 + i * 3.8
            dy = -5.2 + j * 5.2
            x, y = cx + dx * c - dy * s, cy + dx * s + dy * c
            o = box("panel", (x, y, base + 11.0), (3.4, 4.3, 0.12), M["solar"], rot)
            o.rotation_euler.x = math.radians(-12) * c
            o.rotation_euler.y = math.radians(12) * s
            o.location.z += 0.3
    for k in range(3):
        x, y = cx + (-9 + k * 1.9) * c, cy + (-9 + k * 1.9) * s
        box("hvac", (x, y, base + 10.7), (1.3, 1.3, 0.9), M["metal"], rot)
    box("lab_canopy", (cx - 8.5 * s * 0 + 0, cy - 10.6, base + 3.6), (8, 3.4, 0.25), M["white"], rot)
    for dx in (-3.6, 3.6):
        cyl("canopy_post", (cx + dx, cy - 11.8, base), 0.14, 3.6, M["metal"], 8)
    return (cx, cy, base + 5)


def gallery(cx, cy, rot=0.0):
    reserve(cx, cy, 34, 24)
    base = Z
    g = facade("fac_gallery", 3.6, 3.4, glass=(0.05, 0.10, 0.11), frame=(0.15, 0.15, 0.16), mortar=0.18, metal_glass=0.15)
    box("gal_plinth", (cx, cy, base), (30, 22, 0.8), M["concrete"], rot)
    box("gal_core", (cx, cy, base + 0.8), (24, 15, 6.4), g, rot)
    box("gal_slab", (cx, cy, base + 7.2), (33, 23, 0.6), M["concrete"], rot, 0.05)
    box("gal_slab2", (cx, cy, base + 7.8), (28, 18, 0.35), M["darkwood"], rot)
    c, s = math.cos(rot), math.sin(rot)
    for dx in (-14, -7, 0, 7, 14):
        x, y = cx + dx * c + 10.4 * s, cy + dx * s - 10.4 * c
        cyl("gal_col", (x, y, base + 0.8), 0.28, 6.4, M["white"], 10)
    for k in range(4):
        x, y = cx - 12 * 0 + 0 * c, cy - 12.6 - k * 0.5
        box("gal_step", (cx, y, base + (3 - k) * 0.22), (14 + 2 * (3 - k) * 0.5, 0.7, 0.22 * (k + 1)), M["white"])
    for k in range(3):
        sphere("exhibit", (cx - 7 + k * 7, cy - 6.5, base + 1.9), 0.9, [M["teal"], M["yellow"], M["red"]][k], 12)
    return (cx, cy, base + 4)


def campus(cx, cy, rot=0.0):
    reserve(cx, cy, 26, 18)
    base = Z
    g = facade("fac_campus", 2.0, 3.6, glass=(0.07, 0.11, 0.12), frame=(0.86, 0.85, 0.82), mortar=0.34, glass_rough=0.05, metal_glass=0.1)
    box("campus", (cx, cy, base), (22, 13, 13.2), g, rot)
    box("campus_top", (cx, cy, base + 13.2), (23, 14, 0.6), M["white"], rot)
    for k in range(9):
        box("fin", (cx - 10 + k * 2.5, cy - 7.1, base), (0.35, 1.2, 13.2), M["white"], rot)
    for k in range(5):
        box("step", (cx, cy - 8.4 - k * 0.6, base + (4 - k) * 0.16), (12 + (4 - k), 0.7, 0.16 * (k + 1)), M["concrete"])
    cyl("flagpole", (cx + 13.5, cy - 7, base), 0.12, 9, M["metal"], 6)
    box("flag_w", (cx + 14.4, cy - 7, base + 7.2), (1.8, 0.03, 0.55), M["white"])
    box("flag_r", (cx + 14.4, cy - 7, base + 7.75), (1.8, 0.03, 0.55), M["red"])
    return (cx, cy, base + 6)


def warung(cx, cy, rot=0.0):
    reserve(cx, cy, 10, 8, 1.5)
    base = Z
    box("w_floor", (cx, cy, base), (9, 7, 0.25), M["concrete"], rot)
    box("w_back", (cx, cy + 2.6, base + 0.25), (8.4, 0.3, 3.0), M["wood"], rot)
    box("w_side1", (cx - 4.1, cy, base + 0.25), (0.3, 5.6, 3.0), M["wood"], rot)
    box("w_side2", (cx + 4.1, cy, base + 0.25), (0.3, 5.6, 3.0), M["wood"], rot)
    box("w_counter", (cx, cy - 0.6, base + 0.25), (6.2, 1.0, 1.05), M["darkwood"], rot)
    for dx in (-4, 4):
        cyl("w_post", (cx + dx, cy - 3.0, base + 0.25), 0.1, 3.0, M["darkwood"], 6)
    prism("w_roof", (cx, cy - 0.2, base + 3.25), 9.8, 7.0, 1.1, M["metal"], rot + math.pi / 2, 0.98)
    box("w_awning", (cx, cy - 3.4, base + 2.35), (8.6, 1.5, 0.12), M["red"], rot)
    box("w_sign", (cx, cy - 3.9, base + 2.55), (5.6, 0.12, 0.7), M["white"], rot)
    for dx in (-2.2, 2.2):
        box("w_table", (cx + dx, cy - 5.2, base), (1.5, 0.9, 0.75), M["wood"], rot)
        box("w_bench", (cx + dx, cy - 6.3, base), (1.8, 0.4, 0.45), M["darkwood"], rot)
    return (cx, cy, base + 2)


def pier(cx, cy, tx, ty):
    d = Vector((tx - cx, ty - cy, 0))
    L = d.length
    d.normalize()
    ang = math.atan2(d.y, d.x)
    mid = Vector((cx, cy, 0)) + d * (L / 2)
    box("pier_deck", (mid.x, mid.y, 0.9), (L, 3.2, 0.28), M["wood"], ang)
    n = int(L / 4)
    for k in range(n + 1):
        p = Vector((cx, cy, 0)) + d * (k * L / n)
        for side in (-1, 1):
            q = p + Vector((-d.y, d.x, 0)) * side * 1.45
            cyl("pier_post", (q.x, q.y, -2.5), 0.22, 3.9, M["darkwood"], 8)
    return (tx, ty, 1.4)


def boat(cx, cy, rot, scale=1.0, cabin=True):
    me = bpy.data.meshes.new("boat")
    bm = bmesh.new()
    S, R = 9, 6
    rows = []
    for i in range(S + 1):
        t = i / S
        x = (t - 0.5) * 9.0
        w = 1.25 * math.sin(math.pi * (0.04 + 0.92 * t)) ** 0.75
        lift = 0.55 * (abs(t - 0.5) * 2) ** 2.2
        ring = []
        for j in range(R + 1):
            a = math.pi * j / R
            ring.append(bm.verts.new((x, math.cos(a) * w, -0.55 * math.sin(a) * (1 - 0.3 * abs(t - 0.5) * 2) + 0.55 + lift)))
        rows.append(ring)
    for i in range(S):
        for j in range(R):
            bm.faces.new((rows[i][j], rows[i][j + 1], rows[i + 1][j + 1], rows[i + 1][j]))
    bm.to_mesh(me)
    bm.free()
    o = new_obj("boat", me, M["wood"], (cx, cy, 0.05), (0, 0, rot))
    o.scale = (scale, scale, scale)
    c, s = math.cos(rot), math.sin(rot)
    if cabin:
        box("boat_cabin", (cx - 0.4 * c * scale, cy - 0.4 * s * scale, 0.95 * scale), (2.6 * scale, 1.4 * scale, 1.3 * scale), M["teal"], rot)
        box("boat_roof", (cx - 0.4 * c * scale, cy - 0.4 * s * scale, 2.2 * scale), (3.0 * scale, 1.7 * scale, 0.12 * scale), M["white"], rot)
    for sgn in (-1, 1):
        x1 = cx - sgn * 0.2 * c * 0
        off = Vector((-s, c, 0)) * sgn * 2.7 * scale
        box("outrigger", (cx + off.x, cy + off.y, 0.25), (8.4 * scale, 0.14 * scale, 0.14 * scale), M["darkwood"], rot)
    return o


def lamp_post(x, y, rot=0.0):
    cyl("lamp_pole", (x, y, Z), 0.09, 4.8, M["steel"], 8)
    c, s = math.cos(rot), math.sin(rot)
    box("lamp_arm", (x + 0.55 * c, y + 0.55 * s, Z + 4.7), (1.2, 0.07, 0.07), M["steel"], rot)
    sphere("lamp_bulb", (x + 1.1 * c, y + 1.1 * s, Z + 4.6), 0.22, M["lamp"], 8)


def person(x, y, z, color, rot=0.0, h=1.0):
    skin = mat("skin", (0.52, 0.33, 0.21), 0.6)
    cl = mat(f"cloth_{color}", color, 0.8)
    pa = mat("pants", (0.10, 0.11, 0.16), 0.8)
    cyl("leg", (x, y, z), 0.12 * h, 0.85 * h, pa, 8)
    cyl("torso", (x, y, z + 0.85 * h), 0.2 * h, 0.7 * h, cl, 10, 0.17 * h)
    sphere("head", (x, y, z + 1.72 * h), 0.14 * h, skin, 10)


def motorbike(x, y, rot):
    blk = mat("bike_black", (0.03, 0.03, 0.035), 0.5)
    body = mat("bike_red", (0.6, 0.06, 0.05), 0.35, 0.2)
    c, s = math.cos(rot), math.sin(rot)
    for dx in (-0.55, 0.6):
        o = cyl("wheel", (x + dx * c, y + dx * s, Z + 0.3), 0.3, 0.12, blk, 12)
        o.rotation_euler = (math.pi / 2, 0, rot)
    box("bike_body", (x, y, Z + 0.35), (1.1, 0.3, 0.5), body, rot)
    box("bike_seat", (x - 0.15 * c, y - 0.15 * s, Z + 0.85), (0.7, 0.28, 0.12), blk, rot)
    box("bike_bar", (x + 0.55 * c, y + 0.55 * s, Z + 0.9), (0.1, 0.7, 0.07), blk, rot)


# place the landmarks
LM = {}
LM["tower"] = tower(-33, 9)
LM["about"] = house_joglo(-13, -17, 0.12)
LM["skills"] = dev_lab(17, 19, -0.1)
LM["work"] = gallery(34, -2, 0.0)
LM["journey"] = campus(-6, 23, 0.0)
LM["warung"] = warung(14, -25, 0.05)
reserve(30, -22, 14, 10)
LM["pier"] = pier(55, -17, 84, -27)
LM["contact"] = (44, -24, Z + 3)
LM["tower_top"] = (-33, 9, Z + 52)
boat(78, -40, math.radians(35), 1.0)
boat(36, -70, math.radians(-20), 0.9, False)
boat(90, -8, math.radians(80), 0.85, False)
boat(-70, -52, math.radians(25), 0.8, False)
boat(-20, -78, math.radians(-30), 0.9)

# post kiosk (Par Avion) at the pier root
reserve(44, -24, 8, 6, 1)
box("post_floor", (44, -24, Z - 0.1), (7, 5, 0.3), M["concrete"], 0.5)
box("post_walls", (44, -24, Z + 0.2), (6.2, 4.2, 3.0), M["white"], 0.5)
box("post_roof", (44, -24, Z + 3.2), (7.4, 5.4, 0.35), M["red"], 0.5)
box("post_stripe", (44.0, -26.2, Z + 2.2), (6.2, 0.1, 0.55), M["teal"], 0.5)

# street furniture
for p in [(-38, -2), (-26, -9), (-10, -9.8), (8, -13), (26, -12), (39, -10.5), (4, 0), (6, 12), (13, 24),
          (-14, 9), (30, -8), (47, -22), (-20, -7.5), (22, -18.4)]:
    lamp_post(p[0], p[1] + 4.0, rnd.choice([math.pi / 2, -math.pi / 2]))
for k in range(4):
    motorbike(10 + k * 1.1, -22 + rnd.uniform(-0.2, 0.2), math.pi / 2 + rnd.uniform(-0.2, 0.2))
palette = [(0.7, 0.12, 0.1), (0.1, 0.35, 0.6), (0.85, 0.75, 0.3), (0.15, 0.45, 0.25), (0.8, 0.8, 0.78), (0.55, 0.2, 0.5)]
for k, (x, y) in enumerate([(12, -29), (16, -29.5), (-3, -8), (6, 6.5), (-30, -1), (36, -8), (52, -29), (22, 6)]):
    person(x, y, Z, palette[k % len(palette)], 0, rnd.uniform(0.95, 1.05))

# ------------------------------------------------------------------ vegetation
palm_variants = []
for v in range(4):
    palm_variants.append(lib.palm_mesh(v, rnd.uniform(7, 11), rnd.uniform(-0.6, 0.6), 100 + v))
banana_variants = [lib.banana_mesh(s) for s in range(3)]
bush_variants = [lib.bush_mesh(s) for s in range(4)]


PALMS = []


def place_palm(x, y, z=Z, s=1.0):
    t, f = rnd.choice(palm_variants)
    rz = rnd.uniform(0, 6.28)
    o1 = new_obj("palm_t", t, M["trunk"], (x, y, z), (0, 0, rz))
    o2 = new_obj("palm_f", f, M["leaf"], (x, y, z), (0, 0, rz))
    o1.scale = o2.scale = (s, s, s)
    PALMS.append((o1, o2, rnd.uniform(0, 6.28), rz))


def place_banana(x, y, z=Z, s=1.0):
    o = new_obj("banana", rnd.choice(banana_variants), M["banana"], (x, y, z), (0, 0, rnd.uniform(0, 6.28)))
    o.scale = (s, s, s)


def place_bush(x, y, z=Z, s=1.0):
    o = new_obj("bush", rnd.choice(bush_variants), M["bush"], (x, y, z), (0, 0, rnd.uniform(0, 6.28)))
    o.scale = (s, s, s * rnd.uniform(0.9, 1.4))


# lawn is the island top (grass), so only plant things on it
tries = 0
planted = []
while len(planted) < 70 and tries < 4000:
    tries += 1
    th = rnd.uniform(0, 2 * math.pi)
    k = rnd.uniform(0.30, 0.80)
    x, y = pt(th, k)
    if near_road(x, y, 6.0) or not free(x, y):
        continue
    if any((x - px) ** 2 + (y - py) ** 2 < 36 for px, py in planted):
        continue
    planted.append((x, y))
    r = rnd.random()
    if r < 0.5:
        place_palm(x, y, Z, rnd.uniform(0.85, 1.25))
    elif r < 0.7:
        place_banana(x, y, Z, rnd.uniform(1.0, 1.5))
    else:
        place_bush(x, y, Z, rnd.uniform(0.9, 1.6))
# hedges / bushes along building bases and roads
for _ in range(110):
    th = rnd.uniform(0, 2 * math.pi)
    k = rnd.uniform(0.2, 0.79)
    x, y = pt(th, k)
    if near_road(x, y, 4.6) or not free(x, y):
        continue
    place_bush(x, y, Z, rnd.uniform(0.5, 1.0))
# beach palms: tilted, a bit lower, at the sand edge
for k in range(14):
    th = rnd.uniform(-1.3, 0.4)
    if beach(th) < 0.4:
        continue
    x, y = pt(th, rnd.uniform(0.83, 0.93))
    if near_road(x, y, 6):
        continue
    z = Z - 1.6 * max(0, (math.hypot(x / A, y / B) / rad(math.atan2(y / B, x / A)) - 0.84) / 0.12) * 1.2
    place_palm(x, y, max(0.3, z), rnd.uniform(0.8, 1.1))


# ------------------------------------------------------------------ rocks along the coast
rockmat = noisy("rock", (0.20, 0.18, 0.15), (0.42, 0.37, 0.30), 2.4, 0.9, 0.6, 10)
for i in range(110):
    th = rnd.uniform(0, 2 * math.pi)
    b = beach(th)
    b = b * b * (3 - 2 * b)
    if b > 0.55 and rnd.random() < 0.8:
        continue
    k = r_sea(b) + rnd.uniform(-0.012, 0.03)
    x, y = pt(th, k)
    me = bpy.data.meshes.new("rock")
    bm = bmesh.new()
    g = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0)
    for v in g["verts"]:
        v.co *= Vector((rnd.uniform(0.8, 1.3), rnd.uniform(0.8, 1.3), rnd.uniform(0.55, 0.9)))
        v.co += Vector((rnd.uniform(-0.18, 0.18), rnd.uniform(-0.18, 0.18), rnd.uniform(-0.12, 0.12)))
    bm.to_mesh(me)
    bm.free()
    sc = rnd.uniform(0.7, 2.0)
    o = new_obj("rock", me, rockmat, (x, y, rnd.uniform(-0.2, 0.3)), (0, 0, rnd.uniform(0, 6.28)))
    o.scale = (sc, sc, sc)

# ------------------------------------------------------------------ far islands (hazy)
far = noisy("far", (0.04, 0.10, 0.08), (0.09, 0.18, 0.14), 2.2, 1.0, 0.0)
for (fx, fy, fr, fh) in [(-260, 330, 60, 14), (-150, 380, 90, 22), (40, 420, 120, 16), (210, 360, 70, 18), (330, 250, 80, 20)]:
    me = bpy.data.meshes.new("far")
    bm = bmesh.new()
    g = bmesh.ops.create_icosphere(bm, subdivisions=3, radius=fr)
    for v in g["verts"]:
        v.co.z = max(-4, v.co.z * fh / fr)
        v.co.x += rnd.uniform(-1, 1) * 3
    bm.to_mesh(me)
    bm.free()
    fo = new_obj("far_island", me, far, (fx, fy, -2))


# wind: palms lean and fronds flutter by phase (frames loop seamlessly)
for o1, o2, off, rz in PALMS:
    a = 0.028 * math.sin(PHI + off)
    bnd = 0.028 * math.cos(PHI + off)
    o1.rotation_euler = (a, bnd, rz)
    o2.rotation_euler = (a * 1.9 + 0.03 * math.sin(2 * PHI + off), bnd * 1.9, rz)

# ------------------------------------------------------------------ world / sky
w = bpy.data.worlds.new("sky")
scene.world = w
w.use_nodes = True
nt = w.node_tree
for n in list(nt.nodes):
    nt.nodes.remove(n)
out = lib.node(nt, "ShaderNodeOutputWorld")
bg = lib.node(nt, "ShaderNodeBackground")
sky = lib.node(nt, "ShaderNodeTexSky")
sky.sky_type = "NISHITA"
sky.sun_elevation = math.radians(S["elev"])
sky.sun_rotation = math.radians(S["rot"])
sky.air_density = S["air"]
sky.dust_density = S["dust"]
sky.sun_size = math.radians(0.6)
sky.sun_intensity = 0.28
sky.altitude = 0.0
sky.ozone_density = 1.2
over = S["over"]
# overcast: blend towards a soft grey dome
grey = lib.node(nt, "ShaderNodeBackground")
grey.inputs["Color"].default_value = (0.55, 0.58, 0.62, 1)
grey.inputs["Strength"].default_value = 0.9 if STATE != "rain" else 0.55
bgs = lib.node(nt, "ShaderNodeBackground")
wtc = lib.node(nt, "ShaderNodeTexCoord")
wmap = lib.node(nt, "ShaderNodeMapping")
wmap.inputs["Scale"].default_value = (1.0, 1.0, 3.2)  # flatten -> horizontal cloud banks
nt.links.new(wtc.outputs["Generated"], wmap.inputs["Vector"])
wn = lib.node(nt, "ShaderNodeTexNoise")
wn.inputs["Scale"].default_value = 3.0
wn.inputs["Detail"].default_value = 8
wn.inputs["Roughness"].default_value = 0.62
nt.links.new(wmap.outputs["Vector"], wn.inputs["Vector"])
cl = lib.node(nt, "ShaderNodeMapRange")
cl.inputs["From Min"].default_value = 0.52 - 0.12 * over
cl.inputs["From Max"].default_value = 0.78 - 0.1 * over
nt.links.new(wn.outputs["Fac"], cl.inputs["Value"])
hz = lib.node(nt, "ShaderNodeSeparateXYZ")
nt.links.new(wtc.outputs["Generated"], hz.inputs["Vector"])
hzm = lib.node(nt, "ShaderNodeMapRange")  # fade clouds near the horizon + below
hzm.inputs["From Min"].default_value = 0.52
hzm.inputs["From Max"].default_value = 0.66
nt.links.new(hz.outputs["Z"], hzm.inputs["Value"])
cm = lib.node(nt, "ShaderNodeMath", operation="MULTIPLY")
nt.links.new(cl.outputs[0], cm.inputs[0])
nt.links.new(hzm.outputs[0], cm.inputs[1])
cmix = lib.node(nt, "ShaderNodeMix")
cmix.data_type = "RGBA"
nt.links.new(cm.outputs[0], cmix.inputs["Factor"])
if STATE == "night":
    cmix.inputs[6].default_value = (0.012, 0.028, 0.07, 1)
else:
    nt.links.new(sky.outputs["Color"], cmix.inputs[6])
cmix.inputs[7].default_value = (0.95, 0.95, 0.96, 1) if STATE not in ("night",) else (0.05, 0.06, 0.09, 1)
if STATE in ("golden", "blue", "morning"):
    cmix.inputs[7].default_value = (1.0, 0.70, 0.52, 1) if STATE != "blue" else (0.30, 0.34, 0.52, 1)
nt.links.new(cmix.outputs[2], bgs.inputs["Color"])
bgs.inputs["Strength"].default_value = 1.0
mixw = lib.node(nt, "ShaderNodeMixShader")
mixw.inputs["Fac"].default_value = over
nt.links.new(bgs.outputs["Background"], mixw.inputs[1])
nt.links.new(grey.outputs["Background"], mixw.inputs[2])
nt.links.new(mixw.outputs["Shader"], out.inputs["Surface"])
if STATE == "night":
    # moon: a dim cold sun lamp, sky stays dark
    bg_scale = 1.0
    bgs.inputs["Strength"].default_value = bg_scale
    ld = bpy.data.lights.new("moon", "SUN")
    ld.energy = 1.1
    ld.color = (0.55, 0.65, 1.0)
    ld.angle = math.radians(1.5)
    lo = bpy.data.objects.new("moon", ld)
    collection = lib.collection()
    collection.objects.link(lo)
    lo.rotation_euler = Euler((math.radians(52), 0, math.radians(215)), "XYZ")
lib.set_driver("windows", S["windows"])
lib.set_driver("lamps", S["lamps"])
lib.set_driver("wet", S["wet"])

# ------------------------------------------------------------------ camera
cam_data = bpy.data.cameras.new("cam")
cam_data.lens = 33
cam_data.sensor_width = 36
cam = bpy.data.objects.new("cam", cam_data)
scene.collection.objects.link(cam)
scene.camera = cam
cam.location = (112, -96, 46)
target = Vector((0, 0, 20))
look = target - cam.location
cam.rotation_euler = look.to_track_quat("-Z", "Y").to_euler()
cam_data.shift_y = -0.03
cam_data.shift_x = 0.05
cam_data.clip_end = 3000

# ------------------------------------------------------------------ render
W = int(opt["w"])
Hh = round(W * 9 / 16)
scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = int(opt["samples"])
scene.cycles.use_adaptive_sampling = True
scene.cycles.adaptive_threshold = 0.02
scene.cycles.use_denoising = True
scene.cycles.denoiser = "OPENIMAGEDENOISE"
scene.cycles.max_bounces = 6
scene.cycles.diffuse_bounces = 3
scene.cycles.glossy_bounces = 5
scene.cycles.transmission_bounces = 2
scene.cycles.sample_clamp_indirect = 8
scene.render.resolution_x = W
scene.render.resolution_y = Hh
scene.render.resolution_percentage = 100
scene.view_settings.view_transform = "Filmic"
scene.view_settings.look = "Medium High Contrast"
scene.view_settings.exposure = S["expo"] - 1.6
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_depth = "8"
scene.render.filepath = str(Path(opt["out"]).resolve())

# projected anchors for the web layer (state independent)
if opt["json"]:
    bpy.context.view_layer.update()

    def proj(p):
        v = world_to_camera_view(scene, cam, Vector(p))
        return [round(v.x * 100, 2), round((1 - v.y) * 100, 2)]

    data = {"landmarks": {k: proj(v) for k, v in LM.items()},
            "roads": {k: [proj((x, y, Z + 0.1)) for (x, y) in v[::6]] for k, v in road_paths.items()}}
    Path(opt["json"]).write_text(json.dumps(data, indent=1))

bpy.ops.render.render(write_still=True)
print("DONE", STATE, W, Hh)
