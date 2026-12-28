'use client';
import { useRef, useState } from 'react';
import { isProduction, isImageReference } from '../lib/firebaseCatalog';
import FirestoreImage from './FirestoreImage';
import { imageBytes, prepareGameImage } from '../lib/prepareGameImage';
import { videoSource } from '../lib/videoUrl';

type Props = { id: string; kind: 'cover'|'banner'|'setup'|'video'; value: string; onChange: (url: string) => void; onError: (message: string) => void; onPending?: (delta:number)=>void; disabled?: boolean; showLabel?: boolean };
export default function StaffMediaField({id,kind,value,onChange,onError,onPending,disabled,showLabel=true}:Props) {
 const input = useRef<HTMLInputElement>(null);
 const [busy,setBusy] = useState(false);
 const video = kind==='video';
 const [compression,setCompression]=useState<{before:number;after:number}|null>(null);
 async function receive(file?: File) {
  if (!file || busy) return;
  if(!video && file.size>8*1024*1024){onError('รูปใหญ่เกิน 8 MB');return;}
  if (video) { onError('Spark รองรับคลิปผ่าน URL เท่านั้น'); return; }
  setBusy(true);
  onPending?.(1);
  try { const prepared=await prepareGameImage(file,kind as 'cover'|'banner'|'setup',isProduction()); setCompression({before:file.size,after:imageBytes(prepared)});onChange(prepared); }
  catch (error) { onError(error instanceof Error ? error.message : 'อัปโหลดไม่สำเร็จ'); }
  finally { setBusy(false); onPending?.(-1); }
 }
  const previewSrc=value;
  const labelText = kind==='cover'?'รูปหน้ากล่อง (แนะนำ 900 × 900 px)':kind==='banner'?'รูป Banner แนวนอน (แนะนำ 1280 × 560 px)':kind==='setup'?'รูปวิธีเตรียมเกม (แนะนำ 1200 × 900 px)':'คลิปสอนเล่น';
  return <div className="space-y-2" onPaste={e=>{const file=Array.from(e.clipboardData.files).find(f=>video?f.type.startsWith('video/'):f.type.startsWith('image/'));if(file){e.preventDefault();void receive(file);}}}>
  {showLabel && <label className="block font-bold">{labelText} (URL หรือไฟล์)</label>}
  <div className="flex flex-wrap gap-2"><input aria-label={`${kind} URL`} value={value.startsWith('data:image/')?'รูปจากเครื่อง (รอบันทึกข้อมูล)':isImageReference(value)?'รูปใน Firebase':value} readOnly={value.startsWith('data:image/')||isImageReference(value)} onChange={e=>onChange(e.target.value)} placeholder={video?'ลิงก์ YouTube หรือวิดีโอ':'https://...'} className="min-w-0 flex-1 h-9 px-3 rounded-lg border border-[#E5D8C8]"/><button type="button" disabled={busy || video} onClick={()=>input.current?.click()} className="px-3 py-1.5 rounded-lg border border-[#E5D8C8] disabled:opacity-50">{busy?'กำลังเตรียมรูป':'เลือกรูป/ไฟล์'}</button><button type="button" onClick={()=>{setCompression(null);onChange('');}} className="px-3 py-1.5 rounded-lg border border-[#E5D8C8]">ลบ</button></div>
  <input ref={input} type="file" accept={video?'video/mp4,video/webm':'image/jpeg,image/png,image/webp'} hidden onChange={e=>{void receive(e.target.files?.[0]);e.target.value='';}}/>
  <p className="text-[11px] text-[#79532E]">{video?'ใส่ URL YouTube หรือ URL วิดีโอ · อัปโหลดไฟล์พักไว้ในแผน Spark':'JPG/PNG/WebP ไม่เกิน 8 MB · รูปจะแปลงเป็น WebP · เว็บจริงบันทึกรูปแยกใน Firestore เมื่อกดบันทึก'} · วางไฟล์จาก Clipboard ได้เมื่อเบราว์เซอร์รองรับ</p>
  {!video && compression && (kind==='setup'||value.startsWith('data:image/')) && <p role="status" className="text-xs font-semibold text-[#39733e]">รูปล่าสุด: ต้นฉบับ {(compression.before/1000).toFixed(1)} KB → WebP {(compression.after/1000).toFixed(1)} KB</p>}
  {previewSrc && (video ? videoSource(previewSrc)?.type==='youtube'? <iframe title="ตัวอย่างคลิป" src={videoSource(previewSrc)?.url} className="w-full max-w-sm aspect-video rounded-lg" allowFullScreen/>:<video controls src={previewSrc} className="w-full max-w-sm rounded-lg"/>:<FirestoreImage src={previewSrc} alt="ตัวอย่างก่อนบันทึก" className="h-36 max-w-full object-contain rounded-lg border bg-[#FAF6EE]"/>)}
 </div>;
}
