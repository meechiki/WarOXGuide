/** Remove only duplicate translations from display; never mutate catalog data. */
export function gameDisplayNames(name: string, thaiName?: string) {
  const raw = name.trim();
  const thai = thaiName?.trim() || '';
  const normalize = (s: string) => s.normalize('NFKC').toLowerCase().replace(/\s+/g, '');
  const suffix = thai && raw.endsWith(thai) && raw.length > thai.length
    ? raw.slice(0, -thai.length).trim().replace(/[-–:]+\s*$/, '').trim()
    : '';
  const displayName = suffix || raw;
  const subtitle = thai && !normalize(displayName).includes(normalize(thai)) ? thai : '';
  return { displayName, subtitle };
}
export function difficultyTone(level?: string): 'easy' | 'medium' | 'hard' | 'unknown' {
  if (level === 'ง่าย') return 'easy';
  if (level === 'กลาง') return 'medium';
  if (level === 'ยาก') return 'hard';
  return 'unknown';
}
