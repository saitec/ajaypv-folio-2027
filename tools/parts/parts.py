"""python parts.py: the loose screws and springs that float down the page. Each is one sheet of 32 pictures, a full tumble."""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
from kit import *
import kit
from PIL import Image
from mathutils import Matrix

def screw_():
    tubepts = [(cos(tau*9*i/360)*.2, sin(tau*9*i/360)*.2, -1.15+1.72*i/360) for i in range(361)]
    disc(.185, -1.05, 1.75, dull(), bevel=.03); disc(.1, -1.24, .3, dull(), bevel=.09)
    tube(tubepts, .05, steel(), res=4)
    r = .5; x = box(-r*.62, -.075, r*.62, .075).union(box(-.075, -r*.62, .075, r*.62)).buffer(.01)
    slab(Point(0, 0).buffer(r, 48).difference(x), .66, .32, steel(), .13, 8); disc(.44, .68, .06, gun(), bevel=.01); disc(.47, .6, .1, steel(), bevel=.03)
def spring_(): spring((0, 0, -1.05), (0, 0, 1.05), .42, 7, wire=.07)
def nut_():
    h = Polygon([(cos(tau*i/6)*.86, sin(tau*i/6)*.86) for i in range(6)]).buffer(-.05).buffer(.05, 8)
    slab(h.difference(Point(0, 0).buffer(.44, 48)), -.26, .52, steel(), .09, 6)
    tube([(cos(tau*4*i/200)*.44, sin(tau*4*i/200)*.44, -.2+.4*i/200) for i in range(201)], .035, dull(), res=3)
def washer_(): disc(.8, -.09, .18, ivory(), hole=.42, bevel=.07)
def knob_(): disc(.8, -.2, .3, ivory(), bevel=.09); disc(.7, .08, .06, ivory(), hole=.58, bevel=.02); disc(.3, .08, .16, steel(), bevel=.05); disc(.16, -.55, .4, dull(), bevel=.04)
PARTS = dict(screw=screw_, spring=spring_, nut=nut_, washer=washer_, knob=knob_)
S, N, COLS = 180, 32, 8

for name in sys.argv[1:] or PARTS:
    kit.reset(False); PARTS[name](); things = list(bpy.context.scene.objects)
    studio(S, 24, 3.1, 0, (0, 0, 0)); s = bpy.context.scene
    bpy.data.objects.remove(bpy.data.objects['table']); s.render.film_transparent = True
    base = [o.matrix_world.copy() for o in things]; sheet_ = Image.new('RGBA', (S*COLS, S*N//COLS))
    lean = Matrix.Rotation(.9, 4, 'X')
    for i in range(N):
        turn = Matrix.Rotation(.35, 4, 'Z') @ Matrix.Rotation(tau*i/N, 4, 'Y') @ lean @ Matrix.Rotation(tau*i/N, 4, 'Z')
        for o, b in zip(things, base): o.matrix_world = turn @ b
        s.render.filepath = f'/tmp/_p{os.getpid()}.exr'; bpy.ops.render.render(write_still=True)
        im = bpy.data.images.load(s.render.filepath, check_existing=False); px = np.empty(S*S*4, np.float32); im.pixels.foreach_get(px); bpy.data.images.remove(im)
        px = px.reshape(S, S, 4)[::-1]; a = np.clip(px[..., 3:], 0, 1); c = np.clip(px[..., :3]/np.maximum(a, 1e-3), 0, 1)
        c = np.where(c <= .0031308, c*12.92, 1.055*c**(1/2.4)-.055)
        sheet_.paste(Image.fromarray((np.concatenate([c, a], 2)*255+.5).astype(np.uint8)), (S*(i % COLS), S*(i//COLS)))
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/parts'); os.makedirs(out, exist_ok=True)
    sheet_.save(f'{out}/{name}.webp', quality=84, method=6); print(name, os.path.getsize(f'{out}/{name}.webp')//1024, 'KB', flush=True)
