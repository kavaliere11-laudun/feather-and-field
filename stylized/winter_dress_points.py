# The winter buildings' roof tops and front eaves, for the Christmas dress's star and fairy lights (4 Dec 2026, Audrey: "the Xmas
# decoration are less good on this special coop vs the normal one"): from the built coops.glb, each theme_winter_* alone, rays
# straight down (as export_coops.py top_of / eave_of for the houses). Then into coops.json (tops, dress.xmas.lights):
#   ./bl/bin/python stylized/winter_dress_points.py   (writes /tmp/claude-0/xm/tops.json; OUT=path for another)
import sys, json, math
sys.path.insert(0, '/home/claude/ff-source/stylized')
import bpy
from mathutils import Vector
import statistics
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath='/home/claude/ff-source/web3d/models/coops.glb')
roots = [o for o in bpy.context.scene.objects if o.parent is None]
names = sorted(o.name for o in roots if o.name.startswith('theme_'))
print('THEMES', names)
import coops
W2 = coops.W2
def isolate(name):
    for o in roots:
        o.location.x = 0 if o.name == name else 1000 + (o.location.x if o.location.x < 500 else o.location.x - 1000)
    bpy.context.view_layer.update()
def place(name):
    for o in roots: o.location.x = o.location.x - 1000 if o.location.x > 500 else o.location.x
def top_of(name):
    # (rays straight down on a little grid over the middle: the highest surface; a low-poly ridge has its corners only at its ends)
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); scn = bpy.context.scene; best = None
    for i in range(17):
        for j in range(17):
            x = -0.2 + i * 0.025; y = -0.2 + j * 0.025
            hit, loc, nrm, idx, ob, mw = scn.ray_cast(dg, Vector((x, y, 6.0)), Vector((0, 0, -1)))
            if hit and (best is None or loc.z > best.z + 0.01 or (loc.z > best.z - 0.01 and abs(loc.x) + abs(loc.y) < abs(best.x) + abs(best.y))): best = loc.copy()
    return [round(best.x, 4), round(best.z, 4), round(-best.y, 4)] if best else None
def eave_of(name):
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); scn = bpy.context.scene
    W = W2 + 0.1; N = 30; edge = []
    for i in range(N + 1):
        x = -W + i * 2 * W / N; e = None
        for j in range(100):
            y = -1.35 + j * 0.0135
            hit, loc, nrm, idx, ob, mw = scn.ray_cast(dg, Vector((x, y, 6.0)), Vector((0, 0, -1)))
            if hit and loc.z > 0.55 and nrm.z > 0.2: e = loc.copy(); break
        edge.append(e)
    keep = []
    for i, e in enumerate(edge):
        near = [q for q in edge[max(0, i - 3):i + 4] if q is not None]
        if e is None or len(near) < 4: keep.append(None); continue
        my, mz = statistics.median(q.y for q in near), statistics.median(q.z for q in near)
        keep.append(e if abs(e.y - my) < 0.04 and abs(e.z - mz) < 0.05 else None)
    bulbs = []; run = []
    def flush():
        if len(run) < 3: return
        L = sum((b - a).length for a, b in zip(run, run[1:])); n = max(2, int(L / 0.065)); hooks = max(1, round(L / 0.24))
        for k in range(n + 1):
            u = k / n; d = u * L; acc = 0.0
            for a, b in zip(run, run[1:]):
                sl = (b - a).length
                if acc + sl >= d - 1e-9:
                    q = a.lerp(b, (d - acc) / sl if sl else 0); break
                acc += sl
            sw = 0.03 + 0.035 * math.sin(math.pi * ((u * hooks) % 1.0))
            bulbs.append([round(q.x, 3), round(q.z - sw, 3), round(-(q.y - 0.012), 3)])
    for i, e in enumerate(keep):
        if e is not None and run and (abs(e.z - run[-1].z) > 0.08 or abs(e.y - run[-1].y) > 0.08): flush(); run = []
        if e is None: flush(); run = []
        else: run.append(e)
    flush()
    return bulbs
out = {}
for n in names:
    if not n.startswith('theme_winter_'): continue
    isolate(n)
    t = top_of(n); b = eave_of(n)
    out[n] = {'top': t, 'lights': b}
    print(n, 'top', t, 'bulbs', len(b), b[:2])
    place(n)
import os
json.dump(out, open(os.environ.get('OUT', '/tmp/claude-0/xm/tops.json'), 'w'), indent=1)
