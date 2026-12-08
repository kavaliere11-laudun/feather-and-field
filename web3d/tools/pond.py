"""The pond about a third bigger (8 Dec 2026, Audrey: "Can you do the pond a touch bigger please", then on the mock-up a fifth
bigger: "Bigger still (about a third)"). Edits models/village.json in place, once (it notes `pondScale`):
- the pond's two axes x K;
- the dock, the duck house and the frogs moved out with it (their place from the pond's middle x K);
- whatever stood where the water now is (bushes, a rock, flowers, grass tufts) moved out to just past the new edge, along the
  line from the pond's middle (never taken away: their place in their lists is their name in the saves);
- the bench that would stand at the water's edge moved back a little, between the water and the lane round it;
- the two streams clipped where they now run into the water (each end as far into the new pond as it was into the old).
python3 web3d/tools/pond.py [K]"""
import json, math, sys, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P_JSON = os.path.join(HERE, 'models', 'village.json')
K = float(sys.argv[1]) if len(sys.argv) > 1 else 4 / 3
v = json.load(open(P_JSON))
if v.get('pondScale'): sys.exit('already done: pondScale %s' % v['pondScale'])
P = v['pond']; c = P['center']; U0 = P['axisU']; V0 = P['axisV']
lu0, lv0 = math.hypot(U0[0], U0[2]), math.hypot(V0[0], V0[2])
eu = (U0[0] / lu0, U0[2] / lu0); ev = (V0[0] / lv0, V0[2] / lv0)
def nr(x, z, lu, lv, m=0.0):                                   # (how far out a point is, the edge (plus m metres) at 1)
    dx, dz = x - c[0], z - c[2]; u = dx * eu[0] + dz * eu[1]; w = dx * ev[0] + dz * ev[1]
    return math.hypot(u / (lu + m), w / (lv + m))
LU, LV = lu0 * K, lv0 * K
P['axisU'] = [U0[0] * K, 0.0, U0[2] * K]; P['axisV'] = [V0[0] * K, 0.0, V0[2] * K]
def out(p): return [round(c[0] + (p[0] - c[0]) * K, 3), p[1], round(c[2] + (p[2] - c[2]) * K, 3)]
moved = {}
for pr in v['props']:
    if pr['model'] in ('dock', 'duck_house'): pr['pos'] = out(pr['pos']); moved[pr['model']] = pr['pos']
v['frogs'] = [out(f) for f in v['frogs']]
def push(p, m, wob=1.06):                                      # (out along the line from the middle till m metres past the edge; the edge wobbles up to ~6%)
    x, z = p[0], p[2]
    if nr(x, z, LU * wob, LV * wob, m) >= 1: return None
    dx, dz = x - c[0], z - c[2]; d = math.hypot(dx, dz) or 1e-6
    s = 1.0
    while nr(c[0] + dx * s, c[2] + dz * s, LU * wob, LV * wob, m) < 1: s += 0.01
    return [round(c[0] + dx * s, 3), p[1], round(c[2] + dz * s, 3)]
n = {}
for key, m in (('bushes', 0.6), ('rocks', 0.4), ('flowers', 0.35), ('trees', 1.2)):
    for o in v[key]:
        q = push(o['pos'], m)
        if q: o['pos'] = q; n[key] = n.get(key, 0) + 1
for key, m in (('tufts', 0.15), ('pebbles', 0.08)):
    for i, o in enumerate(v[key]):
        q = push(o, m)
        if q: v[key][i] = q + list(o[3:]); n[key] = n.get(key, 0) + 1
for pr in v['props']:                                          # (the benches and lamp posts: never at the water's edge)
    if pr['model'] in ('bench', 'lamp_post', 'barrels', 'log_pile', 'wheelbarrow', 'hay_stack', 'round_bale', 'flower_pots', 'planter'):
        q = push(pr['pos'], 0.75)
        if q: pr['pos'] = q; n['prop_' + pr['model']] = n.get('prop_' + pr['model'], 0) + 1
def clip(st, at_end):                                           # (a stream's end into the water: as far in as it was)
    pts = st[::-1] if at_end else st[:]
    r0 = nr(pts[0][0], pts[0][2], lu0, lv0)
    if r0 > 1.5: return st
    out_pts = []
    for i in range(len(pts) - 1):
        a, b = pts[i], pts[i + 1]
        ra, rb = nr(a[0], a[2], LU, LV), nr(b[0], b[2], LU, LV)
        if rb >= r0:                                            # (the new end between a and b)
            t = 0.0 if ra >= r0 else (r0 - ra) / max(1e-6, rb - ra)
            q = [round(a[0] + (b[0] - a[0]) * t, 3), a[1], round(a[2] + (b[2] - a[2]) * t, 3)]
            out_pts = [q] + pts[i + 1:]; break
    if not out_pts: return st
    return out_pts[::-1] if at_end else out_pts
for i, st in enumerate(v['streams']):
    a, b = nr(st[0][0], st[0][2], lu0, lv0), nr(st[-1][0], st[-1][2], lu0, lv0)
    v['streams'][i] = clip(st, at_end=b < a)
v['pondScale'] = round(K, 4)
json.dump(v, open(P_JSON, 'w'), separators=(',', ':'))
print('pond x%.3f' % K, 'moved:', moved, n)
