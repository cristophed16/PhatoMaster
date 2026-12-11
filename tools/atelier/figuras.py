"""Pose the CC0 MakeHuman muscular proxy into sculptures. Shared by the phase renderer."""
import bpy, math, os
from mathutils import Vector, Matrix

HERE = os.path.dirname(os.path.abspath(__file__))
BODY = os.path.join(os.environ.get('MAKEHUMAN_ASSETS', os.path.join(HERE, 'makehuman')), 'proxymeshes/male_muscle_13290/male_muscle_13290.obj')
Y = -0.3
J = {  # rest-pose joints in mesh units (Z up, front -Y)
    'pelvis': (0, Y, 1.4), 'spine': (0, Y, 3.2), 'chest': (0, Y, 5.9), 'neck': (0, Y, 6.7), 'head': (0, -0.45, 7.5), 'top': (0, -0.45, 9.3),
}
for s, n in ((1, 'R'), (-1, 'L')):
    J['clav' + n] = (0.35 * s, Y, 6.3); J['shoulder' + n] = (1.75 * s, Y, 6.0); J['elbow' + n] = (3.25 * s, -0.25, 4.05)
    J['wrist' + n] = (4.25 * s, -1.9, 2.75); J['tip' + n] = (5.4 * s, -3.1, 1.7)
    J['hip' + n] = (0.95 * s, 0.0, 0.9); J['knee' + n] = (1.6 * s, -0.2, -3.2); J['ankle' + n] = (1.95 * s, 0.05, -7.1); J['toe' + n] = (1.9 * s, -1.5, -7.85)
BONES = [('spine', 'pelvis', 'spine', None), ('chest', 'spine', 'chest', 'spine'), ('neck', 'chest', 'head', 'chest'), ('head', 'head', 'top', 'neck')]
for n in 'RL':
    BONES += [('clav' + n, 'clav' + n, 'shoulder' + n, 'chest'), ('upper' + n, 'shoulder' + n, 'elbow' + n, 'clav' + n),
              ('fore' + n, 'elbow' + n, 'wrist' + n, 'upper' + n), ('hand' + n, 'wrist' + n, 'tip' + n, 'fore' + n),
              ('thigh' + n, 'hip' + n, 'knee' + n, 'spine'), ('shin' + n, 'knee' + n, 'ankle' + n, 'thigh' + n), ('foot' + n, 'ankle' + n, 'toe' + n, 'shin' + n)]
ORDER = [b[0] for b in BONES]


def load_rigged():
    bpy.ops.wm.obj_import(filepath=BODY)
    body = bpy.context.selected_objects[0]; body.name = 'body'
    bpy.context.view_layer.objects.active = body; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    arm = bpy.data.armatures.new('rig'); rig = bpy.data.objects.new('rig', arm); bpy.context.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.mode_set(mode='EDIT')
    for name, h, t, parent in BONES:
        b = arm.edit_bones.new(name); b.head = J[h]; b.tail = J[t]
        if parent: b.parent = arm.edit_bones[parent]
    bpy.ops.object.mode_set(mode='OBJECT')
    bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); rig.select_set(True)
    bpy.context.view_layer.objects.active = rig; bpy.ops.object.parent_set(type='ARMATURE_NAME')
    skin(body)
    return body, rig


def seg_dist(p, a, b):
    ab = b - a; t = max(0.0, min(1.0, (p - a).dot(ab) / ab.length_squared)); return (p - (a + ab * t)).length


