'use client';

import { useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ExternalLink,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Lock,
  Menu,
  Move,
  Pipette,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  type AssetKey,
  BANNER_SPECS,
  BANNER_REFERENCE_WIDTH,
  BANNER_MENU_SIZE,
  bannerLength,
  bannerMenuPositionStyle,
  type BannerAlign,
  type BannerBackdrop,
  type BannerKey,
  type BannerTextBox,
  DEFAULT_MENU_POSITION,
  EXTRA_IMAGE_SPECS,
  type ExtraImageSpec,
  type MenuPosition,
  getBannerTextBoxes,
  prepareBannerImage,
  saveSiteBanners,
  textBoxStyle,
  useSiteBannersState,
  loadSiteBanners,
  type SiteBanners,
} from '../lib/themeAssets';
import BannerTextContent from './BannerTextContent';
import { isProduction,isImageReference,getImageSource } from '../lib/firebaseCatalog';
import FirestoreImage from './FirestoreImage';
import { imageBytes } from '../lib/prepareGameImage';

type EyeDropperConstructor = new () => { open: () => Promise<{ sRGBHex: string }> };

function pickColor(onPick: (hex: string) => void) {
  const Ctor = (window as unknown as { EyeDropper?: EyeDropperConstructor }).EyeDropper;
  if (!Ctor) return;
  new Ctor()
    .open()
    .then((result) => {
      if (result?.sRGBHex) onPick(result.sRGBHex);
    })
    .catch(() => {});
}

