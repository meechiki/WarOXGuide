import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = {title:'WAROX Board Game Guide',description:'ค้นหาและเรียนรู้บอร์ดเกมของร้าน WAROX'};
export default function Layout({children}:Readonly<{children:React.ReactNode}>){return <html lang="th"><body>{children}</body></html>}