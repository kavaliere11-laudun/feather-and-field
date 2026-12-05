"""The Feather & Field farmer: a chunky, friendly character in the same style as the hens, in two looks ('m' and 'f').
Straw hat, checked shirt with rolled sleeves, denim dungarees, wellies. Posable body (arms, legs, hands) and the same kind of
face rig as the hens (eyelids, pupils, brows), plus a mouth that can smile, grin, talk, shout or wobble.
build(look, pose, expr) -> (root, head). The character faces +X, its left is +Y."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *
import hen_char as HC

K = 1 / 0.575
LOOKS = {
    'm': dict(skin='#eab48c', blush='#f08a7a', hair='#6b3b1f', iris='#4f7d3a', shirt=('#f4ead9', '#c8372d', '#7c1f19'), denim='#3e6ea3',
              boots='#3f6e3c', band='#3d6aa8', hat='#e6c26c', beard=True, lashes=False),
    'f': dict(skin='#a8714f', blush='#e0746a', hair='#2a1a12', iris='#4a2c18', shirt=('#f6efe0', '#e0566a', '#8f2236'), denim='#3e6ea3',
              boots='#efbf3a', band='#d8343a', hat='#e6c26c', beard=False, lashes=True),
    # the show judge (3D poultry shows): an older gentleman on the farmer's own body and face rig. Silver hair and a white
    # moustache, little round glasses, a brown felt hat with a pheasant feather, an olive tweed jacket (its check drawn like
    # the farmers' shirts: 'shirt' is the tweed here) over a cream shirt and a red tie, grey trousers, brown leather boots
    'j': dict(skin='#f0c19e', blush='#ea8a7c', hair='#dedad2', iris='#4f78a3', shirt=('#7a7253', '#8a6b4a', '#7a5d40'), denim='#76726b',
              boots='#74482a', band='#33452f', hat='#6e5a3f', beard=False, lashes=False, judge=True,
              jshirt='#f5f0e4', tie='#8c2433', square='#e7b53c', stache='#efebe3', rims='#3b2a1c', lapel='#6a6349'),
    # Mrs Potts, the village baker (3D farm moments: the visitor at the gate, 21 Nov 2026): an older lady on the farmers' own
    # body and face rig. White hair set in soft curls with a bun on top, a lavender dress to below the knee, a sage-green
    # cardigan, a white apron with a pink trim, little round gold glasses (Audrey's pick, "2: with glasses"), pearl earrings,
    # stockings and burgundy shoes; her wicker basket on her arm.
    # ('shirt' is the cardigan, 'denim' the stockings, 'boots' the shoes: the names the browser's colours go by)
    'p': dict(skin='#f4cbab', blush='#ee8274', hair='#f2eee8', iris='#5f8fc0', shirt=('#8faa7f', '#8faa7f', '#8faa7f'), denim='#e3bca0',
              boots='#8c3247', band='#e57f98', hat='#c48f52', beard=False, lashes=True, villager=True, brow='#c9bfb4', glasses=True,
              dress='#9b80c6', cardi='#8faa7f', rib='#7b9669', apron='#fdf9f2', trim='#e57f98', pearl='#f7f1e6', basket='#c48f52', cloth='#e46b6b'),
    # the village band (Sundays at the bandstand, 5 Dec 2026, Audrey's pick "A village band on Sundays"): three villagers the
    # farm knows from its orders, on the farmers' own body and face rig, in the band's uniform: a navy jacket with a red
    # stand-up collar and red cuffs, gold buttons down the front, gold braid across the chest, gold epaulettes and a white
    # belt; navy trousers with a red stripe down each side; black boots; a peaked cap (navy, a red band, a gold badge, a black
    # peak). Their instruments are drawn in the browser (farmer.js). ('shirt' is the jacket, 'denim' the trousers, 'boots'
    # the boots, 'band' the cap's band, 'hat' its crown: the names the browser's colours go by)
    # Old Tom the miller, the tuba: an old man, big and round, rosy, white hair, a bushy white beard and eyebrows
    't': dict(skin='#f2c3a0', blush='#ee8a7a', hair='#efebe4', iris='#5a7fa8', shirt=('#2b3d78', '#2b3d78', '#2b3d78'), denim='#24305c',
              boots='#1f1d22', band='#c33b32', hat='#27366b', beard=False, lashes=False, bandsman=True, hairstyle='j', round=True,
              brow='#f4f1ea', brow_w=0.0105, tombeard=True),
    # Lily from the tea room, the cornet: young, auburn hair in a long plait, freckles
    'l': dict(skin='#f6d2b8', blush='#f0907e', hair='#b5542a', iris='#5b7a3c', shirt=('#2b3d78', '#2b3d78', '#2b3d78'), denim='#24305c',
              boots='#1f1d22', band='#c33b32', hat='#27366b', beard=False, lashes=True, bandsman=True, hairstyle='f', freckles=True),
    # Marco from the café, the drum: olive skin, black curly hair, a big black moustache
    'k': dict(skin='#c98d62', blush='#d8735f', hair='#1f1512', iris='#4a2c18', shirt=('#2b3d78', '#2b3d78', '#2b3d78'), denim='#24305c',
              boots='#1f1d22', band='#c33b32', hat='#27366b', beard=False, lashes=False, bandsman=True, hairstyle='m', brow_w=0.0085,
              stache='#1f1512'),
}
_F = {}
HAT_TILT = -10
# outfits the player can buy in the game (game design doc, "Things to buy"): a hat and a shirt each; both looks wear the same outfit
OUTFIT = os.environ.get('OUTFIT', 'classic')
OUTFITS = {
    'classic': {},
    'market':  dict(hat='cap', hatcol='#6b5a45', shirt=('#eef2f7', '#3f6fb5', '#1f3c6e')),               # tweed flat cap, blue check
    'garden':  dict(hat='sunhat', band='#f08bb0', shirt=('#fffaf0', '#f2c94c', '#d0a124'), check=230),    # flowery sun hat, yellow gingham
    'winter':  dict(hat='beanie', hatcol='#c8372d', hatcol2='#f4ead9', knit='#3f7d4f'),                  # red bobble hat, green jumper
    'rodeo':   dict(hat='cowboy', hatcol='#7a5233', band='#3b2618', plain='#8fb3d9', scarf='#c8372d'),    # cowboy hat, chambray shirt, neckerchief
    'show':    dict(hat='tophat', hatcol='#1d1c22', band='#c8372d', plain='#fbfaf6', rosette=True),       # top hat, white shirt, rosette
}
def OF(): return OUTFITS.get(OUTFIT, {})                 # degrees the hat is pushed back (more for the farm-map sprites, so the face shows)


def plaid(name, cols, f=135.0, axes=('Y', 'Z')):
    """A checked shirt fabric: light ground, coloured bands both ways, darker where they cross."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N, L = nt.nodes, nt.links; b = N['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.85
    if 'Sheen Weight' in b.inputs: b.inputs['Sheen Weight'].default_value = 0.4
    tc = N.new('ShaderNodeTexCoord'); sp = N.new('ShaderNodeSeparateXYZ'); L.new(tc.outputs['Object'], sp.inputs[0])
    facs = []
    for ax in axes:
        mm = N.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = f; L.new(sp.outputs[ax], mm.inputs[0])
        sn = N.new('ShaderNodeMath'); sn.operation = 'SINE'; L.new(mm.outputs[0], sn.inputs[0])
        gt = N.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = 0.35; L.new(sn.outputs[0], gt.inputs[0])
        facs.append(gt)
    ad = N.new('ShaderNodeMath'); ad.operation = 'ADD'; L.new(facs[0].outputs[0], ad.inputs[0]); L.new(facs[1].outputs[0], ad.inputs[1])
    hf = N.new('ShaderNodeMath'); hf.operation = 'MULTIPLY'; hf.inputs[1].default_value = 0.5; L.new(ad.outputs[0], hf.inputs[0])
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.interpolation = 'CONSTANT'
    el = cr.color_ramp.elements; el[0].position, el[0].color = 0.0, lin(cols[0]); el[1].position, el[1].color = 0.75, lin(cols[2])
    e = el.new(0.25); e.color = lin(cols[1])
    L.new(hf.outputs[0], cr.inputs[0]); L.new(cr.outputs['Color'], b.inputs['Base Color'])
    nz = N.new('ShaderNodeTexNoise'); nz.inputs['Scale'].default_value = 400; L.new(tc.outputs['Object'], nz.inputs[0])
    bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = 0.08; L.new(nz.outputs['Fac'], bp.inputs['Height']); L.new(bp.outputs['Normal'], b.inputs['Normal'])
    return m


def mats(look):
    key = look + ':' + OUTFIT
    if key in _F: return _F[key]
    P = LOOKS[look]; O = OF()
    if P.get('judge'): return judge_mats(look, key)
    if P.get('villager'): return villager_mats(look, key)
    if P.get('bandsman'): return band_mats(look, key)
    if O.get('shirt'):shirt, shirt_arm = plaid('fm_shirt_' + key, O['shirt'], f=O.get('check', 135.0)), plaid('fm_shirtarm_' + key, O['shirt'], f=O.get('check', 135.0), axes=('X', 'Z'))
    elif O.get('knit'): shirt = shirt_arm = mat('fm_knit_' + key, O['knit'], rough=0.95, sheen=0.5, bump=0.6, bump_scale=420)
    elif O.get('plain'): shirt = shirt_arm = mat('fm_plain_' + key, O['plain'], rough=0.85, sheen=0.25, bump=0.2, bump_scale=300)
    else: shirt, shirt_arm = plaid('fm_shirt_' + look, P['shirt']), plaid('fm_shirtarm_' + look, P['shirt'], axes=('X', 'Z'))
    d = dict(
        skin=mat('fm_skin_' + look, P['skin'], rough=0.55, spec=0.3, sss=0.25),
        nose=mat('fm_nose_' + look, P['skin'], rough=0.5, spec=0.35, sss=0.3, ramp=[(0, P['skin']), (1, P['blush'])]),
        hair=mat('fm_hair_' + look, P['hair'], rough=0.55, spec=0.35, sheen=0.3, bump=0.25, bump_scale=90),
        shirt=shirt, shirt_arm=shirt_arm,
        denim=mat('fm_denim_' + look, P['denim'], rough=0.85, spec=0.15, bump=0.35, bump_scale=260, var=0.0),
        stitch=mat('fm_stitch', '#e9b44c', rough=0.6),
        brass=mat('fm_brass', '#d9a441', rough=0.3, metal=0.8, spec=0.6),
        boots=mat('fm_boots_' + look, P['boots'], rough=0.3, spec=0.6, coat=0.3),
        sole=mat('fm_sole', '#4a3a2c', rough=0.8),
        hat=mat('fm_hat', P['hat'], rough=0.8, spec=0.15, grain=0.35, grain_scale=(30, 30, 3)),
        band=mat('fm_band_' + key, O.get('band', P['band']), rough=0.6),
        white=mat('fm_white', '#fbf8f2', rough=0.25, spec=0.6, coat=0.2),
        iris=mat('fm_iris_' + look, P['iris'], rough=0.2, spec=0.6),
        pupil=mat('fm_pupil', '#0a0706', rough=0.2, spec=0.6),
        shine=mat('fm_shine', '#ffffff', rough=0.2, emission=('#ffffff', 3.0)),
        lid=mat('fm_lid_' + look, P['skin'], rough=0.55, spec=0.3, sss=0.2),
        line=mat('fm_line', '#3b1d14', rough=0.6),
        mouth=mat('fm_mouth', '#5c1d1f', rough=0.6),
        teeth=mat('fm_teeth', '#fbf6ec', rough=0.3, spec=0.5),
        tongue=mat('fm_tongue', '#e06d78', rough=0.45, sss=0.2),
    )
    _F[key] = d; return d


def judge_mats(look, key):
    """The judge's own clothes (he never wears the farmers' bought outfits): the tweed is named like the farmers' shirts
    (fm_shirt_ / fm_shirtarm_) so the browser draws its check per pixel the same way, with the tweed's colours."""
    P = LOOKS[look]
    d = dict(
        skin=mat('fm_skin_' + look, P['skin'], rough=0.55, spec=0.3, sss=0.25),
        nose=mat('fm_nose_' + look, P['skin'], rough=0.5, spec=0.35, sss=0.3, ramp=[(0, P['skin']), (1, P['blush'])]),
        hair=mat('fm_hair_' + look, P['hair'], rough=0.6, spec=0.3, sheen=0.3, bump=0.25, bump_scale=90),
        shirt=plaid('fm_shirt_' + look, P['shirt']), shirt_arm=plaid('fm_shirtarm_' + look, P['shirt'], axes=('X', 'Z')),
        denim=mat('fm_trousers_' + look, P['denim'], rough=0.85, spec=0.15, bump=0.3, bump_scale=260),
        boots=mat('fm_boots_' + look, P['boots'], rough=0.35, spec=0.5, coat=0.3),
        sole=mat('fm_sole', '#4a3a2c', rough=0.8),
        band=mat('fm_band_' + key, P['band'], rough=0.6),
        white=mat('fm_white', '#fbf8f2', rough=0.25, spec=0.6, coat=0.2),
        iris=mat('fm_iris_' + look, P['iris'], rough=0.2, spec=0.6),
        pupil=mat('fm_pupil', '#0a0706', rough=0.2, spec=0.6),
        shine=mat('fm_shine', '#ffffff', rough=0.2, emission=('#ffffff', 3.0)),
        lid=mat('fm_lid_' + look, P['skin'], rough=0.55, spec=0.3, sss=0.2),
        line=mat('fm_line', '#3b1d14', rough=0.6),
        mouth=mat('fm_mouth', '#5c1d1f', rough=0.6),
        teeth=mat('fm_teeth', '#fbf6ec', rough=0.3, spec=0.5),
        tongue=mat('fm_tongue', '#e06d78', rough=0.45, sss=0.2),
        jshirt=mat('fm_jshirt_' + look, P['jshirt'], rough=0.8, sheen=0.2),
        tie=mat('fm_tie_' + look, P['tie'], rough=0.5, sheen=0.3),
        square=mat('fm_square_' + look, P['square'], rough=0.5, sheen=0.3),
        lapel=mat('fm_lapel_' + look, P['lapel'], rough=0.9),
        button=mat('fm_jbutton', '#4a3322', rough=0.35, spec=0.5),
        stache=mat('fm_stache_' + look, P['stache'], rough=0.7, sheen=0.4, bump=0.3, bump_scale=160),
        rims=mat('fm_rims_' + look, P['rims'], rough=0.3, spec=0.6),
        felt=mat('fm_felt_' + look, P['hat'], rough=0.85, sheen=0.3, bump=0.2, bump_scale=200),
        feather=mat('fm_feather_' + look, '#b8642e', rough=0.6, sheen=0.3), quill=mat('fm_quill_' + look, '#3a2a1e', rough=0.6),
    )
    _F[key] = d; return d


