#!/usr/bin/env python3
"""يوزّع الألعاب المستضافة على مشاريع Vercel مجانية (alaab-farfasha-gN) كل واحد أقل من ~90MB."""
import json, os, shutil, subprocess
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ALL = '/workspace/alaab-farfasha-games/_all/games'
OUT = '/workspace/alaab-farfasha-games'
LIMIT = 90e6
BROKEN = ['apex-drift-3d', 'bus-queue-sort', 'comeback-life-quest']
ids = [l.split('|')[0] for l in open(f'{ROOT}/i18n/hosted_names.txt', encoding='utf8') if l.strip()]
sz = {}
for i in ids:
    t = 0
    for r, ds, fs in os.walk(f'{ALL}/{i}'):
        for f in fs: t += os.path.getsize(os.path.join(r, f))
    sz[i] = t
bins = []
for i in sorted([i for i in ids if i not in BROKEN], key=lambda x: -sz[x]):
    for b in bins:
        if b['size'] + sz[i] <= LIMIT and len(b['games']) < 20:
            b['games'].append(i); b['size'] += sz[i]; break
    else:
        bins.append({'games': [i], 'size': sz[i]})
hosts, assign = {}, {}
for n, b in enumerate(bins, 1):
    g = f'g{n}'; hosts[g] = f'https://alaab-farfasha-{g}.vercel.app'
    d = f'{OUT}/{g}'
    if os.path.isdir(d): shutil.rmtree(d)
    os.makedirs(f'{d}/games'); os.makedirs(f'{d}/ar/dict')
    for i in b['games']:
        assign[i] = g
        subprocess.check_call(['cp', '-al', f'{ALL}/{i}', f'{d}/games/{i}'])
        src = f'{ROOT}/ar/dict/{i}.js'
        shutil.copy(src if os.path.exists(src) else f'{ROOT}/ar/dict/_empty.js', f'{d}/ar/dict/{i}.js')
    for f in ('shim.js', 'common.js'): shutil.copy(f'{ROOT}/ar/{f}', f'{d}/ar/{f}')
    for f in ('LICENSE', 'NOTICE'): shutil.copy(f'{ROOT}/{f}', f'{d}/{f}')
    open(f'{d}/index.html', 'w', encoding='utf8').write(
        '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8"><title>ألعاب فرفشة</title>'
        '<meta http-equiv="refresh" content="0;url=https://alaab-farfasha.vercel.app/">'
        '<a href="https://alaab-farfasha.vercel.app/">ألعاب فرفشة</a></html>')
    json.dump({'cleanUrls': False, 'headers': [
        {'source': '/games/(.*)', 'headers': [{'key': 'Cache-Control', 'value': 'public, max-age=86400'}]},
        {'source': '/ar/(.*)', 'headers': [{'key': 'Cache-Control', 'value': 'public, max-age=600'}]}]},
        open(f'{d}/vercel.json', 'w'), indent=1)
    print(g, len(b['games']), round(b['size'] / 1e6, 1), 'MB')
json.dump({'hosts': hosts, 'assign': assign, 'broken': BROKEN}, open(f'{ROOT}/i18n/hosts.json', 'w'), indent=1)
