import games from '../../../data/games.json';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
export const dynamicParams = false;
export function generateStaticParams(){return games.map(g=>({id:g.id}));}
export async function generateMetadata({params}:{params:Promise<{id:string}>}):Promise<Metadata>{const {id}=await params;const g=games.find(g=>g.id===id);return {title:g?.name??'WAROX'};}
export default async function Game({params}:{params:Promise<{id:string}>}){const {id}=await params;const g=games.find(g=>g.id===id);if(!g)notFound();return <main className="mx-auto max-w-lg p-5"><a href={(process.env.NEXT_PUBLIC_BASE_PATH||"")+"/"}>WAROX</a><h1>{g.name}</h1><p>จำนวนผู้เล่น {g.players} คน</p><p>{g.desc??'รายละเอียดอยู่ระหว่างจัดทำ'}</p><a className="gold" href={(process.env.NEXT_PUBLIC_BASE_PATH||'')+'/?game='+g.id}>เปิดคู่มือเกม</a></main>}