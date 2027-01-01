# The teasers put together (28 Dec 2026): frames from igstage.mjs or igreels.mjs, the farm sign dropping in and swinging at each cut (OpenCV), the
# ukulele from a beat (130 a minute, 0.364 s in), the game's own sounds. python3 igcut.py PLAN.json   PLAN: { frames: [..], out, signs: [[png, from, to]], start (s of the music), gain, sounds: [[file, at s, volume]], dark: [from, to, empty.jpg] }
import cv2, json, sys, math, glob, subprocess, numpy as np
P = json.load(open(sys.argv[1])); F = [f for g in P['frames'] for f in sorted(glob.glob(g))]; HOLD = P.get('hold', 0); F += [F[-1]] * HOLD; N = len(F); FPS = 30; W, H = 1080, 1920; AU = '/home/claude/ff-source/web3d/audio/'; TOP = P.get('top', -80)
def rd(f):      # (a frame drawn bigger, brought down to size: finer feathers)
    im = cv2.imread(f); return im if im.shape[1] == W else cv2.resize(im, (W, H), interpolation=cv2.INTER_AREA)
S = [(cv2.imread(p, -1), a, b) for p, a, b in P['signs']]
S = [(np.dstack([(s[..., :3].astype(np.float32) * (s[..., 3:] / 255.0)).astype(np.uint8), s[..., 3]]), a, b) for s, a, b in S]
T = N / FPS; tmp = P['out'].replace('.mp4', '.v.mp4')
ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-vf', 'scale=out_range=tv:out_color_matrix=bt709,format=yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:v', 'libx264', '-crf', str(P.get('crf', 17)), '-preset', P.get('preset', 'medium'), tmp], stdin=subprocess.PIPE)
D = P.get('dark'); base = rd(D[2]) if D else None
def shape(im):      # the birds of the last shot as dark shapes: what differs from the empty set, less their shadows on the grass
    d = cv2.absdiff(im, base).max(axis=2); m = (d > 26).astype(np.uint8) * 255; hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); green = ((hsv[..., 0] > 32) & (hsv[..., 0] < 85) & (hsv[..., 1] > 90)); m[green] = 0
    m = cv2.morphologyEx(m, cv2.MORPH_CLOSE, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (P.get('close', 15),) * 2)); m = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((P.get('open', 7),) * 2, np.uint8)); m[:900] = 0
    for x0, y0, x1, y1 in P.get('wipe', []): m[y0:y1, x0:x1] = 0      # (a flower beside a bird)
    nc, lb, st, _ = cv2.connectedComponentsWithStats(m)
    for c in range(1, nc):
        if st[c, 4] < 24000: m[lb == c] = 0
    a = cv2.GaussianBlur(m, (5, 5), 0)[..., None] / 255.0; r = (im * (1 - a) + np.array([62, 44, 34]) * a).astype(np.uint8); nc, lb, st, ct = cv2.connectedComponentsWithStats(m)
    for c in range(1, nc):      # (a question mark on each)
        q = QM; y, x = int(ct[c][1]) - q.shape[0] // 2, int(ct[c][0]) - q.shape[1] // 2; al = q[..., 3:] / 255.0; r[y:y + q.shape[0], x:x + q.shape[1]] = (r[y:y + q.shape[0], x:x + q.shape[1]] * (1 - al) + q[..., :3] * al).astype(np.uint8)
    return r
