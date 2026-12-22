'use client';
import GameCover from './GameCover';
import { BarChart2, Box, ChevronLeft, Clock, PlayCircle, Sparkles, Users, BookOpen } from 'lucide-react';
import type { Game } from './GameCard';
import { videoSource } from '../lib/videoUrl';

type Props = { game: Game; requiredGame?: Game } & (
 | { onBack: () => void; backHref?: never }
 | { onBack?: never; backHref: string }
);
const backClass = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E5D8C8] text-[#503520] text-sm font-semibold';
const card = 'bg-white rounded-2xl border border-[#EFE6D8] p-4 shadow-xs';
export default function GameDetail({game:g,requiredGame,onBack,backHref}:Props) {
 const video = videoSource(g.videoUrl);
 return <article className="space-y-4">
  <div className="flex justify-between items-center">{backHref?<a href={backHref} className={backClass}><ChevronLeft size={16}/>กลับคลังเกม</a>:<button type="button" onClick={onBack} className={backClass}><ChevronLeft size={16}/>กลับคลังเกม</button>}<span className="text-xs font-mono font-bold bg-[#FFE4A3]/70 px-2.5 py-1 rounded-lg">{g.id}</span></div>
  <section className={card}><div className="grid grid-cols-[120px_1fr] sm:grid-cols-[160px_1fr] gap-4 items-start"><div className="aspect-square rounded-xl overflow-hidden bg-[#FAF6EE] border border-[#F3EBDC]"><GameCover cover={g.cover} name={g.name}/></div><div className="min-w-0"><h1 className="text-xl sm:text-2xl font-extrabold break-words">{g.name}</h1>{g.thaiName&&<p className="text-sm text-[#79532E]">{g.thaiName}</p>}{g.edition&&<p className="text-xs text-[#79532E] mt-2">{g.edition}</p>}{g.requiresGameId&&<p className="text-sm mt-2">ต้องใช้เกมหลัก {requiredGame&&<a className="underline" href={`${process.env.NEXT_PUBLIC_BASE_PATH||''}/?game=${encodeURIComponent(requiredGame.id)}`}>{requiredGame.thaiName||requiredGame.name}</a>}</p>}</div></div></section>
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">{[[<Users key="p"/>, 'จำนวนผู้เล่น', `${g.players} คน`],[<Clock key="t"/>, 'เวลาเล่น', g.time?`${g.time} นาที`:'ยังไม่ระบุ'],[<Box key="c"/>, 'ประเภทเกม',g.type||'ยังไม่ระบุ'],[<BarChart2 key="l"/>, 'ระดับความยาก',g.level||'ยังไม่ระบุ']].map(([icon,label,value])=><div key={String(label)} className={`${card} text-center text-sm`}><div className="text-[#C49A50] flex justify-center mb-1">{icon}</div><div className="text-xs text-[#79532E]">{label}</div><strong>{value}</strong></div>)}</div>
  <section className={card}><h2 className="font-bold flex gap-2 items-center mb-3"><PlayCircle size={18} className="text-[#C49A50]"/>คลิปสอนเล่น</h2>{video?.type==='youtube'?<iframe title={`คลิปสอนเล่น ${g.name}`} src={video.url} className="w-full aspect-video rounded-xl" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen loading="lazy"/>:video?.type==='file'?<video controls playsInline className="w-full rounded-xl" src={video.url}/>:<p className="text-sm">ยังไม่มีคลิปสอนเล่น</p>}</section>
  <section className={card}><h2 className="font-bold flex gap-2 items-center mb-3"><Box size={18} className="text-[#C49A50]"/>อุปกรณ์ภายในกล่อง</h2>{g.components?.length?<ul className="list-disc pl-5 space-y-1 text-sm">{g.components.map((item,i)=><li key={i}>{item}</li>)}</ul>:<p className="text-sm">ยังไม่มีรายการอุปกรณ์</p>}</section>
  <section className={card}><h2 className="font-bold flex gap-2 items-center mb-3"><Sparkles size={18} className="text-[#C49A50]"/>วิธีเตรียมเกม</h2><p className="text-sm whitespace-pre-line">{g.setup||'รอพนักงานเพิ่มข้อมูล'}</p>{g.setupImages?.length? <div className="grid grid-cols-2 gap-2 mt-3">{g.setupImages.map((url,i)=><img key={`${url}-${i}`} src={url} alt={`วิธีเตรียมเกม ภาพ ${i+1}`} className="w-full h-auto rounded-xl object-contain bg-[#FAF6EE]" loading="lazy"/>)}</div>:null}</section>
  <section className={card}><h2 className="font-bold flex gap-2 items-center mb-3"><BookOpen size={18} className="text-[#C49A50]"/>วิธีเล่นและเงื่อนไขการชนะ</h2><p className="text-sm whitespace-pre-line">{[g.rules,g.win].filter(Boolean).join('\n\n')||'รอพนักงานเพิ่มข้อมูล'}</p></section>
  {(g.infoSource||g.lastVerified)&&<p className="text-xs text-[#8C6D4F] text-center">{g.infoSource?.startsWith('https://')?<a className="underline" href={g.infoSource} target="_blank" rel="noopener noreferrer">แหล่งข้อมูล</a>:g.infoSource}{g.infoSource&&g.lastVerified?' • ':''}{g.lastVerified?`ตรวจสอบล่าสุด: ${g.lastVerified}`:''}</p>}
 </article>;
}
