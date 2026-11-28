// usage: node hostshot.mjs <urlTemplate with {id}> <ids.json [[id,orient]]> <outdir> <result.json> [conc]
import { chromium } from 'playwright-core';
import fs from 'fs';
const [tpl, idsf, out, resf, conc='4'] = process.argv.slice(2);
const ids = JSON.parse(fs.readFileSync(idsf,'utf8'));
fs.mkdirSync(out,{recursive:true});
const b = await chromium.launch({ executablePath:'/usr/bin/google-chrome', args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--autoplay-policy=no-user-gesture-required'] });
const res={};
await Promise.all([...Array(+conc).keys()].map(async w=>{ for(let i=w;i<ids.length;i+=+conc){ const [id,o,url]=ids[i]; const U=url||tpl.replace('{id}',id);
  const vp=o==='landscape'?{width:1024,height:600}:{width:390,height:844};
  const ctx=await b.newContext({viewport:vp,hasTouch:true,deviceScaleFactor:1}); const p=await ctx.newPage();
  const errs=[],fails=[],ext=[];
  p.on('pageerror',e=>errs.push(String(e.message).slice(0,160)));
  p.on('requestfailed',r=>fails.push(r.url().slice(0,140)));
  p.on('response',r=>{ if(r.status()>=400) fails.push(r.status()+' '+r.url().slice(0,140)); });
  p.on('request',r=>{ const u=r.url(); if(!/^(data|blob):/.test(u) && !u.startsWith(new URL(U).origin)) ext.push(u.slice(0,120)); });
  let ok=true;
  try{ await p.goto(U,{waitUntil:'load',timeout:60000}); }catch(e){ ok=false; errs.push('goto '+e.message.slice(0,80)); }
  await p.waitForTimeout(7000);
  const a=await p.screenshot({path:`${out}/${id}-a.png`});
  await p.mouse.click(vp.width/2,vp.height/2); await p.waitForTimeout(2500);
  await p.mouse.click(vp.width/2,vp.height*0.7); await p.waitForTimeout(2500);
  const bb=await p.screenshot({path:`${out}/${id}-b.png`});
  const all=await p.evaluate(()=>[...(window.__arMissing||[])]).catch(()=>[]); const miss=all.filter(s=>/[\u4e00-\u9fff]/.test(s)).slice(0,60); const en=all.filter(s=>!/[\u4e00-\u9fff]/.test(s)&&/[A-Za-z]{3}/.test(s)&&s.length<200).slice(0,80);
  const hooked=await p.evaluate(()=>!!(window.cc&&window.cc.__arHooked)).catch(()=>false);
  res[id]={ok,errs:[...new Set(errs)].slice(0,6),fails:[...new Set(fails)].slice(0,6),ext:[...new Set(ext)].slice(0,6),miss,en,hooked,sa:a.length,sb:bb.length};
  await ctx.close(); process.stdout.write('.'); if(Object.keys(res).length%20===0) fs.writeFileSync(resf,JSON.stringify(res,null,1)); }}));
fs.writeFileSync(resf,JSON.stringify(res,null,1)); await b.close(); console.log('\ndone',Object.keys(res).length);
