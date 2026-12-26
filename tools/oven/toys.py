"""The toys. No gears anywhere: each one is run by the thing the company is about.
Units are page units, (0, 0) is the middle, y goes up. Runtime places parts with the numbers given to note()."""
import math, numpy as np
from __main__ import bake, note
from shop import *
from draw import *
from shapely.geometry import MultiPolygon

def shell(p, k, col, depth=.34, top=34, floor=5, at=(0, 0), z=0, step=.4, edge=9):
    """A clear box in any shape: a fat round wall and a thin floor. At night a thread of light runs round inside the wall"""
    for q in parts(p):
        puff(q, tray(k, floor, top), plastic(col, depth), at, z, step)
        if LIT[0] and edge:
            for g in parts(q.buffer(-14 * k, 12)):
                for c in (g.exterior, *g.interiors):
                    n = max(24, int(c.length / 3)); tube('thread', [(at[0] + v.x, at[1] + v.y, z + 7) for v in (c.interpolate(i / n, normalized=True) for i in range(n))], 1.5, lamp(edge, (1, .98, .95)), closed=True)
def dome(p, h, m, at=(0, 0), z=0, r=None, step=.35):
    """A soft solid thing: its top is round, and rounder the thicker it is"""
    r = r or h; return [puff(q, [(0, 0), (.3, h * .35)] + arc(.3, h * .35, r, h, 'v', 12), m, at, z, step) for q in parts(p)]
from shop import LIT
def brushed():
    m = steel(True); m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (.80, .80, .82, 1); return m
def ball(r, m, at=(0, 0), z=None):
    z = r if z is None else z; return loft('ball', disc(r, 96), [(r - .3, -r)] + [(r - r * math.cos(t), r * math.sin(t)) for t in np.linspace(-1.45, 1.45, 40)] + [(r - .3, r)], m, at, z, 80)
def smooth(pts, n=16):
    P = np.array(pts, float); out = []
    for i in range(len(P) - 1):
        a, b, c, d = P[max(i - 1, 0)], P[i], P[i + 1], P[min(i + 2, len(P) - 1)]
        for q in range(n): u = q / n; out.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(out + [P[-1]])
def wire(pts, m, r=3, z=11): return tube('wire', [(*p[:2], p[2] if len(p) > 2 else z) for p in smooth(pts)], r, m)
def plug(x, y, a, l=16, r=7, z=11, m=None):
    c, s = math.cos(a) * l / 2, math.sin(a) * l / 2; return rod(x - c, y - s, x + c, y + s, z, r, m or white())
def pts(a, d=1): return [[round(float(v), d) for v in p] for p in a]

# ------------------------------------------------------------ Sloosh: their own lettering, full of something yellow that sloshes
P = paths('sloosh.svg'); word = P[7:12]      # H, S, S, L, and the two rings of the eyes
P = [solid_of(d) for d in P[2:3] + P[3:4] + P[4:5] + P[5:6] + P[6:7] + P[-2:]]; f = fitter(unary_union(P[:5]), w=760)
letters = [soften(f(p), .8, .8) for p in P[:4]]; whites = [f(p) for p in P[5:]]; rims = f(P[4])
pupils = [f.pt(617.3 - 35.6, 232.6 - 3.9), f.pt(914 - 35.6, 232.6 - 3.9)]; eye_r = 46.3 * f.k
def fizz(q, seed):
    """Air in the liquid: a few big bubbles, many small ones, none of them touching"""
    r = np.random.default_rng(seed); x0, y0, x1, y1 = q.bounds; out = []
    for _ in range(4000):
        x, y, k = r.uniform(x0, x1), r.uniform(y0, y1), 1.6 + 6.2 * r.random() ** 3.2
        if len(out) < q.area / 330 and q.buffer(-k - 1.5).contains(Point(x, y)) and all(math.hypot(x - a, y - b) > k + c + 2 for a, b, c in out): out.append((x, y, k))
    return out
