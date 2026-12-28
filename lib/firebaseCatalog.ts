'use client';
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, collection, onSnapshot, doc, runTransaction, getDoc, getDocFromCache, increment, type Transaction } from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { useEffect, useState } from 'react';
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
 if(code==='resource-exhausted')return 'Firestore ใช้โควตาเกินกำหนด กรุณาตรวจ Firebase Usage ก่อนลองใหม่';
 if(code==='permission-denied')return 'Firestore ปฏิเสธสิทธิ์เข้าถึง กรุณาตรวจสอบบัญชีและ Firestore Rules';
 if(code==='timeout'||code==='unavailable')return 'ยังติดต่อ Firestore ไม่สำเร็จ อาจติดข้อจำกัดโควตาหรือเครือข่าย กำลังแสดงข้อมูลสำรอง';
 return code ? `เชื่อมต่อ Firestore ไม่สำเร็จ (${code})` : 'กำลังซิงก์ฐานข้อมูล…';
}

export function useCatalog(baseline: Game[], measurePayload = false) {
 const [games, setGames] = useState(() => sortGames(baseline));
 const [status, setStatus] = useState<'loading'|'ready'|'error'|'preview'>('loading');
 const [cloudPayloadBytes,setCloudPayloadBytes]=useState<number|null>(null);
 const [connectionError,setConnectionError]=useState('');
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
  const ids=new Set(baseline.map(g=>g.id));
  let timer:ReturnType<typeof setTimeout>|undefined;
  let waiting=false;
  let hasData=false;
  function startWaiting(){
   if(waiting)return;
   waiting=true;
   setStatus('loading');
   setConnectionError('');
   timer=setTimeout(()=>{setStatus('error');setConnectionError('timeout');},CONNECT_TIMEOUT_MS);
  }
  function finishWaiting(){clearTimeout(timer);waiting=false;}
  startWaiting();
  const unsubscribe=onSnapshot(collection(db,'games'),{includeMetadataChanges:true},snap=>{
   const merged=new Map(baseline.map(g=>[g.id,g]));
   let payloadBytes=0;
   snap.forEach(d=>{
    const g=d.data() as Game;
    if(measurePayload)payloadBytes+=jsonBytes(g);
    if(g.id===d.id)merged.set(g.id,cleanLegacyGuide(g,ids));
   });
   if(!snap.metadata.fromCache && !snap.metadata.hasPendingWrites){
    hasData=true;
    setGames(sortGames([...merged.values()]));
    if(measurePayload)setCloudPayloadBytes(payloadBytes);
    finishWaiting();
    setStatus('ready');
    setConnectionError('');
   }else{
    // Do not replace a previously confirmed catalogue with an empty cache.
    if(!snap.empty && !hasData)setGames(sortGames([...merged.values()]));
    startWaiting();
   }
  },error=>{
   finishWaiting();
   setStatus('error');
   setConnectionError(error.code);
  });
  return()=>{finishWaiting();unsubscribe();};
 }, [baseline,measurePayload]);
 return { games, status, cloudPayloadBytes, connectionError };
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
   const current = snap.data() as Game;
   // Compare the visible baseline with the current server record, including old guide fields.
   const normalized = cleanLegacyGuide(current,new Set(previous.filter(x => /^BG(?:0\d\d|1\d\d|20[0-4])$/.test(x.id)).map(x => x.id)));
   if (Object.keys({...normalized,...before}).some(k => JSON.stringify((normalized as Record<string,unknown>)[k]) !== JSON.stringify((before as Record<string,unknown>)[k]))) throw Error('Game changed; reload and retry');
  } else if (before && !before.id.startsWith('BG')) throw Error('Invalid game');
  writeImageDocs(tx,mediaPrepared.images);
  const prepared = { ...mediaPrepared.next, guideRevision: g.guideRevision || 1 };
  tx.set(ref,JSON.parse(JSON.stringify(prepared)));
 });
}
export async function createGame(candidate: Game, catalog: Game[]) {
 if (!isProduction() || auth.currentUser?.uid !== staffUid) throw Error('Unauthorized');
 if (!candidate.name.trim() || !Number.isInteger(candidate.lo) || !Number.isInteger(candidate.hi) || candidate.lo < 1 || candidate.hi < candidate.lo) throw Error('Invalid game data');
 const matches = duplicateCandidates(catalog,candidate);
 if (matches.length) throw Error(`อาจซ้ำกับ ${matches.map(g=>g.name).join(', ')}`);
 const maxId = Math.max(204,...catalog.map(g => Number(/^BG(\d+)$/.exec(g.id)?.[1] || 0)));
 return runTransaction(db, async tx => {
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
  tx.set(gameRef,JSON.parse(JSON.stringify({...prepared.next,id,reviewed:false,guideRevision:1})));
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
export function getImageSource(value:string):Promise<string> {
 if(!isImageReference(value))return Promise.resolve(value.startsWith('/images/')?(process.env.NEXT_PUBLIC_BASE_PATH||'')+value:value);
 const id=value.slice(IMAGE_REF_PREFIX.length);
 if(!isProduction() || !IMAGE_ID.test(id))return Promise.reject(Error('ไม่พบรูป'));
 const cached=imageCache.get(id);
 if(cached){imageCache.delete(id);imageCache.set(id,cached);return cached;}
 const target=doc(db,'imageAssets',id);
 const pending=getDocFromCache(target).then(snap=>snap.exists()?snap:getDoc(target),()=>getDoc(target)).then(snap=>{
  const data=snap.data()?.data;
  if(typeof data!=='string'||!/^data:image\/(jpeg|png|webp);base64,/.test(data)||data.length>MAX_IMAGE_DATA_LENGTH)throw Error('ไม่พบรูป');
  return data;
 }).catch(error=>{imageCache.delete(id);throw error;});
 imageCache.set(id,pending);
 while(imageCache.size>60){const first=imageCache.keys().next().value;if(first)imageCache.delete(first);else break;}
 return pending;
}
export function subscribeSiteConfig(
 onValue:(value:Record<string,unknown>|null,revision:number)=>void,
 onError:(error:Error)=>void,
 onCache?:(value:Record<string,unknown>|null)=>void
){
 return onSnapshot(doc(db,'siteConfig','banners'),{includeMetadataChanges:true},snap=>{
  const value=snap.data();
  if(snap.metadata.fromCache||snap.metadata.hasPendingWrites){
   onCache?.(value?.banners??null);
   return;
  }
  onValue(value?.banners??null,value?.revision??0);
 },onError);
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
  let mediaReady=false,siteReady=false;
  const timeout=setTimeout(()=>{if(!mediaReady||!siteReady)setError('timeout');},CONNECT_TIMEOUT_MS);
  const done=()=>{if(mediaReady&&siteReady){clearTimeout(timeout);setError('');}};
  const a=onSnapshot(doc(db,'metadata','mediaUsage'),{includeMetadataChanges:true},snap=>{
   if(snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
   const data=snap.data();
   const result={...ZERO_USAGE};
   for(const key of Object.keys(result) as (keyof MediaUsage)[]){
    const value=data?.[key];
    if(typeof value==='number'&&Number.isSafeInteger(value)&&value>=0)result[key]=value;
   }
   setMedia(result);mediaReady=true;done();
  },err=>setError(err.code));
  const b=onSnapshot(doc(db,'siteConfig','banners'),{includeMetadataChanges:true},snap=>{
   if(snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
   setSiteBytes(snap.exists()?jsonBytes(snap.data()):0);siteReady=true;done();
  },err=>setError(err.code));
  return()=>{clearTimeout(timeout);a();b();};
 },[enabled]);
 return {media,siteBytes,error};
}
