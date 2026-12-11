"""Atelier pipeline prototype: one master sculpture (Atlas), five phases derived from it,
three conservation states. Same camera, pedestal and lighting for every render.
Usage: python atlas.py <outdir> [samples]"""
import bpy, math, sys, os
from mathutils import Vector

TRANSP = os.environ.get('TRANSP') == '1'
OUT = sys.argv[1]; SAMPLES = int(sys.argv[2]) if len(sys.argv) > 2 else 64
os.makedirs(OUT, exist_ok=True)

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)

def bone(mb, a, b, ra, rb, step=0.45):
    a, b = Vector(a), Vector(b)
    n = max(2, int((b - a).length / (min(ra, rb) * step)) + 1)
    for i in range(n):
        t = i / (n - 1)
        e = mb.elements.new(); e.co = a.lerp(b, t); e.radius = ra + (rb - ra) * t

def blob(mb, p, r, stiff=2.0):
    e = mb.elements.new(); e.co = Vector(p); e.radius = r; e.stiffness = stiff

def make_atlas():
    mb = bpy.data.metaballs.new('atlas'); mb.resolution = 0.018; mb.render_resolution = 0.018; mb.threshold = 0.6
    ob = bpy.data.objects.new('atlas', mb); bpy.context.collection.objects.link(ob)
    S = lambda x, y, z: (x, y, z)
    # torso, slightly bent forward under the weight
    bone(mb, S(0, 0.02, 0.95), S(0, -0.02, 1.25), 0.27, 0.29)
    bone(mb, S(0, -0.02, 1.25), S(0, 0.0, 1.52), 0.27, 0.30)
    blob(mb, S(0, -0.10, 1.42), 0.25)                                              # chest mass
    blob(mb, S(0, 0.12, 1.42), 0.22)                                               # back
    blob(mb, S(-0.12, 0.12, 0.92), 0.17); blob(mb, S(0.12, 0.12, 0.92), 0.17)      # glutes
    # neck and bowed head
    bone(mb, S(0, -0.02, 1.62), S(0, -0.12, 1.72), 0.10, 0.09)
    blob(mb, S(0, -0.20, 1.76), 0.14, 2.4)
    blob(mb, S(0, -0.27, 1.70), 0.07)                                              # jaw / beard
    # shoulders and raised arms
    for s in (-1, 1):
        blob(mb, S(0.30 * s, 0.0, 1.60), 0.15)                                      # deltoid
        bone(mb, S(0.30 * s, 0.0, 1.62), S(0.50 * s, 0.05, 1.95), 0.14, 0.11)       # upper arm
        bone(mb, S(0.50 * s, 0.05, 1.95), S(0.38 * s, 0.10, 2.22), 0.11, 0.085)      # forearm
        blob(mb, S(0.36 * s, 0.12, 2.27), 0.075)                                    # hand on the sphere
    # legs: left foot planted forward, right knee on the ground
    bone(mb, S(-0.15, 0.0, 0.92), S(-0.20, -0.60, 0.98), 0.19, 0.13)
    bone(mb, S(-0.20, -0.60, 0.98), S(-0.20, -0.62, 0.24), 0.13, 0.085)
    blob(mb, S(-0.20, -0.55, 0.62), 0.10)                                           # calf
    bone(mb, S(-0.20, -0.62, 0.20), S(-0.20, -0.80, 0.16), 0.07, 0.06)              # foot
    bone(mb, S(0.15, 0.0, 0.92), S(0.21, -0.12, 0.22), 0.19, 0.12)
    bone(mb, S(0.21, -0.12, 0.20), S(0.21, 0.48, 0.17), 0.09, 0.065)
    blob(mb, S(0.21, 0.12, 0.26), 0.10)
    bone(mb, S(0.21, 0.48, 0.18), S(0.21, 0.60, 0.28), 0.06, 0.05)
    bpy.context.view_layer.objects.active = ob; ob.select_set(True)
    bpy.ops.object.convert(target='MESH')
    body = bpy.context.active_object
    # celestial sphere resting on shoulders and hands
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.50, location=(0, 0.16, 2.42), segments=96, ring_count=48)
    sph = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    # union body + sphere into one stone
    m = body.modifiers.new('u', 'BOOLEAN'); m.operation = 'UNION'; m.object = sph; m.solver = 'EXACT'
    bpy.context.view_layer.objects.active = body; bpy.ops.object.modifier_apply(modifier='u')
    bpy.data.objects.remove(sph)
    return body

