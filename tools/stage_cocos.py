#!/usr/bin/env python3
"""يجهّز حزم OpenGame المبنية (Cocos وغيرها) في مجلد واحد _all مع حقن طبقة التعريب.
الاستخدام: stage_cocos.py <ids...>  (المصدر: /workspace/games-hub-src/ex)"""
import os, re, shutil, sys, json
SRC='/workspace/games-hub-src/ex'; OUT='/workspace/alaab-farfasha-games/_all'
HUB=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(OUT+'/games',exist_ok=True)
def stage(gid):
    dst=f'{OUT}/games/{gid}'
    if os.path.isdir(dst): shutil.rmtree(dst)
    shutil.copytree(f'{SRC}/{gid}',dst,copy_function=os.link,ignore=shutil.ignore_patterns('game.json'))
    idx=f'{dst}/index.html'; os.unlink(idx); h=open(f'{SRC}/{gid}/index.html',encoding='utf8',errors='ignore').read()
    csp='<meta http-equiv="Content-Security-Policy" content="default-src \'self\' data: blob: \'unsafe-inline\' \'unsafe-eval\'; connect-src \'self\' data: blob:; img-src \'self\' data: blob:; media-src \'self\' data: blob:; font-src \'self\' data:; worker-src \'self\' blob:">'
    inj=(csp+'<script src="../../ar/common.js"></script>'f'<script src="../../ar/dict/{gid}.js"></script>''<script src="../../ar/shim.js"></script>')
    h,n=re.subn(r'(<head[^>]*>)',lambda m:m.group(1)+inj,h,count=1,flags=re.I)
    if not n: h=inj+h
    h=re.sub(r'<html([^>]*)lang="[^"]*"',r'<html\1lang="ar"',h,count=1)
    open(idx,'w',encoding='utf8').write(h)
PATCHES={'drift-king-rush':[('assets/main/index.js','http://qqplay.77qqup.com:8082/sta/','data:text/plain,'),('assets/main/index.js','http://qqplay.77qqup.com:8082/car/','data:text/plain,')]}
def patch(gid):
    for rel,a,b in PATCHES.get(gid,[])+EXTRA.get(gid,[]):
        f=f'{OUT}/games/{gid}/{rel}'; t=open(f,encoding='utf8').read(); os.unlink(f); open(f,'w',encoding='utf8').write(t.replace(a,b))
EXTRA={}
if os.path.exists(HUB+'/i18n/patches.json'): EXTRA=json.load(open(HUB+'/i18n/patches.json'))
for g in sys.argv[1:]: stage(g); patch(g)
print('staged',len(sys.argv)-1)