QM = cv2.imread(D[3], -1) if D else None
# (31 Dec 2026) dusk: [[from, to]], the day's picture as an evening one; sprites: [[png, from frame, [[seconds, x, y, scale, turn, alpha], ...]], ...]: little pictures flying (the coins)
yy = np.linspace(0, 1, H, dtype=np.float32)[:, None, None]; rng = np.random.RandomState(3); STARS = [(int(rng.randint(30, W - 30)), int(rng.randint(20, 330)), rng.choice([2, 3, 3, 4])) for _ in range(46)]
MILL = P.get('mill', [60, 225, 110])      # (the windmill in the picture: left, right, its top)
SKYREF = cv2.resize(cv2.imread(P['skyref']), (W, H)) if P.get('skyref') else None
def dusk(im):
    f = im.astype(np.float32) / 255; g = f.mean(axis=2, keepdims=True); f = g + (f - g) * 0.95; f = f * (np.array([1.02, 0.66, 0.60], np.float32) * (0.62 + 0.30 * np.clip((yy - 0.15) / 0.55, 0, 1)))
    hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV); rows = np.arange(H)[:, None]; blue = ((hsv[..., 0] > 78) & (hsv[..., 0] < 125) & (hsv[..., 1] > 22)); cols = np.arange(W)[None]; pale = ((hsv[..., 1] < 95) | (hsv[..., 0] > 75)) & (hsv[..., 2] > 165) & (rows > 150) & (rows < 420) & (cols > 210) & (cols < 900)
    sky = cv2.GaussianBlur(cv2.morphologyEx(((blue & (hsv[..., 2] > 150) & (rows < 420) & ~((cols > MILL[0]) & (cols < MILL[1]) & (rows > MILL[2]))) | pale).astype(np.float32) * np.where((rows > 150) & pale, np.clip((cols - 210) / 190, 0, 1) * np.clip((900 - cols) / 90, 0, 1), 1).astype(np.float32), cv2.MORPH_OPEN, np.ones((9, 9))), (0, 0), 4)[..., None]
    if P.get('sunset'):      # (evening, the sun low: warm, everyone still easy to see)
        m = ~((hsv[..., 0] > 24) & (hsv[..., 0] < 78) & (hsv[..., 1] > 60)) & (rows < 500) & ~((cols > MILL[0]) & (cols < MILL[1]) & (rows > MILL[2]))
        if P.get('skyref'): m &= ~cv2.dilate((cv2.absdiff(im, SKYREF).max(axis=2) > 16).astype(np.uint8), np.ones((5, 5))).astype(bool)      # (someone in front of the sky: what isn't as it was with nobody there)
        sky = cv2.GaussianBlur(cv2.morphologyEx(m.astype(np.float32), cv2.MORPH_CLOSE, np.ones((3, 3) if P.get('skyref') else (15, 15))), (0, 0), 1.6 if P.get('skyref') else 4)[..., None]
        k = np.clip(yy / 0.36, 0, 1); col = np.array([0.80, 0.52, 0.62], np.float32) * (1 - k) + np.array([0.50, 0.74, 1.0], np.float32) * k; o = im.astype(np.float32) / 255; o = o * np.array([0.60, 0.80, 1.05], np.float32) + np.array([0.035, 0.03, 0.05], np.float32); o = o * (0.90 + 0.12 * np.clip(1 - np.abs(yy - 0.42) / 0.4, 0, 1)); return ((o * (1 - sky) + (col + (g - 0.8) * 0.25) * sky).clip(0, 1) * 255).astype(np.uint8)
    lamp = cv2.GaussianBlur(cv2.morphologyEx((blue & (hsv[..., 1] > 150) & (hsv[..., 2] < 110) & (rows > 400) & (rows < 720) & (np.arange(W)[None] > 760)).astype(np.float32), cv2.MORPH_OPEN, np.ones((25, 25))), (0, 0), 3)[..., None]; halo = cv2.GaussianBlur(lamp, (0, 0), 70)[..., None]
    k = np.clip(yy / 0.3, 0, 1); col = np.array([0.42, 0.19, 0.15], np.float32) * (1 - k) + np.array([0.62, 0.50, 0.86], np.float32) * k; st = np.zeros((H, W, 1), np.float32)
    for x, y, q in STARS: cv2.circle(st, (x, y), q, 1, -1, cv2.LINE_AA)
    st = cv2.GaussianBlur(st, (0, 0), 1.1)[..., None]; warm = np.array([0.0, 0.05, 0.10], np.float32) * np.clip(1 - np.abs(yy - 0.62) / 0.35, 0, 1)
    f = f * (1 + warm) * (1 - sky) + (col + st * 0.8 + g * 0.06) * sky; f = f * (1 - lamp) + np.array([0.36, 0.72, 1.0], np.float32) * lamp + np.array([0.10, 0.26, 0.42], np.float32) * halo * 0.9; return (f.clip(0, 1) * 255).astype(np.uint8)
SPR = [(cv2.imread(q, -1).astype(np.float32), a, k) for q, a, k in P.get('sprites', [])]
def sprite(im, q, x, y, sc, ang, al, wide=1):
    if wide < 1: q = cv2.resize(q, (max(6, int(q.shape[1] * wide)), q.shape[0]), interpolation=cv2.INTER_AREA)
    h, w = q.shape[:2]; M = cv2.getRotationMatrix2D((w / 2, h / 2), ang, sc); m = int(math.hypot(w, h) * sc / 2) + 3; M[0, 2] += m - w / 2; M[1, 2] += m - h / 2; z = np.dstack([q[..., :3] * q[..., 3:] / 255, q[..., 3]]); z = cv2.warpAffine(z, M, (2 * m, 2 * m), flags=cv2.INTER_AREA if sc < 1 else cv2.INTER_LINEAR) * al
    x0, y0 = int(x) - m, int(y) - m; a0, b0, a1, b1 = max(0, x0), max(0, y0), min(W, x0 + 2 * m), min(H, y0 + 2 * m)
    if a1 <= a0 or b1 <= b0: return
    z = z[b0 - y0:b1 - y0, a0 - x0:a1 - x0]; im[b0:b1, a0:a1] = (z[..., :3] + im[b0:b1, a0:a1] * (1 - z[..., 3:] / 255)).clip(0, 255).astype(np.uint8)
