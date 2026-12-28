'use client';

import { useEffect, useState } from 'react';
import { isProduction, subscribeSiteConfig, publishSiteConfig } from './firebaseCatalog';

export type BannerKey = 'homeHero' | 'libraryBanner' | 'finderBanner';

export type ExtraImageKey =
  | 'homeIconSearch'
  | 'homeIconLibrary'
  | 'homeIconQuiz'
  | 'homeIconAbout'
  | 'homeStoreArt'
  | 'finderQuickArt'
  | 'finderQuizArt'
  | 'finderRandomArt';

export type AssetKey = BannerKey | ExtraImageKey;

export type BannerBackdrop = 'none' | 'soft' | 'shadow';
export type BannerAlign = 'left' | 'center' | 'right';

export type BannerTextBox = {
  id: string;
  enabled: boolean;
  text: string;
  x: number;
  y: number;
  width?: number;
  size: number;
  bold: boolean;
  color: string;
  strokeWidth: number;
  strokeColor: string;
  align: BannerAlign;
  backdrop: BannerBackdrop;
  lockedCount?: boolean;
};

// Backwards-compat type for older saved configs
export type BannerTextConfig = {
  enabled: boolean;
  title: string;
  subtitle: string;
  x: number;
  y: number;
  titleSize: number;
  subtitleSize: number;
  titleColor: string;
  subtitleColor: string;
  align: BannerAlign;
  backdrop: BannerBackdrop;
};

export type MenuPosition = {
  top: number;
  right: number;
};

export const DEFAULT_MENU_POSITION: MenuPosition = { top: 12, right: 12 };

export type SiteBanners = Partial<Record<AssetKey, string>> & {
  text?: Partial<Record<BannerKey, BannerTextConfig>>;
  textBoxes?: Partial<Record<BannerKey, BannerTextBox[]>>;
  menuPosition?: MenuPosition;
};

export const SITE_BANNERS_KEY = 'warox-site-banners-v1';

export type BannerSpec = {
  key: BannerKey;
  tabLabel: string;
  title: string;
  description: string;
  width: number;
  height: number;
  recommendedText: string;
  ratioText: string;
  defaultPath: string;
  previewHref: string;
  supportsDynamicCount?: boolean;
  defaultBoxes: BannerTextBox[];
};

export type ExtraImageSpec = {
  key: ExtraImageKey;
  page: BannerKey;
  title: string;
  recommendedText: string;
  ratioText: string;
  aspect: string;
  hint: string;
};

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const BANNER_SPECS: BannerSpec[] = [
  {
    key: 'homeHero',
    tabLabel: 'หน้าแรก',
    title: 'รูปปกด้านบนหน้าแรก (Home Hero)',
    description: 'ภาพฉากร้าน/โลโก้/มาสคอตด้านบนสุดของหน้าแรก',
    width: 982,
    height: 662,
    recommendedText: '982 × 662 px (แนะนำ 2x: 1964 × 1324 px)',
    ratioText: '1.48 : 1',
    defaultPath: `${BASE_PATH}/images/home-hero-clean.webp`,
    previewHref: `${BASE_PATH}/`,
    defaultBoxes: [],
  },
  {
    key: 'libraryBanner',
    tabLabel: 'คลังเกม',
    title: 'รูปปกหน้าคลังเกม (Library Banner)',
    description: 'ภาพพื้นหลังแถบหัวข้อหน้าคลังเกม (กล่อง {count} ถูกล็อกห้ามลบ)',
    width: 1242,
    height: 444,
    recommendedText: '1242 × 444 px (ขั้นต่ำ 414 × 148 px)',
    ratioText: '2.80 : 1',
    defaultPath: `${BASE_PATH}/images/library-header-bg.webp`,
    previewHref: `${BASE_PATH}/?view=library`,
    supportsDynamicCount: true,
    defaultBoxes: [
      {
        id: 'lib-title',
        enabled: true,
        text: 'คลังเกมของร้าน WAROX',
        x: 68,
        y: 54,
        size: 17,
        bold: true,
        color: '#442818',
        strokeWidth: 0,
        strokeColor: '#FFFFFF',
        align: 'center',
        backdrop: 'none',
      },
      {
        id: 'lib-count',
        enabled: true,
        text: '✦ รวมบอร์ดเกมทั้งหมด {count} เกม ✦',
        x: 68,
        y: 72,
        size: 11,
        bold: true,
        color: '#5A371D',
        strokeWidth: 0,
        strokeColor: '#FFFFFF',
        align: 'center',
        backdrop: 'none',
        lockedCount: true,
      },
    ],
  },
  {
    key: 'finderBanner',
    tabLabel: 'แนะนำเกม',
    title: 'รูปปกหน้าแนะนำเกม (Recommendation Banner)',
    description: 'ภาพพื้นหลังด้านบนของหน้าแนะนำเกม (ถ้าไม่ใส่จะใช้หัวข้อมาตรฐานพร้อมกิ่งใบไม้)',
    width: 1242,
    height: 444,
    recommendedText: '1242 × 444 px (ขั้นต่ำ 414 × 148 px)',
    ratioText: '2.80 : 1',
    defaultPath: '',
    previewHref: `${BASE_PATH}/?view=quiz`,
    defaultBoxes: [
      {
        id: 'finder-title',
        enabled: true,
        text: 'วันนี้เล่นอะไรดี?',
        x: 50,
        y: 42,
        size: 22,
        bold: true,
        color: '#442818',
        strokeWidth: 0,
        strokeColor: '#FFFFFF',
        align: 'center',
        backdrop: 'none',
      },
      {
        id: 'finder-sub',
        enabled: true,
        text: 'ให้ WAROX ช่วยแนะนำบอร์ดเกมที่เหมาะกับคุณในวันนี้!',
        x: 50,
        y: 64,
        size: 11,
        bold: false,
        color: '#5A371D',
        strokeWidth: 0,
        strokeColor: '#FFFFFF',
        align: 'center',
        backdrop: 'none',
      },
    ],
  },
];

