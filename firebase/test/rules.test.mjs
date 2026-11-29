import { test, before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { query, where, collectionGroup, doc, setDoc, getDoc, getDocs, collection, increment, writeBatch, serverTimestamp, updateDoc, deleteDoc } from 'firebase/firestore';

let env;
before(async () => {
  env = await initializeTestEnvironment({ projectId: 'demo-farfasha',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 } });
});
after(async () => { await env?.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

const anon = () => env.unauthenticatedContext().firestore();
const user = (uid = 'u1') => env.authenticatedContext(uid, { email: uid + '@x.com', email_verified: true }).firestore();
const admin = () => env.authenticatedContext('boss', { email: 'basim5252@gmail.com', email_verified: true }).firestore();
const seed = (fn) => env.withSecurityRulesDisabled((c) => fn(c.firestore()));

function like(db, uid, gid) {
  const b = writeBatch(db);
  b.set(doc(db, 'games', gid), { likes: increment(1) }, { merge: true });
  b.set(doc(db, 'games', gid, 'likes', uid), { at: serverTimestamp(), uid });
  return b.commit();
}
function unlike(db, uid, gid) {
  const b = writeBatch(db);
  b.set(doc(db, 'games', gid), { likes: increment(-1) }, { merge: true });
  b.delete(doc(db, 'games', gid, 'likes', uid));
  return b.commit();
}

test('site entries: +1 only, anyone; signins need auth', async () => {
  const db = anon();
  await assertSucceeds(setDoc(doc(db, 'stats/site'), { entries: increment(1) }, { merge: true }));
  await assertSucceeds(setDoc(doc(db, 'stats/site'), { entries: increment(1) }, { merge: true }));
  await assertFails(setDoc(doc(db, 'stats/site'), { entries: increment(5) }, { merge: true }));
  await assertFails(setDoc(doc(db, 'stats/site'), { entries: increment(-1) }, { merge: true }));
  await assertFails(setDoc(doc(db, 'stats/site'), { entries: 0 }));
  await assertFails(setDoc(doc(db, 'stats/site'), { signins: increment(1) }, { merge: true }));
  await assertFails(setDoc(doc(db, 'stats/site'), { hack: 1 }, { merge: true }));
  await assertSucceeds(setDoc(doc(user(), 'stats/site'), { signins: increment(1) }, { merge: true }));
  await assertFails(setDoc(doc(user(), 'stats/site'), { signins: increment(1), entries: increment(1) }, { merge: true }));
  const s = await assertSucceeds(getDoc(doc(db, 'stats/site')));
  if (s.data().entries !== 2 || s.data().signins !== 1) throw new Error('bad counts ' + JSON.stringify(s.data()));
});

test('daily: +1 only, valid day id, admin-only read', async () => {
  const db = anon();
  await assertSucceeds(setDoc(doc(db, 'daily/2026-11-29'), { entries: increment(1) }, { merge: true }));
  await assertSucceeds(setDoc(doc(db, 'daily/2026-11-29'), { entries: increment(1) }, { merge: true }));
  await assertFails(setDoc(doc(db, 'daily/2026-11-29'), { entries: increment(3) }, { merge: true }));
  await assertFails(setDoc(doc(db, 'daily/hello'), { entries: increment(1) }, { merge: true }));
  await assertFails(getDoc(doc(db, 'daily/2026-11-29')));
  await assertFails(getDoc(doc(user(), 'daily/2026-11-29')));
  await assertSucceeds(getDocs(collection(admin(), 'daily')));
});

test('users: own record only, admin can list', async () => {
  const db = user('u1');
  const rec = { first: serverTimestamp(), last: serverTimestamp(), visits: 1 };
  await assertSucceeds(setDoc(doc(db, 'users/u1'), rec));
  await assertFails(setDoc(doc(db, 'users/u2'), rec));
  await assertFails(setDoc(doc(anon(), 'users/u3'), rec));
  await assertSucceeds(updateDoc(doc(db, 'users/u1'), { last: serverTimestamp(), visits: increment(1) }));
  await assertFails(updateDoc(doc(db, 'users/u1'), { last: serverTimestamp(), visits: 99 }));
  await assertFails(updateDoc(doc(db, 'users/u1'), { first: serverTimestamp(), last: serverTimestamp(), visits: increment(1) }));
  await assertFails(getDocs(collection(db, 'users')));
  await assertFails(getDoc(doc(user('u2'), 'users/u1')));
  await assertSucceeds(getDoc(doc(db, 'users/u1')));
  await assertSucceeds(getDocs(collection(admin(), 'users')));
  // unverified email with admin address is NOT admin
  const fake = env.authenticatedContext('fake', { email: 'basim5252@gmail.com', email_verified: false }).firestore();
  await assertFails(getDocs(collection(fake, 'users')));
});

test('games: views/plays +1 by anyone, public read', async () => {
  const db = anon();
  await assertSucceeds(setDoc(doc(db, 'games/merge-bakery'), { views: increment(1) }, { merge: true }));
  await assertSucceeds(setDoc(doc(db, 'games/merge-bakery'), { plays: increment(1) }, { merge: true }));
  await assertSucceeds(setDoc(doc(db, 'games/merge-bakery'), { views: increment(1) }, { merge: true }));
  await assertFails(setDoc(doc(db, 'games/merge-bakery'), { views: increment(2) }, { merge: true }));
  await assertFails(setDoc(doc(db, 'games/merge-bakery'), { views: increment(1), plays: increment(1) }, { merge: true }));
  await assertFails(setDoc(doc(db, 'games/merge-bakery'), { likes: increment(1) }, { merge: true }));
  await assertFails(setDoc(doc(db, 'games/Bad_ID!'), { views: increment(1) }, { merge: true }));
  await assertFails(setDoc(doc(db, 'games/new-one'), { views: 50 }));
  const s = await assertSucceeds(getDoc(doc(db, 'games/merge-bakery')));
  if (s.data().views !== 2 || s.data().plays !== 1) throw new Error('bad ' + JSON.stringify(s.data()));
  await assertSucceeds(getDocs(collection(db, 'games')));
});

test('likes: one per uid, toggle, counter consistent', async () => {
  const a = user('a'), b = user('b');
  await assertFails(like(anon(), 'x', 'g1'));
  await assertSucceeds(like(a, 'a', 'g1'));            // creates game doc with likes 1
  await assertFails(like(a, 'a', 'g1'));               // double like
  await assertSucceeds(like(b, 'b', 'g1'));
  await assertFails(like(a, 'b', 'g1'));               // spoof other uid
  { const bb = writeBatch(b); bb.set(doc(b, 'games/g9'), { likes: increment(1) }, { merge: true });
    bb.set(doc(b, 'games/g9/likes/b'), { at: serverTimestamp(), uid: 'a' }); await assertFails(bb.commit()); } // wrong uid field
  await assertFails(setDoc(doc(a, 'games/g1'), { likes: increment(1) }, { merge: true })); // counter w/o like doc
  await assertFails(setDoc(doc(a, 'games/g1/likes/a2'), { at: serverTimestamp() }));
  await assertFails(deleteDoc(doc(a, 'games/g1/likes/a')));                             // like doc w/o counter
  await assertFails(unlike(a, 'b', 'g1'));             // remove someone else's like
  await assertSucceeds(unlike(a, 'a', 'g1'));
  await assertFails(unlike(a, 'a', 'g1'));             // can't unlike twice
  await assertSucceeds(like(a, 'a', 'g1'));            // toggle back
  await assertSucceeds(getDoc(doc(a, 'games/g1/likes/a')));
  await assertFails(getDoc(doc(a, 'games/g1/likes/b')));
  await assertFails(getDocs(collection(a, 'games/g1/likes')));
  await assertSucceeds(getDocs(query(collectionGroup(a, 'likes'), where('uid', '==', 'a'))));
  await assertFails(getDocs(query(collectionGroup(a, 'likes'), where('uid', '==', 'b'))));
  await assertFails(getDocs(collectionGroup(a, 'likes')));
  await assertFails(getDocs(query(collectionGroup(anon(), 'likes'), where('uid', '==', 'a'))));
  const s = await getDoc(doc(anon(), 'games/g1'));
  if (s.data().likes !== 2) throw new Error('likes ' + s.data().likes);
  // existing views kept while liking
  await seed((db) => setDoc(doc(db, 'games/g2'), { views: 7, plays: 3 }));
  await assertSucceeds(like(b, 'b', 'g2'));
  const s2 = await getDoc(doc(anon(), 'games/g2'));
  if (s2.data().likes !== 1 || s2.data().views !== 7) throw new Error('g2 ' + JSON.stringify(s2.data()));
});
