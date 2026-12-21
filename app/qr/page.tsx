import type { Metadata } from 'next';
import QrManager from '../../components/QrManager';
import games from '../../data/games.json';

export const metadata: Metadata = {
  title: 'WAROX QR Code Generator',
  robots: 'noindex, nofollow',
};

export default function QrPage() {
  return <QrManager baselineGames={games} />;
}
