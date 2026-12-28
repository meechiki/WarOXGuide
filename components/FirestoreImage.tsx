'use client';
import { useEffect,useRef,useState, type ImgHTMLAttributes } from 'react';
import { getImageSource,isImageReference } from '../lib/firebaseCatalog';

export function useImageSource<T extends HTMLElement=HTMLDivElement>(value?:string,lazy=false){
 const target=useRef<T>(null);
 const [loaded,setLoaded]=useState<{value:string;src:string}|null>(null);
 const [failed,setFailed]=useState<string|null>(null);
 const remote=isImageReference(value);
 useEffect(()=>{
  if(!value||!remote)return;
  let active=true;
  let observer:IntersectionObserver|undefined;
  const load=()=>{
   observer?.disconnect();
   void getImageSource(value).then(src=>{if(active)setLoaded({value,src});},()=>{if(active)setFailed(value);});
  };
  if(lazy && target.current && typeof IntersectionObserver!=='undefined'){
   observer=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting))load();
   },{rootMargin:'200px'});
   observer.observe(target.current);
  }else load();
  return()=>{active=false;observer?.disconnect();};
 },[value,remote,lazy]);
 const src=remote?(loaded?.value===value?loaded?.src:undefined):value?.startsWith('/images/')?(process.env.NEXT_PUBLIC_BASE_PATH||'')+value:value;
 return {ref:target,src,pending:remote&&!src&&failed!==value,failed:remote&&failed===value};
}

export default function FirestoreImage({src:value,loading,...props}:Omit<ImgHTMLAttributes<HTMLImageElement>,'src'>&{src?:string}){
 const image=useImageSource<HTMLImageElement>(value,loading==='lazy');
 return <img {...props} ref={image.ref} src={image.src} loading={loading} aria-busy={image.pending||undefined}/>;
}
