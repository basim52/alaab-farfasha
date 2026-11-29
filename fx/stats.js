// ألعاب فرفشة: تسجيل الدخول بقوقل + العدادات (Firestore).
// لو فشل تحميل Firebase، الموقع يشتغل عادي بدون أرقام.
import { firebaseConfig, ADMIN_EMAILS } from './firebase-config.js';
const V = '13.4.0', CDN = `https://www.gstatic.com/firebasejs/${V}`;
// وضع المحاكي للاختبار المحلي فقط (localhost)، ما يشتغل على الموقع الحقيقي
const LOCAL = ['127.0.0.1', 'localhost'].includes(location.hostname);
if (LOCAL && new URLSearchParams(location.search).has('emu')) sessionStorage.setItem('farfasha-emu', '1');
const EMU = LOCAL && sessionStorage.getItem('farfasha-emu') === '1';

const [{ initializeApp }, A, F] = await Promise.all([
  import(`${CDN}/firebase-app.js`), import(`${CDN}/firebase-auth.js`), import(`${CDN}/firebase-firestore.js`)]);

const app = initializeApp(EMU ? { ...firebaseConfig, projectId: 'demo-farfasha', apiKey: 'demo-key' } : firebaseConfig);
const auth = A.getAuth(app);
const db = F.getFirestore(app);
if (EMU) { A.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true }); F.connectFirestoreEmulator(db, '127.0.0.1', 8080); }
auth.languageCode = 'ar';
A.setPersistence(auth, A.browserLocalPersistence).catch(() => {});
const { doc, setDoc, getDoc, getDocs, collection, collectionGroup, query, where, increment, writeBatch, serverTimestamp, getCountFromServer } = F;

const once = (key) => { const k = 'ff1:' + key; if (sessionStorage.getItem(k)) return false; sessionStorage.setItem(k, '1'); return true; };
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const quiet = (p) => p.catch((e) => { console.warn('[farfasha]', e.code || e.message); return null; });
const isAdmin = (u) => !!u && u.emailVerified && ADMIN_EMAILS.includes(u.email);

let user = null; const userCbs = new Set();
let myLikes = null; // Set of game ids
const authReady = new Promise((res) => {
  A.onAuthStateChanged(auth, async (u) => {
    user = u; myLikes = null;
    if (u && once('user:' + u.uid)) await touchUser(u);
    userCbs.forEach((cb) => { try { cb(u); } catch (e) { console.error(e); } });
    res();
  });
});
A.getRedirectResult(auth).then((r) => { if (r?.user) quiet(setDoc(doc(db, 'stats/site'), { signins: increment(1) }, { merge: true })); }).catch(() => {});

async function touchUser(u) {
  const ref = doc(db, 'users', u.uid);
  const snap = await quiet(getDoc(ref));
  if (snap === null) return;
  if (snap.exists()) await quiet(setDoc(ref, { first: snap.data().first, last: serverTimestamp(), visits: increment(1) }));
  else await quiet(setDoc(ref, { first: serverTimestamp(), last: serverTimestamp(), visits: 1 }));
}

const COUNTS_KEY = 'ff-counts-v1', TTL = 5 * 60 * 1000;
let countsCache = null;
function saveCounts() { try { localStorage.setItem(COUNTS_KEY, JSON.stringify({ t: Date.now(), m: [...countsCache] })); } catch (e) {} }
function bump(id, field, d) {
  if (!countsCache) return;
  const c = countsCache.get(id) || { views: 0, plays: 0, likes: 0 };
  c[field] = Math.max(0, (c[field] || 0) + d); countsCache.set(id, c); saveCounts();
}

