"""See-through plastic, screws, springs and gears. Everything the machines are made of."""
import bpy, math, os, sys
from math import pi, sin, cos, tau
from mathutils import Vector, Matrix
from shapely.geometry import Polygon, Point, box, MultiPolygon
from shapely.ops import unary_union
from shapely import affinity as A

DARK = False
_m = {}

def reset(dark):
    global DARK
    DARK = dark
    _m.clear()
    bpy.ops.wm.read_factory_settings(use_empty=True)

def lin(h):
    h = h.lstrip('#')
    c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return [x/12.92 if x <= .04045 else ((x+.055)/1.055)**2.4 for x in c] + [1]

def mat(name, color, rough=.35, metal=0., coat=0., aniso=0., emit=0.):
    k = (name, color)
    if k in _m: return _m[k]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lin(color)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat
    b.inputs['Anisotropic'].default_value = aniso
    if emit:
        b.inputs['Emission Color'].default_value = lin(color)
        b.inputs['Emission Strength'].default_value = emit
    _m[k] = m
    return m

steel = lambda: mat('steel', '#d4d6da', .2, 1)
dull = lambda: mat('dull', '#a9acb2', .36, 1, aniso=.6)
brass = lambda: mat('brass', '#e2b45a', .22, 1)
black = lambda: mat('black', '#17181b', .3, 0, .5)
gun = lambda: mat('gun', '#50545c', .3, 1)
white = lambda: mat('white', '#f3f2ee', .3, 0, .35)
ivory = lambda: mat('ivory', '#f7f5f0', .34, 0, .3)
red = lambda: mat('red', '#ee1f1a', .22, 0, .8)