def sloosh(full):
    def build():
        for n, l in enumerate(letters):
            shell(l, .42, 'sun', .9, 44, 4, step=.3)
            if full:
                for q in parts(soften(l.buffer(-10.5), 1.5, 1.5)):
                    if q.area > 60:
                        dome(q, 30, plastic('juice', .5), z=4.4, r=17, step=.3)
                        for x, y, k in fizz(q, n): ball(k, plastic('clear', 3., bump=False), (x, y), 31)
        for w in whites: dome(w.buffer(2), 16, mat('sclera', Base_Color=(.90, .90, .89), Roughness=.25, Subsurface_Weight=.2, Subsurface_Scale=.05), z=0, r=20)
        ring_ = rims.difference(unary_union([w.buffer(-.6) for w in whites])); dome(ring_, 32, plastic('sun', .16), r=4.6, step=.3)
    return build
bake('sloosh', 'empty', 760, 340, sloosh(False), 60, glow=True); bake('sloosh', 'full', 760, 340, sloosh(True), 60, glow=True)
bake('sloosh', 'pupil', 44, 44, lambda: ball(eye_r, black(), z=6), 16)
def lens():
    for w in whites: dome(w.buffer(-.5), 46, plastic('clear', 3.), r=34, z=4)
bake('sloosh', 'lens', 760, 340, lens, 60, shadow=False)
note('sloosh', pupils=pts(pupils), r=eye_r, eyes=[[*map(float, w.bounds)] for w in whites])

# ------------------------------------------------------------ ShopOS: a cable in every arm, all of them going to one arrow
A, B = [solid_of(d) for d in paths('shopos.svg')[:2]]; f = fitter(unary_union([A, B]), h=470); star, arrow = soften(f(A), 1.2, 1.6), soften(f(B), 2, 2)
hub = f.pt(100, 84); cables = []
for i, deg in enumerate((90, 45, 0, -45, 225, 180, 135)):
    a = math.radians(deg); u, v = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)]); c0 = np.array(f.pt(100, 91)); far = 178 if deg % 90 == 0 else 184
    if deg in (-45, 225): far = 176
    tip = c0 + u * far; w = 6 if i % 2 else -6; bow = 5 if deg == -45 else -5 if deg == 225 else 0
    cables.append(smooth([tip, tip - u * 34, c0 + u * far * .58 + v * w + v * bow, c0 + u * far * .34 - v * w * .6 + v * bow, np.array(hub) + u * 24], 12))
def shopos():
    shell(star, .42, 'ink', .13, 38, 5, step=.35)
    for c in cables:
        tube('cable', [(*p, 12 + 5 * math.sin(math.pi * i / len(c))) for i, p in enumerate(c)], 4.2, white())
        d = c[1] - c[0]; a = math.atan2(d[1], d[0]); plug(*(c[0] + d / np.linalg.norm(d) * 5), a, 20, 9.5, 12, steel()); plug(*(c[0] + d / np.linalg.norm(d) * 19), a, 9, 7.4, 12, black())
    loft('hub', disc(31, 96), [(0, 0), (0, 14)] + arc(0, 14, 4, 20, 'v') , white(), hub, 5); loft('cap', disc(20, 96), [(0, 0), (0, 5)] + arc(0, 5, 2, 7, 'v', 4) + [(5, 7), (6, 5.5)], steel(True), hub, 25)
bake('shopos', 'body', 440, 470, shopos, 60, glow=True)
ac = arrow.centroid
def point():
    q = aff.translate(arrow, -ac.x, -ac.y); shell(q, .36, 'clear', .5, 34, 5); dome(q.buffer(-13), 9, lamp(5, (1, .95, .88)), z=5, r=4); puff(soften(q.buffer(-18), 5, 3), [(0, 0), (.4, 8)] + arc(.4, 8, 3, 12, 'v', 6), brushed(), (0, 0), 12, .3)
bake('shopos', 'arrow', 216, 216, point, 50, glow=True)
bake('shopos', 'spark', 12, 12, lambda: ball(4.6, lamp(9, (1, .96, .88)), z=17), 34, only_glow=True)
note('shopos', cables=[pts(c[::-1]) for c in cables], arrow=[ac.x, ac.y], hub=hub)

