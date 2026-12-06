#!/usr/bin/env python3
"""Build the itch.io HTML5 package of the Farfasha hub.

    python3 tools/build_itch.py            # -> dist-itch/ and alaab-farfasha-itch.zip

Normal (Vercel) files are NOT modified by this script. It copies a curated, self-contained subset
(no Firebase / Google sign-in / likes / stats, because itch.io serves games from a cross-origin
iframe where popup sign-in cannot work) and injects `window.__ITCH__ = 1`, which the hub
(`hub.js`) and `play.html` check to skip their Firebase code. Upstream LICENSE + NOTICE are shipped.

Limits checked: index.html at zip root, <1000 files, zip <500 MB, relative paths only.
"""
import json, os, re, shutil, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'dist-itch')
ZIP = os.path.join(ROOT, 'alaab-farfasha-itch.zip')

# Games left out of the itch package (reason in comments):
EXCLUDE = {
    'makhbaz-haratna',      # external link (separate site), not a bundled game
    'tiny-war-commander',   # 1363 files > itch's 1000-file limit; needs its own repack
    'last-light',           # horror theme, undecided for family audience
}

# Design orientation of each game (from OpenGame templates/games/<id>/game.json). The live games.json has
# no `orientation` for these; the itch build adds it so the hub shows the right tag and play.html can
# suggest rotating the phone (portrait games in landscape / landscape games in portrait).
ORIENT = {
    'merge-bakery': 'portrait', 'sort-stack': 'portrait', 'pin-rescue': 'portrait', 'tilt-temple': 'portrait',
    'castle-crush': 'portrait', 'gate-legion': 'portrait', 'slime-swell': 'portrait', 'drift-dash': 'portrait',
    'sky-runner': 'portrait', 'lane-turret': 'portrait',
    'glyph-garden': 'landscape', 'stack-the-moon': 'landscape', 'rooftop-roast': 'landscape',
    'neon-drift': 'landscape', 'tidebreaker': 'landscape', 'comet-guard': 'landscape',
    'starlight-bastion': 'landscape', 'periscope-depth': 'landscape', 'jingyang-ridge': 'landscape',
    'lantern-hop': 'landscape', 'skyline-courier': 'landscape',
}

# Batch-2 source games (NOT in NOTICE's tested list; BATCHES.md flags localization / content review).
# Included only with `--with-batch2`.
BATCH2 = {'fruit-gym', 'slacking-evo', 'lighthouse-log', 'night-train', 'harbor-skirmish'}

def main():
    exclude = set(EXCLUDE) | (set() if '--with-batch2' in sys.argv else BATCH2)
    data = json.load(open(os.path.join(ROOT, 'games.json'), encoding='utf-8'))
    games = [g for g in data['games']
             if g.get('ready') is not False and not g.get('host') and g.get('source') != 'external'
             and g['id'] not in exclude and os.path.isdir(os.path.join(ROOT, 'games', g['id']))]
    ids = [g['id'] for g in games]
    shutil.rmtree(OUT, ignore_errors=True)
    os.makedirs(OUT)

    def cp(rel, dst=None):
        src = os.path.join(ROOT, rel)
        dst = os.path.join(OUT, dst or rel)
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        if os.path.isdir(src):
            shutil.copytree(src, dst)
        else:
            shutil.copy2(src, dst)

    for f in ['hub.css', 'hub.js', 'favicon.svg', 'LICENSE', 'NOTICE', 'fx/sound.js', 'audio', 'brand',
              'ar/common.js', 'ar/shim.js']:
        cp(f)
    for g in ids:
        cp(f'games/{g}')
        d = f'ar/dict/{g}.js'
        if os.path.exists(os.path.join(ROOT, d)):
            cp(d)
    if os.path.exists(os.path.join(ROOT, 'ar/dict/_empty.js')):
        cp('ar/dict/_empty.js')

    # Covers that still show Chinese text (screenshots of the original) are replaced by real
    # screenshots of the Arabic game (tools/itch-covers/<id>.webp).
    cov = os.path.join(ROOT, 'tools', 'itch-covers')
    if os.path.isdir(cov):
        for f in os.listdir(cov):
            gid = f[:-5]
            if gid in ids:
                shutil.copy2(os.path.join(cov, f), os.path.join(OUT, 'games', gid, 'cover.webp'))

    # games.json: only bundled games, no remote hosts
    for g in games:
        if g['id'] in ORIENT and not g.get('orientation'):
            g['orientation'] = ORIENT[g['id']]
    slim = dict(data, games=games, total=len(games), hosts={})
    json.dump(slim, open(os.path.join(OUT, 'games.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

    flag = '<script>window.__ITCH__=1</script>'
    hide_css = ('<style>#signin,#heroSignin,#userchip,#usermenu,#adminLink,.hstats li:nth-child(n+2),'
                '.sort,.cstat,.gbtn{display:none!important}</style>')

    html = open(os.path.join(ROOT, 'index.html'), encoding='utf-8').read()
    html = html.replace('<head>', '<head>' + flag, 1)
    html = html.replace('</head>', hide_css + '</head>', 1)
    html = html.replace('<script type="module" src="fx/stats.js"></script>', '')
    html = re.sub(r'أكثر من 260 لعبة', f'{len(games)} لعبة', html)
    html = html.replace('<p>دقة الدخول والشعار من صنع فرفشة.</p>',
        '<p>دقة الدخول والشعار من صنع فرفشة. الألعاب مبنية على قوالب OpenGame (Apache-2.0) بعد تعريبها — التفاصيل في ملفي LICENSE و NOTICE.</p>')
    open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)

    play = open(os.path.join(ROOT, 'play.html'), encoding='utf-8').read()
    play = play.replace('<head>', '<head>' + flag, 1)
    open(os.path.join(OUT, 'play.html'), 'w', encoding='utf-8').write(play)

    # sanity: no absolute paths
    for fn in ('index.html', 'play.html', 'hub.js'):
        s = open(os.path.join(OUT, fn), encoding='utf-8').read()
        for m in re.finditer(r'(?:src|href)="/(?!/)', s):
            sys.exit(f'absolute path in {fn}: {s[m.start():m.start()+40]}')

    count = sum(len(f) for _, _, f in os.walk(OUT))
    if count >= 1000:
        sys.exit(f'too many files: {count}')
    if os.path.exists(ZIP):
        os.remove(ZIP)
    with zipfile.ZipFile(ZIP, 'w', zipfile.ZIP_DEFLATED) as z:
        for r, _, fs in os.walk(OUT):
            for f in sorted(fs):
                p = os.path.join(r, f)
                z.write(p, os.path.relpath(p, OUT))
    mb = os.path.getsize(ZIP) / 1048576
    if mb > 500:
        sys.exit(f'zip too large: {mb:.1f} MB')
    print(f'[itch] {os.path.basename(ZIP)}: {len(games)} games, {count} files, {mb:.2f} MB')
    print('[itch] games:', ', '.join(ids))

if __name__ == '__main__':
    main()
