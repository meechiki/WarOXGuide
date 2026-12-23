'use client';

import { Clock, Users, Gem } from 'lucide-react';
import GameCover from './GameCover';
import type { Game } from './GameCard';

const LEVEL: Record<string, number> = { 'ง่าย': 1, 'กลาง': 2, 'ยาก': 3 };

/** One live card template for every carousel position, including the first pair. */
export default function FeaturedGameCard({ game, rank, onOpen }: { game: Game; rank: number; onOpen: () => void }) {
  const score = LEVEL[game.level || ''] || 0;
  const title = game.name.replace(/\s+/g, ' ').trim();
  const displayTitle = (title.match(/^([^\p{Script=Thai}]+?)\s+[\p{Script=Thai}]/u)?.[1] || title).replace(/\.\.\./g, '...\u200b');
  return (
    <button type="button" className="warox-feature-card" onClick={onOpen} aria-label={`${title}, ${game.players} คน, ${game.time ? game.time + ' นาที' : 'ไม่ระบุเวลา'}, ${game.level || 'ไม่ระบุความยาก'}`}>
      <span className="warox-feature-rank" data-rank={rank <= 3 ? rank : 'other'} aria-hidden="true"><span>{rank}</span></span>
      <div className="warox-feature-cover"><GameCover cover={game.cover} name={game.name}/></div>
      <div className="warox-feature-info">
        <strong title={title}>{displayTitle}</strong>
        <span className="warox-feature-meta"><Users aria-hidden="true"/><span>{game.players} คน</span></span>
        <span className="warox-feature-meta"><Clock aria-hidden="true"/><span>{game.time ? `${game.time} นาที` : 'ไม่ระบุเวลา'}</span></span>
        <span className="warox-feature-level">
          <span className="warox-feature-gems" aria-hidden="true">{[1,2,3].map(n => <Gem key={n} data-filled={n <= score}/>)}</span>
          <span>{game.level ? `ความยาก: ${game.level}` : 'ไม่ระบุความยาก'}</span>
        </span>
      </div>
    </button>
  );
}
