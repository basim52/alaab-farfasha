import { chromium } from 'playwright-core';
const out='/workspace/games-hub-shots/prod2';
const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
for (const [n,w,h,m] of [['phone',390,844,true],['tab-land-1280',1280,650,false],['tab-land-1024',1024,600,false],['tab-portrait',800,1280,false]]){
  const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:m}); const p=await ctx.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.goto('https://alaab-farfasha.vercel.app/',{waitUntil:'networkidle'}); await p.waitForTimeout(1500);
  await p.screenshot({path:`${out}/hub-${n}.png`});
  const cards=await p.$$eval('.card',a=>a.length); const chips=await p.$$eval('.chip',a=>a.map(x=>x.textContent));
  if(n==='phone'){ await p.fill('#q','مكعبات'); await p.waitForTimeout(400); await p.screenshot({path:`${out}/hub-phone-search.png`}); console.log('search',await p.$$eval('.card',a=>a.length)); await p.fill('#q',''); await p.click('text=سباق'); await p.waitForTimeout(400); await p.screenshot({path:`${out}/hub-phone-cat-racing.png`}); await p.evaluate(()=>window.scrollTo(0,99999)); await p.waitForTimeout(1500); await p.screenshot({path:`${out}/hub-phone-bottom.png`}); }
  console.log(n,cards,chips.join(' '),errs);
  await ctx.close();
}
await b.close();