const api = {
  emu: EMU, auth, db,
  get user() { return user; },
  isAdmin,
  ready: authReady,
  onUser(cb) { userCbs.add(cb); authReady.then(() => cb(user)); return () => userCbs.delete(cb); },
  async signIn() {
    const p = new A.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    try { await A.signInWithPopup(auth, p); }
    catch (e) {
      if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/web-storage-unsupported'].includes(e.code)) return A.signInWithRedirect(auth, p);
      if (e.code === 'auth/popup-closed-by-user' || e.code === 'auth/cancelled-popup-request') return null;
      throw e;
    }
    await quiet(setDoc(doc(db, 'stats/site'), { signins: increment(1) }, { merge: true }));
    return auth.currentUser;
  },
  signOut() { return A.signOut(auth); },

  async countEntry() {
    if (!once('entry')) return;
    await Promise.all([
      quiet(setDoc(doc(db, 'stats/site'), { entries: increment(1) }, { merge: true })),
      quiet(setDoc(doc(db, 'daily', today()), { entries: increment(1) }, { merge: true }))]);
  },
  async countView(id) { if (once('view:' + id)) { bump(id, 'views', 1); await quiet(setDoc(doc(db, 'games', id), { views: increment(1) }, { merge: true })); } },
  async countPlay(id) { if (once('play:' + id)) { bump(id, 'plays', 1); await quiet(setDoc(doc(db, 'games', id), { plays: increment(1) }, { merge: true })); } },

  async siteStats() { const s = await quiet(F.getDocFromServer(doc(db, 'stats/site'))); return s?.exists() ? s.data() : { entries: 0, signins: 0 }; },
  async gameCounts(force) {
    if (!force && !countsCache) {
      try { const c = JSON.parse(localStorage.getItem(COUNTS_KEY) || 'null'); if (c && Date.now() - c.t < TTL) countsCache = new Map(c.m); } catch (e) {}
    }
    if (force || !countsCache) {
      const snap = await quiet(F.getDocsFromServer(collection(db, 'games')));
      if (snap) { countsCache = new Map(); snap.forEach((d) => countsCache.set(d.id, { views: 0, plays: 0, likes: 0, ...d.data() })); saveCounts(); }
    }
    return countsCache || new Map();
  },
  async gameCount(id) {
    const d = await quiet(F.getDocFromServer(doc(db, 'games', id)));
    const c = { views: 0, plays: 0, likes: 0, ...(d?.exists() ? d.data() : {}) };
    if (d) { if (!countsCache) countsCache = new Map(); countsCache.set(id, c); saveCounts(); }
    return c;
  },
  async myLikes() {
    await authReady;
    if (!user) return new Set();
    if (myLikes) return myLikes;
    const snap = await quiet(getDocs(query(collectionGroup(db, 'likes'), where('uid', '==', user.uid))));
    myLikes = new Set(snap ? snap.docs.map((d) => d.ref.parent.parent.id) : []);
    return myLikes;
  },
  async toggleLike(id) {
    if (!user) throw Object.assign(new Error('signin-required'), { code: 'signin-required' });
    const liked = (await api.myLikes()).has(id);
    const b = writeBatch(db);
    b.set(doc(db, 'games', id), { likes: increment(liked ? -1 : 1) }, { merge: true });
    if (liked) b.delete(doc(db, 'games', id, 'likes', user.uid));
    else b.set(doc(db, 'games', id, 'likes', user.uid), { at: serverTimestamp(), uid: user.uid });
    await b.commit();
    if (liked) myLikes.delete(id); else myLikes.add(id);
    bump(id, 'likes', liked ? -1 : 1);
    return { liked: !liked, likes: (countsCache?.get(id) || {}).likes || 0 };
  },

  // لوحة الإحصائيات (للمالك فقط حسب القواعد)
  async adminStats(days = 14) {
    const site = await api.siteStats();
    const from = new Date(Date.now() - (days - 1) * 864e5).toLocaleDateString('en-CA', { timeZone: 'Asia/Riyadh' });
    const dsnap = await getDocs(query(collection(db, 'daily'), where(F.documentId(), '>=', from)));
    const daily = dsnap.docs.map((d) => ({ day: d.id, entries: d.data().entries || 0 })).sort((a, b) => a.day.localeCompare(b.day));
    const usersCol = collection(db, 'users');
    const start = new Date(today() + 'T00:00:00+03:00');
    const [uAll, uToday, uNew] = await Promise.all([
      getCountFromServer(usersCol),
      getCountFromServer(query(usersCol, where('last', '>=', start))),
      getCountFromServer(query(usersCol, where('first', '>=', start)))]);
    const games = await api.gameCounts(true);
    return { site, daily, today: today(), users: { total: uAll.data().count, activeToday: uToday.data().count, newToday: uNew.data().count }, games };
  },
};
if (EMU) api._testSignIn = (email, name = 'لاعب تجريبي') =>
  A.signInWithCredential(auth, A.GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true, name })))
    .then(() => quiet(setDoc(doc(db, 'stats/site'), { signins: increment(1) }, { merge: true })));

window.Farfasha = api;
window.dispatchEvent(new Event('farfasha:ready'));
export default api;
