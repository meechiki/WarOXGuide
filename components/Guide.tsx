'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Menu,
  Compass,
  Castle,
  BookOpen,
  ChevronLeft,
  Crown,
  Dices,
  Eye,
  Handshake,
  Home,
  Layers,
  LayoutGrid,
  PartyPopper,
  PlayCircle,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Users,
} from 'lucide-react';
import GameCard, { type Game } from './GameCard';
import GameDetail from './GameDetail';
import GameCover from './GameCover';
import { isListedGame, sortCatalog, type GameSortMode } from '../lib/gameCatalog';
import SmartFinder from './SmartFinder';
import SectionNav from './SectionNav';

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

export default function Guide({ games, catalogStatus }: { games: Game[]; catalogStatus: 'loading' | 'ready' | 'error' | 'preview' }) {
  const [page, setPage] = useState<'home' | 'library' | 'quiz' | 'detail'>('home');
  const [id, setId] = useState('');
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<GameSortMode>('name');
  const [num, setNum] = useState('');
  const [type, setType] = useState('');
  const [duration, setDuration] = useState('');
  const [level, setLevel] = useState('');
  const [showFilters, setShowFilters] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [featuredIndex, setFeaturedIndex] = useState(0);

  const visibleGames = useMemo(() => sortCatalog(games.filter(isListedGame), sortMode), [games, sortMode]);
  const countsReady = catalogStatus === 'ready' || catalogStatus === 'preview';
  const featured = useMemo(() => {
    const picks = [['catan', 'catan คาทาน'], ['avalon'], ['excalibur']].map(names => visibleGames.find(g => names.includes(g.name.trim().toLowerCase())) ?? visibleGames.find(g => g.name.toLowerCase().startsWith(names[0] + ' '))).filter((g): g is Game => Boolean(g));
    return [...picks, ...visibleGames.filter(g => !picks.some(p => p.id === g.id))].slice(0, 10);
  }, [visibleGames]);

  useEffect(() => {
    const syncRoute = () => {
      const u = new URL(location.href);
      const gameParam = u.searchParams.get('game') || u.hash.slice(1);
      if (gameParam) {
        setId(gameParam.toUpperCase());
        setPage('detail');
      } else {
        const view = u.searchParams.get('view');
        setPage(view === 'library' || view === 'quiz' ? view : 'home');
      }
    };
    syncRoute();
    window.addEventListener('popstate', syncRoute);
    return () => window.removeEventListener('popstate', syncRoute);
  }, []);

  function updateUrl(gameId?: string, view?: 'home' | 'library' | 'quiz') {
    const u = new URL(location.href);
    u.searchParams.delete('qr');
    u.searchParams.delete('view');
    u.hash = '';
    if (gameId) u.searchParams.set('game', gameId);
    else { u.searchParams.delete('game'); if (view && view !== 'home') u.searchParams.set('view', view); }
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
    updateUrl(undefined, nextPage);
    if (nextPage === 'quiz' || nextPage === 'library') clearFilters();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function openGame(game: Game) {
    setId(game.id);
    setMenuOpen(false);
    setPage('detail');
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

  const selectedGame = visibleGames.find((g) => g.id === id);
  const masterArt = `url("${BASE_PATH}/images/warox-master.webp")`;
  const referencePair = featuredIndex === 0 && /^catan(?:\s+คาทาน)?$/i.test(featured[0]?.name.trim() ?? '') && /^avalon$/i.test(featured[1]?.name.trim() ?? '') && featured[0]?.lo === 3 && featured[0]?.hi === 4 && featured[1]?.lo === 5 && featured[1]?.hi === 10;

  return (
    <div className={`warox-fantasy relative min-h-dvh text-[#503520] ${page === "home" ? "warox-home" : ""}`}>
      {/* Subtle warm decorative background corner accents matching mockup */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top_right,rgba(255,228,163,0.35),transparent_60%),radial-gradient(ellipse_at_top_left,rgba(196,154,80,0.12),transparent_55%)]"
      />

      <main
        id="app"
        className="relative mx-auto max-w-[680px] px-4 pt-3 pb-[calc(92px+env(safe-area-inset-bottom))]"
      >
        <header className="fantasy-header" style={page === "home" ? {backgroundImage: `url("${BASE_PATH}/images/warox-master.webp")`} : undefined}>
          <button type="button" aria-label="หน้าแรก" onClick={() => go('home')} className="fantasy-banner"><Castle size={25}/></button>
          <button type="button" aria-label="เมนู" aria-expanded={menuOpen} onClick={() => setMenuOpen(v => !v)} className="fantasy-menu"><Menu size={24}/></button>
          {menuOpen && <div className="fantasy-menu-panel"><SectionNav current="customer"/></div>}
        </header>
        {page === 'home' && (
          <section className="fantasy-home warox-reference">
            <div className="fantasy-hero">
              <div className="fantasy-hero-art" style={{backgroundImage: `url("${BASE_PATH}/images/warox-master.webp")`}} role="img" aria-label="แมวพ่อมด WAROX กับลูกเต๋าและบอร์ดเกมในร้านแฟนตาซี"/>
              <div className="fantasy-hero-cleanup" style={{backgroundImage: masterArt}} aria-hidden="true"/>
              <div className="sr-only"><p>ยินดีต้อนรับสู่</p><h1>WAROX</h1><p>BOARD GAME GUIDE รวมข้อมูลบอร์ดเกมสำหรับทุกสายการเล่น</p></div>
            </div>
            <div className="reference-title" style={{backgroundImage: masterArt}}><h2 className="sr-only">เกมยอดนิยม</h2><button aria-label="ดูเกมทั้งหมด" onClick={() => go('library')}><span className="sr-only">ดูทั้งหมด</span></button></div>
            {referencePair ? <div className="reference-featured" style={{backgroundImage: masterArt}}>
              <button type="button" className="reference-prev" aria-label="เกมก่อนหน้า" disabled />
              {featured.slice(0, 2).map((g,i) => <button key={g.id} type="button" className={`reference-card reference-card-${i}`} onClick={() => openGame(g)} aria-label={`${g.name} ${g.players} คน ${g.time} นาที ${g.level || ''}`} />)}
              <button type="button" className="reference-next" aria-label="เกมถัดไป" disabled={featured.length <= 2} onClick={() => setFeaturedIndex(2)}/>
            </div> : <div className="fantasy-featured">
              <button aria-label="เกมก่อนหน้า" disabled={featuredIndex === 0} onClick={() => setFeaturedIndex(i => Math.max(0,i-2))}>‹</button>
              <div className="fantasy-featured-grid">
              {featured.slice(Math.min(featuredIndex, Math.max(0, featured.length - 2)),Math.min(featuredIndex, Math.max(0, featured.length - 2))+2).map((g,i) => <button key={g.id} className="fantasy-game" onClick={() => openGame(g)}>
                <span className="fantasy-rank">{featuredIndex+i+1}</span>
                <div className="fantasy-cover"><GameCover cover={g.cover} name={g.name}/></div>
                <div className="fantasy-game-info"><strong>{g.name}</strong><span><Users size={12}/>{g.players} คน</span><span><Clock size={12}/>{g.time ? String(g.time)+' นาที' : 'ไม่ระบุ'}</span><span className="fantasy-difficulty" aria-label={g.level || "ไม่ระบุความยาก"}>{g.level ? <><span aria-hidden="true">{g.level === "ง่าย" ? "◆◇◇" : g.level === "กลาง" ? "◆◆◇" : "◆◆◆"}</span>{g.level}</> : "ไม่ระบุ"}</span></div>
              </button>)}
              </div>
              <button aria-label="เกมถัดไป" disabled={featuredIndex+2 >= featured.length} onClick={() => setFeaturedIndex(i => i+2)}>›</button>
            </div>}
            <section className="reference-about" style={{backgroundImage: masterArt}} aria-label="เกี่ยวกับร้าน WAROX">
              <div className="sr-only"><h2>เกี่ยวกับร้าน WAROX</h2><p>พื้นที่สำหรับคนรักบอร์ดเกม เล่นกับเพื่อน ครอบครัว หรือกลุ่มใหญ่ พร้อมเกมหลากหลายให้เลือก</p><p>{countsReady ? visibleGames.length : '…'} เกม พื้นที่เล่นหลากหลาย บรรยากาศสบาย เหมาะกับทุกกลุ่ม</p></div>
            </section>
            <div className="reference-contact" style={{backgroundImage: masterArt}}>
              <span className="sr-only">ร้าน WAROX</span><div className="reference-hours"><strong>เปิดให้บริการ</strong><span>ทุกวัน 10:00 – 23:00 น.</span></div>
              <a aria-label="ติดตามหรือสอบถาม WarOx Board Games บน Facebook" href="https://www.facebook.com/search/pages/?q=WarOx%20Board%20Games" target="_blank" rel="noopener noreferrer"><span className="sr-only">WarOx Board Games</span></a>
            </div>
          </section>
        )}

        {/* PHASE 2: GAME LIBRARY */}
        {page === 'library' && (
          <section className="fantasy-library">
            <div className="fantasy-page-heading flex items-start gap-2.5 mb-3">
              <span className="mt-0.5 p-2 rounded-xl bg-[#FFE4A3]/60 text-[#503520] shrink-0">
                <Layers className="w-5 h-5" />
              </span>
              <div>
                <h1 className="text-[22px] sm:text-[26px] font-extrabold text-[#503520] leading-tight">
                  คลังเกมของร้าน WarOX
                </h1>
                <p className="text-[13px] text-[#79532E] mt-0.5">
                  รวมบอร์ดเกมทั้งหมด {countsReady ? visibleGames.length : '…'} เกม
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

            <label className="flex items-center justify-end gap-2 mb-3 text-xs font-semibold text-[#79532E]">
              เรียงตาม
              <select aria-label="เรียงเกมตาม" value={sortMode} onChange={(e) => setSortMode(e.target.value as GameSortMode)} className="h-9 px-3 rounded-xl bg-white border border-[#E5D8C8] text-[#503520]">
                <option value="name">ชื่อเกม A–Z / ก–ฮ</option>
                <option value="code">รหัสเกม BG001–…</option>
              </select>
            </label>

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
                      {category || 'ทั้งหมด'} ({countsReady ? count : '…'})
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
                พบ {countsReady ? filteredGames.length : '…'} เกม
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
            <div className="fantasy-library-grid grid grid-cols-2 sm:grid-cols-3 gap-3">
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
              key={selectedGame.id}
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

        {page === 'quiz' && <SmartFinder games={visibleGames} onOpen={openGame} />}
      </main>

      {/* Fixed 3-item Bottom Navigation */}
      <nav
        id="nav"
        aria-label="เมนูหลัก"
        className={`fantasy-nav fixed bottom-0 inset-x-0 z-20 px-3 pt-2 pb-[max(8px,env(safe-area-inset-bottom))] ${page === "home" ? "reference-nav" : ""}`} style={page === "home" ? {backgroundImage: masterArt} : undefined}
      >
        <div className="mx-auto max-w-[680px] grid grid-cols-3 gap-2">
          {(
            [
              ['home', 'หน้าแรก', Home],
              ['library', 'คลังเกม', BookOpen],
              ['quiz', 'แนะนำเกม', Compass],
            ] as const
          ).map(([p, label, Icon]) => {
            const active = page === p || (page === 'detail' && p === 'library');
            return (
              <button
                key={p}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => go(p)}
                className={`flex flex-col items-center justify-center gap-1 py-2 px-2 rounded-xl text-[12px] transition cursor-pointer ${
                  active
                    ? 'fantasy-nav-active font-bold'
                    : 'text-[#FFF2D1] font-medium'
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