def plastic(light, deep, rough=.03, ior=1.42, glow=None):
    """Tinted clear plastic. Deeper at the edges, and its shadow carries the tint."""
    k = ('pl', light, deep, ior, glow)
    if k in _m: return _m[k]
    m = bpy.data.materials.new('plastic'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    b = n['Principled BSDF']
    b.inputs['Transmission Weight'].default_value = 1
    b.inputs['Roughness'].default_value = rough
    b.inputs['IOR'].default_value = ior
    b.inputs['Coat Weight'].default_value = .7; b.inputs['Coat Roughness'].default_value = .02
    b.inputs['Emission Color'].default_value = lin(light)
    b.inputs['Emission Strength'].default_value = glow if glow is not None else (.22 if DARK else .13)
    lw = n.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value = .42
    mx = n.new('ShaderNodeMix'); mx.data_type = 'RGBA'
    mx.inputs[6].default_value = lin(light); mx.inputs[7].default_value = lin(deep)
    l.new(lw.outputs['Facing'], mx.inputs[0]); l.new(mx.outputs[2], b.inputs['Base Color'])
    tr = n.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = lin(mixhex(light, '#ffffff', .5))
    lp = n.new('ShaderNodeLightPath'); ms = n.new('ShaderNodeMixShader')
    l.new(lp.outputs['Is Shadow Ray'], ms.inputs[0])
    l.new(b.outputs[0], ms.inputs[1]); l.new(tr.outputs[0], ms.inputs[2])
    l.new(ms.outputs[0], n['Material Output'].inputs[0])
    _m[k] = m
    return m

def pane(tint):
    """The floor: a sheet so thin and clear that it only tints and glints."""
    k = ('pane', tint)
    if k in _m: return _m[k]
    m = bpy.data.materials.new('pane'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; n.remove(n['Principled BSDF'])
    lp = n.new('ShaderNodeLightPath'); tr = n.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = lin(mixhex(tint, '#ffffff', .8))
    if DARK:
        # on black, a sheet of tinted plastic still scatters a little light
        em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = lin(tint); em.inputs[1].default_value = .3
        ad = n.new('ShaderNodeAddShader'); l.new(tr.outputs[0], ad.inputs[0]); l.new(em.outputs[0], ad.inputs[1]); base = ad
    else:
        em = n.new('ShaderNodeEmission'); em.inputs[0].default_value = lin(mixhex(tint, '#ffffff', .45)); em.inputs[1].default_value = .32
        ad = n.new('ShaderNodeAddShader'); l.new(tr.outputs[0], ad.inputs[0]); l.new(em.outputs[0], ad.inputs[1]); base = ad
    gl = n.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .12
    mx = n.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .05
    l.new(base.outputs[0], mx.inputs[1]); l.new(gl.outputs[0], mx.inputs[2])
    ms = n.new('ShaderNodeMixShader'); l.new(lp.outputs['Is Shadow Ray'], ms.inputs[0]); l.new(mx.outputs[0], ms.inputs[1])
    t2 = n.new('ShaderNodeBsdfTransparent'); l.new(t2.outputs[0], ms.inputs[2]); l.new(ms.outputs[0], n['Material Output'].inputs[0])
    _m[k] = m
    return m

clear = lambda: plastic('#fdfdff', '#cfd6e2', glow=.03)

def link(o, m=None, parent=None):
    bpy.context.scene.collection.objects.link(o)
    if m: o.data.materials.append(m)
    if parent: o.parent = parent
    return o

def polys(g):
    if g.is_empty: return []
    return list(g.geoms) if hasattr(g, 'geoms') else [g]

def slab(g, z, h, m, bevel=.03, res=4, parent=None, at=(0, 0), rot=0):
    """Extrude a flat shape from z to z+h, with rounded edges."""
    cu = bpy.data.curves.new('slab', 'CURVE'); cu.dimensions = '2D'; cu.fill_mode = 'BOTH'
    bevel = min(bevel, h/2*.98)
    for p in polys(g):
        for ring in [p.exterior, *p.interiors]:
            pts = list(ring.coords)[:-1]
            s = cu.splines.new('POLY'); s.points.add(len(pts)-1)
            for q, c in zip(s.points, pts): q.co = (c[0], c[1], 0, 1)
            s.use_cyclic_u = True; s.use_smooth = True
    cu.extrude = max(0, h/2-bevel); cu.bevel_depth = bevel; cu.bevel_resolution = res; cu.offset = -bevel
    o = bpy.data.objects.new('slab', cu); o.location = (at[0], at[1], z+h/2); o.rotation_euler[2] = rot
    return link(o, m, parent)

def disc(r, z, h, m, at=(0, 0), hole=0, bevel=.02, parent=None):
    g = Point(0, 0).buffer(r, 48)
    if hole: g = g.difference(Point(0, 0).buffer(hole, 40))
    return slab(g, z, h, m, bevel, parent=parent, at=at)

def tube(pts, r, m, cyclic=False, parent=None, res=6):
    cu = bpy.data.curves.new('tube', 'CURVE'); cu.dimensions = '3D'
    cu.bevel_depth = r; cu.bevel_resolution = res; cu.use_fill_caps = True
    s = cu.splines.new('POLY'); s.points.add(len(pts)-1)
    for q, c in zip(s.points, pts): q.co = (*c, 1)
    s.use_cyclic_u = cyclic; s.use_smooth = True
    return link(bpy.data.objects.new('tube', cu), m, parent)

def spring(a, b, r, turns, m=None, wire=.022, parent=None):
    a, b = Vector(a), Vector(b); d = b-a; L = d.length; d.normalize()
    u = d.orthogonal().normalized(); v = d.cross(u)
    N = int(turns*22); pts = []
    for i in range(N+1):
        t = i/N; e = min(t, 1-t)*turns
        k = t if e > 1 else t
        pts.append(a+d*L*k+(u*cos(tau*turns*t)+v*sin(tau*turns*t))*r)
    return tube(pts, wire, m or steel(), parent=parent, res=3)

def rod(a, b, r, m=None, parent=None):
    return tube([a, b], r, m or steel(), parent=parent, res=8)

def ball(r, at, m, parent=None, sc=(1, 1, 1)):
    me = bpy.data.meshes.new('ball'); import bmesh
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=r)
    for f in bm.faces: f.smooth = True
    bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new('ball', me); o.location = at; o.scale = sc
    return link(o, m, parent)

def gear_shape(r, n, depth=.09, spokes=0, bore=.07, rim=.14, hub=.18):
    pts = []
    for i in range(n):
        a = tau*i/n; p = tau/n
        for f, R in ((-.29, r-depth/2), (-.14, r+depth/2), (.14, r+depth/2), (.29, r-depth/2)):
            pts.append((cos(a+f*p)*R, sin(a+f*p)*R))
    g = Polygon(pts).buffer(-.008).buffer(.008)
    if spokes:
        ring = Point(0, 0).buffer(r-depth/2-rim, 32).difference(Point(0, 0).buffer(hub, 32))
        for i in range(spokes):
            a = tau*i/spokes
            ring = ring.difference(A.rotate(box(0, -.05, r, .05), a, (0, 0), True))
        g = g.difference(ring.buffer(-.035).buffer(.035))
    return g.difference(Point(0, 0).buffer(bore, 24))

def gear(at, z, r, n, m, h=.13, rot=0, spokes=0, axle=True, parent=None, **k):
    o = slab(gear_shape(r, n, spokes=spokes, **k), z, h, m, .018, 3, at=at, rot=rot, parent=parent)
    if axle: disc(.085, z-.04, h+.12, steel(), at, bevel=.02)
    return o

def screw(at, z, r=.125, turn=.5, m=None):
    head = Point(0, 0).buffer(r, 32)
    c = box(-r*.68, -r*.15, r*.68, r*.15).union(box(-r*.15, -r*.68, r*.15, r*.68)).buffer(.006)
    disc(r*1.32, z-.05, .05, dull(), at, bevel=.012)
    slab(head.difference(c), z, .07, steel(), .028, 5, at=at, rot=turn)
    disc(r*.8, z-.005, .02, black(), at, bevel=.002)

def soft(g, r):
    return g.buffer(-r, 24).buffer(2*r, 24).buffer(-r, 24)

def lid(tint):
    """The sheet of plastic on top. Everything inside is seen through it, so it all takes the body's colour."""
    k = ('lid', tint)
    if k in _m: return _m[k]
    m = bpy.data.materials.new('lid'); m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links; n.remove(n['Principled BSDF'])
    tr = n.new('ShaderNodeBsdfTransparent'); tr.inputs[0].default_value = lin(mixhex(tint, '#ffffff', .84))
    gl = n.new('ShaderNodeBsdfGlossy'); gl.inputs['Roughness'].default_value = .06
    fr = n.new('ShaderNodeFresnel'); fr.inputs[0].default_value = 1.5
    mx = n.new('ShaderNodeMixShader'); l.new(fr.outputs[0], mx.inputs[0]); l.new(tr.outputs[0], mx.inputs[1]); l.new(gl.outputs[0], mx.inputs[2])
    lp = n.new('ShaderNodeLightPath'); ms = n.new('ShaderNodeMixShader'); t2 = n.new('ShaderNodeBsdfTransparent'); t2.inputs[0].default_value = lin(mixhex(tint, '#ffffff', .86))
    l.new(lp.outputs['Is Shadow Ray'], ms.inputs[0]); l.new(mx.outputs[0], ms.inputs[1]); l.new(t2.outputs[0], ms.inputs[2])
    l.new(ms.outputs[0], n['Material Output'].inputs[0])
    _m[k] = m
    return m

def sheet(g, z, m):
    """A flat shape with no thickness."""
    me = bpy.data.meshes.new('sheet'); import bmesh
    from shapely import constrained_delaunay_triangles as tri
    bm = bmesh.new()
    for t in tri(g).geoms: bm.faces.new([bm.verts.new((x, y, z)) for x, y in list(t.exterior.coords)[:3]])
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5); bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(me); bm.free()
    if me.polygons and me.polygons[0].normal.z < 0: me.flip_normals()
    return link(bpy.data.objects.new('sheet', me), m)

