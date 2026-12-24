'use client';

import { BarChart2, Clock, Dices, Users } from 'lucide-react';
import { useState } from 'react';
import type { Game } from './GameCard';

export default function BookshelfCard({ game, onOpen }: { game: Game; onOpen: () => void }) {
  const [failed, setFailed] = useState<string>();
  const [unusualRatio, setUnusualRatio] = useState<string>();
  const src = game.cover?.startsWith('/images/') ? `${process.env.NEXT_PUBLIC_BASE_PATH || ''}${game.cover}` : game.cover;
  const time = game.time ? String(game.time).replace(/\s*(นาที|min\.?|m)$/i, '').trim() : '';
  const level = game.level?.trim() || 'ไม่ระบุ';
  const rawName = game.name.trim();
  const thaiName = game.thaiName?.trim() || '';
  const normalize = (value: string) => value.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  // Catalog names often already contain their Thai translation. Remove only a
  // literal trailing duplicate; preserve edition suffixes and original titles.
  const suffix = thaiName && rawName.endsWith(thaiName) && rawName.length > thaiName.length
    ? rawName.slice(0, -thaiName.length).trim().replace(/[-–:]+\s*$/, '').trim()
    : '';
  const displayName = suffix || rawName;
  const showThaiName = Boolean(thaiName && !normalize(displayName).includes(normalize(thaiName)));
  const players = String(game.players || '').trim().replace(/\s*[-–]\s*/g, '–').replace(/\s*คน$/, '') || '';
  const duration = time ? (/\d/.test(time) ? time + ' นาที' : time) : 'ไม่ระบุเวลา';
  return (
    <button type="button" className="warox-shelf-book" onClick={onOpen}
      aria-label={`${displayName}${showThaiName ? ' ' + thaiName : ''}, ${players ? players + ' คน' : 'ไม่ระบุผู้เล่น'}, ${duration}, ความยาก ${level}`}
      title={game.name} data-game-id={game.id}>
      <div className="warox-shelf-cover">
        {src && failed !== src ? (
          <img src={src} alt={`ปก ${game.name}`} loading="lazy" decoding="async" data-wide={unusualRatio === src} onLoad={event => { const img = event.currentTarget; const ratio = img.naturalWidth / img.naturalHeight; if (ratio > 1.5 || ratio < .66) setUnusualRatio(src); }} onError={() => setFailed(src)} />
        ) : (
          <div className="warox-shelf-missing">
            <Dices aria-hidden="true" />
            <span>รอรูปหน้ากล่อง</span>
          </div>
        )}
      </div>
      <div className="warox-shelf-caption">
        <strong className="warox-shelf-name">{displayName}</strong>
        {showThaiName && <span className="warox-shelf-thai-name" lang="th">{thaiName}</span>}
      </div>
      <div className="warox-shelf-meta">
        <span title="จำนวนผู้เล่น"><Users aria-hidden="true"/><span>{players ? players + ' คน' : 'ไม่ระบุผู้เล่น'}</span></span>
        <span title="ระยะเวลาเล่น"><Clock aria-hidden="true"/><span>{duration}</span></span>
        <span className="warox-shelf-difficulty" title="ระดับความยาก"><BarChart2 aria-hidden="true"/><span>ความยาก: {level}</span></span>
      </div>
    </button>
  );
}