def stone_mat(name, base, rough, dust=0.0, chips=0.0):
    mat = bpy.data.materials.new(name); mat.use_nodes = True
    nt = mat.node_tree; N = nt.nodes; L = nt.links
    bsdf = N['Principled BSDF']
    bsdf.inputs['Subsurface Weight'].default_value = 0.12
    bsdf.inputs['Subsurface Radius'].default_value = (0.05, 0.04, 0.03)
    noise = N.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value = 7; noise.inputs['Detail'].default_value = 8
    vein = N.new('ShaderNodeValToRGB'); vein.color_ramp.elements[0].position = 0.45; vein.color_ramp.elements[1].position = 0.62
    vein.color_ramp.elements[0].color = (*base, 1); vein.color_ramp.elements[1].color = (base[0] * .86, base[1] * .85, base[2] * .84, 1)
    L.new(noise.outputs['Fac'], vein.inputs['Fac'])
    col = vein.outputs['Color']
    r = N.new('ShaderNodeValue'); r.outputs[0].default_value = rough; rough_out = r.outputs[0]
    if dust > 0:
        geo = N.new('ShaderNodeNewGeometry'); sep = N.new('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'], sep.inputs[0])
        up = N.new('ShaderNodeMapRange'); up.inputs['From Min'].default_value = 0.05; up.inputs['From Max'].default_value = 0.9
        L.new(sep.outputs['Z'], up.inputs['Value'])
        dn = N.new('ShaderNodeTexNoise'); dn.inputs['Scale'].default_value = 22; dn.inputs['Detail'].default_value = 6
        mix = N.new('ShaderNodeMath'); mix.operation = 'MULTIPLY'; L.new(up.outputs[0], mix.inputs[0]); L.new(dn.outputs['Fac'], mix.inputs[1])
        k = N.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; k.use_clamp = True; L.new(mix.outputs[0], k.inputs[0]); k.inputs[1].default_value = dust * 2.2
        flat = N.new('ShaderNodeMath'); flat.operation = 'ADD'; flat.use_clamp = True; L.new(k.outputs[0], flat.inputs[0]); flat.inputs[1].default_value = dust * 0.25
        cm = N.new('ShaderNodeMix'); cm.data_type = 'RGBA'; L.new(flat.outputs[0], cm.inputs['Factor'])
        L.new(col, cm.inputs['A']); cm.inputs['B'].default_value = (0.47, 0.42, 0.35, 1); col = cm.outputs['Result']
        rm = N.new('ShaderNodeMapRange'); L.new(flat.outputs[0], rm.inputs['Value']); rm.inputs['To Min'].default_value = rough; rm.inputs['To Max'].default_value = 0.95
        rough_out = rm.outputs[0]
    L.new(col, bsdf.inputs['Base Color']); L.new(rough_out, bsdf.inputs['Roughness'])
    return mat

def pedestal(mat):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.05, -0.17)); p = bpy.context.active_object
    p.scale = (1.45, 1.75, 0.5); bv = p.modifiers.new('b', 'BEVEL'); bv.width = 0.03; bv.segments = 3
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.05, 0.11)); t = bpy.context.active_object
    t.scale = (1.55, 1.85, 0.06); bv = t.modifiers.new('b', 'BEVEL'); bv.width = 0.02; bv.segments = 3
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.05, -0.45)); f = bpy.context.active_object
    f.scale = (1.62, 1.92, 0.08); bv = f.modifiers.new('b', 'BEVEL'); bv.width = 0.02; bv.segments = 3
    for o in (p, t, f): o.data.materials.append(mat)

