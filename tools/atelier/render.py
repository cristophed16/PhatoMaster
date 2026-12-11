"""Atelier — prueba de producción: cinco fases + tres estados de conservación
a partir de un único escaneo (misma cámara, pedestal y luz en todas las imágenes).
Uso: blender -b -P render.py -- <stl> <outdir> <variants,coma> <res_x> <samples>
"""
import bpy, sys, math, os
from mathutils import Vector

argv = sys.argv[sys.argv.index("--") + 1:]
STL, OUT, VARIANTS, RES, SAMPLES = argv[0], argv[1], argv[2].split(","), int(argv[3]), int(argv[4])
# Encuadre: "tz=0.4,fh=1.78,asp=1.25,el=0.55,name=david,tag=" (centro vertical, altura encuadrada,
# proporción alto/ancho, elevación relativa de la cámara, nombre de la obra, sufijo del encuadre)
FR = dict(tz=0.40, fh=1.78, asp=1.25, el=0.55, name="david", tag="", rz=0.0, sink=0.0, rx=0.0, ry=0.0, pre=1.0, vox=1.0, bz2=0.93, v0=0.006, s2=55, plain=0.0)
for kv in (argv[5].split(",") if len(argv) > 5 else []):
    k, v = kv.split("="); FR[k] = v if k in ("name", "tag") else float(v)
os.makedirs(OUT, exist_ok=True)

# ---------- escena limpia ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.engine = "CYCLES"
sc.cycles.device = "CPU"
sc.cycles.samples = SAMPLES
sc.cycles.sample_clamp_indirect = 3.0
sc.cycles.use_denoising = True
try:
    sc.cycles.denoiser = "OPENIMAGEDENOISE"
except Exception:
    pass
sc.render.resolution_x = RES
sc.render.resolution_y = int(RES * FR["asp"])
sc.render.film_transparent = False
sc.view_settings.exposure = -1.6
sc.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in sc.view_settings.bl_rna.properties["view_transform"].enum_items] else "Filmic"
try:
    sc.view_settings.look = "AgX - Medium High Contrast"
except Exception:
    pass

# ---------- importar y normalizar ----------
try:
    bpy.ops.wm.stl_import(filepath=STL)
except Exception:
    bpy.ops.preferences.addon_enable(module="io_mesh_stl")
    bpy.ops.import_mesh.stl(filepath=STL)
head = bpy.context.selected_objects[0]
head.name = "obra"
bpy.context.view_layer.objects.active = head
from mathutils import Matrix
head.data = head.data.copy()
head.data.transform(head.matrix_world); head.matrix_world = Matrix.Identity(4)
head.data.transform(Matrix.Rotation(math.radians(FR["rz"]), 4, "Z") @ Matrix.Rotation(math.radians(FR["ry"]), 4, "Y") @ Matrix.Rotation(math.radians(FR["rx"]), 4, "X"))  # poner de pie y orientar el rostro hacia -Y
import numpy as _np
_co = _np.empty(len(head.data.vertices) * 3, dtype=_np.float32); head.data.vertices.foreach_get("co", _co)
_co = _co.reshape(-1, 3); _lo, _hi = _co.min(0), _co.max(0)
mn = Vector(_lo.tolist()); mx = Vector(_hi.tolist())
s = 1.0 / (mx.z - mn.z)
head.data.transform(Matrix.Translation((-(mn.x + mx.x) / 2 * s, -(mn.y + mx.y) / 2 * s, -mn.z * s - FR["sink"])) @ Matrix.Scale(s, 4))
bpy.ops.object.shade_smooth()
HX, HY = (mx.x - mn.x) * s / 2, (mx.y - mn.y) * s / 2  # semiejes en metros

# ---------- materiales ----------
def node_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    nt.links.new(bsdf.outputs[0], out.inputs[0])
    return m, nt, bsdf

