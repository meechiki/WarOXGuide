'use client';

import { useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Menu,
  Move,
  Pipette,
  RotateCcw,
  Upload,
} from 'lucide-react';
import {
  BANNER_SPECS,
  type BannerAlign,
  type BannerBackdrop,
  type BannerKey,
  type BannerSpec,
  type BannerTextConfig,
  DEFAULT_MENU_POSITION,
  type MenuPosition,
  getBannerTextConfig,
  prepareBannerImage,
  saveSiteBanners,
  useSiteBanners,
} from '../lib/themeAssets';

type EyeDropperConstructor = new () => { open: () => Promise<{ sRGBHex: string }> };

function pickColorWithEyeDropper(onPick: (hex: string) => void) {
  const Ctor = (window as unknown as { EyeDropper?: EyeDropperConstructor }).EyeDropper;
  if (!Ctor) return;
  const dropper = new Ctor();
  dropper
    .open()
    .then((result) => {
      if (result?.sRGBHex) onPick(result.sRGBHex);
    })
    .catch(() => {});
}

function backdropStyle(backdrop: BannerBackdrop): React.CSSProperties {
  if (backdrop === 'soft') {
    return {
      background: 'rgba(255, 248, 236, 0.78)',
      backdropFilter: 'blur(2px)',
      padding: '4px 10px',
      borderRadius: 12,
    };
  }
  if (backdrop === 'shadow') {
    return {
      textShadow: '0 1px 4px rgba(255,248,236,0.95), 0 0 10px rgba(255,248,236,0.85)',
    };
  }
  return {};
}