def judge_torso(chest, Mt):
    """The judge's tweed jacket over a cream shirt and a red tie, on the farmers' own torso (a little rounder in front):
    the V of the jacket shows the shirt and the tie, the collar shows all round under the jacket's; lapels, two buttons,
    pocket flaps and a mustard handkerchief in the breast pocket."""
    E = [('ELLIPSOID', (0.012, 0, -0.13), 0.165 * K, (0.92, 1.05, 0.85), 2.0),
         ('ELLIPSOID', (0.0, 0, 0.07), 0.15 * K, (0.85, 1.12, 0.95), 2.0),
         ('BALL', (-0.005, 0.15, 0.15), 0.07 * K, None, 2.0), ('BALL', (-0.005, -0.15, 0.15), 0.07 * K, None, 2.0),
         ('ELLIPSOID', (0.0, 0, 0.25), 0.058 * K, (1, 1, 1.2), 2.0),
         ('ELLIPSOID', (0.06, 0, -0.1), 0.1 * K, (1.0, 1.25, 0.95), 2.0)]           # (a comfortable tummy)
    torso = metaball_mesh('torso', E, res=0.008, m=Mt['shirt'], parent=chest)
    for k in ('jshirt', 'tie'): torso.data.materials.append(Mt[k])
    ZV, NECK = 0.035, 0.262                                          # the V's bottom, where the collar starts
    def vhalf(z): return 0.012 + (z - ZV) * 0.36
    for poly in torso.data.polygons:
        c = poly.center
        if c.x > 0.02 and ZV < c.z < NECK + 0.02 and abs(c.y) < vhalf(c.z):
            poly.material_index = 2 if abs(c.y) < 0.019 + (c.z - ZV) * 0.03 and c.z < NECK - 0.012 else 1
        elif c.z > NECK + 0.012 and c.x > -0.045: poly.material_index = 1          # the shirt collar round the neck
    surfT = HC.surface_finder(torso)
    def on_torso(y, z, off=0.004):
        p, n = surfT(Vector((1.0, y * 6, z * 3)).normalized(), origin=(0, y, z)); return p + n * off
    def on_front(y, z, off):                                         # (straight in from the front: the V's edges)
        p, n = surfT(Vector((1.0, y * 1.5, 0.15)).normalized(), origin=(0, y * 0.5, z)); return p + n * off
    for sd in (1, -1):                                               # the lapels along the V
        pts = [on_front(sd * (vhalf(z) + 0.004), z, 0.005) for z in [ZV + (NECK - 0.012 - ZV) * i / 7 for i in range(8)]]
        o = curve_line_world('lapel', pts, 0.009, Mt['lapel'], chest); o.data.bevel_resolution = 2
        cp, cn = surfT(Vector((0.7, sd * 0.8, 0.35)).normalized(), origin=(0, sd * 0.03, NECK))          # the shirt collar's points
        B = HC.basis(cp + cn * 0.004, Vector((0.25, -sd * 0.6, -1.0)), cn)
        o = sphere('collarpt', 1.0, (0, 0, 0), m=Mt['jshirt'], parent=chest, seg=12, rings=8)
        o.matrix_basis = B @ Matrix.Diagonal((0.034, 0.006, 0.02, 1))
    kp, kn = surfT(Vector((1.0, 0, 0.9)).normalized(), origin=(0, 0, NECK - 0.012))         # the tie's knot
    sphere('tieknot', 1.0, tuple(kp + kn * 0.004), (0.018, 0.022, 0.02), m=Mt['tie'], parent=chest, seg=14, rings=10)
    for z in (-0.005, -0.075):                                       # two buttons
        b = sphere('jbutton', 0.013, tuple(on_torso(0.0, z, 0.003)), (0.5, 1, 1), m=Mt['button'], parent=chest, seg=14, rings=8)
    for sd in (1, -1):                                               # pocket flaps
        p, n = surfT(Vector((1.0, sd * 0.9, -0.35)).normalized(), origin=(0, sd * 0.08, -0.12))
        o = box('pflap', (0.012, 0.085, 0.03), (0, 0, 0), (0, 0, 0), Mt['shirt'], bevel=0.005, parent=chest)
        o.matrix_basis = HC.basis(p + n * 0.006, n, Vector((0, 0, 1))) @ Matrix.Rotation(math.radians(90), 4, 'X')
    p, n = surfT(Vector((1.0, 0.8, 0.45)).normalized(), origin=(0, 0.1, 0.13))      # the breast pocket and its handkerchief
    Bp = HC.basis(p + n * 0.004, Vector((0, 0, 1)), n)
    for (u, v, s_) in ((0.012, 0.0, 1.0), (0.018, 0.016, 0.8), (0.016, -0.015, 0.8)):
        o = sphere('hanky', 1.0, (0, 0, 0), m=Mt['square'], parent=chest, seg=10, rings=6)
        o.matrix_basis = Bp @ Matrix.Translation(Vector((u, 0.002, v))) @ Matrix.Diagonal((0.016 * s_, 0.005, 0.011 * s_, 1))
    return torso


def judge_face(hd, hr, surf, Mt):
    """Little round glasses (wire rims in front of the eyes, a bridge over the nose, arms back to the ears) and a white
    moustache under the nose, clear of the mouth."""
    R = 0.037; rim = Mt['rims']; ends = {}
    for s in (1, -1):
        n = Vector((0.9, s * 0.36, 0.06)).normalized(); sp_, _ = surf(n); ic = sp_ - n * 0.014
        up = Vector((0, 0, 1)); Zl = (up - n * up.dot(n)).normalized(); Xl = n.cross(Zl)
        c = ic + n * (R + 0.013); rr = 0.046
        pts = [c + (Xl * math.cos(t) + Zl * math.sin(t)) * rr for t in [i / 28 * math.tau for i in range(29)]]
        o = curve_line_world('glassrim', pts, 0.0034, rim, hd); o.data.bevel_resolution = 1
        ends[s] = (c + Xl * s * rr, c - Xl * s * rr + Zl * 0.008)          # (its inner edge, by the nose; its outer edge)
        ep, en = surf((0.05, s * 1.0, 0.0))                          # the arm back over the ear
        pts = [ends[s][1], ends[s][1] - n * 0.02 + en * 0.004, ep + en * 0.006 + Vector((0.02, 0, 0.012))]
        o = curve_line_world('glassarm', pts, 0.0026, rim, hd); o.data.bevel_resolution = 1
    a, b = ends[1][0], ends[-1][0]; mid = (a + b) / 2
    bp, bn = surf((mid - Vector()).normalized())
    pts = [a, a.lerp(bp + bn * 0.016, 0.6) + Vector((0, 0, 0.004)), bp + bn * 0.016 + Vector((0, 0, 0.006)), b.lerp(bp + bn * 0.016, 0.6) + Vector((0, 0, 0.004)), b]
    o = curve_line_world('glassbridge', pts, 0.003, rim, hd); o.data.bevel_resolution = 1
    E = []
    for i in range(11):
        k = -1 + 2 * i / 10
        p, nrm = surf((0.96, k * 0.46, -0.31 - 0.13 * k * k))
        E.append(('BALL', tuple(p + nrm * 0.004), (0.0165 - 0.005 * abs(k) ** 1.5) * K, None, 2.0))
    metaball_mesh('moustache', E, res=0.004, m=Mt['stache'], parent=hd)


def judge_hat(hd, hr, Mt):
    """A brown felt hat: a rounded crown pinched at the front, a short brim snapped down in front and up at the back, a dark
    green band and a pheasant feather tucked into it."""
    h = empty('hat', (-0.012, 0, hr * 0.64), (0, math.radians(HAT_TILT * 0.6), 0), hd); h.scale = (hr / 0.165,) * 3
    felt = Mt['felt']; z0 = -0.03                                    # (it sits down round his head, not on top of it)
    cyl('crown', 0.14, 0.13, (0, 0, z0 + 0.065), (0, 0, 0), felt, verts=40, r2=0.122, bevel=0.035, parent=h)
    sphere('crowntop', 1.0, (-0.008, 0, z0 + 0.124), (0.118, 0.108, 0.036), m=felt, parent=h, seg=32, rings=12)
    for sd in (1, -1): sphere('pinch', 1.0, (0.066, sd * 0.062, z0 + 0.104), (0.042, 0.014, 0.03), (sd * 0.5, 0, 0), m=felt, parent=h, seg=14, rings=8)
    me = bpy.data.meshes.new('brim'); bm = bmesh.new(); rings = []
    for k in range(6):
        f = k / 5; r = 0.126 + (0.228 - 0.126) * f
        rings.append([bm.verts.new((math.cos(a) * r, math.sin(a) * r * 0.95,
                                    -0.024 * f * f * max(0.0, math.cos(a)) + 0.05 * f * f * max(0.0, -math.cos(a)) ** 1.5 + 0.014 * f * f * math.sin(a) ** 2))
                      for a in [i / 64 * math.tau for i in range(64)]])
    for k in range(5):
        for i in range(64):
            j = (i + 1) % 64; bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))
    bm.to_mesh(me); bm.free()
    br = link(bpy.data.objects.new('brim', me)); setmat(br, felt); br.parent = h; br.location = (0, 0, z0 + 0.012)
    sm = br.modifiers.new('s', 'SOLIDIFY'); sm.thickness = 0.012; sm.offset = 0; subsurf(br, 2)
    for p in br.data.polygons: p.use_smooth = True
    cyl('band', 0.1415, 0.03, (0, 0, z0 + 0.03), (0, 0, 0), Mt['band'], verts=40, r2=0.139, bevel=0.004, parent=h)
    sphere('feather', 1.0, (-0.04, 0.14, z0 + 0.07), (0.09, 0.008, 0.019), (math.radians(8), math.radians(-28), math.radians(-12)), m=Mt['feather'], parent=h, seg=16, rings=8)
    sphere('quill', 1.0, (-0.11, 0.132, z0 + 0.105), (0.035, 0.007, 0.012), (math.radians(8), math.radians(-28), math.radians(-12)), m=Mt['quill'], parent=h, seg=12, rings=6)


# ------------------------------------------------------------------ the village band: the band's uniform on the farmers' rig
def band_mats(look, key):
    """The band's uniform (never the farmers' bought outfits): plain colours, nothing drawn per pixel in the browser."""
    P = LOOKS[look]
    d = dict(
        skin=mat('fm_skin_' + look, P['skin'], rough=0.55, spec=0.3, sss=0.25),
        nose=mat('fm_nose_' + look, P['skin'], rough=0.5, spec=0.35, sss=0.3, ramp=[(0, P['skin']), (1, P['blush'])]),
        hair=mat('fm_hair_' + look, P['hair'], rough=0.6, spec=0.3, sheen=0.35, bump=0.25, bump_scale=110),
        brow=mat('fm_brow_' + look, P.get('brow', P['hair']), rough=0.6),
        shirt=mat('fm_jacket_' + look, P['shirt'][0], rough=0.8, sheen=0.3, bump=0.2, bump_scale=300),
        denim=mat('fm_trousers_' + look, P['denim'], rough=0.8, sheen=0.2, bump=0.2, bump_scale=300),
        boots=mat('fm_boots_' + look, P['boots'], rough=0.25, spec=0.6, coat=0.5),
        sole=mat('fm_sole', '#4a3a2c', rough=0.8),
        band=mat('fm_band_' + key, P['band'], rough=0.6),
        hat=mat('fm_cap_' + look, P['hat'], rough=0.75, sheen=0.3),
        red=mat('fm_bred', '#c33b32', rough=0.6, sheen=0.3),
        gold=mat('fm_bgold', '#e2b448', rough=0.3, metal=0.8, spec=0.6),
        belt=mat('fm_bbelt', '#f6f2e8', rough=0.5, sheen=0.2),
        peak=mat('fm_bpeak', '#141318', rough=0.2, spec=0.7, coat=0.6),
        white=mat('fm_white', '#fbf8f2', rough=0.25, spec=0.6, coat=0.2),
        iris=mat('fm_iris_' + look, P['iris'], rough=0.2, spec=0.6),
        pupil=mat('fm_pupil', '#0a0706', rough=0.2, spec=0.6),
        shine=mat('fm_shine', '#ffffff', rough=0.2, emission=('#ffffff', 3.0)),
        lid=mat('fm_lid_' + look, P['skin'], rough=0.55, spec=0.3, sss=0.2),
        line=mat('fm_line', '#3b1d14', rough=0.6),
        mouth=mat('fm_mouth', '#5c1d1f', rough=0.6),
        teeth=mat('fm_teeth', '#fbf6ec', rough=0.3, spec=0.5),
        tongue=mat('fm_tongue', '#e06d78', rough=0.45, sss=0.2),
        stache=mat('fm_stache_' + look, P.get('stache', P['hair']), rough=0.7, sheen=0.4, bump=0.3, bump_scale=160),
        freckle=mat('fm_freckle_' + look, '#c98a63', rough=0.6),
    )
    d['shirt_arm'] = d['shirt']
    _F[key] = d; return d


def band_torso(chest, Mt, P):
    """The band's jacket on the farmers' own torso (Old Tom's a good deal rounder in front): a red stand-up collar, five
    gold buttons down the front, three lines of gold braid across the chest, gold epaulettes on the shoulders, a white belt
    with a gold buckle at the waist."""
    E = [('ELLIPSOID', (0.012, 0, -0.13), 0.165 * K, (0.92, 1.05, 0.85), 2.0),
         ('ELLIPSOID', (0.0, 0, 0.07), 0.15 * K, (0.85, 1.12, 0.95), 2.0),
         ('BALL', (-0.005, 0.15, 0.15), 0.07 * K, None, 2.0), ('BALL', (-0.005, -0.15, 0.15), 0.07 * K, None, 2.0),
         ('ELLIPSOID', (0.0, 0, 0.25), 0.058 * K, (1, 1, 1.2), 2.0)]
    if P.get('round'): E += [('ELLIPSOID', (0.07, 0, -0.08), 0.11 * K, (1.05, 1.35, 1.0), 2.0), ('ELLIPSOID', (0.06, 0, 0.06), 0.09 * K, (0.9, 1.4, 0.75), 2.0)]
    torso = metaball_mesh('torso', E, res=0.008, m=Mt['shirt'], parent=chest)
    surfT = HC.surface_finder(torso)
    def on_front(y, z, off=0.005):                                   # (straight in from the front)
        p, n = surfT(Vector((1.0, 0, 0)), origin=(0, y, z)); return p + Vector((1.0, 0, 0)) * off
    def rad(z, a):
        p, _ = surfT(Vector((math.cos(a), math.sin(a), 0)), origin=(0, 0, z)); return math.hypot(p.x, p.y)
    # the stand-up collar round the neck, a gold line along its top
    NECK = 0.262
    lathe('bcollar', [(NECK - 0.03, lambda a: rad(NECK - 0.03, snap(a)) + 0.006, lambda a: rad(NECK - 0.03, snap(a)) + 0.006),
                      (NECK + 0.022, lambda a: rad(NECK - 0.03, snap(a)) - 0.004, lambda a: rad(NECK - 0.03, snap(a)) - 0.004)], Mt['red'], chest, thick=0.006)
    zc = NECK + 0.02
    pts = [Vector((math.cos(a) * (rad(NECK - 0.03, snap(a)) - 0.002), math.sin(a) * (rad(NECK - 0.03, snap(a)) - 0.002), zc)) for a in [i / 48 * math.tau for i in range(49)]]
    curve_line_world('bcollartop', pts, 0.0035, Mt['gold'], chest)
    # five gold buttons down the front, gold braid across the chest
    for z in (0.18, 0.115, 0.05, -0.015, -0.08):
        sphere('bbutton', 0.012, tuple(on_front(0.0, z, 0.004)), (0.55, 1, 1), m=Mt['gold'], parent=chest, seg=14, rings=8)
    for z in (0.15, 0.085, 0.02):
        pts = [on_front(y, z, 0.004) for y in [-0.075 + 0.15 * i / 10 for i in range(11)]]
        o = curve_line_world('bbraid', pts, 0.0038, Mt['gold'], chest); o.data.bevel_resolution = 1
        for sd in (1, -1): sphere('bknot', 0.008, tuple(on_front(sd * 0.078, z, 0.004)), (0.6, 1, 1), m=Mt['gold'], parent=chest, seg=12, rings=8)
    # the epaulettes: a gold pad on each shoulder, its fringe of little cords
    for sd in (1, -1):
        sp, sn = surfT(Vector((0.0, sd * 0.45, 1.0)).normalized(), origin=(-0.005, sd * 0.15, 0.15))          # (on top of the shoulder)
        c = sp + sn * 0.006
        o = sphere('epaul', 1.0, (0, 0, 0), m=Mt['gold'], parent=chest, seg=18, rings=10)
        o.matrix_basis = HC.basis(c, Vector((0, sd, 0)), sn) @ Matrix.Diagonal((0.06, 0.016, 0.05, 1))          # (flat on it: thin along its normal)
        for i in range(9):                                           # (its fringe along the outer edge, hanging)
            a = -0.5 * math.pi + math.pi * i / 8
            q = c + Vector((math.sin(a) * 0.046, sd * 0.05 * math.cos(a) ** 0.5, 0)) + Vector((0, sd * 0.012, -0.016))
            cyl('efringe', 0.0045, 0.026, tuple(q), (0, 0, 0), Mt['gold'], verts=6, bevel=0.0, parent=chest)
    # the white belt at the waist, its gold buckle
    zw = -0.12
    lathe('bbelt', [(zw - 0.016, lambda a: rad(zw, snap(a)) + 0.006, lambda a: rad(zw, snap(a)) + 0.006), (zw + 0.016, lambda a: rad(zw, snap(a)) + 0.005, lambda a: rad(zw, snap(a)) + 0.005)], Mt['belt'], chest, thick=0.006)
    bk = on_front(0.0, zw, 0.012)
    box('bbuckle', (0.008, 0.04, 0.03), tuple(bk), (0, 0, 0), Mt['gold'], bevel=0.004, parent=chest)
    # below the belt, the jacket's short skirt over the hips, open a little at the front, a gold line round its hem
    z1 = zw - 0.15; R0 = {snap(a): rad(zw - 0.016, a) for a in [i / 48 * math.tau for i in range(48)]}
    def rr(t, a): base = rad(zw - 0.016 - 0.15 * t, a) + 0.008; return max(base, R0[snap(a)] + 0.006 + 0.028 * t)
    rings = [((lambda t: (lambda a: zw - 0.016 - 0.15 * t))(t), (lambda t: (lambda a: rr(t, a)))(t), (lambda t: (lambda a: rr(t, a)))(t)) for t in [i / 6 for i in range(7)]]
    lathe('bskirt', rings, Mt['shirt'], chest, math.radians(14), math.radians(346), thick=0.007)
    pts = [Vector((math.cos(a) * (rr(1, a) + 0.003), math.sin(a) * (rr(1, a) + 0.003), z1)) for a in [math.radians(14 + 332 * i / 40) for i in range(41)]]
    curve_line_world('bskirthem', pts, 0.004, Mt['gold'], chest)
    return torso


