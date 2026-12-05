"""A quick look at the village band's villagers (farmer.py looks t, l, k) in Blender, before they're exported:
bl/bin/python stylized/character/band_view.py OUT_DIR [looks] (YAW=-25 how far round; SAMPLES=24)"""
import sys, os, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
import farmer as FM
from farmer import *
import common
from mathutils import Vector
out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/band'
looks = sys.argv[2].split(',') if len(sys.argv) > 2 else ['t', 'l', 'k']
common.OUT = out; os.makedirs(out, exist_ok=True)
reset()
for i, lk in enumerate(looks):
    FM.build(lk, 'stand', 'happy', loc=(0, (i - (len(looks) - 1) / 2) * -0.75, 0), yaw=math.radians(float(os.environ.get('YAW', -20))))
scn = bpy.context.scene; lighting(scn)
g = bpy.data.objects.new('ground', bpy.data.meshes.new('g')); 
import bmesh
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=6); bm.to_mesh(g.data); bm.free(); link(g); setmat(g, mat('gr', '#9cc27a', rough=0.9))
t = Vector((0, 0, 0.62)); d = Vector((1.0, -0.12, 0.28)).normalized()
camera(scn, t + d * 12, t, ortho=float(os.environ.get('ORTHO', 2.5)))
render(scn, 'band_' + ''.join(looks), w=1400, h=900, samples=int(os.environ.get('SAMPLES', 24)))
