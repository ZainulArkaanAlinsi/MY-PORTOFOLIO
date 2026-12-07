"""Helpers for the Living World 2.0 Blender scene (Blender 4.2, headless)."""
import math
import random

import bmesh
import bpy
from mathutils import Vector

# ---------------------------------------------------------------- materials

def _principled(nt):
    return next(n for n in nt.nodes if n.type == "BSDF_PRINCIPLED")


def mat(name, color=(0.5, 0.5, 0.5), rough=0.6, metal=0.0, spec=0.5, emit=None, emit_k=0.0, alpha=None):
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    p = _principled(m.node_tree)
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    p.inputs["Specular IOR Level"].default_value = spec
    if emit:
        p.inputs["Emission Color"].default_value = (*emit, 1)
        p.inputs["Emission Strength"].default_value = emit_k
    if alpha is not None:
        p.inputs["Alpha"].default_value = alpha
    return m


def node(nt, kind, **kw):
    n = nt.nodes.new(kind)
    for k, v in kw.items():
        setattr(n, k, v)
    return n


def noisy(name, base_a, base_b, scale=6.0, rough=0.8, bump=0.15, detail=8.0):
    """Two-colour noise material (grass, sand, rock, plaster...)."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = _principled(nt)
    tc = node(nt, "ShaderNodeTexCoord")
    ns = node(nt, "ShaderNodeTexNoise")
    ns.inputs["Scale"].default_value = scale
    ns.inputs["Detail"].default_value = detail
    ramp = node(nt, "ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*base_a, 1)
    ramp.color_ramp.elements[1].color = (*base_b, 1)
    bp = node(nt, "ShaderNodeBump")
    bp.inputs["Strength"].default_value = bump
    nt.links.new(tc.outputs["Object"], ns.inputs["Vector"])
    nt.links.new(ns.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
    nt.links.new(ns.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], p.inputs["Normal"])
    p.inputs["Roughness"].default_value = rough
    return m


LIGHTS = {"windows": 0.0, "lamps": 0.0, "wet": 0.0}  # filled per render state, read at material build time
WINDOW_DRIVER = {}  # name -> Value node, so state setup can change them


def value_node(nt, name, v):
    n = nt.nodes.new("ShaderNodeValue")
    n.outputs[0].default_value = v
    n.label = name
    WINDOW_DRIVER.setdefault(name, []).append(n)
    return n


def set_driver(name, v):
    for n in WINDOW_DRIVER.get(name, []):
        n.outputs[0].default_value = v


def facade(name, pane_w, floor_h, frame=(0.62, 0.64, 0.66), glass=(0.05, 0.10, 0.13), mortar=0.13, glass_rough=0.04, metal_glass=0.35, seed=0.0):
    """Curtain-wall: brick node gives a frame grid + per-pane random id for lit windows."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = node(nt, "ShaderNodeOutputMaterial")
    pg = node(nt, "ShaderNodeBsdfPrincipled")  # glass
    pf = node(nt, "ShaderNodeBsdfPrincipled")  # frame
    tc = node(nt, "ShaderNodeTexCoord")
    sep = node(nt, "ShaderNodeSeparateXYZ")
    add = node(nt, "ShaderNodeMath", operation="ADD")
    comb = node(nt, "ShaderNodeCombineXYZ")
    br = node(nt, "ShaderNodeTexBrick")
    br.offset = 0.0
    br.squash = 1.0
    br.inputs["Scale"].default_value = 1.0
    br.inputs["Brick Width"].default_value = pane_w
    br.inputs["Row Height"].default_value = floor_h
    br.inputs["Mortar Size"].default_value = mortar
    br.inputs["Mortar Smooth"].default_value = 0.02
    br.inputs["Bias"].default_value = 0.0
    br.inputs["Color1"].default_value = (0, 0, 0, 1)
    br.inputs["Color2"].default_value = (1, 1, 1, 1)
    # horizontal coord = x + y (each facade is axis aligned), vertical = z
    nt.links.new(tc.outputs["Object"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["X"], add.inputs[0])
    nt.links.new(sep.outputs["Y"], add.inputs[1])
    nt.links.new(add.outputs["Value"], comb.inputs["X"])
    nt.links.new(sep.outputs["Z"], comb.inputs["Y"])
    nt.links.new(comb.outputs["Vector"], br.inputs["Vector"])

    pg.inputs["Base Color"].default_value = (*glass, 1)
    pg.inputs["Roughness"].default_value = glass_rough
    pg.inputs["Metallic"].default_value = metal_glass
    pg.inputs["Specular IOR Level"].default_value = 0.8
    pf.inputs["Base Color"].default_value = (*frame, 1)
    pf.inputs["Roughness"].default_value = 0.35
    pf.inputs["Metallic"].default_value = 0.6

    # lit panes: random id > (1 - fraction)
    frac = value_node(nt, "windows", 0.0)
    inv = node(nt, "ShaderNodeMath", operation="SUBTRACT")
    inv.inputs[0].default_value = 1.0
    nt.links.new(frac.outputs[0], inv.inputs[1])
    gt = node(nt, "ShaderNodeMath", operation="GREATER_THAN")
    nt.links.new(br.outputs["Color"], gt.inputs[0])
    nt.links.new(inv.outputs[0], gt.inputs[1])
    gate = node(nt, "ShaderNodeMath", operation="MULTIPLY")
    nt.links.new(gt.outputs[0], gate.inputs[0])
    nt.links.new(br.outputs["Fac"], gate.inputs[1])
    # a lit pane is warm emission; brightness varies a little per pane
    k = node(nt, "ShaderNodeMath", operation="MULTIPLY")
    k.inputs[1].default_value = 7.0
    nt.links.new(gate.outputs[0], k.inputs[0])
    pg.inputs["Emission Color"].default_value = (1.0, 0.72, 0.38, 1)
    nt.links.new(k.outputs[0], pg.inputs["Emission Strength"])

    mix = node(nt, "ShaderNodeMixShader")
    nt.links.new(br.outputs["Fac"], mix.inputs["Fac"])  # fac=1 -> pane(glass); 0 -> frame
    nt.links.new(pf.outputs["BSDF"], mix.inputs[1])
    nt.links.new(pg.outputs["BSDF"], mix.inputs[2])
    nt.links.new(mix.outputs["Shader"], out.inputs["Surface"])
    return m


def tiles(name, a=(0.42, 0.17, 0.08), b=(0.30, 0.11, 0.05), w=0.55, h=0.30):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    p = _principled(nt)
    tc = node(nt, "ShaderNodeTexCoord")
    br = node(nt, "ShaderNodeTexBrick")
    br.offset = 0.5
    br.inputs["Brick Width"].default_value = w
    br.inputs["Row Height"].default_value = h
    br.inputs["Mortar Size"].default_value = 0.015
    br.inputs["Color1"].default_value = (*a, 1)
    br.inputs["Color2"].default_value = (*b, 1)
    br.inputs["Bias"].default_value = 0.0
    bp = node(nt, "ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.6
    nt.links.new(tc.outputs["Object"], br.inputs["Vector"])
    nt.links.new(br.outputs["Color"], p.inputs["Base Color"])
    nt.links.new(br.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], p.inputs["Normal"])
    p.inputs["Roughness"].default_value = 0.7
    return m


def emit_mat(name, color, strength_key=None, strength=8.0):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = node(nt, "ShaderNodeOutputMaterial")
    em = node(nt, "ShaderNodeEmission")
    em.inputs["Color"].default_value = (*color, 1)
    if strength_key:
        v = value_node(nt, strength_key, 0.0)
        mul = node(nt, "ShaderNodeMath", operation="MULTIPLY")
        mul.inputs[1].default_value = strength
        nt.links.new(v.outputs[0], mul.inputs[0])
        nt.links.new(mul.outputs[0], em.inputs["Strength"])
    else:
        em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return m


# ---------------------------------------------------------------- geometry

COLL = None


def collection():
    global COLL
    if COLL is None:
        COLL = bpy.data.collections.new("World")
        bpy.context.scene.collection.children.link(COLL)
    return COLL


def new_obj(name, me, material=None, loc=(0, 0, 0), rot=(0, 0, 0)):
    o = bpy.data.objects.new(name, me)
    collection().objects.link(o)
    o.location = loc
    o.rotation_euler = rot
    if material is not None:
        if isinstance(material, (list, tuple)):
            for m in material:
                o.data.materials.append(m)
        else:
            o.data.materials.append(material)
    return o


def box(name, loc, size, material, rot_z=0.0, bevel=0.0):
    """Axis box centred horizontally, base sitting at loc.z."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co.x *= size[0]
        v.co.y *= size[1]
        v.co.z = (v.co.z + 0.5) * size[2]
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=1, affect="EDGES")
    bm.to_mesh(me)
    bm.free()
    return new_obj(name, me, material, loc, (0, 0, rot_z))


def cyl(name, loc, r, h, material, seg=16, r2=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=(r if r2 is None else r2), depth=h)
    for v in bm.verts:
        v.co.z += h / 2
    bm.to_mesh(me)
    bm.free()
    return new_obj(name, me, material, loc)


def sphere(name, loc, r, material, seg=12, sq=1.0):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=max(6, seg // 2), radius=r)
    for v in bm.verts:
        v.co.z *= sq
    bm.to_mesh(me)
    bm.free()
    return new_obj(name, me, material, loc)


def pyramid(name, loc, bx, by, h, material, ox=0.0, oy=0.0, rot_z=0.0):
    """Hip roof: rectangle base bx x by, apex offset (ox, oy)."""
    me = bpy.data.meshes.new(name)
    hx, hy = bx / 2, by / 2
    v = [(-hx, -hy, 0), (hx, -hy, 0), (hx, hy, 0), (-hx, hy, 0), (ox, oy, h)]
    f = [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4), (3, 2, 1, 0)]
    me.from_pydata(v, [], f)
    me.update()
    o = new_obj(name, me, material, loc, (0, 0, rot_z))
    return o


def prism(name, loc, bx, by, h, material, rot_z=0.0, ridge=1.0):
    """Gable roof: ridge along X, base bx x by, ridge height h."""
    me = bpy.data.meshes.new(name)
    hx, hy = bx / 2, by / 2
    rx = hx * ridge
    v = [(-hx, -hy, 0), (hx, -hy, 0), (hx, hy, 0), (-hx, hy, 0), (-rx, 0, h), (rx, 0, h)]
    f = [(0, 1, 5, 4), (2, 3, 4, 5), (0, 4, 3), (1, 2, 5), (3, 2, 1, 0)]
    me.from_pydata(v, [], f)
    me.update()
    return new_obj(name, me, material, loc, (0, 0, rot_z))


def smooth_path(pts, step=1.0):
    """Catmull-Rom resample of a 2D polyline into evenly spaced points."""
    P = [pts[0]] + list(pts) + [pts[-1]]
    out = []
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = [Vector((*P[j][:2], 0)) for j in (i - 1, i, i + 1, i + 2)]
        seg = max(2, int((p2 - p1).length / step))
        for s in range(seg):
            t = s / seg
            q = 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3)
            out.append((q.x, q.y))
    out.append(tuple(pts[-1][:2]))
    return out


def ribbon(name, pts, width, z, material, step=1.0):
    path = smooth_path(pts, step)
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rows = []
    for i, (x, y) in enumerate(path):
        a = path[max(0, i - 1)]
        b = path[min(len(path) - 1, i + 1)]
        d = Vector((b[0] - a[0], b[1] - a[1], 0))
        d.normalize()
        n = Vector((-d.y, d.x, 0))
        l = bm.verts.new((x + n.x * width / 2, y + n.y * width / 2, z))
        r = bm.verts.new((x - n.x * width / 2, y - n.y * width / 2, z))
        rows.append((l, r))
    for i in range(len(rows) - 1):
        bm.faces.new((rows[i][0], rows[i][1], rows[i + 1][1], rows[i + 1][0]))
    bm.to_mesh(me)
    bm.free()
    return new_obj(name, me, material), path


def dashes(name, path, z, material, on=2.2, off=3.4, w=0.22):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    acc = 0.0
    draw = True
    for i in range(len(path) - 1):
        a = Vector((*path[i], z))
        b = Vector((*path[i + 1], z))
        seg = (b - a).length
        if seg < 1e-4:
            continue
        d = (b - a) / seg
        n = Vector((-d.y, d.x, 0))
        acc += seg
        lim = on if draw else off
        if acc >= lim:
            acc = 0.0
            draw = not draw
        if draw:
            q = [a + n * w / 2, a - n * w / 2, b - n * w / 2, b + n * w / 2]
            bm.faces.new([bm.verts.new(v) for v in q])
    bm.to_mesh(me)
    bm.free()
    return new_obj(name, me, material)


# ---------------------------------------------------------------- vegetation

def _tube(bm, pts, radii, seg=8):
    rings = []
    for i, p in enumerate(pts):
        t = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        a = Vector((1, 0, 0)) if abs(t.x) < 0.9 else Vector((0, 1, 0))
        u = t.cross(a).normalized()
        v = t.cross(u).normalized()
        ring = []
        for k in range(seg):
            th = 2 * math.pi * k / seg
            ring.append(bm.verts.new(p + (u * math.cos(th) + v * math.sin(th)) * radii[i]))
        rings.append(ring)
    for i in range(len(rings) - 1):
        for k in range(seg):
            bm.faces.new((rings[i][k], rings[i][(k + 1) % seg], rings[i + 1][(k + 1) % seg], rings[i + 1][k]))


def palm_mesh(variant, trunk_h, lean, seed):
    rnd = random.Random(seed)
    trunk = bpy.data.meshes.new(f"palm_trunk_{variant}")
    bm = bmesh.new()
    N = 9
    pts = []
    for i in range(N):
        t = i / (N - 1)
        pts.append(Vector((lean * t * t * trunk_h * 0.35, 0, t * trunk_h)))
    _tube(bm, pts, [0.34 - 0.14 * (i / (N - 1)) for i in range(N)], 8)
    bm.to_mesh(trunk)
    bm.free()

    fr = bpy.data.meshes.new(f"palm_fronds_{variant}")
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    top = pts[-1]
    nfr = 11
    for f in range(nfr):
        ang = 2 * math.pi * f / nfr + rnd.uniform(-0.15, 0.15)
        L = rnd.uniform(4.6, 5.8)
        droop = rnd.uniform(2.2, 3.4)
        up = rnd.uniform(0.9, 1.9)
        d = Vector((math.cos(ang), math.sin(ang), 0))
        n = Vector((-d.y, d.x, 0))
        S = 9
        left, right = [], []
        for s in range(S + 1):
            t = s / S
            c = top + d * (t * L) + Vector((0, 0, up * math.sin(t * 2.2) - droop * t * t))
            w = 1.25 * math.sin(math.pi * (0.12 + 0.88 * t)) ** 0.7
            left.append((bm.verts.new(c + n * w), t, 0.0))
            right.append((bm.verts.new(c - n * w), t, 1.0))
        for s in range(S):
            face = bm.faces.new((left[s][0], right[s][0], right[s + 1][0], left[s + 1][0]))
            for lp, (ut, vv) in zip(face.loops, ((left[s][1], 0), (right[s][1], 1), (right[s + 1][1], 1), (left[s + 1][1], 0))):
                lp[uv].uv = (ut, vv)
    bm.to_mesh(fr)
    bm.free()
    return trunk, fr


def frond_material():
    if "frond" in bpy.data.materials:
        return bpy.data.materials["frond"]
    m = bpy.data.materials.new("frond")
    m.use_nodes = True
    m.blend_method = "HASHED" if hasattr(m, "blend_method") else None
    nt = m.node_tree
    p = _principled(nt)
    uv = node(nt, "ShaderNodeUVMap")
    sep = node(nt, "ShaderNodeSeparateXYZ")
    nt.links.new(uv.outputs["UV"], sep.inputs["Vector"])
    # leaflets: stripes across the blade, thinning to the tip
    mul = node(nt, "ShaderNodeMath", operation="MULTIPLY")
    mul.inputs[1].default_value = 26.0
    nt.links.new(sep.outputs["X"], mul.inputs[0])
    sin = node(nt, "ShaderNodeMath", operation="SINE")
    ab = node(nt, "ShaderNodeMath", operation="ABSOLUTE")
    nt.links.new(mul.outputs[0], sin.inputs[0])
    nt.links.new(sin.outputs[0], ab.inputs[0])
    # mid-rib always opaque: |v-0.5| small
    vm = node(nt, "ShaderNodeMath", operation="SUBTRACT")
    vm.inputs[1].default_value = 0.5
    nt.links.new(sep.outputs["Y"], vm.inputs[0])
    va = node(nt, "ShaderNodeMath", operation="ABSOLUTE")
    nt.links.new(vm.outputs[0], va.inputs[0])
    rib = node(nt, "ShaderNodeMath", operation="LESS_THAN")
    rib.inputs[1].default_value = 0.035
    nt.links.new(va.outputs[0], rib.inputs[0])
    # leaflet cut: stripes gap grows toward the blade edge
    thr = node(nt, "ShaderNodeMath", operation="MULTIPLY")
    thr.inputs[1].default_value = 1.7
    nt.links.new(va.outputs[0], thr.inputs[0])
    cut = node(nt, "ShaderNodeMath", operation="GREATER_THAN")
    nt.links.new(ab.outputs[0], cut.inputs[0])
    nt.links.new(thr.outputs[0], cut.inputs[1])
    mx = node(nt, "ShaderNodeMath", operation="MAXIMUM")
    nt.links.new(cut.outputs[0], mx.inputs[0])
    nt.links.new(rib.outputs[0], mx.inputs[1])
    nt.links.new(mx.outputs[0], p.inputs["Alpha"])
    # colour: darker at base, lighter tip
    ramp = node(nt, "ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (0.07, 0.19, 0.04, 1)
    ramp.color_ramp.elements[1].color = (0.22, 0.40, 0.08, 1)
    nt.links.new(sep.outputs["X"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
    p.inputs["Roughness"].default_value = 0.55
    return m


def banana_mesh(seed):
    rnd = random.Random(seed)
    me = bpy.data.meshes.new(f"banana_{seed}")
    bm = bmesh.new()
    uv = bm.loops.layers.uv.new("UVMap")
    for f in range(7):
        ang = 2 * math.pi * f / 7 + rnd.uniform(-0.2, 0.2)
        d = Vector((math.cos(ang), math.sin(ang), 0))
        n = Vector((-d.y, d.x, 0))
        L = rnd.uniform(2.6, 3.6)
        S = 6
        a, b = [], []
        for s in range(S + 1):
            t = s / S
            c = Vector((0, 0, 0.5)) + d * (t * L * 0.85) + Vector((0, 0, 1.6 * math.sin(t * 1.8) - 1.5 * t * t))
            w = 0.62 * math.sin(math.pi * (0.1 + 0.9 * t)) ** 0.6
            a.append(bm.verts.new(c + n * w))
            b.append(bm.verts.new(c - n * w))
        for s in range(S):
            face = bm.faces.new((a[s], b[s], b[s + 1], a[s + 1]))
            for lp, uvv in zip(face.loops, ((s / S, 0), (s / S, 1), ((s + 1) / S, 1), ((s + 1) / S, 0))):
                lp[uv].uv = uvv
    bm.to_mesh(me)
    bm.free()
    return me


def bush_mesh(seed, r=1.2):
    rnd = random.Random(seed)
    me = bpy.data.meshes.new(f"bush_{seed}")
    bm = bmesh.new()
    for _ in range(4):
        off = Vector((rnd.uniform(-r, r) * 0.6, rnd.uniform(-r, r) * 0.6, rnd.uniform(0.1, 0.4) * r))
        g = bmesh.ops.create_icosphere(bm, subdivisions=2, radius=r * rnd.uniform(0.55, 0.9))
        for v in g["verts"]:
            v.co += off
            v.co.z *= 0.75
            v.co += Vector((rnd.uniform(-1, 1), rnd.uniform(-1, 1), rnd.uniform(-1, 1))) * 0.12 * r
    bm.to_mesh(me)
    bm.free()
    return me
