import type { Game } from '../components/GameCard';

const en = new Intl.Collator('en', { sensitivity: 'base', numeric: true });
const th = new Intl.Collator('th', { sensitivity: 'base', numeric: true });
const isThai = (value: string) => /^[\u0E00-\u0E7F]/.test(value);
export function sortGames(games: Game[]): Game[] {
  return [...games].sort((a, b) => {
    const left = (a.name || a.thaiName || '').trim();
    const right = (b.name || b.thaiName || '').trim();
    const group = Number(isThai(left)) - Number(isThai(right));
    return group || (isThai(left) ? th : en).compare(left, right) || a.id.localeCompare(b.id);
  });
}
export type GameSortMode = 'name' | 'code';
export function sortCatalog(games: Game[], mode: GameSortMode): Game[] {
  if (mode === 'name') return sortGames(games);
  return [...games].sort((a, b) => a.id.localeCompare(b.id, 'en', {numeric:true}));
}
export function duplicateCandidates(games: Game[], candidate: Game): Game[] {
  const norm = (s?: string) => (s || '').normalize('NFKC').toLocaleLowerCase().replace(/[\s\p{P}]+/gu, '').trim();
  const names = [candidate.name, candidate.thaiName].map(norm).filter(Boolean);
  return games.filter(g => g.id !== candidate.id && !g.deletedAt &&
    [g.name, g.thaiName].map(norm).some(name => name && names.includes(name)) &&
    norm(g.edition) === norm(candidate.edition));
}
// The 204 bundled records had their guide copy cleared on 2026-12-22.
// Legacy Firestore overlays must not restore that copy until staff explicitly saves it.
export function cleanLegacyGuide(game: Game, baselineIds: Set<string>): Game {
  if (!baselineIds.has(game.id) || game.guideRevision) return game;
  const { desc: _desc, setup: _setup, rules: _rules, win: _win, ...rest } = game;
  return rest;
}

export function isListedGame(game: Game): boolean {
  return !game.hidden && !game.deletedAt && game.inStore !== false;
}
