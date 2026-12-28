import type { Game } from '../components/GameCard';
import previewGames from '../data/preview-games.json';

export const STAFF_STORAGE_KEY = 'warox-staff-games-v1';
export const DEFAULT_PRODUCTION_URL = 'https://warox-guide.web.app';

export function loadStaffGames(baseline: Game[]): Game[] {
  const fallback = previewGames.length ? previewGames as Game[] : baseline;
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(STAFF_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function saveStaffGames(games: Game[]) {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(games));
}

export function clearStaffGames() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(STAFF_STORAGE_KEY);
}

export type CompletenessReport = {
  score: number;
  total: number;
  missing: string[];
};

export function getCompleteness(game: Game): CompletenessReport {
  const checks: Array<[string, boolean]> = [
    ['รูปหน้ากล่อง', Boolean(game.cover?.trim())],
    ['ประเภท/ความยาก', Boolean(game.type?.trim() && game.level?.trim())],
    ['เวลาเล่น', Boolean(game.time || game.minutes)],
    ['วิธีเตรียม/วิธีเล่น', Boolean((game.setup?.trim() || game.setupImages?.some(Boolean)) && game.rules?.trim())],
    ['คลิปสอนเล่น', Boolean(game.videoUrl?.trim())],
  ];
  const missing = checks.filter(([, ok]) => !ok).map(([label]) => label);
  return {
    score: checks.length - missing.length,
    total: checks.length,
    missing,
  };
}

export function csvEscape(value: string | number | undefined): string {
  const str = value == null ? '' : String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' || ch === '\n') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      if (row.some((cell) => cell !== '')) rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field);
    if (row.some((cell) => cell !== '')) rows.push(row);
  }
  return rows;
}