export const EXTRA_IMAGE_SPECS: ExtraImageSpec[] = [
  // Home (5 more images -> total 6)
  {
    key: 'homeIconSearch',
    page: 'homeHero',
    title: 'ไอคอนปุ่มทางลัด 1: ค้นหาเกม',
    recommendedText: '256 × 256 px (แนะนำ PNG พื้นใส)',
    ratioText: '1 : 1',
    aspect: '1 / 1',
    hint: 'PNG พื้นหลังโปร่งใสจะกลืนกับการ์ดสวยที่สุด',
  },
  {
    key: 'homeIconLibrary',
    page: 'homeHero',
    title: 'ไอคอนปุ่มทางลัด 2: คลังเกม',
    recommendedText: '256 × 256 px (แนะนำ PNG พื้นใส)',
    ratioText: '1 : 1',
    aspect: '1 / 1',
    hint: 'PNG พื้นหลังโปร่งใสจะกลืนกับการ์ดสวยที่สุด',
  },
  {
    key: 'homeIconQuiz',
    page: 'homeHero',
    title: 'ไอคอนปุ่มทางลัด 3: แนะนำเกม',
    recommendedText: '256 × 256 px (แนะนำ PNG พื้นใส)',
    ratioText: '1 : 1',
    aspect: '1 / 1',
    hint: 'PNG พื้นหลังโปร่งใสจะกลืนกับการ์ดสวยที่สุด',
  },
  {
    key: 'homeIconAbout',
    page: 'homeHero',
    title: 'ไอคอนปุ่มทางลัด 4: เกี่ยวกับร้าน',
    recommendedText: '256 × 256 px (แนะนำ PNG พื้นใส)',
    ratioText: '1 : 1',
    aspect: '1 / 1',
    hint: 'PNG พื้นหลังโปร่งใสจะกลืนกับการ์ดสวยที่สุด',
  },
  {
    key: 'homeStoreArt',
    page: 'homeHero',
    title: 'ภาพหน้าร้าน: การ์ดเกี่ยวกับร้าน WAROX',
    recommendedText: '800 × 624 px (แนะนำ PNG/WebP)',
    ratioText: '1.28 : 1',
    aspect: '500 / 390',
    hint: 'ภาพด้านซ้ายของการ์ดเกี่ยวกับร้าน',
  },
  // Recommendation (3 more images -> total 4)
  {
    key: 'finderQuickArt',
    page: 'finderBanner',
    title: 'ภาพการ์ด: แนะนำเกมด่วน',
    recommendedText: '512 × 480 px (แนะนำ PNG พื้นใส)',
    ratioText: '1.06 : 1',
    aspect: '325 / 307',
    hint: 'ภาพมาสคอตด้านซ้ายของการ์ดแนะนำเกมด่วน',
  },
  {
    key: 'finderQuizArt',
    page: 'finderBanner',
    title: 'ภาพการ์ด: ค้นหาเกมที่ใช่',
    recommendedText: '512 × 504 px (แนะนำ PNG พื้นใส)',
    ratioText: '1.02 : 1',
    aspect: '327 / 322',
    hint: 'ภาพมาสคอตด้านซ้ายของการ์ดค้นหาเกมที่ใช่',
  },
  {
    key: 'finderRandomArt',
    page: 'finderBanner',
    title: 'ภาพในปุ่ม: เลือกไม่ถูก? ให้เราสุ่ม!',
    recommendedText: '256 × 256 px (แนะนำ PNG พื้นใส)',
    ratioText: '1.20 : 1',
    aspect: '175 / 146',
    hint: 'ภาพลูกเต๋าเล็กด้านซ้ายของปุ่มสุ่มเกม',
  },
];