def skin(body):
    """Nearest-bone weights, blended only between a bone and its parent or child near the joint."""
    segs = [(n, Vector(J[h]), Vector(J[t]), par) for n, h, t, par in BONES]
    parent = {n: par for n, _, _, par in segs}
    groups = {n: body.vertex_groups.get(n) or body.vertex_groups.new(name=n) for n, *_ in segs}
    mw = body.matrix_world
    for v in body.data.vertices:
        co = mw @ v.co
        torso = abs(co.x) < 1.6 and co.z < 6.6
        d = sorted(((seg_dist(co, a, b), n) for n, a, b, _ in segs if not (torso and n[:-1] in ('upper', 'fore', 'hand'))))
        (d1, n1), (d2, n2) = d[0], d[1]
        if (parent.get(n1) == n2 or parent.get(n2) == n1) and d2 < d1 * 1.5:
            w1, w2 = 1 / max(d1, 1e-4) ** 4, 1 / max(d2, 1e-4) ** 4; s = w1 + w2
            groups[n1].add([v.index], w1 / s, 'REPLACE'); groups[n2].add([v.index], w2 / s, 'REPLACE')
        else:
            groups[n1].add([v.index], 1.0, 'REPLACE')


def aim(rig, name, direction):
    """Rotate a pose bone (world space) so it points along direction."""
    bpy.context.view_layer.update()
    pb = rig.pose.bones[name]
    head = rig.matrix_world @ pb.head; tail = rig.matrix_world @ pb.tail
    rot = (tail - head).normalized().rotation_difference(Vector(direction).normalized())
    m = Matrix.Translation(head) @ rot.to_matrix().to_4x4() @ Matrix.Translation(-head)
    pb.matrix = rig.matrix_world.inverted() @ m @ rig.matrix_world @ pb.matrix


def twist(rig, name, axis, deg):
    bpy.context.view_layer.update()
    pb = rig.pose.bones[name]; head = rig.matrix_world @ pb.head
    m = Matrix.Translation(head) @ Matrix.Rotation(math.radians(deg), 4, Vector(axis)) @ Matrix.Translation(-head)
    pb.matrix = rig.matrix_world.inverted() @ m @ rig.matrix_world @ pb.matrix


def bone_len(rig, name):
    pb = rig.pose.bones[name]; return (pb.tail - pb.head).length


def world(rig, name, end='head'):
    bpy.context.view_layer.update(); pb = rig.pose.bones[name]
    return rig.matrix_world @ (pb.head if end == 'head' else pb.tail)


def reach(rig, upper, fore, target, pole):
    """Two-bone IK: aim upper and fore so the end of fore lands on target."""
    S = world(rig, upper); T = Vector(target); l1 = bone_len(rig, upper); l2 = bone_len(rig, fore)
    d = min((T - S).length, (l1 + l2) * 0.995); u = (T - S).normalized()
    a = (l1 * l1 - l2 * l2 + d * d) / (2 * d); h = math.sqrt(max(l1 * l1 - a * a, 0))
    p = Vector(pole); p = (p - u * p.dot(u)).normalized()
    elbow = S + u * a + p * h
    aim(rig, upper, elbow - S); aim(rig, fore, (S + u * d) - world(rig, fore))


def bake(body, rig):
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action='DESELECT'); body.select_set(True); bpy.context.view_layer.objects.active = body
    for m in list(body.modifiers):
        if m.type == 'ARMATURE': bpy.ops.object.modifier_apply(modifier=m.name)
    body.parent = None; bpy.data.objects.remove(rig)
    return body


def union(a, b):
    # The proxy body is not watertight, so join instead of a boolean; voxel remesh fuses them in the rough phases.
    bpy.ops.object.select_all(action='DESELECT'); a.select_set(True); b.select_set(True)
    bpy.context.view_layer.objects.active = a; bpy.ops.object.join()
    return a