def band_cap(hd, hr, Mt):
    """The band's peaked cap: a flat round top a little wider than its band, a red band with a gold badge in front, a
    shiny black peak over the eyes, a gold cord across the front above it."""
    h = empty('hat', (-0.012, 0, hr * 0.64), (0, math.radians(HAT_TILT * 0.6), 0), hd); h.scale = (hr / 0.165,) * 3
    z0 = -0.03
    cyl('capside', 0.138, 0.07, (0, 0, z0 + 0.045), (0, 0, 0), Mt['hat'], verts=40, r2=0.15, bevel=0.012, parent=h)
    o = sphere('captop', 1.0, (0.008, 0, z0 + 0.085), (0.165, 0.155, 0.024), m=Mt['hat'], parent=h, seg=36, rings=12)
    cyl('capband', 0.141, 0.032, (0, 0, z0 + 0.018), (0, 0, 0), Mt['band'], verts=40, r2=0.141, bevel=0.004, parent=h)
    sphere('capbadge', 1.0, (0.142, 0, z0 + 0.035), (0.008, 0.022, 0.026), m=Mt['gold'], parent=h, seg=14, rings=10)
    sphere('capbadge2', 1.0, (0.146, 0, z0 + 0.035), (0.004, 0.011, 0.013), m=Mt['red'], parent=h, seg=10, rings=8)
    me = bpy.data.meshes.new('cappeak'); bm = bmesh.new(); rows = []
    for k in range(5):                                               # (a half moon out in front, dipping a little)
        f = k / 4; rows.append([bm.verts.new((math.cos(a) * (0.13 + 0.075 * f * math.cos(a) ** 0.5), math.sin(a) * (0.13 + 0.02 * f), -0.035 * f)) for a in [(-0.5 + i / 20) * math.pi * 0.95 for i in range(21)]])
    for k in range(4):
        for i in range(20): bm.faces.new((rows[k][i], rows[k][i + 1], rows[k + 1][i + 1], rows[k + 1][i]))
    bm.to_mesh(me); bm.free()
    pk = link(bpy.data.objects.new('cappeak', me)); setmat(pk, Mt['peak']); pk.parent = h; pk.location = (0, 0, z0 + 0.004)
    sm = pk.modifiers.new('s', 'SOLIDIFY'); sm.thickness = 0.008; sm.offset = 0; subsurf(pk, 1)
    for p in pk.data.polygons: p.use_smooth = True
    pts = [Vector((math.cos(a) * 0.144, math.sin(a) * 0.144, z0 + 0.008 + 0.004 * math.cos(a))) for a in [(-0.32 + 0.64 * i / 12) * math.pi for i in range(13)]]
    curve_line_world('capcord', pts, 0.004, Mt['gold'], h)
    for sd in (1, -1): sphere('capbtn', 0.007, (math.cos(sd * 0.32 * math.pi) * 0.145, math.sin(sd * 0.32 * math.pi) * 0.145, z0 + 0.008), m=Mt['gold'], parent=h, seg=10, rings=6)


def band_face(look, hd, hr, surf, Mt):
    """Old Tom's bushy white beard (and a moustache in it); Marco's big black moustache, its ends turned up; Lily's
    freckles across her nose and cheeks."""
    P = LOOKS[look]
    if P.get('tombeard'):
        E = []
        for i in range(17):
            a = math.radians(-96 + i * 12)
            for zz, rr in ((-0.5, 0.034), (-0.72, 0.04), (-0.9, 0.04), (-1.08, 0.034)):
                d = Vector((math.cos(a) * (0.85 if zz > -0.95 else 0.55), math.sin(a), zz)).normalized()
                if zz == -0.5 and abs(math.degrees(a)) < 46: continue      # (the mouth clear)
                p, n = surf(d); E.append(('BALL', tuple(p + n * 0.008), rr * K, None, 2.0))
        for sd in (1, -1):
            p, n = surf((0.2, sd * 1.0, -0.25)); E.append(('ELLIPSOID', tuple(p), 0.028 * K, (0.7, 0.7, 1.4), 2.0))
        metaball_mesh('beard', E, res=0.005, m=Mt['hair'], parent=hd)
        E = []
        for i in range(11):
            k = -1 + 2 * i / 10; p, nrm = surf((0.96, k * 0.5, -0.31 - 0.16 * k * k))
            E.append(('BALL', tuple(p + nrm * 0.006), (0.02 - 0.006 * abs(k) ** 1.5) * K, None, 2.0))
        metaball_mesh('moustache', E, res=0.004, m=Mt['hair'], parent=hd)
    if P.get('stache'):
        E = []
        for i in range(13):
            k = -1 + 2 * i / 12; p, nrm = surf((0.96, k * 0.55, -0.3 - 0.1 * k * k + 0.12 * max(0, abs(k) - 0.7) * 3))
            E.append(('BALL', tuple(p + nrm * 0.005), (0.019 - 0.007 * abs(k) ** 1.5) * K, None, 2.0))
        metaball_mesh('moustache', E, res=0.004, m=Mt['stache'], parent=hd)
    if P.get('freckles'):
        random.seed(11)
        for sd in (1, -1):
            for i in range(7):
                p, n = surf((0.85, sd * (0.18 + random.uniform(0, 0.42)), -0.12 - random.uniform(0, 0.16)))
                sphere('freckle', 0.0032, tuple(p + n * 0.0005), m=Mt['freckle'], parent=hd, seg=6, rings=4)


# ------------------------------------------------------------------ the villagers (Mrs Potts first): their own clothes on the farmers' rig
def villager_mats(look, key):
    """A villager's own clothes (never the farmers' bought outfits); plain colours (nothing drawn per pixel in the browser)."""
    P = LOOKS[look]
    d = dict(
        skin=mat('fm_skin_' + look, P['skin'], rough=0.55, spec=0.3, sss=0.25),
        nose=mat('fm_nose_' + look, P['skin'], rough=0.5, spec=0.35, sss=0.3, ramp=[(0, P['skin']), (1, P['blush'])]),
        hair=mat('fm_hair_' + look, P['hair'], rough=0.65, spec=0.3, sheen=0.4, bump=0.3, bump_scale=120),
        brow=mat('fm_brow_' + look, P.get('brow', P['hair']), rough=0.6),
        shirt=mat('fm_cardi_' + look, P['cardi'], rough=0.95, sheen=0.5, bump=0.5, bump_scale=380),
        denim=mat('fm_tights_' + look, P['denim'], rough=0.6, sheen=0.3),
        boots=mat('fm_shoes_' + look, P['boots'], rough=0.3, spec=0.6, coat=0.4),
        sole=mat('fm_sole', '#4a3a2c', rough=0.8),
        band=mat('fm_band_' + key, P['band'], rough=0.6),
        white=mat('fm_white', '#fbf8f2', rough=0.25, spec=0.6, coat=0.2),
        iris=mat('fm_iris_' + look, P['iris'], rough=0.2, spec=0.6),
        pupil=mat('fm_pupil', '#0a0706', rough=0.2, spec=0.6),
        shine=mat('fm_shine', '#ffffff', rough=0.2, emission=('#ffffff', 3.0)),
        lid=mat('fm_lid_' + look, P['skin'], rough=0.55, spec=0.3, sss=0.2),
        line=mat('fm_line', '#3b1d14', rough=0.6),
        mouth=mat('fm_mouth', '#5c1d1f', rough=0.6),
        teeth=mat('fm_teeth', '#fbf6ec', rough=0.3, spec=0.5),
        tongue=mat('fm_tongue', '#e06d78', rough=0.45, sss=0.2),
        dress=mat('fm_dress_' + look, P['dress'], rough=0.8, sheen=0.3, bump=0.15, bump_scale=300),
        rib=mat('fm_rib_' + look, P['rib'], rough=0.95, sheen=0.5),
        apron=mat('fm_apron_' + look, P['apron'], rough=0.8, sheen=0.2),
        trim=mat('fm_trim_' + look, P['trim'], rough=0.6, sheen=0.3),
        pearl=mat('fm_pearl_' + look, P['pearl'], rough=0.2, spec=0.7, coat=0.5),
    )
    d['shirt_arm'] = d['shirt']
    _F[key] = d; return d


def lathe(name, rings, m, parent, a0=0.0, a1=None, thick=0.008, sub=1):
    """A surface of revolution round the parent's Z axis: rings = [(z, rx(a), ry(a)) ...] with rx, ry functions of the angle
    (or numbers); all the way round, or from a0 to a1 (radians, an open panel)."""
    me = bpy.data.meshes.new(name); bm = bmesh.new(); full = a1 is None; n = 48 if full else 28
    angs = [a0 + (a1 - a0) * i / (n - 1) for i in range(n)] if not full else [i / n * math.tau for i in range(n)]
    V = []
    for z, rx, ry in rings:
        V.append([bm.verts.new((math.cos(a) * (rx(a) if callable(rx) else rx), math.sin(a) * (ry(a) if callable(ry) else ry), z(a) if callable(z) else z)) for a in angs])
    for k in range(len(V) - 1):
        for i in range(n if full else n - 1):
            j = (i + 1) % n; bm.faces.new((V[k][i], V[k][j], V[k + 1][j], V[k + 1][i]))
    bm.normal_update()
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); setmat(o, m); o.parent = parent
    if thick:
        sm = o.modifiers.new('s', 'SOLIDIFY'); sm.thickness = thick; sm.offset = 0
    if sub: subsurf(o, sub)
    for p in o.data.polygons: p.use_smooth = True
    return o