export function getBannerTextBoxes(banners: SiteBanners, key: BannerKey): BannerTextBox[] {
  const custom = banners.textBoxes?.[key];
  if (custom && Array.isArray(custom)) return custom;
  const spec = BANNER_SPECS.find((s) => s.key === key)!;
  return spec.defaultBoxes.map((b) => ({ ...b }));
}

// All editable banner measurements are in design pixels at a 414px-wide
// canvas. Container units scale every measurement by the actual banner width.
export const BANNER_REFERENCE_WIDTH = 414;
export const BANNER_MENU_SIZE = 44;
export function bannerLength(px: number): string {
  return `${(px / BANNER_REFERENCE_WIDTH) * 100}cqw`;
}

export function bannerMenuPositionStyle(pos: MenuPosition, rightOffset = 0): React.CSSProperties {
  return { top: bannerLength(pos.top), right: bannerLength(pos.right + rightOffset) };
}

export function textBoxStyle(box: BannerTextBox): React.CSSProperties {
  const style: React.CSSProperties = {
    position: 'absolute',
    left: `${box.x}%`,
    top: `${box.y}%`,
    transform: 'translate(-50%, -50%)',
    textAlign: box.align,
    width: box.width ? `${box.width}%` : 'max-content',
    maxWidth: '96%',
    boxSizing: 'border-box',
    fontFamily: 'var(--font-thai), var(--font-sans), system-ui, sans-serif',
    fontSize: bannerLength(box.size),
    fontWeight: box.bold ? 900 : 600,
    lineHeight: 1.2,
    letterSpacing: 'normal',
    whiteSpace: 'pre-wrap',
    overflowWrap: 'anywhere',
    color: box.color,
    zIndex: 2,
    margin: 0,
    padding: 0,
    WebkitTextSizeAdjust: 'none',
    textSizeAdjust: 'none',
  };
  if (box.strokeWidth > 0) {
    style.WebkitTextStrokeWidth = bannerLength(box.strokeWidth);
    style.WebkitTextStrokeColor = box.strokeColor;
    style.paintOrder = 'stroke fill';
  }
  if (box.backdrop === 'soft') {
    style.background = 'rgba(255,248,236,0.78)';
    style.backdropFilter = `blur(${bannerLength(2)})`;
    style.padding = `${bannerLength(4)} ${bannerLength(10)}`;
    style.borderRadius = bannerLength(12);
  }
  if (box.backdrop === 'shadow') {
    style.textShadow = `0 ${bannerLength(1)} ${bannerLength(4)} rgba(255,248,236,0.95), 0 0 ${bannerLength(10)} rgba(255,248,236,0.85)`;
  }
  return style;
}

export function loadSiteBanners(): SiteBanners {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(SITE_BANNERS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as SiteBanners) : {};
  } catch {
    return {};
  }
}

