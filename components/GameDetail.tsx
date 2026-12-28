'use client';
import GameCover from './GameCover';
import { useImageSource } from './FirestoreImage';
import './cozy.css';
import { useEffect, useState } from 'react';
import { BarChart2, ChevronLeft, Clock, Dices, Layers, Image as ImageIcon, PlayCircle, Users, BookOpen, X, Trophy, ArrowUp, Maximize } from 'lucide-react';
import type { Game } from './GameCard';
import { videoSource } from '../lib/videoUrl';
import { gameDisplayNames } from '../lib/gamePresentation';

function SetupImage({value,index,onExpand}:{value:string;index:number;onExpand:(src:string)=>void}){
 const image=useImageSource<HTMLButtonElement>(value,true);
 return <button ref={image.ref} type="button" disabled={!image.src} onClick={()=>image.src && onExpand(image.src)} className="detail-setup-image relative block w-full cursor-zoom-in rounded-xl overflow-hidden" aria-label={`ขยายรูปวิธีเตรียมเกม ภาพ ${index+1}`}>
  {image.src?<><img src={image.src} alt={`วิธีเตรียมเกม ภาพ ${index+1}`} className="block w-full h-auto" loading="lazy"/><span className="detail-zoom-mark" aria-hidden="true"><Maximize size={20}/></span></>:<div className="min-h-24 flex items-center justify-center text-sm">{image.pending?'กำลังโหลดรูป…':'ไม่สามารถโหลดรูปได้'}</div>}
 </button>;
}
function RelatedGameCard({ game, onOpen }: { game: Game; onOpen: () => void }) {
 const { displayName, subtitle } = gameDisplayNames(game.name, game.thaiName);
 const time = game.time ? String(game.time).replace(/\s*(นาที|min\.?|m)$/i, '').trim() + ' นาที' : 'ยังไม่ระบุเวลา';
 return <button type="button" className="detail-related-card" onClick={onOpen} aria-label={`ดูรายละเอียด ${displayName}`}>
   <div className="detail-related-cover"><GameCover cover={game.cover} name={game.name}/></div>
   <div className="detail-related-copy">
     <strong>{displayName}</strong>
     {subtitle && <small>{subtitle}</small>}
     <div className="detail-related-meta"><span><Users aria-hidden="true"/>{game.players ? `${game.players} คน` : 'ยังไม่ระบุ'}</span><span><Clock aria-hidden="true"/>{time}</span></div>
   </div>
 </button>;
}

