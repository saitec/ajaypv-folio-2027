"""python stills.py [from]: one plain picture of each machine at rest, for slow lines and for people without JavaScript."""
import json, sys, pathlib
from PIL import Image
ROOT = pathlib.Path(__file__).parents[2]; IN = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'public/toys'; OUT = ROOT / 'public/toys'
T = json.loads((IN / 'toys.json' if (IN / 'toys.json').exists() else ROOT / 'lib/toys.json').read_text())

def rest(t):
    I = T[t].get('info', {})
    if t == 'sloosh': return [('full', 0, 0), *[('pupil', *p) for p in I['pupils']], ('lens', 0, 0)]
    if t == 'shopos': return [('body', 0, 0), ('arrow', *I['arrow'])]
    if t == 'spuddish': return [('body', 0, 0), ('armL', *I['arms'][0]), ('armR', *I['arms'][1])]
    if t == 'polygon': return [('body', 0, 0)] + [('ball', *p) for p in I['way'][3:-3:5]]
    if t == 'flipkart': x0, y0, x1, _ = I['inside']; B = I['boxes']; return [('body', 0, 0), ('box0', x0 + B[0][0] / 2, y0 + B[0][1] / 2), ('box1', x1 - B[1][0] / 2, y0 + B[1][1] / 2), ('box2', x1 - B[2][0] / 2 - 6, y0 + B[1][1] + B[2][1] / 2), ('f', 0, 0)]
    if t == 'scapic': return [('low', 0, 0), ('high', *I['high'])]
    if t == 'cisco': return [('body', 0, 0)] + [('bead', x, a + (b - a) * (.3 + .4 * (i % 2))) for i, (x, a, b) in enumerate(I['tubes'])]
    if t == 'toggle': x = I['at'][0]; return [('body', 0, 0), ('spring', (x + 27 + I['end']) / 2, 0), ('knob', x, 0)]
    return [('up', 0, 0)]
for t in T:
    if t == "scroll": continue  # Marble.tsx puts that one together
    L = {k: v for k, v in T[t].items() if k != 'info'}; big = max(L.values(), key=lambda l: l['w'] * l['h']); K = 1.6 if big['w'] < 500 else 1.4
    W, H = round(big['w'] * K), round(big['h'] * K); C = Image.new('RGBA', (W, H))
    for l, x, y in rest(t):
        w = L[l]['w'] * K
        if l == 'spring': w *= (T[t]['info']['end'] - T[t]['info']['at'][0] - 27) / 100
        p = Image.open(IN / f'{t}-{l}.webp').convert('RGBA').resize((round(w), round(L[l]['h'] * K)), Image.LANCZOS); q = Image.new('RGBA', (W, H)); q.paste(p, (round(W / 2 + x * K - p.width / 2), round(H / 2 - y * K - p.height / 2))); C = Image.alpha_composite(C, q)
    C.save(OUT / f'{t}.webp', quality=86, method=6)