# ------------------------------------------------------------ Spuddish: a potato battery. One copper plate, one zinc nail, one bulb
P = Polygon(trace('spuddish.png', 60, 470)[0].exterior); big = P.buffer(-32, 32).buffer(32, 32); x0, y0, x1, y1 = P.bounds; g = lambda x, y: (x0 + (x1 - x0) * x, y0 + (y1 - y0) * y)
bits = [q for q in parts(P.difference(big.buffer(.8))) if q.area > 200]; legs = [q for q in bits if q.centroid.y < g(0, .2)[1]]; arms = sorted([q for q in bits if q.centroid.y >= g(0, .2)[1]], key=lambda q: -q.area)[:2]; arms.sort(key=lambda q: q.centroid.x)
spud = biggest(soften(unary_union([big] + [q.buffer(3) for q in legs]), 7, 6)); eyes = [g(.375, .605), g(.635, .605)]; mouth = g(.505, .53); bulb = g(.505, .295)
zinc, copper_ = g(.765, .29), g(.245, .29)
def potato():
    shell(spud, .56, 'spud', .32, 46, 6, step=.4); p = plastic('spud', .62)
    for (x, y), r in ((g(.70, .86), 9), (g(.755, .80), 6), (g(.27, .70), 6), (g(.30, .80), 4), (g(.80, .50), 5)): loft('dimple', disc(r, 48), [(0, 0), (0, 5)] + arc(0, 5, 2, 8, 'v') + arc(2, 8, r * .5, 2, 'h'), p, (x, y), 5.5)
    for e in eyes: ball(13, black(), e, 12)
    for e in eyes: ball(3.4, white(), (e[0] - 4, e[1] + 5), 24)
    tube('smile', [(mouth[0] + 15 * math.cos(t), mouth[1] + 13 * math.sin(t), 16) for t in np.linspace(math.pi * 1.06, math.pi * 1.94, 24)], 3.1, black())
    x, y = copper_; loft('plate', rrect(34, 104, 5), [(0, 0), (0, 5)] + arc(0, 5, 4, 9, 'v', 6), copper(), (x, y - 8), 8); loft('hole', disc(4, 32), [(0, 0), (0, .4)], black(), (x, y + 31), 17)
    x, y = zinc; rod(x, y - 58, x, y + 32, 15, 5.4, steel()); rod(x, y + 32, x, y + 37, 15, 12, steel())
    for i in range(9): rod(x, y - 48 + i * 6.4, x, y - 46.6 + i * 6.4, 15, 6.4, steel())
    # the bulb: a collar with a thread, a glass, a filament
    x, y = bulb; plug(x, y - 55, math.pi / 2, 30, 18, 22, steel()); plug(x, y - 73, math.pi / 2, 9, 10, 22, black())
    for i in range(4): plug(x, y - 66 + i * 7, math.pi / 2, 3, 20, 22, steel())
    for s in (-1, 1): tube('post', [(x + s * 6, y - 42, 22), (x + s * 14, y + 2, 26)], 1.5, steel())
    n = 80; tube('filament', [(x - 14 + 28 * i / n, y + 2 + 4 * math.sin(i / n * math.pi * 12) + 8 * math.sin(math.pi * i / n), 26) for i in range(n + 1)], 1.5 if not LIT[0] else 3.6, lamp(90, (1, .66, .28), (.35, .3, .28)))
    glass = unary_union([Point(x, y).buffer(47, 48), box(x - 17, y - 48, x + 17, y - 10)]).buffer(-9, 24).buffer(9, 24).buffer(16, 24).buffer(-16, 24); dome(glass, 52, plastic('clear', 2.4), r=36, z=6)
    red, blk = solid('red'), black(); cx, cy = copper_; zx, zy = zinc
    wire([(cx, cy + 34, 20), (cx - 2, cy + 58, 26), (cx + 22, cy + 72, 24), (x - 58, y + 34, 18), (x - 54, y - 36, 18), (x - 18, y - 58, 22)], red, 3.8); plug(cx + 2, cy + 38, 1.25, 20, 6, 18, red)
    wire([(zx, zy + 36, 20), (zx + 1, zy + 58, 26), (zx - 20, zy + 72, 24), (x + 58, y + 30, 18), (x + 50, y - 60, 18), (x + 8, y - 74, 22)], blk, 3.8); plug(zx - 1, zy + 42, 1.75, 20, 6, 22, blk)
