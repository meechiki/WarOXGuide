'use client';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, doc, runTransaction } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useEffect, useState } from 'react';
import { cleanLegacyGuide, duplicateCandidates, sortGames } from './gameCatalog';
import type { Game } from '../components/GameCard';
export const staffUid = '87iEjFYtHnZlNAczcJvwqBYqWaF3';
export function isProduction() { return typeof window !== 'undefined' && ['warox-guide.web.app', 'warox-guide.firebaseapp.com'].includes(location.hostname); }
const app = getApps().length ? getApp() : initializeApp({ apiKey:'AIzaSyDzGbyCWfmJCvqxCxo50krrW-GQvB3fER4', authDomain:'warox-guide.firebaseapp.com', projectId:'warox-guide', storageBucket:'warox-guide.firebasestorage.app', appId:'1:1082608590385:web:0dab31fa3ecf5558f47f10' });
export const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
export function useCatalog(baseline: Game[]) {
 const [games, setGames] = useState(() => sortGames(baseline));
 const [status, setStatus] = useState<'loading'|'ready'|'error'|'preview'>('loading');
 useEffect(() => {
  if (!isProduction()) { setStatus('preview'); return; }
  const ids = new Set(baseline.map(g => g.id));
  return onSnapshot(collection(db,'games'), { includeMetadataChanges:true }, snap => {
   const merged = new Map(baseline.map(g => [g.id,g]));
   snap.forEach(d => { const g = d.data() as Game; if (g.id === d.id) merged.set(g.id, cleanLegacyGuide(g,ids)); });
   setGames(sortGames([...merged.values()]));
   setStatus(snap.metadata.fromCache ? 'loading' : 'ready');
  }, () => setStatus('error'));
 }, [baseline]);
 return { games, status };
}
export async function writeChanges(previous: Game[], next: Game[]) {
 if (!isProduction() || auth.currentUser?.uid !== staffUid) throw Error('Unauthorized');
 const old = new Map(previous.map(g => [g.id,g]));
 const changed = next.filter(g => JSON.stringify(g) !== JSON.stringify(old.get(g.id)));
 if (changed.length !== 1) throw Error('Only one game can be edited at a time');
 const g = changed[0];
 if (!/^BG\d+$/.test(g.id) || !g.name.trim() || !Number.isInteger(g.lo) || !Number.isInteger(g.hi) || g.lo < 1 || g.hi < g.lo) throw Error('Invalid game data');
 if (duplicateCandidates(next.filter(x => x.id !== g.id),g).length) throw Error('ชื่อเกมซ้ำในรุ่นและภาคเดียวกัน');
 await runTransaction(db, async tx => {
  const ref = doc(db,'games',g.id);
  const snap = await tx.get(ref);
  const before = old.get(g.id);
  if (snap.exists()) {
   if (!before || before.deletedAt) throw Error('Game ID is already reserved');
   const current = snap.data() as Game;
   // Compare the visible baseline with the current server record, including old guide fields.
   const normalized = cleanLegacyGuide(current,new Set(previous.filter(x => /^BG(?:0\d\d|1\d\d|20[0-4])$/.test(x.id)).map(x => x.id)));
   if (Object.keys({...normalized,...before}).some(k => JSON.stringify((normalized as Record<string,unknown>)[k]) !== JSON.stringify((before as Record<string,unknown>)[k]))) throw Error('Game changed; reload and retry');
  } else if (before && !before.id.startsWith('BG')) throw Error('Invalid game');
  const prepared = { ...g, guideRevision: g.guideRevision || 1 };
  tx.set(ref,JSON.parse(JSON.stringify(prepared)));
 });
}
export async function createGame(candidate: Game, catalog: Game[]) {
 if (!isProduction() || auth.currentUser?.uid !== staffUid) throw Error('Unauthorized');
 return runTransaction(db, async tx => {
  const counter = doc(db,'metadata','gameIds');
  const counterSnap = await tx.get(counter);
  const all = await Promise.all(catalog.map(g => tx.get(doc(db,'games',g.id))));
  const live = catalog.map((g,i) => all[i].exists() ? all[i].data() as Game : g);
  const matches = duplicateCandidates(live,candidate);
  if (matches.length) throw Error(`อาจซ้ำกับ ${matches.map(g=>g.name).join(', ')}`);
  const maxId = Math.max(204,...live.map(g => Number(/^BG(\d+)$/.exec(g.id)?.[1] || 0)),Number(counterSnap.data()?.lastId || 0));
  const id = `BG${String(maxId+1).padStart(3,'0')}`;
  const gameRef = doc(db,'games',id);
  const existing = await tx.get(gameRef);
  if (existing.exists()) throw Error('รหัสถูกใช้แล้ว กรุณาลองใหม่');
  tx.set(counter,{lastId:maxId+1});
  tx.set(gameRef,JSON.parse(JSON.stringify({...candidate,id,reviewed:false,guideRevision:1})));
  return id;
 });
}
export async function uploadGameFile(id: string, file: File, kind: 'cover'|'setup'|'video') {
 if (!isProduction() || auth.currentUser?.uid !== staffUid) throw Error('Unauthorized');
 const image = kind !== 'video';
 if (!(image ? ['image/jpeg','image/png','image/webp'] : ['video/mp4','video/webm']).includes(file.type)) throw Error('ประเภทไฟล์ไม่รองรับ');
 if (file.size > (image ? 8 : 50) * 1024 * 1024) throw Error('ไฟล์ใหญ่เกินกำหนด');
 const ext: Record<string,string> = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm'};
 const path = `games/${id}/${kind}/${crypto.randomUUID()}.${ext[file.type]}`;
 const target = ref(storage,path);
 await uploadBytes(target,file,{contentType:file.type});
 return getDownloadURL(target);
}
