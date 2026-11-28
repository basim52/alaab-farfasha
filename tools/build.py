#!/usr/bin/env python3
"""يبني موقع ألعاب فرفشة: ينسخ ألعاب OpenGame المختارة، يحقن طبقة التعريب، ويولّد games.json."""
import json, os, re, shutil, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.environ.get('OPENGAME_GAMES', '/workspace/opengame-up/templates/games')
cat = json.load(open(f'{ROOT}/i18n/catalog.json', encoding='utf8'))
common = json.load(open(f'{ROOT}/i18n/common.json', encoding='utf8'))
os.makedirs(f'{ROOT}/ar/dict', exist_ok=True)
open(f'{ROOT}/ar/common.js', 'w', encoding='utf8').write(
    'window.__AR_COMMON=' + json.dumps(common['dict'], ensure_ascii=False) + ';\n'
    'window.__AR_COMMON_RULES=' + json.dumps(common.get('rules', []), ensure_ascii=False) + ';\n')
out = []
for g in cat['games']:
    gid = g['id']
    dst = f'{ROOT}/games/{gid}'
    if g.get('source', 'opengame') == 'opengame' and os.path.isdir(f'{SRC}/{gid}') and '--no-copy' not in sys.argv:
        if os.path.isdir(dst): shutil.rmtree(dst)
        shutil.copytree(f'{SRC}/{gid}', dst, ignore=shutil.ignore_patterns('game.json', 'DESIGN.md'))
        meta = json.load(open(f'{SRC}/{gid}/game.json', encoding='utf8'))
        g.setdefault('orientation', meta.get('orientation', 'portrait'))
        g.setdefault('original', meta.get('title'))
    dp = f'{ROOT}/i18n/games/{gid}.json'
    gd = json.load(open(dp, encoding='utf8')) if os.path.exists(dp) else {'dict': {}, 'rules': []}
    open(f'{ROOT}/ar/dict/{gid}.js', 'w', encoding='utf8').write(
        'window.__AR_GAME=' + json.dumps(gd.get('dict', {}), ensure_ascii=False) + ';\n'
        'window.__AR_GAME_RULES=' + json.dumps(gd.get('rules', []), ensure_ascii=False) + ';\n')
    idx = f'{dst}/index.html'
    if g.get('source', 'opengame') == 'opengame' and os.path.exists(idx):
        h = open(idx, encoding='utf8').read()
        if '__AR_GAME' not in h and 'ar/shim.js' not in h:
            inj = ('<script src="../../ar/common.js"></script>'
                   f'<script src="../../ar/dict/{gid}.js"></script>'
                   '<script src="../../ar/shim.js"></script>')
            h, n = re.subn(r'(<head[^>]*>)', r'\1' + inj, h, count=1, flags=re.I)
            if not n: h = inj + h
            open(idx, 'w', encoding='utf8').write(h)
    out.append({k: g[k] for k in g if k not in ('notes',)})
json.dump({'categories': cat['categories'], 'games': out}, open(f'{ROOT}/games.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
print('built', len(out), 'games')