function ExtraImageCard({
  spec,
  value,
  onSave,
  onPending,
}: {
  spec: ExtraImageSpec;
  value: string;
  onSave: (key: AssetKey, next: string) => void;
  onPending: (delta:number)=>void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [urlDraft, setUrlDraft] = useState(value.startsWith('data:') || isImageReference(value) ? '' : value);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [compression,setCompression]=useState('');

  async function handleFile(file?: File) {
    if (!file) return;
    setBusy(true);
    onPending(1);
    setError('');
    try {
      const prepared=await prepareBannerImage(file,spec.key.startsWith('homeIcon')||spec.key==='finderRandomArt'?'icon':'art');
      setCompression(`ต้นฉบับ ${(file.size/1000).toFixed(1)} KB → WebP ${(imageBytes(prepared)/1000).toFixed(1)} KB`);
      onSave(spec.key, prepared);
      setUrlDraft('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'อัปโหลดไม่สำเร็จ');
    } finally {
      setBusy(false);
      onPending(-1);
    }
  }

  return (
    <div className="rounded-xl border border-[#E5D8C8] bg-[#FFFAF1] p-3 flex flex-col gap-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h4 className="text-xs font-extrabold text-[#503520]">{spec.title}</h4>
          <p className="text-[11px] text-[#79532E]">{spec.recommendedText}</p>
        </div>
        <span className="shrink-0 rounded-lg bg-[#FFE4A3]/70 px-2 py-0.5 text-[10px] font-bold text-[#503520]">
          {spec.ratioText}
        </span>
      </div>

      <div className="flex items-center gap-3">
        <div
          className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-[#DFCCA9] bg-white"
          style={{
            backgroundImage:
              'linear-gradient(45deg,#f5efe6 25%,transparent 25%),linear-gradient(-45deg,#f5efe6 25%,transparent 25%),linear-gradient(45deg,transparent 75%,#f5efe6 75%),linear-gradient(-45deg,transparent 75%,#f5efe6 75%)',
            backgroundSize: '12px 12px',
            backgroundPosition: '0 0,0 6px,6px -6px,-6px 0',
          }}
        >
          {value ? (
            <FirestoreImage src={value} alt={spec.title} className="h-full w-full object-contain" />
          ) : (
            <span className="text-[10px] font-semibold text-[#9A7A58] text-center px-1">ค่าเดิม</span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              disabled={busy}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-lg bg-[#75492A] px-2.5 py-1.5 text-[11px] font-bold text-[#FFF6DC] disabled:opacity-50 cursor-pointer"
            >
              <Upload size={12} />
              {busy ? 'กำลังย่อ…' : 'เลือกรูป'}
            </button>
            <input
              ref={inputRef}
              type="file"
              accept="image/png,image/webp,image/jpeg"
              hidden
              onChange={(e) => {
                void handleFile(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            {value && (
              <button
                type="button"
                onClick={() => {
                  onSave(spec.key, '');
                  setUrlDraft('');
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-[#E5D8C8] bg-white px-2 py-1.5 text-[11px] font-bold text-[#79532E] cursor-pointer"
              >
                <RotateCcw size={12} />
                คืนค่าเดิม
              </button>
            )}
          </div>
          <div className="flex gap-1">
            <input
              type="url"
              value={urlDraft}
              onChange={(e) => setUrlDraft(e.target.value)}
              placeholder="หรือวาง URL รูป..."
              className="min-w-0 flex-1 rounded-lg border border-[#DFCCA9] bg-white px-2 py-1 text-[11px] text-[#503520]"
            />
            <button
              type="button"
              onClick={() => {
                const trimmed = urlDraft.trim();
                if (trimmed) onSave(spec.key, trimmed);
              }}
              className="rounded-lg border border-[#D8B88C] bg-[#FFE4A3] px-2 py-1 text-[11px] font-bold text-[#503520] cursor-pointer"
            >
              ใช้
            </button>
          </div>
        </div>
      </div>
      {compression && <p className="text-xs text-green-800">{compression}</p>}
      {error && <p className="text-[11px] font-semibold text-[#B93824]">{error}</p>}
    </div>
  );
}

export default function StaffBannerManager({ gameCount }: { gameCount: number }) {
  const cloud = useSiteBannersState();
  const [draft,setDraft] = useState<SiteBanners | null>(null);
  const [draftRevision,setDraftRevision] = useState(0);
  const [publishing,setPublishing] = useState(false);
  const [publishNotice,setPublishNotice] = useState('');
  const [pendingFiles,setPendingFiles] = useState(0);
  const banners = draft ?? cloud.banners;
  function updateDraft(next:SiteBanners) {
    if (draft === null) setDraftRevision(cloud.revision);
    setDraft(next);
    setPublishNotice('');
  }
  async function publish() {
    if (!cloud.ready || publishing || pendingFiles || busy || !draft) return;
    setPublishing(true);
    setPublishNotice('');
    try {
      await saveSiteBanners(draft,draftRevision);
      setDraft(null);
      setPublishNotice(isProduction()?'เผยแพร่แล้ว · ซิงก์กับหน้าลูกค้า':'บันทึกตัวอย่างในเครื่องแล้ว');
    } catch (err) {
      setPublishNotice(err instanceof Error ? err.message : 'บันทึกไม่สำเร็จ');
    } finally { setPublishing(false); }
  }
  async function downloadConfig() {
    const value={...(draft ?? cloud.banners)};
    try{
      for(const key of [...BANNER_SPECS,...EXTRA_IMAGE_SPECS].map(s=>s.key)){
        const src=value[key];
        if(src && isImageReference(src))value[key]=await getImageSource(src);
      }
    }catch{setPublishNotice('สำรองรูปจาก Firebase ไม่สำเร็จ กรุณาลองอีกครั้ง');return;}
    const url = URL.createObjectURL(new Blob([JSON.stringify(value)],{type:'application/json'}));
    const link=document.createElement('a');
    link.href=url;link.download='warox-banner-backup.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  async function importConfig(file?:File) {
    if (!file) return;
    try {
      if(file.size>50*1024*1024) throw Error('ไฟล์สำรองใหญ่เกินกำหนด');
      const value=JSON.parse(await file.text()) as SiteBanners;
      if(!value || typeof value!=='object' || Array.isArray(value))throw Error('ไฟล์ไม่ถูกต้อง');
      if(!window.confirm('นำเข้าค่าจากไฟล์เป็นฉบับร่าง? ยังไม่เปลี่ยนหน้าลูกค้าจนกดเผยแพร่'))return;
      const clean:SiteBanners={};
      for(const key of [...BANNER_SPECS,...EXTRA_IMAGE_SPECS].map(s=>s.key)){
        if(typeof value[key]==='string' && /^(https:\/\/|data:image\/(jpeg|png|webp);base64,|\/images\/)/.test(value[key]!))clean[key]=value[key];
      }
      // Import only images; existing text positions remain intact.
      updateDraft({...banners,...clean});
      setPublishNotice('นำเข้ารูปแล้ว ตรวจสอบก่อนเผยแพร่');
    }catch(err){setPublishNotice(err instanceof Error?err.message:'เปิดไฟล์ไม่สำเร็จ');}
  }
  const [activeTab, setActiveTab] = useState<BannerKey>('homeHero');
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<
    | { type: 'box'; id: string; startX: number; startY: number; boxX: number; boxY: number }
    | { type: 'resize-w'; id: string; startX: number; startW: number }
    | { type: 'resize-size'; id: string; startX: number; startY: number; startSize: number }
    | { type: 'menu'; startX: number; startY: number; pos: MenuPosition }
    | null
  >(null);
  const [urlDraft, setUrlDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [bannerCompression,setBannerCompression]=useState('');
  const supportsEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;

  const spec = BANNER_SPECS.find((s) => s.key === activeTab)!;
  const extraSpecs = EXTRA_IMAGE_SPECS.filter((e) => e.page === activeTab);
  const imageValue = banners[activeTab] || '';
  const previewSrc = imageValue || spec.defaultPath;
  const boxes = getBannerTextBoxes(banners, activeTab);
  const activeBox = boxes.find((b) => b.id === selectedBoxId) || boxes[0] || null;
  const menuPos: MenuPosition = banners.menuPosition || DEFAULT_MENU_POSITION;

  function saveAsset(key: AssetKey, nextValue: string) {
    if (draft === null) setDraftRevision(cloud.revision);
    setDraft(previous=>{
      const updated={...(previous ?? cloud.banners)};
      if(nextValue)updated[key]=nextValue;
      else delete updated[key];
      return updated;
    });
    setPublishNotice('');
  }

  function saveBoxes(nextBoxes: BannerTextBox[]) {
    updateDraft({
      ...banners,
      textBoxes: { ...(banners.textBoxes || {}), [activeTab]: nextBoxes },
    });
  }

  function patchBox(id: string, partial: Partial<BannerTextBox>) {
    saveBoxes(
      boxes.map((b) => {
        if (b.id !== id) return b;
        let nextText = partial.text ?? b.text;
        if (spec.supportsDynamicCount && b.lockedCount && !nextText.includes('{count}')) {
          nextText = `${nextText.trim()} {count}`.trim();
        }
        return { ...b, ...partial, text: nextText };
      })
    );
  }

  function addTextBox() {
    const id = `box-${Date.now()}`;
    const newBox: BannerTextBox = {
      id,
      enabled: true,
      text: 'ข้อความใหม่',
      x: 50,
      y: 50,
      size: 15,
      bold: true,
      color: '#442818',
      strokeWidth: 0,
      strokeColor: '#FFFFFF',
      align: 'center',
      backdrop: 'none',
    };
    saveBoxes([...boxes, newBox]);
    setSelectedBoxId(id);
  }

  function deleteBox(id: string) {
    const target = boxes.find((b) => b.id === id);
    if (!target || (spec.supportsDynamicCount && target.lockedCount)) return;
    const next = boxes.filter((b) => b.id !== id);
    saveBoxes(next);
    if (selectedBoxId === id) setSelectedBoxId(next[0]?.id || null);
  }

  function saveMenuPos(pos: MenuPosition) {
    updateDraft({ ...banners, menuPosition: pos });
  }

  function resetCurrentPageBanner() {
    const updated = { ...banners };
    delete updated[activeTab];
    if (updated.textBoxes) {
      const next = { ...updated.textBoxes };
      delete next[activeTab];
      updated.textBoxes = next;
    }
    updateDraft(updated);
    setSelectedBoxId(null);
    setUrlDraft('');
  }

  async function handleBannerFile(file?: File) {
    if (!file) return;
    setBusy(true);
    setErrorMsg('');
    try {
      const prepared=await prepareBannerImage(file,activeTab==='homeHero'?'homeHero':'pageBanner');
      setBannerCompression(`ต้นฉบับ ${(file.size/1000).toFixed(1)} KB → WebP ${(imageBytes(prepared)/1000).toFixed(1)} KB`);
      saveAsset(activeTab, prepared);
      setUrlDraft('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'อัปโหลดไม่สำเร็จ');
    } finally {
      setBusy(false);
    }
  }

  function handlePointerMove(clientX: number, clientY: number) {
    const el = previewRef.current;
    const drag = draggingRef.current;
    if (!el || !drag) return;
    const rect = el.getBoundingClientRect();
    if (drag.type === 'box') {
      const x = Math.max(5, Math.min(95, Math.round(drag.boxX + ((clientX - drag.startX) / rect.width) * 100)));
      const y = Math.max(8, Math.min(92, Math.round(drag.boxY + ((clientY - drag.startY) / rect.height) * 100)));
      patchBox(drag.id, { x, y });
    } else if (drag.type === 'resize-w') {
      const deltaPct = ((clientX - drag.startX) / rect.width) * 100 * 2;
      const width = Math.max(12, Math.min(96, Math.round(drag.startW + deltaPct)));
      patchBox(drag.id, { width });
    } else if (drag.type === 'resize-size') {
      const delta = ((clientX - drag.startX + (clientY - drag.startY)) * BANNER_REFERENCE_WIDTH / rect.width) / 4;
      const size = Math.max(8, Math.min(40, Math.round(drag.startSize + delta)));
      patchBox(drag.id, { size });
    } else {
      const scale = BANNER_REFERENCE_WIDTH / rect.width;
      const top = Math.max(0, Math.min(148 - BANNER_MENU_SIZE, Math.round(drag.pos.top + (clientY - drag.startY) * scale)));
      const right = Math.max(0, Math.min(BANNER_REFERENCE_WIDTH - BANNER_MENU_SIZE, Math.round(drag.pos.right - (clientX - drag.startX) * scale)));
      saveMenuPos({ top, right });
    }
  }

  return (
    <section
      id="staff-banners"
      className="rounded-2xl border border-[#E5D8C8] bg-white p-4 shadow-xs space-y-3"
    >
      {/* Clean header — no "(หน้าแรก / คลังเกม / แนะนำเกม)" */}
      <div className="flex flex-wrap items-center justify-between gap-2 pr-10">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-[#C49A50]" />
          <h2 className="text-base font-extrabold text-[#503520]">
            จัดการรูปปกและข้อความหน้าหลัก
          </h2>
        </div>
        <a
          href={spec.previewHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 rounded-full border border-[#D8B88C] bg-[#FFFAF1] px-3 py-1 text-[11px] font-bold text-[#6B4223] hover:bg-[#FFE4A3]"
        >
          เปิดดูหน้าจริง
          <ExternalLink size={12} />
        </a>
      </div>

      {/* 3 Page Tabs */}
      <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#F5EDE0] p-1">
        {BANNER_SPECS.map((s) => {
          const count = 1 + EXTRA_IMAGE_SPECS.filter((e) => e.page === s.key).length;
          const active = activeTab === s.key;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => {
                setActiveTab(s.key);
                setBannerCompression('');
                setSelectedBoxId(null);
                setErrorMsg('');
                setUrlDraft('');
              }}
              className={`rounded-lg py-2 text-xs font-extrabold transition cursor-pointer ${
                active
                  ? 'bg-[#75492A] text-[#FFF6DC] shadow-xs'
                  : 'text-[#6B4223] hover:bg-[#EFE2CE]'
              }`}
            >
              {s.tabLabel} ({count})
            </button>
          );
        })}
      </div>

      <p className="text-[11px] text-[#79532E]">
        ปรับรูปและข้อความในฉบับร่างก่อน กดบันทึกหรือเผยแพร่เมื่อเรียบร้อย · ลากข้อความและปุ่ม 3 ขีดเพื่อย้ายตำแหน่ง
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <button type="button" disabled={!cloud.ready || !draft || publishing || busy || pendingFiles>0} onClick={()=>void publish()} className="rounded-xl bg-[#75492A] px-3 py-2 text-xs font-bold text-white disabled:opacity-50">
          {publishing?'กำลังบันทึก…':isProduction()?'เผยแพร่หน้าลูกค้า':'บันทึกตัวอย่าง'}
        </button>
        <button type="button" disabled={publishing || busy || pendingFiles>0} onClick={()=>{setDraft(null);setPublishNotice('');}} className="rounded-xl border px-3 py-2 text-xs">ทิ้งฉบับร่าง</button>
        <button type="button" onClick={()=>void downloadConfig()} className="rounded-xl border px-3 py-2 text-xs">สำรองรูป (JSON)</button>
        <label className="rounded-xl border px-3 py-2 text-xs cursor-pointer">นำเข้ารูปสำรอง
          <input type="file" accept="application/json,.json" hidden disabled={!cloud.ready || publishing || busy || pendingFiles>0} onChange={e=>{void importConfig(e.target.files?.[0]);e.target.value='';}}/>
        </label>
        {isProduction() && <button type="button" disabled={!cloud.ready || publishing || busy || pendingFiles>0} onClick={()=>{if(window.confirm('นำรูปและการตั้งค่าจาก Local Storage ของเครื่องนี้มาเป็นฉบับร่าง?'))updateDraft({...banners,...loadSiteBanners()});}} className="rounded-xl border px-3 py-2 text-xs">นำค่าจากเครื่องเดิม</button>}
      </div>
      {(!cloud.ready || cloud.error || publishNotice) && <div role="status" className="text-xs text-[#79532E] space-y-1">
        <p>{cloud.error || publishNotice || 'กำลังโหลดการตั้งค่า…'}</p>
        {!cloud.ready && <p>แสดงรูปและการตั้งค่าที่มีในเครื่องเท่านั้น · ยังไม่สามารถเผยแพร่จนกว่าจะเชื่อมต่อฐานข้อมูลสำเร็จ</p>}
        {cloud.error && isProduction() && <a href="https://console.firebase.google.com/project/warox-guide/firestore/usage" target="_blank" rel="noopener noreferrer" className="font-bold underline">ตรวจ Firebase Usage</a>}
      </div>}
      <fieldset disabled={!cloud.ready || publishing || busy || pendingFiles>0} className="space-y-3 min-w-0">
      {/* Main Banner Editor */}
      <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFAF1] p-3.5 space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-extrabold text-[#503520]">{spec.title}</h3>
            <p className="text-xs text-[#79532E]">{spec.description}</p>
          </div>
          <span className="rounded-xl bg-[#FFE4A3]/70 border border-[#DFC07D] px-2.5 py-1 text-[11px] font-bold text-[#503520]">
            แนะนำ: {spec.recommendedText} · {spec.ratioText}
          </span>
        </div>

        {/* Live Interactive Preview */}
        <div
          ref={previewRef}
          data-banner-preview={activeTab}
          className="relative w-full overflow-hidden rounded-xl outline outline-1 outline-[#DFCCA9] bg-[#FFF6E9] select-none touch-none"
          style={{ aspectRatio: `${spec.width} / ${spec.height}`, containerType: 'inline-size' }}
          onPointerMove={(e) => handlePointerMove(e.clientX, e.clientY)}
          onPointerUp={() => {
            draggingRef.current = null;
          }}
          onPointerCancel={() => {
            draggingRef.current = null;
          }}
        >
          {previewSrc ? (
            <FirestoreImage
              src={previewSrc}
              alt={`ตัวอย่าง ${spec.title}`}
              className="pointer-events-none block h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-[#9A7A58]">
              ใช้หัวข้อมาตรฐานพร้อมกิ่งใบไม้ (ยังไม่ได้ใส่รูป Banner)
            </div>
          )}

          {/* Draggable Multi Text Boxes */}
          {boxes.map((box) => {
            if (!box.enabled) return null;
            const selected = activeBox?.id === box.id;
            return (
              <div
                key={box.id}
                role="button"
                tabIndex={0}
                title="คลิกเพื่อเลือก / ลากเพื่อย้ายตำแหน่ง"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setSelectedBoxId(box.id);
                  draggingRef.current = { type: 'box', id: box.id, startX: e.clientX, startY: e.clientY, boxX: box.x, boxY: box.y };
                  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                  handlePointerMove(e.clientX, e.clientY);
                }}
                data-banner-box={box.id}
                style={{ ...textBoxStyle(box), cursor: 'grab' }}
                className={selected ? 'outline-2 outline-dashed outline-[#C99235]' : 'hover:outline-1 hover:outline-dashed hover:outline-[#C99235]/60'}
              >
                <BannerTextContent text={box.text} count={spec.supportsDynamicCount ? gameCount : undefined} />
                {selected && (
                  <>
                    {/* Right edge width resize handle */}
                    <span
                      role="separator"
                      title="ลากเพื่อปรับความกว้างกล่องข้อความ"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        const parent = (e.currentTarget.parentElement as HTMLElement);
                        const pRect = previewRef.current?.getBoundingClientRect();
                        const startW = box.width || (pRect ? Math.round((parent.getBoundingClientRect().width / pRect.width) * 100) : 50);
                        draggingRef.current = { type: 'resize-w', id: box.id, startX: e.clientX, startW };
                        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                      }}
                      className="absolute -right-1.5 top-1/2 h-5 w-2.5 -translate-y-1/2 cursor-ew-resize rounded-full border border-[#8E562C] bg-[#FFE4A3]"
                    />
                    {/* Bottom-right corner font-size resize handle */}
                    <span
                      role="separator"
                      title="ลากเพื่อขยาย/ย่อขนาดตัวอักษร"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        draggingRef.current = {
                          type: 'resize-size',
                          id: box.id,
                          startX: e.clientX,
                          startY: e.clientY,
                          startSize: box.size,
                        };
                        (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
                      }}
                      className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 cursor-nwse-resize rounded-full border-2 border-[#8E562C] bg-[#FFE4A3]"
                    />
                  </>
                )}
              </div>
            );
          })}

          {/* Draggable 3-line menu button */}
          <div
            role="button"
            tabIndex={0}
            data-banner-menu-preview="true"
            aria-label="ลากเพื่อย้ายปุ่ม 3 ขีด"
            title="ลากเพื่อย้ายปุ่ม 3 ขีด (ใช้ตำแหน่งเดียวกันทั้ง 3 หน้า)"
            onPointerDown={(e) => {
              e.stopPropagation();
              draggingRef.current = { type: 'menu', startX: e.clientX, startY: e.clientY, pos: menuPos };
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              handlePointerMove(e.clientX, e.clientY);
            }}
            style={{ ...bannerMenuPositionStyle(menuPos), width: bannerLength(BANNER_MENU_SIZE), height: bannerLength(BANNER_MENU_SIZE), borderWidth: bannerLength(1.6) }}
            className="absolute z-[3] flex cursor-grab items-center justify-center rounded-full border-solid border-[#895b36] bg-[#FFF8EC] text-[#6a3f22] shadow-sm outline outline-1 outline-dashed outline-[#B93824] active:cursor-grabbing"
          >
            <Menu style={{ width: bannerLength(22), height: bannerLength(22), strokeWidth: 2.5 }} className="pointer-events-none" />
          </div>
        </div>

        {/* Upload / URL / Reset */}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#75492A] px-3 py-2 text-xs font-bold text-[#FFF6DC] disabled:opacity-50 cursor-pointer"
          >
            <Upload size={14} />
            {busy ? 'กำลังเตรียมรูป…' : 'เลือกรูปปก (PNG/WebP/JPG)'}
          </button>
          <input
            ref={inputRef}
            type="file"
            accept="image/png,image/webp,image/jpeg"
            hidden
            onChange={(e) => {
              void handleBannerFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
          <input
            type="url"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="หรือวาง URL รูปปก..."
            className="min-w-[150px] flex-1 rounded-xl border border-[#DFCCA9] bg-white px-3 py-1.5 text-xs text-[#503520]"
          />
          <button
            type="button"
            onClick={() => {
              const trimmed = urlDraft.trim();
              if (trimmed) saveAsset(activeTab, trimmed);
            }}
            className="rounded-xl border border-[#D8B88C] bg-[#FFE4A3] px-3 py-2 text-xs font-bold text-[#503520] cursor-pointer"
          >
            ใช้ URL
          </button>
          <button
            type="button"
            onClick={resetCurrentPageBanner}
            className="inline-flex items-center gap-1 rounded-xl border border-[#E5D8C8] bg-white px-3 py-2 text-xs font-bold text-[#79532E] cursor-pointer"
          >
            <RotateCcw size={14} />
            คืนค่าหน้านี้
          </button>
        </div>
        {bannerCompression && <p className="text-xs text-green-800">{bannerCompression}</p>}
        {errorMsg && <p className="text-xs font-semibold text-[#B93824]">{errorMsg}</p>}

        {/* Multi Text Box List + Editor */}
        <div className="rounded-xl border border-[#E8D8BC] bg-white p-3 space-y-2.5 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-[#503520]">
              <Move size={14} className="text-[#C49A50]" />
              กล่องข้อความบนรูปปก ({boxes.length})
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={addTextBox}
                className="inline-flex items-center gap-1 rounded-lg bg-[#75492A] px-2.5 py-1.5 text-[11px] font-bold text-[#FFF6DC] cursor-pointer"
              >
                <Plus size={13} />
                เพิ่มกล่องข้อความ
              </button>
              <button
                type="button"
                onClick={() => saveMenuPos(DEFAULT_MENU_POSITION)}
                className="rounded-lg border border-[#DFCCA9] bg-[#FAF6EE] px-2 py-1.5 text-[11px] font-bold text-[#6B4223] cursor-pointer"
              >
                รีเซ็ตปุ่ม 3 ขีด
              </button>
            </div>
          </div>

          {boxes.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {boxes.map((b, idx) => {
                const selected = activeBox?.id === b.id;
                const locked = Boolean(spec.supportsDynamicCount && b.lockedCount);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setSelectedBoxId(b.id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                      selected
                        ? 'bg-[#FFE4A3] border-[#C99235] text-[#43240F]'
                        : 'bg-[#FFFAF1] border-[#E5D8C8] text-[#6B4223]'
                    }`}
                  >
                    {locked && <Lock size={11} className="text-[#9E6B24]" />}
                    <span className="max-w-[120px] truncate">{b.text || `กล่องที่ ${idx + 1}`}</span>
                  </button>
                );
              })}
            </div>
          )}

          {activeBox && (
            <div className="space-y-2.5 border-t border-[#F0E5D3] pt-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={activeBox.text}
                  onChange={(e) => patchBox(activeBox.id, { text: e.target.value })}
                  placeholder={activeBox.lockedCount ? 'ต้องมี {count} อยู่ในข้อความ' : 'พิมพ์ข้อความ...'}
                  className="min-w-[180px] flex-1 rounded-lg border border-[#DFCCA9] bg-[#FFFAF1] px-2.5 py-1.5 text-xs font-bold text-[#442818]"
                />
                <button
                  type="button"
                  onClick={() => patchBox(activeBox.id, { enabled: !activeBox.enabled })}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-bold cursor-pointer ${
                    activeBox.enabled
                      ? 'bg-[#E1F2D5] border-[#B8D9A2] text-[#2F6B24]'
                      : 'bg-[#F5EFE6] border-[#DFD2C0] text-[#79532E]'
                  }`}
                >
                  {activeBox.enabled ? <Eye size={13} /> : <EyeOff size={13} />}
                  {activeBox.enabled ? 'แสดง' : 'ซ่อน'}
                </button>
                {!(spec.supportsDynamicCount && activeBox.lockedCount) ? (
                  <button
                    type="button"
                    onClick={() => deleteBox(activeBox.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#E8BEB4] bg-[#FDF0EC] px-2 py-1.5 text-[11px] font-bold text-[#A03324] cursor-pointer"
                  >
                    <Trash2 size={13} />
                    ลบ
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-[#FFF2C9] px-2 py-1.5 text-[11px] font-bold text-[#8A5D0C]">
                    <Lock size={12} />
                    ล็อก {'{count}'}
                  </span>
                )}
              </div>

              <div className="grid gap-2 sm:grid-cols-2">
                <label className="space-y-1 font-semibold text-[#6B4223]">
                  ขนาดตัวอักษร ({activeBox.size})
                  <input
                    type="range"
                    min={8}
                    max={40}
                    value={activeBox.size}
                    onChange={(e) => patchBox(activeBox.id, { size: Number(e.target.value) })}
                    className="w-full accent-[#8E562C]"
                  />
                </label>
                <label className="space-y-1 font-semibold text-[#6B4223]">
                  ความหนาขอบตัวอักษร ({activeBox.strokeWidth}px)
                  <input
                    type="range"
                    min={0}
                    max={4}
                    step={0.5}
                    value={activeBox.strokeWidth}
                    onChange={(e) => patchBox(activeBox.id, { strokeWidth: Number(e.target.value) })}
                    className="w-full accent-[#8E562C]"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-[#6B4223]">สีข้อความ</span>
                  <input
                    type="color"
                    value={activeBox.color}
                    onChange={(e) => patchBox(activeBox.id, { color: e.target.value })}
                    className="h-7 w-7 cursor-pointer rounded border border-[#DFCCA9] bg-white p-0.5"
                  />
                  {supportsEyeDropper && (
                    <button
                      type="button"
                      title="ดูดสีข้อความ"
                      onClick={() => pickColor((hex) => patchBox(activeBox.id, { color: hex }))}
                      className="flex h-7 w-7 items-center justify-center rounded border border-[#DFCCA9] bg-[#FFFAF1] text-[#503520] cursor-pointer"
                    >
                      <Pipette size={13} />
                    </button>
                  )}
                </div>

                {activeBox.strokeWidth > 0 && (
                  <div className="flex items-center gap-1">
                    <span className="font-semibold text-[#6B4223]">สีขอบ</span>
                    <input
                      type="color"
                      value={activeBox.strokeColor}
                      onChange={(e) => patchBox(activeBox.id, { strokeColor: e.target.value })}
                      className="h-7 w-7 cursor-pointer rounded border border-[#DFCCA9] bg-white p-0.5"
                    />
                  </div>
                )}

                <button
                  type="button"
                  aria-pressed={activeBox.bold}
                  onClick={() => patchBox(activeBox.id, { bold: !activeBox.bold })}
                  className={`flex h-7 w-7 items-center justify-center rounded border cursor-pointer ${
                    activeBox.bold
                      ? 'bg-[#FFE4A3] border-[#C99235] text-[#43240F]'
                      : 'bg-white border-[#DFCCA9] text-[#79532E]'
                  }`}
                >
                  <Bold size={13} />
                </button>

                <div className="flex items-center gap-1">
                  {([
                    ['left', AlignLeft],
                    ['center', AlignCenter],
                    ['right', AlignRight],
                  ] as const).map(([align, Icon]) => (
                    <button
                      key={align}
                      type="button"
                      aria-pressed={activeBox.align === align}
                      onClick={() => patchBox(activeBox.id, { align: align as BannerAlign })}
                      className={`flex h-7 w-7 items-center justify-center rounded border cursor-pointer ${
                        activeBox.align === align
                          ? 'bg-[#FFE4A3] border-[#C99235] text-[#43240F]'
                          : 'bg-white border-[#DFCCA9] text-[#79532E]'
                      }`}
                    >
                      <Icon size={13} />
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1">
                  {([
                    ['none', 'ไม่มีพื้น'],
                    ['shadow', 'เงา'],
                    ['soft', 'ครีมโปร่ง'],
                  ] as const).map(([mode, label]) => (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={activeBox.backdrop === mode}
                      onClick={() => patchBox(activeBox.id, { backdrop: mode as BannerBackdrop })}
                      className={`rounded-lg border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                        activeBox.backdrop === mode
                          ? 'bg-[#FFE4A3] border-[#C99235] text-[#43240F]'
                          : 'bg-white border-[#DFCCA9] text-[#79532E]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <span className="text-[11px] text-[#8C6D4F]">
                  ตำแหน่ง X:{activeBox.x}% Y:{activeBox.y}%
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Extra Replaceable Images for This Page (5 on Home, 3 on Recommendation) */}
      {extraSpecs.length > 0 && (
        <div className="space-y-2 pt-1">
          <h3 className="text-xs font-extrabold text-[#503520]">
            รูปอื่น ๆ ในหน้า{spec.tabLabel} (แนะนำไฟล์ PNG พื้นหลังโปร่งใส)
          </h3>
          <div className="grid gap-2 sm:grid-cols-2">
            {extraSpecs.map((extra) => (
              <ExtraImageCard
                key={extra.key}
                spec={extra}
                value={banners[extra.key] || ''}
                onSave={saveAsset}
                onPending={delta=>setPendingFiles(n=>n+delta)}
              />
            ))}
          </div>
        </div>
      )}
      </fieldset>
    </section>
  );
}
