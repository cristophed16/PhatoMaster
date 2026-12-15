"""Hornea la iluminación de Cycles de la obra final en colores por vértice y exporta la escena
(escultura, losa, pedestal, muro y suelo) + cámaras para la órbita del visor del Museo.
Uso: python bake.py -- <stl> <outdir> <res> <samples> <opts de la obra> <id> <encuadres_json> <caras_obj>
"""
import sys, json, math, os
argv0 = sys.argv[sys.argv.index("--") + 1:]
WID, FRAMES, FACES = argv0[5], json.loads(argv0[6]), int(argv0[7])
sys.argv = sys.argv[:sys.argv.index("--") + 1] + argv0[:5]
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "escena.py")).read())
import numpy as np, struct

o = build("fase5")
head.hide_render = True
# --- geometría de exposición: reduce la escultura y subdivide el escenario plano ---
dec = o.modifiers.new("dec", "DECIMATE"); dec.ratio = min(1.0, FACES / max(1, len(o.data.polygons))); apply_all(o)
bpy.ops.object.shade_smooth()
def tess(obj, cuts):
    bpy.ops.object.select_all(action="DESELECT"); obj.select_set(True); bpy.context.view_layer.objects.active = obj
    apply_all(obj); bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.subdivide(number_cuts=cuts); bpy.ops.object.mode_set(mode="OBJECT")
    es = obj.modifiers.new("es", "EDGE_SPLIT"); es.split_angle = math.radians(30); apply_all(obj)
# muro y suelo: sustituye los planos de 30 m por planos de 9 m subdivididos (el resto no se ve)
for pl, loc, rot in ((floor, (0, 0.5, -1.1), (0, 0, 0)), (wall, (0, 3.0, 1.4), (math.radians(90), 0, 0))):
    pl.scale = (0.3, 0.3, 0.3); pl.location = loc; tess(pl, 110)
tess(ped, 24); tess(cap, 30)
objs = [o, cap, ped, floor, wall]
# --- horneado DIFUSO (directo + indirecto + color, incluye subsuperficie) a color por vértice ---
sc.cycles.samples = SAMPLES
for ob in objs:
    ca = ob.data.color_attributes.new("rad", "FLOAT_COLOR", "POINT"); ob.data.color_attributes.active_color = ca
bpy.ops.object.select_all(action="DESELECT")
for ob in objs: ob.select_set(True)
bpy.context.view_layer.objects.active = o
bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT", "COLOR"}, target="VERTEX_COLORS")
print("BAKED", flush=True)
# --- brillo de la piedra del escenario (muro, suelo, pedestal y losa oscuros: su reflejo especular pesa) ---
SCN = [cap, ped, floor, wall]
for ob in SCN:
    ca = ob.data.color_attributes.new("gl", "FLOAT_COLOR", "POINT"); ob.data.color_attributes.active_color = ca
bpy.ops.object.select_all(action="DESELECT")
for ob in SCN: ob.select_set(True)
bpy.context.view_layer.objects.active = wall
bpy.ops.object.bake(type="GLOSSY", pass_filter={"DIRECT", "INDIRECT", "COLOR"}, target="VERTEX_COLORS")
for ob in SCN:
    n4 = len(ob.data.vertices) * 4
    a = np.empty(n4, np.float32); ob.data.color_attributes["rad"].data.foreach_get("color", a)
    g = np.empty(n4, np.float32); ob.data.color_attributes["gl"].data.foreach_get("color", g)
    a[0::4] += g[0::4]; a[1::4] += g[1::4]; a[2::4] += g[2::4]
    ob.data.color_attributes["rad"].data.foreach_set("color", a)
