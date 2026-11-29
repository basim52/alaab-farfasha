(async function(){
  const res = await fetch('games.json',{cache:'no-cache'}); const data = await res.json();
  const games = data.games.filter(g=>g.ready!==false && (!g.host || (data.hosts||{})[g.host]));
  const cats = [{id:'all',ar:'الجميع'}].concat(data.categories);
  const grid=document.getElementById('grid'), chips=document.getElementById('chips'), q=document.getElementById('q'), empty=document.getElementById('empty');
  const catName = Object.fromEntries(data.categories.map(c=>[c.id,c.ar]));
  let cur = new URLSearchParams(location.search).get('cat') || 'all';
  const norm = s => (s||'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\u064B-\u0652]/g,'');
  function renderChips(){
    chips.innerHTML='';
    for(const c of cats){
      const n = c.id==='all'?games.length:games.filter(g=>g.cat===c.id).length; if(!n) continue;
      const b=document.createElement('button'); b.className='chip'; b.type='button';
      b.setAttribute('aria-pressed', String(cur===c.id)); b.innerHTML=`${c.ar}<span class="n">${n}</span>`;
      b.onclick=()=>{cur=c.id; renderChips(); render();}; chips.appendChild(b);
    }
  }
  function href(g){ return `play.html?g=${encodeURIComponent(g.id)}`; }
  function cover(g){ return g.cover || `games/${g.id}/cover.webp`; }
  function render(){
    const t = norm(q.value.trim());
    const list = games.filter(g=>(cur==='all'||g.cat===cur) && (!t || norm(g.ar+' '+g.desc+' '+(g.original||'')).includes(t)));
    grid.innerHTML = list.map(g=>`<a class="card" href="${href(g)}">
      <img class="cover" src="${cover(g)}" alt="" loading="lazy">
      <span class="play">▶ العب</span>
      <div class="meta"><div class="name">${g.ar}</div>
      <div class="tags"><span class="tag">${catName[g.cat]||''}</span><span class="tag">${g.orientation==='landscape'?'⟷ بالعرض':g.orientation==='both'?'⟲ بالعرض والطول':'↕ بالطول'}</span></div></div></a>`).join('');
    empty.hidden = list.length>0;
  }
  q.addEventListener('input',render);
  renderChips(); render();
  document.getElementById('soon').innerHTML = `<b>${games.length} لعبة جاهزة بالعربي في مكان واحد.</b><br>الألعاب من مشروع OpenGame المفتوح (رخصة Apache-2.0). بعض الألعاب أصلها صيني وتعريبها آلي جزئياً، ونحسّنه أول بأول.`;
})();