def potts_torso(chest, Mt):
    """Mrs Potts: a comfortable figure in a sage cardigan, open in front over her lavender dress and the bib of a white
    apron (a pink trim round it, its strap round her neck), a round white collar, three pearly buttons; below the waist
    her dress's bell of a skirt to just under the knee, a scalloped white petticoat edge peeping out, the apron's skirt in
    front with a pocket, its bow at the back. The skirt hangs on the hips (the pelvis), the legs walk inside it."""
    E = [('ELLIPSOID', (0.012, 0, -0.13), 0.165 * K, (0.92, 1.05, 0.85), 2.0),
         ('ELLIPSOID', (0.0, 0, 0.07), 0.15 * K, (0.85, 1.12, 0.95), 2.0),
         ('BALL', (-0.005, 0.15, 0.15), 0.07 * K, None, 2.0), ('BALL', (-0.005, -0.15, 0.15), 0.07 * K, None, 2.0),
         ('ELLIPSOID', (0.0, 0, 0.25), 0.058 * K, (1, 1, 1.2), 2.0),
         ('ELLIPSOID', (0.05, 0, -0.09), 0.1 * K, (1.0, 1.3, 0.95), 2.0),           # (a comfortable figure)
         ('ELLIPSOID', (0.06, 0, 0.07), 0.085 * K, (0.9, 1.4, 0.7), 2.0)]
    torso = metaball_mesh('torso', E, res=0.008, m=Mt['shirt'], parent=chest)
    for k in ('dress', 'apron'): torso.data.materials.append(Mt[k])
    WAIST, BIBTOP, BIBW, OPEN = -0.1, 0.12, 0.068, 0.096
    bm = bmesh.new(); bm.from_mesh(torso.data)
    for co, no in (((0, 0, WAIST), (0, 0, 1)), ((0, 0, BIBTOP), (0, 0, 1)), ((0, BIBW, 0), (0, 1, 0)), ((0, -BIBW, 0), (0, 1, 0)), ((0, OPEN, 0), (0, 1, 0)), ((0, -OPEN, 0), (0, 1, 0))):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)
    bm.to_mesh(torso.data); bm.free(); torso.data.update()
    for poly in torso.data.polygons:
        c = poly.center; front = c.x > 0.02
        if c.z < WAIST: poly.material_index = 1
        elif front and abs(c.y) < BIBW and c.z < BIBTOP: poly.material_index = 2
        elif front and abs(c.y) < OPEN: poly.material_index = 1
    surfT = HC.surface_finder(torso)
    def on_torso(y, z, off=0.004):
        p, n = surfT(Vector((1.0, y * 6, z * 3)).normalized(), origin=(0, y, z)); return p + n * off
    def on_back(y, z, off=0.006):
        p, n = surfT(Vector((-1.0, y * 6, z * 3)).normalized(), origin=(0, y, z)); return p + n * off
    def over(y, x, off=0.006):
        p, n = surfT(Vector((x * 3, y * 2, 1.0)).normalized(), origin=(x, y, 0.1)); return p + n * off
    def on_front(y, z, off=0.005):                                   # (straight in from the front: the edges the colours meet at)
        p, n = surfT(Vector((1.0, 0, 0)), origin=(0, y, z)); return p + Vector((1.0, 0, 0)) * off
    def rad(z, a):                                                   # (the torso's own size round the middle at a height)
        p, _ = surfT(Vector((math.cos(a), math.sin(a), 0)), origin=(0, 0, z)); return math.hypot(p.x, p.y)
    # the bib's trim and its strap round the neck; the cardigan's ribbed edges and buttons
    pts = [on_front(-BIBW, WAIST + (BIBTOP - WAIST) * i / 8) for i in range(9)] + [on_front(y, BIBTOP) for y in [-BIBW + 2 * BIBW * i / 8 for i in range(1, 9)]] + \
        [on_front(BIBW, BIBTOP - (BIBTOP - WAIST) * i / 8) for i in range(1, 9)]
    curve_line_world('bibtrim', pts, 0.0042, Mt['trim'], chest)
    for sd in (1, -1):
        strap = [on_front(sd * 0.058, BIBTOP, 0.006), on_front(sd * 0.057, 0.17, 0.007), on_front(sd * 0.052, 0.225, 0.006)]          # (up to the neck, under her chin)
        o = curve_line_world('apstrap', strap, 0.009, Mt['apron'], chest); o.data.bevel_resolution = 2
        rim = [on_front(sd * (OPEN + 0.004), z, 0.006) for z in [WAIST + (0.225 - WAIST) * i / 8 for i in range(9)]]
        o = curve_line_world('cardedge', rim, 0.0085, Mt['rib'], chest); o.data.bevel_resolution = 2
        if sd > 0:
            for z in (0.0, 0.07, 0.14): sphere('cbutton', 0.011, tuple(on_front(OPEN + 0.016, z, 0.006)), (0.5, 1, 1), m=Mt['pearl'], parent=chest, seg=12, rings=8)
    for sd in (1, -1):                                               # (the cardigan's ribbed hem, round to the back)
        pts = []
        for i in range(19):
            a = sd * (math.radians(30) + math.radians(150) * i / 18)
            r_ = rad(WAIST + 0.008, a) + 0.007; pts.append(Vector((math.cos(a) * r_, math.sin(a) * r_, WAIST + 0.008)))
        o = curve_line_world('cardhem', pts, 0.011, Mt['rib'], chest); o.data.bevel_resolution = 2
    for sd in (1, -1):                                               # a round white collar
        cp, cn = surfT(Vector((0.75, sd * 0.55, 0.3)).normalized(), origin=(0, sd * 0.02, 0.255))
        o = sphere('collar', 1.0, (0, 0, 0), m=Mt['apron'], parent=chest, seg=16, rings=10)
        o.matrix_basis = HC.basis(cp + cn * 0.004, Vector((0.3, sd * 0.2, -1.0)), cn) @ Matrix.Diagonal((0.034, 0.008, 0.032, 1))
    # ---- below the waist, on the hips: the skirt (a bell from the waist to just under the knee, folds round its hem)
    pel = chest.parent; dz = chest.location.z                         # (the chest's height on the pelvis)
    z0, z1 = WAIST + 0.012, -0.29 - dz                                # (in the chest's frame: the waist; the hem 27 cm off the ground)
    A = [i / 48 * math.tau for i in range(48)]
    R0 = {snap(a): rad(z0, a) for a in A}
    def r_at(t, a, extra=0.0):
        base = rad(z0 + (z1 - z0) * t, a) + 0.01
        bell = R0[a] + 0.004 + (0.215 - R0[a]) * (1 - (1 - t) ** 1.7)
        fold = 0.007 * t * t * math.cos(7 * a)
        return max(base, bell) + fold + extra
    ts = [i / 10 for i in range(11)]
    rings = [((lambda t: (lambda a: z0 + dz + (z1 - z0) * t))(t), (lambda t: (lambda a: r_at(t, snap(a))))(t), (lambda t: (lambda a: r_at(t, snap(a)) * 1.04))(t)) for t in ts]
    lathe('skirt', rings, Mt['dress'], pel, thick=0.008)
    # the petticoat's scalloped edge just under the hem
    zh = z1 + dz
    lathe('petti', [(zh + 0.012, r_at(1, 0) - 0.006, (r_at(1, 0) - 0.006) * 1.04), ((lambda a: zh - 0.016 - 0.007 * abs(math.sin(12 * a))), r_at(1, 0) - 0.004, (r_at(1, 0) - 0.004) * 1.04)], Mt['apron'], pel, thick=0.004, sub=0)
    # the apron's skirt in front (a little out from the skirt), its pink trim and a pocket
    a0, a1 = -math.radians(62), math.radians(62)
    tA = [i / 8 * 0.84 for i in range(9)]
    rings = [((lambda t: (lambda a: z0 + dz + (z1 - z0) * t))(t), (lambda t: (lambda a: r_at(t, snap(a), 0.011)))(t), (lambda t: (lambda a: r_at(t, snap(a), 0.011) * 1.04))(t)) for t in tA]
    lathe('apskirt', rings, Mt['apron'], pel, a0, a1, thick=0.006)
    t = tA[-1]; zb = z0 + dz + (z1 - z0) * t
    pts = [Vector((math.cos(a) * r_at(t, snap(a), 0.014), math.sin(a) * r_at(t, snap(a), 0.014) * 1.04, zb)) for a in [a0 + (a1 - a0) * i / 24 for i in range(25)]]
    curve_line_world('aptrim', pts, 0.0055, Mt['trim'], pel)
    for a in (a0, a1):
        pts = [Vector((math.cos(a) * r_at(tt, snap(a), 0.014), math.sin(a) * r_at(tt, snap(a), 0.014) * 1.04, z0 + dz + (z1 - z0) * tt)) for tt in [i / 10 * 0.84 for i in range(11)]]
        curve_line_world('aptrim', pts, 0.0045, Mt['trim'], pel)
    ap = -math.radians(24); tp = 0.45; rp = r_at(tp, snap(ap), 0.02); zp = z0 + dz + (z1 - z0) * tp
    n_ = Vector((math.cos(ap), math.sin(ap) * 1.04, 0.25)).normalized()
    o = box('appocket', (0.008, 0.085, 0.068), (0, 0, 0), (0, 0, 0), Mt['apron'], bevel=0.008, segs=2, parent=pel)
    o.matrix_basis = HC.basis(Vector((math.cos(ap) * rp, math.sin(ap) * rp * 1.04, zp)), n_, Vector((0, 0, 1))) @ Matrix.Rotation(math.radians(90), 4, 'X')
    pk = Vector((math.cos(ap) * (rp + 0.006), math.sin(ap) * (rp + 0.006) * 1.04, zp + 0.03))
    t_ = Vector((-math.sin(ap), math.cos(ap), 0))
    curve_line_world('pktrim', [pk - t_ * 0.042 + Vector((0, 0, 0.002)), pk + t_ * 0.042 + Vector((0, 0, 0.002))], 0.0045, Mt['trim'], pel)
    # the apron's waistband all round and its bow at the back
    zw = WAIST + 0.004
    lathe('apband', [(zw - 0.014 + dz, lambda a: rad(zw, snap(a)) + 0.008, lambda a: rad(zw, snap(a)) + 0.008), (zw + 0.014 + dz, lambda a: rad(zw, snap(a)) + 0.006, lambda a: rad(zw, snap(a)) + 0.006)], Mt['apron'], pel, thick=0.004, sub=0)
    bx = -rad(zw, math.pi) - 0.012
    for sd in (1, -1):
        sphere('bowloop', 1.0, (bx - 0.004, sd * 0.032, zw + dz + 0.006), (0.012, 0.03, 0.019), (sd * 0.35, 0, 0), m=Mt['apron'], parent=pel, seg=14, rings=8)
        sphere('bowtail', 1.0, (bx + 0.002, sd * 0.016, zw + dz - 0.045), (0.008, 0.013, 0.042), (sd * -0.25, 0, 0), m=Mt['apron'], parent=pel, seg=12, rings=8)
    sphere('bowknot', 1.0, (bx - 0.006, 0, zw + dz + 0.002), (0.013, 0.014, 0.014), m=Mt['apron'], parent=pel, seg=12, rings=8)
    return torso


def snap(a):
    """An angle to the nearest of the 48 the torso was measured at (lathe's angles are those, or close)."""
    return round(round(a % math.tau / (math.tau / 48)) % 48 * (math.tau / 48), 5)


def potts_face(hd, hr, surf, Mt):
    """Pearl earrings below her ear lobes; little round gold glasses (GLASSES=0: none, to compare)."""
    if LOOKS['p'].get('glasses') and os.environ.get('GLASSES') != '0':
        R = 0.037; rim = mat('fm_vrims', '#c9a14a', rough=0.3, metal=0.7, spec=0.6); ends = {}
        for s in (1, -1):
            n = Vector((0.9, s * 0.36, 0.06)).normalized(); sp_, _ = surf(n); ic = sp_ - n * 0.014
            up = Vector((0, 0, 1)); Zl = (up - n * up.dot(n)).normalized(); Xl = n.cross(Zl)
            c = ic + n * (R + 0.013); rr = 0.046
            pts = [c + (Xl * math.cos(t) + Zl * math.sin(t)) * rr for t in [i / 28 * math.tau for i in range(29)]]
            o = curve_line_world('glassrim', pts, 0.003, rim, hd); o.data.bevel_resolution = 1
            ends[s] = (c + Xl * s * rr, c - Xl * s * rr + Zl * 0.008)
            ep, en = surf((0.05, s * 1.0, 0.0))
            pts = [ends[s][1], ends[s][1] - n * 0.02 + en * 0.004, ep + en * 0.006 + Vector((0.02, 0, 0.012))]
            o = curve_line_world('glassarm', pts, 0.0024, rim, hd); o.data.bevel_resolution = 1
        a, b = ends[1][0], ends[-1][0]; mid = (a + b) / 2
        bp, bn = surf((mid - Vector()).normalized())
        pts = [a, a.lerp(bp + bn * 0.016, 0.6) + Vector((0, 0, 0.004)), bp + bn * 0.016 + Vector((0, 0, 0.006)), b.lerp(bp + bn * 0.016, 0.6) + Vector((0, 0, 0.004)), b]
        o = curve_line_world('glassbridge', pts, 0.0028, rim, hd); o.data.bevel_resolution = 1
    for sd in (1, -1):
        ep, en = surf((0.05, sd * 1.0, -0.3))
        sphere('earring', 0.011, tuple(ep + en * 0.008 + Vector((0, 0, -0.006))), m=Mt['pearl'], parent=hd, seg=12, rings=8)


def potts_hair(hd, hr, surf, Mt):
    """White hair set in soft curls all over (little round puffs, so its edge is bumpy), up off the face and the ears, a
    round bun on top towards the back with a pink band round it."""
    E = []
    random.seed(7)
    for z, n, a0, a1, sink, r in ((-0.35, 9, 120, 240, 0.012, 0.034), (-0.12, 14, 75, 285, 0.01, 0.036), (0.12, 16, 58, 302, 0.008, 0.037),
                                  (0.38, 16, 40, 320, 0.008, 0.038), (0.7, 16, 0, 360, 0.01, 0.038), (1.0, 14, 0, 360, 0.012, 0.039),
                                  (1.45, 11, 0, 360, 0.014, 0.04), (2.2, 7, 0, 360, 0.016, 0.04), (4.0, 4, 0, 360, 0.018, 0.04)):
        for i in range(n):
            a = math.radians(a0 + (a1 - a0) * (i + random.uniform(-0.2, 0.2)) / (n if a1 - a0 >= 360 else n - 1))
            p, nm = surf(Vector((math.cos(a) * 0.95, math.sin(a), z)).normalized())
            E.append(('BALL', tuple(p - nm * sink), r * K, None, 2.0))
    p, nm = surf((0.0, 0.0, 1.0)); E.append(('BALL', tuple(p - nm * 0.02), 0.045 * K, None, 2.0))
    for x, z in ((0.0, 0.62), (-0.32, 0.56), (0.32, 0.56), (-0.6, 0.45), (0.6, 0.45), (-0.16, 0.66), (0.16, 0.66), (-0.45, 0.55), (0.45, 0.55)):      # (curls along the hairline, off the forehead)
        p, nm = surf((0.8, x, z)); E.append(('BALL', tuple(p - nm * 0.006), 0.03 * K, None, 2.0))
    metaball_mesh('vhair', E, res=0.006, m=Mt['hair'], parent=hd)
    empty('hat', (-0.012, 0, hr * 0.64), (0, 0, 0), hd)              # (no hat: its joint kept, empty, so the farmers' rig drives her the same)
    bp, bn = surf((-0.35, 0.0, 1.0))                                  # the bun
    c = bp + bn * 0.045
    sphere('bun', 1.0, tuple(c), (0.068, 0.07, 0.058), m=Mt['hair'], parent=hd, seg=24, rings=14, disp=0.08, disp_scale=3.0, seed=4)
    o = cyl('bunband', 0.052, 0.016, (0, 0, 0), (0, 0, 0), Mt['band'], verts=28, r2=0.05, bevel=0.005, parent=hd)
    o.matrix_basis = Matrix.Translation(bp + bn * 0.014) @ bn.to_track_quat('Z', 'Y').to_matrix().to_4x4()


# ------------------------------------------------------------------ poses and faces
# joint angles in degrees. shoulders: (x = out to the side, y = - raise forwards, z = twist); elbow: bend forwards (negative);
# hips: (x = out, y = - leg forwards); knee: bend backwards (positive); chest: (roll, pitch forwards +, yaw); head: (roll, pitch down +, yaw)
POSES = {
    'stand':   dict(),
    'turn':    dict(shL=(6, 0, 0), shR=(-6, 0, 0), elL=-8, elR=-8, hand=('relax', 'relax')),
    'wave':    dict(shL=(14, -4, 0), elL=-14, shR=(-128, -18, 0), elR=-28, wrR=(0, 0, 0), hand=('relax', 'open'), chest=(-3, 0, 0), head=(-6, -2, 0)),
    'telloff': dict(chest=(0, 10, 0), head=(0, 4, 0), shR=(-58, -28, 0), elR=(-108, 0, 0), wrR=(0, 0, 0), shL=(38, 18, 0), elL=(-70, -20, 0), hand=('fist', 'point'), hipL=(0, -8, 0), hipR=(0, 10, 0), kneeR=10),
    'worried': dict(head=(8, -4, 12), chest=(4, 4, 0), shL=(18, -55, 0), elL=-125, shR=(-18, -55, 0), elR=-125, hand=('relax', 'relax'), wrL=(0, -20, 0), wrR=(0, -20, 0)),
    'panic':   dict(chest=(0, 18, -6), head=(0, -6, -4), shR=(-10, -75, 0), elR=-15, shL=(8, 40, 0), elL=-50, hand=('fist', 'hold'), hipL=(0, -32, 0), kneeL=14, hipR=(0, 26, 0), kneeR=34, root_z=-0.01),
    'cuddle':  dict(head=(-6, 10, 0), chest=(0, -4, 0), shL=(6, -50, 0), elL=(-45, -72, 0), shR=(-6, -50, 0), elR=(45, -72, 0), hand=('relax', 'relax'), wrL=(0, 0, -20), wrR=(0, 0, 20)),
    # crouching down to stroke a hen: sits back on the heels, leans in, right hand out flat
    'pet':     dict(root_z=-0.285, hipL=(10, -100, 0), hipR=(-10, -100, 0), kneeL=150, kneeR=150, ankleL=-50, ankleR=-50,
                    chest=(0, 10, 0), head=(0, -4, 0), shR=(-10, -78, 0), elR=-14, wrR=(0, 6, 0), shL=(14, -30, 0), elL=-60, hand=('relax', 'open')),
    # (a villager's) her basket over her left forearm, the elbow bent, the hand relaxed
    'basket':  dict(shL=(16, -12, 0), elL=-92, wrL=(0, 0, 0), hand=('relax', 'relax')),
    'feed':    dict(chest=(0, 4, 12), head=(0, 8, 14), shR=(-62, -40, 0), elR=-25, shL=(10, -12, 0), elL=-20, hand=('open', 'hold')),
}
FACE = {
    'neutral': dict(up=0.75, lo=-0.8, look=(0, 0), brow=0.0, brow_h=0.2, mouth='smile', blush=0.35),
    'happy':   dict(up=0.95, lo=-0.62, smile=0.5, look=(0.0, 0.05), brow=-0.05, brow_h=0.5, mouth='grin', blush=0.6),
    'stern':   dict(up=0.55, lo=-0.62, tilt=18, look=(0.0, 0.0), brow=-0.75, brow_h=-0.1, mouth='talk', blush=0.3),
    'worried': dict(up=0.82, lo=-0.75, tilt=-14, look=(-0.55, 0.0), brow=0.75, brow_h=0.35, mouth='wavy', blush=0.2),
    'panic':   dict(up=1.0, lo=-1.0, eye=1.12, pupil=0.55, look=(0.0, 0.0), brow=0.6, brow_h=0.95, mouth='o', blush=0.0, fx='sweat'),
    'cuddle':  dict(closed='happy', brow=0.1, brow_h=0.45, mouth='smile', blush=1.0, fx='hearts'),
    'feeding': dict(up=0.9, lo=-0.66, smile=0.45, look=(0.35, -0.2), brow=0.0, brow_h=0.4, mouth='grin', blush=0.5),
}


