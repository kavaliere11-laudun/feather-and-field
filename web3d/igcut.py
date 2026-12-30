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
last = None
for i, f in enumerate(F):
    if f != last: im0 = rd(f); last = f
    im = shape(im0) if D and D[0] <= i < D[1] else im0.copy()
    for k0, (s, a, b) in enumerate(S):
        if not a <= i < b: continue
        t = (i - a) / FPS; drop = 0 if P.get('still') and a == 0 else (1 - min(1, t / 0.16)) ** 2 * -70; ang = 3.4 * math.exp(-t * 3.2) * math.cos(t * 11) * (1 if k0 % 2 else -1) + 0.35 * math.sin(i / 17)
        M = cv2.getRotationMatrix2D((W / 2, -260), ang, 1); M[1, 2] += drop + TOP; h = s.shape[0] + max(0, TOP) + 40; q = cv2.warpAffine(s, M, (W, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT)
        al = q[..., 3:].astype(np.uint16); im[:h] = (q[..., :3] + (im[:h].astype(np.uint16) * (255 - al) // 255)).clip(0, 255).astype(np.uint8)
    ff.stdin.write(im.tobytes())
ff.stdin.close(); ff.wait()
c = ['ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-ss', str(P['start']), '-i', AU + P.get('music', 'happy-whistling-ukulele.mp3')]; fl = f"[1:a]atrim=0:{T + 1},asetpts=PTS-STARTPTS,atempo={P.get('tempo', 1)},volume={P.get('gain', 1)},afade=t=in:d=0.05,afade=t=out:st={T - 1.1}:d=1.1[m];"; lab = '[m]'
for k, (n, at, v) in enumerate(P.get('sounds', [])): c += ['-i', AU + n]; fl += f'[{k + 2}:a]adelay={int(at * 1000)}|{int(at * 1000)},volume={v}[s{k}];'; lab += f'[s{k}]'
fl += f"{lab}amix=inputs={1 + len(P.get('sounds', []))}:duration=first:normalize=0,loudnorm=I=-15:TP=-1.5:LRA=11[o]"
subprocess.run(c + ['-filter_complex', fl, '-map', '0:v', '-map', '[o]', '-t', str(T), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', P['out']], check=True); subprocess.run(['rm', tmp]); print(P['out'], N, round(T, 2))
