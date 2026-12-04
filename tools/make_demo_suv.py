"""Builds public/models/demo-suv.glb, a generic placeholder SUV (no real make or model),
with an "explode" animation that pulls the parts apart.
Needs: pip install numpy trimesh shapely mapbox_earcut. Run from the project root."""
import json, struct
import numpy as np, trimesh
from shapely.geometry import Polygon
from trimesh.visual.material import PBRMaterial
from trimesh.visual import TextureVisuals

def mat(name, rgb, metal, rough):
    return PBRMaterial(name=name, baseColorFactor=[*[max(1, round(255 * (c / 255) ** 2.2)) for c in rgb], 255], metallicFactor=metal, roughnessFactor=rough, doubleSided=True)
PAINT  = mat('paint',  (150, 14, 24), .65, .28)
GLASS  = mat('glass',  (16, 22, 30), .85, .08)
TRIM   = mat('trim',   (22, 22, 25), .2, .6)
RUBBER = mat('rubber', (12, 12, 13), 0, .9)
CHROME = mat('chrome', (205, 208, 214), 1, .2)
LAMP   = mat('lamp',   (235, 244, 255), .1, .15)
LAMP.emissiveFactor = [.8, .85, .9]
TAIL   = mat('tail',   (220, 20, 25), .1, .3)
TAIL.emissiveFactor = [.5, 0, 0]

parts = {}
part = 'body'                                  # part that new meshes belong to
def add(mesh, material):
    parts.setdefault(f'{part}__{material.name}', (material, []))[1].append(mesh)

def loft(profile, layers):
    """Side profile (x, y) swept across the width. layers = [(z, inset), ...]"""
    p = np.array(profile, float); n = len(p); c = p.mean(0)
    rings = [np.c_[c + (p - c) * (1 - np.array([i / np.ptp(p[:, 0]) * 2, i / np.ptp(p[:, 1]) * 2])), np.full(n, z)] for z, i in layers]
    v = np.vstack(rings); f = []
    for r in range(len(rings) - 1):
        for k in range(n):
            a, b, c2, d = r*n+k, r*n+(k+1) % n, (r+1)*n+(k+1) % n, (r+1)*n+k
            f += [[a, b, c2], [a, c2, d]]
    for r in (0, len(rings) - 1):
        ring = rings[r]
        tv, tf = trimesh.creation.triangulate_polygon(Polygon(ring[:, :2]), engine='earcut')
        idx = [int(np.argmin(((ring[:, :2] - q) ** 2).sum(1))) + r*n for q in tv]
        f += [[idx[i] for i in t] for t in tf]
    return trimesh.Trimesh(v, np.array(f), process=False)

def sym(half, b=.07):
    return [(-half, b), (-half + b*.35, b*.35), (-half + b, 0), (half - b, 0), (half - b*.35, b*.35), (half, b)]

def box(size, pos, material, rz=0):
    m = trimesh.creation.box(size)
    if rz: m.apply_transform(trimesh.transformations.rotation_matrix(rz, [0, 0, 1]))
    m.apply_translation(pos); add(m, material)

# x = length (front is +x), y = up, z = width
AX, AY, AR = 1.5, .43, .53
def arch(cx):
    return [(cx + AR*np.cos(t), AY + AR*np.sin(t)) for t in np.linspace(np.pi, 0, 15)]
body = [(-2.38, .55), (-2.28, .38), *arch(-AX), *arch(AX), (2.28, .38), (2.42, .55), (2.43, 1.02),
        (2.32, 1.14), (1.12, 1.27), (-2.30, 1.30), (-2.40, 1.15)]