def marble(name, rough, chisel=0.0, matte_patches=0.0, dust=0.0, base=(0.85, 0.82, 0.76), polish=False, veins=False):
    m, nt, b = node_mat(name)
    N, L = nt.nodes, nt.links
    tc = N.new("ShaderNodeTexCoord")
    # vetas suaves
    noise = N.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 1.6
    noise.inputs["Detail"].default_value = 3; noise.inputs["Distortion"].default_value = 2.5
    L.new(tc.outputs["Object"], noise.inputs["Vector"])
    ramp = N.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.45; ramp.color_ramp.elements[0].color = (base[0]*0.86, base[1]*0.85, base[2]*0.84, 1)
    ramp.color_ramp.elements[1].position = 0.62; ramp.color_ramp.elements[1].color = (*base, 1)
    L.new(noise.outputs["Fac"], ramp.inputs["Fac"])
    color_out = ramp.outputs["Color"]
    if veins:  # vetas grises finas y difusas de Carrara
        vn = N.new("ShaderNodeTexNoise"); vn.inputs["Scale"].default_value = 1.1
        vn.inputs["Detail"].default_value = 2; vn.inputs["Distortion"].default_value = 2.5
        L.new(tc.outputs["Object"], vn.inputs["Vector"])
        vr = N.new("ShaderNodeValToRGB"); e = vr.color_ramp.elements
        e[0].position = 0.43; e[0].color = (*base, 1); e[1].position = 0.57; e[1].color = (*base, 1)
        mid = e.new(0.5); mid.color = (base[0]*0.93, base[1]*0.93, base[2]*0.945, 1)
        L.new(vn.outputs["Fac"], vr.inputs["Fac"]); color_out = vr.outputs["Color"]
    rough_val = N.new("ShaderNodeValue"); rough_val.outputs[0].default_value = rough
    rough_out = rough_val.outputs[0]
    # zonas sin pulir (fase IV)
    if matte_patches > 0:
        pn = N.new("ShaderNodeTexNoise"); pn.inputs["Scale"].default_value = 6.0; pn.inputs["Detail"].default_value = 4
        L.new(tc.outputs["Object"], pn.inputs["Vector"])
        pr = N.new("ShaderNodeMapRange"); pr.inputs["From Min"].default_value = 0.5; pr.inputs["From Max"].default_value = 0.6
        pr.inputs["To Min"].default_value = rough; pr.inputs["To Max"].default_value = rough + matte_patches
        L.new(pn.outputs["Fac"], pr.inputs["Value"]); rough_out = pr.outputs["Result"]
    # marcas de cincel (bump)
    if chisel > 0:
        vor = N.new("ShaderNodeTexVoronoi"); vor.feature = "DISTANCE_TO_EDGE"; vor.inputs["Scale"].default_value = 38.0
        L.new(tc.outputs["Object"], vor.inputs["Vector"])
        vor.inputs["Scale"].default_value = 22.0
        sm = N.new("ShaderNodeMath"); sm.operation = "SMOOTH_MIN"; sm.inputs[1].default_value = 0.25; sm.inputs[2].default_value = 0.15
        L.new(vor.outputs["Distance"], sm.inputs[0]); mix = sm
        bump = N.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = chisel; bump.inputs["Distance"].default_value = 0.004
        L.new(mix.outputs[0], bump.inputs["Height"]); L.new(bump.outputs["Normal"], b.inputs["Normal"])
    # polvo: superficies orientadas hacia arriba + cavidades, modulado por ruido
    if dust > 0:
        geo = N.new("ShaderNodeNewGeometry")
        sep = N.new("ShaderNodeSeparateXYZ"); L.new(geo.outputs["Normal"], sep.inputs[0])
        up = N.new("ShaderNodeMapRange"); up.inputs["From Min"].default_value = 0.05; up.inputs["From Max"].default_value = 0.85
        L.new(sep.outputs["Z"], up.inputs["Value"])
        ao = N.new("ShaderNodeAmbientOcclusion"); ao.inputs["Distance"].default_value = 0.03
        inv = N.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1.0
        L.new(ao.outputs["AO"], inv.inputs[1])
        cav = N.new("ShaderNodeMath"); cav.operation = "MULTIPLY"; cav.inputs[1].default_value = 1.6
        L.new(inv.outputs[0], cav.inputs[0])
        dn = N.new("ShaderNodeTexNoise"); dn.inputs["Scale"].default_value = 55.0; dn.inputs["Detail"].default_value = 8
        L.new(tc.outputs["Object"], dn.inputs["Vector"])
        dr = N.new("ShaderNodeMapRange"); dr.inputs["From Min"].default_value = 0.35; dr.inputs["From Max"].default_value = 0.65
        L.new(dn.outputs["Fac"], dr.inputs["Value"])
        add = N.new("ShaderNodeMath"); add.operation = "ADD"
        L.new(up.outputs["Result"], add.inputs[0]); L.new(cav.outputs[0], add.inputs[1])
        mul = N.new("ShaderNodeMath"); mul.operation = "MULTIPLY"
        L.new(add.outputs[0], mul.inputs[0]); L.new(dr.outputs["Result"], mul.inputs[1])
        amt = N.new("ShaderNodeMath"); amt.operation = "MULTIPLY"; amt.use_clamp = True; amt.inputs[1].default_value = dust
        L.new(mul.outputs[0], amt.inputs[0])
        # ligera opacidad general
        film = N.new("ShaderNodeMath"); film.operation = "ADD"; film.use_clamp = True; film.inputs[1].default_value = 0.22 * dust
        L.new(amt.outputs[0], film.inputs[0])
        cmix = N.new("ShaderNodeMix"); cmix.data_type = "RGBA"
        cmix.inputs["B"].default_value = (0.40, 0.34, 0.26, 1)
        L.new(film.outputs[0], cmix.inputs["Factor"]); L.new(color_out, cmix.inputs["A"])
        color_out = cmix.outputs["Result"]
        rmix = N.new("ShaderNodeMix"); rmix.data_type = "FLOAT"; rmix.inputs["B"].default_value = 0.95
        L.new(film.outputs[0], rmix.inputs["Factor"]); L.new(rough_out, rmix.inputs["A"])
        rough_out = rmix.outputs["Result"]
    L.new(color_out, b.inputs["Base Color"])
    L.new(rough_out, b.inputs["Roughness"])
    b.inputs["Subsurface Weight"].default_value = 0.4
    b.inputs["Subsurface Radius"].default_value = (1.0, 0.75, 0.55)
    b.inputs["Subsurface Scale"].default_value = 0.012
    b.inputs["Specular IOR Level"].default_value = 0.35
    if polish:  # mármol pulido: capa de brillo fina y subsuperficie más translúcida
        b.inputs["Coat Weight"].default_value = 0.12
        b.inputs["Coat Roughness"].default_value = 0.25
        b.inputs["Subsurface Weight"].default_value = 0.45
        b.inputs["Subsurface Radius"].default_value = (1.0, 0.92, 0.85)
    return m

