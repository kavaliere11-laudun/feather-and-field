# The Sunday fête's keepsakes' shop pictures, from Blender (28 Nov 2026: the fête bunting; decorpics.mjs frames only what
# stands in the test village): bl/bin/python stylized/extras/pic_keepsake.py, then cropped to what's drawn, 300 high, as
# web3d/decor/fete_bunting.webp (see-through round it)
import sys, os, math
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
from common import *
import coops, grand
from mathutils import Vector
import common; common.OUT = os.environ.get('OUT', '/tmp')
reset(); coops.reset_mats()
grand.fete_bunting_dec()
scn = bpy.context.scene; lighting(scn)
p, y = math.radians(20), math.radians(25)
d = Vector((math.sin(y) * math.cos(p), -math.cos(y) * math.cos(p), math.sin(p)))
t = Vector((0, 0, 1.15)); camera(scn, t + d * 60, t, ortho=4.3)
render(scn, 'shop_bunting', w=900, h=900, samples=24, transparent=True)