// Preview storage remains device-local, but IndexedDB supports much larger
// binary/image drafts than the old 5 MiB localStorage limit.
function previewDb(): Promise<IDBDatabase> {
  return new Promise((resolve,reject)=>{
    const req = indexedDB.open('warox-preview-assets',1);
    req.onupgradeneeded = () => req.result.createObjectStore('settings');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
async function loadPreviewBanners(): Promise<SiteBanners> {
  try {
    const db = await previewDb();
    try {
      return await new Promise<SiteBanners>((resolve,reject)=>{
        const req = db.transaction('settings','readonly').objectStore('settings').get('banners');
        req.onsuccess = () => resolve(req.result ?? loadSiteBanners());
        req.onerror = () => reject(req.error);
      });
    } finally { db.close(); }
  } catch { return loadSiteBanners(); }
}
export async function saveSiteBanners(banners: SiteBanners, revision = 0) {
  if (isProduction()) return publishSiteConfig(banners,revision);
  const db = await previewDb();
  try {
    await new Promise<void>((resolve,reject)=>{
      const tx = db.transaction('settings','readwrite');
      tx.objectStore('settings').put(banners,'banners');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  } finally { db.close(); }
  window.dispatchEvent(new Event('warox-banners-updated'));
  if (typeof BroadcastChannel !== 'undefined') {
    const channel = new BroadcastChannel('warox-banners');
    channel.postMessage('updated');
    channel.close();
  }
  return banners;
}
export function useSiteBannersState() {
  const [banners, setBanners] = useState<SiteBanners>({});
  const [revision,setRevision] = useState(0);
  const [ready,setReady] = useState(false);
  const [error,setError] = useState('');
  useEffect(() => {
    if (isProduction()) {
      // Preserve this browser's legacy settings until a cloud config exists.
      setBanners(loadSiteBanners());
      return subscribeSiteConfig((value,version)=>{
        setBanners(value ? value as SiteBanners : loadSiteBanners());
        setRevision(version);
        setReady(true);
        setError('');
      },err=>{setReady(false);setError(err.message);});
    }
    let active = true;
    const refresh = () => {void loadPreviewBanners().then(value=>{
      if(active){setBanners(value);setReady(true);}
    });};
    refresh();
    const onStorage = (e:StorageEvent) => {if(e.key===SITE_BANNERS_KEY || e.key===null)refresh();};
    const channel = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('warox-banners') : null;
    if (channel) channel.onmessage = refresh;
    window.addEventListener('storage',onStorage);
    window.addEventListener('warox-banners-updated',refresh);
    return ()=>{
      active=false;
      channel?.close();
      window.removeEventListener('storage',onStorage);
      window.removeEventListener('warox-banners-updated',refresh);
    };
  },[]);
  return {banners,revision,ready,error};
}
export function useSiteBanners(): SiteBanners {
  return useSiteBannersState().banners;
}
export async function exportPreviewBanners(): Promise<SiteBanners> {
  return isProduction() ? loadSiteBanners() : loadPreviewBanners();
}

/** Resize while preserving PNG/WebP alpha transparency. */
export async function prepareBannerImage(
  file: File,
  maxWidth: number,
  preservePng = false
): Promise<string> {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('รองรับเฉพาะไฟล์ JPG, PNG หรือ WebP');
  }
  if (file.size > 10 * 1024 * 1024) {
    throw new Error('ขนาดไฟล์ต้องไม่เกิน 10 MB');
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('ไม่สามารถอ่านไฟล์รูปภาพได้'));
      el.src = url;
    });
    const scale = Math.min(1,maxWidth / Math.max(img.naturalWidth,img.naturalHeight));
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('ไม่สามารถประมวลผลรูปภาพได้');
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(img, 0, 0, width, height);
    // WebP preserves alpha while avoiding oversized PNG/Base64 payloads.
    // The third parameter remains for compatibility with editor call sites.
    void preservePng;
    const encoded = canvas.toDataURL('image/webp', 0.86);
    if (encoded.length > 10_500_000) throw Error('รูปที่แปลงแล้วมีขนาดใหญ่เกินกำหนด');
    return encoded;
  } finally {
    URL.revokeObjectURL(url);
  }
}
