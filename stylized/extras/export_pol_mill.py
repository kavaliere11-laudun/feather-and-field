"""The Little Windmill's Snug, Cosy and Deluxe looks again (29 Nov 2026, Audrey: "Windmill base design needs fixing": the
millstone and the flour sacks stood half in the brick), to splice into coops.glb with the rest byte for byte:
  bl/bin/python stylized/extras/export_pol_mill.py OUT
  python3 stylized/extras/splice_coops.py web3d/models/coops.glb web3d/models/coops.json OUT/mill.glb OUT/mill.json NEW.glb NEW.json house_pol,cosy_pol,deluxe_pol"""
import os, sys, json
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
src = open(os.path.join(HERE, 'export_coops.py')).read()
head = src[:src.index('for k, fn in coops.HOUSES.items():')]
sys.argv = [sys.argv[0], OUT]
G = {'__name__': 'export_coops_head', '__file__': os.path.join(HERE, 'export_coops.py')}
exec(compile(head, 'export_coops_head', 'exec'), G)
coops = G['coops']; one = G['one']; BUDGET = G['BUDGET']; STATS = G['STATS']; write_glb = G['write_glb']
BUDGET.update({'house_pol': 17000, 'cosy_pol': 21000, 'deluxe_pol': 25000})
names = []
for n, fn in (('house_pol', coops.windmill), ('cosy_pol', coops.cosy_pol), ('deluxe_pol', coops.deluxe_pol)): one(n, fn); names.append(n)
write_glb(os.path.join(OUT, 'mill.glb'), names)
json.dump(dict(names=names, stats={n: STATS[n] for n in names}), open(os.path.join(OUT, 'mill.json'), 'w'), indent=1)
print('MILL', json.dumps({n: STATS[n] for n in names}))