# (31 Dec 2026) slides: [frames]: the next scene pushes the last one off, sign and all, so a cut reads as a new scene (Audrey: "looks like a bug")
SL = P.get('slides', []); SN = P.get('slide', 10); last = None; im0 = None
def compose(i):
    global last, im0
    if F[i] != last: im0 = rd(F[i]); last = F[i]
    im = shape(im0) if D and D[0] <= i < D[1] else im0.copy()
    if any(a <= i < b for a, b in P.get('dusk', [])):
        im = im0
        if P.get('dusklift'): f = im.astype(np.float32); g = cv2.GaussianBlur(f.max(axis=2), (0, 0), 1.2)[..., None] / 255; kk = np.clip(1 - g / 0.42, 0, 1) * np.clip(1.4 - (f.max(axis=2, keepdims=True) - f.min(axis=2, keepdims=True)) / 50, 0, 1); f = f + (f.mean(axis=2, keepdims=True) - f) * 0.4 * kk; im = (f * (1 + P['dusklift'] * kk) + 14 * kk).clip(0, 255).astype(np.uint8)      # (black feathers at night: seen)
        im = dusk(im)
    for a, b, g in P.get('bright', []):
        if a <= i < b: im = (255 * (1 - (1 - im.astype(np.float32) / 255) ** g)).clip(0, 255).astype(np.uint8)      # (a dim hour made easier to see)
    if P.get('photo') and i >= P['photo'][0]:      # (the photograph taken: a flash, then the picture itself, printed, a little askew)
        a, hold = P['photo']; u = (i - a) / FPS; im = cv2.resize(rd(F[a]), (W, H)); q = min(1, max(0, (u - 0.1) / 0.35)); q = q * q * (3 - 2 * q)
        bg = np.full((H, W, 3), (196, 226, 246), np.uint8); bg = cv2.addWeighted(cv2.GaussianBlur(im, (0, 0), 60), 0.35, bg, 0.65, 0); b = 44; card = np.full((H + 2 * b, W + 2 * b, 3), 255, np.uint8); card[b:b + H, b:b + W] = im; h, w = card.shape[:2]; sc = 1.06 - 0.25 * q
        M = cv2.getRotationMatrix2D((w / 2, h / 2), 2.6 * q, sc); M[0, 2] += W / 2 - w / 2; M[1, 2] += H / 2 - h / 2 + 70 * q; al = cv2.warpAffine(np.ones((h, w), np.float32), M, (W, H), flags=cv2.INTER_LINEAR)[..., None]; pic = cv2.warpAffine(card, M, (W, H), flags=cv2.INTER_AREA); sh = cv2.GaussianBlur(np.roll(al[..., 0], (16, 8), (0, 1)), (0, 0), 18)[..., None] * 0.35
        im = (bg * (1 - sh) * (1 - al) + pic * al); fl = math.exp(-u * 5.5); im = (im * (1 - fl) + 255 * fl).clip(0, 255).astype(np.uint8)
    for a, b in P.get('warm', []):      # (his torch's light, warm: the bright parts of a night picture go from pink to gold)
        if a <= i < b: f = im.astype(np.float32) / 255; l = np.clip((f.mean(axis=2, keepdims=True) - 0.3) / 0.45, 0, 1); hot = l * (f[..., 2:3] >= f[..., 0:1]); im = (255 * f * (1 + hot * np.array([-0.16, -0.02, 0.07], np.float32))).clip(0, 255).astype(np.uint8)
    for a, b, x, y, r, g in P.get('torch', []):      # (your torch on them at night: a warm round of light that comes on, sways a little, brightest on the birds)
        if a <= i < b:
            t = (i - a) / FPS; on = min(1, max(0, (t - 0.5) / 0.25)); h, w = im.shape[:2]; cx, cy = x + 46 * np.sin(t * 1.3), y + 24 * np.sin(t * 1.9 + 1); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
            m = np.clip(1.25 - np.hypot(xx - cx, (yy - cy) * 0.92) / r, 0, 1); m = (m * m * (3 - 2 * m))[..., None] * on; f = im.astype(np.float32); im = (f * (1 - 0.22 * on * (1 - m)) * (1 + g * m * np.array([0.12, 0.72, 1.12], np.float32)) + m * np.array([0, 10, 20], np.float32)).clip(0, 255).astype(np.uint8)
    if P.get('fill'): f = im.astype(np.float32); g = cv2.GaussianBlur(f.max(axis=2), (0, 0), 5)[..., None] / 255; im = (f * (1 + P['fill'] * np.clip(1 - g / 0.85, 0, 1) * np.array([0.86, 1.0, 1.08], np.float32))).clip(0, 255).astype(np.uint8)      # (a face in the shade of a hat, under a high sun: the shade filled, a little warm)
    if P.get('lift'): f = im.astype(np.float32); g = cv2.GaussianBlur(f.max(axis=2), (0, 0), 1.2)[..., None] / 255; kk = np.clip(1 - g / 0.34, 0, 1); f = f + (f.mean(axis=2, keepdims=True) - f) * 0.45 * kk; im = (f * (1 + P['lift'] * kk)).clip(0, 255).astype(np.uint8)      # (black feathers: their shadows lifted)
    for a, b, eyes in P.get('night', []):      # (lights out: only her eyes, blinking. eyes: [x, y, size])
        if a <= i < b:
            k = min(1, (i - a + 1) / 4); f = im.astype(np.float32); im = (f * (1 - k * 0.985) + np.array([26, 12, 8], np.float32) * k).clip(0, 255).astype(np.uint8); t = (i - a) / FPS
            shut = any(0 <= t - c < 0.13 for c in (0.95, 1.2, 2.35)); sx = 0 if t < 1.6 else 9 if t < 2.1 else -9 if t < 2.6 else 0
            if k >= 1 and t > 0.3 and not shut:
                for x, y, z in eyes: cv2.circle(im, (x, y), z, (225, 246, 255), -1, cv2.LINE_AA); cv2.circle(im, (x + sx, y), int(z * 0.5), (20, 14, 10), -1, cv2.LINE_AA); cv2.circle(im, (x + sx + z // 5, y - z // 5), max(2, z // 7), (255, 255, 255), -1, cv2.LINE_AA)
    for q, a, ks in SPR:
        t = (i - a) / FPS
        if ks[0][0] <= t < ks[-1][0]: v = [float(np.interp(t, [k[0] for k in ks], [k[c] for k in ks])) for c in range(1, len(ks[0]))]; sprite(im, q, *v)
    for k0, (s, a, b) in enumerate(S):
        if not a <= i < b: continue
        t = (i - a) / FPS; drop = 0 if (P.get('still') and a == 0) or a in SL else (1 - min(1, t / 0.16)) ** 2 * -70; ang = 3.4 * math.exp(-t * 3.2) * math.cos(t * 11) * (1 if k0 % 2 else -1) + 0.35 * math.sin(i / 17)
        M = cv2.getRotationMatrix2D((W / 2, -260), ang, 1); M[1, 2] += drop + TOP; h = s.shape[0] + max(0, TOP) + 40; q = cv2.warpAffine(s, M, (W, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        al = q[..., 3:].astype(np.uint16); im[:h] = (q[..., :3] + (im[:h].astype(np.uint16) * (255 - al) // 255)).clip(0, 255).astype(np.uint8)
    return im
old = None; ez = lambda u: (lambda v: v * v * (3 - 2 * v))(min(1, max(0, u)))
for i in range(N):
    c = next((c for c in SL if c <= i < c + SN), None)
    if c is None: im = compose(i)
    else:
        if i == c: old = compose(c - 1)
        new = compose(i); pair = np.hstack([old, new]); acc = np.zeros((H, W, 3), np.float32); K = 7
        for k in range(K): x = int(round(W * ez((i - c + 0.5 + (k - K // 2) / K * 0.55) / SN))); acc += pair[:, x:x + W]
        im = (acc / K).astype(np.uint8)
    ff.stdin.write(im.tobytes())
ff.stdin.close(); ff.wait()
c = ['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-ss', str(P['start']), '-i', AU + P.get('music', 'happy-whistling-ukulele.mp3')]; fl = f"[1:a]atrim=0:{T + 1},asetpts=PTS-STARTPTS,atempo={P.get('tempo', 1)},volume={P.get('gain', 1)},afade=t=in:d=0.05,afade=t=out:st={T - 1.1}:d=1.1[m];"; lab = '[m]'
for k, (n, at, v) in enumerate(P.get('sounds', [])): c += ['-i', AU + n]; fl += f'[{k + 2}:a]adelay={int(at * 1000)}|{int(at * 1000)},volume={v}[s{k}];'; lab += f'[s{k}]'
fl += f"{lab}amix=inputs={1 + len(P.get('sounds', []))}:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11[o]"
subprocess.run(c + ['-filter_complex', fl, '-map', '0:v', '-map', '[o]', '-t', str(T), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', P['out']], check=True); subprocess.run(['rm', tmp]); print(P['out'], N, round(T, 2))
