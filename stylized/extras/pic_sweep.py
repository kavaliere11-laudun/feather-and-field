import sys, os, math
sys.path.insert(0, '/home/claude/ff-source/stylized')
from common import *
import coops, grand
from mathutils import Vector
import common; common.OUT = '/tmp/claude-0/sweep'
os.makedirs('/tmp/claude-0/sweep', exist_ok=True)
reset(); coops.reset_mats()
grand.clean_sweep_dec(stars=int(os.environ.get('STARS', '1')))
scn = bpy.context.scene; lighting(scn)
for k, (pp, yy) in enumerate([(18, 20)] if os.environ.get('ONE') else [(18, 20), (26, -35), (10, 0)]):
    p, y = math.radians(pp), math.radians(yy)
    d = Vector((math.sin(y) * math.cos(p), -math.cos(y) * math.cos(p), math.sin(p)))
    t = Vector((0, 0, 0.72)); camera(scn, t + d * 60, t, ortho=1.75)
    render(scn, 'sweep_%d' % k, w=900, h=900, samples=24, transparent=True)
