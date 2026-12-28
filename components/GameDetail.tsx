'use client';
import GameCover from './GameCover';
import './cozy.css';
import { useEffect, useState } from 'react';
import { BarChart2, ChevronLeft, Clock, Dices, Layers, PlayCircle, Users, BookOpen, X, Trophy, ArrowUp, Maximize } from 'lucide-react';
import type { Game } from './GameCard';
import BookshelfCard from './BookshelfCard';
import { videoSource } from '../lib/videoUrl';
import { gameDisplayNames } from '../lib/gamePresentation';

const PlaqueLeaf = () => (
 <svg className="detail-plaque-leaf" viewBox="0 0 38 22" width="38" height="22" aria-hidden="true">
  <path d="M1 18C11 15 20 10 30 3" fill="none" stroke="#859b4f" strokeWidth="1.8" strokeLinecap="round"/>
  <ellipse cx="12" cy="12" rx="6.5" ry="3.2" transform="rotate(-32 12 12)" fill="#a9bc6f"/>
  <ellipse cx="23" cy="7" rx="5.5" ry="2.8" transform="rotate(-24 23 7)" fill="#c1cf87"/>
 </svg>
);

type Props = { game: Game; requiredGame?: Game; relatedGames?: Game[]; onRelatedOpen?: (g: Game) => void } & (
 | { onBack: () => void; backHref?: never }
 | { onBack?: never; backHref: string }
);
const backClass = 'inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E5D8C8] text-[#503520] text-sm font-semibold';
const card = 'bg-white rounded-2xl border border-[#EFE6D8] p-4 shadow-xs';
export default function GameDetail({game:g,requiredGame,onBack,backHref,relatedGames=[],onRelatedOpen}:Props) {
 const video = videoSource(g.videoUrl);
 const base = process.env.NEXT_PUBLIC_BASE_PATH || '';
 const banner = g.banner?.startsWith('/images/') ? base + g.banner : g.banner;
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
  return <article className="fantasy-detail space-y-4">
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
  <section className={card}><div className="detail-plaque-row"><h2><BookOpen size={18} className="text-[#FFDC7B]"/>รายละเอียดเกม</h2><PlaqueLeaf/></div><p className={`text-sm whitespace-pre-line ${g.desc?.trim() ? '' : 'detail-empty-copy'}`}>{g.desc?.trim() || 'กำลังจัดทำข้อมูลเกม'}</p></section>
  <section className={card}><div className="detail-plaque-row"><h2><Trophy size={18} className="text-[#FFDC7B]"/>วิธีเล่นและเงื่อนไขการชนะ</h2><PlaqueLeaf/></div><p className={`text-sm whitespace-pre-line ${[g.rules,g.win].filter(Boolean).length ? '' : 'detail-empty-copy'}`}>{[g.rules,g.win].filter(Boolean).join('\n\n')||'รอพนักงานเพิ่มข้อมูล'}</p></section>
  <section className={card}><div className="detail-plaque-row"><h2><Dices size={18} className="text-[#FFDC7B]"/>วิธีเตรียมเกม</h2><PlaqueLeaf/></div>{g.setupImages?.filter(Boolean).length? <div className="space-y-3 mt-1">{g.setupImages.filter(Boolean).map((url,i)=><button key={`${g.id}-setup-${i}`} type="button" onClick={()=>setExpandedImage(url.startsWith('/images/') ? base + url : url)} className="detail-setup-image relative block w-full cursor-zoom-in rounded-xl overflow-hidden" aria-label={`ขยายรูปวิธีเตรียมเกม ภาพ ${i+1}`}><img src={url.startsWith('/images/') ? base + url : url} alt={`วิธีเตรียมเกม ภาพ ${i+1}`} className="block w-full h-auto" loading="lazy"/><span className="detail-zoom-mark" aria-hidden="true"><Maximize size={20}/></span></button>)}</div>:<p className="detail-empty-copy text-sm mt-1">กำลังจัดทำภาพตัวอย่างการเตรียมเกม</p>}</section>
  <section className={card}><div className="detail-plaque-row"><h2><PlayCircle size={18} className="text-[#FFDC7B]"/>คลิปสอนเล่น</h2><PlaqueLeaf/></div>{video?.type==='youtube'?<iframe title={`คลิปสอนเล่น ${g.name}`} src={video.url} className="w-full aspect-video rounded-xl" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen loading="lazy"/>:video?.type==='file'?<video controls playsInline className="w-full rounded-xl" src={video.url}/>:<p className="detail-empty-copy text-sm">ยังไม่มีคลิปสอนเล่น</p>}</section>
  {(g.infoSource||g.lastVerified)&&<p className="text-xs text-[#A38463] text-center">{g.infoSource?.startsWith('https://')?<a className="underline" href={g.infoSource} target="_blank" rel="noopener noreferrer">แหล่งข้อมูล</a>:g.infoSource}{g.infoSource&&g.lastVerified?' • ':''}{g.lastVerified?`ตรวจสอบล่าสุด: ${g.lastVerified}`:''}</p>}
  {relatedGames.length > 0 && onRelatedOpen && <section className={card}><div className="detail-plaque-row"><h2><BookOpen size={18} className="text-[#FFDC7B]"/>เกมแนวใกล้เคียง</h2><PlaqueLeaf/></div><div className="detail-related-grid">{relatedGames.map(game => <BookshelfCard key={game.id} game={game} onOpen={()=>onRelatedOpen(game)}/>)}</div></section>}
  <button type="button" className="detail-top" onClick={()=>window.scrollTo({top:0,behavior:'smooth'})}><ArrowUp size={18}/>กลับขึ้นด้านบน</button>
  {expandedImage && <div role="dialog" aria-modal="true" aria-label="รูปวิธีเตรียมเกมเต็มจอ" onClick={()=>setExpandedImage(null)} className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-3 cursor-zoom-out print:hidden">
   <button type="button" autoFocus onClick={()=>setExpandedImage(null)} aria-label="ปิดรูป" className="absolute top-4 right-4 z-10 rounded-full bg-white/15 p-2 text-white"><X size={24}/></button>
   <img src={expandedImage} alt="รูปวิธีเตรียมเกมเต็มจอ กดอีกครั้งเพื่อปิด" className="max-w-full max-h-full object-contain"/>
  </div>}
 </article>;
}
