import { chromium } from 'playwright-core';
import fs from 'fs';
const ids = JSON.parse(fs.readFileSync('/workspace/alaab-farfasha/games.json','utf8')).games.filter(g=>g.source!=='external').map(g=>g.id).filter(i=>!process.argv[2]||process.argv[2].split(',').includes(i));
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required'] });
const res={};
let k=0;
async function run(id){
  const all=new Set(), errs=[];
  for (const [w,h] of [[390,760],[1024,600]]){
    const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:w<700});
    const p=await ctx.newPage(); p.on('pageerror',e=>errs.push(e.message.slice(0,160)));
    await p.goto(`http://localhost:5088/games/${id}/index.html`,{waitUntil:'load'}); await p.waitForTimeout(2500);
    const grab=async()=>{(await p.evaluate(()=>[...(window.__arMissing||[])])).forEach(x=>all.add(x))};
    await grab();
    // click buttons visible
    for (let r=0;r<3;r++){
      const btns=await p.$$('button:visible');
      for (const bt of btns.slice(0,3)){ try{await bt.click({timeout:800})}catch(e){} await p.waitForTimeout(300); }
      await p.keyboard.press('Enter'); await p.keyboard.press('Space');
      for (let i=0;i<6;i++){ await p.mouse.click(w*(0.2+0.6*Math.random()), h*(0.3+0.6*Math.random())); await p.waitForTimeout(250);}
      await p.mouse.move(w/2,h*0.7); await p.mouse.down(); await p.mouse.move(w*0.2,h*0.4,{steps:6}); await p.mouse.up();
      await p.waitForTimeout(2500); await grab();
    }
    await p.waitForTimeout(6000); await grab();
    await ctx.close();
  }
  res[id]={missing:[...all],errs:[...new Set(errs)]};
}
const q=[...ids]; await Promise.all([1,2,3,4].map(async()=>{while(q.length) await run(q.shift())}));
fs.writeFileSync('/workspace/games-hub-src/missing.json',JSON.stringify(res,null,0));
await b.close();
