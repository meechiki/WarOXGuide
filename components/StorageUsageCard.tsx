'use client';
import { useRef } from 'react';
import { Database, ExternalLink, X } from 'lucide-react';
import { useStaffStorageUsage } from '../lib/firebaseCatalog';

const FREE_BYTES=1024**3;
const CONSOLE_URL='https://console.firebase.google.com/project/warox-guide/firestore/usage';
const mb=(bytes:number)=>bytes===0?'0':bytes<10_000_000?(bytes/1_000_000).toFixed(2):(bytes/1_000_000).toFixed(1);

export default function StorageUsageCard({production,gameBytes,catalogStatus}:{production:boolean;gameBytes:number|null;catalogStatus?:string}){
 const usage=useStaffStorageUsage(production);
 const dialog=useRef<HTMLDialogElement>(null);
 const ready=production && catalogStatus==='ready' && gameBytes!==null && usage.media!==null && usage.siteBytes!==null && !usage.error;
 const media=usage.media;
 const mediaBytes=media?media.coverBytes+media.bannerBytes+media.setupBytes+media.siteBytes:0;
 const total=ready?gameBytes+usage.siteBytes!+mediaBytes:0;
 const percent=total/FREE_BYTES*100;
 const color=percent>=90?'#B93824':percent>=70?'#B67B19':'#528B53';
 const remaining=Math.max(0,FREE_BYTES-total);
 return <>
  <button type="button" onClick={()=>dialog.current?.showModal()} className="bg-white rounded-xl border border-[#EFE6D8] p-3 text-left min-w-0 hover:border-[#C49A50] focus-visible:outline-2 focus-visible:outline-[#C49A50]" aria-haspopup="dialog">
   <div className="flex items-center gap-1.5 text-[11px] text-[#79532E]"><Database size={14} className="shrink-0"/>พื้นที่ Firebase</div>
   {ready?<><div className="text-sm sm:text-base font-extrabold text-[#503520] tabular-nums leading-snug mt-1">{mb(total)} / 1,074 MB</div>
    <div className="h-1.5 mt-1 rounded-full bg-[#F0E8DA] overflow-hidden" role="meter" aria-label="สัดส่วนยอดข้อมูลที่นับได้ต่อโควตา" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(100,Math.round(percent))}>
     <div className="h-full rounded-full" style={{width:`${Math.min(100,percent)}%`,background:color}}/>
    </div>
    <div className="text-[10px] mt-1 text-[#79532E]">{percent.toFixed(1)}% · ยอดประมาณการ</div></>:<div className="text-xs font-semibold mt-1 text-[#79532E]">{!production?'ดูบนเว็บจริง':usage.error||catalogStatus==='error'?'โหลดไม่ได้ · ดู Usage': 'กำลังโหลดข้อมูล…'}</div>}
  </button>
  <dialog ref={dialog} className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl border border-[#E5D8C8] bg-[#FFFAF1] p-4 text-[#503520] shadow-xl backdrop:bg-black/50">
   <div className="flex items-center justify-between gap-3">
    <h2 className="flex items-center gap-2 text-base font-extrabold"><Database size={20}/>พื้นที่ Firebase</h2>
    <button type="button" autoFocus onClick={()=>dialog.current?.close()} aria-label="ปิด" className="rounded-full border bg-white p-2"><X size={18}/></button>
   </div>
   <div className="mt-3 rounded-xl bg-white p-3 border border-[#EFE6D8]">
    <div className="text-xs text-[#79532E]">โควตาอ้างอิง Spark · Firestore</div>
    <strong className="text-xl">1 GiB</strong>
    <span className="text-xs ml-2">≈ 1,074 MB</span>
   </div>
   {ready?<div className="space-y-3 mt-3">
    <div className="rounded-xl bg-white border border-[#EFE6D8] p-3">
     <div className="text-xs text-[#79532E]">ยอดข้อมูลที่นับได้ (ประมาณการ)</div>
     <div className="text-2xl font-extrabold">{mb(total)} MB</div>
     <div className="h-2 mt-2 rounded bg-[#F0E8DA] overflow-hidden"><div className="h-full" style={{width:`${Math.min(percent,100)}%`,background:color}}/></div>
     <p className="text-xs mt-1 font-semibold" style={{color}}>{percent.toFixed(1)}% · {percent>=90?'ยอดที่นับใกล้หรือเกินโควตา':percent>=70?'ควรตรวจสอบและจัดการพื้นที่':'ยอดที่นับต่ำกว่า 70%'}</p>
     <p className="text-xs mt-1">พื้นที่คงเหลือตามยอดนับไม่เกิน {mb(remaining)} MB</p>
    </div>
    <div className="rounded-xl bg-white border border-[#EFE6D8] p-3 text-xs space-y-2">
     <h3 className="font-bold text-sm">รายละเอียดขนาดข้อมูล</h3>
     {([['ข้อมูลเกม (รวมรูปเก่าที่ฝังในเกม)',gameBytes],['ตั้งค่าหน้าเว็บไซต์',usage.siteBytes!],['รูปหน้ากล่อง',media!.coverBytes],['รูป Banner เกม',media!.bannerBytes],['รูปวิธีเตรียมเกม',media!.setupBytes],['รูปหน้าเว็บไซต์/ไอคอน',media!.siteBytes]] as const).map(([label,bytes])=><div key={label} className="flex justify-between items-center gap-3 border-b border-[#F0E8DA] pb-1.5"><span>{label}</span><strong className="tabular-nums whitespace-nowrap">{mb(bytes)} MB</strong></div>)}
     <p className="text-[#79532E]">รูปแยกที่เริ่มนับตั้งแต่เวอร์ชันนี้: {media!.imageCount} ไฟล์ (รวมรูปเก่าที่เปลี่ยนออกแต่ยังไม่ได้ลบ)</p>
    </div>
   </div>:<p className="my-3 text-sm">{!production?'หน้านี้เป็น Preview ไม่ได้อ่านโควตาเว็บจริง':usage.error||catalogStatus==='error'?'ยังอ่านข้อมูลประมาณการไม่ได้ กรุณาตรวจสอบการ Deploy Firestore Rules หรือเปิด Usage โดยตรง':'กำลังรอข้อมูลจาก Firebase'}</p>}
   <p className="mt-3 text-xs leading-relaxed text-[#79532E]">ตัวเลขนี้คำนวณจากขนาด JSON/Base64 ที่นับได้ใน Firestore ไม่รวมดัชนี ข้อมูลระบบ และรูปแยกก่อนเริ่มนับ จึงอาจต่ำกว่ายอดใช้งานจริง ไม่รวม Firebase Hosting หรือ Storage และไม่ใช่ข้อมูลการเรียกเก็บเงิน</p>
   <a href={CONSOLE_URL} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center justify-center gap-2 rounded-xl bg-[#75492A] p-3 text-sm font-bold text-white">ตรวจสอบยอดจริงใน Firebase Usage <ExternalLink size={14}/></a>
   <p className="text-[11px] mt-1 text-[#79532E]">ต้องมีสิทธิ์เข้าถึงโปรเจกต์ของบริษัท</p>
  </dialog>
 </>;
}
