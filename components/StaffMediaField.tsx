'use client';
import { useRef, useState } from 'react';
import { uploadGameFile, isProduction } from '../lib/firebaseCatalog';
import { prepareGameImage } from '../lib/prepareGameImage';
import { videoSource } from '../lib/videoUrl';

type Props = { id: string; kind: 'cover'|'banner'|'setup'|'video'; value: string; onChange: (url: string) => void; onError: (message: string) => void; onPending?: (delta:number)=>void; disabled?: boolean; showLabel?: boolean };
export default function StaffMediaField({id,kind,value,onChange,onError,onPending,disabled,showLabel=true}:Props) {
 const input = useRef<HTMLInputElement>(null);
 const [busy,setBusy] = useState(false);
 const video = kind==='video';
 const uploadKind = kind==='banner'?'cover':kind;
 async function receive(file?: File) {
  if (!file || busy) return;
  if (disabled && video) { onError('บันทึกเกมใหม่ก่อน แล้วจึงอัปโหลดวิดีโอ'); return; }
  setBusy(true);
  onPending?.(1);
  try { onChange(video ? await uploadGameFile(id,file,uploadKind) : await prepareGameImage(file,kind as 'cover'|'banner'|'setup',isProduction())); }
  catch (error) { onError(error instanceof Error ? error.message : 'อัปโหลดไม่สำเร็จ'); }
  finally { setBusy(false); onPending?.(-1); }
 }
  const previewSrc = value.startsWith('/images/')
    ? `${process.env.NEXT_PUBLIC_BASE_PATH || ''}${value}`
    : value;
  const labelText = kind==='cover'?'รูปหน้ากล่อง (แนะนำ 900 × 900 px)':kind==='banner'?'รูป Banner แนวนอน (แนะนำ 1280 × 560 px)':kind==='setup'?'รูปวิธีเตรียมเกม (แนะนำ 1200 × 900 px)':'คลิปสอนเล่น';
  return <div className="space-y-2" onPaste={e=>{const file=Array.from(e.clipboardData.files).find(f=>video?f.type.startsWith('video/'):f.type.startsWith('image/'));if(file){e.preventDefault();void receive(file);}}}>
  {showLabel && <label className="block font-bold">{labelText} (URL หรือไฟล์)</label>}
  <div className="flex flex-wrap gap-2"><input aria-label={`${kind} URL`} value={value.startsWith('data:image/')?'รูปจากเครื่อง (รอบันทึกข้อมูล)':value} readOnly={value.startsWith('data:image/')} onChange={e=>onChange(e.target.value)} placeholder={video?'ลิงก์ YouTube หรือวิดีโอ':'https://...'} className="min-w-0 flex-1 h-9 px-3 rounded-lg border border-[#E5D8C8]"/><button type="button" disabled={busy || (video && (disabled || !isProduction()))} onClick={()=>input.current?.click()} className="px-3 py-1.5 rounded-lg border border-[#E5D8C8] disabled:opacity-50">{busy?'กำลังเตรียมรูป':'เลือกรูป/ไฟล์'}</button><button type="button" onClick={()=>onChange('')} className="px-3 py-1.5 rounded-lg border border-[#E5D8C8]">ลบ</button></div>
  <input ref={input} type="file" accept={video?'video/mp4,video/webm':'image/jpeg,image/png,image/webp'} hidden onChange={e=>{void receive(e.target.files?.[0]);e.target.value='';}}/>
  <p className="text-[11px] text-[#79532E]">{video?'MP4/WebM ไม่เกิน 50 MB · วิดีโอต้องใช้ Firebase Storage':'JPG/PNG/WebP ไม่เกิน 8 MB · รูปจะถูกแปลงเป็น WebP · เว็บจริงอัปโหลดเข้า Firebase Storage เมื่อกดบันทึก'} · วางไฟล์จาก Clipboard ได้เมื่อเบราว์เซอร์รองรับ</p>
  {previewSrc && (video ? videoSource(previewSrc)?.type==='youtube'? <iframe title="ตัวอย่างคลิป" src={videoSource(previewSrc)?.url} className="w-full max-w-sm aspect-video rounded-lg" allowFullScreen/>:<video controls src={previewSrc} className="w-full max-w-sm rounded-lg"/>:<img src={previewSrc} alt="ตัวอย่างก่อนบันทึก" className="h-36 max-w-full object-contain rounded-lg border bg-[#FAF6EE]"/>)}
 </div>;
}