from shop import LIT
bake('spuddish', 'body', 480, 480, potato, 64, glow=True)
arm_info = []
for n, q, s in (('armL', arms[0], -1), ('armR', arms[1], 1)):
    near = max(q.exterior.coords, key=lambda c: -s * c[0]); hold = (near[0] - s * 12, q.centroid.y); q = aff.rotate(aff.scale(Point(0, 0).buffer(1, 48), 42, 17), -8 * s, origin=(0, 0)); q = aff.translate(q, hold[0] + s * 27, hold[1]); q = aff.translate(q, -hold[0], -hold[1])
    bake('spuddish', n, 130, 100, lambda q=q: (dome(q, 26, plastic('spud', .55), r=13, z=30), screw(0, 0, 7, 54)), 34); arm_info.append(hold)
note('spuddish', arms=pts(arm_info), bulb=bulb)

# ------------------------------------------------------------ Polygon: steel balls that roll all the way through
P = solid_of(paths('polygon.svg')[0]); f = fitter(P, w=520); ribbon = biggest(soften(f(P), 3, 2)); way = np.array([f.pt(*p) for p in ((9.15, 10.35), (6.67, 8.98), (1.34, 12.06), (1.34, 18.14), (6.67, 21.22), (12, 18.14), (12, 5.85), (17.33, 2.77), (22.66, 5.85), (22.66, 12.0), (17.33, 15.08), (14.85, 13.65))])
def rounded(p, r):
    out = [p[0]]
    for a, b, c in zip(p, p[1:], p[2:]):
        u, v = (a - b) / np.linalg.norm(a - b), (c - b) / np.linalg.norm(c - b); q0, q1 = b + u * r, b + v * r; out += [(1 - t) ** 2 * q0 + 2 * t * (1 - t) * b + t * t * q1 for t in np.linspace(0, 1, 9)]
    return np.array(out + [p[-1]])
way = rounded(way, 22)
def track():
    shell(ribbon, .40, 'violet', .34, 40, 5, step=.3)
bake('polygon', 'body', 520, 460, track, 60, glow=True); bake('polygon', 'ball', 30, 30, lambda: ball(13.2, mat('chrome', Base_Color=(.86, .86, .87), Metallic=1., Roughness=.09), z=18.5), 26)
note('polygon', way=pts(way), r=13.2)

# ------------------------------------------------------------ Flipkart: a full bag. Shake it
D = rings(paths('flipkart.svg')[0]); D.sort(key=lambda q: -q.bounds[2] + q.bounds[0]); big = max(D, key=lambda q: q.area); full = box(*big.bounds).buffer(-1).buffer(1, 16); f = fitter(unary_union([full, box(3.5, -3, 20.5, 0)]), h=510)
bag = f(full); eff = biggest(f(full.difference(big.buffer(.02)).buffer(-.03).buffer(.03))); eff = soften(eff, .6, .6); X0, Y0, X1, Y1 = bag.bounds
def sack():
    shell(bag.buffer(-14).buffer(14, 32), .62, 'sun', .52, 48, 5, step=.45)
    a, b = X0 + 92, X1 - 92; top = Y1 + 74; R = 40; c = [(a, Y1 - 44), (a, top - R)] + [(a + R - R * math.cos(t), top - R + R * math.sin(t)) for t in np.linspace(.1, math.pi / 2, 12)] + [(b - R + R * math.sin(t), top - R + R * math.cos(t)) for t in np.linspace(0, math.pi / 2 - .1, 12)] + [(b, top - R), (b, Y1 - 44)]
    tube('handle', [(*p, 24) for p in c], 8.5, white())
    for x in (a, b): plug(x, Y1 - 46, math.pi / 2, 24, 13, 22, steel()); screw(x, Y1 - 72, 7, 5)
    p = plastic('sun', .46)
    for x in (X0 + 66, X1 - 66): loft('rib', rrect(4, 200, 1.6), [(0, 0), (.4, 9), (1.4, 10)], p, (x, 0), 4)
    for x in (X0 + 38, X1 - 38): screw(x, Y0 + 38, 10, 5)
