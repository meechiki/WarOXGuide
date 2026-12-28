'use client';

import { useRef, useState } from 'react';
import { Image as ImageIcon, RotateCcw, Upload, Menu } from 'lucide-react';
import {
  BANNER_SPECS,
  type BannerKey,
  type BannerSpec,
  prepareBannerImage,
  saveSiteBanners,
  useSiteBanners,
} from '../lib/themeAssets';

function BannerEditorCard({
  spec,
  value,
  onSave,
}: {
  spec: BannerSpec;
  value: string;
  onSave: (key: BannerKey, next: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [urlDraft, setUrlDraft] = useState(value.startsWith('data:') ? '' : value);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const previewSrc = value || spec.defaultPath;

  async function handleFile(file?: File) {
    if (!file) return;
    setBusy(true);
    setMessage('');
    try {
      const prepared = await prepareBannerImage(file, spec.width * 2);
      onSave(spec.key, prepared);
      setUrlDraft('');
      setMessage('บันทึกรูปใหม่เรียบร้อยแล้ว (แสดงผลทันทีในเบราว์เซอร์นี้)');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'ไม่สามารถเปลี่ยนรูปได้');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFAF1] p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-[#503520]">{spec.title}</h3>
          <p className="text-xs text-[#79532E]">{spec.description}</p>
        </div>
        <div className="rounded-xl bg-[#FFE4A3]/70 border border-[#DFC07D] px-2.5 py-1 text-[11px] font-bold text-[#503520]">
          ขนาดแนะนำ: {spec.recommendedText} · อัตราส่วน {spec.ratioText}
        </div>
      </div>

      {/* Live Preview with locked 3-line menu safe-zone indicator */}
      <div
        className="relative w-full overflow-hidden rounded-xl border border-[#DFCCA9] bg-[#FFF6E9]"
        style={{ aspectRatio: `${spec.width} / ${spec.height}` }}
      >
        {previewSrc ? (
          <img
            src={previewSrc}
            alt={`ตัวอย่าง ${spec.title}`}
            className="block h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-[#9A7A58]">
            ใช้หัวข้อมาตรฐานพร้อมกิ่งใบไม้ (ยังไม่ได้ใส่รูป Banner)
          </div>
        )}
        {/* Locked text overlays so Staff sees EXACTLY where live HTML text sits over their image */}
        {spec.key === 'libraryBanner' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute flex flex-col items-center justify-center text-center"
            style={{ left: '39%', right: '2%', top: '40%', bottom: '16%' }}
          >
            <span className="rounded bg-[#FFF8EC]/70 px-1.5 py-0.5 text-[11px] sm:text-sm font-black leading-tight text-[#442818] border border-dashed border-[#C99235]">
              คลังเกมของร้าน WAROX
            </span>
            <span className="mt-0.5 rounded bg-[#FFF8EC]/70 px-1.5 text-[9px] sm:text-[11px] font-bold text-[#5A371D]">
              ✦ รวมบอร์ดเกมทั้งหมด 204 เกม ✦
            </span>
          </div>
        )}
        {spec.key === 'finderBanner' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-12"
          >
            <span className="rounded bg-[#FFF8EC]/75 px-2 py-0.5 text-sm sm:text-lg font-black leading-tight text-[#442818] border border-dashed border-[#C99235]">
              วันนี้เล่นอะไรดี?
            </span>
            <span className="mt-1 rounded bg-[#FFF8EC]/75 px-2 py-0.5 text-[9px] sm:text-xs font-bold text-[#5A371D]">
              ให้ WAROX ช่วยแนะนำบอร์ดเกมที่เหมาะกับคุณในวันนี้!
            </span>
          </div>
        )}
        {/* Locked 3-line hamburger button zone indicator */}
        <div
          aria-hidden="true"
          title="ตำแหน่งปุ่ม 3 ขีด (ห้ามย้าย/ห้ามวางข้อความทับ)"
          className="pointer-events-none absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-dashed border-[#B93824] bg-[#FFF8EC]/90 text-[#503520] shadow-sm"
        >
          <Menu size={18} />
        </div>
      </div>

      <p className="text-[11px] text-[#8C6D4F]">
        <strong className="text-[#B93824]">ตำแหน่งปุ่ม 3 ขีดคงที่:</strong> {spec.menuSafeZoneNote} · ปุ่มล่าง 3 ปุ่ม (หน้าแรก, คลังเกม, แนะนำเกม) ถูกล็อกตำแหน่งถาวร
      </p>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#75492A] px-3 py-2 text-xs font-bold text-[#FFF6DC] disabled:opacity-50 cursor-pointer"
        >
          <Upload size={14} />
          {busy ? 'กำลังเตรียมรูป…' : 'เลือกรูปจากเครื่อง'}
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          hidden
          onChange={(e) => {
            void handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <input
          type="url"
          value={urlDraft}
          onChange={(e) => setUrlDraft(e.target.value)}
          placeholder="หรือวาง URL รูปภาพ (https://...)"
          className="min-w-[180px] flex-1 rounded-xl border border-[#DFCCA9] bg-white px-3 py-1.5 text-xs text-[#503520]"
        />
        <button
          type="button"
          onClick={() => {
            const trimmed = urlDraft.trim();
            if (!trimmed) return;
            onSave(spec.key, trimmed);
            setMessage('บันทึก URL รูปใหม่เรียบร้อยแล้ว');
          }}
          className="rounded-xl border border-[#D8B88C] bg-[#FFE4A3] px-3 py-2 text-xs font-bold text-[#503520] cursor-pointer"
        >
          ใช้ URL
        </button>
        {value && (
          <button
            type="button"
            onClick={() => {
              onSave(spec.key, '');
              setUrlDraft('');
              setMessage('รีเซ็ตกลับเป็นรูปเริ่มต้นแล้ว');
            }}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E5D8C8] bg-white px-3 py-2 text-xs font-bold text-[#79532E] cursor-pointer"
          >
            <RotateCcw size={14} />
            คืนค่าเดิม
          </button>
        )}
      </div>
      {message && <p className="text-xs font-semibold text-[#2F6B24]">{message}</p>}
    </div>
  );
}

export default function StaffBannerManager() {
  const banners = useSiteBanners();

  function updateBanner(key: BannerKey, nextValue: string) {
    const updated = { ...banners };
    if (nextValue) updated[key] = nextValue;
    else delete updated[key];
    saveSiteBanners(updated);
  }

  return (
    <section
      id="staff-banners"
      className="rounded-2xl border border-[#E5D8C8] bg-white p-4 shadow-xs space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-[#C49A50]" />
          <h2 className="text-base font-extrabold text-[#503520]">
            จัดการรูปปกหน้าหลัก (หน้าแรก / คลังเกม / แนะนำเกม)
          </h2>
        </div>
        <span className="rounded-full bg-[#FAF6EE] border border-[#E5D8C8] px-2.5 py-1 text-[11px] font-semibold text-[#79532E]">
          บันทึกในเบราว์เซอร์นี้ (Preview Local Storage)
        </span>
      </div>
      <p className="text-xs text-[#79532E]">
        เปลี่ยนรูปปกได้ทั้ง 3 หน้าโดยปุ่ม 3 ขีดด้านบนขวาและปุ่มนำทาง 3 ปุ่มด้านล่างจะถูกล็อกตำแหน่งและขนาดเท่ากันทุกหน้าเสมอ
        (หากต้องการให้ซิงก์ข้ามเครื่องบน Firebase Production ต้องเพิ่มสิทธิ์ Firestore/Storage Rule ภายหลัง)
      </p>
      <div className="grid gap-3">
        {BANNER_SPECS.map((spec) => (
          <BannerEditorCard
            key={spec.key}
            spec={spec}
            value={banners[spec.key] || ''}
            onSave={updateBanner}
          />
        ))}
      </div>
    </section>
  );
}