def limb(name, L, r1, r2, m, parent):
    """Simple and sturdy: a tapered cylinder with a ball at each end (the balls hide the bend at the joints)."""
    c = cyl(name, r1, L, (0, 0, -L / 2), (0, 0, 0), m, verts=20, r2=r2, bevel=0.0, parent=parent)
    for p in c.data.polygons: p.use_smooth = True
    for mod in list(c.modifiers): c.modifiers.remove(mod)
    sphere(name + '_top', r1, (0, 0, 0), m=m, parent=parent, seg=20, rings=12)
    sphere(name + '_end', r2, (0, 0, -L), m=m, parent=parent, seg=20, rings=12)
    return c


def hand(side, shape, Mt, parent):
    """A friendly cartoon hand: a soft mitten for three fingers, a separate index finger and a thumb.
    shape: relax | open | point | fist | hold. The palm faces the body (towards -side*Y), fingers point down (-Z)."""
    s = side
    root = empty('hand', (0, 0, -0.012), (0, 0, 0), parent); root.scale = (1.35, 1.35, 1.35)
    sphere('palm', 1.0, (0, 0, -0.035), (0.03, 0.019, 0.036), m=Mt['skin'], parent=root, seg=20, rings=12)
    curl = {'relax': 25, 'open': 5, 'point': 95, 'fist': 105, 'hold': 85}[shape]
    icurl = {'relax': 18, 'open': 0, 'point': 0, 'fist': 110, 'hold': 85}[shape]
    spread = {'open': 14}.get(shape, 4)
    # three fingers as one soft mitten, bent at the knuckles
    k = empty('knuckle', (-0.004, 0, -0.064), (math.radians(-s * curl), 0, 0), root)
    sphere('mitten', 1.0, (0, 0, -0.02), (0.017, 0.016, 0.028), m=Mt['skin'], parent=k, seg=18, rings=12)
    # index finger
    ki = empty('idx', (0.018, 0, -0.06), (math.radians(-s * icurl), math.radians(-spread), 0), root)
    limb('index', 0.042 if shape == 'point' else 0.032, 0.0088, 0.008, Mt['skin'], ki)
    # thumb, on the front side of the hand
    kt = empty('thumb', (0.026, -s * 0.004, -0.022), (math.radians(-s * (40 if shape in ('fist', 'hold') else 20)), math.radians(-50), 0), root)
    limb('thumbf', 0.026, 0.0095, 0.008, Mt['skin'], kt)
    return root


def head_shape(name, hr, m, parent):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=40, radius=1.0)
    def bump(v, c, amt, sig):
        c = Vector(c).normalized(); return amt * math.exp(-((v - c).length_squared) / sig)
    for v in bm.verts:
        u = v.co.copy(); p = u.copy()
        out = 0.0
        for sd in (1, -1):
            out += bump(u, (0.7, sd * 0.55, -0.35), 0.08, 0.09)      # round cheeks
        out += bump(u, (0.8, 0.0, -0.6), 0.04, 0.06)                # little chin
        out -= bump(u, (0.95, 0.0, 0.05), 0.03, 0.05)               # a slightly flatter face
        p += u * out
        if u.z < -0.3: p.y *= 1 - 0.12 * (-u.z - 0.3)               # a softer jaw
        v.co = Vector((p.x * 0.96, p.y * 1.0, p.z * 1.06)) * hr
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); setmat(o, m); subsurf(o, 1)
    for poly in o.data.polygons: poly.use_smooth = True
    o.parent = parent
    return o


def decal(name, pts2, centre_dir, U, V, surf, m, parent, off=0.0012, fill=True):
    """Project a flat 2-D shape onto the face (pts2 in metres around the mouth point); a filled patch or a curve line."""
    out = []
    for (u, v) in pts2:
        d = (centre_dir + U * u + V * v).normalized()
        p, n = surf(d)
        out.append(p + n * off)
    if not fill: return out
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    vs = [bm.verts.new(p) for p in out]
    c = sum(out, Vector()) / len(out)
    cd = (c - Vector()).normalized(); pc, nc = surf(cd); cv = bm.verts.new(pc + nc * off)
    for i in range(len(vs)): bm.faces.new((cv, vs[i], vs[(i + 1) % len(vs)]))
    bm.normal_update()
    if sum(f.normal.dot(cd) for f in bm.faces) < 0: bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); setmat(o, m)
    for p in o.data.polygons: p.use_smooth = True
    o.parent = parent; return o


def mouth(kind, hd, hr, surf, Mt):
    """Mouth shapes drawn onto the face: smile, grin (open, teeth), talk, o (shout), wavy (worried), frown, flat."""
    cdir = Vector((0.93, 0, -0.43)).normalized() * hr
    U = Vector((0, 1, 0)); V = Vector((0, 0, 1)).cross(Vector((0, 1, 0))).cross(Vector((0, 1, 0)))
    V = Vector((0.3, 0, 0.95)).normalized()
    w = 0.042 * hr / 0.165
    def ring(fn, n=36): return [fn(i / n * math.tau) for i in range(n)]
    def line(pts, depth=0.0028):
        P = decal('m', pts, cdir, U, V, surf, Mt['line'], hd, off=0.0016, fill=False)
        curve_line_world('mline', P, depth, Mt['line'], hd)
    if kind in ('smile', 'frown', 'flat', 'wavy'):
        pts = []
        for i in range(25):
            u = -1 + 2 * i / 24
            v = {'smile': -0.32 * (1 - u * u) + 0.08 * u * u, 'frown': 0.25 * (1 - u * u) - 0.12, 'flat': -0.05 * u * u,
                 'wavy': 0.09 * math.sin(u * math.pi * 2.0) - 0.05}[kind]
            pts.append((u * w * (0.8 if kind == 'wavy' else 1.0), v * w))
        line(pts)
        return
    if kind == 'grin':      # a big open smile: straight-ish top, round bottom
        def outline(t):
            u = math.cos(t); s = math.sin(t)
            return (u * w * 1.05, (0.06 * w * (1 - u * u) - 0.02 * w) if s > 0 else (-0.62 * w * math.sqrt(max(0, 1 - u * u)) * (0.9 + 0.1 * abs(u))))
        top_teeth = lambda t: (math.cos(t) * w * 0.8, (0.03 * w) + math.sin(t) * 0.1 * w - 0.07 * w)
        tongue = lambda t: (math.cos(t) * w * 0.5, -0.45 * w + math.sin(t) * 0.13 * w)
    elif kind == 'talk':
        outline = lambda t: (math.cos(t) * w * 0.7, -0.18 * w + math.sin(t) * 0.3 * w)
        top_teeth = lambda t: (math.cos(t) * w * 0.55, 0.05 * w + math.sin(t) * 0.07 * w)
        tongue = lambda t: (math.cos(t) * w * 0.35, -0.36 * w + math.sin(t) * 0.08 * w)
    else:                   # 'o': a big shout
        outline = lambda t: (math.cos(t) * w * 0.55, -0.28 * w + math.sin(t) * 0.55 * w)
        top_teeth = lambda t: (math.cos(t) * w * 0.32, 0.2 * w + math.sin(t) * 0.05 * w)
        tongue = lambda t: (math.cos(t) * w * 0.32, -0.62 * w + math.sin(t) * 0.12 * w)
    decal('mouth', ring(outline), cdir, U, V, surf, Mt['mouth'], hd, off=0.0008)
    decal('teeth', ring(top_teeth), cdir, U, V, surf, Mt['teeth'], hd, off=0.0014)
    decal('tongue', ring(tongue), cdir, U, V, surf, Mt['tongue'], hd, off=0.0014)
    P = decal('lip', ring(outline, 48) + [ring(outline, 48)[0]], cdir, U, V, surf, Mt['line'], hd, off=0.0018, fill=False)
    curve_line_world('lipline', P, 0.0016, Mt['line'], hd)


def curve_line_world(name, pts, depth, m, parent):
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = depth; cu.bevel_resolution = 3; cu.use_fill_caps = True
    sp = cu.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts): sp.points[i].co = (p[0], p[1], p[2], 1.0)
    o = link(bpy.data.objects.new(name, cu)); o.data.materials.append(m); o.parent = parent
    return o


def _farmer_torso(chest, Mt):
    E = [('ELLIPSOID', (0.012, 0, -0.13), 0.165 * K, (0.92, 1.05, 0.85), 2.0),
         ('ELLIPSOID', (0.0, 0, 0.07), 0.15 * K, (0.85, 1.12, 0.95), 2.0),
         ('BALL', (-0.005, 0.15, 0.15), 0.07 * K, None, 2.0), ('BALL', (-0.005, -0.15, 0.15), 0.07 * K, None, 2.0),
         ('ELLIPSOID', (0.0, 0, 0.25), 0.058 * K, (1, 1, 1.2), 2.0)]
    torso = metaball_mesh('torso', E, res=0.008, m=Mt['shirt'], parent=chest)
    torso.data.materials.append(Mt['denim'])
    import bmesh                                                    # (cut along the waist and the bib's edges first, so where
    bm = bmesh.new(); bm.from_mesh(torso.data)                      # the shirt meets the denim is a clean line: a plain shirt
    for co, no in (((0, 0, -0.05), (0, 0, 1)), ((0, 0, 0.11), (0, 0, 1)), ((0, 0.085, 0), (0, 1, 0)), ((0, -0.085, 0), (0, 1, 0))):
        bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=co, plane_no=no)      # showed it jagged
    bm.to_mesh(torso.data); bm.free(); torso.data.update()
    for poly in torso.data.polygons:
        c = poly.center
        bib = c.x > 0.02 and abs(c.y) < 0.085 and c.z < 0.11
        if c.z < -0.05 or bib: poly.material_index = 1
    # bib edge stitching, straps and buttons
    surfT = HC.surface_finder(torso)
    def on_torso(y, z, off=0.004):
        p, n = surfT(Vector((1.0, y * 6, z * 3)).normalized(), origin=(0, y, z)); return p + n * off
    edge = [on_torso(-0.085, -0.05), on_torso(-0.085, 0.11), on_torso(0.085, 0.11), on_torso(0.085, -0.05)]
    pts = []
    for a, b in zip(edge[:-1], edge[1:]):
        for i in range(6): pts.append(a.lerp(b, i / 6))
    pts.append(edge[-1])
    curve_line_world('bibseam', pts, 0.0025, Mt['stitch'], chest)
    for sd in (1, -1):
        a = on_torso(sd * 0.07, 0.105, 0.006)
        def on_back(y, z, off=0.007):
            p, n = surfT(Vector((-1.0, y * 6, z * 3)).normalized(), origin=(0, y, z)); return p + n * off
        def over(y, x, off=0.008):                     # over the top of the shoulder
            p, n = surfT(Vector((x * 3, y * 2, 1.0)).normalized(), origin=(x, y, 0.1)); return p + n * off
        strap = [a, on_torso(sd * 0.085, 0.16, 0.008), over(sd * 0.1, 0.03), over(sd * 0.1, -0.05), on_back(sd * 0.085, 0.13), on_back(sd * 0.06, 0.03), on_back(sd * 0.03, -0.06)]
        o = curve_line_world('strap', strap, 0.016, Mt['denim'], chest)
        o.data.bevel_resolution = 2
        b = sphere('button', 0.012, tuple(a + Vector((0.003, 0, -0.004))), (0.5, 1, 1), m=Mt['brass'], parent=chest, seg=16, rings=10)
    O = OF()
    if O.get('rosette'):                                           # a prize rosette pinned on the bib
        rp, rn = surfT(Vector((1.0, 0.03 * 6, 0.075 * 3)).normalized(), origin=(0, 0.03, 0.075))
        B = HC.basis(rp + rn * 0.008, Vector((0, 0, 1)), rn)
        red = mat('fm_rosette', '#c8372d', rough=0.5, sheen=0.3); gd = mat('fm_rosgold', '#f2c14e', rough=0.3, metal=0.8)
        for i in range(12):
            a = i / 12 * math.tau
            o = sphere('pleat', 1.0, (0, 0, 0), m=red, parent=chest, seg=10, rings=6)
            o.matrix_basis = B @ Matrix.Translation(Vector((math.sin(a) * 0.022, 0.002, math.cos(a) * 0.022))) @ Matrix.Diagonal((0.014, 0.006, 0.014, 1))
        o = sphere('roscentre', 1.0, (0, 0, 0), m=gd, parent=chest, seg=16, rings=10); o.matrix_basis = B @ Matrix.Translation(Vector((0, 0.008, 0))) @ Matrix.Diagonal((0.017, 0.006, 0.017, 1))
        for sd in (1, -1):
            o = sphere('rostail', 1.0, (0, 0, 0), m=red, parent=chest, seg=10, rings=6)
            o.matrix_basis = B @ Matrix.Translation(Vector((-0.045, -0.002, sd * 0.012))) @ Matrix.Rotation(sd * 0.25, 4, 'Y') @ Matrix.Diagonal((0.035, 0.004, 0.011, 1))
    if O.get('scarf'):                                             # a cowboy's neckerchief
        sm_ = mat('fm_scarf', O['scarf'], rough=0.7, sheen=0.3, bump=0.2, bump_scale=200)
        bpy.ops.mesh.primitive_torus_add(major_radius=0.078, minor_radius=0.026, location=(0, 0, 0)); tor = bpy.context.object
        tor.parent = chest; tor.location = (0.005, 0, 0.268); tor.data.materials.append(sm_); bpy.ops.object.shade_smooth()
        o = sphere('scarftip', 1.0, (0.088, 0, 0.215), (0.02, 0.05, 0.05), (0, math.radians(-20), 0), m=sm_, parent=chest, seg=16, rings=10)
    pk = on_torso(0.0, 0.04, 0.003)
    box('pocket', (0.012, 0.075, 0.05), tuple(pk), (0, math.radians(-8), 0), Mt['denim'], bevel=0.006, parent=chest)