bake('flipkart', 'body', 440, 560, sack, 64, glow=True)
def speedy(): dome(eff, 24, plastic('cart', .36), r=9, z=30, step=.3)
bake('flipkart', 'f', 440, 560, speedy, 64)
card = lambda: mat('card', Base_Color=(.56, .33, .15), Roughness=.75)
def parcel(w, h, tape):
    def build():
        loft('box', rrect(w, h, 3, 5), [(0, 0), (0, 22)] + arc(0, 22, 2, 24, 'v', 3), card(), (0, 0), 6); loft('tape', rrect(w + .4, 9, .5, 2), [(0, 0), (0, 18.4)], mat('tape', Base_Color=tape, Roughness=.3), (0, 0), 6.1); loft('label', rrect(w * .3, h * .26, 1, 3), [(0, 0), (0, .5)], white(), (w * .24, -h * .29), 30)
    return build
BOX = [(74, 60, (.86, .60, .30)), (58, 58, (.02, .16, .80)), (90, 52, (.86, .60, .30)), (50, 44, (.80, .10, .05))]
for i, (w, h, t) in enumerate(BOX): bake('flipkart', f'box{i}', w, h, parcel(w, h, t), 26)
note('flipkart', inside=[X0 + 26, Y0 + 26, X1 - 26, Y1 - 26], boxes=[b[:2] for b in BOX])

# ------------------------------------------------------------ Scapic: the top half floats. A copper coil holds it up
low, high = trace('scapic.png', 128, 480)[:2]; low, high = soften(low, 4, 3), soften(high, 4, 2); hc = high.centroid; lx0, ly0, lx1, ly1 = low.bounds; cx, cy = (lx0 + lx1) / 2 - 42, (ly0 + ly1) / 2 - 12
def base():
    shell(low, .56, 'scarlet', .30, 44, 5, step=.4)
    rod(cx, cy - 78, cx, cy + 88, 34, 13, steel())
    for y in (-66, 62): plug(cx, cy + y, math.pi / 2, 11, 37, 34, white())
    n = 30
    for i in range(n): tube('turn', [(cx + 31 * math.cos(t), cy - 57 + 113 * i / (n - 1) + 1.8 * t / math.tau, 34 + 25 * math.sin(t)) for t in np.linspace(0, math.tau, 48)], 2.15, copper())
    wire([(cx + 28, cy + 52, 40), (cx + 58, cy + 50, 26), (cx + 66, cy + 10, 16), (cx + 92, cy - 24, 14), (cx + 108, cy - 34, 16)], copper(), 2.4); wire([(cx + 28, cy - 54, 40), (cx + 56, cy - 62, 22), (cx + 84, cy - 48, 14), (cx + 108, cy - 44, 16)], copper(), 2.4)
    plug(cx + 120, cy - 39, 0, 30, 13, 18, white()); plug(cx + 140, cy - 39, 0, 9, 8, 18, steel())
    for q in ((lx0 + 52, cy + 22), (lx1 - 66, cy + 6)): screw(*q, 9, 5)
bake('scapic', 'low', 420, 480, base, 64, glow=True)
def top():
    q = aff.translate(high, -hc.x, -hc.y); shell(q, .46, 'scarlet', .28, 40, 5, step=.3); m = biggest(q.buffer(-19)); a = m.centroid
    loft('puck', disc(22, 72), [(0, 0), (0, 12)] + arc(0, 12, 3, 16, 'v'), steel(True), (a.x + 8, a.y - 2), 6)
bake('scapic', 'high', 260, 190, top, 64, glow=True); note('scapic', high=[hc.x, hc.y], coil=[cx, cy])
def field():
    rod(cx, cy + 92, cx, cy + 93, 44, 14, lamp(70, (1, .35, .2)))
bake('scapic', 'hum', 420, 480, field, 64, only_glow=True)