def lamp(at, color, power, r=.25):
    """A bulb. Only used at night. You see what it lights up, never the bulb."""
    d = bpy.data.lights.new('lamp', 'POINT'); d.energy = power; d.color = lin(color)[:3]; d.shadow_soft_size = r
    o = bpy.data.objects.new('lamp', d); o.location = at; bpy.context.scene.collection.objects.link(o)
    o.visible_camera = o.visible_glossy = o.visible_transmission = False
    return o

def glowing(name, color, power):
    m = bpy.data.materials.new(name); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links
    e = n.new('ShaderNodeEmission'); e.inputs[0].default_value = lin(color); e.inputs[1].default_value = power
    l.new(e.outputs[0], n['Material Output'].inputs[0]); return m

def case(g, light, deep, h=.8, w=.25, lit=1., bulb=None):
    """A sealed body: fat rounded wall, an inner ridge, a back and a lid. Returns the plastic, for ribs and posts."""
    p = plastic(light, deep)
    slab(g.difference(g.buffer(-w, 24)), 0, h, p, .123, 12)
    slab(g.buffer(-w*1.24, 24).difference(g.buffer(-w*1.5, 24)), .03, .5, p, .03, 5)
    sheet(g.buffer(-w*.6, 24), .02, pane(light))
    if DARK:  # a strip of light runs round the inside of the wall, and one bulb sits in the middle
        c = g.representative_point() if not g.contains(g.centroid) else g.centroid
        lamp((c.x, c.y, .45), bulb or mixhex(light, '#ffffff', .25), 26*lit, .5)
        ring = g.buffer(-w*.5, 24)
        slab(ring.difference(ring.buffer(-.05)), .05, .05, glowing('strip', bulb or mixhex(light, '#ffffff', .15), 3.4*lit), .02, 2)
    sheet(g.buffer(-w*.75, 24), .62, lid(light))
    return p

