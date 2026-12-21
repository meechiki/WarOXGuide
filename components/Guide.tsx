'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  ChevronLeft,
  Crown,
  Dices,
  Eye,
  Handshake,
  Home,
  Layers,
  LayoutGrid,
  Menu,
  PartyPopper,
  PlayCircle,
  RotateCcw,
  QrCode,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Users,
  X,
} from 'lucide-react';
import GameCard, { type Game } from './GameCard';
import GameDetail from './GameDetail';

const CORE_TYPES = ['ปาร์ตี้', 'กลยุทธ์', 'ร่วมมือ', 'จับโกหก'];
const UNCATEGORIZED = 'ยังไม่ระบุประเภท';
const LEVELS = ['ง่าย', 'กลาง', 'ยาก'];
const DURATIONS = [15, 30, 45, 60, 90, 120];
const PLAYER_COUNTS = Array.from({ length: 30 }, (_, index) => index + 1);
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

function normalizeSearch(value: string) {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
}

function categoryOf(game: Game) {
  return game.type || UNCATEGORIZED;
}

function CategoryIcon({ category }: { category: string }) {
  switch (category) {
    case 'ปาร์ตี้':
      return <PartyPopper className="w-3.5 h-3.5 shrink-0" />;
    case 'กลยุทธ์':
      return <Crown className="w-3.5 h-3.5 shrink-0" />;
    case 'ร่วมมือ':
      return <Handshake className="w-3.5 h-3.5 shrink-0" />;
    case 'จับโกหก':
      return <Eye className="w-3.5 h-3.5 shrink-0" />;
    default:
      return <Tag className="w-3.5 h-3.5 shrink-0" />;
  }
}

