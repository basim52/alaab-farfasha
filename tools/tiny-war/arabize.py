#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""يعرّب صور النصوص في لعبة «القائد الصغير» (Cocos Creator مبنية).
يقرأ الصور الأصلية من أول التزام نسخ اللعبة (BASE)، فتشغيله أكثر من مرة يعطي نفس النتيجة.
الاستخدام: python3 tools/tiny-war/arabize.py"""
import os, sys, json, subprocess, io, hashlib, glob, tempfile
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import spec
REPO = os.path.dirname(os.path.dirname(HERE)); GAME = os.path.join(REPO, 'games/tiny-war-commander')
BASE = subprocess.check_output(['git', '-C', REPO, 'log', '--diff-filter=A', '--format=%H', '--', 'games/tiny-war-commander/index.js']).decode().split()[-1]

def orig(p):
    b = subprocess.check_output(['git', '-C', REPO, 'show', f'{BASE}:games/tiny-war-commander/{p}'])
    return Image.open(io.BytesIO(b)).convert('RGBA'), hashlib.md5(b).hexdigest()

def bbox(im):
    a = np.array(im)[:, :, 3] > 30; ys, xs = np.where(a)
    if not len(xs): return [0, 0, im.width, im.height]
    return [int(xs.min()), int(ys.min()), int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)]

def inpaint(im, box):
    """يملأ المستطيل بتدرّج خطّي بين عمودَي الحافة اليسرى واليمنى لكل صف."""
    a = np.array(im).astype(float); x, y, w, h = box
    L = a[y:y + h, max(x - 1, 0)]; Rr = a[y:y + h, min(x + w, im.width - 1)]
    t = np.linspace(0, 1, w)[None, :, None]
    a[y:y + h, x:x + w] = L[:, None, :] * (1 - t) + Rr[:, None, :] * t
    return Image.fromarray(a.clip(0, 255).astype('uint8'))

jobs, plan = [], []
def job(id, w, h, lines, st, **kw):
    jobs.append(dict(id=id, w=int(w), h=int(h), lines=lines, style=spec.STYLES[st], **kw)); return id

for k, J in enumerate(spec.JOBS):
    im, md5 = orig(J['p']); mode = J.get('mode', 'auto')
    if mode == 'auto':
        bx = bbox(im); x, y, w, h = bx
        # نوسّع عرض الكتابة قليلًا لأن العربي أعرض من الصيني
        if J['st'] not in ('rank',):
            grow = int(w * 0.04); x = max(0, x - grow); w = min(im.width - x, w + 2 * grow)
        base = Image.new('RGBA', im.size, (0, 0, 0, 0)); box = [x, y, w, h]
        if J['st'] == 'rank':  # الرتب: النص في الوسط بعرض الصورة
            box = [12, y, im.width - 24, h]
        plan.append((J['p'], md5, base, [(job(f'j{k}', box[2], box[3], J['t'], J['st'], hl=J.get('hl')), box[0], box[1], 0)]))
    elif mode == 'box':
        box = J['box']
        base = inpaint(im, box) if J.get('base') == 'inpaint' else im.copy()
        if J.get('base') != 'inpaint':
            a = np.array(base); x, y, w, h = box; a[y:y + h, x:x + w] = 0; base = Image.fromarray(a)
        plan.append((J['p'], md5, base, [(job(f'j{k}', box[2], box[3], J['t'], J['st'], hl=J.get('hl'), pad=0.02), box[0], box[1], 0)]))
    elif mode == 'gap':
        g0, g1 = J['gap']; H = im.height; h1 = H // 2 - 1
        base = Image.new('RGBA', im.size, (0, 0, 0, 0))
        r, l = J['line1']
        items = [(job(f'j{k}r', im.width - g1 - 2, h1, [r], J['st'], align='right', pad=0), g1 + 2, 0, 0),
                 (job(f'j{k}l', g0 - 2, h1, [l], J['st'], align='right', pad=0), 0, 0, 0),
                 (job(f'j{k}b', im.width, H - h1 - 2, [J['t'][1]], J['st'], hl=J.get('hl'), align='right', pad=0.01), 0, h1 + 2, 0)]
        plan.append((J['p'], md5, base, items))

# أطلس Cocos (إطارات مدوّرة)
AF = spec.ATLAS_FRAMES; im, md5 = orig(AF['p']); meta = json.load(open(os.path.join(GAME, AF['meta'])))
base = im.copy(); a = np.array(base); items = []
for fr in [x[0][0] for x in meta[5]]:
    if fr['name'] not in AF['frames']: continue
    F = AF['frames'][fr['name']]; r = fr['rect']; w, h = r['width'], r['height']
    a[r['y']:r['y'] + w, r['x']:r['x'] + h] = 0  # مدوّر: يشغل h×w
    if F.get('mode') == 'gap':
        # «انضم [رقم] جندي للجيش»: نحسب الفراغ من الصورة الأصلية
        crop = im.crop((r['x'], r['y'], r['x'] + h, r['y'] + w)).rotate(90, expand=True)
        col = (np.array(crop)[:, :, 3] > 40).any(0); xs = np.where(col)[0]
        gaps = [(xs[i] + 1, xs[i + 1]) for i in range(len(xs) - 1) if xs[i + 1] - xs[i] > 20]
        g0, g1 = max(gaps, key=lambda g: g[1] - g[0])
        rr, ll = F['line1']
        items.append((job(f'af_{fr["name"]}_r', w - g1 - 1, h, [rr], F['st'], align='right', pad=0), (r['x'], r['y'], w, h, g1 + 1, 0)))
        items.append((job(f'af_{fr["name"]}_l', g0 - 1, h, [ll], F['st'], align='right', pad=0), (r['x'], r['y'], w, h, 0, 0)))
    else:
        items.append((job(f'af_{fr["name"]}', w, h, F['t'], F['st'], pad=0.03), (r['x'], r['y'], w, h, 0, 0)))
atlas_plan = (AF['p'], md5, Image.fromarray(a), items)

# أطلس سباين (الفوز/الخسارة)
sp_items = []
for i, Rg in enumerate(spec.SPINE_REGIONS):
    w, h = Rg['size']; sp_items.append((job(f'sp{i}', w, h, Rg['t'], Rg['st'], pad=0.06), Rg))

# الشعار
LG = spec.LOGO; cx, cy, cw, ch = LG['cover']
job('logo1', cw * 0.50, ch, [LG['t1']], 'logo1', pad=0.0, vfill=1.0)
job('logo2', cw * 0.50, ch, [LG['t2']], 'logo2', pad=0.0, vfill=1.0)

tmp = tempfile.mkdtemp(); jf = os.path.join(tmp, 'jobs.json'); json.dump(jobs, open(jf, 'w'), ensure_ascii=False)
subprocess.check_call(['node', os.path.join(HERE, 'render.mjs'), jf, tmp])
R = lambda id: Image.open(os.path.join(tmp, id + '.png')).convert('RGBA')

# كل الملفات اللي لها نفس محتوى الأصل (نسخ مكررة في حزم ثانية)
dups = {}
for f in glob.glob(os.path.join(GAME, 'assets/*/native/**/*.png'), recursive=True):
    rel = os.path.relpath(f, GAME)
    try: b = subprocess.check_output(['git', '-C', REPO, 'show', f'{BASE}:games/tiny-war-commander/{rel}'])
    except subprocess.CalledProcessError: continue
    dups.setdefault(hashlib.md5(b).hexdigest(), []).append(rel)

def save(p, md5, img):
    for rel in sorted(set(dups.get(md5, []) + [p])):
        img.save(os.path.join(GAME, rel), optimize=True)

n = 0
for p, md5, base, items in plan:
    for id, x, y, _ in items: base.alpha_composite(R(id), (int(x), int(y)))
    save(p, md5, base); n += 1
p, md5, base, items = atlas_plan
for id, (x, y, w, h, ox, oy) in items:
    t = Image.new('RGBA', (w, h), (0, 0, 0, 0)); t.alpha_composite(R(id), (ox, oy))
    base.alpha_composite(t.rotate(-90, expand=True), (x, y))
save(p, md5, base); n += 1
for S in spec.SPINE:
    im, md5 = orig(S['p']); a = np.array(im)
    for id, Rg in sp_items:
        x, y = Rg['xy']; w, h = Rg['size']
        if Rg['rot']: a[y:y + w, x:x + h] = 0
        else: a[y:y + h, x:x + w] = 0
    im = Image.fromarray(a)
    for id, Rg in sp_items:
        t = R(id); x, y = Rg['xy']
        im.alpha_composite(t.rotate(-90, expand=True) if Rg['rot'] else t, (x, y))
    save(S['p'], md5, im); n += 1

# الشعار: سحابة كريمية تغطي الكتابة الصينية ثم «القائد الصغير» بلونين
from PIL import ImageDraw, ImageFilter
im, md5 = orig(LG['p']); cover = Image.new('L', im.size, 0); d = ImageDraw.Draw(cover)
d.rounded_rectangle([cx, cy + 6, cx + cw, cy + ch - 6], radius=48, fill=255)
for k2 in range(9):
    px = cx + 30 + k2 * (cw - 60) / 8; d.ellipse([px - 34, cy - 10, px + 34, cy + 56], fill=255); d.ellipse([px - 30, cy + ch - 60, px + 30, cy + ch + 4], fill=255)
edge = cover.filter(ImageFilter.MaxFilter(9))
lay = Image.new('RGBA', im.size, (0, 0, 0, 0))
lay.paste((225, 196, 160, 255), (0, 0), edge); lay.paste((255, 247, 233, 255), (0, 0), cover)
im.alpha_composite(lay)
l1, l2 = R('logo1'), R('logo2')
gap = 6; tw = l1.width + l2.width + gap; x0 = int(cx + (cw - tw) / 2)
im.alpha_composite(l1, (x0 + l2.width + gap, cy)); im.alpha_composite(l2, (x0, cy))  # RTL: «القائد» يمين
save(LG['p'], md5, im); n += 1
print('arabized images:', n, 'base', BASE[:7])