print("GLOSSY", flush=True)
# --- visibilidad de las luces clave y contraluz (para el brillo especular en tiempo real) ---
LIGHTS = {l.name: l for l in sc.objects if l.type == "LIGHT"}
SPEC = ["clave", "contra"]
vis = {}
for ln in SPEC:
    for n2, l in LIGHTS.items(): l.hide_render = (n2 != ln)
    ca = o.data.color_attributes.new("v_" + ln, "FLOAT_COLOR", "POINT"); o.data.color_attributes.active_color = ca
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    sc.cycles.samples = max(16, SAMPLES // 4)
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT"}, target="VERTEX_COLORS")
    a = np.empty(len(o.data.vertices) * 4, np.float32); ca.data.foreach_get("color", a); vis[ln] = a.reshape(-1, 4)[:, :3].mean(1)
for l in LIGHTS.values(): l.hide_render = False
print("VIS", flush=True)

# --- exportación glTF (una malla, coordenadas de Blender; Z arriba) ---
P, N, C, I, V = [], [], [], [], []
off = 0
for ob in objs:
    me = ob.data; me.calc_loop_triangles()
    nv = len(me.vertices)
    co = np.empty(nv * 3, np.float32); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
    co = (np.array(ob.matrix_world)[:3, :3] @ co.T).T + np.array(ob.matrix_world)[:3, 3]
    nr = np.empty(nv * 3, np.float32); me.vertex_normals.foreach_get("vector", nr); nr = nr.reshape(-1, 3)
    cl = np.empty(nv * 4, np.float32); me.color_attributes["rad"].data.foreach_get("color", cl); cl = cl.reshape(-1, 4)[:, :3]
    tri = np.empty(len(me.loop_triangles) * 3, np.int32); me.loop_triangles.foreach_get("vertices", tri)
    vv = np.zeros((nv, 3), np.float32)
    if ob is o:
        ed = np.empty(len(me.edges) * 2, np.int32); me.edges.foreach_get("vertices", ed); ed = ed.reshape(-1, 2)
        def smooth(x, it):
            for _ in range(it):
                acc = np.zeros_like(x); cnt = np.zeros(len(x), np.float32)
                np.add.at(acc, ed[:, 0], x[ed[:, 1]]); np.add.at(acc, ed[:, 1], x[ed[:, 0]])
                np.add.at(cnt, ed[:, 0], 1); np.add.at(cnt, ed[:, 1], 1)
                x = 0.5 * x + 0.5 * acc / np.maximum(cnt, 1)[:, None]
            return x
        cl = smooth(cl, 2)
        # visibilidad = directo horneado / irradiancia analítica sin sombras (luz como punto)
        for j, ln in enumerate(SPEC):
            l = LIGHTS[ln]; lp = np.array(l.matrix_world.translation); ln_ = np.array(l.matrix_world.to_3x3() @ Vector((0, 0, -1)))
            dv = lp - co; r2 = (dv * dv).sum(1); dn = dv / np.sqrt(r2)[:, None]
            cosn = np.clip((dn * nr).sum(1), 0, 1); cosl = np.clip(-(dn * ln_).sum(1), 0, 1)
            E = (l.data.energy / (math.pi * l.data.size ** 2)) * l.data.size ** 2 * cosl * cosn / r2 / math.pi
            ratio = vis[ln] / np.maximum(E, 1e-6)
            ref = np.percentile(ratio[cosn > 0.5], 90) if (cosn > 0.5).any() else 1.0
            vv[:, j] = smooth(np.clip(ratio / max(ref, 1e-6), 0, 1)[:, None] * (cosn > 0.02)[:, None], 1)[:, 0]
    V.append(vv)
    P.append(co.astype(np.float32)); N.append(nr); C.append(cl); I.append(tri + off); off += nv
P, N, C, I, V = np.concatenate(P), np.concatenate(N), np.concatenate(C), np.concatenate(I).astype(np.uint32), np.concatenate(V)
scale = float(np.percentile(C.max(1), 99.9)) or 1.0
Cn = np.clip(C / scale, 0, 1).astype(np.float32)
def pad(b): return b + b"\0" * ((4 - len(b) % 4) % 4)
blobs = [P.tobytes(), N.astype(np.float32).tobytes(), Cn.tobytes(), V.astype(np.float32).tobytes(), I.tobytes()]
views, acc, buf = [], [], b""
for k, b in enumerate(blobs):
    views.append({"buffer": 0, "byteOffset": len(buf), "byteLength": len(b), **({"target": 34963} if k == 4 else {"target": 34962})}); buf += pad(b)
acc = [
 {"bufferView": 0, "componentType": 5126, "count": len(P), "type": "VEC3", "min": P.min(0).tolist(), "max": P.max(0).tolist()},
 {"bufferView": 1, "componentType": 5126, "count": len(P), "type": "VEC3"},
 {"bufferView": 2, "componentType": 5126, "count": len(P), "type": "VEC3"},
 {"bufferView": 3, "componentType": 5126, "count": len(P), "type": "VEC3"},
 {"bufferView": 4, "componentType": 5125, "count": len(I), "type": "SCALAR"}]
gl = {"asset": {"version": "2.0", "generator": "PathoMaster Atelier"}, "scene": 0, "scenes": [{"nodes": [0]}], "nodes": [{"mesh": 0, "name": WID}],
 "meshes": [{"primitives": [{"attributes": {"POSITION": 0, "NORMAL": 1, "COLOR_0": 2, "COLOR_1": 3}, "indices": 4}]}],
 "accessors": acc, "bufferViews": views, "buffers": [{"byteLength": len(buf)}],
 "extras": {"radianceScale": scale}}
js = pad(json.dumps(gl).encode()).replace(b"\0", b" ")
glb = struct.pack("<III", 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(buf)) + struct.pack("<II", len(js), 0x4E4F534A) + js + struct.pack("<II", len(buf), 0x004E4942) + buf
open(os.path.join(OUT, WID + ".glb"), "wb").write(glb)

# --- cámaras: mismas que los renders (lente 78 mm, sensor 36 mm, misma dirección) ---
cams = {}
for fname, f in FRAMES.items():
    tz, fh, asp, el = f["tz"], f["fh"], f["asp"], f["el"]
    t = Vector((0, 0, tz)); d = Vector((-1.05, -3.6, el)).normalized()
    hf = math.atan(18.0 / LENS) if asp >= 1 else math.atan(18.0 / LENS * asp)
    dist = (fh / 2) / math.tan(hf)
    cams[fname] = {"target": list(t), "dir": list(d), "dist": dist, "fovY": math.degrees(2 * hf), "asp": asp}
lights = []
for ln in SPEC:
    l = LIGHTS[ln]
    lights.append({"name": ln, "pos": list(l.matrix_world.translation), "normal": list(l.matrix_world.to_3x3() @ Vector((0, 0, -1))),
                   "size": l.data.size, "radiance": [c * l.data.energy / (math.pi * l.data.size ** 2) for c in l.data.color]})
json.dump({"id": WID, "radianceScale": scale, "lights": lights, "cameras": cams, "vertices": int(len(P)), "triangles": int(len(I) // 3)}, open(os.path.join(OUT, WID + ".json"), "w"), indent=1)
print("EXPORTED", len(P), len(I) // 3, scale, flush=True)
