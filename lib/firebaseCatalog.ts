'use client';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, onSnapshot, doc, runTransaction } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useEffect, useState } from 'react';
import { cleanLegacyGuide, duplicateCandidates, sortGames } from './gameCatalog';
import { loadStaffGames, STAFF_STORAGE_KEY } from './waroxStore';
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
  if (!isProduction()) {
   const refreshPreview = () => setGames(sortGames(loadStaffGames(baseline)));
   refreshPreview();
   setStatus('preview');
   const onStorage = (event: StorageEvent) => {
    if (event.key === STAFF_STORAGE_KEY || event.key === null) refreshPreview();
   };
   window.addEventListener('storage', onStorage);
   return () => window.removeEventListener('storage', onStorage);
  }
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
export async function writeChanges(previous: Game[], next: Game[], migrateMediaFor?: string) {
 if (!isProduction() || auth.currentUser?.uid !== staffUid) throw Error('Unauthorized');
 const old = new Map(previous.map(g => [g.id,g]));
 const changed = next.filter(g => JSON.stringify(g) !== JSON.stringify(old.get(g.id)));
 if (changed.length === 0 && migrateMediaFor) {
  const candidate = next.find(g=>g.id===migrateMediaFor);
  if (candidate) changed.push(candidate);
 }
 if (changed.length !== 1) throw Error('Only one game can be edited at a time');
 const g = changed[0];
 if (!/^BG\d+$/.test(g.id) || !g.name.trim() || !Number.isInteger(g.lo) || !Number.isInteger(g.hi) || g.lo < 1 || g.hi < g.lo) throw Error('Invalid game data');
 if (duplicateCandidates(next.filter(x => x.id !== g.id),g).length) throw Error('ชื่อเกมซ้ำในรุ่นและภาคเดียวกัน');
 const mediaPrepared = migrateMediaFor === g.id ? await prepareGameMedia(g) : g;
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
  const prepared = { ...mediaPrepared, guideRevision: g.guideRevision || 1 };
  tx.set(ref,JSON.parse(JSON.stringify(prepared)));
 });
}
export async function createGame(candidate: Game, catalog: Game[]) {
 if (!isProduction() || auth.currentUser?.uid !== staffUid) throw Error('Unauthorized');
 if (!candidate.name.trim() || !Number.isInteger(candidate.lo) || !Number.isInteger(candidate.hi) || candidate.lo < 1 || candidate.hi < candidate.lo) throw Error('Invalid game data');
 const matches = duplicateCandidates(catalog,candidate);
 if (matches.length) throw Error(`อาจซ้ำกับ ${matches.map(g=>g.name).join(', ')}`);
 const maxId = Math.max(204,...catalog.map(g => Number(/^BG(\d+)$/.exec(g.id)?.[1] || 0)));
 const id = candidate.id;
 if (!/^BG\d+$/.test(id) || Number(id.slice(2)) <= maxId) throw Error('รหัสเกมถูกใช้แล้ว กรุณาเปิดเพิ่มเกมใหม่');
 const prepared = await prepareGameMedia(candidate);
 return runTransaction(db, async tx => {
  const gameRef = doc(db,'games',id);
  if ((await tx.get(gameRef)).exists()) throw Error('รหัสเกมถูกใช้แล้ว กรุณาเปิดเพิ่มเกมใหม่');
  tx.set(gameRef,JSON.parse(JSON.stringify({...prepared,id,reviewed:false,guideRevision:1})));
  return id;
 });
}

export async function uploadGameFile(id: string, file: Blob, kind: 'cover'|'banner'|'setup'|'video') {
 if (!isProduction() || auth.currentUser?.uid !== staffUid) throw Error('Unauthorized');
 if (!/^BG\d+$/.test(id)) throw Error('รหัสเกมไม่ถูกต้อง');
 const image = kind !== 'video';
 if (!(image ? ['image/jpeg','image/png','image/webp'] : ['video/mp4','video/webm']).includes(file.type)) throw Error('ประเภทไฟล์ไม่รองรับ');
 if (file.size > (image ? 8 : 50) * 1024 * 1024) throw Error('ไฟล์ใหญ่เกินกำหนด');
 const ext: Record<string,string> = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm'};
 const path = `games/${id}/${kind}/${crypto.randomUUID()}.${ext[file.type]}`;
 const target = ref(storage,path);
 await uploadBytes(target,file,{contentType:file.type});
 return getDownloadURL(target);
}

// Existing URL paths are untouched. Inline legacy media is migrated only when
// a staff member explicitly saves a game; failed uploads never change its record.
async function prepareGameMedia(game: Game): Promise<Game> {
 const next = {...game};
 async function convert(value: string, kind: 'cover'|'banner'|'setup') {
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(value)) return value;
  const blob = await (await fetch(value)).blob();
  return uploadGameFile(game.id,blob,kind);
 }
 if (next.cover) next.cover = await convert(next.cover,'cover');
 if (next.banner) next.banner = await convert(next.banner,'banner');
 if (next.setupImages) {
  const images: string[] = [];
  for (const image of next.setupImages) images.push(await convert(image,'setup'));
  next.setupImages = images;
 }
 if (new TextEncoder().encode(JSON.stringify(next)).length > 800_000) throw Error('ข้อมูลเกมใหญ่เกินกำหนด');
 return next;
}

export function subscribeSiteConfig(onValue:(value:Record<string,unknown>|null, revision:number)=>void, onError:(error:Error)=>void) {
 return onSnapshot(doc(db,'siteConfig','banners'),{includeMetadataChanges:true},snap=>{
  if (snap.metadata.fromCache) return;
  const value = snap.data();
  onValue(value?.banners ?? null, value?.revision ?? 0);
 },onError);
}
export async function publishSiteConfig(banners:Record<string,unknown>, expectedRevision:number) {
 if (!isProduction() || auth.currentUser?.uid !== staffUid) throw Error('ไม่มีสิทธิ์เผยแพร่');
 const next = {...banners};
 const keys = ['homeHero','libraryBanner','finderBanner','homeIconSearch','homeIconLibrary','homeIconQuiz','homeIconAbout','homeStoreArt','finderQuickArt','finderQuizArt','finderRandomArt'];
 for (const key of keys) {
  const value = next[key];
  if (typeof value !== 'string') continue;
  if (value.startsWith('data:')) {
   if (!/^data:image\/(jpeg|png|webp);base64,/.test(value)) throw Error('ไฟล์รูปแบบเดิมไม่รองรับ');
   const blob = await (await fetch(value)).blob();
   if (blob.size > 8 * 1024 * 1024) throw Error('รูปใหญ่เกิน 8 MB');
   const extension = blob.type === 'image/png' ? 'png' : blob.type === 'image/jpeg' ? 'jpg' : 'webp';
   const target = ref(storage,`site-banners/${key}/${crypto.randomUUID()}.${extension}`);
   await uploadBytes(target,blob,{contentType:blob.type});
   next[key] = await getDownloadURL(target);
  }
 }
 if (new TextEncoder().encode(JSON.stringify(next)).length > 100_000) throw Error('ข้อมูลการตั้งค่ามีขนาดใหญ่เกินกำหนด');
 await runTransaction(db, async tx => {
  const target=doc(db,'siteConfig','banners');
  const current=await tx.get(target);
  if ((current.data()?.revision ?? 0) !== expectedRevision) throw Error('มีการแก้ไขจากเครื่องอื่น กรุณาโหลดค่าล่าสุดก่อนเผยแพร่');
  tx.set(target,{banners:next,revision:expectedRevision+1});
 });
 return next;
}