def stage(dark):
    w = bpy.data.worlds.new('w'); bpy.context.scene.world = w; w.use_nodes = True
    bg = w.node_tree.nodes['Background']; bg.inputs['Color'].default_value = (0.012, 0.011, 0.012, 1) if dark else (0.06, 0.055, 0.05, 1)
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, -0.49)); floor = bpy.context.active_object
    bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 4.5, 6), rotation=(math.pi / 2, 0, 0)); wall = bpy.context.active_object
    wm = bpy.data.materials.new('wall'); wm.use_nodes = True
    wb = wm.node_tree.nodes['Principled BSDF']
    wb.inputs['Base Color'].default_value = (0.035, 0.032, 0.03, 1) if dark else (0.33, 0.29, 0.25, 1); wb.inputs['Roughness'].default_value = 0.9
    for o in (floor, wall): o.data.materials.append(wm)
    if TRANSP:
        floor.is_shadow_catcher = True; bpy.data.objects.remove(wall)
    def light(kind, loc, energy, color, size, rot=None):
        d = bpy.data.lights.new(kind, kind); d.energy = energy; d.color = color
        if kind == 'AREA': d.size = size
        if kind == 'SPOT': d.spot_size = size; d.spot_blend = 0.6; d.shadow_soft_size = 0.4
        o = bpy.data.objects.new(kind, d); bpy.context.collection.objects.link(o); o.location = loc
        tgt = Vector((0, 0, 1.2)); o.rotation_euler = (tgt - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    light('SPOT', (-3.2, -3.4, 5.6), 2300 if dark else 1600, (1.0, 0.86, 0.68), math.radians(38))  # warm museum key
    light('AREA', (3.4, 2.6, 3.2), 260, (0.62, 0.72, 1.0), 2.5)                                      # cool rim
    light('AREA', (2.5, -4.2, 1.2), 50 if dark else 120, (1, 0.95, 0.9), 4)                           # fill

def camera():
    c = bpy.data.cameras.new('c'); c.lens = 58; o = bpy.data.objects.new('c', c); bpy.context.collection.objects.link(o)
    o.location = (3.15, -6.35, 2.05); tgt = Vector((0, 0, 1.12))
    o.rotation_euler = (tgt - o.location).to_track_quat('-Z', 'Y').to_euler(); bpy.context.scene.camera = o

def render(path):
    s = bpy.context.scene; s.render.engine = 'CYCLES'; s.cycles.samples = SAMPLES; s.cycles.use_denoising = True
    s.cycles.device = 'CPU'; s.render.resolution_x = 640; s.render.resolution_y = 800; s.render.film_transparent = TRANSP
    s.view_settings.view_transform = 'AgX'; s.view_settings.look = 'AgX - Medium High Contrast'
    s.render.filepath = path; bpy.ops.render.render(write_still=True)

def remesh(o, size, mode='VOXEL'):
    m = o.modifiers.new('r', 'REMESH'); m.mode = mode
    if mode == 'VOXEL': m.voxel_size = size
    else: m.octree_depth = size; m.use_remove_disconnected = False
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='r')

def displace(o, kind, scale, strength, subdiv=0):
    if subdiv:
        sm = o.modifiers.new('s', 'SUBSURF'); sm.levels = subdiv; sm.render_levels = subdiv
        bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='s')
    t = bpy.data.textures.new(kind, kind)
    if kind == 'VORONOI': t.noise_scale = scale; t.distance_metric = 'DISTANCE'
    else: t.noise_scale = scale
    m = o.modifiers.new('d', 'DISPLACE'); m.texture = t; m.strength = strength; m.mid_level = 0.5
    bpy.context.view_layer.objects.active = o; bpy.ops.object.modifier_apply(modifier='d')