# ------------------------------------------------------------ Cisco: nine tubes with a bead in each, floating on whatever is coming down the line
D = rings(paths('cisco.svg')[0]); f = fitter(unary_union(D), w=640); bars = sorted([f(q) for q in D if q.centroid.y > -12.2], key=lambda q: q.centroid.x); logo_ = f(solid_of(paths('cisco.svg')[0])); text = [q for q in parts(logo_) if q.centroid.y < f.pt(0, 12.6)[1]]; bars = [aff.scale(b, 1.5, 1.08) for b in bars]; tubes = []
def cisco():
    for b in bars:
        x0, y0, x1, y1 = b.bounds; w, h = x1 - x0, y1 - y0; q = aff.translate(Polygon(rrect(w, h, w / 2 - .05, 20)), (x0 + x1) / 2, (y0 + y1) / 2); shell(q, .20, 'cisco', .20, 32, 4, step=.25)
    for q in text: shell(q, .24, 'cisco', .22, 30, 4, step=.25)
for b in bars: x0, y0, x1, y1 = b.bounds; tubes.append([(x0 + x1) / 2, y0 + 17, y1 - 17])
bake('cisco', 'body', 660, 350, cisco, 56, glow=True); bake('cisco', 'bead', 20, 20, lambda: ball(8.4, lamp(9, (.62, .9, 1)), z=12), 40, glow=True); note('cisco', tubes=pts(tubes))

# ------------------------------------------------------------ The keys: a clear cap over a real keyboard switch, with a lamp under it
def carve(o, tool):
    """One closed skin inside another, facing the other way: that is all a hollow is"""
    bm = bmesh.new(); bm.from_mesh(tool.data); bmesh.ops.reverse_faces(bm, faces=bm.faces); bm.to_mesh(tool.data); bm.free(); me = tool.data; bpy.data.objects.remove(tool); bm = bmesh.new(); bm.from_mesh(o.data); bm.from_mesh(me); bm.to_mesh(o.data); bm.free(); return o
def switch(down, col, x=0, y=0, s=1.0):
    z = 0 if not down else -9; k = lambda v: v * s; at = (x, y)
    loft('plate', rrect(k(116), k(116), k(9)), [(0, 0), (0, 6)] + arc(0, 6, 2, 9, 'v', 4), white(), at, 1)
    loft('box', rrect(k(98), k(98), k(12)), [(0, 0), (0, 10)] + arc(0, 10, 8, 24, 'v', 6), plastic('clear', .9), at, 9)
    for sx in (-1, 1): loft('clip', rrect(k(22), k(8), k(2)), [(0, 0), (0, 10), (1, 11)], white(), (x, y + sx * k(54)), 8); tube('leaf', [(x + sx * k(38), y - k(30), 18), (x + sx * k(38), y - k(8), 24), (x + sx * k(30), y + k(6), 28)], k(2.6), copper())
    spiral(x, y, 14, k(31), k(24), 26 + z, 4, k(1.9), steel())
    m = {'orange': (.95, .20, .01), 'lime': (.30, .66, .01), 'aqua': (.0, .42, .62), 'purple': (.24, .05, .72), 'pink': (.82, .03, .12), 'clear': (.9, .3, .02)}[col]; stem = mat('stem', Base_Color=m, Roughness=.3, Coat_Weight=.4)
    cutout(box(-k(18), -k(5.4), k(18), k(5.4)).union(box(-k(5.4), -k(18), k(5.4), k(18))).buffer(-1.5).buffer(1.5, 8), 20, stem, at, 28 + z, 1.4); loft('collar', disc(k(20), 64), [(0, 0), (0, 5), (1, 6)], stem, at, 24 + z)
    dome(Point(0, 0).buffer(k(7.4), 32), k(11), lamp(95, {'orange': (1, .5, .16), 'lime': (.7, 1, .2), 'aqua': (.3, .85, 1), 'purple': (.62, .36, 1), 'pink': (1, .22, .36), 'clear': (1, .9, .8)}[col]), (x, y + k(37)), 22)