export default function Guide({ games }: { games: Game[] }) {
  const [page, setPage] = useState<'home' | 'library' | 'quiz' | 'detail'>('home');
  const [id, setId] = useState('');
  const [query, setQuery] = useState('');
  const [num, setNum] = useState('');
  const [type, setType] = useState('');
  const [duration, setDuration] = useState('');
  const [level, setLevel] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const visibleGames = useMemo(() => games.filter((g) => !g.hidden), [games]);

  useEffect(() => {
    const syncRoute = () => {
      const u = new URL(location.href);
      const gameParam = u.searchParams.get('game') || u.hash.slice(1);
      if (gameParam) {
        setId(gameParam.toUpperCase());
        setPage('detail');
      } else {
        setPage('home');
      }
    };
    syncRoute();
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  function updateUrl(gameId?: string) {
    const u = new URL(location.href);
    u.searchParams.delete('qr');
    u.hash = '';
    if (gameId) u.searchParams.set('game', gameId);
    else u.searchParams.delete('game');
    history.pushState(null, '', u.href);
  }

  function clearFilters() {
    setQuery('');
    setNum('');
    setType('');
    setDuration('');
    setLevel('');
  }

  function go(nextPage: 'home' | 'library' | 'quiz') {
    setPage(nextPage);
    setMenuOpen(false);
    updateUrl();
    if (nextPage === 'quiz' || nextPage === 'library') clearFilters();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function openGame(game: Game) {
    setId(game.id);
    setPage('detail');
    setMenuOpen(false);
    updateUrl(game.id);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const game of visibleGames) {
      const cat = categoryOf(game);
      map.set(cat, (map.get(cat) ?? 0) + 1);
    }
    return map;
  }, [visibleGames]);

  const categories = useMemo(
    () => [
      ...CORE_TYPES,
      ...[...categoryCounts.keys()].filter((cat) => !CORE_TYPES.includes(cat)),
    ],
    [categoryCounts]
  );

  const search = normalizeSearch(query);
  const hasActiveFilters = Boolean(query || num || type || duration || level);

  const filteredGames = useMemo(
    () =>
      visibleGames.filter(
        (game) =>
          (!search ||
            normalizeSearch(game.name).includes(search) ||
            (game.thaiName && normalizeSearch(game.thaiName).includes(search)) ||
            normalizeSearch(game.id).includes(search)) &&
          (!num || (game.lo <= Number(num) && game.hi >= Number(num))) &&
          (!type || categoryOf(game) === type) &&
          (!duration || (game.minutes != null && game.minutes <= Number(duration))) &&
          (!level || game.level === level)
      ),
    [visibleGames, search, num, type, duration, level]
  );

  const recommendedGames = useMemo(
    () =>
      visibleGames.filter((g) => {
        const matchPlayers =
          !num ||
          (num === '7'
            ? g.hi >= 7
            : g.lo <= Number(num) + (num === '2' ? 0 : 1) && g.hi >= Number(num));
        const matchType = !type || categoryOf(g) === type;
        const matchDuration =
          !duration || (g.minutes != null && g.minutes <= Number(duration));
        const matchLevel = !level || g.level === level;
        return matchPlayers && matchType && matchDuration && matchLevel;
      }),
    [visibleGames, num, type, duration, level]
  );

  const selectedGame = visibleGames.find((g) => g.id === id);

  return (
    <div className="relative min-h-dvh bg-[#FAF6EE] text-[#503520]">
      {/* Subtle warm decorative background corner accents matching mockup */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top_right,rgba(255,228,163,0.35),transparent_60%),radial-gradient(ellipse_at_top_left,rgba(196,154,80,0.12),transparent_55%)]"
      />

      <main
        id="app"
        className="relative mx-auto max-w-[680px] px-4 pt-3 pb-[calc(92px+env(safe-area-inset-bottom))]"
      >
        {/* Top Brand Header */}
        <header className="relative flex items-center justify-center py-2.5 mb-3">
          <button
            type="button"
            onClick={() => go('home')}
            className="flex items-center gap-2.5 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C49A50] rounded-lg px-2 py-1"
          >
            <span className="flex items-center justify-center w-9 h-9 rounded-lg border-2 border-[#503520] bg-[#FAF6EE] text-[#503520] shadow-xs">
              <Dices className="w-5 h-5 stroke-[2.1]" />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[22px] font-extrabold tracking-tight text-[#503520]">
                WAROX
              </span>
              <span className="text-[9px] font-bold tracking-[0.16em] text-[#79532E] mt-0.5">
                BOARD GAME GUIDE
              </span>
            </span>
          </button>

          <button
            type="button"
            aria-label="เมนู"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((prev) => !prev)}
            className="absolute right-0 p-2 rounded-xl text-[#503520] hover:bg-[#FFE4A3]/40 transition cursor-pointer"
          >
            {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </header>

        {/* Hamburger Menu Drawer */}
        {menuOpen && (
          <div className="mb-4 p-2 bg-white rounded-2xl border border-[#E6D8C6] shadow-md flex gap-2 flex-wrap">
            {(
              [
                ['home', 'หน้าแรก', Home],
                ['library', 'คลังเกม', LayoutGrid],
                ['quiz', 'แนะนำเกม', Sparkles],
              ] as const
            ).map(([p, label, Icon]) => (
              <button
                key={p}
                type="button"
                onClick={() => go(p)}
                className={`flex-1 min-w-[96px] flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-sm font-semibold transition cursor-pointer ${
                  page === p
                    ? 'bg-[#503520] text-white'
                    : 'bg-[#FAF6EE] text-[#503520] hover:bg-[#FFE4A3]/60'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
            <a href={`${BASE_PATH}/qr/`} className="flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-[#FAF6EE] text-[#503520] text-sm font-semibold"><QrCode className="w-4 h-4"/>QR Code ทุกเกม</a>
            <a href={`${BASE_PATH}/qr/?website=1`} className="flex-1 min-w-[140px] flex items-center justify-center gap-2 py-3 px-3 rounded-xl bg-[#FAF6EE] text-[#503520] text-sm font-semibold"><QrCode className="w-4 h-4"/>QR Code เว็บไซต์</a>
          </div>
        )}

        {/* PHASE 1: HOMEPAGE */}
        {page === 'home' && (
          <section className="text-center">
            <div className="relative rounded-2xl overflow-hidden shadow-[0_10px_28px_rgba(80,53,32,0.16)] border border-[#E8D8BE] bg-[#503520]">
              <img
                src={`${BASE_PATH}/images/hero-boardgame.webp`}
                alt="ลูกเต๋าและตัวหมากบนโต๊ะบอร์ดเกม"
                width={1536}
                height={1024}
                fetchPriority="high"
                className="w-full h-48 sm:h-60 object-cover object-[center_54%] block"
              />
            </div>

            <div className="pt-5 pb-2 px-1">
              <p className="text-[11px] font-bold tracking-[0.22em] text-[#C49A50] uppercase mb-2">
                WELCOME TO WAROX
              </p>

              <h1 className="text-[32px] sm:text-[42px] font-extrabold text-[#503520] leading-[1.15] tracking-tight">
                เลือกเกมที่ใช่
                <br />
                เริ่มเล่นได้เลย
              </h1>

              {/* Subtle gold brushstroke divider matching mockup */}
              <div className="flex justify-center my-2.5" aria-hidden="true">
                <svg viewBox="0 0 220 14" className="w-48 h-3.5 text-[#C49A50]">
                  <path
                    d="M8 9 C 60 2, 145 2, 212 7"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    opacity="0.7"
                  />
                  <path
                    d="M34 12 C 85 7, 150 7, 194 11"
                    fill="none"
                    stroke="#FFE4A3"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              <p className="text-[15px] sm:text-[17px] text-[#503520] leading-relaxed mb-5">
                <strong className="font-bold">คู่มือบอร์ดเกมของ WAROX</strong>
                <br />
                รวมข้อมูล วิธีเล่น และคลิปสอนเล่น
                <br />
                กว่า{' '}
                <span className="inline-block bg-[#FFE4A3] text-[#503520] font-extrabold px-2 py-0.5 rounded-md">
                  {visibleGames.length}
                </span>{' '}
                เกม
              </p>

              {/* 3 Feature Cards */}
              <div className="grid grid-cols-3 bg-white rounded-2xl border border-[#EFE6D8] shadow-[0_4px_14px_rgba(80,53,32,0.06)] py-3.5 px-1 divide-x divide-[#EFE6D8] mb-5">
                <div className="flex flex-col items-center justify-center px-1.5 gap-1.5">
                  <BookOpen className="w-6 h-6 text-[#503520] stroke-[1.75]" />
                  <span className="text-[12px] sm:text-[13px] font-semibold text-[#503520] leading-tight">
                    ข้อมูลเกม
                    <br />
                    ครบถ้วน
                  </span>
                </div>
                <div className="flex flex-col items-center justify-center px-1.5 gap-1.5">
                  <PlayCircle className="w-6 h-6 text-[#503520] stroke-[1.75]" />
                  <span className="text-[12px] sm:text-[13px] font-semibold text-[#503520] leading-tight">
                    วิธีเล่น
                    <br />
                    แบบเข้าใจง่าย
                  </span>
                </div>
                <div className="flex flex-col items-center justify-center px-1.5 gap-1.5">
                  <Users className="w-6 h-6 text-[#503520] stroke-[1.75]" />
                  <span className="text-[12px] sm:text-[13px] font-semibold text-[#503520] leading-tight">
                    แนะนำเกม
                    <br />
                    ตามสไตล์คุณ
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => go('library')}
                className="w-full max-w-[340px] mx-auto flex items-center justify-center gap-2.5 py-3.5 px-6 rounded-full bg-gradient-to-b from-[#7D522D] to-[#503520] text-white font-bold text-[17px] shadow-[0_6px_18px_rgba(80,53,32,0.28)] hover:brightness-105 active:scale-[0.98] transition cursor-pointer"
              >
                <Dices className="w-5 h-5 text-[#FFE4A3]" />
                <span>เข้าสู่คลังเกม</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          </section>
        )}

        {/* PHASE 2: GAME LIBRARY */}
        {page === 'library' && (
          <section>
            <div className="flex items-start gap-2.5 mb-3">
              <span className="mt-0.5 p-2 rounded-xl bg-[#FFE4A3]/60 text-[#503520] shrink-0">
                <Layers className="w-5 h-5" />
              </span>
              <div>
                <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#503520] leading-tight">
                  คลังเกมของร้าน WarOX
                </h1>
                <p className="text-[13px] text-[#79532E] mt-0.5">
                  รวมบอร์ดเกมทั้งหมด {visibleGames.length} เกม
                </p>
              </div>
            </div>

            {/* Search & Filter Toggle */}
            <div className="flex items-center gap-2 mb-3">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-[#8C6D4F] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  aria-label="ค้นหาชื่อเกมภาษาไทยและอังกฤษ หรือรหัสเกม"
                  placeholder="ค้นหาชื่อเกม (ไทย/อังกฤษ) หรือรหัส..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="w-full h-11 pl-10 pr-3.5 rounded-xl bg-white border border-[#E5D8C8] text-[15px] text-[#503520] placeholder:text-[#9A8268] focus:outline-2 focus:outline-[#C49A50]"
                />
              </div>
              <button
                type="button"
                aria-label="ตัวกรองเพิ่มเติม"
                aria-expanded={showFilters}
                aria-controls="library-filters"
                onClick={() => setShowFilters((prev) => !prev)}
                className={`h-11 w-11 shrink-0 flex items-center justify-center rounded-xl border transition cursor-pointer ${
                  showFilters || num || duration || level
                    ? 'bg-[#503520] text-white border-[#503520]'
                    : 'bg-white text-[#503520] border-[#E5D8C8] hover:bg-[#FAF6EE]'
                }`}
              >
                <SlidersHorizontal className="w-5 h-5" />
              </button>
            </div>

            {/* Horizontal Category Chips */}
            <div
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-3"
              role="group"
              aria-label="ประเภทเกม"
            >
              {['', ...categories].map((category) => {
                const isActive = type === category;
                const count = category
                  ? categoryCounts.get(category) ?? 0
                  : visibleGames.length;
                return (
                  <button
                    key={category || 'all'}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setType(category)}
                    className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-[13px] font-semibold border transition cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[#503520] text-white border-[#503520] shadow-xs'
                        : 'bg-[#FFF5E4] text-[#79532E] border-[#EAD8BC] hover:bg-[#FFE4A3]/50'
                    }`}
                  >
                    {category && <CategoryIcon category={category} />}
                    <span>
                      {category || 'ทั้งหมด'} ({count})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Collapsible Filter Panel */}
            {showFilters && (
              <div
                id="library-filters"
                className="bg-white rounded-2xl border border-[#E5D8C8] p-3 mb-3 shadow-xs grid grid-cols-2 sm:grid-cols-4 gap-2"
              >
                <select
                  aria-label="จำนวนผู้เล่น"
                  value={num}
                  onChange={(e) => setNum(e.target.value)}
                  className="h-10 px-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-[13px] text-[#503520]"
                >
                  <option value="">จำนวนผู้เล่น</option>
                  {PLAYER_COUNTS.map((count) => (
                    <option key={count} value={count}>
                      {count} คน
                    </option>
                  ))}
                </select>

                <select
                  aria-label="ประเภทเกม"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="h-10 px-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-[13px] text-[#503520]"
                >
                  <option value="">ทุกประเภท</option>
                  {categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="ระยะเวลาเล่น"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  className="h-10 px-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-[13px] text-[#503520]"
                >
                  <option value="">ระยะเวลาเล่น</option>
                  {DURATIONS.map((minutes) => (
                    <option key={minutes} value={minutes}>
                      ไม่เกิน {minutes} นาที
                    </option>
                  ))}
                </select>

                <select
                  aria-label="ระดับความยาก"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="h-10 px-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-[13px] text-[#503520]"
                >
                  <option value="">ระดับความยาก</option>
                  {LEVELS.map((lv) => (
                    <option key={lv} value={lv}>
                      {lv}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Status & Clear Filters */}
            <div className="flex items-center justify-between gap-2 mb-3">
              <small role="status" className="text-[13px] font-medium text-[#79532E]">
                พบ {filteredGames.length} เกม
              </small>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#503520] bg-[#FFE4A3]/60 hover:bg-[#FFE4A3] px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  ล้างตัวกรอง
                </button>
              )}
            </div>

            {/* 2-column Mobile Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filteredGames.map((g) => (
                <GameCard key={g.id} game={g} onOpen={() => openGame(g)} />
              ))}
            </div>

            {!filteredGames.length && (
              <div className="mt-6 text-center bg-white rounded-2xl border border-[#EFE6D8] p-6">
                <p className="text-[15px] font-semibold text-[#503520] mb-1">
                  ไม่พบเกมที่ตรงกับเงื่อนไข
                </p>
                <p className="text-[13px] text-[#79532E] mb-3">
                  ลองเปลี่ยนคำค้นหา หรือล้างตัวกรองเพื่อดูเกมทั้งหมด
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#503520] text-white text-sm font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  ล้างตัวกรองทั้งหมด
                </button>
              </div>
            )}
          </section>
        )}

        {/* PHASE 4: GAME DETAIL */}
        {page === 'detail' &&
          (selectedGame ? (
            <GameDetail
              game={selectedGame}
              requiredGame={visibleGames.find((game) => game.id === selectedGame.requiresGameId)}
              onBack={() => go('library')}
            />
          ) : (
            <div className="bg-white rounded-2xl border border-[#EFE6D8] p-6 text-center">
              <button
                type="button"
                onClick={() => go('library')}
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#79532E] mb-3 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                กลับคลังเกม
              </button>
              <h1 className="text-xl font-bold text-[#503520] mb-4">ไม่พบข้อมูลเกม</h1>
              <button
                type="button"
                onClick={() => go('library')}
                className="px-6 py-3 rounded-full bg-[#503520] text-white font-bold cursor-pointer"
              >
                ดูเกมทั้งหมด
              </button>
            </div>
          ))}

        {/* PHASE 5: INSTANT RECOMMENDATION */}
        {page === 'quiz' && (
          <section>
            <div className="flex items-start gap-2.5 mb-3">
              <span className="mt-0.5 p-2 rounded-xl bg-[#FFE4A3]/60 text-[#503520] shrink-0">
                <Sparkles className="w-5 h-5" />
              </span>
              <div>
                <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#503520] leading-tight">
                  แนะนำเกมตามสไตล์คุณ
                </h1>
                <p className="text-[13px] text-[#79532E] mt-0.5">
                  เลือกเงื่อนไขด้านล่างเพื่อดูเกมในร้าน WAROX ที่เหมาะกับกลุ่มของคุณทันที
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-[#EFE6D8] p-4 mb-4 space-y-4 shadow-xs">
              <div>
                <h2 className="text-[13px] font-bold text-[#79532E] mb-2">จำนวนผู้เล่น</h2>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    ['2', '2 คน'],
                    ['3', '3–4 คน'],
                    ['5', '5–6 คน'],
                    ['7', '7+ คน'],
                  ].map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => setNum(num === v ? '' : v)}
                      className={`py-2 px-2 rounded-xl text-[13px] font-semibold border transition cursor-pointer ${
                        num === v
                          ? 'bg-[#503520] text-white border-[#503520]'
                          : 'bg-[#FAF6EE] text-[#503520] border-[#E5D8C8]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-[13px] font-bold text-[#79532E] mb-2">ประเภทเกม</h2>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {CORE_TYPES.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(type === t ? '' : t)}
                      className={`inline-flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-[13px] font-semibold border transition cursor-pointer ${
                        type === t
                          ? 'bg-[#503520] text-white border-[#503520]'
                          : 'bg-[#FAF6EE] text-[#503520] border-[#E5D8C8]'
                      }`}
                    >
                      <CategoryIcon category={t} />
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <h2 className="text-[13px] font-bold text-[#79532E] mb-2">ระยะเวลาเล่น</h2>
                  <select
                    aria-label="ระยะเวลาเล่น"
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-[13px] text-[#503520]"
                  >
                    <option value="">ไม่จำกัดเวลา</option>
                    {DURATIONS.map((m) => (
                      <option key={m} value={m}>
                        ไม่เกิน {m} นาที
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <h2 className="text-[13px] font-bold text-[#79532E] mb-2">ระดับความยาก</h2>
                  <select
                    aria-label="ระดับความยาก"
                    value={level}
                    onChange={(e) => setLevel(e.target.value)}
                    className="w-full h-10 px-2.5 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-[13px] text-[#503520]"
                  >
                    <option value="">ทุกระดับ</option>
                    {LEVELS.map((lv) => (
                      <option key={lv} value={lv}>
                        {lv}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-bold text-[#503520]">
                เกมที่แนะนำ ({recommendedGames.length})
              </h2>
              {(num || type || duration || level) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#79532E] hover:text-[#503520] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  ล้างตัวเลือก
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {recommendedGames.map((g) => (
                <GameCard key={g.id} game={g} onOpen={() => openGame(g)} />
              ))}
            </div>

            {!recommendedGames.length && (
              <div className="mt-4 bg-white rounded-2xl border border-[#EFE6D8] p-5 text-center">
                <p className="font-bold text-[#503520] mb-1">
                  ยังไม่มีเกมที่ตรงกับทุกเงื่อนไขพร้อมกัน
                </p>
                <p className="text-[13px] text-[#79532E] mb-3">
                  แนะนำให้ลองลดจำนวนตัวกรอง เช่น เลือกเฉพาะจำนวนผู้เล่น หรือขยายระยะเวลาเล่นให้นานขึ้น
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#503520] text-white text-sm font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  เริ่มเลือกใหม่
                </button>
              </div>
            )}
          </section>
        )}
      </main>

      {/* Fixed 3-item Bottom Navigation */}
      <nav
        id="nav"
        aria-label="เมนูหลัก"
        className="fixed bottom-0 inset-x-0 z-20 bg-[#FFFDF8]/95 backdrop-blur-md border-t border-[#E6D8C6] rounded-t-2xl shadow-[0_-4px_16px_rgba(80,53,32,0.06)] px-3 pt-2 pb-[max(8px,env(safe-area-inset-bottom))]"
      >
        <div className="mx-auto max-w-[680px] grid grid-cols-3 gap-2">
          {(
            [
              ['home', 'หน้าแรก', Home],
              ['library', 'คลังเกม', LayoutGrid],
              ['quiz', 'แนะนำเกม', Sparkles],
            ] as const
          ).map(([p, label, Icon]) => {
            const active = page === p || (page === 'detail' && p === 'library');
            return (
              <button
                key={p}
                type="button"
                onClick={() => go(p)}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-xl text-[12px] transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-b from-[#FFE4A3] to-[#E6B35A] text-[#503520] font-bold shadow-xs'
                    : 'text-[#503520]/80 hover:bg-[#FAF6EE] font-medium'
                }`}
              >
                <Icon className="w-5 h-5 stroke-[1.9]" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
