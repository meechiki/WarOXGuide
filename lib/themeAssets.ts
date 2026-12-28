'use client';

import { useEffect, useState } from 'react';

export type BannerKey = 'homeHero' | 'libraryBanner' | 'finderBanner';

export type BannerBackdrop = 'none' | 'soft' | 'shadow';
export type BannerAlign = 'left' | 'center' | 'right';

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

export type SiteBanners = Partial<Record<BannerKey, string>> & {
  text?: Partial<Record<BannerKey, BannerTextConfig>>;
  menuPosition?: MenuPosition;
};

export const SITE_BANNERS_KEY = 'warox-site-banners-v1';

export type BannerSpec = {
  key: BannerKey;
  title: string;
  description: string;
  width: number;
  height: number;
  recommendedText: string;
  ratioText: string;
  defaultPath: string;
  menuSafeZoneNote: string;
  defaultText: BannerTextConfig;
  supportsDynamicCount?: boolean;
};

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export const BANNER_SPECS: BannerSpec[] = [
  {
    key: 'homeHero',
    title: 'รูปปกหน้าแรก (Home Hero)',
    description: 'ภาพฉากร้าน/โลโก้/มาสคอตด้านบนสุดของหน้าแรก',
    width: 982,
    height: 662,
    recommendedText: '982 × 662 px (แนะนำ 2x: 1964 × 1324 px)',
    ratioText: '1.48 : 1',
    defaultPath: `${BASE_PATH}/images/home-hero-clean.webp`,
    menuSafeZoneNote: 'เว้นพื้นที่มุมขวาบนสำหรับปุ่มเมนู 3 ขีด (46 × 46 px)',
    defaultText: {
      enabled: false,
      title: '',
      subtitle: '',
      x: 50,
      y: 50,
      titleSize: 28,
      subtitleSize: 15,
      titleColor: '#442818',
      subtitleColor: '#5A371D',
      align: 'center',
      backdrop: 'none',
    },
  },
  {
    key: 'libraryBanner',
    title: 'รูปปกหน้าคลังเกม (Library Banner)',
    description: 'ภาพพื้นหลังแถบหัวข้อหน้าคลังเกม (ใช้ {count} แทนจำนวนเกมจริงอัตโนมัติ)',
    width: 1242,
    height: 444,
    recommendedText: '1242 × 444 px (ขั้นต่ำ 414 × 148 px)',
    ratioText: '2.80 : 1',
    defaultPath: `${BASE_PATH}/images/library-header-bg.webp`,
    menuSafeZoneNote: 'เว้นพื้นที่มุมขวาบนสำหรับปุ่มเมนู 3 ขีด และพื้นที่ข้อความ',
    supportsDynamicCount: true,
    defaultText: {
      enabled: true,
      title: 'คลังเกมของร้าน WAROX',
      subtitle: '✦ รวมบอร์ดเกมทั้งหมด {count} เกม ✦',
      x: 68,
      y: 62,
      titleSize: 17,
      subtitleSize: 11,
      titleColor: '#442818',
      subtitleColor: '#5A371D',
      align: 'center',
      backdrop: 'none',
    },
  },
  {
    key: 'finderBanner',
    title: 'รูปปกหน้าแนะนำเกม (Recommendation Banner)',
    description: 'ภาพ Banner ด้านบนของหน้าแนะนำเกม (ถ้าไม่ใส่จะใช้หัวข้อมาตรฐานพร้อมกิ่งใบไม้)',
    width: 1242,
    height: 444,
    recommendedText: '1242 × 444 px (ขั้นต่ำ 414 × 148 px)',
    ratioText: '2.80 : 1',
    defaultPath: '',
    menuSafeZoneNote: 'เว้นพื้นที่มุมขวาบนสำหรับปุ่มเมนู 3 ขีด (46 × 46 px)',
    defaultText: {
      enabled: true,
      title: 'วันนี้เล่นอะไรดี?',
      subtitle: 'ให้ WAROX ช่วยแนะนำบอร์ดเกมที่เหมาะกับคุณในวันนี้!',
      x: 50,
      y: 52,
      titleSize: 22,
      subtitleSize: 11,
      titleColor: '#442818',
      subtitleColor: '#5A371D',
      align: 'center',
      backdrop: 'none',
    },
  },
];

export function getBannerTextConfig(banners: SiteBanners, key: BannerKey): BannerTextConfig {
  const spec = BANNER_SPECS.find((s) => s.key === key)!;
  return { ...spec.defaultText, ...(banners.text?.[key] || {}) };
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

export function saveSiteBanners(banners: SiteBanners) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(SITE_BANNERS_KEY, JSON.stringify(banners));
  window.dispatchEvent(new Event('warox-banners-updated'));
}

export function useSiteBanners(): SiteBanners {
  const [banners, setBanners] = useState<SiteBanners>({});
  useEffect(() => {
    const refresh = () => setBanners(loadSiteBanners());
    refresh();
    const onStorage = (event: StorageEvent) => {
      if (event.key === SITE_BANNERS_KEY || event.key === null) refresh();
    };
    window.addEventListener('storage', onStorage);
    window.addEventListener('warox-banners-updated', refresh);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('warox-banners-updated', refresh);
    };
  }, []);
  return banners;
}

export async function prepareBannerImage(file: File, maxWidth: number): Promise<string> {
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
    const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
    const width = Math.max(1, Math.round(img.naturalWidth * scale));
    const height = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('ไม่สามารถประมวลผลรูปภาพได้');
    ctx.drawImage(img, 0, 0, width, height);
    return canvas.toDataURL('image/webp', 0.88);
  } finally {
    URL.revokeObjectURL(url);
  }
}