def flat(name, color, rough):
    m, nt, b = node_mat(name)
    b.inputs["Base Color"].default_value = (*color, 1); b.inputs["Roughness"].default_value = rough
    return m

# ---------- escenario (idéntico en todas las variantes) ----------
PW = max(HX, HY) * 2 + 0.16
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.601)); ped = bpy.context.object
ped.scale = (PW, PW, 1.1); ped.name = "pedestal"
bv = ped.modifiers.new("bevel", "BEVEL"); bv.width = 0.012; bv.segments = 3
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.025)); cap = bpy.context.object
cap.scale = (PW + 0.06, PW + 0.06, 0.05); cap.name = "losa"
bv = cap.modifiers.new("bevel", "BEVEL"); bv.width = 0.01; bv.segments = 3
stone = flat("pedestal", (0.11, 0.105, 0.10), 0.55)
ped.data.materials.append(stone); cap.data.materials.append(stone)
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 0, -1.1)); floor = bpy.context.object
floor.data.materials.append(flat("suelo", (0.035, 0.033, 0.032), 0.4))
bpy.ops.mesh.primitive_plane_add(size=30, location=(0, 3.0, 2), rotation=(math.radians(90), 0, 0)); wall = bpy.context.object
wall.data.materials.append(flat("muro", (0.06, 0.058, 0.056), 0.9))

world = bpy.data.worlds.new("w"); sc.world = world; world.use_nodes = True
world.node_tree.nodes["Background"].inputs[0].default_value = (0.004, 0.004, 0.005, 1)

