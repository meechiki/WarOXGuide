'use client';

import { useState } from 'react';
import { Dices } from 'lucide-react';
import { useImageSource } from './FirestoreImage';

export default function GameCover({ cover, name }: { cover?: string; name: string }) {
  const [failedCover, setFailedCover] = useState<string>();
  const image=useImageSource(cover,true);
  const src=image.src;

  if (!src || failedCover === src) {
    return (
      <div ref={image.ref} className="h-full w-full flex flex-col items-center justify-center gap-1.5 p-2 text-center text-[#B69A73]">
        <Dices aria-hidden="true" className="h-7 w-7 stroke-[1.6]" />
        <span className="text-[11px] font-medium leading-tight">{image.pending?'กำลังโหลดรูป…':'รอรูปหน้ากล่อง'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={`หน้ากล่อง ${name}`}
      loading="lazy"
      decoding="async"
      onError={() => setFailedCover(src)}
      className="h-full w-full object-contain p-1.5"
    />
  );
}
