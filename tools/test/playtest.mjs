import { chromium } from 'playwright-core';
import fs from 'fs';
const base=process.argv[2]||'http://localhost:5088', out=process.argv[3]||'/workspace/games-hub-shots/play';
fs.mkdirSync(out,{recursive:true});
const games=JSON.parse(await (await fetch(base+'/games.json')).text()).games.filter(g=>g.batch===1&&g.source!=='external');
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required']});
const rep={};
const q=[...games];
await Promise.all([1,2,3].map(async()=>{while(q.length){const g=q.shift();
  const [w,h]=g.orientation==='landscape'?[1024,600]:[390,844];
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:w<700});
  const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message.slice(0,150)));
  await p.goto(`${base}/play.html?g=${g.id}`,{waitUntil:'load'}); await p.waitForTimeout(3500);
  const fr=p.frames().find(f=>f.url().includes('/games/'));
  const st=async()=>{try{return await fr.evaluate(()=>window.__omGame?window.__omGame.state():null)}catch(e){return 'ERR'}};
  const s0=await st();
  // start: primary buttons first
  let clicked=null;
  for(const sel of ['#start','#startButton','#play','button.primary','.primary','#begin','button:visible']){ try{const el=await fr.$(sel); if(el&&await el.isVisible()){await el.click({timeout:1500}); clicked=sel; break;}}catch(e){} }
  await p.waitForTimeout(600);
  try{ await fr.evaluate(()=>window.__omGame&&window.__omGame.start&&window.__omGame.start()); }catch(e){}
  const box=await fr.evaluate(()=>{const c=document.querySelector('canvas');if(!c)return null;const r=c.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}}).catch(()=>null);
  const off=await (await fr.frameElement()).boundingBox();
  const cx=off.x+off.width/2, cy=off.y+off.height*0.6;
  for(let i=0;i<14;i++){
    const x=off.x+off.width*(0.25+0.5*Math.random()), y=off.y+off.height*(0.35+0.5*Math.random());
    if(i%3===0){ await p.mouse.move(cx,cy); await p.mouse.down(); await p.mouse.move(x,y,{steps:5}); await p.waitForTimeout(400); await p.mouse.up(); }
    else { await p.touchscreen.tap(x,y); }
    await p.keyboard.press(['Space','ArrowLeft','ArrowRight','ArrowUp'][i%4]);
    await p.waitForTimeout(450);
    if(i===6) await p.screenshot({path:`${out}/${g.id}.png`});
  }
  const s1=await st();
  const overlay=await fr.evaluate(()=>{const s=document.querySelector('#start,#startButton,.primary');return s?getComputedStyle(s).visibility+'/'+(s.offsetParent!==null):'none'}).catch(()=>'?');
  rep[g.id]={clicked,before:s0&&{phase:s0.phase,score:s0.score},after:s1&&{phase:s1.phase,score:s1.score,elapsed:s1.elapsed},overlay,errs,missing:await fr.evaluate(()=>[...window.__arMissing]).catch(()=>[])};
  await ctx.close();}}));
fs.writeFileSync(out+'/report.json',JSON.stringify(rep,null,1)); await b.close();
for(const [k,v] of Object.entries(rep)) console.log(k, JSON.stringify(v));
