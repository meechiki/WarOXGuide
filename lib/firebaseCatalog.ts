'use client';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, onSnapshot, doc, runTransaction, getDocFromCache, increment, query, orderBy, limit, where, Timestamp, serverTimestamp, type Transaction, type Query, type QuerySnapshot, type DocumentReference, type DocumentSnapshot } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useEffect, useRef, useState } from 'react';
import { cleanLegacyGuide, duplicateCandidates, sortGames } from './gameCatalog';
import { loadStaffGames, STAFF_STORAGE_KEY } from './waroxStore';
import { MAX_IMAGE_DATA_LENGTH, prepareSmartImage, type ImageKind } from './prepareGameImage';
import type { Game } from '../components/GameCard';
export const staffUid = '87iEjFYtHnZlNAczcJvwqBYqWaF3';
export function isProduction() { return typeof window !== 'undefined' && ['warox-guide.web.app', 'warox-guide.firebaseapp.com'].includes(location.hostname); }
const app = getApps().length ? getApp() : initializeApp({ apiKey:'AIzaSyDzGbyCWfmJCvqxCxo50krrW-GQvB3fER4', authDomain:'warox-guide.firebaseapp.com', projectId:'warox-guide', storageBucket:'warox-guide.firebasestorage.app', appId:'1:1082608590385:web:0dab31fa3ecf5558f47f10' });
export const auth = getAuth(app);
// Public catalogue and immutable image documents can be cached across tabs.
function createFirestore(){
 if(typeof window==='undefined')return getFirestore(app);
 try{
  return initializeFirestore(app,{localCache:persistentLocalCache({
   tabManager:persistentMultipleTabManager(),cacheSizeBytes:40*1024*1024
  })});
 }catch{return getFirestore(app);}
}
const db=createFirestore();
export const CONNECT_TIMEOUT_MS=12_000;
export function firebaseConnectionMessage(code:string){
 if(code==='cooldown')return 'พักการเชื่อมต่อชั่วคราวเพื่อลดการอ่านซ้ำ กรุณาตรวจ Firebase Usage แล้วลองใหม่ภายหลัง';
 if(code==='resource-exhausted')return 'Firestore ใช้โควตาเกินกำหนด กรุณาตรวจ Firebase Usage ก่อนลองใหม่';
 if(code==='permission-denied')return 'Firestore ปฏิเสธสิทธิ์เข้าถึง กรุณาตรวจสอบบัญชีและ Firestore Rules';
 if(code==='timeout'||code==='unavailable')return 'ยังติดต่อ Firestore ไม่สำเร็จ อาจติดข้อจำกัดโควตาหรือเครือข่าย กำลังแสดงข้อมูลสำรอง';
 return code ? `เชื่อมต่อ Firestore ไม่สำเร็จ (${code})` : 'กำลังซิงก์ฐานข้อมูล…';
}