def drape(body, center, radius, below, thick=0.14):
    """Classical hip cloth: a thickened copy of the body around the pelvis, with soft folds."""
    import bmesh
    me = body.data.copy(); cloth = bpy.data.objects.new('drape', me); bpy.context.collection.objects.link(cloth)
    bm = bmesh.new(); bm.from_mesh(me)
    c = Vector(center)
    gone = [v for v in bm.verts if (v.co - c).length > radius or v.co.z > c.z + below[1] or v.co.z < c.z - below[0]]
    bmesh.ops.delete(bm, geom=gone, context='VERTS'); bm.to_mesh(me); bm.free()
    so = cloth.modifiers.new('s', 'SOLIDIFY'); so.thickness = thick; so.offset = 1; so.use_even_offset = True
    sm = cloth.modifiers.new('m', 'SUBSURF'); sm.levels = 2
    sw = cloth.modifiers.new('w', 'SMOOTH'); sw.iterations = 12; sw.factor = 0.8
    t = bpy.data.textures.new('folds', 'WOOD'); t.wood_type = 'BANDNOISE'; t.noise_scale = 0.35; t.turbulence = 6
    dm = cloth.modifiers.new('d', 'DISPLACE'); dm.texture = t; dm.strength = 0.035; dm.direction = 'NORMAL'
    bpy.ops.object.select_all(action='DESELECT'); cloth.select_set(True); bpy.context.view_layer.objects.active = cloth
    for m in ('w', 's', 'm', 'd'): bpy.ops.object.modifier_apply(modifier=m)
    return union(body, cloth)


def fit(o, height, floor=0.14, max_x=1.4, max_y=1.7, center_y=-0.05):
    bpy.context.view_layer.update()
    bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
    lo = Vector([min(v[i] for v in bb) for i in range(3)]); hi = Vector([max(v[i] for v in bb) for i in range(3)])
    d = hi - lo; s = min(height / d.z, max_x / d.x, max_y / d.y)
    o.scale = (s, s, s); bpy.context.view_layer.update()
    bb = [o.matrix_world @ Vector(c) for c in o.bound_box]
    lo = Vector([min(v[i] for v in bb) for i in range(3)]); hi = Vector([max(v[i] for v in bb) for i in range(3)])
    o.location += Vector((-(lo.x + hi.x) / 2, center_y - (lo.y + hi.y) / 2, floor - lo.z))
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=True, scale=True)


def atlas():
    body, rig = load_rigged()
    aim(rig, 'spine', (0, -0.30, 0.95)); aim(rig, 'chest', (0, -0.45, 0.89))
    aim(rig, 'neck', (0, -0.75, 0.66)); aim(rig, 'head', (0, -0.62, 0.78))
    # left leg planted forward, right knee on the ground
    aim(rig, 'thighL', (-0.14, -0.99, 0.02)); aim(rig, 'shinL', (-0.03, -0.12, -1)); aim(rig, 'footL', (-0.05, -1, -0.18))
    aim(rig, 'thighR', (0.10, -0.05, -1)); aim(rig, 'shinR', (0.02, 0.995, -0.08)); aim(rig, 'footR', (0, 0.97, -0.24))
    # arms raised along the sides of the celestial sphere; the sphere is fitted to the palms
    for n, k in (('R', 1), ('L', -1)):
        aim(rig, 'clav' + n, (k * 0.92, 0.12, 0.38))
        aim(rig, 'upper' + n, (k * 0.80, 0.22, 0.56)); aim(rig, 'fore' + n, (-k * 0.05, 0.22, 1)); aim(rig, 'hand' + n, (-k * 0.55, 0.1, 0.85))
    pr = (world(rig, 'handR') + world(rig, 'handR', 'tail')) / 2; pl = (world(rig, 'handL') + world(rig, 'handL', 'tail')) / 2
    R = (pr - pl).length / 2 + 0.05; C = (pr + pl) / 2 + Vector((0, 0.75, 0.1))
    print('SPHERE', R, tuple(C), tuple(pr), tuple(pl))
    P = world(rig, 'spine').copy()
    body = bake(body, rig)
    body = drape(body, P + Vector((0, -0.2, -0.7)), 1.75, (1.9, 0.5))
    bpy.ops.mesh.primitive_uv_sphere_add(radius=R, location=C, segments=128, ring_count=64); sph = bpy.context.active_object
    bpy.ops.object.shade_smooth()
    body = union(body, sph); body.name = 'sculpture'
    fit(body, 3.15, max_x=1.45, max_y=1.75)
    bpy.ops.object.shade_smooth()
    return body