function BannerEditorCard({
  spec,
  imageValue,
  textConfig,
  menuPos,
  onSaveImage,
  onSaveText,
  onSaveMenuPos,
  onResetAll,
}: {
  spec: BannerSpec;
  imageValue: string;
  textConfig: BannerTextConfig;
  menuPos: MenuPosition;
  onSaveImage: (key: BannerKey, next: string) => void;
  onSaveText: (key: BannerKey, next: BannerTextConfig) => void;
  onSaveMenuPos: (pos: MenuPosition) => void;
  onResetAll: (key: BannerKey) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef<'text' | 'menu' | null>(null);
  const [urlDraft, setUrlDraft] = useState(imageValue.startsWith('data:') ? '' : imageValue);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const supportsEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;
  const previewSrc = imageValue || spec.defaultPath;

  function patchText(partial: Partial<BannerTextConfig>) {
    onSaveText(spec.key, { ...textConfig, ...partial });
  }

  function updatePositionFromPointer(clientX: number, clientY: number) {
    const el = previewRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = Math.max(8, Math.min(92, Math.round(((clientX - rect.left) / rect.width) * 100)));
    const y = Math.max(12, Math.min(88, Math.round(((clientY - rect.top) / rect.height) * 100)));
    patchText({ x, y });
  }

  function updateMenuPosFromPointer(clientX: number, clientY: number) {
    const el = previewRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // Map preview coordinates to a 414px reference frame width so it matches real screen px
    const scale = 414 / rect.width;
    const top = Math.max(0, Math.min(180, Math.round((clientY - rect.top - 18) * scale)));
    const right = Math.max(0, Math.min(340, Math.round((rect.right - clientX - 18) * scale)));
    onSaveMenuPos({ top, right });
  }

  async function handleFile(file?: File) {
    if (!file) return;
    setBusy(true);
    setMessage('');
    try {
      const prepared = await prepareBannerImage(file, spec.width * 2);
      onSaveImage(spec.key, prepared);
      setUrlDraft('');
      setMessage('บันทึกรูปใหม่เรียบร้อยแล้ว (แสดงผลทันทีในเบราว์เซอร์นี้)');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'ไม่สามารถเปลี่ยนรูปได้');
    } finally {
      setBusy(false);
    }
  }

  const renderedSubtitle = spec.supportsDynamicCount
    ? textConfig.subtitle.replace('{count}', '204')
    : textConfig.subtitle;

  return (
    <div className="rounded-2xl border border-[#E5D8C8] bg-[#FFFAF1] p-4 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-[#503520]">{spec.title}</h3>
          <p className="text-xs text-[#79532E]">{spec.description}</p>
        </div>
        <div className="rounded-xl bg-[#FFE4A3]/70 border border-[#DFC07D] px-2.5 py-1 text-[11px] font-bold text-[#503520]">
          ขนาดแนะนำ: {spec.recommendedText} · {spec.ratioText}
        </div>
      </div>

      {/* Interactive Live Preview with draggable text overlay */}
      <div
        ref={previewRef}
        className="relative w-full overflow-hidden rounded-xl border border-[#DFCCA9] bg-[#FFF6E9] select-none touch-none"
        style={{ aspectRatio: `${spec.width} / ${spec.height}`, containerType: 'inline-size' }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          if (draggingRef.current === 'text') updatePositionFromPointer(e.clientX, e.clientY);
          if (draggingRef.current === 'menu') updateMenuPosFromPointer(e.clientX, e.clientY);
        }}
        onPointerUp={() => {
          draggingRef.current = null;
        }}
        onPointerLeave={() => {
          draggingRef.current = null;
        }}
      >
        {previewSrc ? (
          <img
            src={previewSrc}
            alt={`ตัวอย่าง ${spec.title}`}
            className="pointer-events-none block h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-xs font-semibold text-[#9A7A58]">
            ใช้หัวข้อมาตรฐานพร้อมกิ่งใบไม้ (ยังไม่ได้ใส่รูป Banner)
          </div>
        )}

        {/* Draggable text overlay */}
        {textConfig.enabled && (textConfig.title || textConfig.subtitle) && (
          <div
            role="button"
            tabIndex={0}
            aria-label="ลากเพื่อย้ายตำแหน่งข้อความ"
            title="ลากเพื่อย้ายตำแหน่งข้อความบนรูปปก"
            onPointerDown={(e) => {
              draggingRef.current = 'text';
              (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
              updatePositionFromPointer(e.clientX, e.clientY);
            }}
            style={{
              position: 'absolute',
              left: `${textConfig.x}%`,
              top: `${textConfig.y}%`,
              transform: 'translate(-50%, -50%)',
              textAlign: textConfig.align,
              maxWidth: '82%',
              cursor: 'grab',
              ...backdropStyle(textConfig.backdrop),
            }}
            className="group z-[2] border border-dashed border-transparent hover:border-[#C99235] rounded-lg px-1"
          >
            {textConfig.title && (
              <div
                style={{
                  color: textConfig.titleColor,
                  fontSize: `clamp(11px, ${(textConfig.titleSize / 414) * 100}cqw, 36px)`,
                  lineHeight: 1.18,
                  fontWeight: 900,
                  whiteSpace: 'nowrap',
                }}
              >
                {textConfig.title}
              </div>
            )}
            {renderedSubtitle && (
              <div
                style={{
                  color: textConfig.subtitleColor,
                  fontSize: `clamp(8px, ${(textConfig.subtitleSize / 414) * 100}cqw, 20px)`,
                  lineHeight: 1.28,
                  fontWeight: 700,
                  marginTop: 2,
                }}
              >
                {renderedSubtitle}
              </div>
            )}
          </div>
        )}

        {/* Draggable 3-line hamburger button (shared position across Home, Library, and Recommendation) */}
        <div
          role="button"
          tabIndex={0}
          aria-label="ลากเพื่อย้ายปุ่ม 3 ขีด"
          title="ลากเพื่อย้ายปุ่ม 3 ขีด (ตำแหน่งเดียวทั้ง 3 หน้า)"
          onPointerDown={(e) => {
            e.stopPropagation();
            draggingRef.current = 'menu';
            (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
            updateMenuPosFromPointer(e.clientX, e.clientY);
          }}
          style={{
            top: `${(menuPos.top / 414) * 100}%`,
            right: `${(menuPos.right / 414) * 100}%`,
          }}
          className="absolute z-[3] flex h-9 w-9 cursor-grab items-center justify-center rounded-full border-2 border-dashed border-[#B93824] bg-[#FFF8EC]/95 text-[#503520] shadow-sm active:cursor-grabbing"
        >
          <Menu size={18} className="pointer-events-none" />
        </div>
      </div>

      {/* Image upload / URL controls */}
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
          className="min-w-[160px] flex-1 rounded-xl border border-[#DFCCA9] bg-white px-3 py-1.5 text-xs text-[#503520]"
        />
        <button
          type="button"
          onClick={() => {
            const trimmed = urlDraft.trim();
            if (!trimmed) return;
            onSaveImage(spec.key, trimmed);
            setMessage('บันทึก URL รูปใหม่เรียบร้อยแล้ว');
          }}
          className="rounded-xl border border-[#D8B88C] bg-[#FFE4A3] px-3 py-2 text-xs font-bold text-[#503520] cursor-pointer"
        >
          ใช้ URL
        </button>
        <button
          type="button"
          onClick={() => {
            onResetAll(spec.key);
            setUrlDraft('');
            setMessage('คืนค่าเริ่มต้นทั้งหมดของหน้านี้แล้ว');
          }}
          className="inline-flex items-center gap-1 rounded-xl border border-[#E5D8C8] bg-white px-3 py-2 text-xs font-bold text-[#79532E] cursor-pointer"
        >
          <RotateCcw size={14} />
          คืนค่าเดิม
        </button>
      </div>

      {/* Text Overlay Controls */}
      <div className="rounded-xl border border-[#E8D8BC] bg-white p-3 space-y-2.5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 font-extrabold text-[#503520]">
            <Move size={14} className="text-[#C49A50]" />
            ปรับแต่งข้อความบนรูปปก (ลากข้อความบนภาพด้านบนเพื่อย้ายได้)
          </span>
          <button
            type="button"
            onClick={() => patchText({ enabled: !textConfig.enabled })}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold border cursor-pointer ${
              textConfig.enabled
                ? 'bg-[#E1F2D5] border-[#B8D9A2] text-[#2F6B24]'
                : 'bg-[#F5EFE6] border-[#DFD2C0] text-[#79532E]'
            }`}
          >
            {textConfig.enabled ? <Eye size={13} /> : <EyeOff size={13} />}
            {textConfig.enabled ? 'กำลังแสดงข้อความ' : 'ซ่อนข้อความ'}
          </button>
        </div>

        {textConfig.enabled && (
          <div className="space-y-2.5 pt-1">
            <div className="grid gap-2 sm:grid-cols-2">
              <label className="space-y-1 font-semibold text-[#6B4223]">
                หัวข้อหลัก
                <input
                  type="text"
                  value={textConfig.title}
                  onChange={(e) => patchText({ title: e.target.value })}
                  className="w-full rounded-lg border border-[#DFCCA9] bg-[#FFFAF1] px-2.5 py-1.5 text-xs font-bold text-[#442818]"
                />
              </label>
              <label className="space-y-1 font-semibold text-[#6B4223]">
                คำโปรยรอง {spec.supportsDynamicCount && '(ตัวเลข {count} ถูกล็อกห้ามลบ)'}
                <input
                  type="text"
                  value={textConfig.subtitle}
                  onChange={(e) => {
                    let next = e.target.value;
                    if (spec.supportsDynamicCount && !next.includes('{count}')) {
                      next = `${next.trim()} {count}`.trim();
                    }
                    patchText({ subtitle: next });
                  }}
                  className="w-full rounded-lg border border-[#DFCCA9] bg-[#FFFAF1] px-2.5 py-1.5 text-xs text-[#5A371D]"
                />
              </label>
            </div>

            <div className="grid gap-2 sm:grid-cols-2">
              <label className="space-y-1 font-semibold text-[#6B4223]">
                ขนาดหัวข้อ ({textConfig.titleSize})
                <input
                  type="range"
                  min={12}
                  max={36}
                  value={textConfig.titleSize}
                  onChange={(e) => patchText({ titleSize: Number(e.target.value) })}
                  className="w-full accent-[#8E562C]"
                />
              </label>
              <label className="space-y-1 font-semibold text-[#6B4223]">
                ขนาดคำโปรย ({textConfig.subtitleSize})
                <input
                  type="range"
                  min={8}
                  max={22}
                  value={textConfig.subtitleSize}
                  onChange={(e) => patchText({ subtitleSize: Number(e.target.value) })}
                  className="w-full accent-[#8E562C]"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[#6B4223]">สีหัวข้อ</span>
                <input
                  type="color"
                  aria-label="สีหัวข้อ"
                  value={textConfig.titleColor}
                  onChange={(e) => patchText({ titleColor: e.target.value })}
                  className="h-7 w-7 cursor-pointer rounded border border-[#DFCCA9] bg-white p-0.5"
                />
                {supportsEyeDropper && (
                  <button
                    type="button"
                    title="ดูดสีหัวข้อจากหน้าจอ"
                    onClick={() => pickColorWithEyeDropper((hex) => patchText({ titleColor: hex }))}
                    className="flex h-7 w-7 items-center justify-center rounded border border-[#DFCCA9] bg-[#FFFAF1] text-[#503520] cursor-pointer"
                  >
                    <Pipette size={13} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-[#6B4223]">สีคำโปรย</span>
                <input
                  type="color"
                  aria-label="สีคำโปรย"
                  value={textConfig.subtitleColor}
                  onChange={(e) => patchText({ subtitleColor: e.target.value })}
                  className="h-7 w-7 cursor-pointer rounded border border-[#DFCCA9] bg-white p-0.5"
                />
                {supportsEyeDropper && (
                  <button
                    type="button"
                    title="ดูดสีคำโปรยจากหน้าจอ"
                    onClick={() => pickColorWithEyeDropper((hex) => patchText({ subtitleColor: hex }))}
                    className="flex h-7 w-7 items-center justify-center rounded border border-[#DFCCA9] bg-[#FFFAF1] text-[#503520] cursor-pointer"
                  >
                    <Pipette size={13} />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1">
                {([
                  ['left', AlignLeft, 'ชิดซ้าย'],
                  ['center', AlignCenter, 'กึ่งกลาง'],
                  ['right', AlignRight, 'ชิดขวา'],
                ] as const).map(([align, Icon, label]) => (
                  <button
                    key={align}
                    type="button"
                    title={label}
                    aria-pressed={textConfig.align === align}
                    onClick={() => patchText({ align: align as BannerAlign })}
                    className={`flex h-7 w-7 items-center justify-center rounded border cursor-pointer ${
                      textConfig.align === align
                        ? 'bg-[#FFE4A3] border-[#C99235] text-[#43240F]'
                        : 'bg-white border-[#DFCCA9] text-[#79532E]'
                    }`}
                  >
                    <Icon size={13} />
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1">
                <span className="font-semibold text-[#6B4223]">พื้นหลังข้อความ:</span>
                {([
                  ['none', 'ไม่มี'],
                  ['shadow', 'เงา'],
                  ['soft', 'ครีมโปร่ง'],
                ] as const).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={textConfig.backdrop === mode}
                    onClick={() => patchText({ backdrop: mode as BannerBackdrop })}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-bold cursor-pointer ${
                      textConfig.backdrop === mode
                        ? 'bg-[#FFE4A3] border-[#C99235] text-[#43240F]'
                        : 'bg-white border-[#DFCCA9] text-[#79532E]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => patchText({ x: spec.defaultText.x, y: spec.defaultText.y })}
                className="rounded-lg border border-[#DFCCA9] bg-[#FAF6EE] px-2 py-1 text-[11px] font-bold text-[#6B4223] cursor-pointer"
              >
                จัดตำแหน่งเริ่มต้น (X:{textConfig.x}% Y:{textConfig.y}%)
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8C6D4F]">
        <span>
          <strong className="text-[#B93824]">ปุ่ม 3 ขีด (ลากย้ายบนภาพได้):</strong> ใช้ตำแหน่งเดียวกันทั้ง 3 หน้า (บน: {menuPos.top}px, ขวา: {menuPos.right}px)
        </span>
        <button
          type="button"
          onClick={() => onSaveMenuPos(DEFAULT_MENU_POSITION)}
          className="rounded-lg border border-[#DFCCA9] bg-white px-2 py-0.5 font-bold text-[#6B4223] cursor-pointer"
        >
          รีเซ็ตปุ่ม 3 ขีดมุมขวาบน
        </button>
      </div>
      {message && <p className="text-xs font-semibold text-[#2F6B24]">{message}</p>}
    </div>
  );
}

export default function StaffBannerManager() {
  const banners = useSiteBanners();

  function updateImage(key: BannerKey, nextValue: string) {
    const updated = { ...banners };
    if (nextValue) updated[key] = nextValue;
    else delete updated[key];
    saveSiteBanners(updated);
  }

  function updateText(key: BannerKey, nextText: BannerTextConfig) {
    const updated = {
      ...banners,
      text: { ...(banners.text || {}), [key]: nextText },
    };
    saveSiteBanners(updated);
  }

  function updateMenuPos(pos: MenuPosition) {
    saveSiteBanners({ ...banners, menuPosition: pos });
  }

  function resetAll(key: BannerKey) {
    const updated = { ...banners };
    delete updated[key];
    if (updated.text) {
      const nextText = { ...updated.text };
      delete nextText[key];
      updated.text = nextText;
    }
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
            จัดการรูปปกและข้อความหน้าหลัก (หน้าแรก / คลังเกม / แนะนำเกม)
          </h2>
        </div>
        <span className="rounded-full bg-[#FAF6EE] border border-[#E5D8C8] px-2.5 py-1 text-[11px] font-semibold text-[#79532E]">
          บันทึกในเบราว์เซอร์นี้ (Preview Local Storage)
        </span>
      </div>
      <p className="text-xs text-[#79532E]">
        เปลี่ยนรูปปก ลากย้ายข้อความ แก้ขนาด ดูดสี และเปิด/ปิดพื้นหลังข้อความได้ทันที โดยปุ่ม 3 ขีดมุมขวาบนและปุ่มนำทาง 3 ปุ่มด้านล่างถูกล็อกตำแหน่งถาวรทุกหน้า
      </p>
      <div className="grid gap-3">
        {BANNER_SPECS.map((spec) => (
          <BannerEditorCard
            key={spec.key}
            spec={spec}
            imageValue={banners[spec.key] || ''}
            textConfig={getBannerTextConfig(banners, spec.key)}
            menuPos={banners.menuPosition || DEFAULT_MENU_POSITION}
            onSaveImage={updateImage}
            onSaveText={updateText}
            onSaveMenuPos={updateMenuPos}
            onResetAll={resetAll}
          />
        ))}
      </div>
    </section>
  );
}
