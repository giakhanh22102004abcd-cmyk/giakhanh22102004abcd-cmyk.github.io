# ar.py <thư mục ảnh của ar-anh.mjs> <thư mục ra>   Dựng robot GK thành hai tệp 3D cho điện thoại đặt vào phòng: robot.glb (Android) và robot.usdz (iPhone).
# Cùng những khối và bộ vest như trong bio/robot.js, nhưng ở đây nó ôm tấm biển có tên và số của Khánh. Đơn vị mét, y hướng lên, z hướng về người xem.
import sys, os, json, struct, math, shutil, tempfile
import numpy as np
from PIL import Image
ANH, RA = sys.argv[1:3]; TO = .80      # thu nhỏ lại cho vừa mặt bàn: cao khoảng 30 cm

def chuan(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def xuoi(P, N, I):                     # mọi tam giác quay mặt ra ngoài
    I = np.asarray(I, np.int64).reshape(-1, 3); g = np.cross(P[I[:, 1]] - P[I[:, 0]], P[I[:, 2]] - P[I[:, 0]]); dien = np.linalg.norm(g, axis=1); I = I[dien > 1e-12]; g = g[dien > 1e-12]
    nguoc = (g * N[I].sum(1)).sum(1) < 0; I[nguoc] = I[nguoc][:, ::-1]; return I
def khoi(giua, co, n, min_, truc=-1):  # |x/a|^n + |y/b|^n + |z/c|^n = 1, hoặc tròn xoay quanh một trục
    giua, co = np.array(giua, float), np.array(co, float); P, N, I = [], [], []; m = min_ + 1; t = np.tan(np.pi / 4 * (np.arange(m) / min_ * 2 - 1))
    for k in range(3):
        for s in (1, -1):
            u, v = (k + 1) % 3, (k + 2) % 3; d = np.zeros((m, m, 3)); d[..., k] = s; d[..., u] = t[None, :]; d[..., v] = t[:, None]; d = d.reshape(-1, 3); a = np.abs(d)
            if truc < 0: r = (a ** n).sum(1) ** (-1 / n); g = np.sign(d) * (a * r[:, None]) ** (n - 1) / co
            else:
                e, f = (truc + 1) % 3, (truc + 2) % 3; vong = np.maximum(np.hypot(d[:, e], d[:, f]), 1e-9); r = (a[:, truc] ** n + vong ** n) ** (-1 / n); g = np.zeros_like(d); g[:, truc] = np.sign(d[:, truc]) * (a[:, truc] * r) ** (n - 1) / co[truc]
                for i in (e, f): g[:, i] = d[:, i] / vong * (vong * r) ** (n - 1) / co[i]
            goc = sum(len(x) for x in P); P.append(giua + d * r[:, None] * co); N.append(chuan(g)); j, i = np.mgrid[0:min_, 0:min_]; p = goc + j.ravel() * m + i.ravel(); I.append(np.stack([p, p + 1, p + m + 1, p, p + m + 1, p + m], 1).reshape(-1, 3))
    P, N = np.concatenate(P), np.concatenate(N); return P, N, xuoi(P, N, np.concatenate(I))
def ong(C, r, quanh=14, doc=16):       # cánh tay: một ống mềm theo đường cong Bézier
    C = np.array(C, float); t = np.linspace(0, 1, doc + 1)[:, None]; q = (1 - t) ** 3 * C[0] + 3 * (1 - t) ** 2 * t * C[1] + 3 * (1 - t) * t ** 2 * C[2] + t ** 3 * C[3]; T = chuan(np.gradient(q, axis=0)); a = np.array([0., 0., 1.]); P, N = [], []
    for k in range(doc + 1): a = chuan(a - T[k] * (a @ T[k])); b = np.cross(T[k], a); g = np.linspace(0, 2 * np.pi, quanh + 1)[:, None]; n = np.cos(g) * a + np.sin(g) * b; P.append(q[k] + n * r); N.append(n)
    I = [[k * (quanh + 1) + i, k * (quanh + 1) + i + 1, (k + 1) * (quanh + 1) + i + 1, k * (quanh + 1) + i, (k + 1) * (quanh + 1) + i + 1, (k + 1) * (quanh + 1) + i] for k in range(doc) for i in range(quanh)]; P, N = np.concatenate(P), np.concatenate(N); return P, N, xuoi(P, N, I)
def vai_(hang, doc, quanh, vuong=2.):   # vải: những vòng chồng lên nhau [cao, rộng, dày], trơn từ vòng này sang vòng kia; vuong: vuông tới đâu
    H = np.array(hang, float)
    def tai(u, v):
        k = u * (len(H) - 1); i = np.minimum(len(H) - 2, np.floor(k).astype(int)); t = (k - i)[..., None]; a, b, c, d = (H[np.clip(i + j, 0, len(H) - 1)] for j in (-1, 0, 1, 2)); q = .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
        p, s = np.cos(v * 2 * np.pi), np.sin(v * 2 * np.pi); r = (np.abs(p) ** vuong + np.abs(s) ** vuong) ** (-1 / vuong); return np.stack([q[..., 1] * p * r, q[..., 0], q[..., 2] * s * r], -1)
    v, u = np.meshgrid(np.linspace(0, 1, quanh + 1), np.linspace(0, 1, doc + 1)); e = .002; P = tai(u, v).reshape(-1, 3); N = np.cross(tai(np.minimum(1, u + e), v) - tai(np.maximum(0, u - e), v), tai(u, v + e) - tai(u, v - e)).reshape(-1, 3); w = quanh + 1
    I = [[j * w + i, j * w + i + 1, (j + 1) * w + i + 1, j * w + i, (j + 1) * w + i + 1, (j + 1) * w + i] for j in range(doc) for i in range(quanh)]; N = chuan(N); return P, N, xuoi(P, N, I)
def bien(giua, w, h, day, r, vat=.0016):      # tấm biển góc tròn, cạnh vát: mặt trước riêng, vì nó có hình
    g = np.concatenate([np.linspace(a, a + np.pi / 2, 9) for a in (0, np.pi / 2, np.pi, 3 * np.pi / 2)]); tam = np.repeat([[1, 1], [-1, 1], [-1, -1], [1, -1]], 9, 0) * [w / 2 - r, h / 2 - r]; huong = np.stack([np.cos(g), np.sin(g)], 1); n = len(g); giua = np.array(giua, float)
    vong = lambda ngoai, z: np.concatenate([tam + huong * (r - ngoai), np.full((n, 1), z)], 1) + giua
    def nap(P2, nz): P = np.concatenate([[P2.mean(0)], P2]); N = np.tile([0., 0., nz], (n + 1, 1)); return P, N, xuoi(P, N, [[0, 1 + i, 1 + (i + 1) % n] for i in range(n)])
    truoc = nap(vong(vat, day / 2), 1.); P, N, I = [], [], []
    for (o1, z1), (o2, z2), nn in (((vat, day / 2), (0, day / 2 - vat), .7), ((0, day / 2 - vat), (0, vat - day / 2), 0.), ((0, vat - day / 2), (vat, -day / 2), -.7)):
        goc = sum(len(x) for x in P); P += [vong(o1, z1), vong(o2, z2)]; m = chuan(np.concatenate([huong, np.full((n, 1), nn)], 1)); N += [m, m]; I += [[goc + i, goc + n + i, goc + n + (i + 1) % n, goc + i, goc + n + (i + 1) % n, goc + (i + 1) % n] for i in range(n)]
    P, N = np.concatenate(P), np.concatenate(N); I = xuoi(P, N, I); Ps, Ns, Is = nap(vong(vat, -day / 2), -1.); return truoc, (np.concatenate([P, Ps]), np.concatenate([N, Ns]), np.concatenate([I, Is + len(P)]))

CO = np.array([0, .186, 0]); BANG = (0, .084, .083); RONG, CAO, DAY = .236, .112, .008
VO, TOI, XANH, MAT, CHU, VAI, AO, MI = 'Vo', 'Toi', 'Xanh', 'Mat', 'Bien', 'Vai', 'Ao', 'SoMi'; than, dau = [], []; them = lambda noi, chat, hinh: noi.append((chat, hinh))
def chia(noi, hinh, truoc, chat, con_lai):      # mặt trước mang hình riêng, phần còn lại một màu
    P, N, I = hinh; t = truoc(P[I], N[I])
    for c, chon in ((chat, t), (con_lai, ~t)): dung, lai = np.unique(I[chon], return_inverse=True); them(noi, c, (P[dung], N[dung], lai.reshape(-1, 3)))
for s in (-1, 1):
    them(than, VO, khoi([.041 * s, .0165, .012], [.031, .0165, .043], 3.2, 9)); them(than, VAI, ong([[.0385 * s, .100, 0]] * 1 + [[.0385 * s, .075, 0], [.0385 * s, .045, 0], [.0385 * s, .020, 0]], .0226, 18, 4)); them(than, VAI, khoi([.0625 * s, .149, 0], [.0200, .0190, .0230], 2.3, 9))      # giày trắng, ống quần, vai áo
    vai, tay = np.array([.0665 * s, .149, 0]), np.array([(RONG / 2 + .003) * s, .093, BANG[2] - .002]); C = [vai, vai + [.050 * s, -.004, .004], tay + [.026 * s, .004, -.048], tay]
    def khuc(C, t):                    # phần đầu của đường cong, tới t
        C = np.array(C, float); L = [C[0]]
        while len(C) > 1: C = C[:-1] + (C[1:] - C[:-1]) * t; L.append(C[0])
        return L
    them(than, VAI, ong(khuc(C, .80), .0158, 18)); them(than, MI, ong(khuc(C, .90), .0136, 16, 18)); them(than, VO, khoi(tay, [.0165, .0190, .0165], 2.5, 9))      # tay áo, cổ tay sơ mi, bàn tay
    for i in range(4): them(than, VO, khoi([(RONG / 2 - .0085 - (.0022 if i in (1, 2) else 0)) * s, .1055 - i * .0083, BANG[2] + DAY / 2 + .0036], [.0150, .0046, .0052], 3, 5, 0))      # bốn ngón tay ôm mép biển
    them(dau, XANH, khoi([.1035 * s, .258, -.004], [.0135, .037, .037], 4.5, 9, 0)); them(dau, VO, khoi([.1165 * s, .258, -.004], [.006, .023, .023], 4, 7, 0))
chia(than, vai_([[.0580, .0620, .0480], [.0590, .0745, .0590], [.0700, .0765, .0610], [.0900, .0740, .0590], [.1120, .0735, .0580], [.1340, .0750, .0578], [.1520, .0745, .0535], [.1640, .0640, .0450], [.1725, .0430, .0350], [.1755, .0300, .0290]], 26, 52, 2.5), lambda p, n: (p[..., 2].min(1) > .008) & (p[..., 1].min(1) > .0595), AO, VAI); them(than, VAI, khoi([0, .0720, 0], [.0605, .0260, .0470], 3, 8))      # áo khoác, mở trước ngực
them(than, MI, vai_([[.1600, .0345, .0335], [.1690, .0342, .0332], [.1790, .0318, .0308], [.1815, .0290, .0280], [.1780, .0270, .0262]], 8, 28)); them(than, XANH, khoi([0, .1665, .0338], [.0076, .0070, .0052], 3, 7)); them(than, TOI, khoi([0, .180, 0], [.025, .016, .025], 4, 7, 1)); mat_bien, vien_bien = bien(BANG, RONG, CAO, DAY, .014); them(than, XANH, vien_bien); them(than, CHU, mat_bien)      # cổ áo, nút cà vạt, tấm biển
chia(dau, khoi([0, .258, 0], [.100, .072, .068], 3.4, 22), lambda p, n: (n[..., 2].min(1) > .02) & (p[..., 2].min(1) > .01), MAT, VO)
them(dau, TOI, khoi([0, .340, -.004], [.0034, .020, .0034], 6, 4, 1)); them(dau, XANH, khoi([0, .366, -.004], [.0110] * 3, 2, 8))
def gop(noi, goc):
    ra = {}
    for chat, (p, n, i) in noi: a = ra.setdefault(chat, [[], [], [], 0]); a[0].append(p - goc); a[1].append(n); a[2].append(i + a[3]); a[3] += len(p)
    return {c: (np.concatenate(a[0]) * TO, np.concatenate(a[1]), np.concatenate(a[2])) for c, a in ra.items()}
PHAN = {'Than': (gop(than, np.zeros(3)), np.zeros(3)), 'Dau': (gop(dau, CO), CO * TO)}
def uv(chat, p, goc):                  # hình dán lên mặt và lên biển, nhìn thẳng từ phía trước; v tính từ trên xuống
    q = (p + goc) / TO
    return np.stack([(q[:, 0] + .1) / .2, (.330 - q[:, 1]) / .144], 1) if chat == MAT else np.stack([(q[:, 0] - BANG[0]) / RONG + .5, .5 - (q[:, 1] - BANG[1]) / CAO], 1) if chat == CHU else np.stack([(q[:, 0] + .08) / .16, (.176 - q[:, 1]) / .120], 1) if chat == AO else None
MAU = {VO: ((.80, .795, .785), .34), TOI: ((.026, .027, .030), .48), XANH: ((.0086, .0612, .578), .30), MAT: ((1, 1, 1), .22), CHU: ((1, 1, 1), .36), VAI: ((.0144, .0144, .0168), .78), AO: ((1, 1, 1), .74), MI: ((.74, .755, .79), .70)}
HINH = {MAT: 'face.png', CHU: 'sign.png', AO: 'coat.png'}
# Nó nghiêng đầu nhìn quanh, lặp lại sau sáu giây
GIAY, KHUNG = 6.0, 24; moc = np.array([0, .7, 2.0, 2.8, 4.1, 5.0, 6.0]); ngang = np.array([0, .24, .24, -.24, -.24, 0, 0]); nga = np.array([0, .07, .07, -.07, -.07, 0, 0]); gat = np.array([0, .03, -.03, .03, -.03, .05, 0])
def muot(t, y): k = np.clip(np.searchsorted(moc, t, 'right') - 1, 0, len(moc) - 2); x = (t - moc[k]) / (moc[k + 1] - moc[k]); x = x * x * (3 - 2 * x); return y[k] + (y[k + 1] - y[k]) * x
def quay(t): a, b, c = [muot(t, y) / 2 for y in (ngang, gat, nga)]; qy, qx, qz = np.array([0, math.sin(a), 0, math.cos(a)]), np.array([math.sin(b), 0, 0, math.cos(b)]), np.array([0, 0, math.sin(c), math.cos(c)]); return nhan(nhan(qy, qx), qz)
def nhan(p, q): x1, y1, z1, w1 = p; x2, y2, z2, w2 = q; return np.array([w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2, w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2])

# ---- GLB
def glb(tep):
    kho, xem, doc = bytearray(), [], []
    def bo(data, dich=None):
        while len(kho) % 4: kho.append(0)
        xem.append({'buffer': 0, 'byteOffset': len(kho), 'byteLength': len(data), **({'target': dich} if dich else {})}); kho.extend(data); return len(xem) - 1
    def so(a, kieu, dich=None, bien_=False): a = np.asarray(a); loai = {np.dtype('float32'): 5126, np.dtype('uint16'): 5123}[a.dtype]; doc.append({'bufferView': bo(a.tobytes(), dich), 'componentType': loai, 'count': len(a), 'type': kieu, **({'min': np.atleast_1d(a.min(0)).tolist(), 'max': np.atleast_1d(a.max(0)).tolist()} if bien_ else {})}); return len(doc) - 1
    ten = list(MAU); anh = [(x, 'image/png') for x in ('face.png', 'eyes.png', 'sign.png', 'coat.png')]; images = [{'bufferView': bo(open(os.path.join(ANH, a), 'rb').read()), 'mimeType': m, 'name': a[:-4]} for a, m in anh]; mats = []
    for c in ten:
        (r, g, b), nham = MAU[c]; m = {'name': c, 'pbrMetallicRoughness': {'baseColorFactor': [r, g, b, 1], 'metallicFactor': 0, 'roughnessFactor': nham}}
        if c == MAT: m['pbrMetallicRoughness']['baseColorTexture'] = {'index': 0}; m['emissiveTexture'] = {'index': 1}; m['emissiveFactor'] = [1, 1, 1]
        if c == CHU: m['pbrMetallicRoughness']['baseColorTexture'] = {'index': 2}
        if c == AO: m['pbrMetallicRoughness']['baseColorTexture'] = {'index': 3}
        mats.append(m)
    luoi, nut = [], []
    for ten_phan, (cac, goc) in PHAN.items():
        manh = []
        for c, (p, n, i) in cac.items():
            t = {'POSITION': so(p.astype('float32'), 'VEC3', 34962, True), 'NORMAL': so(chuan(n).astype('float32'), 'VEC3', 34962)}; k = uv(c, p, goc)
            if k is not None: t['TEXCOORD_0'] = so(k.astype('float32'), 'VEC2', 34962)
            manh.append({'attributes': t, 'indices': so(i.ravel().astype('uint16'), 'SCALAR', 34963), 'material': ten.index(c)})
        luoi.append({'name': ten_phan, 'primitives': manh}); nut.append({'name': ten_phan, 'mesh': len(luoi) - 1, **({'translation': goc.tolist()} if goc.any() else {})})
    gio = np.arange(0, GIAY + 1e-6, 1 / 12).astype('float32'); q = np.array([quay(float(t)) for t in gio]).astype('float32'); a, b = so(gio, 'SCALAR', None, True), so(q, 'VEC4')
    nut.append({'name': 'RobotGK', 'children': [0, 1]}); j = {'asset': {'version': '2.0', 'generator': 'Robot GK, Đặng Gia Khánh'}, 'scene': 0, 'scenes': [{'nodes': [2]}], 'nodes': nut, 'meshes': luoi, 'materials': mats, 'textures': [{'source': i, 'sampler': 0} for i in range(4)], 'samplers': [{'magFilter': 9729, 'minFilter': 9987, 'wrapS': 33071, 'wrapT': 33071}], 'images': images, 'accessors': doc, 'bufferViews': xem,
        'animations': [{'name': 'NhinQuanh', 'channels': [{'sampler': 0, 'target': {'node': 1, 'path': 'rotation'}}], 'samplers': [{'input': a, 'output': b, 'interpolation': 'LINEAR'}]}]}
    while len(kho) % 4: kho.append(0)
    j['buffers'] = [{'byteLength': len(kho)}]; t = json.dumps(j, ensure_ascii=False, separators=(',', ':')).encode(); t += b' ' * (-len(t) % 4); open(tep, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(t) + len(kho)) + struct.pack('<II', len(t), 0x4E4F534A) + t + struct.pack('<II', len(kho), 0x004E4942) + bytes(kho))

