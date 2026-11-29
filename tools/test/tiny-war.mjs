// فحص «القائد الصغير» بالعرض والطول: لقطات + تأكد إن عناصر الواجهة داخل الشاشة + تدوير مباشر.
// الاستخدام: node tools/test/tiny-war.mjs http://localhost:5091 docs/screenshots/tiny-war-ar
import { chromium } from 'playwright-core';
import fs from 'fs';
const base = process.argv[2] || 'http://localhost:5091', out = process.argv[3] || 'docs/screenshots/tiny-war-ar';
fs.mkdirSync(out, { recursive: true });
const VPS = [
  { name: 'tablet-land-1280x650', w: 1280, h: 650, rotate: { w: 800, h: 1280 } },
  { name: 'tablet-land-1024x600', w: 1024, h: 600 },
  { name: 'tablet-port-800x1280', w: 800, h: 1280, rotate: { w: 1280, h: 800 } },
  { name: 'phone-port-390x844', w: 390, h: 844, mobile: true },
  { name: 'phone-land-844x390', w: 844, h: 390, mobile: true },
];
const HUD = ['btns/ui_top_info/progress/base', 'btns/ui_top_info/progress/flags/flag3', 'btns/mainBtns/left/settingBtn', 'btns/mainBtns/right/tagSliver', 'btns/mainBtns/right/tagGold'];
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const report = {}; let fail = 0;
async function gameFrame(p) { for (let i = 0; i < 120; i++) { const f = p.frames().find(f => f.url().includes('/games/tiny-war-commander/')); if (f) { const ok = await f.evaluate(() => !!(window.cc && cc.director && cc.director.getScene() && cc.director.getScene().name === 'game')).catch(() => false); if (ok) return f; } await p.waitForTimeout(500); } throw new Error('game not ready'); }
async function hudBoxes(f) {
  return f.evaluate((HUD) => { const sc = cc.director.getScene(), cv = sc.getChildByName('Canvas'), cam = cv.getChildByName('UICamera_Canvas').getComponent(cc.Camera), dpr = devicePixelRatio, H = cc.game.canvas.height;
    return HUD.map(path => { const n = cv.getChildByPath(path); if (!n) return { path, missing: true }; const ui = n.getComponent('cc.UITransform'), wp = n.worldPosition, r = ui ? ui.getBoundingBoxToWorld() : { x: wp.x, y: wp.y, width: 0, height: 0 };
      const a = new cc.Vec3(), c = new cc.Vec3(); cam.worldToScreen(new cc.Vec3(r.x, r.y, 0), a); cam.worldToScreen(new cc.Vec3(r.x + r.width, r.y + r.height, 0), c);
      return { path, x0: a.x / dpr, x1: c.x / dpr, y0: (H - c.y) / dpr, y1: (H - a.y) / dpr }; }); }, HUD);
}
// الإحداثيات نسبة لإطار اللعبة (iframe)
function inside(boxes, w, h, fr) { const ok = boxes.every(bx => !bx.missing && bx.x0 >= -2 && bx.x1 <= fr.width + 2 && bx.y0 >= -2 && bx.y1 <= fr.height + 2); if (!ok) console.log('  HUD out:', JSON.stringify(boxes.map(b => [b.path.split('/').pop(), Math.round(b.x0), Math.round(b.y0), Math.round(b.x1), Math.round(b.y1)])), fr.width, fr.height); return ok; }
async function drag(p, fr, dx, dy, ms) { const cx = fr.x + fr.width / 2, cy = fr.y + fr.height * 0.6; await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + dx, cy + dy, { steps: 8 }); await p.waitForTimeout(ms); await p.mouse.up(); }
for (const vp of VPS) {
  const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, hasTouch: true, isMobile: !!vp.mobile, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message.slice(0, 160)));
  const r = report[vp.name] = { errs };
  await p.goto(`${base}/play.html?g=tiny-war-commander`, { waitUntil: 'load' });
  await p.waitForTimeout(1500); await p.screenshot({ path: `${out}/${vp.name}-00-loading.png` });
  let f = await gameFrame(p); await p.waitForTimeout(2500);
  const fr = await (await f.frameElement()).boundingBox();
  await p.screenshot({ path: `${out}/${vp.name}-01-start.png` });
  r.hudStart = inside(await hudBoxes(f), vp.w, vp.h, fr);
  // نمشي القائد ونشوف الدائرة واللعب
  const cx = fr.x + fr.width / 2, cy = fr.y + fr.height * 0.6;
  await p.mouse.move(cx, cy); await p.mouse.down(); await p.mouse.move(cx + 40, cy + 60, { steps: 8 }); await p.waitForTimeout(1800);
  await p.screenshot({ path: `${out}/${vp.name}-02-play-drag.png` }); await p.mouse.up();
  await drag(p, fr, -70, 20, 1500); await drag(p, fr, 0, -80, 2500);
  await p.screenshot({ path: `${out}/${vp.name}-03-play.png` });
  r.hudPlay = inside(await hudBoxes(f), vp.w, vp.h, fr);
  // الإعدادات
  await f.evaluate(() => System.get('chunks:///_virtual/uiManager.ts').uiManager.instance.showDialog('prefab|UI/setting')); await p.waitForTimeout(1500);
  await p.screenshot({ path: `${out}/${vp.name}-04-settings.png` });
  await f.evaluate(() => System.get('chunks:///_virtual/uiManager.ts').uiManager.instance.hideDialog && System.get('chunks:///_virtual/uiManager.ts').uiManager.instance.hideDialog('prefab|UI/setting')).catch(() => {});
  if (vp.rotate) { // تدوير مباشر بدون إعادة تحميل
    await p.setViewportSize({ width: vp.rotate.w, height: vp.rotate.h }); await p.waitForTimeout(1800);
    const fr2 = await (await f.frameElement()).boundingBox();
    await p.screenshot({ path: `${out}/${vp.name}-05-rotated-${vp.rotate.w}x${vp.rotate.h}.png` });
    r.hudRotated = inside(await hudBoxes(f), vp.rotate.w, vp.rotate.h, fr2);
    await p.setViewportSize({ width: vp.w, height: vp.h }); await p.waitForTimeout(1800);
    r.hudBack = inside(await hudBoxes(f), vp.w, vp.h, fr);
    await p.screenshot({ path: `${out}/${vp.name}-06-rotated-back.png` });
  }
  // الخسارة ثم الفوز
  const gm = s => f.evaluate(s => { const st = [cc.director.getScene()]; while (st.length) { const n = st.pop(); for (const c of n.components) if (typeof c.gameOver === 'function' && 'playerMgr' in c) { c.gameOver(s); return true; } st.push(...n.children); } return false; }, s);
  r.lose = await gm('lose'); await p.waitForTimeout(2500); await p.screenshot({ path: `${out}/${vp.name}-07-lose.png` });
  await p.reload({ waitUntil: 'load' }); f = await gameFrame(p); await p.waitForTimeout(2000);
  r.win = await gm('win'); await p.waitForTimeout(5500); await p.screenshot({ path: `${out}/${vp.name}-08-win.png` });
  // باقي النوافذ (فوز كبير، هدايا، تنبيهات)
  const UI = "System.get('chunks:///_virtual/uiManager.ts').uiManager.instance";
  const DLG = ['prefab|UI/win', 'd1prefab|UI/daily', 'd1prefab|UI/tomorrow', 'prefab|UI/prompt_ak47', 'prefab|UI/prompt_recover', 'prefab|UI/prompt_tip'];
  r.dialogs = {};
  for (const [i, d] of DLG.entries()) {
    r.dialogs[d] = await f.evaluate(([UI, d]) => { try { const u = eval(UI); u.showDialog(d, { cb() {}, cbClose() {} }); return true; } catch (e) { return String(e).slice(0, 80); } }, [UI, d]);
    await p.waitForTimeout(1600); await p.screenshot({ path: `${out}/${vp.name}-${String(9 + i).padStart(2, '0')}-${d.split('/').pop()}.png` });
    await f.evaluate(([UI, d]) => { try { eval(UI).hideDialog(d); } catch (e) {} }, [UI, d]); await p.waitForTimeout(400);
  }
  r.missingText = await f.evaluate(() => [...(window.__arMissing || [])].filter(s => /[\u4e00-\u9fff]/.test(s))).catch(() => []);
  const ok = r.hudStart && r.hudPlay && (r.hudRotated ?? true) && (r.hudBack ?? true) && !errs.length;
  if (!ok) fail++; console.log(vp.name, ok ? 'OK' : 'FAIL', JSON.stringify(r));
  await ctx.close();
}
fs.writeFileSync(`${out}/report.json`, JSON.stringify(report, null, 1));
await b.close(); process.exit(fail ? 1 : 0);
