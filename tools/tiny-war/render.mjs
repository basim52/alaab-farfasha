// يرسم أسطر عربية على Canvas داخل Chrome (تشكيل صحيح للحروف) ويرجّع PNG شفاف.
// الاستخدام: node render.mjs jobs.json out_dir
import { chromium } from 'playwright-core';
import fs from 'fs'; import path from 'path';
const [jobsFile, outDir] = process.argv.slice(2);
const jobs = JSON.parse(fs.readFileSync(jobsFile, 'utf8'));
const here = path.dirname(new URL(import.meta.url).pathname);
const font = f => 'data:font/ttf;base64,' + fs.readFileSync(path.join(here, f)).toString('base64');
const b = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const p = await b.newPage();
await p.setContent(`<style>@font-face{font-family:Lalezar;src:url(${font('Lalezar-Regular.ttf')})}@font-face{font-family:Cairo;font-weight:200 1000;src:url(${font('Cairo.ttf')})}</style><div style="font-family:Lalezar">ا</div><div style="font-family:Cairo;font-weight:900">ا</div>`);
await p.evaluate(async () => { await document.fonts.load('40px Lalezar'); await document.fonts.load('900 40px Cairo'); await document.fonts.ready; });
fs.mkdirSync(outDir, { recursive: true });
const res = await p.evaluate((jobs) => {
  const out = {};
  for (const j of jobs) {
    const S = j.style, W = j.w, H = j.h, n = j.lines.length;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const fam = (S.weight ? S.weight + ' ' : '') + '{fs}px ' + (S.font === 'Cairo' ? 'Cairo' : 'Lalezar');
    const segs = l => { const r = []; l.replace(/\{([^}]*)\}|([^{}]+)/g, (m, a, b2) => { r.push(a !== undefined ? { t: a, hl: 1 } : { t: b2, hl: 0 }); }); return r; };
    const pad = j.pad ?? 0.04;
    const measure = fs => { g.font = fam.replace('{fs}', fs); g.direction = 'rtl'; let mw = 0, asc = 0, des = 0;
      for (const l of j.lines) { const t = l.replace(/[{}]/g, ''); const m = g.measureText(t); mw = Math.max(mw, m.width); asc = Math.max(asc, m.actualBoundingBoxAscent); des = Math.max(des, m.actualBoundingBoxDescent); }
      const sw = (S.sw || 0) * fs + (S.shadow ? fs * 0.08 : 0); return { mw: mw + sw * 2, asc, des, sw, ih: asc + des + sw * 2 }; };
    let fs = Math.min(H / n * 1.6, j.maxfs || 999), m;
    for (; fs > 5; fs -= 0.5) { m = measure(fs); if (m.mw <= W * (1 - pad) && m.ih <= H / n * (j.vfill || 0.98)) break; }
    m = measure(fs);
    g.font = fam.replace('{fs}', fs); g.direction = 'rtl'; g.textBaseline = 'alphabetic'; g.lineJoin = 'round'; g.miterLimit = 2;
    for (let i = 0; i < n; i++) {
      const slot = H / n, cy = slot * i + slot / 2;
      const by = cy + (m.asc - m.des) / 2;
      const parts = segs(j.lines[i]); const full = parts.map(s => s.t).join('');
      const fw = g.measureText(full).width;
      let xr = j.align === 'right' ? W - m.sw - 1 : j.align === 'left' ? fw + m.sw + 1 : (W + fw) / 2;
      // RTL: أول جزء يبدأ من اليمين
      const draw = (pass) => { let x = xr; for (const s of parts) { const w = g.measureText(s.t).width; g.textAlign = 'right';
          if (pass === 'shadow') { g.fillStyle = S.shadow; g.strokeStyle = S.shadow; g.lineWidth = S.sw * fs * 2; g.strokeText(s.t, x, by + fs * 0.08); g.fillText(s.t, x, by + fs * 0.08); }
          else if (pass === 'stroke') { g.strokeStyle = S.stroke; g.lineWidth = S.sw * fs * 2; g.strokeText(s.t, x, by); }
          else { if (s.hl && j.hl) g.fillStyle = j.hl; else if (S.grad) { const gr = g.createLinearGradient(0, by - m.asc, 0, by + m.des); S.grad.forEach((cl, k) => gr.addColorStop(k / (S.grad.length - 1), cl)); g.fillStyle = gr; } else g.fillStyle = S.fill; g.fillText(s.t, x, by); }
          x -= w; } };
      if (S.shadow) draw('shadow'); if (S.stroke && S.sw) draw('stroke'); draw('fill');
    }
    out[j.id] = c.toDataURL('image/png');
  }
  return out;
}, jobs);
for (const [id, d] of Object.entries(res)) fs.writeFileSync(path.join(outDir, id + '.png'), Buffer.from(d.split(',')[1], 'base64'));
await b.close(); console.log('rendered', Object.keys(res).length);
