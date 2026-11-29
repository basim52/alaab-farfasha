// دقة الدخول: تشتغل مع أول لمسة أو زر «ادخل» (المتصفحات تمنع التشغيل التلقائي)، والكتم محفوظ.
(function () {
  const KEY = 'farfasha-muted';
  const a = new Audio();
  a.src = 'audio/intro-sting.mp3';
  a.preload = 'auto'; a.volume = 0.7;
  let played = sessionStorage.getItem('ff-sting') === '1';
  const S = {
    get muted() { return localStorage.getItem(KEY) === '1'; },
    set muted(v) { localStorage.setItem(KEY, v ? '1' : '0'); if (v) a.pause(); S.sync(); },
    toggle() { S.muted = !S.muted; return S.muted; },
    play(force) {
      if (S.muted || (played && !force)) return Promise.resolve(false);
      played = true; sessionStorage.setItem('ff-sting', '1');
      try { a.currentTime = 0; } catch (e) {}
      return a.play().then(() => true).catch(() => { played = false; sessionStorage.removeItem('ff-sting'); return false; });
    },
    sync() {
      const b = document.getElementById('mute'); if (!b) return;
      b.textContent = S.muted ? '🔇' : '🔊';
      b.setAttribute('aria-pressed', String(S.muted));
      b.setAttribute('aria-label', S.muted ? 'تشغيل الصوت' : 'كتم الصوت');
    },
    audio: a,
  };
  window.FarfashaSound = S;
  const first = () => { S.play(); };
  document.addEventListener('pointerdown', first, { once: true, capture: true });
  document.addEventListener('keydown', first, { once: true, capture: true });
  document.addEventListener('DOMContentLoaded', () => {
    S.sync();
    const b = document.getElementById('mute');
    if (b) b.addEventListener('click', (e) => { e.stopPropagation(); const m = S.toggle(); if (!m) S.play(true); });
  });
})();