def build(look='m', pose='stand', expr='neutral', loc=(0, 0, 0), yaw=0.0, seed=3):
    random.seed(seed)
    P = LOOKS[look]; Mt = mats(look)
    Q = dict(POSES['stand']); Q.update(POSES[pose] if isinstance(pose, str) else pose)
    X = dict(FACE['neutral']); X.update(FACE[expr] if isinstance(expr, str) else expr)
    D = lambda a: tuple(math.radians(v) for v in a)
    root = empty('farmer_' + look, loc, (0, 0, yaw))
    pel = empty('pelvis', (0, 0, 0.56 + Q.get('root_z', 0)), (0, 0, 0), root)
    chest = empty('chest', (0, 0, 0.14), D(Q.get('chest', (0, 0, 0))), pel)
    J = P.get('judge', False); V = P.get('villager', False); BD = P.get('bandsman', False)
    if J: judge_torso(chest, Mt)
    elif V: potts_torso(chest, Mt)
    elif BD: band_torso(chest, Mt, P)
    # ---- torso: one soft shape, shirt above the waist, dungarees below and on the bib
    else: _farmer_torso(chest, Mt)
    # ---- head
    head = empty('head', (0, 0, 0.3), D(Q.get('head', (0, 0, 0))), chest)
    hr = 0.2; hs = hr / 0.165
    hd = empty('headc', (0.0, 0, 0.165), (0, 0, 0), head)
    hobj = head_shape('headm', hr, Mt['skin'], hd)
    surf = HC.surface_finder(hobj)
    if X.get('blush', 0) > 0.01:
        bc, _ = surf((0.75, 0.55, -0.3))
        hobj.data.materials[0] = HC.blush_face(Mt['skin'], X['blush'], 0.062, centre=(bc.x, abs(bc.y), bc.z))
        # blush_face sizes its oval for a hen's head; widen it for the farmer's bigger cheeks
        mm = hobj.data.materials[0]
        for n in mm.node_tree.nodes:
            if n.type == 'VECT_MATH' and n.operation == 'MULTIPLY': n.inputs[1].default_value = (1 / 0.05, 1 / 0.05, 1 / 0.035)
    np_, nn_ = surf((1.0, 0, -0.18))
    sphere('nose', 1.0, tuple(np_ - nn_ * 0.004), (0.021 * hs, 0.025 * hs, 0.02 * hs), m=Mt['nose'], parent=hd, seg=20, rings=12)
    for sd in (1, -1):
        ep, en = surf((0.0, sd * 1.0, -0.08))
        e = sphere('ear', 1.0, (0, 0, 0), m=Mt['skin'], parent=hd, seg=18, rings=12)
        e.matrix_basis = HC.basis(ep - en * 0.004, Vector((0.25, 0, 1)), en) @ Matrix.Diagonal((0.033 * hs, 0.013 * hs, 0.023 * hs, 1))
    # ---- eyes (same rig as the hens: lids, pupils, catchlights, brows)
    R = 0.037 * X.get('eye', 1.0)
    for s in (1, -1):
        n = Vector((0.9, s * 0.36, 0.06)).normalized()
        sp_, _ = surf(n)
        ic = sp_ - n * 0.014
        up = Vector((0, 0, 1)); Zl = (up - n * up.dot(n)).normalized(); Xl = n.cross(Zl)
        inner = Xl * s
        Fm = Matrix.Translation(ic) @ Matrix((Xl, n, Zl)).transposed().to_4x4()
        shut = X.get('closed')
        sphere('eyeball', R, tuple(ic), m=Mt['white'], parent=hd, seg=28, rings=16)
        lx, lz = X.get('look', (0, 0))
        d = (n + inner * lx * 0.5 + Zl * lz * 0.5).normalized()
        if not shut:
            HC.heart_pupil('iris', R, ic, d, R * 0.6, Mt['iris'], hd, outline=HC.circle_outline())
            HC.heart_pupil('pupil', R * 1.002, ic, d, R * 0.3 * X.get('pupil', 1.0), Mt['pupil'], hd, outline=HC.circle_outline())
            for (a, b_, r_) in ((0.45, 0.25, 0.2), (-0.3, -0.3, 0.09)):
                sd_ = (d + Zl * a + inner * b_).normalized()
                sphere('shine', R * r_, tuple(ic + sd_ * R * 1.0), m=Mt['shine'], parent=hd, seg=10, rings=6)
        Rl = R * 1.07
        tilt = math.radians(X.get('tilt', 0))
        if shut:
            HC.cap('lidfull', Rl, (0, 0, 1), -1.0, True, Mt['lid'], hd, Fm)
            pts = []
            for i in range(17):
                u = -1 + 2 * i / 16; x = u * R * 0.9
                z = 0.32 * R * (1 - u * u) - 0.05 * R
                y = math.sqrt(max(0.0, (Rl * 1.02) ** 2 - x * x - z * z)); pts.append((x, y, z))
            HC.curve_line('lash', pts, 0.0024, Mt['line'], hd, Fm)
        else:
            HC.cap('lidup', Rl, (math.sin(tilt) * s, 0, math.cos(tilt)), X.get('up', 0.75), True, Mt['lid'], hd, Fm)
            if X.get('smile'):
                lo_, sm_, R_l = X.get('lo', -0.7), X['smile'], Rl * 0.995
                HC.lid_patch('lidlo', R_l, lambda x: R_l * (lo_ + sm_ * (1 - (x / R_l) ** 2)), True, Mt['lid'], hd, Fm, thick=0.001)
            else:
                HC.cap('lidlo', Rl * 0.995, (0, 0, 1), X.get('lo', -0.8), False, Mt['lid'], hd, Fm)
            # upper lash line along the lid edge (thicker, with little flicks, on the 'f' look)
            lv = X.get('up', 0.75)
            if lv < 0.999:
                pts = []
                for i in range(21):
                    u = -0.98 + 1.96 * i / 20; x = u * Rl * math.sqrt(max(0, 1 - lv * lv))
                    z = lv * Rl - math.tan(tilt) * x * s if False else lv * Rl + (-math.sin(tilt) * s * x)
                    y2 = (Rl * 1.01) ** 2 - x * x - z * z
                    if y2 > 0: pts.append((x, math.sqrt(y2), z))
                if len(pts) > 2:
                    HC.curve_line('lashline', pts, 0.0028 if P['lashes'] else 0.0016, Mt['line'], hd, Fm)
                    if P['lashes']:
                        x0, y0, z0 = pts[-1] if s > 0 else pts[0]
                        HC.curve_line('flick', [(x0, y0, z0), (x0 + (-0.006 if s > 0 else 0.006) * 0, y0 + 0.002, z0 + 0.004)], 0.0016, Mt['line'], hd, Fm)
        # brow: a soft curved stroke of hair colour
        bsl, bh = X.get('brow', 0.0), X.get('brow_h', 0.0)
        bp_, bn_ = surf((ic + Zl * (R * (1.45 + 0.5 * bh))).normalized())
        bpos = bp_ + bn_ * 0.003
        ang = -bsl * math.radians(26) * s
        frame = HC.basis(bpos, Xl, bn_) @ Matrix.Rotation(ang, 4, 'Y')
        pts = []
        for i in range(9):
            u = -1 + 2 * i / 8
            pts.append(tuple(frame @ Vector((u * 0.036, 0.0, 0.008 * (1 - u * u)))))
        o = curve_line_world('brow', [Vector(p) for p in pts], P.get('brow_w') or (0.0088 if J else 0.0075 if look == 'm' else 0.0058), Mt.get('brow', Mt['hair']), hd)
    mouth(X.get('mouth', 'smile'), hd, hr, surf, Mt)
    if J: judge_face(hd, hr, surf, Mt)
    if V: potts_face(hd, hr, surf, Mt)
    if BD: band_face(look, hd, hr, surf, Mt)
    # ---- hair and hat
    if V: potts_hair(hd, hr, surf, Mt)
    else: hair(look, hd, hr, surf, Mt)
    if J: judge_hat(hd, hr, Mt)
    elif BD: band_cap(hd, hr, Mt)
    elif not V: hat(look, hd, hr, Mt)
    # ---- arms
    for side, key in ((1, 'L'), (-1, 'R')):
        sh = empty('shoulder' + key, (-0.005, side * 0.19, 0.155), D(Q.get('sh' + key, (side * 6, 0, 0))), chest)
        limb('upperarm', 0.2, 0.058, 0.05, Mt['shirt_arm'], sh)
        ev = Q.get('el' + key, -6); ev = (0, ev, 0) if isinstance(ev, (int, float)) else ev
        el = empty('elbow' + key, (0, 0, -0.2), D(ev), sh)
        if J or V or BD:                               # the judge: the tweed sleeve down to a cream shirt cuff at the wrist
            limb('forearm', 0.15, 0.05, 0.045, Mt['shirt_arm'], el)          # (Mrs Potts: her cardigan's, to a ribbed cuff; the band: a red cuff)
            cyl('scuff', 0.047 if V or BD else 0.043, 0.03, (0, 0, -0.158), (0, 0, 0), Mt['rib' if V else 'red' if BD else 'jshirt'], verts=24, r2=0.044 if V or BD else 0.04, bevel=0.005, parent=el)
            if BD: cyl('scuffg', 0.0475, 0.006, (0, 0, -0.144), (0, 0, 0), Mt['gold'], verts=24, bevel=0.002, parent=el)
            sphere('wristb', 0.034, (0, 0, -0.18), m=Mt['skin'], parent=el, seg=18, rings=12)
            wr = empty('wrist' + key, (0, 0, -0.18), D(Q.get('wr' + key, (0, 0, 0))), el)
            hs = Q.get('hand', ('relax', 'relax'))
            hand(side, hs[0] if side > 0 else hs[1], Mt, wr)
            continue
        cuff = bpy.data.meshes.new('cuff'); bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=False, segments=24, radius1=0.054, radius2=0.052, depth=0.034); bm.to_mesh(cuff); bm.free()
        co = link(bpy.data.objects.new('cuff', cuff)); setmat(co, Mt['shirt_arm']); co.parent = el; co.location = (0, 0, -0.012)
        sm = co.modifiers.new('s', 'SOLIDIFY'); sm.thickness = 0.008; subsurf(co, 1)
        for p in co.data.polygons: p.use_smooth = True
        limb('forearm', 0.18, 0.045, 0.036, Mt['skin'], el)
        wr = empty('wrist' + key, (0, 0, -0.18), D(Q.get('wr' + key, (0, 0, 0))), el)
        hs = Q.get('hand', ('relax', 'relax'))
        hand(side, hs[0] if side > 0 else hs[1], Mt, wr)
    # ---- legs and wellies
    for side, key in ((1, 'L'), (-1, 'R')):
        hp = empty('hip' + key, (0.0, side * 0.085, -0.05), D(Q.get('hip' + key, (0, 0, 0))), pel)
        limb('thigh', 0.17, 0.066 if V else 0.078, 0.056 if V else 0.066, Mt['denim'], hp)
        kn = empty('knee' + key, (0, 0, -0.17), (0, math.radians(Q.get('knee' + key, 0)), 0), hp)
        if V: limb('shin', 0.24, 0.05, 0.036, Mt['denim'], kn)          # (Mrs Potts: stockings down to her shoes)
        else: limb('shin', 0.2, 0.064, 0.058, Mt['denim'], kn)
        ank = Q.get('ankle' + key)                     # given: the foot's own angle; otherwise it follows the leg (walking)
        ank = math.radians(ank) if ank is not None else -math.radians(Q.get('knee' + key, 0)) - math.radians(Q.get('hip' + key, (0, 0, 0))[1]) * 0.6
        an = empty('ankle' + key, (0, 0, -0.24), (0, ank, 0), kn)
        if BD:                                         # the band: a red stripe down the outside of each leg
            box('stripe', (0.006, 0.014, 0.16), (0, side * 0.072, -0.085), (0, 0, 0), Mt['red'], bevel=0.002, parent=hp)
            box('stripe', (0.006, 0.014, 0.2), (0, side * 0.063, -0.1), (0, 0, 0), Mt['red'], bevel=0.002, parent=kn)
        if J or BD:                                    # the judge: grey trousers down over brown leather ankle boots
            cyl('hem', 0.064, 0.06, (0, 0, -0.205), (0, 0, 0), Mt['denim'], verts=24, r2=0.068, bevel=0.006, parent=kn)
            cyl('boot', 0.058, 0.09, (0, 0, 0.0), (0, 0, 0), Mt['boots'], verts=24, r2=0.056, bevel=0.01, parent=an)
            sphere('toe', 1.0, (0.062, 0, -0.045), (0.1, 0.063, 0.05), m=Mt['boots'], parent=an, seg=24, rings=14)
            sphere('heel', 1.0, (-0.01, 0, -0.05), (0.068, 0.062, 0.045), m=Mt['boots'], parent=an, seg=20, rings=12)
            cyl('sole', 0.066, 0.016, (0.042, 0, -0.091), (0, 0, 0), Mt['sole'], verts=24, bevel=0.005, parent=an).scale = (1.55, 1.0, 1.0)
            continue
        if V:                                          # Mrs Potts: little burgundy shoes with a strap and a low heel
            sphere('toe', 1.0, (0.052, 0, -0.064), (0.088, 0.05, 0.036), m=Mt['boots'], parent=an, seg=24, rings=14)
            sphere('heel', 1.0, (-0.012, 0, -0.06), (0.052, 0.046, 0.04), m=Mt['boots'], parent=an, seg=20, rings=12)
            cyl('sole', 0.05, 0.012, (0.03, 0, -0.094), (0, 0, 0), Mt['sole'], verts=24, bevel=0.004, parent=an).scale = (1.6, 1.0, 1.0)
            cyl('sheel', 0.026, 0.026, (-0.03, 0, -0.088), (0, 0, 0), Mt['sole'], verts=16, bevel=0.004, parent=an)
            pts = [(0.02 + 0.0 * math.cos(t), math.cos(t) * 0.046, -0.06 + math.sin(t) * 0.034) for t in [i / 12 * math.pi for i in range(13)]]
            curve_line_world('strap', [Vector(p) for p in pts], 0.006, Mt['boots'], an)
            sphere('sbutton', 0.008, (0.02, 0.046, -0.06), m=Mt['pearl'], parent=an, seg=10, rings=6)
            continue
        boot = cyl('boot', 0.07, 0.17, (0, 0, 0.065), (0, 0, 0), Mt['boots'], verts=24, r2=0.074, bevel=0.01, parent=an)
        sphere('toe', 1.0, (0.06, 0, -0.04), (0.11, 0.072, 0.06), m=Mt['boots'], parent=an, seg=24, rings=14)
        sphere('heel', 1.0, (-0.01, 0, -0.045), (0.075, 0.07, 0.05), m=Mt['boots'], parent=an, seg=20, rings=12)
        cyl('sole', 0.072, 0.018, (0.04, 0, -0.09), (0, 0, 0), Mt['sole'], verts=24, bevel=0.006, parent=an).scale = (1.55, 1.0, 1.0)
        rim = cyl('bootrim', 0.077, 0.022, (0, 0, 0.15), (0, 0, 0), Mt['boots'], verts=24, bevel=0.006, parent=an)
    root['look'] = look
    return root, hd


