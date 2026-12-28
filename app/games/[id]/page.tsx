import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Game } from '../../../components/GameCard';
import DirectGameDetail from '../../../components/DirectGameDetail';
import games from '../../../data/games.json';
import previewGames from '../../../data/preview-games.json';
import { isListedGame } from '../../../lib/gameCatalog';

export const dynamicParams = false;

const catalog: Game[] = process.env.NEXT_PUBLIC_BASE_PATH && previewGames.length ? previewGames as Game[] : games;
const visibleGames = catalog.filter(isListedGame);

export function generateStaticParams() {
  return visibleGames.map((game) => ({ id: game.id }));
}

type GamePageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: GamePageProps): Promise<Metadata> {
  const { id } = await params;
  const game = visibleGames.find((entry) => entry.id === id);
  return { title: game?.name ?? 'WAROX' };
}

export default async function GamePage({ params }: GamePageProps) {
  const { id } = await params;
  const game = visibleGames.find((entry) => entry.id === id);
  if (!game) notFound();

  const requiredGame = visibleGames.find((entry) => entry.id === game.requiresGameId);
  return <DirectGameDetail id={id} baseline={requiredGame ? [game, requiredGame] : [game]} />;
}

