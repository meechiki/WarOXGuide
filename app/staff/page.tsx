import type { Metadata } from 'next';
import StaffDashboard from '../../components/StaffDashboard';
import games from '../../data/games.json';

export const metadata: Metadata = {
  title: 'WAROX Staff Dashboard',
  robots: 'noindex, nofollow',
};

export default function StaffPage() {
  return <StaffDashboard baselineGames={games} />;
}