def hair(look, hd, hr, surf, Mt):
    style = LOOKS[look].get('hairstyle') or ('j' if LOOKS[look].get('judge') else look)      # (the band's: as the judge's, Arthur's or Rosie's)
    if style == 'j':                                                 # the judge: short silver hair at the sides and back
        E = []
        for i in range(24):
            a = math.radians(78 + i * (204 / 23)); z = random.uniform(-0.08, 0.22)
            d = Vector((math.cos(a) * 0.95, math.sin(a), z)).normalized()
            p, n = surf(d); E.append(('BALL', tuple(p - n * 0.012), 0.024 * K, None, 2.0))
        for sd in (1, -1):
            p, n = surf((0.22, sd * 1.0, -0.2)); E.append(('ELLIPSOID', tuple(p - n * 0.007), 0.014 * K, (0.6, 0.6, 1.5), 2.0))
        metaball_mesh('hair', E, res=0.006, m=Mt['hair'], parent=hd)
        return
    if style == 'm':
        E = []
        for i in range(26):                                         # short tousled hair: sides and back, under the hat
            a = math.radians(70 + i * (220 / 25)); z = random.uniform(-0.05, 0.35)
            d = Vector((math.cos(a) * 0.95, math.sin(a), z)).normalized()
            p, n = surf(d); E.append(('BALL', tuple(p - n * 0.01), 0.026 * K, None, 2.0))
        for sd in (1, -1):                                          # sideburns
            p, n = surf((0.25, sd * 1.0, -0.25)); E.append(('ELLIPSOID', tuple(p - n * 0.006), 0.016 * K, (0.6, 0.6, 1.6), 2.0))
        metaball_mesh('hair', E, res=0.006, m=Mt['hair'], parent=hd)
        if not LOOKS[look].get('beard'): return              # (Marco: no beard; his moustache is band_face's)
        # a short, full beard over the chin and jaw, below the mouth
        E = []
        for i in range(15):
            a = math.radians(-84 + i * 12)
            for zz, rr in ((-0.55, 0.03), (-0.78, 0.034), (-0.95, 0.03)):
                d = Vector((math.cos(a) * (0.8 if zz > -0.9 else 0.5), math.sin(a), zz)).normalized()
                if zz == -0.55 and abs(math.degrees(a)) < 40: continue        # keep the mouth clear
                p, n = surf(d); E.append(('BALL', tuple(p + n * 0.004), rr * K, None, 2.0))
        for sd in (1, -1):
            p, n = surf((0.2, sd * 1.0, -0.3)); E.append(('ELLIPSOID', tuple(p), 0.024 * K, (0.7, 0.7, 1.4), 2.0))
        metaball_mesh('beard', E, res=0.005, m=Mt['hair'], parent=hd)
    else:
        E = []
        for i in range(16):                                         # hair framing the face and covering the back of the head (big soft shapes)
            a = math.radians(60 + i * (240 / 15))
            for z in (0.05, 0.4):
                d = Vector((math.cos(a) * 0.95, math.sin(a), z)).normalized()
                p, n = surf(d); E.append(('BALL', tuple(p - n * 0.02), 0.042 * K, None, 2.0))
        for x, z in ((-0.6, 0.6), (-0.3, 0.68), (0.0, 0.72)):           # a side-swept fringe peeking out under the brim
            p, n = surf((0.8, x, z)); E.append(('ELLIPSOID', tuple(p - n * 0.012), 0.026 * K, (1, 1.5, 0.7), 2.0))
        for sd in (1, -1):                                          # locks in front of the ears
            p, n = surf((0.35, sd * 0.95, -0.2)); E.append(('ELLIPSOID', tuple(p - n * 0.004), 0.02 * K, (0.7, 0.7, 2.0), 2.0))
        metaball_mesh('hair', E, res=0.006, m=Mt['hair'], parent=hd)
        if LOOKS[look].get('bandsman'):                             # (Lily: her hair in a bun low at the back, under the cap)
            p, n = surf((-0.85, 0.0, -0.25)); metaball_mesh('plait', [('ELLIPSOID', tuple(p + n * 0.035), 0.05 * K, (0.9, 1.15, 0.85), 2.0), ('ELLIPSOID', tuple(p + n * 0.05 + Vector((0, 0, -0.01))), 0.035 * K, (1, 1, 1), 2.0)], res=0.005, m=Mt['hair'], parent=hd)
            sphere('ribbon', 1.0, tuple(p + n * 0.028 + Vector((0, 0, 0.045))), (0.014, 0.034, 0.012), m=Mt['band'], parent=hd, seg=16, rings=10)
            return
        # a long plait over her right shoulder, tied with a ribbon: down her front, inside the shoulder (it used to fall over
        # the top of her arm, through the sleeve)
        p0, n0 = surf((-0.4, -0.85, -0.35))
        pts = [p0] + [Vector(q) for q in PLAIT]
        beads = []
        for i in range(14):
            t = i / 13; seg = min(3, int(t * 4)); f = t * 4 - seg
            p = pts[seg].lerp(pts[seg + 1], f)
            side = 0.01 if i % 2 else -0.01
            beads.append(('ELLIPSOID', tuple(p + Vector((0, side, 0))), (0.026 - 0.008 * t) * K, (0.9, 0.9, 1.25), 2.0))
        metaball_mesh('plait', beads, res=0.005, m=Mt['hair'], parent=hd)
        tip = pts[-1]
        sphere('ribbon', 1.0, tuple(tip + Vector((0, 0, 0.018))), (0.022, 0.03, 0.012), m=Mt['band'], parent=hd, seg=16, rings=10)
        for sd in (1, -1):
            r = sphere('bow', 1.0, tuple(tip + Vector((0.005, sd * 0.02, 0.022))), (0.012, 0.02, 0.01), (sd * 0.4, 0, 0), m=Mt['band'], parent=hd, seg=14, rings=8)
        metaball_mesh('plaitend', [('ELLIPSOID', tuple(tip + Vector((0.004, 0, -0.03))), 0.016 * K, (0.9, 0.9, 1.5), 2.0)], res=0.004, m=Mt['hair'], parent=hd)


PLAIT = [tuple(float(v) for v in q.split(',')) for q in os.environ['PLAIT'].split(';')] if os.environ.get('PLAIT') else \
    [(-0.03, -0.165, -0.145), (0.062, -0.115, -0.235), (0.12, -0.108, -0.325), (0.138, -0.1, -0.41)]          # (the head's own place: 1.165 up)


def hair_top(look, hd, surf, Mt):
    """Hair over the top of the head, for Rosie in the 3D game's bought outfits (export_farmer.py outfits): her hair was made
    for under the straw hat's deep crown, so a top hat, or a cap or a bobble hat pushed back, showed bare scalp. A thin layer
    (sunk into the head, so the hats still sit on it), swept from a parting on her left, a soft hairline above the fringe."""
    E = []
    for z, n, a0, a1, sink in ((0.55, 16, 40, 320, 0.02), (0.85, 16, 30, 330, 0.021), (1.25, 14, 20, 340, 0.024), (1.8, 11, 0, 360, 0.031), (3.0, 6, 0, 360, 0.034)):
        for i in range(n):                                          # (thinner towards the top, under the hats' crowns)
            a = math.radians(a0 + (a1 - a0) * i / (n if a1 - a0 >= 360 else n - 1))
            p, nm = surf(Vector((math.cos(a) * 0.95, math.sin(a), z)).normalized()); E.append(('BALL', tuple(p - nm * sink), 0.042 * K, None, 2.0))
    p, nm = surf((0.0, 0.0, 1.0)); E.append(('BALL', tuple(p - nm * 0.034), 0.045 * K, None, 2.0))           # (the crown)
    for x, z in ((0.0, 1.0), (-0.3, 0.95), (0.3, 1.05), (-0.55, 0.85), (0.55, 0.95)):                     # (the hairline over the fringe)
        p, nm = surf((0.8, x, z)); E.append(('ELLIPSOID', tuple(p - nm * 0.02), 0.03 * K, (1, 1.5, 0.8), 2.0))
    return metaball_mesh('hairtop', E, res=0.006, m=Mt['hair'], parent=hd)


def dome(name, centre, scale, zcut, m, parent, thick=0.006):
    """The top of a squashed sphere, cut off at height zcut (in the parent's frame), with a little thickness."""
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=24, radius=1.0)
    for v in bm.verts: v.co = Vector((centre[0] + v.co.x * scale[0], centre[1] + v.co.y * scale[1], centre[2] + v.co.z * scale[2]))
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < zcut], context='VERTS')
    bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); setmat(o, m); o.parent = parent
    sm = o.modifiers.new('s', 'SOLIDIFY'); sm.thickness = thick; subsurf(o, 1)
    for p in o.data.polygons: p.use_smooth = True
    return o


def brim_mesh(name, r0, r1, m, parent, z=0.012, droop=0.026, curl=0.0, wave=0.006, thick=0.012):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); rings = []
    for k in range(6):
        f = k / 5; r = r0 + (r1 - r0) * f
        rings.append([bm.verts.new((math.cos(a) * r, math.sin(a) * r * 0.96, -droop * f * f + wave * math.cos(2 * a) * f + curl * abs(math.sin(a)) ** 2 * f * f)) for a in [i / 64 * math.tau for i in range(64)]])
    for k in range(5):
        for i in range(64):
            j = (i + 1) % 64; bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))
    bm.to_mesh(me); bm.free()
    br = link(bpy.data.objects.new(name, me)); setmat(br, m); br.parent = parent; br.location = (0, 0, z)
    sm = br.modifiers.new('s', 'SOLIDIFY'); sm.thickness = thick; sm.offset = 0; subsurf(br, 2)
    for p in br.data.polygons: p.use_smooth = True
    return br


def flower(h, c, petal, centre, s=1.0):
    for i in range(6):
        a = i / 6 * math.tau
        sphere('petal', 1.0, tuple(c + Vector((0, math.cos(a) * 0.016 * s, math.sin(a) * 0.016 * s))), (0.006 * s, 0.013 * s, 0.008 * s), (a, 0, 0), m=petal, parent=h, seg=12, rings=8)
    sphere('fcentre', 0.008 * s, tuple(c + Vector((0, 0.004, 0))), m=centre, parent=h, seg=12, rings=8)


def hat(look, hd, hr, Mt):
    O = OF(); kind = O.get('hat', 'straw')
    if kind not in ('straw', 'sunhat'):
        h = empty('hat', (-0.012, 0, hr * 0.64), (0, math.radians(HAT_TILT * 0.6), 0), hd); h.scale = (hr / 0.165,) * 3
        col = O.get('hatcol', '#777777')
        if kind == 'cap':                                          # tweed flat cap: a puffy, forward-swept crown and a short peak
            tw = mat('fm_tweed', col, rough=0.9, sheen=0.4, bump=0.5, bump_scale=320, var=0.0)
            dome('capcrown', (0.025, 0, -0.03), (0.19, 0.17, 0.11), -0.035, tw, h)
            sphere('peak', 1.0, (0.165, 0, -0.03), (0.085, 0.15, 0.014), (0, math.radians(14), 0), m=tw, parent=h, seg=28, rings=12)
            sphere('button', 0.012, (0.03, 0, 0.078), m=tw, parent=h, seg=10, rings=6)
        elif kind == 'beanie':                                     # red bobble hat with a cream turn-up and stripe
            red = mat('fm_wool', col, rough=0.95, sheen=0.5, bump=0.7, bump_scale=380); cream = mat('fm_wool2', O.get('hatcol2', '#f4ead9'), rough=0.95, sheen=0.5, bump=0.7, bump_scale=380)
            dome('beaniecrown', (0, 0, -0.04), (0.16, 0.155, 0.14), -0.03, red, h)
            cyl('turnup', 0.166, 0.055, (0, 0, -0.012), (0, 0, 0), cream, verts=40, r2=0.163, bevel=0.01, parent=h)
            cyl('stripe', 0.15, 0.022, (0, 0, 0.045), (0, 0, 0), cream, verts=40, r2=0.135, bevel=0.004, parent=h)
            sphere('bobble', 0.045, (0, 0, 0.11), m=cream, parent=h, seg=24, rings=16)
        elif kind == 'cowboy':                                     # brown felt cowboy hat: creased crown, brim curled up at the sides
            felt = mat('fm_felt', col, rough=0.8, sheen=0.3, bump=0.2, bump_scale=200)
            cyl('crown', 0.12, 0.12, (0, 0, 0.06), (0, 0, 0), felt, verts=40, r2=0.105, bevel=0.025, parent=h)
            for sd in (1, -1): sphere('crease', 1.0, (0, sd * 0.042, 0.118), (0.1, 0.06, 0.03), m=felt, parent=h, seg=24, rings=12)
            brim_mesh('brim', 0.11, 0.27, felt, h, droop=0.02, curl=0.09, wave=0.0)
            cyl('band', 0.122, 0.022, (0, 0, 0.022), (0, 0, 0), Mt['band'], verts=40, r2=0.12, bevel=0.004, parent=h)
        elif kind == 'tophat':                                     # black top hat with a red band
            sat = mat('fm_satin', col, rough=0.3, spec=0.6, sheen=0.4)
            cyl('crown', 0.104, 0.22, (0, 0, 0.14), (0, 0, 0), sat, verts=40, r2=0.11, bevel=0.012, parent=h)
            brim_mesh('brim', 0.095, 0.19, sat, h, z=0.035, droop=0.004, curl=0.03, wave=0.0, thick=0.01)
            cyl('band', 0.106, 0.035, (0, 0, 0.058), (0, 0, 0), Mt['band'], verts=40, r2=0.106, bevel=0.003, parent=h)
        return
    h = empty('hat', (-0.012, 0, hr * 0.64), (0, math.radians(HAT_TILT), 0), hd); h.scale = (hr / 0.165,) * 3
    crown = cyl('crown', 0.128, 0.105, (0, 0, 0.06), (0, 0, 0), Mt['hat'], verts=40, r2=0.112, bevel=0.03, parent=h)
    subsurf(crown, 1)
    dent = sphere('crowntop', 1.0, (0, 0, 0.11), (0.11, 0.1, 0.03), m=Mt['hat'], parent=h, seg=32, rings=12)
    me = bpy.data.meshes.new('brim'); bm = bmesh.new()
    bmesh.ops.create_circle(bm, cap_ends=False, segments=64, radius=1.0)
    rings = []
    for k in range(6):
        r = 0.115 + ((0.33 if OF().get('hat') == 'sunhat' else 0.27) - 0.115) * k / 5
        rings.append([bm.verts.new((math.cos(a) * r, math.sin(a) * r * 0.96, -0.012 * (k / 5) ** 2 * (1.6 if look == 'm' else 2.4) * 2.2 + 0.006 * math.cos(2 * a) * (k / 5))) for a in [i / 64 * math.tau for i in range(64)]])
    for v in list(bm.verts):
        if not any(v in r for r in rings): bm.verts.remove(v)
    for k in range(5):
        for i in range(64):
            j = (i + 1) % 64; bm.faces.new((rings[k][i], rings[k][j], rings[k + 1][j], rings[k + 1][i]))
    bm.to_mesh(me); bm.free()
    br = link(bpy.data.objects.new('brim', me)); setmat(br, Mt['hat']); br.parent = h; br.location = (0, 0, 0.012)
    sm = br.modifiers.new('s', 'SOLIDIFY'); sm.thickness = 0.012; sm.offset = 0; subsurf(br, 2)
    for p in br.data.polygons: p.use_smooth = True
    band = cyl('band', 0.129, 0.028, (0, 0, 0.026), (0, 0, 0), Mt['band'], verts=40, r2=0.126, bevel=0.004, parent=h)
    fc = mat('fm_flowerc', '#f2b632', rough=0.5)
    if OF().get('hat') == 'sunhat':                                # a garden-party sun hat: a bunch of flowers on the band
        for c, col in ((Vector((0.07, 0.105, 0.03)), '#fff3c4'), (Vector((0.025, 0.125, 0.035)), '#f08bb0'), (Vector((0.105, 0.075, 0.025)), '#ffffff'), (Vector((-0.02, 0.127, 0.03)), '#c9a3f0')):
            flower(h, c, mat('fm_fl_' + col, col, rough=0.5), fc, 1.15)
    elif look == 'f':                                              # a little flower on the band
        flower(h, Vector((0.06, 0.112, 0.03)), mat('fm_flower', '#fff3c4', rough=0.5), fc)


# ------------------------------------------------------------------ props
def torch_prop(hand_world, fwd):
    """A big rubber torch with a soft beam of light."""
    body = mat('fm_torch', '#2f5a3a', rough=0.35, spec=0.5, coat=0.3); metal = mat('fm_torchm', '#c9ccd1', rough=0.25, metal=0.9)
    glow = mat('fm_lens', '#fff4b8', rough=0.2, emission=('#fff1a0', 8.0))
    beam = bpy.data.materials.new('fm_beam'); beam.use_nodes = True; nt = beam.node_tree; N = nt.nodes
    for n in list(N): N.remove(n)
    out = N.new('ShaderNodeOutputMaterial'); em = N.new('ShaderNodeEmission'); tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader')
    em.inputs['Color'].default_value = lin('#ffdd6e'); em.inputs['Strength'].default_value = 2.6; mx.inputs[0].default_value = 0.34
    nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(em.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], out.inputs[0])
    if hasattr(beam, 'blend_method'): beam.blend_method = 'BLEND'
    f = Vector(fwd).normalized()
    M = Matrix.Translation(hand_world) @ f.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    r = empty('torch'); r.matrix_world = M
    cyl('tbody', 0.026, 0.16, (0, 0, 0.0), (0, 0, 0), body, verts=24, bevel=0.006, parent=r)
    cyl('thead', 0.04, 0.06, (0, 0, 0.1), (0, 0, 0), body, verts=28, r2=0.046, bevel=0.008, parent=r)
    cyl('tring', 0.047, 0.012, (0, 0, 0.134), (0, 0, 0), metal, verts=28, bevel=0.003, parent=r)
    cyl('tlens', 0.04, 0.004, (0, 0, 0.14), (0, 0, 0), glow, verts=28, bevel=0.0, parent=r)
    cyl('tbeam', 0.04, 0.55, (0, 0, 0.415), (0, 0, 0), beam, verts=32, r2=0.17, bevel=0.0, parent=r)
    return r


