'use client';

import { useEffect } from 'react';
import Guide from './Guide';
import {useCatalog} from '../lib/firebaseCatalog';
import type { Game } from './GameCard';

export default function Entry({ games }: { games: Game[] }) {
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('qr')) return;

    url.pathname = `${process.env.NEXT_PUBLIC_BASE_PATH || ''}/qr/`;
    url.searchParams.delete('qr');
    url.searchParams.delete('game');
    url.hash = '';
    window.location.replace(url.href);
  }, []);

  const catalog = useCatalog(games);
  return <Guide games={catalog.games} catalogStatus={catalog.status} />;
}