// One-shot server snapshots: unsubscribe on success, terminal error or deadline.
// A Firestore listener that is left alive can retry indefinitely when quota is exhausted.
const PUBLIC_CHECK_MS=5*60_000;
const STAFF_CHECK_MS=2*60_000;
const FULL_REFRESH_MS=60*60_000;
const BACKOFF_KEY='warox-cloud-backoff-v1';
let backoffUntil=0;
function codedError(code:string){return Object.assign(new Error(firebaseConnectionMessage(code)),{code});}
function errorCode(error:unknown){return (error as {code?:string})?.code||'unavailable';}
function currentBackoff(){
 try{backoffUntil=Math.max(backoffUntil,Number(localStorage.getItem(BACKOFF_KEY))||0);}catch{}
 return backoffUntil;
}
function pauseCloud(code:string){
 if(!['resource-exhausted','timeout','unavailable'].includes(code))return;
 backoffUntil=Math.max(currentBackoff(),Date.now()+(code==='resource-exhausted'?30:2)*60_000);
 try{localStorage.setItem(BACKOFF_KEY,String(backoffUntil));}catch{}
}
function confirmedRead<T extends {metadata:{fromCache:boolean;hasPendingWrites:boolean}}>(
 listen:(next:(snap:T)=>void,fail:(error:Error)=>void)=>()=>void
):Promise<T>{
 if(currentBackoff()>Date.now())return Promise.reject(codedError('cooldown'));
 return new Promise((resolve,reject)=>{
  let stop=()=>{};
  let settled=false;
  const finish=(error?:Error,snap?:T)=>{
   if(settled)return;settled=true;clearTimeout(timer);stop();
   if(error){pauseCloud(errorCode(error));reject(error);}else resolve(snap!);
  };
  const timer=setTimeout(()=>finish(codedError('timeout')),CONNECT_TIMEOUT_MS);
  try{
   stop=listen(snap=>{if(!snap.metadata.fromCache&&!snap.metadata.hasPendingWrites)finish(undefined,snap);},finish);
   if(settled)stop();
  }catch(error){finish(error as Error);}
 });
}
function readQuery<T>(target:Query<T>){
 return confirmedRead<QuerySnapshot<T>>((next,fail)=>onSnapshot(target,{includeMetadataChanges:true},next,fail));
}
function readDocument<T>(target:DocumentReference<T>){
 return confirmedRead<DocumentSnapshot<T>>((next,fail)=>onSnapshot(target,{includeMetadataChanges:true},next,fail));
}

