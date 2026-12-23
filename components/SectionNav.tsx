import { Home, QrCode, Users } from 'lucide-react';

type Section = 'customer' | 'staff' | 'qr';
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
const sections = [
  { id: 'customer', label: 'หน้าลูกค้า', href: `${basePath}/`, Icon: Home },
  { id: 'staff', label: 'Staff', href: `${basePath}/staff/`, Icon: Users },
  { id: 'qr', label: 'QR Code', href: `${basePath}/qr/`, Icon: QrCode },
] as const;

export default function SectionNav({ current, variant = 'default' }: { current: Section; variant?: 'default' | 'fantasy' }) {
  return <nav aria-label="ไปยังหน้าของ WAROX" className={variant === "fantasy" ? "warox-menu-links" : "flex flex-wrap items-center gap-1.5"}>
    {sections.map(({ id, label, href, Icon }) => <a key={id} href={href}
      aria-current={current === id ? 'page' : undefined}
      className={variant === "fantasy" ? "warox-menu-link" : `inline-flex items-center justify-center gap-1 rounded-xl px-2.5 py-2 text-xs font-bold whitespace-nowrap border ${current === id ? 'bg-[#503520] border-[#503520] text-white' : 'bg-[#FAF6EE] border-[#E5D8C8] text-[#503520]'}`}>
      <Icon className="w-3.5 h-3.5" />{label}
    </a>)}
  </nav>;
}