def post(at, p, r=.13, h=.3):
    disc(r, .03, h, p, at, r*.5, .03)

def bar(a, b, p, w=.07, h=.16):
    """A moulded rib, part of the body."""
    d = Vector((b[0]-a[0], b[1]-a[1]))
    slab(box(0, -w/2, d.length, w/2).buffer(-.02).buffer(.02), .03, h, p, .025, 4, at=a, rot=math.atan2(d.y, d.x))

def rib(a, b, z=.05, w=.045, h=.13, m=None):
    d = Vector((b[0]-a[0], b[1]-a[1])); L = d.length
    slab(box(0, -w/2, L, w/2), z, h, m or clear(), .015, 2, at=a, rot=math.atan2(d.y, d.x))

def mixhex(a, b, t):
    f = lambda h: [int(h[i:i+2], 16) for i in (1, 3, 5)]
    return '#%02x%02x%02x' % tuple(round(x+(y-x)*t) for x, y in zip(f(a), f(b)))

def text(s, size, z, h, m, at=(0, 0), font='key.ttf', parent=None, bevel=.012):
    cu = bpy.data.curves.new('txt', 'FONT'); cu.body = s
    cu.font = bpy.data.fonts.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), font))
    cu.size = size; cu.align_x = 'CENTER'; cu.align_y = 'CENTER'
    cu.extrude = h/2; cu.bevel_depth = bevel; cu.bevel_resolution = 3
    o = bpy.data.objects.new('txt', cu); o.location = (at[0], at[1], z+h/2)
    return link(o, m, parent)

def loft(rings, m, parent=None, close=True):
    """Join same-length 3D rings into a skin."""
    n = len(rings[0]); v = [p for r in rings for p in r]; f = []
    R = len(rings)
    for j in range(R if close else R-1):
        for i in range(n):
            a, b = j*n+i, j*n+(i+1) % n; c, d = ((j+1) % R)*n+(i+1) % n, ((j+1) % R)*n+i
            f.append((a, b, c, d))
    if not close: f += [tuple(range(n))[::-1], tuple((R-1)*n+i for i in range(n))]
    me = bpy.data.meshes.new('loft'); me.from_pydata(v, [], f); me.update()
    import bmesh
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    return link(bpy.data.objects.new('loft', me), m, parent)

