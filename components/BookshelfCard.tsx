'use client';

import { BarChart2, Clock, Dices, Users } from 'lucide-react';
import { useState } from 'react';
import { useImageSource } from './FirestoreImage';
import type { Game } from './GameCard';
import { gameDisplayNames, difficultyTone } from '../lib/gamePresentation';

export default function BookshelfCard({ game, onOpen }: { game: Game; onOpen: () => void }) {
  const [failed, setFailed] = useState<string>();
  const [unusualRatio, setUnusualRatio] = useState<string>();
  const image = useImageSource(game.cover,true);
  const src=image.src;
  const time = game.time ? String(game.time).replace(/\s*(นาที|min\.?|m)$/i, '').trim() : '';
  const level = game.level?.trim() || 'ไม่ระบุ';
  const { displayName, subtitle: thaiName } = gameDisplayNames(game.name, game.thaiName);
  const showThaiName = Boolean(thaiName);
  const players = String(game.players || '').trim().replace(/\s*[-–]\s*/g, '–').replace(/\s*คน$/, '') || '';
  const duration = time ? (/\d/.test(time) ? time + ' นาที' : time) : 'ไม่ระบุเวลา';
  return (
    <button type="button" className="warox-shelf-book" onClick={onOpen}
      aria-label={`${displayName}${showThaiName ? ' ' + thaiName : ''}, ${players ? players + ' คน' : 'ไม่ระบุผู้เล่น'}, ${duration}, ความยาก ${level}`}
      data-game-id={game.id}>
      <div className="warox-shelf-cover" ref={image.ref}>
        {src && failed !== src ? (
          <img src={src} alt={`ปก ${game.name}`} loading="lazy" decoding="async" data-wide={unusualRatio === src} onLoad={event => { const img = event.currentTarget; const ratio = img.naturalWidth / img.naturalHeight; if (ratio > 1.5 || ratio < .66) setUnusualRatio(src); }} onError={() => setFailed(src)} />
        ) : (
          <div className="warox-shelf-missing">
            <Dices aria-hidden="true" />
            <span>{image.pending?'กำลังโหลดรูป…':'รอรูปหน้ากล่อง'}</span>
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
        <span className="warox-shelf-difficulty" data-tone={difficultyTone(level)} title="ระดับความยาก"><BarChart2 aria-hidden="true"/><span>ความยาก: {level}</span></span>
      </div>
    </button>
  );
}