// Store a complete confirmed snapshot, not a potentially incomplete SDK cache.
type CatalogCache={records:Game[];payloadBytes:number;version:string;fullAt:number;checkedAt:number};
let memoryCatalog:CatalogCache|undefined;
function cacheDb():Promise<IDBDatabase>{
 return new Promise((resolve,reject)=>{
  const request=indexedDB.open('warox-confirmed-catalog-v1',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('cache');
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error);
  request.onblocked=()=>reject(Error('Cache blocked'));
 });
}
async function cachedCatalog():Promise<CatalogCache|undefined>{
 try{
  const database=await cacheDb();
  try{
   const stored=await new Promise<CatalogCache|undefined>((resolve,reject)=>{
    const req=database.transaction('cache','readonly').objectStore('cache').get('catalog');
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
   });
   if(stored&&Array.isArray(stored.records)&&(!memoryCatalog||stored.checkedAt>memoryCatalog.checkedAt))memoryCatalog=stored;
  }finally{database.close();}
 }catch{}
 return memoryCatalog;
}
async function saveCatalog(value:CatalogCache){
 memoryCatalog=value;
 try{
  const database=await cacheDb();
  try{
   await new Promise<void>((resolve,reject)=>{
    const tx=database.transaction('cache','readwrite');
    tx.objectStore('cache').put(value,'catalog');tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
   });
  }finally{database.close();}
 }catch{}
}
function gameRecord(value:Record<string,unknown>):Game{
 const {catalogUpdatedAt:_updated,catalogVersion:_version,...game}=value;
 return game as Game;
}
async function latestCatalogVersion(){
 const snapshot=await readQuery(query(collection(db,'games'),orderBy('catalogUpdatedAt','desc'),limit(1)));
 const latest=snapshot.docs[0];
 const timestamp=latest?.data()?.catalogUpdatedAt;
 return latest?JSON.stringify([latest.id,timestamp?.seconds,timestamp?.nanoseconds,latest.data().catalogVersion]):'legacy';
}
let catalogPending:Promise<CatalogCache>|undefined;
async function refreshCatalog(force:boolean,staff:boolean,full=false):Promise<CatalogCache>{
 if(catalogPending){if(!force)return catalogPending;try{await catalogPending;}catch{}}
 const work=async()=>{
  const cached=await cachedCatalog();
  const now=Date.now();
  if(!force&&cached&&now-cached.checkedAt<(staff?STAFF_CHECK_MS:PUBLIC_CHECK_MS))return cached;
  // Old clients don't write the version field; hourly reconciliation catches those edits.
  const version=await latestCatalogVersion();
  if(!full&&cached&&version===cached.version&&now-cached.fullAt<FULL_REFRESH_MS){
   const next={...cached,checkedAt:now};await saveCatalog(next);return next;
  }
  // Versioned writes can be fetched as a delta, including soft-deleted games.
  // Periodic full reads also catch updates from older clients lacking the marker.
  let since:Timestamp|undefined;
  if(!full&&cached&&cached.version!=='legacy'&&version!=='legacy'&&now-cached.fullAt<FULL_REFRESH_MS){
   try{
    const [,seconds,nanoseconds]=JSON.parse(cached.version);
    if(Number.isInteger(seconds)&&Number.isInteger(nanoseconds))since=new Timestamp(seconds,nanoseconds);
   }catch{}
  }
  const target=since?query(collection(db,'games'),where('catalogUpdatedAt','>=',since)):collection(db,'games');
  const snap=await readQuery(target);
  const merged=new Map((since?cached?.records??[]:[]).map(game=>[game.id,game]));
  snap.forEach(d=>{
   const game=gameRecord(d.data());
   if(game.id===d.id)merged.set(game.id,game);
  });
  const records=[...merged.values()];
  const payloadBytes=records.reduce((sum,game)=>sum+jsonBytes(game),0);
  const next={records,payloadBytes,version,fullAt:since?cached!.fullAt:now,checkedAt:now};
  await saveCatalog(next);
  return next;
 };
 // Serialize cold loads across tabs when Web Locks is available.
 const promise:Promise<CatalogCache>=typeof navigator!=='undefined'&&navigator.locks
  ?Promise.resolve(navigator.locks.request('warox-catalog-read',work)):work();
 catalogPending=promise;
 try{return await promise;}finally{if(catalogPending===promise)catalogPending=undefined;}
}
function invalidateCatalog(){if(typeof window!=='undefined')window.dispatchEvent(new Event('warox-catalog-written'));}
export function useCatalog(baseline: Game[], measurePayload = false, enabled=true) {
 const [games,setGames]=useState(()=>sortGames(baseline));
 const [status,setStatus]=useState<'loading'|'ready'|'error'|'preview'>('loading');
 const [cloudPayloadBytes,setCloudPayloadBytes]=useState<number|null>(null);
 const [connectionError,setConnectionError]=useState('');
 const refreshRef=useRef<()=>void>(()=>{});
 useEffect(()=>{
  if(!isProduction()){
   const refresh=()=>setGames(sortGames(loadStaffGames(baseline)));
   refresh();setStatus('preview');
   const onStorage=(event:StorageEvent)=>{if(event.key===STAFF_STORAGE_KEY||event.key===null)refresh();};
   window.addEventListener('storage',onStorage);
   return()=>window.removeEventListener('storage',onStorage);
  }
  if(!enabled){setStatus('loading');return;}
  let active=true;let running=false;let queued=false;let queuedFull=false;let needsConfirmation=measurePayload;
  const ids=new Set(baseline.map(g=>g.id));
  const apply=(value:CatalogCache)=>{
   const merged=new Map(baseline.map(g=>[g.id,g]));
   for(const game of value.records)merged.set(game.id,cleanLegacyGuide(game,ids));
   setGames(sortGames([...merged.values()]));if(measurePayload)setCloudPayloadBytes(value.payloadBytes);
  };
  async function sync(force=false,full=false){
   if(running){if(force){queued=true;queuedFull ||= full;}return;}
   if(!force&&document.visibilityState==='hidden')return;
   running=true;
   try{
    const cached=await cachedCatalog();
    if(!active)return;
    if(cached)apply(cached);
    if(force||!cached||Date.now()-cached.checkedAt>=(measurePayload?STAFF_CHECK_MS:PUBLIC_CHECK_MS)){
     if(measurePayload)setStatus('loading');
    }
    const value=await refreshCatalog(force||needsConfirmation,measurePayload,full);
    needsConfirmation=false;
    if(active){apply(value);setStatus('ready');setConnectionError('');}
   }catch(error){
    needsConfirmation=measurePayload;
    if(active){setStatus('error');setConnectionError(errorCode(error));}
   }finally{
    running=false;if(active&&queued){const full=queuedFull;queued=false;queuedFull=false;void sync(true,full);}
   }
  }
  refreshRef.current=()=>{void sync(true,true);};
  const visible=()=>{if(document.visibilityState==='visible')void sync();};
  const written=()=>{void sync(true);};
  void sync(measurePayload,measurePayload);
  const timer=setInterval(visible,measurePayload?STAFF_CHECK_MS:PUBLIC_CHECK_MS);
  document.addEventListener('visibilitychange',visible);
  window.addEventListener('warox-catalog-written',written);
  return()=>{active=false;refreshRef.current=()=>{};clearInterval(timer);document.removeEventListener('visibilitychange',visible);window.removeEventListener('warox-catalog-written',written);};
 },[baseline,measurePayload,enabled]);
 return {games,status,cloudPayloadBytes,connectionError,refresh:()=>refreshRef.current()};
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
 const mediaPrepared = migrateMediaFor === g.id ? prepareGameMedia(g) : {next:g,images:[]};
 await runTransaction(db, async tx => {
  const ref = doc(db,'games',g.id);
  const snap = await tx.get(ref);
  const before = old.get(g.id);
  if (snap.exists()) {
   if (!before || before.deletedAt) throw Error('Game ID is already reserved');
   const current = gameRecord(snap.data());
   // Compare the visible baseline with the current server record, including old guide fields.
   const normalized = cleanLegacyGuide(current,new Set(previous.filter(x => /^BG(?:0\d\d|1\d\d|20[0-4])$/.test(x.id)).map(x => x.id)));
   if (Object.keys({...normalized,...before}).some(k => JSON.stringify((normalized as Record<string,unknown>)[k]) !== JSON.stringify((before as Record<string,unknown>)[k]))) throw Error('Game changed; reload and retry');
  } else if (before && !before.id.startsWith('BG')) throw Error('Invalid game');
  writeImageDocs(tx,mediaPrepared.images);
  const prepared = { ...mediaPrepared.next, guideRevision: g.guideRevision || 1 };
  tx.set(ref,{...JSON.parse(JSON.stringify(prepared)),catalogUpdatedAt:serverTimestamp(),catalogVersion:crypto.randomUUID()});
 });
 invalidateCatalog();
}
export async function createGame(candidate: Game, catalog: Game[]) {
 if (!isProduction() || auth.currentUser?.uid !== staffUid) throw Error('Unauthorized');
 if (!candidate.name.trim() || !Number.isInteger(candidate.lo) || !Number.isInteger(candidate.hi) || candidate.lo < 1 || candidate.hi < candidate.lo) throw Error('Invalid game data');
 const matches = duplicateCandidates(catalog,candidate);
 if (matches.length) throw Error(`อาจซ้ำกับ ${matches.map(g=>g.name).join(', ')}`);
 const maxId = Math.max(204,...catalog.map(g => Number(/^BG(\d+)$/.exec(g.id)?.[1] || 0)));
 const createdId=await runTransaction(db, async tx => {
  let number=maxId+1;
  let id='';
  let gameRef;
  for(;;){
   id=`BG${String(number).padStart(3,'0')}`;
   gameRef=doc(db,'games',id);
   if(!(await tx.get(gameRef)).exists())break;
   number++;
  }
  const prepared=prepareGameMedia({...candidate,id});
  writeImageDocs(tx,prepared.images);
  tx.set(gameRef,{...JSON.parse(JSON.stringify({...prepared.next,id,reviewed:false,guideRevision:1})),catalogUpdatedAt:serverTimestamp(),catalogVersion:crypto.randomUUID()});
  return id;
 });
 invalidateCatalog();
 return createdId;
}

