'use client';
import {useState,useEffect} from 'react';
import {Sparkles,Zap,ArrowLeft,ArrowRight,Users,Clock,BookOpen,Scale,Search,Dices} from 'lucide-react';
import GameCard,{type Game} from './GameCard';
import { type BannerTextBox, textBoxStyle } from '../lib/themeAssets';
type Answers={count:number;types:string[];time:string;experience:string;group:string;mood:string;mode:string;language:string;exclude:string[]};
const initial:Answers={count:4,types:[],time:'',experience:'',group:'',mood:'',mode:'',language:'',exclude:[]};
const types=['ปาร์ตี้','กลยุทธ์','ร่วมมือ','จับโกหก','อื่น ๆ','ไม่จำกัด'];
const button='finder-choice rounded-xl border border-[#DFCCA9] bg-[#FFFAF0] px-3 py-3 font-semibold text-sm text-[#4A2D19] transition-all cursor-pointer';
const primary='finder-primary rounded-xl bg-[#75492A] text-[#FFF6DC] px-4 py-3 font-bold cursor-pointer';
export default function SmartFinder({
 games,
 onOpen,
 bannerUrl,
 textBoxes,
 quickArt,
 quizArt,
 randomArt,
}:{
 games:Game[];
 onOpen:(g:Game)=>void;
 bannerUrl?:string;
 textBoxes?:BannerTextBox[];
 quickArt?:string;
 quizArt?:string;
 randomArt?:string;
}){
 const [view,setView]=useState<'home'|'quick'|'quiz'|'results'|'compare'|'random'|'randomResult'>('home');
 const [drawn,setDrawn]=useState<string[]>([]);const [randomId,setRandomId]=useState('');
 const [a,setA]=useState<Answers>(initial);const [step,setStep]=useState(0);const [offset,setOffset]=useState(0);const [compare,setCompare]=useState<string[]>([]);const [origin,setOrigin]=useState<'quick'|'quiz'>('quick');
 useEffect(()=>{try{const saved=localStorage.getItem('warox-finder-v1');if(saved)setA({...initial,...JSON.parse(saved)})}catch{}},[]);
 function patch(p:Partial<Answers>){setA(old=>({...old,...p}))}
 function finish(){try{localStorage.setItem('warox-finder-v1',JSON.stringify(a))}catch{}setOffset(0);setCompare([]);setOrigin(view==='quiz'?'quiz':'quick');setView('results')}
 const pool=games.filter(g=>!g.hidden&&!g.deletedAt&&g.inStore!==false&&!g.requiresGameId&&g.lo<=a.count&&g.hi>=a.count&&!a.exclude.includes(g.id));
 function draw(){const eligible=games.filter(g=>!g.hidden&&!g.deletedAt&&g.inStore!==false&&!g.requiresGameId&&g.lo<=a.count&&g.hi>=a.count);const fresh=eligible.filter(g=>!drawn.includes(g.id));const options=fresh.length?fresh:eligible.filter(g=>g.id!==randomId);const pick=options[Math.floor(Math.random()*options.length)]||eligible[0];setRandomId(pick?.id||'');setDrawn(pick?(fresh.length?[...drawn,pick.id]:[pick.id]):[]);setView('randomResult')}
 const randomGame=games.find(g=>g.id===randomId);
 const ranked=pool.filter(g=>!a.types.length||a.types.includes('ไม่จำกัด')||a.types.includes(g.type||'อื่น ๆ')).filter(g=>!a.time||a.time==='any'||(g.minutes!=null&&g.minutes<=Number(a.time))).filter(g=>a.mode!=='ร่วมมือ'||g.type==='ร่วมมือ').map(g=>{
 const reasons=[`รองรับผู้เล่น ${a.count} คน`];let score=0;
 if(a.types.includes(g.type||'')){score+=30;reasons.push('ตรงแนวเกมที่เลือก')}
 if(a.experience==='มือใหม่'&&g.level==='ง่าย'||a.experience==='เซียน'&&g.level==='ยาก'||a.experience==='เล่นบ้าง'&&g.level==='กลาง'){score+=25;reasons.push('ระดับความยากตรงกับประสบการณ์')}
 if(a.time&&a.time!=='any'&&g.minutes!=null&&g.minutes<=Number(a.time)){score+=20;reasons.push('อยู่ในเวลาที่กำหนด')}
 return {g,score,reasons};
 }).sort((x,y)=>y.score-x.score||x.g.id.localeCompare(y.g.id));
 const results=ranked.slice(offset,offset+5);
 const choices=(values:string[],current:string,choose:(v:string)=>void)=><div className="grid grid-cols-2 gap-2">{values.map(v=><button key={v} type="button" aria-pressed={current===v} className={button+(current===v?' !bg-[#FFE4A3] !border-[#C49A50]':'')} onClick={()=>choose(v)}>{v}</button>)}</div>;
 const count=<div className="flex items-center justify-between gap-3"><button className={button} onClick={()=>patch({count:Math.max(1,a.count-1)})}>−</button><label className="flex items-center gap-2"><Users size={18}/><input aria-label="จำนวนผู้เล่น" type="number" min={1} max={30} value={a.count} onChange={e=>patch({count:Math.min(30,Math.max(1,Number(e.target.value)||1))})} className="w-16 text-center font-bold text-xl bg-transparent"/> คน</label><button className={button} onClick={()=>patch({count:Math.min(30,a.count+1)})}>+</button></div>;
 const genres=<div className="grid grid-cols-2 gap-2">{types.map(t=><button key={t} aria-pressed={a.types.includes(t)} className={button+(a.types.includes(t)?' !bg-[#FFE4A3]':'')} onClick={()=>patch({types:t==='ไม่จำกัด'?['ไม่จำกัด']:a.types.includes(t)?a.types.filter(x=>x!==t):[...a.types.filter(x=>x!=='ไม่จำกัด'),t]})}>{t}</button>)}</div>;
 const times=<div className="grid grid-cols-3 gap-2">{['15','30','60','90','120','any'].map(t=><button key={t} aria-pressed={a.time===t} className={button+(a.time===t?' !bg-[#FFE4A3]':'')} onClick={()=>patch({time:t})}>{t==='any'?'120+ / ไม่จำกัด':t+' นาที'}</button>)}</div>;
 const titles=['มากันกี่คน?','วันนี้มากับใคร?','เล่นบอร์ดเกมเก่งแค่ไหน?','อยากเล่นแนวไหน?','อยากได้บรรยากาศแบบไหน?','มีเวลาเล่นเท่าไหร่?','ความต้องการเพิ่มเติม'];
 const ready=[a.count>0,!!a.group,!!a.experience,a.types.length>0&&!!a.mode,!!a.mood,!!a.time,!!a.language][step];
 return <section className="fantasy-finder space-y-4">
 {view!=='home'&&<button type="button" className="cozy-finder-back" onClick={()=>setView(view==='compare'?'results':'home')}><ArrowLeft size={18}/>ย้อนกลับ</button>}
 {view==='home'&&<div className="cozy-finder-home">
  <header className={`cozy-finder-heading${bannerUrl ? ' has-custom-banner' : ''}`} style={bannerUrl ? { containerType: 'inline-size' } : undefined}>
   {bannerUrl && (
    <img className="cozy-finder-bg-banner" src={bannerUrl} alt="" aria-hidden="true" />
   )}
   {!bannerUrl && (
    <>
     <svg className="finder-leaf finder-leaf-left" viewBox="0 0 64 40" aria-hidden="true"><path d="M4 34C18 30 32 18 46 6" fill="none" stroke="#8ea15a" strokeWidth="2.5" strokeLinecap="round"/><ellipse cx="18" cy="24" rx="9" ry="5" transform="rotate(-38 18 24)" fill="#b9c67a"/><ellipse cx="32" cy="14" rx="8" ry="4.5" transform="rotate(-24 32 14)" fill="#a4b468"/><ellipse cx="44" cy="8" rx="6.5" ry="3.8" transform="rotate(-48 44 8)" fill="#c7d18f"/></svg>
     <svg className="finder-leaf finder-leaf-right" viewBox="0 0 64 40" aria-hidden="true"><path d="M4 34C18 30 32 18 46 6" fill="none" stroke="#8ea15a" strokeWidth="2.5" strokeLinecap="round"/><ellipse cx="18" cy="24" rx="9" ry="5" transform="rotate(-38 18 24)" fill="#b9c67a"/><ellipse cx="32" cy="14" rx="8" ry="4.5" transform="rotate(-24 32 14)" fill="#a4b468"/><ellipse cx="44" cy="8" rx="6.5" ry="3.8" transform="rotate(-48 44 8)" fill="#c7d18f"/></svg>
     <span className="finder-title-art" aria-hidden="true"/>
    </>
   )}
   {bannerUrl && textBoxes ? (
    textBoxes.map((box) =>
     box.enabled ? (
      <div
       key={box.id}
       style={{
        position: 'absolute',
        left: `${box.x}%`,
        top: `${box.y}%`,
        transform: 'translate(-50%, -50%)',
        textAlign: box.align,
        width: box.width ? `${box.width}%` : undefined,
        maxWidth: '96%',
        pointerEvents: 'none',
        zIndex: 2,
        ...(box.backdrop === 'soft'
         ? {
            background: 'rgba(255,248,236,0.78)',
            backdropFilter: 'blur(2px)',
            padding: '4px 10px',
            borderRadius: 12,
           }
         : {}),
       }}
      >
       <span
        style={{
         ...textBoxStyle(box),
         fontSize: `clamp(9px, ${(box.size / 414) * 100}cqw, 40px)`,
         whiteSpace: 'pre-wrap',
        }}
       >
        {box.text}
       </span>
      </div>
     ) : null
    )
   ) : (
    <div className="cozy-finder-heading-copy">
     <h1>วันนี้เล่นอะไรดี?</h1>
     <p>ให้ WAROX ช่วยแนะนำบอร์ดเกม<br/>ที่เหมาะกับคุณในวันนี้!</p>
    </div>
   )}
  </header>
  <div className="cozy-finder-actions">
   {([{title:'แนะนำเกมด่วน',desc:'เลือกไม่กี่ข้อ ก็ได้เกมที่เล่นได้ทันที เหมาะสำหรับคนที่อยากเริ่มเล่นเลย!',cta:'เริ่มเลย',Icon:Zap,mode:'quick',customArt:quickArt},{title:'ค้นหาเกมที่ใช่',desc:'ตอบคำถามสั้น ๆ เพื่อให้เราแนะนำเกมที่ตรงกับกลุ่มของคุณมากที่สุด',cta:'เริ่มค้นหา',Icon:Search,mode:'quiz',customArt:quizArt}] as const).map(({title,desc,cta,Icon,mode,customArt})=><button key={mode} type="button" onClick={()=>{setStep(0);if(mode==='quick')setA(old=>({...initial,count:old.count}));setView(mode)}} className={'cozy-finder-action cozy-finder-'+mode}>{customArt ? <img src={customArt} alt="" aria-hidden="true" className="finder-mascot-custom-img"/> : <span aria-hidden="true" className={'finder-mascot-art finder-art-'+mode}/>}<span className="finder-action-copy"><strong><Icon aria-hidden="true"/>{title}</strong><small>{desc}</small><span className="finder-cta">{cta} <ArrowRight aria-hidden="true"/></span></span></button>)}
  </div>
  <button type="button" className="cozy-random-action" onClick={()=>{setDrawn([]);setRandomId('');setView('random')}}>{randomArt ? <img src={randomArt} alt="" aria-hidden="true" className="finder-random-custom-img"/> : <span aria-hidden="true" className="finder-random-art"/>}<span><strong>เลือกไม่ถูก? ให้เราสุ่ม!</strong><small>ลองเปิดประสบการณ์กับเกมใหม่ ๆ</small></span><span className="finder-random-arrow"><ArrowRight aria-hidden="true"/></span></button>
 </div>}
 {view==='random'&&<div className="cozy-finder-card space-y-4"><h1 className="cozy-finder-plaque"><Dices size={20}/>มากันกี่คน?</h1>{count}<button type="button" className={primary+' w-full'} onClick={draw}>สุ่มเกมเลย</button></div>}
 {view==='randomResult'&&<div className="cozy-finder-card space-y-4"><h1 className="cozy-finder-plaque"><Dices size={20}/>เกมที่สุ่มได้</h1>{randomGame?<GameCard game={randomGame} onOpen={()=>onOpen(randomGame)}/>:<p>ไม่พบเกมที่รองรับจำนวนผู้เล่นนี้</p>}<button type="button" className={primary+' w-full'} onClick={draw}>สุ่มใหม่</button><button type="button" className={button+' w-full'} onClick={()=>{setDrawn([]);setView('random')}}>เปลี่ยนจำนวนผู้เล่น</button></div>}
 {view==='quick'&&<div className="cozy-finder-card space-y-4"><h1 className="cozy-finder-plaque"><Zap size={20}/>แนะนำด่วน</h1><h2 className="cozy-finder-sublabel"><Users size={16}/>จำนวนผู้เล่น</h2>{count}<h2 className="cozy-finder-sublabel"><Sparkles size={16}/>แนวเกม</h2>{genres}<h2 className="cozy-finder-sublabel"><Clock size={16}/>เวลาเล่น</h2>{times}<button type="button" className={primary+' w-full'} onClick={finish}>ดูเกมที่แนะนำ</button></div>}
 {view==='quiz'&&<div className="cozy-finder-card space-y-4"><div className="cozy-finder-progress-head"><p className="text-sm font-bold text-[#6B4223]">คำถาม {step+1} จาก 7</p></div><div className="cozy-finder-progress" role="progressbar" aria-valuenow={step+1} aria-valuemin={1} aria-valuemax={7}>{titles.map((_,i)=><span key={i} className={'cozy-finder-progress-step '+(i<=step?'is-active':'')}/>)}</div><h1 className="cozy-finder-plaque"><BookOpen size={20}/>{titles[step]}</h1>{step===0&&count}{step===1&&choices(['แฟน','เพื่อน','ครอบครัว','เพื่อนร่วมงาน','คนเพิ่งรู้จัก'],a.group,v=>patch({group:v}))}{step===2&&choices(['มือใหม่','เล่นบ้าง','เซียน'],a.experience,v=>patch({experience:v}))}{step===3&&<>{genres}{choices(['แข่งขัน','ร่วมมือ','อะไรก็ได้'],a.mode,v=>patch({mode:v}))}</>}{step===4&&choices(['ชิล','เฮฮา','จริงจัง','ลุ้นระทึก','ปั่นเพื่อน','ไม่จำกัด'],a.mood,v=>patch({mood:v}))}{step===5&&times}{step===6&&<>{choices(['ภาษาไทย','อังกฤษได้','ไม่จำกัด'],a.language,v=>patch({language:v}))}<label className="block text-sm font-semibold text-[#5B381E]">เกมที่ไม่อยากเล่นซ้ำ (ไม่เลือกหากไม่มี)<select multiple className="block w-full border border-[#DFCCA9] bg-[#FFFAF0] rounded-xl p-2 mt-2" value={a.exclude} onChange={e=>patch({exclude:Array.from(e.target.selectedOptions,x=>x.value)})}>{games.filter(g=>!g.hidden&&!g.deletedAt&&g.inStore!==false).map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label></>}<div className="flex justify-between gap-2"><button type="button" className={button} onClick={()=>step?setStep(step-1):setView('home')}>ย้อนกลับ</button><button type="button" disabled={!ready} className={primary+' disabled:opacity-40'} onClick={()=>step===6?finish():setStep(step+1)}>{step===6?'ดูผลแนะนำ':'ถัดไป'} <ArrowRight size={16} className="inline"/></button></div></div>}
 {view==='results'&&<div className="space-y-3"><div className="cozy-finder-card space-y-2"><h1 className="cozy-finder-plaque"><Sparkles size={20}/>ผลลัพธ์การแนะนำ</h1><p className="text-xs text-[#705036]">จัดอันดับจากข้อมูลจำนวนคน ประเภท เวลา และความยากที่มีอยู่ ข้อมูลภาษาและบรรยากาศยังไม่ครบ โปรดสอบถาม Staff</p><div className="flex flex-wrap gap-2 pt-1"><button type="button" className={button} onClick={()=>setView(origin)}>แก้ไขคำตอบ</button><button type="button" className={button} disabled={ranked.length<=offset+5} onClick={()=>setOffset(offset+5)}>ขอชุดใหม่</button><button type="button" className={button} disabled={compare.length<2} onClick={()=>setView('compare')}>เปรียบเทียบ ({compare.length}/3)</button></div></div>{!results.length&&<p className="cozy-finder-card text-center font-semibold">ไม่พบเกมตรงเงื่อนไข ลองปรับแนวเกมหรือเวลาเล่น</p>}<div className="grid grid-cols-2 gap-3">{results.map(({g,score,reasons},i)=><article key={g.id} className={'finder-result cozy-finder-result '+(i===0?'col-span-2 finder-best':'')}><p className="cozy-finder-rank">อันดับ {offset+i+1} · {score>=50?'เหมาะมาก':score>=25?'เหมาะสม':'พอใช้'}</p><GameCard game={g} onOpen={()=>onOpen(g)}/><p className="text-xs text-[#6B4A31] mt-2">{reasons.join(' • ')}</p><button type="button" className={button+' mt-2 w-full'+(compare.includes(g.id)?' !bg-[#FFE4A3] !border-[#C49A50]':'')} disabled={!compare.includes(g.id)&&compare.length>=3} onClick={()=>setCompare(old=>old.includes(g.id)?old.filter(x=>x!==g.id):[...old,g.id])}>{compare.includes(g.id)?'✓ เลือกแล้ว':'เปรียบเทียบ'}</button></article>)}</div></div>}
 {view==='compare'&&<div className="cozy-finder-card space-y-3"><h1 className="cozy-finder-plaque"><Scale size={20}/>เปรียบเทียบเกม</h1><div className="grid gap-2" style={{gridTemplateColumns:'repeat('+compare.length+',minmax(0,1fr))'}}>{compare.map(id=>games.find(g=>g.id===id)).filter((g):g is Game=>!!g).map(g=><div key={g.id} className="bg-[#FFFAF0] p-2 rounded-xl border border-[#E3D2B7]"><GameCard game={g} onOpen={()=>onOpen(g)}/><p className="text-xs text-[#6B4A31] mt-2">{g.type||'ยังไม่ระบุประเภท'}</p></div>)}</div></div>}
 </section>
}
