import { chromium } from 'playwright-core';
import fs from 'fs';
const base = process.argv[2] || 'http://localhost:5088';
const out = process.argv[3] || '/workspace/games-hub-shots/local';
const only = process.argv[4];
fs.mkdirSync(out,{recursive:true});
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required'] });
const sizes=[['phone',390,844,true],['tab-land-1280',1280,650,false],['tab-land-1024',1024,600,false],['tab-portrait',800,1280,false]];
const report={};
if(!only){
for (const [n,w,h,m] of sizes){
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:m,deviceScaleFactor:1});
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto(base+'/',{waitUntil:'networkidle'}); await p.waitForTimeout(800);
  await p.screenshot({path:`${out}/hub-${n}.png`});
  if(n==='phone'){ await p.fill('#q','قهوة'); await p.waitForTimeout(300); await p.screenshot({path:`${out}/hub-${n}-search.png`}); await p.fill('#q',''); await p.click('text=ألغاز'); await p.waitForTimeout(300); await p.screenshot({path:`${out}/hub-${n}-cat-puzzle.png`}); }
  const cards=await p.$$eval('.card',a=>a.length); report['hub-'+n]={cards,errs};
  await ctx.close();
}}
const games=JSON.parse(await (await fetch(base+'/games.json')).text()).games.filter(g=>g.ready!==false && (only||g.batch===1)).map(g=>g.id).filter(i=>!only||only.split(',').includes(i));
const q=[...games];
await Promise.all([1,2,3].map(async()=>{ while(q.length){ const id=q.shift();
  for (const [n,w,h,m] of [sizes[0],sizes[2]]){
    const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:m,deviceScaleFactor:1});
    const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
    await p.goto(`${base}/play.html?g=${id}`,{waitUntil:'load'}); await p.waitForTimeout(4500);
    await p.screenshot({path:`${out}/${id}-${n}-1start.png`});
    const fr=p.frames().find(f=>f.url().includes('/games/'))||p.mainFrame();
    try{ const bt=await fr.$('button:visible'); if(bt) await bt.click({timeout:1500}); }catch(e){}
    await p.mouse.click(w/2,h*0.6); await p.waitForTimeout(2500);
    await p.screenshot({path:`${out}/${id}-${n}-2play.png`});
    let miss=[]; try{ miss=await fr.evaluate(()=>[...(window.__arMissing||[])]); }catch(e){}
    (report[id]??={})[n]={errs,miss};
    await ctx.close();
  }}}));
fs.writeFileSync(`${out}/report.json`,JSON.stringify(report,null,1));
await b.close();
