"""Export a themed coop building (13 Nov 2026: coops.py's themed buildings, the winter one first) for splicing into
coops.glb: export_coops.py's own export (one(): built, baked; the roof's top) without redoing the others. Writes
OUT/theme.glb and OUT/theme.json (tops, lights, blocks, stats). Each must keep its breed's nest exactly (checked).
Usage: bl/bin/python stylized/extras/export_theme.py OUT [name,name]   (then: python3 stylized/extras/splice_coops.py ...)"""
import os, sys, json
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
WANT = sys.argv[2].split(',') if len(sys.argv) > 2 else None
src = open(os.path.join(HERE, 'export_coops.py')).read()
head = src[:src.index('for k, fn in coops.HOUSES.items():')]
sys.argv = [sys.argv[0], OUT]
G = {'__name__': 'export_coops_head', '__file__': os.path.join(HERE, 'export_coops.py')}
exec(compile(head, 'export_coops_head', 'exec'), G)
coops = G['coops']; one = G['one']; BUDGET = G['BUDGET']; STATS = G['STATS']; write_glb = G['write_glb']
G['GLOW'].update({'wc_glow'})                             # (the chalet's windows glow at night, with its lantern)
G['GLOW'].update({'wg_fairy0', 'wg_fairy1', 'wg_fairy2'})
G['GLOW'].update({'ob_star', 'ob_sun'}); G['GLOWC'].update({'lp_lantern'}) if 'GLOWC' in G else G['GLOW'].add('lp_lantern')      # (the Star Observatory's paper stars and its roundabout's sun glow at night: 1 Dec 2026)
if 'GLOWC' in G: G['GLOWC'].update({'ob_lr', 'ob_lb'})      # (its monkey-puzzle's red and blue lights keep their colours)
if 'GLOWC' in G: G['GLOWC'].update({'xlight%d' % i for i in range(len(coops.XLIGHTS))})     # (coloured bulbs that keep their colour: Santa's Workshop's)    # (the winter garden's fairy lights)
THEMES = {'theme_winter_rir': (lambda: coops.winter_chalet(name='theme_winter_rir', house='rir', FL=0.40, wx=0.445, ramp=0.67), 16000, 'rir'),
          'pen_t4_winter': (coops.winter_pen, 11500, None), 'fence_t4_winter': (coops.winter_fence, 13000, None), 'seedball': (coops.seed_ball, 900, None),
          'theme_winter_orp': (lambda: coops.winter_gingerbread(name='theme_winter_orp'), 20000, 'orp'),
          'pen_t4_orp_winter': (lambda: coops.winter_pen('orp'), 11500, None), 'fence_t4_orp_winter': (lambda: coops.winter_fence('orp'), 13000, None),
          'theme_winter_sil': (lambda: coops.winter_palace(name='theme_winter_sil'), 18000, 'sil'),
          'pen_t4_sil_winter': (lambda: coops.winter_pen('sil'), 11500, None), 'fence_t4_sil_winter': (lambda: coops.winter_fence('sil'), 13000, None), 'snowflake': (coops.snowflake, 700, None),
          'theme_winter_leg': (lambda: coops.winter_factory(name='theme_winter_leg'), 20000, 'leg'),
          'pen_t4_leg_winter': (lambda: coops.winter_pen('leg'), 11500, None), 'fence_t4_leg_winter': (lambda: coops.winter_fence('leg'), 13000, None),
          'train_engine': (coops.train_engine, 900, None), 'train_wagon': (coops.train_wagon, 500, None), 'bauble': (coops.bauble, 600, None),
          'theme_winter_bra': (lambda: coops.winter_cablecar(name='theme_winter_bra'), 18000, 'bra'),
          'pen_t4_bra_winter': (lambda: coops.winter_pen('bra'), 11500, None), 'fence_t4_bra_winter': (lambda: coops.winter_fence('bra'), 13000, None),
          'sledge': (coops.sledge, 500, None), 'liftchair': (coops.lift_chair, 400, None), 'puck': (coops.striker_puck, 100, None), 'pinecone': (coops.pinecone, 900, None),
          'theme_winter_pol': (lambda: coops.winter_globe(name='theme_winter_pol'), 16000, 'pol'), 'theme_winter_aya': (lambda: coops.winter_sauna(name='theme_winter_aya'), 16000, 'aya'),
          'theme_winter_pea': (lambda: coops.winter_carousel(name='theme_winter_pea'), 18000, 'pea'),
          'pen_t4_pol_winter': (lambda: coops.winter_pen('pol'), 11500, None), 'fence_t4_pol_winter': (lambda: coops.winter_fence('pol'), 13000, None),
          'pen_t4_aya_winter': (lambda: coops.winter_pen('aya'), 11500, None), 'fence_t4_aya_winter': (lambda: coops.winter_fence('aya'), 13000, None),
          'pen_t4_pea_winter': (lambda: coops.winter_pen('pea'), 12500, None), 'fence_t4_pea_winter': (lambda: coops.winter_fence('pea'), 15000, None),
          'snowball': (coops.snowball, 500, None), 'carousel': (coops.carousel_toy, 1400, None), 'mitten': (coops.mitten, 500, None), 'orange': (coops.orange_slices, 500, None), 'bell': (coops.gold_bell, 600, None),
          'theme_winter_call': (lambda: coops.winter_hut(name='theme_winter_call'), 24000, 'call'),
          'fence_t4_call_winter': (lambda: coops.winter_fence('rir', look='call'), 13000, None),
          'roundabout': (coops.roundabout, 2200, None), 'gumdrop': (coops.gumdrop, 900, None), 'doughnut': (coops.doughnut, 800, None),
          'theme_winter_sus': (lambda: coops.winter_postoffice(name='theme_winter_sus'), 20000, 'sus'),      # (the Village Post Office, 1 Dec 2026)
          'pen_t4_sus_winter': (lambda: coops.winter_pen('sus'), 12500, None), 'fence_t4_sus_winter': (lambda: coops.winter_fence('sus'), 13000, None), 'stocking': (coops.stocking, 600, None),
          'theme_winter_mar': (lambda: coops.winter_patisserie(name='theme_winter_mar'), 22000, 'mar'),      # (the Pâtisserie, 1 Dec 2026)
          'pen_t4_mar_winter': (lambda: coops.winter_pen('mar'), 12500, None), 'fence_t4_mar_winter': (lambda: coops.winter_fence('mar'), 13000, None), 'macarons': (coops.macarons, 700, None),
          'theme_winter_ara': (lambda: coops.winter_observatory(name='theme_winter_ara'), 22000, 'ara'),      # (the Star Observatory, 1 Dec 2026)
          'pen_t4_ara_winter': (lambda: coops.winter_pen('ara'), 12500, None), 'fence_t4_ara_winter': (lambda: coops.winter_fence('ara'), 13000, None),
          'orrery': (coops.orrery, 2400, None), 'starcookie': (coops.star_cookie, 600, None),
          'theme_winter_coc': (lambda: coops.winter_pavilion(name='theme_winter_coc'), 22000, 'coc'),      # (the Lantern Pavilion, 1 Dec 2026)
          'pen_t4_coc_winter': (lambda: coops.winter_pen('coc'), 12500, None), 'fence_t4_coc_winter': (lambda: coops.winter_fence('coc'), 13000, None),
          'festdrum': (coops.fest_drum, 2200, None), 'redlantern': (coops.red_lantern_treat, 600, None)}
NEST0 = json.load(open(os.path.join(HERE, '..', 'web3d', 'models', 'coops.json')))['nests']
names = []
for n, (fn, budget, house) in THEMES.items():
    if WANT and n not in WANT: continue
    BUDGET[n] = budget; one(n, fn); names.append(n)
    if not house: continue                                 # (a garden's part: no nest of its own)
    was = {k: v for k, v in NEST0['house_' + house].items() if k != 'block'}
    assert coops.NESTS['house_' + house] == was, ('the themed building must keep its breed\'s nest', n, coops.NESTS['house_' + house], was)
write_glb(os.path.join(OUT, 'theme.glb'), names)
lights = {k: [list(t) for t in dict.fromkeys(tuple(x) for x in v)] for k, v in coops.LIGHTS.items() if k in names}
json.dump(dict(names=names, tops={k: v for k, v in G['TOPS'].items() if k in names}, lights=lights, nests={},
               blocks={k: v for k, v in coops.BLOCKS.items() if k in names}, pens={}, stats={n: STATS[n] for n in names}, paths={}, xmas_tree={}, xmas_lights={}),
          open(os.path.join(OUT, 'theme.json'), 'w'), indent=1)
print('THEME', json.dumps({n: STATS[n] for n in names}))