def rrect(hx, hy, r, z, n=10, cx=0, cy=0):
    out = []
    for k, (sx, sy) in enumerate(((1, 1), (-1, 1), (-1, -1), (1, -1))):
        for i in range(n+1):
            a = pi/2*k+pi/2*i/n
            out.append((cx+sx*(hx-r)+cos(a)*r, cy+sy*(hy-r)+sin(a)*r, z))
    return out

# ---- the photo studio ------------------------------------------------------

def area(loc, target, size, power, color=(1, 1, 1), sy=None, cam=False):
    d = bpy.data.lights.new('a', 'AREA'); d.energy = power; d.color = color
    d.shape = 'RECTANGLE'; d.size = size; d.size_y = sy or size
    o = bpy.data.objects.new('a', d); o.location = loc
    o.rotation_euler = (Vector(target)-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.collection.objects.link(o)
    o.visible_camera = cam
    return o

def glare(power):
    """A window high above. Only shiny things see it: it draws the soft stripe across each lid."""
    me = bpy.data.meshes.new('glare'); c, k = cos(-.5), sin(-.5)
    for_ = [(-1.5, -9), (.4, -9), (.4, 9), (-1.5, 9)]
    v = [(x*c-y*k-3.0, x*k+y*c+3.4, 9) for x, y in for_]+[((x*.22+1.7)*c-y*k-3.0, (x*.22+1.7)*k+y*c+3.4, 9) for x, y in for_]
    me.from_pydata(v, [], [(0, 1, 2, 3), (4, 5, 6, 7)])
    m = bpy.data.materials.new('glare'); m.use_nodes = True; n, l = m.node_tree.nodes, m.node_tree.links
    e = n.new('ShaderNodeEmission'); e.inputs[1].default_value = power; l.new(e.outputs[0], n['Material Output'].inputs[0])
    o = link(bpy.data.objects.new('glare', me), m)
    o.visible_camera = o.visible_diffuse = o.visible_shadow = o.visible_transmission = False

def studio(size, spp, view=4.9, tilt=13, center=(0, 0, .2), table=0.):
    s = bpy.context.scene
    s.render.engine = 'CYCLES'; c = s.cycles
    c.device = 'CPU'; c.samples = spp; c.use_adaptive_sampling = True; c.adaptive_threshold = .03
    c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
    c.max_bounces = 14; c.transmission_bounces = 12; c.glossy_bounces = 5; c.diffuse_bounces = 3; c.transparent_max_bounces = 24
    c.caustics_reflective = False; c.caustics_refractive = False; c.sample_clamp_indirect = 4
    s.render.resolution_x = s.render.resolution_y = size; s.render.resolution_percentage = 100
    s.render.use_persistent_data = True
    s.view_settings.view_transform = 'Standard'
    s.render.image_settings.file_format = 'OPEN_EXR'; s.render.image_settings.color_depth = '16'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    n, l = w.node_tree.nodes, w.node_tree.links
    # a big white room with a bright overhead panel, so edges have something to catch
    tc = n.new('ShaderNodeTexCoord'); sep = n.new('ShaderNodeSeparateXYZ'); rp = n.new('ShaderNodeValToRGB')
    l.new(tc.outputs['Generated'], sep.inputs[0]); mp = n.new('ShaderNodeMath'); mp.operation = 'MULTIPLY_ADD'
    mp.inputs[1].default_value = .5; mp.inputs[2].default_value = .5
    l.new(sep.outputs['Z'], mp.inputs[0]); l.new(mp.outputs[0], rp.inputs[0])
    bg = n['Background']; l.new(rp.outputs[0], bg.inputs[0])
    e = rp.color_ramp.elements
    if DARK:
        e[0].position = .5; e[0].color = (.004, .004, .006, 1); e[1].position = 1; e[1].color = (.05, .055, .07, 1)
        x = e.new(.62); x.color = (.16, .17, .2, 1); x = e.new(.72); x.color = (.02, .02, .025, 1)
    else:
        e[0].position = .5; e[0].color = (.35, .35, .38, 1); e[1].position = 1; e[1].color = (1, 1, 1, 1)
        x = e.new(.6); x.color = (.16, .165, .19, 1); x = e.new(.75); x.color = (.8, .8, .82, 1)
    if DARK:
        # a dim light table that only the plastic can see
        me = bpy.data.meshes.new('t'); q = 30
        me.from_pydata([(-q, -q, table-.05), (q, -q, table-.05), (q, q, table-.05), (-q, q, table-.05)], [], [(0, 1, 2, 3)])
        floor = bpy.data.meshes.new('f'); floor.from_pydata([(x, y, table-.02) for x, y in ((-q, -q), (q, -q), (q, q), (-q, q))], [], [(0, 1, 2, 3)])
        fm = bpy.data.materials.new('f'); fm.use_nodes = True; fb = fm.node_tree.nodes['Principled BSDF']; fb.inputs['Base Color'].default_value = (.16, .16, .17, 1); fb.inputs['Roughness'].default_value = .9; fb.inputs['Specular IOR Level'].default_value = 0
        fo = link(bpy.data.objects.new('f', floor), fm)
        m = bpy.data.materials.new('t'); m.use_nodes = True; tn, tl = m.node_tree.nodes, m.node_tree.links
        em = tn.new('ShaderNodeEmission'); em.inputs[0].default_value = (.9, .93, 1, 1)
        lp = tn.new('ShaderNodeLightPath'); mu = tn.new('ShaderNodeMath'); mu.operation = 'MULTIPLY'; mu.inputs[1].default_value = .3
        tl.new(lp.outputs['Is Transmission Ray'], mu.inputs[0]); tl.new(mu.outputs[0], em.inputs[1])
        tl.new(em.outputs[0], tn['Material Output'].inputs[0])
        link(bpy.data.objects.new('t', me), m)
        glare(3)
        key = [area((-5, 5, 7), (0, 0, 0), 3.4, 330), area((6, 1, 4), (0, 0, 0), 1.2, 110, (.8, .88, 1), 5)]
        key.append(area((0, -7, 3), (0, 0, 0), 5, 60, (1, .9, .85), 1))
        # the studio lights must not touch the table, or the page would go grey
        only = bpy.data.collections.new('only'); only.objects.link(fo)
        for o in key:
            o.light_linking.receiver_collection = only
            only.collection_objects[0].light_linking.link_state = 'EXCLUDE'
        w.cycles_visibility.camera = False
        s.render.film_transparent = False
    else:
        me = bpy.data.meshes.new('t'); q = 60
        me.from_pydata([(-q, -q, table), (q, -q, table), (q, q, table), (-q, q, table)], [], [(0, 1, 2, 3)])
        m = bpy.data.materials.new('t'); m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (.86, .86, .87, 1); b.inputs['Roughness'].default_value = 1
        b.inputs['Specular IOR Level'].default_value = 0
        o = link(bpy.data.objects.new('t', me), m); o.name = 'table'
        glare(11)
        area((-3.6, 4.4, 9.5), (0, 0, 0), 3.4, 1000); area((7, 2, 5), (0, 0, 0), 1.2, 90, sy=6)
    cd = bpy.data.cameras.new('c'); cam = bpy.data.objects.new('c', cd); s.collection.objects.link(cam); s.camera = cam
    cd.lens = 90; cd.sensor_width = 36
    dist = view/2/(18/90); a = math.radians(tilt); ct = Vector(center)
    cam.location = ct+Vector((0, -sin(a), cos(a)))*dist
    cam.rotation_euler = (a, 0, 0); cd.clip_end = 500
