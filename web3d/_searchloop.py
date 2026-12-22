# The search results video's seamless loop (22 Dec 2026): python3 _searchloop.py FRAMES_DIR LOOP_SECS OUT.mp4
# _searchfilm.mjs films LOOP seconds plus a little more (its camera's sway repeats every LOOP seconds); the extra frames are
# blended into the start, so the last frame runs straight on into the first: frame k (k < extra) is the extra frame k
# fading into the film's frame k. H.264, 30 fps, no sound (Apple: muted in search, 5 to 30 seconds, loops).
import os, sys, subprocess, tempfile
import cv2
src, loop, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
files = sorted(f for f in os.listdir(src) if f.endswith('.jpg'))
L = round(loop * 30); F = len(files) - L
assert F > 0, 'no extra frames to blend'
tmp = tempfile.mkdtemp()
for k in range(L):
    a = cv2.imread(os.path.join(src, files[k]))
    if k < F:
        b = cv2.imread(os.path.join(src, files[L + k])); w = k / F
        a = cv2.addWeighted(a, w, b, 1 - w, 0)
    cv2.imwrite(os.path.join(tmp, '%05d.png' % k), a)
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', '30', '-i', os.path.join(tmp, '%05d.png'), '-c:v', 'libx264',
                '-preset', 'veryfast', '-crf', os.environ.get('CRF', '14'), '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an', out + '.tmp.mp4'], check=True)
os.replace(out + '.tmp.mp4', out)
print('frames', L, 'blended', F, '->', out)