# ---- USDZ
def usdz(tep):
    from pxr import Usd, UsdGeom, UsdShade, Sdf, Gf, Vt, Kind
    tam = tempfile.mkdtemp(); [shutil.copy(os.path.join(ANH, a), tam) for a in ('face.png', 'eyes.png', 'sign.png', 'coat.png')]; s = Usd.Stage.CreateNew(os.path.join(tam, 'robot.usdc')); UsdGeom.SetStageUpAxis(s, UsdGeom.Tokens.y); UsdGeom.SetStageMetersPerUnit(s, 1.0)
    goc_ = UsdGeom.Xform.Define(s, '/RobotGK'); s.SetDefaultPrim(goc_.GetPrim()); Usd.ModelAPI(goc_).SetKind(Kind.Tokens.component); chat = {}
    for c, (mau, nham) in MAU.items():
        m = UsdShade.Material.Define(s, f'/RobotGK/ChatLieu/{c}'); d = UsdShade.Shader.Define(s, f'/RobotGK/ChatLieu/{c}/BeMat'); d.CreateIdAttr('UsdPreviewSurface'); d.CreateInput('roughness', Sdf.ValueTypeNames.Float).Set(nham); d.CreateInput('metallic', Sdf.ValueTypeNames.Float).Set(0.); mv = d.CreateInput('diffuseColor', Sdf.ValueTypeNames.Color3f)
        if c in HINH:
            doc = UsdShade.Shader.Define(s, f'/RobotGK/ChatLieu/{c}/Uv'); doc.CreateIdAttr('UsdPrimvarReader_float2'); doc.CreateInput('varname', Sdf.ValueTypeNames.String).Set('st'); st = doc.CreateOutput('result', Sdf.ValueTypeNames.Float2)
            def hinh(ten, tep_): h = UsdShade.Shader.Define(s, f'/RobotGK/ChatLieu/{c}/{ten}'); h.CreateIdAttr('UsdUVTexture'); h.CreateInput('file', Sdf.ValueTypeNames.Asset).Set(Sdf.AssetPath(tep_)); h.CreateInput('st', Sdf.ValueTypeNames.Float2).ConnectToSource(st); [h.CreateInput(w, Sdf.ValueTypeNames.Token).Set('clamp') for w in ('wrapS', 'wrapT')]; h.CreateInput('sourceColorSpace', Sdf.ValueTypeNames.Token).Set('sRGB'); return h.CreateOutput('rgb', Sdf.ValueTypeNames.Float3)
            mv.ConnectToSource(hinh('Mau', HINH[c]))
            if c == MAT: d.CreateInput('emissiveColor', Sdf.ValueTypeNames.Color3f).ConnectToSource(hinh('Sang', 'eyes.png'))
        else: mv.Set(Gf.Vec3f(*mau))
        m.CreateSurfaceOutput().ConnectToSource(d.CreateOutput('surface', Sdf.ValueTypeNames.Token)); chat[c] = m
    for ten_phan, (cac, goc) in PHAN.items():
        x = UsdGeom.Xform.Define(s, f'/RobotGK/{ten_phan}')
        if ten_phan == 'Dau':
            x.AddTranslateOp().Set(Gf.Vec3d(*goc.tolist())); o = x.AddOrientOp(); s.SetStartTimeCode(0); s.SetEndTimeCode(GIAY * KHUNG); s.SetTimeCodesPerSecond(KHUNG); s.SetFramesPerSecond(KHUNG)
            for k in range(0, int(GIAY * KHUNG) + 1, 2): qx, qy, qz, qw = quay(k / KHUNG); o.Set(Gf.Quatf(float(qw), float(qx), float(qy), float(qz)), k)
        for c, (p, n, i) in cac.items():
            l = UsdGeom.Mesh.Define(s, f'/RobotGK/{ten_phan}/{c}'); l.CreatePointsAttr(Vt.Vec3fArray.FromNumpy(p.astype('float32'))); l.CreateFaceVertexCountsAttr(Vt.IntArray([3] * len(i))); l.CreateFaceVertexIndicesAttr(Vt.IntArray.FromNumpy(i.ravel().astype('int32'))); l.CreateNormalsAttr(Vt.Vec3fArray.FromNumpy(chuan(n).astype('float32'))); l.SetNormalsInterpolation(UsdGeom.Tokens.vertex); l.CreateSubdivisionSchemeAttr(UsdGeom.Tokens.none); l.CreateExtentAttr(UsdGeom.PointBased.ComputeExtent(l.GetPointsAttr().Get())); k = uv(c, p, goc)
            if k is not None: UsdGeom.PrimvarsAPI(l).CreatePrimvar('st', Sdf.ValueTypeNames.TexCoord2fArray, UsdGeom.Tokens.vertex).Set(Vt.Vec2fArray.FromNumpy(np.stack([k[:, 0], 1 - k[:, 1]], 1).astype('float32')))
            UsdShade.MaterialBindingAPI.Apply(l.GetPrim()).Bind(chat[c])
    s.GetRootLayer().Save()
    if os.path.exists(tep): os.remove(tep)
    w = Sdf.ZipFileWriter.CreateNew(tep); [w.AddFile(os.path.join(tam, a), a) for a in ('robot.usdc', 'face.png', 'eyes.png', 'sign.png', 'coat.png')]; w.Save()      # tệp cảnh đứng đầu, không nén, căn 64 byte
    try:
        from pxr import UsdValidation as V
        loi = V.ValidationContext(V.ValidationRegistry().GetOrLoadAllValidators()).Validate(Usd.Stage.Open(tep)); print('iPhone, lỗi:', [str(x.GetErrorAsString()) for x in loi])
        if loi: sys.exit(1)
    except ImportError: print('không có bộ kiểm USD')

glb(os.path.join(RA, 'robot.glb')); usdz(os.path.join(RA, 'robot.usdz'))
print('đỉnh', sum(len(p) for cac, _ in PHAN.values() for p, _, _ in cac.values()), 'tam giác', sum(len(i) for cac, _ in PHAN.values() for _, _, i in cac.values()), {f: os.path.getsize(os.path.join(RA, f)) for f in ('robot.glb', 'robot.usdz')})