add(loft(body, sym(.99, .09)), PAINT)
part = 'glass'
# greenhouse: glass, roof and pillars
cab = [(1.15, 1.25), (.55, 1.88), (.30, 1.94), (-1.95, 1.94), (-2.18, 1.86), (-2.30, 1.27)]
add(loft(cab, sym(.89, .05)), GLASS)
part = 'roof'
roof = [(.60, 1.855), (.36, 1.99), (-1.98, 1.99), (-2.22, 1.88), (-1.9, 1.90), (.3, 1.90)]
add(loft(roof, sym(.91, .06)), PAINT)
for s in (-1, 1):
    part = 'glass'
    for a, b, w in [((1.15, 1.26), (.54, 1.89), .085), ((.02, 1.27), (-.02, 1.92), .10), ((-1.08, 1.27), (-1.14, 1.92), .10), ((-2.27, 1.28), (-2.13, 1.87), .20)]:
        a, b = np.array(a), np.array(b); d = b - a
        box((np.linalg.norm(d), w, .035), (*(a+b)/2, s*.9), PAINT, np.arctan2(d[1], d[0]))
    part = 'body'
    box((3.3, .025, .02), (-.57, 1.285, s*.995), CHROME)          # belt line
    part = 'roof'
    box((1.9, .055, .07), (-.8, 2.07, s*.72), CHROME)             # roof rail
    for x in (-1.65, .05): box((.1, .09, .08), (x, 2.02, s*.72), TRIM)
    part = f'step{s}'
    box((1.95, .09, .27), (0, .36, s*1.0), TRIM)                  # running board
    box((1.9, .02, .04), (0, .41, s*1.13), CHROME)
    part = f'mirror{s}'
    box((.13, .09, .24), (1.02, 1.34, s*1.09), PAINT)             # mirror
    box((.02, .07, .19), (.95, 1.34, s*1.10), GLASS)
    box((.07, .05, .16), (1.05, 1.28, s*.97), TRIM)
    part = f'doors{s}'
    for x, w in ((.46, 1.0), (-.6, 1.04)): box((w, .70, .022), (x, .86, s*.998), PAINT)
    for x in (-.78, .3): box((.2, .045, .04), (x, 1.13, s*1.02), CHROME)  # handles
    for x in (-.06, -1.12): box((.012, .72, .008), (x, .83, s*1.012), TRIM)  # door gaps
    part = 'body'
    for cx in (-AX, AX):                                          # arch flares
        for t in np.linspace(.06, np.pi-.06, 22):
            box((.1, .17, .13), (cx + (AR+.025)*np.cos(t), AY + (AR+.025)*np.sin(t), s*.965), TRIM, t)
    part = 'lamps'
    box((.1, .13, .42), (2.41, .95, s*.69), TRIM)                 # headlamp housing
    box((.06, .045, .38), (2.455, .995, s*.69), LAMP)
    box((.06, .05, .1), (2.455, .935, s*.60), LAMP)
    box((.07, .07, .16), (2.40, .54, s*.78), LAMP)                # fog lamp
    part = 'rear'
    box((.07, .34, .22), (-2.385, 1.03, s*.82), TAIL)
# front
part = 'grille'
box((.1, .5, .94), (2.40, .83, 0), TRIM)
for y in (.64, .74, .84, .94, 1.04): box((.04, .028, .9), (2.462, y, 0), CHROME)
for y, h in ((1.095, .035), (.575, .035)): box((.05, h, 1.0), (2.46, y, 0), CHROME)
box((.18, .2, 1.72), (2.34, .45, 0), TRIM); box((.08, .05, .9), (2.43, .37, 0), CHROME)
# rear
part = 'rear'
box((.18, .22, 1.78), (-2.31, .48, 0), TRIM); box((.04, .035, 1.2), (-2.41, 1.17, 0), CHROME)
box((.3, .05, 1.2), (-2.12, 1.97, 0), TRIM)
part = 'floor'
box((4.4, .2, 1.35), (0, .5, 0), TRIM)                            # underbody

def revolve(points, pos, material, seg=48):
    """points = [(radius, z)] revolved around the wheel axle"""
    v = [(r*np.cos(t), r*np.sin(t), z) for t in np.linspace(0, 2*np.pi, seg, endpoint=False) for r, z in points]
    m, f = len(points), []
    for s in range(seg):
        for k in range(m - 1):
            a, b, c, d = s*m+k, s*m+k+1, ((s+1) % seg)*m+k+1, ((s+1) % seg)*m+k
            f += [[a, b, c], [a, c, d]]
    mesh = trimesh.Trimesh(np.array(v)+pos, np.array(f), process=False); add(mesh, material)

