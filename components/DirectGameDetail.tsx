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
    <main className="mx-auto max-w-lg px-4 py-5 sm:px-6">
      {game ? (
        <GameDetail game={game} requiredGame={requiredGame} backHref={libraryHref} />
      ) : (
        <section className="rounded-2xl border border-[#EFE6D8] bg-white p-6 text-center">
          <h1 className="mb-3 text-xl font-bold">ไม่พบข้อมูลเกม</h1>
          <a href={libraryHref} className="font-semibold underline">กลับคลังเกม</a>
        </section>
      )}
    </main>
  );
}
