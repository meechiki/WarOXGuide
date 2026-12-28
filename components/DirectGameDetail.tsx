'use client';

import { useCatalog } from '../lib/firebaseCatalog';
import type { Game } from './GameCard';
import GameDetail from './GameDetail';
import { isListedGame } from '../lib/gameCatalog';

const libraryHref = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/?view=library`;

export default function DirectGameDetail({ id, baseline }: { id: string; baseline: Game[] }) {
  const { games } = useCatalog(baseline);
  const game = games.find((entry) => entry.id === id && isListedGame(entry));
  const requiredGame = games.find((entry) => entry.id === game?.requiresGameId && isListedGame(entry));

  return (
    <div className="warox-fantasy warox-cozy warox-detail-view relative min-h-dvh text-[#503520]">
      <main id="app" className="mx-auto max-w-lg px-4 py-5 sm:px-6">
        <header className="fantasy-header">
          <a href={libraryHref} aria-label="กลับคลังเกม" className="fantasy-banner">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>
          </a>
          <div className="detail-header-brand" aria-hidden="true">
            <strong>WAROX</strong>
            <span>BOARD GAME GUIDE</span>
          </div>
          <span className="w-[44px] h-[44px]" aria-hidden="true" />
        </header>
        {game ? (
          <GameDetail game={game} requiredGame={requiredGame} backHref={libraryHref} />
        ) : (
          <section className="rounded-2xl border border-[#EFE6D8] bg-[#fffaf1] p-6 text-center">
            <h1 className="mb-3 text-xl font-bold">ไม่พบข้อมูลเกม</h1>
            <a href={libraryHref} className="font-semibold underline">กลับคลังเกม</a>
          </section>
        )}
      </main>
    </div>
  );
}