export async function uploadGameFile(id: string, file: Blob, kind: 'cover'|'banner'|'setup'|'video') {
 if (!isProduction() || auth.currentUser?.uid !== staffUid) throw Error('Unauthorized');
 if (!/^BG\d+$/.test(id)) throw Error('รหัสเกมไม่ถูกต้อง');
 const image = kind !== 'video';
 if (!(image ? ['image/jpeg','image/png','image/webp'] : ['video/mp4','video/webm']).includes(file.type)) throw Error('ประเภทไฟล์ไม่รองรับ');
 if (file.size > (image ? 8 : 50) * 1024 * 1024) throw Error('ไฟล์ใหญ่เกินกำหนด');
 const ext: Record<string,string> = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp','video/mp4':'mp4','video/webm':'webm'};
 const path = `games/${id}/${kind}/${crypto.randomUUID()}.${ext[file.type]}`;
 const target = ref(getStorage(app),path);
 await uploadBytes(target,file,{contentType:file.type});
 return getDownloadURL(target);
}

// Immutable image documents are stored separately from the catalogue on Spark.
// These opaque references are resolved lazily and can later be replaced by Storage URLs.
export const IMAGE_REF_PREFIX='warox-image:';
const IMAGE_ID=/^(BG[0-9]+-(cover|banner|setup)|site-[A-Za-z]+)-[a-f0-9-]{36}$/;
type ImageWrite={id:string;data:string};
export function isImageReference(value?:string){return Boolean(value?.startsWith(IMAGE_REF_PREFIX));}
function stageImage(value:string,owner:string,images:ImageWrite[]) {
 if(!value.startsWith('data:'))return value;
 if(!/^data:image\/(jpeg|png|webp);base64,/.test(value) || value.length>MAX_IMAGE_DATA_LENGTH)throw Error('รูปใหญ่เกินกำหนด กรุณาเลือกภาพใหม่');
 const id=`${owner}-${crypto.randomUUID()}`;
 images.push({id,data:value});
 return IMAGE_REF_PREFIX+id;
}
function writeImageDocs(tx:Transaction,images:ImageWrite[]){
 // Firestore's transaction request is limited. Leave room for metadata/indexes.
 if(images.reduce((sum,img)=>sum+img.data.length,0)>5_000_000)throw Error('รูปทั้งหมดใหญ่เกินกำหนด กรุณาแบ่งการบันทึกเป็นรอบ');
 for(const image of images)tx.set(doc(db,'imageAssets',image.id),{data:image.data});
 // Track only new immutable documents, including assets later replaced. No
 // full image query, no separate transaction, and no read of image payloads.
 if(images.length){
  const bytes={cover:0,banner:0,setup:0,site:0};
  for(const image of images){
   const kind: keyof typeof bytes=image.id.startsWith('site-')?'site':image.id.includes('-cover-')?'cover':image.id.includes('-banner-')?'banner':'setup';
   bytes[kind]+=jsonBytes({data:image.data});
  }
  tx.set(doc(db,'metadata','mediaUsage'),{
   coverBytes:increment(bytes.cover),bannerBytes:increment(bytes.banner),
   setupBytes:increment(bytes.setup),siteBytes:increment(bytes.site),
   imageCount:increment(images.length),
  },{merge:true});
 }
}
function prepareGameMedia(game:Game) {
 const next={...game};
 const images:ImageWrite[]=[];
 if(next.cover)next.cover=stageImage(next.cover,`${game.id}-cover`,images);
 if(next.banner)next.banner=stageImage(next.banner,`${game.id}-banner`,images);
 if(next.setupImages)next.setupImages=next.setupImages.map(url=>stageImage(url,`${game.id}-setup`,images));
 if(new TextEncoder().encode(JSON.stringify(next)).length>800_000)throw Error('ข้อมูลเกมใหญ่เกินกำหนด');
 return {next,images};
}
// Bounded per-page cache avoids repeated Firestore reads and unbounded memory.
const imageCache=new Map<string,Promise<string>>();
const imageFailures=new Map<string,number>();
export function getImageSource(value:string):Promise<string> {
 if(!isImageReference(value))return Promise.resolve(value.startsWith('/images/')?(process.env.NEXT_PUBLIC_BASE_PATH||'')+value:value);
 const id=value.slice(IMAGE_REF_PREFIX.length);
 if(!isProduction() || !IMAGE_ID.test(id))return Promise.reject(Error('ไม่พบรูป'));
 if((imageFailures.get(id)||0)>Date.now())return Promise.reject(codedError('cooldown'));
 imageFailures.delete(id);
 const cached=imageCache.get(id);
 if(cached){imageCache.delete(id);imageCache.set(id,cached);return cached;}
 const target=doc(db,'imageAssets',id);
 const pending=getDocFromCache(target).then(snap=>snap.exists()?snap:readDocument(target),()=>readDocument(target)).then(snap=>{
  const data=snap.data()?.data;
  if(typeof data!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(data)||data.length>MAX_IMAGE_DATA_LENGTH)throw Error('ไม่พบรูป');
  return data;
 }).catch(error=>{imageCache.delete(id);imageFailures.set(id,Date.now()+120_000);while(imageFailures.size>512){const first=imageFailures.keys().next().value;if(first)imageFailures.delete(first);else break;}throw error;});
 imageCache.set(id,pending);
 while(imageCache.size>60){const first=imageCache.keys().next().value;if(first)imageCache.delete(first);else break;}
 return pending;
}
type SiteSnapshot=DocumentSnapshot;
let sitePending:Promise<SiteSnapshot>|undefined;
let siteMemo:{value:SiteSnapshot;at:number}|undefined;
async function readSite(force=false):Promise<SiteSnapshot>{
 if(sitePending){if(!force)return sitePending;try{await sitePending;}catch{}}
 if(!force&&siteMemo&&Date.now()-siteMemo.at<PUBLIC_CHECK_MS)return siteMemo.value;
 const pending=readDocument(doc(db,'siteConfig','banners'));
 sitePending=pending;
 try{const value=await pending;siteMemo={value,at:Date.now()};return value;}
 finally{if(sitePending===pending)sitePending=undefined;}
}
export function subscribeSiteConfig(
 onValue:(value:Record<string,unknown>|null,revision:number)=>void,
 onError:(error:Error)=>void,
 onCache?:(value:Record<string,unknown>|null)=>void
){
 let active=true;let running=false;let queued=false;
 const staff=auth.currentUser?.uid===staffUid&&location.pathname.includes('/staff');
 const target=doc(db,'siteConfig','banners');
 async function read(force=false){
  if(running){if(force)queued=true;return;}
  if(!force&&document.visibilityState==='hidden')return;
  running=true;
  try{
   if(!siteMemo){try{const cache=await getDocFromCache(target);if(active&&cache.exists())onCache?.(cache.data()?.banners??null);}catch{}}
   const snap=await readSite(force);
   if(active)onValue(snap.data()?.banners??null,snap.data()?.revision??0);
  }catch(error){if(active)onError(error as Error);}
  finally{running=false;if(active&&queued){queued=false;void read(true);}}
 }
 const visible=()=>{if(document.visibilityState==='visible')void read();};
 const written=()=>{void read(true);};
 void read(staff);
 const timer=setInterval(visible,PUBLIC_CHECK_MS);
 document.addEventListener('visibilitychange',visible);
 window.addEventListener('warox-site-written',written);
 return()=>{active=false;clearInterval(timer);document.removeEventListener('visibilitychange',visible);window.removeEventListener('warox-site-written',written);};
}
export async function publishSiteConfig(banners:Record<string,unknown>,expectedRevision:number) {
 if(!isProduction()||auth.currentUser?.uid!==staffUid)throw Error('ไม่มีสิทธิ์เผยแพร่');
 const next={...banners};
 const images:ImageWrite[]=[];
 const keys=['homeHero','libraryBanner','finderBanner','homeIconSearch','homeIconLibrary','homeIconQuiz','homeIconAbout','homeStoreArt','finderQuickArt','finderQuizArt','finderRandomArt'];
 for(const key of keys){
  const value=next[key];
  if(typeof value!=='string'||!value.startsWith('data:'))continue;
  let data=value;
  if(!/^data:image\/(jpeg|png|webp);base64,/.test(data))throw Error('ไฟล์รูปแบบเดิมไม่รองรับ');
  if(data.length>MAX_IMAGE_DATA_LENGTH){
   const kind:ImageKind=key==='homeHero'?'homeHero':key.endsWith('Banner')?'pageBanner':key.startsWith('homeIcon')?'icon':'art';
   data=await prepareSmartImage(await(await fetch(data)).blob(),kind);
  }
  next[key]=stageImage(data,`site-${key}`,images);
 }
 if(new TextEncoder().encode(JSON.stringify(next)).length>100_000)throw Error('ข้อมูลการตั้งค่าใหญ่เกินกำหนด');
 await runTransaction(db,async tx=>{
  const target=doc(db,'siteConfig','banners');
  const current=await tx.get(target);
  if((current.data()?.revision??0)!==expectedRevision)throw Error('มีการแก้ไขจากเครื่องอื่น กรุณาโหลดค่าล่าสุดก่อนเผยแพร่');
  writeImageDocs(tx,images);
  tx.set(target,{banners:next,revision:expectedRevision+1});
 });
 siteMemo=undefined;
 window.dispatchEvent(new Event('warox-site-written'));
 return next;
}