def bucket_prop(hand_world):
    pail = mat('fm_pail', '#b9c2c7', rough=0.35, metal=0.7, spec=0.5); grain = mat('fm_grain', '#f0b53a', rough=0.6)
    r = empty('bucket'); r.location = hand_world + Vector((0.0, 0.0, -0.2))
    b = cyl('pail', 0.1, 0.17, (0, 0, 0), (0, 0, 0), pail, verts=32, r2=0.12, bevel=0.006, parent=r)
    cyl('rim', 0.124, 0.012, (0, 0, 0.085), (0, 0, 0), pail, verts=32, bevel=0.004, parent=r)
    for i in range(30):
        a = random.uniform(0, math.tau); rr = random.uniform(0, 0.1)
        sphere('g', 1.0, (math.cos(a) * rr, math.sin(a) * rr, 0.075 + random.uniform(0, 0.012)), (0.009, 0.007, 0.006), (0, 0, a), grain, seg=8, rings=6, parent=r)
    pts = [(math.cos(t) * 0.12, math.sin(t) * 0.0, 0.08 + math.sin(t) * 0.12) for t in [i / 16 * math.pi for i in range(17)]]
    HC.curve_line('handle', pts, 0.004, pail, r, Matrix.Rotation(math.radians(90), 4, 'Z'))
    return r


def clipboard_prop(wrist_world):
    """The judge's clipboard, gripped at its top edge by the left hand (built in the hanging hand's frame: fingers down -Z,
    palm towards -Y): a hardboard board, a sheet of paper with a few lines on its palm side, a clip at the top."""
    board = mat('fm_clipboard', '#a8794a', rough=0.7); paper = mat('fm_paper', '#fbfaf3', rough=0.8)
    clip = mat('fm_clip', '#c4c8cc', rough=0.35, spec=0.6); ink = mat('fm_ink', '#8a96a6', rough=0.8); tick = mat('fm_tick', '#c8372d', rough=0.6)
    r = empty('clipboard'); r.matrix_world = wrist_world
    cz, cx = -0.205, 0.02                                            # (the board's middle: its top edge in the hand)
    box('cboard', (0.22, 0.008, 0.29), (cx, 0, cz), (0, 0, 0), board, bevel=0.004, segs=1, parent=r)
    box('cpaper', (0.19, 0.003, 0.24), (cx, -0.0055, cz - 0.018), (0, 0, 0), paper, bevel=0.0, segs=1, parent=r)
    box('cclip', (0.08, 0.014, 0.03), (cx, -0.006, cz + 0.128), (0, 0, 0), clip, bevel=0.004, segs=1, parent=r)
    for i in range(4):
        box('cline', (0.13 - 0.03 * (i % 2), 0.001, 0.006), (cx - 0.01, -0.0075, cz + 0.06 - i * 0.045), (0, 0, 0), ink, bevel=0.0, segs=1, parent=r)
    box('ctick', (0.016, 0.001, 0.006), (cx + 0.07, -0.0076, cz + 0.06), (0, math.radians(40), 0), tick, bevel=0.0, segs=1, parent=r)
    return r


def pencil_prop(wrist_world):
    """The judge's pencil, between the right thumb and finger (the hanging hand's frame), its point beyond the fingertips."""
    body = mat('fm_pencil', '#f2c230', rough=0.45, spec=0.4); wood = mat('fm_pwood', '#ecc9a0', rough=0.7)
    lead = mat('fm_lead', '#2f2f33', rough=0.4); rub = mat('fm_rubber', '#ea8f9c', rough=0.7); band = mat('fm_ferrule', '#c4c8cc', rough=0.35, spec=0.6)
    r = empty('pencil'); r.matrix_world = wrist_world
    t = empty('ptilt', (0.04, 0.0, -0.1), (0, math.radians(-18), 0), r)          # (along the fingers, its point a little forward)
    cyl('pbody', 0.0068, 0.11, (0, 0, 0), (0, 0, 0), body, verts=6, bevel=0.0, parent=t)
    cyl('pwood', 0.0068, 0.022, (0, 0, -0.066), (0, 0, 0), wood, verts=6, r2=0.0022, bevel=0.0, parent=t)
    cyl('plead', 0.0022, 0.006, (0, 0, -0.079), (0, 0, 0), lead, verts=6, r2=0.0004, bevel=0.0, parent=t)
    cyl('pband', 0.0072, 0.01, (0, 0, 0.06), (0, 0, 0), band, verts=8, bevel=0.0, parent=t)
    cyl('prub', 0.0066, 0.012, (0, 0, 0.071), (0, 0, 0), rub, verts=8, bevel=0.002, parent=t)
    return r


def basket_prop(wrist_world, look='p'):
    """A villager's wicker basket, its handle over the left forearm (built in the hanging hand's frame, as it would sit with
    the elbow bent ('basket' pose): the forearm runs through the handle, the basket hangs under it, side to side). Woven
    bands round it, a red cloth tucked in and two golden buns peeping out."""
    P = LOOKS[look]
    wick = mat('fm_wicker_' + look, P['basket'], rough=0.85, bump=0.4, bump_scale=200); dark = mat('fm_wicker2_' + look, '#a8733c', rough=0.85)
    cloth = mat('fm_cloth_' + look, P['cloth'], rough=0.8, sheen=0.3); bun = mat('fm_bun', '#d99a4e', rough=0.6, spec=0.3); top = mat('fm_buntop', '#b86e2e', rough=0.5)
    r = empty('basket'); r.matrix_world = wrist_world
    b = empty('bframe', (0, 0, 0), (0, 0, 0), r)
    b.matrix_basis = Matrix.Translation(Vector((0.05, 0.0, 0.075))) @ Matrix(((0, 0, 1), (1, 0, 0), (0, 1, 0))).to_4x4()
    zc = -0.17                                                        # (the body's middle, under the handle's top)
    body = cyl('bbody', 0.072, 0.1, (0, 0, zc), (0, 0, 0), wick, verts=28, r2=0.088, bevel=0.012, parent=b); body.scale = (1.3, 1.0, 1.0)
    for k, z in enumerate((zc - 0.03, zc + 0.0, zc + 0.03)):
        o = cyl('bweave', 0.075 + 0.0047 * (k + 0.5) * 1.0 + 0.002, 0.008, (0, 0, z), (0, 0, 0), dark, verts=28, bevel=0.003, parent=b); o.scale = (1.3, 1.0, 1.0)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.089, minor_radius=0.009, location=(0, 0, 0), major_segments=28, minor_segments=8)
    rim = bpy.context.object; rim.name = 'brim'; rim.parent = b; rim.location = (0, 0, zc + 0.05); rim.scale = (1.3, 1.0, 1.0); setmat(rim, dark); bpy.ops.object.shade_smooth()
    sphere('bcloth', 1.0, (0.01, 0, zc + 0.05), (0.1, 0.075, 0.02), (0, 0, 0.3), m=cloth, parent=b, seg=20, rings=10)
    sphere('bflap', 1.0, (0.098, -0.02, zc + 0.03), (0.035, 0.03, 0.012), (0, math.radians(-60), 0.4), m=cloth, parent=b, seg=14, rings=8)
    for x, y in ((-0.045, 0.02), (0.0, -0.025)):
        sphere('bbun', 1.0, (x, y, zc + 0.068), (0.034, 0.03, 0.022), m=bun, parent=b, seg=16, rings=10)
        sphere('bbuntop', 1.0, (x, y, zc + 0.083), (0.02, 0.017, 0.008), m=top, parent=b, seg=12, rings=6)
    pts = [(math.cos(t) * 0.1, 0.0, zc + 0.05 + math.sin(t) * (0.17 - 0.05 - 0.0)) for t in [i / 16 * math.pi for i in range(17)]]
    curve_line_world('bhandle', [Vector(p) for p in pts], 0.008, dark, b)
    return r


def grain_arc(start, direction):
    grain = mat('fm_grain2', '#f0b53a', rough=0.6)
    d = Vector(direction).normalized()
    for i in range(26):
        t = random.uniform(0.05, 1.0)
        p = start + d * (0.55 * t) + Vector((0, 0, 0.12 * t - 0.75 * t * t)) + Vector((random.uniform(-0.04, 0.04), random.uniform(-0.04, 0.04), random.uniform(-0.03, 0.03)))
        sphere('fly', 1.0, tuple(p), (0.009, 0.007, 0.006), (random.uniform(0, 3), random.uniform(0, 3), 0), grain, seg=8, rings=6)


def fx_cam(kind, H, cam, k=1.0):
    """Little effects around the head, flat to the camera; offsets in metres in the picture plane."""
    Rc = cam.matrix_world.to_3x3().normalized(); R4 = Rc.to_4x4(); right, up, back = Rc.col[0], Rc.col[1], Rc.col[2]
    def at(o, ox, oy, oz=0.0, spin=0.0, scl=(1, 1, 1)):
        o.matrix_world = Matrix.Translation(H + right * ox * k + up * oy * k + back * oz * k) @ R4 @ Matrix.Rotation(math.radians(spin), 4, 'Z') @ Matrix.Diagonal((*scl, 1.0))
        return o
    if kind == 'hearts':
        m = HC._fxmat('heart', '#ff4f6d', 0.7)
        for (x, y, s, sp) in ((0.36, 0.3, 0.06, -14), (0.46, 0.44, 0.042, 12), (0.25, 0.5, 0.032, -20)):
            at(HC.heart(s * k, m), x, y, 0.15, sp)
    elif kind == 'sweat':
        m = HC._fxmat('tear', '#7ccaf8', 0.35)
        for (x, y, s, sp) in ((0.27, -0.02, 0.026, -20), (-0.27, 0.0, 0.022, 20), (0.31, -0.13, 0.018, -30)):
            o = HC.drop(s * k, m); at(o, x, y, 0.1, sp); o.matrix_world = o.matrix_world @ Matrix.Rotation(math.radians(-90), 4, 'X')
    elif kind == 'shout':
        m = HC._fxmat('excl', '#ff8a1f', 0.6)
        at(HC.text_obj('!', 0.17 * k, m), 0.4, 0.22, 0.15, -12)
        at(HC.text_obj('!', 0.12 * k, m), 0.5, 0.12, 0.15, 8)


MOODS = {        # mood: (look, pose, face, props)
    'happy':   ('f', 'wave', 'happy', ()),
    'telloff': ('m', 'telloff', 'stern', ('shout',)),
    'worried': ('f', 'worried', 'worried', ()),
    'panic':   ('m', 'panic', 'panic', ('torch', 'sweat')),
    'cuddle':  ('f', 'cuddle', 'cuddle', ('hen', 'hearts')),
    'feed':    ('m', 'feed', 'feeding', ('bucket', 'grain')),
}


def wpos(name_prefix, root):
    for o in root.children_recursive:
        if o.name.startswith(name_prefix): return o.matrix_world.translation.copy()
    return None


if __name__ == '__main__' and os.environ.get('MODE') == 'lineup':
    samples = int(sys.argv[-1]) if sys.argv[-1].isdigit() else 24
    scn = reset()
    build('m', 'turn', 'neutral', loc=(0, 0.62, 0), yaw=math.radians(8))
    HC.build('rir_h', (0.15, 0.0, 0), math.radians(-20), 'happy')
    build('f', 'turn', 'neutral', loc=(0, -0.62, 0), yaw=math.radians(-8))
    HC.shadow_catcher(6)
    lighting(scn, sun_dir=(0.5, -0.6, 0.85), sun=3.4)
    camera(scn, tuple(Vector((0, 0, 0.8)) + Vector((1.0, -0.25, 0.1)) * 9), (0, 0, 0.8), ortho=2.75)
    render(scn, 'fm_lineup', int(os.environ.get('RES', 900)), int(int(os.environ.get('RES', 900)) * 0.62), samples, transparent=True)
    sys.exit(0)

if __name__ == '__main__' and os.environ.get('MODE') == 'mood':
    samples = int(sys.argv[-1]) if sys.argv[-1].isdigit() else 24
    mood = os.environ.get('MOOD', 'happy'); look, pose, face, props = MOODS[mood]
    look = os.environ.get('LOOK', look); R_ = int(os.environ.get('RES', 500))
    scn = reset()
    root, hd = build(look, pose, face)
    HC.shadow_catcher()
    lighting(scn, sun_dir=(0.5, -0.6, 0.85), sun=3.4)
    bpy.context.view_layer.update()
    H = hd.matrix_world.translation.copy()
    wR = [o for o in root.children_recursive if o.name.startswith('wristR')][0].matrix_world
    wL = [o for o in root.children_recursive if o.name.startswith('wristL')][0].matrix_world
    handR = wR @ Vector((0, 0, -0.06)); handL = wL @ Vector((0, 0, -0.06))
    if 'torch' in props: torch_prop(handR, Vector((1.0, -0.12, -0.14)))
    if 'bucket' in props: bucket_prop(handL)
    if 'grain' in props: grain_arc(handR, Vector((0.6, -0.8, 0.1)))
    if 'hen' in props:
        chest = [o for o in root.children_recursive if o.name.startswith('chest')][0].matrix_world.translation
        hr_, hh = HC.build('rir_h', (0, 0, 0), 0.0, 'love')
        hr_.scale = (0.8, 0.8, 0.8); hr_.location = chest + Vector((0.17, 0.0, -0.13)); hr_.rotation_euler = (0, 0, math.radians(-38))
    bpy.context.view_layer.update()
    cam = camera(scn, (2.05, -1.32, 1.22), (0.05, 0, 0.78), lens=float(os.environ.get('LENS', 46)))
    bpy.context.view_layer.update()
    for k_ in props:
        if k_ in ('hearts', 'sweat', 'shout'): fx_cam(k_, H, cam)
    render(scn, 'fm_mood_%s' % mood, R_, R_, samples, transparent=True)
    sys.exit(0)

if __name__ == '__main__':
    samples = int(sys.argv[-1]) if sys.argv[-1].isdigit() else 24
    look = os.environ.get('LOOK', 'm'); pose = os.environ.get('POSE', 'turn'); expr = os.environ.get('EXPR', 'happy')
    R_ = int(os.environ.get('RES', 500))
    scn = reset()
    root, hd = build(look, pose, expr)
    # (27 Nov 2026, Audrey, the shop's Show day picture: "Looks like the farmer is half bald": Rosie's hair over the top of
    # her head under a bought hat, as the 3D game has had it since 7 Nov (export_farmer.py), in the pictures too)
    if look == 'f' and OF().get('hat') not in (None, 'straw', 'sunhat'):
        hobj = [o for o in hd.children if o.name.startswith('headm')][0]
        hair_top(look, hd, HC.surface_finder(hobj), mats(look))
    HC.shadow_catcher()
    lighting(scn, sun_dir=(0.5, -0.6, 0.85), sun=3.4)
    bpy.context.view_layer.update()
    mode = os.environ.get('MODE', 'views')
    if mode == 'face':
        H = hd.matrix_world.translation.copy()
        camera(scn, tuple(H + Vector((1.2, -0.55, 0.12))), tuple(H + Vector((0, 0, -0.02))), lens=110)
        render(scn, 'fm_face_%s_%s' % (look, expr), R_, R_, samples, transparent=True)
    else:
        for vname in os.environ.get('VIEWS', 'front,34').split(','):
            dx, dy = {'front': (1, 0), '34': (0.74, -0.67), 'side': (0, -1), 'back': (-1, 0)}[vname]
            tgt = Vector((0, 0, 0.75))
            cams = [o for o in bpy.data.objects if o.type == 'CAMERA']
            for c in cams: bpy.data.objects.remove(c)
            camera(scn, tuple(tgt + Vector((dx, dy, 0.12)) * 8), tuple(tgt), ortho=float(os.environ.get('ORTHO', 1.75)))
            render(scn, 'fm_%s%s_%s_%s' % (look, '' if OUTFIT == 'classic' else '_' + OUTFIT, pose, vname), R_, R_, samples, transparent=True)
