import type { Metadata, Viewport } from 'next';
import { Noto_Sans_Thai, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';

const notoSansThai = Noto_Sans_Thai({
  subsets: ['thai', 'latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-thai',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-sans',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'WAROX Board Game Guide',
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
    <html lang="th" className={`${notoSansThai.variable} ${plusJakarta.variable}`}>
      <body className="min-h-dvh bg-[#FAF6EE] text-[#503520] antialiased overflow-x-hidden selection:bg-[#FFE4A3] selection:text-[#503520]">
        {children}
      </body>
    </html>
  );
}
