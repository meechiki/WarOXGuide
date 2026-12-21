import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/noto-sans-thai';
import '@fontsource-variable/plus-jakarta-sans';
import './globals.css';

const buildRevision = process.env.WAROX_BUILD_REVISION || process.env.GITHUB_SHA;

export const metadata: Metadata = {
  title: 'WAROX Board Game Guide',
  other: buildRevision ? { 'warox-build-revision': buildRevision } : undefined,
  description: 'คู่มือบอร์ดเกมของร้าน WAROX รวมข้อมูล วิธีเล่น และคลิปสอนเล่นกว่า 204 เกม',
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#FAF6EE',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="th">
      <body className="min-h-dvh bg-[#FAF6EE] text-[#503520] antialiased overflow-x-hidden selection:bg-[#FFE4A3] selection:text-[#503520]">
        {children}
      </body>
    </html>
  );
}