type Props = { game: Game; requiredGame?: Game; relatedGames?: Game[]; onRelatedOpen?: (g: Game) => void } & (
 | { onBack: () => void; backHref?: never }
 | { onBack?: never; backHref: string }
);
const backClass = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E5D8C8] text-[#503520] text-sm font-semibold';
const card = 'bg-white rounded-2xl border border-[#EFE6D8] p-4 shadow-xs';
export default function GameDetail({game:g,requiredGame,onBack,backHref,relatedGames=[],onRelatedOpen}:Props) {
 const video = videoSource(g.videoUrl);
 const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
 const {src:banner}=useImageSource(g.banner);
 const duration = g.time ? String(g.time).replace(/\s*(นาที|min\.?|m)$/i,'').trim()+' นาที' : 'ยังไม่ระบุ';
 const { displayName, subtitle } = gameDisplayNames(g.name, g.thaiName);
 const [failedBanner, setFailedBanner] = useState<string | null>(null);
 const [expandedImage, setExpandedImage] = useState<string | null>(null);
 useEffect(() => {
  if (!expandedImage) return;
  const closeOnEscape = (event: KeyboardEvent) => {
   if (event.key === 'Escape') setExpandedImage(null);
  };
  document.addEventListener('keydown', closeOnEscape);
  return () => document.removeEventListener('keydown', closeOnEscape);
 }, [expandedImage]);
  const hasBanner = Boolean(banner && failedBanner !== banner);
  return <article className="fantasy-detail detail-minimal space-y-4">
  <div className="detail-inline-back flex justify-between items-center">{backHref?<a href={backHref} className={backClass}><ChevronLeft size={16}/>กลับคลังเกม</a>:<button type="button" onClick={onBack} className={backClass}><ChevronLeft size={16}/>กลับคลังเกม</button>}<span className="text-xs font-mono font-bold bg-[#FFE4A3]/70 px-2.5 py-1 rounded-lg">{g.id}</span></div>
  <div className="detail-hero-group">
   <section className={`${card} fantasy-detail-cover detail-banner${hasBanner ? ' has-banner-art' : ''}`}>
     {hasBanner ? <img className="detail-banner-art" src={banner} alt={g.name} fetchPriority="high" onError={()=>setFailedBanner(banner!)}/> : <div className="detail-cover-fallback"><div className="detail-cover-box"><GameCover cover={g.cover} name={g.name}/></div></div>}
     {!(hasBanner && g.hideBannerTitle) && (
       <div className="detail-banner-title"><h1>{displayName}</h1>{subtitle&&<p>{subtitle}</p>}</div>
     )}
   </section>
   <div className="detail-stats grid grid-cols-4 gap-1">{[[<Users key="p"/>, 'จำนวนผู้เล่น', `${g.players} คน`],[<Clock key="t"/>, 'เวลาเล่น', duration],[<Layers key="c"/>, 'ประเภทเกม',g.type||'ยังไม่ระบุ'],[<BarChart2 key="l"/>, 'ระดับ',g.level||'ยังไม่ระบุ']].map(([icon,label,value])=><div key={String(label)} className="detail-stat"><div className="detail-stat-icon">{icon}</div><div className="detail-stat-label">{label}</div><strong>{value}</strong></div>)}</div>
  </div>
  {g.requiresGameId && <p className="detail-required">ต้องใช้เกมหลัก {requiredGame&&<a className="underline" href={`${base}/?game=${encodeURIComponent(requiredGame.id)}`}>{requiredGame.thaiName||requiredGame.name}</a>}</p>}
  <section className={card}><div className="detail-section-heading"><h2><BookOpen size={18}/>รายละเอียดเกม</h2></div><p className={`text-sm whitespace-pre-line ${g.desc?.trim() ? '' : 'detail-empty-copy'}`}>{g.desc?.trim() || 'กำลังจัดทำข้อมูลเกม'}</p></section>
  <section className={card}><div className="detail-section-heading"><h2><Trophy size={18}/>วิธีเล่นและเงื่อนไขการชนะ</h2></div><p className={`text-sm whitespace-pre-line ${[g.rules,g.win].filter(Boolean).length ? '' : 'detail-empty-copy'}`}>{[g.rules,g.win].filter(Boolean).join('\n\n')||'รอพนักงานเพิ่มข้อมูล'}</p></section>
  <section className={card}><div className="detail-section-heading"><h2><Dices size={18}/>วิธีเตรียมเกม</h2></div>{g.setupImages?.filter(Boolean).length? <div className="space-y-3 mt-1">{g.setupImages.filter(Boolean).map((url,i)=><SetupImage key={`${g.id}-setup-${i}`} value={url} index={i} onExpand={setExpandedImage}/>)}</div>:<div className="detail-setup-placeholder"><ImageIcon size={26} aria-hidden="true"/><p className="detail-empty-copy">กำลังจัดทำภาพตัวอย่าง</p></div>}</section>
  <section className={card}><div className="detail-section-heading"><h2><PlayCircle size={18}/>คลิปสอนเล่น</h2></div>{video?.type==='youtube'?<iframe title={`คลิปสอนเล่น ${g.name}`} src={video.url} className="w-full aspect-video rounded-xl" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen loading="lazy"/>:video?.type==='file'?<video controls playsInline className="w-full rounded-xl" src={video.url}/>:<p className="detail-empty-copy text-sm">ยังไม่มีคลิปสอนเล่น</p>}</section>
  {relatedGames.length > 0 && onRelatedOpen && <section className={card}><div className="detail-section-heading"><h2><BookOpen size={18}/>เกมแนวใกล้เคียง</h2></div><div className="detail-related-scroll" aria-label="เกมแนวใกล้เคียง เลื่อนแนวนอน" tabIndex={0}>{relatedGames.map(game => <RelatedGameCard key={game.id} game={game} onOpen={()=>onRelatedOpen(game)}/>)}</div></section>}
  <button type="button" className="detail-top" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}><ArrowUp size={18}/>กลับขึ้นด้านบน</button>
  {expandedImage && <div role="dialog" aria-modal="true" aria-label="รูปวิธีเตรียมเกมเต็มจอ" onClick={()=>setExpandedImage(null)} className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-3 cursor-zoom-out print:hidden">
   <button type="button" autoFocus onClick={()=>setExpandedImage(null)} aria-label="ปิดรูป" className="absolute top-4 right-4 z-10 rounded-full bg-white/15 p-2 text-white"><X size={24}/></button>
   <img src={expandedImage} alt="รูปวิธีเตรียมเกมเต็มจอ กดอีกครั้งเพื่อปิด" className="max-w-full max-h-full object-contain"/>
  </div>}
 </article>;
}
