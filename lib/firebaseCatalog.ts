'use client';
import {initializeApp,getApps,getApp} from 'firebase/app';
import {getAuth} from 'firebase/auth';
import {getFirestore,collection,onSnapshot,doc,runTransaction} from 'firebase/firestore';
import {useEffect,useState} from 'react';
import type {Game} from '../components/GameCard';
export const staffUid='87iEjFYtHnZlNAczcJvwqBYqWaF3';
export function isProduction(){return typeof window!=='undefined'&&['warox-guide.web.app','warox-guide.firebaseapp.com'].includes(location.hostname)}
const app=getApps().length?getApp():initializeApp({apiKey:'AIzaSyDzGbyCWfmJCvqxCxo50krrW-GQvB3fER4',authDomain:'warox-guide.firebaseapp.com',projectId:'warox-guide',appId:'1:1082608590385:web:0dab31fa3ecf5558f47f10'});
export const auth=getAuth(app);
const db=getFirestore(app);
export function useCatalog(baseline:Game[]){
 const [games,setGames]=useState(baseline);
 const [status,setStatus]=useState<'loading'|'ready'|'error'|'preview'>('loading');
 useEffect(()=>{if(!isProduction()){setStatus('preview');return}
 return onSnapshot(collection(db,'games'),{includeMetadataChanges:true},snap=>{const merged=new Map(baseline.map(g=>[g.id,g]));snap.forEach(d=>{const g=d.data() as Game;if(g.id===d.id)merged.set(g.id,g)});setGames([...merged.values()]);setStatus(snap.metadata.fromCache?'loading':'ready')},()=>setStatus('error'));
 },[baseline]);
 return {games,status};
}
export async function writeChanges(previous:Game[],next:Game[]){
 if(!isProduction()||auth.currentUser?.uid!==staffUid)throw Error('Unauthorized');
 const old=new Map(previous.map(g=>[g.id,g]));
 const changed=next.filter(g=>JSON.stringify(g)!==JSON.stringify(old.get(g.id)));
 if(changed.length!==1)throw Error('Only one game can be edited at a time');
 const g=changed[0];
 if(!/^BG\d+$/.test(g.id)||!g.name.trim()||!Number.isInteger(g.lo)||!Number.isInteger(g.hi)||g.lo<1||g.hi<g.lo)throw Error('Invalid game data');
 await runTransaction(db,async tx=>{const ref=doc(db,'games',g.id);const snap=await tx.get(ref);const before=old.get(g.id);if(snap.exists()){const current=snap.data();if(!before||Object.keys({...current,...before}).some(k=>JSON.stringify(current[k])!==JSON.stringify((before as Record<string,unknown>)[k])))throw Error('Game changed; reload and retry')}tx.set(ref,JSON.parse(JSON.stringify(g)))});
}
