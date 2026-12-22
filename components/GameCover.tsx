'use client';

import { useState } from 'react';
import { Dices } from 'lucide-react';

export default function GameCover({ cover, name }: { cover?: string; name: string }) {
  const [failedCover, setFailedCover] = useState<string>();
  const src = cover?.startsWith('/images/game-covers/')
    ? `${process.env.NEXT_PUBLIC_BASE_PATH || ''}${cover}`
    : cover;

  if (!src || failedCover === src) {
    return (
      <div className="flex flex-col items-center justify-center gap-1.5 p-2 text-center text-[#B69A73]">
        <Dices aria-hidden="true" className="h-7 w-7 stroke-[1.6]" />
        <span className="text-[11px] font-medium leading-tight">รอรูปหน้ากล่อง</span>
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
