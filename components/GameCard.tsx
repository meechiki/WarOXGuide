'use client';

import GameCover from './GameCover';
import { BarChart2, Clock, Users } from 'lucide-react';
import { gameDisplayNames } from '../lib/gamePresentation';

export type Game = {
  id: string;
  name: string;
  thaiName?: string;
  edition?: string;
  requiresGameId?: string;
  players: string;
  lo: number;
  hi: number;
  type?: string;
  tags?: string[];
  moods?: string[];
  groups?: string[];
  playMode?: string;
  language?: string;
  mechanics?: string[];
  level?: string;
  desc?: string;
  cover?: string;
  banner?: string;
  hideBannerTitle?: boolean;
  time?: string | number;
  minutes?: number;
  age?: string;
  components?: string[];
  setup?: string;
  setupImages?: string[];
  guideRevision?: number;
  reviewed?: boolean;
  deletedAt?: string;
  rules?: string;
  win?: string;
  videoUrl?: string;
  infoSource?: string;
  coverSource?: string;
  lastVerified?: string;
  hidden?: boolean;
  inStore?: boolean;
};

export default function GameCard({
  game: g,
  onOpen,
}: {
  game: Game;
  onOpen: () => void;
}) {

  const { displayName, subtitle } = gameDisplayNames(g.name, g.thaiName);
  return (
    <button
      type="button"
      onClick={onOpen}
      className="warox-game-card group flex flex-col text-left bg-white rounded-2xl p-2.5 border border-[#EFE6D8] shadow-[0_3px_10px_rgba(80,53,32,0.06)] hover:shadow-[0_6px_16px_rgba(80,53,32,0.12)] active:scale-[0.98] transition-all duration-150 w-full min-w-0 cursor-pointer"
    >
      <div className="warox-game-cover relative w-full aspect-square rounded-xl overflow-hidden bg-[#FAF6EE] flex items-center justify-center mb-2.5 border border-[#F3EBDC]">
        <GameCover cover={g.cover} name={g.name} />
      </div>

      <strong className="text-[14px] sm:text-[15px] font-bold text-[#503520] leading-snug line-clamp-2 break-words mb-1">
        {displayName}
      </strong>
      {subtitle && (
        <span className="text-[11px] text-[#8C6D4F] line-clamp-1 mb-1">
          {subtitle}
        </span>
      )}

      <div className="mt-auto pt-1 space-y-1 text-[12px] text-[#79532E]">
        <div className="flex items-center gap-1.5 min-w-0">
          <Users className="w-3.5 h-3.5 text-[#C49A50] shrink-0" />
          <span className="truncate">{g.players} คน</span>
        </div>
        <div className="flex items-center gap-1.5 min-w-0">
          <Clock className="w-3.5 h-3.5 text-[#C49A50] shrink-0" />
          <span className="truncate">
            {g.time ? `${g.time} นาที` : 'ยังไม่ระบุเวลา'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 min-w-0">
          <BarChart2 className="w-3.5 h-3.5 text-[#C49A50] shrink-0" />
          <span className="truncate">{g.level || 'ยังไม่ระบุระดับ'}</span>
        </div>
      </div>
    </button>
  );
}
