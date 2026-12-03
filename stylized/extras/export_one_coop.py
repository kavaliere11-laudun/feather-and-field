"""Export just some coop models (export_coops.py's own one(): built, baked, slimmed to their budget) for splicing into
coops.glb without redoing the others (3 Dec 2026: the Deluxe thatched cottage, whose back thatch the slimming had eaten at
its right gable: Audrey, "we can see the grass"). Usage:
  bl/bin/python stylized/extras/export_one_coop.py OUT deluxe_orp=26000[,cosy_orp=...]
  then: python3 stylized/extras/splice_coops.py web3d/models/coops.glb web3d/models/coops.json OUT/one.glb OUT/one.json \
        web3d/models/coops.glb web3d/models/coops.json deluxe_orp"""
import os, sys, json
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[-2]; os.makedirs(OUT, exist_ok=True); WANT = dict((kv.split('=')[0], int(kv.split('=')[1])) for kv in sys.argv[-1].split(','))
src = open(os.path.join(HERE, 'export_coops.py')).read()
head = src[:src.index('for k, fn in coops.HOUSES.items():')]
sys.argv = [sys.argv[0], OUT]
G = {'__name__': 'export_coops_head', '__file__': os.path.join(HERE, 'export_coops.py')}
exec(compile(head, 'export_coops_head', 'exec'), G)
coops = G['coops']; one = G['one']; BUDGET = G['BUDGET']; STATS = G['STATS']; write_glb = G['write_glb']; TOPS = G['TOPS']
names = []
for n_, b_ in WANT.items():
    BUDGET[n_] = b_; keep = {k: dict(v) for k, v in coops.NESTS.items()}
    one(n_, coops.HOUSES[n_[6:]] if n_.startswith('house_') else getattr(coops, n_)); names.append(n_)
    coops.NESTS.clear(); coops.NESTS.update(keep)       # (the looks write their house's nest: kept as it was)
write_glb(os.path.join(OUT, 'one.glb'), names)
json.dump(dict(tops={k: v for k, v in TOPS.items() if k in names}, stats={n: STATS[n] for n in names}), open(os.path.join(OUT, 'one.json'), 'w'))
print('STATS', json.dumps({n: STATS[n] for n in names}))
