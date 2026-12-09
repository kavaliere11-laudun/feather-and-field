# A look at the farm's Christmas (9 Dec 2026): the farmhouse's front with the stocking on its porch (full, or the empty one)
# and, with XMAS=1, Christmas morning's present by its door, on snow: bl/bin/python stylized/extras/view_advent.py OUT
# (YAWS, PITCH, AT, ORTHO as view_grand.py; EMPTY=1 the opened stocking)
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from common import *
import coops, grand, village3d
from mathutils import Vector
out = sys.argv[-1]
import common; common.OUT = os.path.dirname(out); out = os.path.basename(out)
reset(); coops.reset_mats()
village3d.farmhouse()
st = grand.advent_stocking_dec(full=os.environ.get('EMPTY') != '1'); st.location = (-0.22, -1.235, 1.175)
if os.environ.get('XMAS') == '1': pr = grand.xmas_present_dec(); pr.location = (0.05, -1.62, 0)
g = bpy.data.meshes.new('lawn'); import bmesh; bm = bmesh.new(); bmesh.ops.create_circle(bm, cap_ends=True, segments=48, radius=9); bm.to_mesh(g); bm.free()
lo = link(bpy.data.objects.new('lawn', g)); lo.location = (0, 0, -0.005); setmat(lo, mat('lawn', os.environ.get('LAWN', '#e9eef4'), rough=0.95, var=0.03))
scn = bpy.context.scene; lighting(scn)
for k, yaw in enumerate([float(a) for a in os.environ.get('YAWS', '20').split(',')]):
    p, y = math.radians(float(os.environ.get('PITCH', 18))), math.radians(yaw)
    d = Vector((math.sin(y) * math.cos(p), -math.cos(y) * math.cos(p), math.sin(p)))
    t = Vector([float(a) for a in os.environ.get('AT', '0,-1.2,0.75').split(',')]); camera(scn, t + d * 60, t, ortho=float(os.environ.get('ORTHO', 2.6)))
    render(scn, out + '_%d' % k, w=1000, h=800, samples=int(os.environ.get('SAMPLES', 16)))
