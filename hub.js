(async function(){
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmt = (n) => { n = n || 0; if (n >= 1e6) return (n/1e6).toFixed(n >= 1e7 ? 0 : 1).replace(/\.0$/,'') + ' مليون'; if (n >= 1e4) return Math.round(n/1e3) + ' ألف'; if (n >= 1e3) return (n/1e3).toFixed(1).replace(/\.0$/,'') + ' ألف'; return String(n); };
  const res = await fetch('games.json',{cache:'no-cache'}); const data = await res.json();
  const games = data.games.filter(g=>g.ready!==false && (!g.host || (data.hosts||{})[g.host]));
  const order = new Map(games.map((g,i)=>[g.id,i]));
  const cats = [{id:'all',ar:'الجميع'}].concat(data.categories);
  const grid=$('grid'), chips=$('chips'), q=$('q'), empty=$('empty'), sortSel=$('sort');
  const catName = Object.fromEntries(data.categories.map(c=>[c.id,c.ar]));
  let cur = new URLSearchParams(location.search).get('cat') || 'all';
  let counts = new Map(), liked = new Set();
  const norm = s => (s||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\u064B-\u0652]/g,'');
  $('sGames').textContent = games.length; $('leadCount').textContent = Math.floor((games.length-1)/10)*10;

  // واجهة مروحة الأغلفة في الهيرو
  const cover = (g) => g.cover || `games/${g.id}/cover.webp`;
  const picks = ['tiny-war-commander','makhbaz-haratna','ace-archer-3d'].map(id=>games.find(g=>g.id===id)).filter(Boolean);
  while (picks.length < 3 && games[picks.length]) picks.push(games[picks.length]);
  $('fan').innerHTML = picks.map((g,i)=>`<img class="fc fc${i}" src="${esc(cover(g))}" alt="" loading="eager">`).join('');

  function renderChips(){
    chips.innerHTML='';
    for(const c of cats){
      const n = c.id==='all'?games.length:games.filter(g=>g.cat===c.id).length; if(!n) continue;
      const b=document.createElement('button'); b.className='chip'; b.type='button';
      b.setAttribute('aria-pressed', String(cur===c.id)); b.innerHTML=`${esc(c.ar)}<span class="n">${n}</span>`;
      b.onclick=()=>{cur=c.id; renderChips(); render();}; chips.appendChild(b);
    }
  }
  const href = (g) => `play.html?g=${encodeURIComponent(g.id)}`;
  const orient = (g) => g.orientation==='landscape'?'⟷ بالعرض':g.orientation==='both'?'⟲ بالعرض والطول':'↕ بالطول';
  function stat(g){
    const c = counts.get(g.id) || {}; const on = liked.has(g.id);
    return `<div class="cstat"><span class="views" title="زيارات"><i aria-hidden="true">👁</i><b>${fmt(c.views)}</b><span class="sr">زيارة</span></span>`+
      `<button class="like" type="button" data-id="${esc(g.id)}" aria-pressed="${on}" aria-label="${on?'إلغاء اللايك':'لايك'} لـ ${esc(g.ar)}"><i aria-hidden="true">${on?'❤️':'🤍'}</i><b>${fmt(c.likes)}</b></button></div>`;
  }
  function render(){
    const t = norm(q.value.trim());
    let list = games.filter(g=>(cur==='all'||g.cat===cur) && (!t || norm(g.ar+' '+g.desc+' '+(g.original||'')).includes(t)));
    const s = sortSel.value;
    if (s !== 'default') list = list.slice().sort((a,b)=>((counts.get(b.id)||{})[s]||0)-((counts.get(a.id)||{})[s]||0) || order.get(a.id)-order.get(b.id));
    grid.innerHTML = list.map(g=>`<article class="card" data-id="${esc(g.id)}">
      <a class="cardlink" href="${href(g)}" aria-label="العب ${esc(g.ar)}">
        <img class="cover" src="${esc(cover(g))}" alt="" loading="lazy">
        <span class="play">▶ العب</span>
        <div class="meta"><div class="name">${esc(g.ar)}</div>
        <div class="tags"><span class="tag">${esc(catName[g.cat]||'')}</span><span class="tag">${orient(g)}</span></div></div>
      </a>${stat(g)}</article>`).join('');
    empty.hidden = list.length>0;
  }
  function refreshStats(){
    for (const el of grid.querySelectorAll('.card')) { const g = games.find(x=>x.id===el.dataset.id); const old = el.querySelector('.cstat'); if (g && old) old.outerHTML = stat(g); }
    let likes = 0; counts.forEach(c=>likes += c.likes||0); $('sLikes').textContent = fmt(likes);
  }
  q.addEventListener('input',render);
  sortSel.addEventListener('change',render);
  renderChips(); render();
  $('soon').innerHTML = `<b>${games.length} لعبة جاهزة بالعربي في مكان واحد.</b><br>الألعاب من مشروع OpenGame المفتوح (رخصة Apache-2.0). بعض الألعاب أصلها صيني وتعريبها آلي جزئياً، ونحسّنه أول بأول.`;

  // زر الدخول: دقة موسيقى + نزول للألعاب
  $('enter').addEventListener('click', () => { window.FarfashaSound?.play(); $('games').scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'}); });

  let toastT; function toast(html, ms=3200){ const t=$('toast'); t.innerHTML=html; t.hidden=false; clearTimeout(toastT); toastT=setTimeout(()=>t.hidden=true, ms); }
  window.FarfashaToast = toast;

  // ربط Firebase (لو ما اشتغل، الموقع يكمل عادي)
  const F = await new Promise((ok) => { if (window.Farfasha) return ok(window.Farfasha); window.addEventListener('farfasha:ready', () => ok(window.Farfasha), {once:true}); setTimeout(()=>ok(window.Farfasha||null), 12000); });
  if (!F) { $('signin').hidden = true; $('heroSignin').hidden = true; return; }
  F.countEntry().then(()=>F.siteStats()).then(s=>{ $('sEntries').textContent = fmt(s.entries); });
  F.gameCounts().then(m=>{ counts = m; refreshStats(); if (sortSel.value!=='default') render(); });

  const doSignIn = async () => { try { const u = await F.signIn(); if (u) toast(`هلا ${esc((u.displayName||'').split(' ')[0])}! 🎉 الحين تقدر تعطي لايك`); } catch (e) { console.warn(e); toast('ما زبط تسجيل الدخول، جرّب مرة ثانية 🙏'); } };
  $('signin').addEventListener('click', doSignIn);
  $('heroSignin').addEventListener('click', doSignIn);
  const menu = $('usermenu'), chip = $('userchip');
  chip.addEventListener('click', (e) => { e.stopPropagation(); const open = menu.hidden; menu.hidden = !open; chip.setAttribute('aria-expanded', String(open)); });
  document.addEventListener('click', (e) => { if (!menu.hidden && !menu.contains(e.target)) { menu.hidden = true; chip.setAttribute('aria-expanded','false'); } });
  $('signout').addEventListener('click', async () => { menu.hidden = true; await F.signOut(); toast('سجّلت خروج 👋'); });

  F.onUser(async (u) => {
    if (u) $('toast').hidden = true;
    $('signin').hidden = !!u; chip.hidden = !u; $('heroSignin').hidden = !!u; $('adminLink').hidden = !F.isAdmin(u);
    if (u) {
      $('uname').textContent = (u.displayName || u.email || '').split(' ')[0];
      const ph = $('uphoto'); if (u.photoURL) { ph.src = u.photoURL; ph.hidden = false; } else ph.hidden = true;
      $('uemail').textContent = u.email || '';
    }
    liked = u ? await F.myLikes() : new Set(); refreshStats();
  });

  grid.addEventListener('click', async (e) => {
    const b = e.target.closest('.like'); if (!b) return;
    e.preventDefault();
    if (!F.user) { toast(`سجّل بقوقل عشان تعطي لايك ❤️ <button type="button" class="tbtn" id="tSign">دخول</button>`, 5000); $('tSign').onclick = doSignIn; return; }
    b.disabled = true;
    try { const r = await F.toggleLike(b.dataset.id); liked = await F.myLikes(); counts = await F.gameCounts(); refreshStats(); if (r.liked) grid.querySelector(`.like[data-id="${CSS.escape(b.dataset.id)}"]`)?.classList.add('pop'); }
    catch (err) { console.warn(err); toast('ما انحفظ اللايك، جرّب بعد شوي'); }
    finally { b.disabled = false; }
  });
})();