def area(name, loc, energy, size, color, target=(0, 0, 0.5)):
    bpy.ops.object.light_add(type="AREA", location=loc); l = bpy.context.object; l.name = name
    l.data.energy = energy; l.data.size = size; l.data.color = color
    d = Vector(target) - Vector(loc); l.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    return l
area("clave", (-2.2, -2.4, 2.8), 650, 1.6, (1.0, 0.93, 0.84))
area("contra", (2.0, 1.6, 2.2), 420, 1.0, (0.80, 0.87, 1.0))
area("relleno", (2.4, -2.6, 0.6), 35, 3.0, (0.9, 0.92, 1.0))
bpy.ops.object.light_add(type="SPOT", location=(0, 1.2, 3.6)); sp = bpy.context.object
sp.data.energy = 500; sp.data.spot_size = math.radians(40); sp.data.spot_blend = 1.0
sp.rotation_euler = (Vector((0, 3.0, 0.6)) - sp.location).to_track_quat("-Z", "Y").to_euler()

LENS = 78
tgt = Vector((0, 0, FR["tz"]))
dirv = Vector((-1.05, -3.6, FR["el"])).normalized()   # misma orientación en todas las obras
half_fov = math.atan(18.0 / LENS) if FR["asp"] >= 1 else math.atan(18.0 / LENS * FR["asp"])
dist = (FR["fh"] / 2) / math.tan(half_fov)
bpy.ops.object.camera_add(location=tgt + dirv * dist); cam = bpy.context.object
cam.data.lens = LENS; sc.camera = cam
cam.rotation_euler = (tgt - cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = dist; cam.data.dof.aperture_fstop = 11

# ---------- geometría por fase ----------
def dup(obj, name):
    o = obj.copy(); o.data = obj.data.copy(); o.name = name
    sc.collection.objects.link(o); return o

def box(name, x0, x1, y0, y1, z0, z1):
    bpy.ops.mesh.primitive_cube_add(size=1, location=((x0+x1)/2, (y0+y1)/2, (z0+z1)/2))
    o = bpy.context.object; o.name = name; o.scale = (x1-x0, y1-y0, z1-z0)
    bpy.ops.object.transform_apply(scale=True); return o

def apply_all(o):
    bpy.ops.object.select_all(action="DESELECT"); o.select_set(True); bpy.context.view_layer.objects.active = o
    for md in list(o.modifiers):
        bpy.ops.object.modifier_apply(modifier=md.name)

def rough_surface(o, strength, scale, subdiv=0):
    if subdiv:
        sd = o.modifiers.new("sd", "SUBSURF"); sd.subdivision_type = "SIMPLE"; sd.levels = subdiv
    tex = bpy.data.textures.new(o.name + "_t", "CLOUDS"); tex.noise_scale = scale; tex.noise_depth = 3
    dp = o.modifiers.new("dp", "DISPLACE"); dp.texture = tex; dp.strength = strength; dp.mid_level = 0.5
    dp.texture_coords = "GLOBAL"

def rough_block(o, amp=0.04):
    rm = o.modifiers.new("rm", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = 0.012; apply_all(o)
    rough_surface(o, amp, 0.22); rough_surface(o, amp * 0.3, 0.05); apply_all(o); return o

def merge_remesh(parts, name, voxel):
    import bmesh
    bm = bmesh.new()
    for p in parts:
        me = p.data.copy(); me.transform(p.matrix_world)
        bm.from_mesh(me); bpy.data.meshes.remove(me)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    for p in parts: bpy.data.objects.remove(p, do_unlink=True)
    rm = o.modifiers.new("rm", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = voxel; rm.adaptivity = 0
    apply_all(o); return o

M = 0.035  # margen del bloque alrededor de la figura
BX0, BX1, BY0, BY1, BZ1 = -HX - M, HX + M, -HY - M, HY + M, 1.0 + M

def envelope(name, offset, voxel, smooth, noise, block=None):
    """Capa de piedra que envuelve la figura: desplazamiento constante hacia fuera,
    remallado (une autointersecciones y rellena huecos) y suavizado orgánico."""
    h = dup(head, name)
    rm = h.modifiers.new("rm0", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = FR["v0"] if name == "silueta" else 0.006; apply_all(h)
    # Presuavizado proporcional al grosor de la capa: elimina relieves finos y bordes abiertos
    # que, al desplazarse hacia fuera, se convertirían en puntas.
    pre = h.modifiers.new("pre", "LAPLACIANSMOOTH"); pre.iterations = max(4, int(offset * 320 * FR["pre"]))
    pre.lambda_factor = 1.0; pre.use_volume_preserve = True; pre.use_normalized = True; apply_all(h)
    dp = h.modifiers.new("off", "DISPLACE"); dp.mid_level = 0.0; dp.strength = offset; apply_all(h)
    parts = [h]
    if block:
        inset, ztop = block
        b = box(name + "_b", BX0 + inset, BX1 - inset, BY0 + inset, BY1 - inset, 0.0, ztop)
        parts.append(b)
    o = merge_remesh(parts, name, voxel * FR["vox"])
    ls = o.modifiers.new("ls", "LAPLACIANSMOOTH"); ls.iterations = smooth; ls.lambda_factor = 1.0
    ls.use_volume_preserve = True; ls.use_normalized = True
    apply_all(o)
    if FR["plain"] and name == "silueta":
        # Suavizado simple y estable: redondea las puntas residuales de rasgos finos.
        sm = o.modifiers.new("sm", "SMOOTH"); sm.factor = 0.5; sm.iterations = int(FR["plain"]); apply_all(o)
    amp, sc_, fine = noise
    rough_surface(o, amp, sc_); apply_all(o)
    # apoyar en la losa
    return o

def build(variant):
    if variant == "fase1":
        o = box("bloque", BX0, BX1, BY0, BY1, 0.0, BZ1)
        bpy.ops.object.modifier_add(type="BEVEL"); o.modifiers[-1].width = 0.02; o.modifiers[-1].segments = 2
        apply_all(o)
        rm = o.modifiers.new("rm", "REMESH"); rm.mode = "VOXEL"; rm.voxel_size = 0.012; apply_all(o)
        rough_surface(o, 0.05, 0.25); apply_all(o)
        o.data.materials.append(marble("piedra1", 0.9, chisel=0.35, base=(0.80, 0.78, 0.74)))
    elif variant == "fase2":
        o = envelope("silueta", offset=0.10, voxel=0.016, smooth=int(FR["s2"]), noise=(0.05, 0.30, 0.012),
                     block=(0.075, FR["bz2"]))
        o.data.materials.append(marble("piedra2", 0.88, chisel=0.55, base=(0.81, 0.79, 0.75)))
    elif variant == "fase3":
        o = envelope("tallado", offset=0.06, voxel=0.011, smooth=18, noise=(0.016, 0.18, 0.005))
        o.data.materials.append(marble("piedra3", 0.84, chisel=0.45, base=(0.82, 0.80, 0.76)))
    elif variant == "fase4":
        o = envelope("refinado", offset=0.022, voxel=0.0055, smooth=6, noise=(0.004, 0.08, 0.0015))
        o.data.materials.append(marble("piedra4", 0.7, chisel=0.3, matte_patches=0.15, base=(0.83, 0.81, 0.77)))
    else:
        dust = {"fase5": 0.0, "limpieza": 0.85, "restauracion": 1.9}[variant]
        o = dup(head, variant)
        cs = o.modifiers.new("cs", "CORRECTIVE_SMOOTH"); cs.iterations = 2; cs.factor = 0.35; cs.use_only_smooth = True
        apply_all(o)  # elimina el ruido microscópico del escaneo sin perder la forma
        o.data.materials.clear(); o.data.materials.append(marble(variant, 0.27, dust=dust, polish=(dust == 0), base=(0.88, 0.87, 0.845), veins=True))
    bpy.ops.object.shade_smooth()
    return o

head.hide_render = True; head.hide_viewport = True
for v in VARIANTS:
    o = build(v)
    o.hide_render = False
    sc.render.filepath = os.path.join(OUT, f"{FR['name']}_{v}{FR['tag']}.png")
    bpy.ops.render.render(write_still=True)
    print("RENDERED", v, flush=True)
    bpy.data.objects.remove(o, do_unlink=True)