def key(sign, col, down, w=232, h=232, at=None, size=54, xs=(0,), s=1.0):
    def build():
        z = 3 if down else 12; o = loft('cap', rrect(w, h, 44, 22), [(0, 0), (0, 5)] + arc(0, 5, 19, 60, 'v', 16) + arc(19, 60, 24, 64, 'v', 5)[1:] + [(26, 64.2), (28, 63.4), (32, 61.6), (37, 60.4), (42.5, 60)], plastic(col, .33), (0, 0), z, 70)
        carve(o, loft('hollow', rrect(w, h, 44, 22), [(9, 1), (9, 6)] + arc(9, 6, 27, 52, 'v', 12) + [(30, 53)], None, (0, 0), z, 50))
        for x in xs: switch(down, col, x, 0, s)
        px, py = at or (-w / 2 + 62, h / 2 - 62); q = sign(size) if callable(sign) else words(sign, size); b = q.bounds
        if not at: px += (b[2] - b[0] - size * .72) / 2
        for c in parts(q): cutout(c, 3.4, lamp(3.4, (1, .97, .92), (.93, .93, .92)), (px, py), 60 + z, .9)
    return build
for n, c, col in (('a1', 'A', 'orange'), ('j', 'J', 'lime'), ('a2', 'A', 'aqua'), ('y', 'Y', 'purple')):
    for d in (0, 1): bake(n, 'down' if d else 'up', 232, 232, key(c, col, d), 84, glow=True)
def hi(size):
    t = words('hi', size); back = aff.translate(unary_union([LineString([(24, 22), (24, 2), (-14, 2)]).buffer(3.6, 12, join_style=1), LineString([(-2, 15), (-16, 2), (-2, -11)]).buffer(3.6, 12, join_style=1)]), t.bounds[2] + 46, -8); return fitter(unary_union([t, back]), h=size)(unary_union([t, back]))
for d in (0, 1): bake('enter', 'down' if d else 'up', 440, 232, key(hi, 'pink', d, 440, 232, (-84, 0), 74, (112,)), 84, glow=True)

# ------------------------------------------------------------ The light switch: a lamp on a rail, with a spring that pushes back
def rail():
    loft('pill', rrect(220, 104, 51.9, 30), tray(.62, 4, 38), plastic('clear', .5)); rod(-72, 0, 72, 0, 16, 3, steel())
    for s in (-1, 1): plug(s * 78, 0, 0, 9, 8, 16, white())
bake('toggle', 'body', 220, 104, rail, glow=True); bake('toggle', 'spring', 100, 20, lambda: coil(-50, 0, 50, 0, 16, 7.4, 10, 1.4, steel()), 10, shadow=False)
bake('toggle', 'knob', 62, 62, lambda: (loft('rim', disc(30, 96), [(0, 0), (0, 14)] + arc(0, 14, 4, 20, 'v') + arc(4, 20, 8, 16, 'h', 4), steel(True), (0, 0), 14), ball(21, lamp(4, (1, .93, .8)), z=30)), 44, glow=True)
note('toggle', at=[-42, 28], end=74)

# ------------------------------------------------------------ The scroll marker: a marble in a glass tube. It takes the colour of the company on screen
def glass():
    loft('tube', rrect(30, 420, 14.9, 24), tray(.17, 1.2, 15), plastic('clear', 1.2))
    if LIT[0]: tube('thread', [(x, y, 3) for x, y in rrect(26, 416, 12.9, 24)], .7, lamp(4, (1, .98, .95)), closed=True)
bake('scroll', 'tube', 30, 420, glass, 36, glow=True)
MARBLES = dict(plain='orange', sloosh='sun', shopos='ink', spuddish='spud', polygon='violet', flipkart='cart', scapic='scarlet', cisco='cisco')
def marble(col):
    def build(): ball(10.6, plastic(col, .5), z=16); ball(4.6, lamp(9, GLINT.get(col, (1, .95, .86))), z=16)
    return build
GLINT = dict(orange=(1, .45, .1), sun=(1, .8, .2), spud=(1, .7, .25), violet=(.55, .3, 1), cart=(.25, .4, 1), scarlet=(1, .2, .12), cisco=(.3, .75, 1))
for k, c in MARBLES.items(): bake('scroll', k, 24, 24, marble(c), 54, glow=True)
