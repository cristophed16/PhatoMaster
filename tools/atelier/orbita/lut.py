# Tabla de color por render: un plano emisivo con la rejilla de radiancias, cámara ortográfica píxel a píxel,
# con exactamente la gestión de color de scene.py.
import bpy, numpy as np, sys
N = 33; EV0, EV1 = -12.0, 10.0
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.view_settings.exposure = -1.6
sc.view_settings.view_transform = "AgX" if "AgX" in [i.identifier for i in sc.view_settings.bl_rna.properties["view_transform"].enum_items] else "Filmic"
try: sc.view_settings.look = "AgX - Medium High Contrast"
except Exception: pass
print("CM", sc.view_settings.view_transform, sc.view_settings.look)
u = (np.arange(N) / (N - 1)).astype(np.float32); v = 2.0 ** (EV0 + u * (EV1 - EV0))
W, H = N * N, N
img = np.zeros((H, W, 4), np.float32)
for bi in range(N):
    for gi in range(N):
        img[gi, bi * N:(bi + 1) * N, 0] = v; img[gi, bi * N:(bi + 1) * N, 1] = v[gi]; img[gi, bi * N:(bi + 1) * N, 2] = v[bi]
img[..., 3] = 1
im = bpy.data.images.new("lut", W, H, float_buffer=True, alpha=False)
im.colorspace_settings.name = "Linear Rec.709" if "Linear Rec.709" in [c.name for c in bpy.types.ColorManagedInputColorspaceSettings.bl_rna.properties["name"].enum_items] else im.colorspace_settings.name
im.pixels.foreach_set(img.ravel())
bpy.ops.mesh.primitive_plane_add(size=1); pl = bpy.context.object; pl.scale = (W, H, 1)
m = bpy.data.materials.new("e"); m.use_nodes = True; nt = m.node_tree
for n in list(nt.nodes): nt.nodes.remove(n)
tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = im; tx.interpolation = "Closest"
em = nt.nodes.new("ShaderNodeEmission"); out = nt.nodes.new("ShaderNodeOutputMaterial")
nt.links.new(tx.outputs["Color"], em.inputs["Color"]); nt.links.new(em.outputs[0], out.inputs[0]); pl.data.materials.append(m)
bpy.ops.object.camera_add(location=(0, 0, 10)); cam = bpy.context.object; sc.camera = cam
cam.data.type = "ORTHO"; cam.data.ortho_scale = W
sc.render.resolution_x = W; sc.render.resolution_y = H; sc.render.resolution_percentage = 100
sc.render.engine = "CYCLES"; sc.cycles.samples = 1; sc.cycles.use_denoising = False; sc.render.filter_size = 0.01
sc.render.dither_intensity = 0
sc.render.image_settings.file_format = "PNG"; sc.render.image_settings.color_depth = "8"
sc.render.filepath = sys.argv[-1]; bpy.ops.render.render(write_still=True); print("LUT ok")