for cx in (-AX, AX):
    for s in (-1, 1):
        part = f"wheel{'f' if cx > 0 else 'r'}{s}"
        c = np.array([cx, AY, s*.87])
        revolve([(.29, -.15), (.39, -.16), (.425, -.12), (.43, 0), (.425, .12), (.39, .16), (.29, .15)], c, RUBBER)
        revolve([(.01, s*.04), (.29, s*.05), (.29, s*.14)], c, TRIM)
        revolve([(.262, s*.15), (.275, s*.175), (.295, s*.165), (.30, s*.13)], c, CHROME)
        for k in range(6):
            for off in (-.13, .13):
                a = k*np.pi/3 + off
                box((.23, .032, .035), (cx + .155*np.cos(a - off*.45), AY + .155*np.sin(a - off*.45), s*1.015), CHROME, a)
        revolve([(.001, s*.19), (.055, s*.185), (.085, s*.15), (.085, s*.08)], c, CHROME, 24)
        revolve([(.001, s*.195), (.03, s*.19)], c, TRIM, 20)

# inside parts, hidden until the car is exploded
part = 'engine'
box((.75, .38, .85), (1.65, .88, 0), TRIM); box((.55, .12, .6), (1.65, 1.12, 0), CHROME)
for x in (1.45, 1.65, 1.85):
    for z in (-.2, .2): box((.12, .08, .16), (x, 1.18, z), TRIM)
part = 'seats'
SEAT = mat('seat', (120, 88, 64), 0, .7)
for x in (.25, -.85):
    for z in (-.42, .42):
        box((.5, .13, .52), (x, 1.0, z), SEAT); box((.15, .58, .52), (x - .27, 1.33, z), SEAT, .15)
        box((.1, .15, .26), (x - .34, 1.68, z), SEAT, .15)

scene = trimesh.Scene()
for name, (material, meshes) in parts.items():
    m = trimesh.util.concatenate(meshes)
    m.unmerge_vertices()                       # crisp edges
    m.visual = TextureVisuals(material=material)
    scene.add_geometry(m, node_name=name, geom_name=name)

# how far each part travels: (x forward, y up, z sideways)
MOVE = {'body': (0, 0, 0), 'floor': (0, -.55, 0), 'glass': (0, 1.0, 0), 'roof': (0, 1.65, 0), 'seats': (0, .55, 0),
        'engine': (1.15, .95, 0), 'grille': (1.35, 0, 0), 'lamps': (.8, .15, 0), 'rear': (-1.05, 0, 0)}
for s in (-1, 1):
    MOVE[f'doors{s}'] = (0, 0, s*1.05); MOVE[f'step{s}'] = (0, -.35, s*.7); MOVE[f'mirror{s}'] = (.35, .45, s*.95)
    MOVE[f'wheelf{s}'] = (.35, -.15, s*1.05); MOVE[f'wheelr{s}'] = (-.35, -.15, s*1.05)

def add_explode(glb):
    """Appends an 'explode' animation: 0s assembled, 1s apart, held until 2s."""
    jlen = struct.unpack('<I', glb[12:16])[0]
    doc = json.loads(glb[20:20+jlen]); blob = bytearray(glb[28+jlen:])
    def accessor(values, kind):
        data = np.array(values, '<f4')
        doc['bufferViews'].append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': data.nbytes})
        blob.extend(data.tobytes())
        acc = {'bufferView': len(doc['bufferViews'])-1, 'componentType': 5126, 'count': len(data), 'type': kind}
        if kind == 'SCALAR': acc.update(min=[float(data.min())], max=[float(data.max())])
        doc['accessors'].append(acc); return len(doc['accessors'])-1
    times = accessor([0, 1, 2], 'SCALAR'); samplers, channels = [], []
    for i, node in enumerate(doc['nodes']):
        key = node.get('name', '').split('__')[0]
        if key not in MOVE: continue
        end = MOVE[key]
        samplers.append({'input': times, 'output': accessor([(0, 0, 0), end, end], 'VEC3'), 'interpolation': 'LINEAR'})
        channels.append({'sampler': len(samplers)-1, 'target': {'node': i, 'path': 'translation'}})
    doc['animations'] = [{'name': 'explode', 'samplers': samplers, 'channels': channels}]
    doc['buffers'][0]['byteLength'] = len(blob)
    j = json.dumps(doc, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); blob += b'\0' * (-len(blob) % 4)
    return (struct.pack('<4sII', b'glTF', 2, 28 + len(j) + len(blob)) + struct.pack('<I4s', len(j), b'JSON') + j
            + struct.pack('<I4s', len(blob), b'BIN\0') + bytes(blob)), len(channels)

glb, n = add_explode(scene.export(file_type='glb', include_normals=True))
open('public/models/demo-suv.glb', 'wb').write(glb)
print('animated nodes:', n, 'of', len(parts))