export function jsonBytes(value:unknown):number {
 return new TextEncoder().encode(JSON.stringify(value)??'').length;
}
export type MediaUsage = {coverBytes:number;bannerBytes:number;setupBytes:number;siteBytes:number;imageCount:number};
const ZERO_USAGE:MediaUsage={coverBytes:0,bannerBytes:0,setupBytes:0,siteBytes:0,imageCount:0};
// Staff-only metadata counters. An absent document means no assets counted
// since this feature shipped, not that the whole Firebase project is empty.
export function useStaffStorageUsage(enabled:boolean){
 const [media,setMedia]=useState<MediaUsage|null>(null);
 const [siteBytes,setSiteBytes]=useState<number|null>(null);
 const [error,setError]=useState('');
 useEffect(()=>{
  if(!enabled || !isProduction())return;
  setMedia(null);setSiteBytes(null);setError('');
  let active=true;let running=false;
  async function read(){
   if(running||document.visibilityState==='hidden')return;
   running=true;
   try{
    const [snap,site]=await Promise.all([readDocument(doc(db,'metadata','mediaUsage')),readSite()]);
    if(!active)return;
    const data=snap.data();const result={...ZERO_USAGE};
    for(const key of Object.keys(result) as (keyof MediaUsage)[]){
     const value=data?.[key];
     if(typeof value==='number'&&Number.isSafeInteger(value)&&value>=0)result[key]=value;
    }
    setMedia(result);setSiteBytes(site.exists()?jsonBytes(site.data()):0);setError('');
   }catch(err){if(active)setError(errorCode(err));}
   finally{running=false;}
  }
  const timer=setInterval(()=>void read(),PUBLIC_CHECK_MS);
  const changed=()=>void read();
  void read();
  window.addEventListener('warox-catalog-written',changed);
  window.addEventListener('warox-site-written',changed);
  return()=>{active=false;clearInterval(timer);window.removeEventListener('warox-catalog-written',changed);window.removeEventListener('warox-site-written',changed);};
 },[enabled]);
 return {media,siteBytes,error};
}
