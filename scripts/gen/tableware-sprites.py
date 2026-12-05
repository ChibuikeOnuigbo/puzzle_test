"""Blender background RGBA bake: blender -b -t 2 -P scripts/gen/tableware-sprites.py -- MODELS OUT."""
from mathutils import Vector
from math import radians
from pathlib import Path
import sys
import bpy

models, output = (Path(p).resolve() for p in sys.argv[sys.argv.index("--") + 1:])
output.mkdir(parents=True, exist_ok=True)

def aim(ob, target):
    ob.rotation_euler = (Vector(target) - ob.location).to_track_quat("-Z", "Y").to_euler()

def bake(key, src, yaw, elevation):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=str(models / src / (src + "_1k.gltf")))
    meshes = [ob for ob in bpy.context.scene.objects if ob.type == "MESH"]
    mins = [min((ob.matrix_world @ Vector(c))[i] for ob in meshes for c in ob.bound_box) for i in range(3)]
    maxs = [max((ob.matrix_world @ Vector(c))[i] for ob in meshes for c in ob.bound_box) for i in range(3)]
    size = max(hi-lo for lo, hi in zip(mins, maxs))
    root = bpy.data.objects.new("turntable", None)
    bpy.context.collection.objects.link(root)
    for ob in list(bpy.context.scene.objects):
        if ob != root and ob.parent is None:
            ob.parent = root
    center = Vector([(lo+hi)/2 for lo,hi in zip(mins,maxs)])
    root.scale = [1/size]*3
    root.rotation_euler.z = radians(yaw)
    bpy.context.view_layer.update()
    root.location = -(root.matrix_world.to_3x3() @ center)
    sc = bpy.context.scene
    sc.world = bpy.data.worlds.new("Dark prep room")
    sc.world.use_nodes = True
    sc.world.node_tree.nodes["Background"].inputs["Color"].default_value = (.34,.36,.32,1)
    sc.world.node_tree.nodes["Background"].inputs["Strength"].default_value = .31
    bpy.ops.object.camera_add(location=(0,-3,elevation))
    cam = bpy.context.object
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = 1.27
    aim(cam,(0,0,0))
    sc.camera = cam
    for pos, color, power, width in [
        ((-1.8,-2.8,3.4),(1,.79,.55),245,2),
        ((1.1,-2.6,1.1),(.62,.72,.74),42,2.5),
        ((1.4,1.3,2.3),(.86,.79,.61),85,1.25),
    ]:
        bpy.ops.object.light_add(type="AREA",location=pos)
        ob=bpy.context.object
        ob.data.energy=power
        ob.data.color=color
        ob.data.shape="DISK"
        ob.data.size=width
        aim(ob,(0,0,0))
    sc.render.engine="CYCLES"
    sc.cycles.samples=40
    sc.cycles.use_denoising=False
    sc.render.resolution_x=sc.render.resolution_y=256
    sc.render.resolution_percentage=100
    sc.render.film_transparent=True
    sc.render.image_settings.file_format="PNG"
    sc.render.image_settings.color_mode="RGBA"
    sc.render.filepath=str(output/(key+".png"))
    bpy.ops.render.render(write_still=True)

for row in [("apple-a","food_apple_01",-31,1.6),("apple-b","food_apple_01",157,1.45),
            ("apple-c","food_apple_01",246,1.9),("roll-a","croissant",16,1.65),
            ("roll-b","croissant",-47,1.45)]:
    bake(*row)