def block_box(o, z_top=None, pad=0.05):
    bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
    lo = Vector((min(v.x for v in bb), min(v.y for v in bb), max(0.12, min(v.z for v in bb))))
    hi = Vector((max(v.x for v in bb), max(v.y for v in bb), max(v.z for v in bb)))
    if z_top is not None: hi.z = z_top
    c = (lo + hi) / 2; d = hi - lo
    bpy.ops.mesh.primitive_cube_add(size=1, location=(c.x, c.y, (lo.z + hi.z) / 2 + pad / 2))
    b = bpy.context.active_object; b.scale = (d.x + pad * 2, d.y + pad * 2, (hi.z - lo.z) + pad)
    bpy.ops.object.transform_apply(scale=True)
    return b

PHASES = {
    1: dict(name='bloque',    base=(0.78, 0.75, 0.70), rough=0.85),
    2: dict(name='silueta',   base=(0.80, 0.77, 0.72), rough=0.8),
    3: dict(name='tallado',   base=(0.84, 0.81, 0.76), rough=0.62),
    4: dict(name='refinado',  base=(0.88, 0.86, 0.82), rough=0.42),
    5: dict(name='final',     base=(0.86, 0.84, 0.81), rough=0.24),
}

def build(phase=5, dust=0.0, dark=False):
    reset(); stage(dark); camera()
    ped = stone_mat('ped', (0.55, 0.52, 0.49), 0.5); pedestal(ped)
    fig = make_atlas()
    spec = PHASES[phase]
    if phase == 1:
        b = block_box(fig, pad=0.08); bpy.data.objects.remove(fig); fig = b
        sm = fig.modifiers.new('s', 'SUBSURF'); sm.levels = 4; sm.subdivision_type = 'SIMPLE'
        bpy.context.view_layer.objects.active = fig; bpy.ops.object.modifier_apply(modifier='s')
        displace(fig, 'CLOUDS', 0.35, 0.05)
    elif phase == 2:
        remesh(fig, 0.055); bpy.ops.object.shade_flat()
        b = block_box(fig, z_top=0.85, pad=0.06)
        m = fig.modifiers.new('u', 'BOOLEAN'); m.operation = 'UNION'; m.object = b; m.solver = 'EXACT'
        bpy.context.view_layer.objects.active = fig; bpy.ops.object.modifier_apply(modifier='u'); bpy.data.objects.remove(b)
        bpy.ops.object.shade_flat()
    elif phase == 3:
        remesh(fig, 0.04); displace(fig, 'VORONOI', 0.06, 0.018, subdiv=1); bpy.ops.object.shade_smooth()
    elif phase == 4:
        remesh(fig, 0.018); displace(fig, 'CLOUDS', 0.05, 0.004); bpy.ops.object.shade_smooth()
    else:
        sm = fig.modifiers.new('s', 'SUBSURF'); sm.levels = 1
        bpy.ops.object.shade_smooth()
    fig.data.materials.clear(); fig.data.materials.append(stone_mat('fig', spec['base'], spec['rough'], dust=dust))
    return fig

if __name__ == '__main__':
    jobs = sys.argv[3].split(',') if len(sys.argv) > 3 else ['p1', 'p2', 'p3', 'p4', 'p5', 'c2', 'c3', 'd5']
    for j in jobs:
        if j.startswith('p'): build(int(j[1])); render(f'{OUT}/atlas-fase{j[1]}.png')
        elif j == 'c2': build(5, dust=0.35); render(f'{OUT}/atlas-limpieza.png')
        elif j == 'c3': build(5, dust=0.75); render(f'{OUT}/atlas-restauracion.png')
        elif j == 'd5': build(5, dark=True); render(f'{OUT}/atlas-final-oscuro.png')
