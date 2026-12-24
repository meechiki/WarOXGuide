'use client';

import { BarChart2, Clock, Dices, Users } from 'lucide-react';
import { useState } from 'react';
import type { Game } from './GameCard';

export default function BookshelfCard({ game, onOpen }: { game: Game; onOpen: () => void }) {
  const [failed, setFailed] = useState<string>();
  const [unusualRatio, setUnusualRatio] = useState<string>();
  const src = game.cover?.startsWith('/images/') ? `${process.env.NEXT_PUBLIC_BASE_PATH || ''}${game.cover}` : game.cover;
  const time = game.time ? String(game.time).replace(/\s*(นาที|min\.?|m)$/i, '').trim() : '';
  const level = game.level || '—';
  return (
    <button type="button" className="warox-shelf-book" onClick={onOpen}
      aria-label={`${game.name}${game.thaiName ? ' ' + game.thaiName : ''}, ${game.players} คน, ${time ? time + ' นาที' : 'ไม่ระบุเวลา'}, ${level}`}
      title={game.name} data-game-id={game.id}>
      <div className="warox-shelf-cover">
        {src && failed !== src ? (
          <img src={src} alt={`ปก ${game.name}`} loading="lazy" decoding="async" data-wide={unusualRatio === src} onLoad={event => { const img = event.currentTarget; const ratio = img.naturalWidth / img.naturalHeight; if (ratio > 1.5 || ratio < .66) setUnusualRatio(src); }} onError={() => setFailed(src)} />
        ) : (
          <div className="warox-shelf-missing">
            <Dices aria-hidden="true" />
            <strong>{game.name}</strong>
            {game.thaiName && <small>{game.thaiName}</small>}
            <small>รอรูปหน้ากล่อง</small>
          </div>
        )}
      </div>
      <div className="warox-shelf-meta">
        <span title="จำนวนผู้เล่น"><Users aria-hidden="true"/>{game.players?.replace(/\s*[-–]\s*/g, '–') || '—'}</span>
        <span title="ระยะเวลาเล่น"><Clock aria-hidden="true"/>{time ? `${time}m` : '—'}</span>
        <span title="ระดับความยาก"><BarChart2 aria-hidden="true"/>{level}</span>
      </div>
    </button>
  );
}
