'use client';

import { useEffect, useMemo, useState, useRef, type CSSProperties } from 'react';
import {
  Menu,
  BookOpen,
  Star,
  Users,
  X,
  Compass,
  Castle,
  LibraryBig,
  Clock,
  MapPin,
  ChevronLeft,
  Crown,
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
} from 'lucide-react';
import type { Game } from './GameCard';
import BookshelfCard from './BookshelfCard';
import GameDetail from './GameDetail';
import { isListedGame, sortCatalog, type GameSortMode } from '../lib/gameCatalog';
import SmartFinder from './SmartFinder';
import SectionNav from './SectionNav';
import {
  DEFAULT_MENU_POSITION,
  type BannerTextBox,
  getBannerTextBoxes,
  textBoxStyle,
  useSiteBanners,
} from '../lib/themeAssets';
import './cozy.css';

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
  const [showFilters, setShowFilters] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const libraryScroll = useRef<number | null>(null);
  const aboutDialog = useRef<HTMLDialogElement>(null);
  const siteBanners = useSiteBanners();
  const homeHeroSrc = siteBanners.homeHero || `${BASE_PATH}/images/home-hero-clean.webp`;
  const libraryBannerSrc = siteBanners.libraryBanner || `${BASE_PATH}/images/library-header-bg.webp`;
  const homeBoxes = getBannerTextBoxes(siteBanners, 'homeHero');
  const libraryBoxes = getBannerTextBoxes(siteBanners, 'libraryBanner');
  const finderBoxes = getBannerTextBoxes(siteBanners, 'finderBanner');
  const menuPos = siteBanners.menuPosition || DEFAULT_MENU_POSITION;
  const renderDynamicCount = (text: string) => {
    const countText = countsReady ? String(visibleGames.length) : '…';
    if (!text.includes('{count}')) return text;
    const [before, ...rest] = text.split('{count}');
    return <>{before}<strong style={{ display: 'inline-block', background: 'linear-gradient(#ffeba8,#f7cf60)', border: '1px solid #d9a443', color: '#43240f', padding: '0 5px', borderRadius: 5, fontWeight: 900, margin: '0 2px' }}>{countText}</strong>{rest.join(countText)}</>;
  };
  const renderBannerBoxes = (boxes: BannerTextBox[], dynamicCount = false) =>
    boxes.map((box) => {
      if (!box.enabled) return null;
      return (
        <div
          key={box.id}
          style={{
            position: 'absolute',
            left: `${box.x}%`,
            top: `${box.y}%`,
            transform: 'translate(-50%, -50%)',
            textAlign: box.align,
            width: box.width ? `${box.width}%` : undefined,
            maxWidth: '96%',
            pointerEvents: 'none',
            zIndex: 2,
            ...(box.backdrop === 'soft'
              ? {
                  background: 'rgba(255,248,236,0.78)',
                  backdropFilter: 'blur(2px)',
                  padding: '4px 10px',
                  borderRadius: 12,
                }
              : {}),
          }}
        >
          <span
            style={{
              ...textBoxStyle(box),
              fontSize: `clamp(9px, ${(box.size / 414) * 100}cqw, 40px)`,
              whiteSpace: 'pre-wrap',
            }}
          >
            {dynamicCount ? renderDynamicCount(box.text) : box.text}
          </span>
        </div>
      );
    });
  useEffect(() => {
    if (page === 'library' && libraryScroll.current !== null) {
      const y = libraryScroll.current; libraryScroll.current = null;
      requestAnimationFrame(() => window.scrollTo({top: y, behavior: 'instant'}));
    }
  }, [page]);
  useEffect(() => {
    if (!showFilters) return;
    const closeOnEscape = (event: KeyboardEvent) => { if (event.key === 'Escape') setShowFilters(false); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [showFilters]);

  const visibleGames = useMemo(() => sortCatalog(games.filter(isListedGame), sortMode), [games, sortMode]);
  const countsReady = catalogStatus === 'ready' || catalogStatus === 'preview';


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
    libraryScroll.current = null;
    setPage(nextPage);
    setShowFilters(false);
    setMenuOpen(false);
    updateUrl(undefined, nextPage);
    if (nextPage === 'quiz' || nextPage === 'library') clearFilters();
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function openGame(game: Game) {
    libraryScroll.current = page === 'library' ? window.scrollY : null;
    setShowFilters(false);
    setId(game.id);
    setMenuOpen(false);
    setPage('detail');
    updateUrl(game.id);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }

  function returnToLibrary() {
    setPage('library');
    setMenuOpen(false);
    setShowFilters(false);
    updateUrl(undefined, 'library');
    if (libraryScroll.current === null) window.scrollTo({top: 0, behavior: 'instant'});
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
  const playerSearch = query.trim().match(/^(\d+)\s*(?:คน|players?)$/i)?.[1];
  const hasActiveFilters = Boolean(query || num || type || duration || level);

  const filteredGames = useMemo(
    () =>
      visibleGames.filter(
        (game) =>
          (!search ||
            normalizeSearch(game.name).includes(search) ||
            (game.thaiName && normalizeSearch(game.thaiName).includes(search)) ||
            normalizeSearch(game.id).includes(search) ||
            normalizeSearch(categoryOf(game)).includes(search) ||
            Boolean(playerSearch && game.lo <= Number(playerSearch) && game.hi >= Number(playerSearch))) &&
          (!num || (game.lo <= Number(num) && game.hi >= Number(num))) &&
          (!type || categoryOf(game) === type) &&
          (!duration || (game.minutes != null && game.minutes <= Number(duration))) &&
          (!level || game.level === level)
      ),
    [visibleGames, search, playerSearch, num, type, duration, level]
  );

  const selectedGame = visibleGames.find((g) => g.id === id);
  const relatedGames = useMemo(() => {
    if (!selectedGame) return [];
    const tags = new Set([selectedGame.type, ...(selectedGame.tags || [])].filter(Boolean));
    return visibleGames.filter(g => g.id !== selectedGame.id && !g.requiresGameId)
      .map(g => ({g, relevance: [...new Set([g.type, ...(g.tags || [])].filter(Boolean))].filter(t => tags.has(t)).length}))
      .filter(x => x.relevance > 0).sort((a,b) => b.relevance - a.relevance).slice(0,3).map(x => x.g);
  }, [selectedGame, visibleGames]);

  return (
    <div data-layout-version="responsive-v3" className={`warox-fantasy warox-cozy relative min-h-dvh text-[#503520] ${page === "home" ? "warox-home" : page === "library" ? "warox-library-view" : page === "quiz" ? "warox-finder-view" : "warox-detail-view"}`} style={{
      '--home-art': `url("${BASE_PATH}/images/warox-home-approved.webp")`,
      '--library-art': `url("${BASE_PATH}/images/warox-library-approved.webp")`,
      '--finder-art': `url("${BASE_PATH}/images/warox-finder-approved.webp")`,
    } as CSSProperties}>
      {/* Subtle warm decorative background corner accents matching mockup */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 top-0 h-56 bg-[radial-gradient(ellipse_at_top_right,rgba(255,228,163,0.35),transparent_60%),radial-gradient(ellipse_at_top_left,rgba(196,154,80,0.12),transparent_55%)]"
      />

      <main
        id="app"
        className="relative mx-auto max-w-[680px] px-4 pt-3 pb-[calc(92px+env(safe-area-inset-bottom))]"
      >
        {page === 'detail' && (
          <header className="detail-floating-header">
            <button type="button" aria-label="กลับคลังเกม" onClick={returnToLibrary} className="detail-floating-btn"><ChevronLeft size={24}/></button>
            <div className="detail-floating-menu-wrap">
              <button type="button" aria-label="เมนู" aria-expanded={menuOpen} aria-controls="warox-customer-menu" onClick={() => setMenuOpen(v => !v)} className="detail-floating-btn">{menuOpen ? <X size={20}/> : <Menu size={22}/>}</button>
              {menuOpen && (
                <>
                  <button type="button" className="fantasy-menu-dismiss warox-global-menu-dismiss" aria-label="ปิดเมนู" onClick={() => setMenuOpen(false)} />
                  <nav id="warox-customer-menu" aria-label="เมนูนำทางด่วน" className="warox-minimal-menu-pill detail-floating-pill">
                    <button type="button" onClick={() => go('home')}><Home size={16} aria-hidden="true"/><span>Home</span></button>
                    <span className="warox-minimal-menu-divider" aria-hidden="true"/>
                    <a href={`${BASE_PATH}/staff/`}><Users size={16} aria-hidden="true"/><span>Staff</span></a>
                  </nav>
                </>
              )}
            </div>
          </header>
        )}
        {page === 'home' && (
          <section className="warox-home-screen" aria-label="หน้าแรก WAROX" style={{'--home-art': `url("${BASE_PATH}/images/warox-home-approved.webp")`} as CSSProperties}>
            <div className="warox-approved-hero" style={{ containerType: 'inline-size' } as CSSProperties}>
              <img src={homeHeroSrc} alt="" aria-hidden="true" fetchPriority="high" width={982} height={662}/>
              {renderBannerBoxes(homeBoxes, false)}
              <div className="sr-only"><h1>ยินดีต้อนรับสู่ WAROX คู่มือบอร์ดเกมออนไลน์</h1><p>รวมข้อมูลบอร์ดเกมสำหรับทุกสายการเล่น</p></div>
            </div>
            <div className="cozy-shortcuts">
              <button type="button" onClick={()=>{go('library');requestAnimationFrame(()=>document.querySelector<HTMLInputElement>('.warox-library-search input')?.focus());}}>{siteBanners.homeIconSearch ? <img src={siteBanners.homeIconSearch} alt="" aria-hidden="true" className="home-shortcut-custom-img"/> : <span aria-hidden="true" className="home-shortcut-art home-art-dice"/>}<strong>ค้นหาเกม</strong></button>
              <button type="button" onClick={()=>go('library')}>{siteBanners.homeIconLibrary ? <img src={siteBanners.homeIconLibrary} alt="" aria-hidden="true" className="home-shortcut-custom-img"/> : <span aria-hidden="true" className="home-shortcut-art home-art-books"/>}<strong>คลังเกม</strong><small>{countsReady ? `${visibleGames.length} เกม` : 'กำลังโหลด…'}</small></button>
              <button type="button" onClick={()=>go('quiz')}>{siteBanners.homeIconQuiz ? <img src={siteBanners.homeIconQuiz} alt="" aria-hidden="true" className="home-shortcut-custom-img"/> : <span aria-hidden="true" className="home-shortcut-art home-art-people"/>}<strong>แนะนำเกม</strong><small>ตามจำนวนคน</small></button>
              <button type="button" onClick={()=>aboutDialog.current?.showModal()}>{siteBanners.homeIconAbout ? <img src={siteBanners.homeIconAbout} alt="" aria-hidden="true" className="home-shortcut-custom-img"/> : <span aria-hidden="true" className="home-shortcut-art home-art-cafe"/>}<strong>เกี่ยวกับร้าน</strong><small>WAROX</small></button>
            </div>
            <section id="cozy-about" className="cozy-about">
              {siteBanners.homeStoreArt ? (
                <img src={siteBanners.homeStoreArt} alt="ภาพร้าน WAROX Board Game Café" className="home-store-custom-img"/>
              ) : (
                <div className="home-store-art" role="img" aria-label="ภาพวาดร้าน WAROX Board Game Café"/>
              )}
              <div className="home-store-copy"><h2>เกี่ยวกับร้าน WAROX <span aria-hidden="true">✦</span></h2><p>พื้นที่สำหรับคนรักบอร์ดเกม<br/>เล่นกับเพื่อน ครอบครัว<br/>หรือกลุ่มใหญ่</p><button type="button" onClick={()=>aboutDialog.current?.showModal()}>ดูรายละเอียด <span aria-hidden="true">→</span></button></div>
            </section>
            <dialog ref={aboutDialog} className="home-about-dialog" aria-labelledby="home-about-title">
              <button type="button" className="home-about-close" aria-label="ปิดรายละเอียดร้าน" onClick={()=>aboutDialog.current?.close()}><X size={22}/></button>
              <h2 id="home-about-title">เกี่ยวกับร้าน WAROX</h2><p>พื้นที่สำหรับคนรักบอร์ดเกม เล่นกับเพื่อน ครอบครัว หรือกลุ่มใหญ่</p><p><strong>เวลาเปิดร้าน:</strong> ทุกวัน 10.00–23.00 น.</p><div className="space-y-2"><a href="https://maps.app.goo.gl/UeDN9QV6sC1d58KeA" target="_blank" rel="noopener noreferrer">เปิดแผนที่ร้าน WAROX ↗</a><a href="https://web.facebook.com/profile.php?id=61556113996659" target="_blank" rel="noopener noreferrer">ดู WarOx Board Games บน Facebook ↗</a></div>
            </dialog>
            <div className="warox-home-contact-wrap">
              <div className="warox-store-contact">
                <a className="warox-contact-entry" aria-label="เปิดแผนที่ร้าน WAROX บน Google Maps" href="https://maps.app.goo.gl/UeDN9QV6sC1d58KeA" target="_blank" rel="noopener noreferrer"><MapPin aria-hidden="true"/><strong className="warox-contact-label">ร้าน WAROX</strong></a>
                <div className="warox-contact-entry"><Clock aria-hidden="true"/><strong className="warox-contact-label">เปิดทุกวัน 10.00–23.00 น.</strong></div>
                <a className="warox-contact-entry" aria-label="ติดตามหรือสอบถาม WarOx Board Games บน Facebook" href="https://web.facebook.com/profile.php?id=61556113996659" target="_blank" rel="noopener noreferrer"><span className="warox-contact-facebook" aria-hidden="true">f</span><strong className="warox-contact-label">WarOx Board Games</strong></a>
              </div>
            </div>
          </section>
        )}

        {/* Fantasy bookstore: real catalog records on reusable three-book shelves. */}
        {page === 'library' && (
          <section className="warox-library" aria-label="คลังเกม WAROX">
            <header className="warox-library-hero-banner" style={{ containerType: 'inline-size' } as CSSProperties}>
              <img src={libraryBannerSrc} alt="" aria-hidden="true" width={414} height={148} fetchPriority="high"/>
              {renderBannerBoxes(libraryBoxes, true)}
            </header>

            <div className="warox-library-controls">
              <div className="warox-library-search-row">
                <label className="warox-library-search">
                  <Search aria-hidden="true" />
                  <input type="search" aria-label="ค้นหาชื่อเกม ประเภท จำนวนผู้เล่น หรือรหัสเกม"
                    placeholder="ค้นหาชื่อเกม, ประเภท, จำนวนผู้เล่น..."
                    value={query} onChange={e => setQuery(e.target.value)} />
                </label>
                <button type="button" className="warox-library-filter" aria-label="ตัวกรอง · เรียง"
                  aria-expanded={showFilters} aria-controls="library-filters" onClick={() => setShowFilters(true)}>
                  <SlidersHorizontal aria-hidden="true" />
                  <span>ตัวกรอง · เรียง</span>
                  {(num || duration || level || type || sortMode !== 'name') && <b className="warox-filter-dot" aria-hidden="true">!</b>}
                </button>
              </div>
            </div>

            {hasActiveFilters && <div className="warox-library-results">
              <span role="status">พบ {countsReady ? filteredGames.length : '…'} เกม</span>
              <button type="button" onClick={clearFilters}><RotateCcw aria-hidden="true"/> ล้างตัวกรอง</button>
            </div>}
            <div className="warox-bookshelves" aria-label="ชั้นวางบอร์ดเกม">
              {filteredGames.map(g => <BookshelfCard key={g.id} game={g} onOpen={() => openGame(g)}/>)}
              {!filteredGames.length && <div className="warox-shelf-empty">
                <BookOpen aria-hidden="true"/>
                <strong>{catalogStatus === 'loading' ? 'กำลังเปิดคลังเกม…' : 'ไม่พบเกมที่ตรงกับเงื่อนไข'}</strong>
                {catalogStatus !== 'loading' && <button type="button" onClick={clearFilters}>ล้างตัวกรองทั้งหมด</button>}
              </div>}
            </div>

            {showFilters && <div className="warox-filter-layer">
              <button type="button" className="warox-filter-backdrop" aria-label="ปิดตัวกรอง" onClick={() => setShowFilters(false)}/>
              <section id="library-filters" className="warox-filter-sheet" role="dialog" aria-modal="true" aria-labelledby="warox-filter-heading">
                <div className="warox-filter-heading">
                  <h2 id="warox-filter-heading"><SlidersHorizontal aria-hidden="true"/> ตัวกรอง · เรียง</h2>
                  <button type="button" aria-label="ปิดแผงตัวกรอง" onClick={() => setShowFilters(false)}><X aria-hidden="true"/></button>
                </div>
                <div className="warox-filter-fields">
                  <label>จำนวนผู้เล่น<select aria-label="จำนวนผู้เล่น" value={num} onChange={e => setNum(e.target.value)}>
                    <option value="">ทุกจำนวน</option>{PLAYER_COUNTS.map(count => <option key={count} value={count}>{count} คน</option>)}
                  </select></label>
                  <label>ประเภทเกม<select aria-label="ประเภทเกม" value={type} onChange={e => setType(e.target.value)}>
                    <option value="">ทุกประเภท</option>{categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select></label>
                  <label>ระยะเวลาเล่น<select aria-label="ระยะเวลาเล่น" value={duration} onChange={e => setDuration(e.target.value)}>
                    <option value="">ทุกระยะเวลา</option>{DURATIONS.map(minutes => <option key={minutes} value={minutes}>ไม่เกิน {minutes} นาที</option>)}
                  </select></label>
                  <label>ระดับความยาก<select aria-label="ระดับความยาก" value={level} onChange={e => setLevel(e.target.value)}>
                    <option value="">ทุกระดับ</option>{LEVELS.map(lv => <option key={lv} value={lv}>{lv}</option>)}
                  </select></label>
                  <label className="warox-sort-field">เรียงตาม<select aria-label="เรียงเกมตาม" value={sortMode} onChange={e => setSortMode(e.target.value as GameSortMode)}>
                    <option value="name">ชื่อเกม A–Z / ก–ฮ</option><option value="code">รหัสเกม BG001–…</option>
                  </select></label>
                </div>
                <div className="warox-filter-actions">
                  <button type="button" onClick={() => {clearFilters();setSortMode('name');}}>ล้างทั้งหมด</button>
                  <button type="button" onClick={() => setShowFilters(false)}>แสดง {countsReady ? filteredGames.length : '…'} เกม</button>
                </div>
              </section>
            </div>}
          </section>
        )}


        {/* PHASE 4: GAME DETAIL */}
        {page === 'detail' &&
          (selectedGame ? (
            <GameDetail
              key={selectedGame.id}
              game={selectedGame}
              requiredGame={visibleGames.find((game) => game.id === selectedGame.requiresGameId)}
              onBack={returnToLibrary}
              relatedGames={relatedGames}
              onRelatedOpen={openGame}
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

        {page === 'quiz' && (
          <SmartFinder
            games={visibleGames}
            onOpen={openGame}
            bannerUrl={siteBanners.finderBanner}
            textBoxes={finderBoxes}
            quickArt={siteBanners.finderQuickArt}
            quizArt={siteBanners.finderQuizArt}
            randomArt={siteBanners.finderRandomArt}
          />
        )}
      </main>

      {/* Locked 3-line menu button inside exact frame layer: zero calc bugs, identical on all 3 pages */}
      {page !== 'detail' && (
        <>
          {menuOpen && (
            <button
              type="button"
              className="fantasy-menu-dismiss warox-global-menu-dismiss"
              aria-label="ปิดเมนู"
              onClick={() => setMenuOpen(false)}
            />
          )}
          <div className="warox-fixed-frame-layer">
            <button
              type="button"
              aria-label="เมนู"
              aria-expanded={menuOpen}
              aria-controls="warox-customer-menu"
              onClick={() => setMenuOpen(v => !v)}
              className="warox-global-menu-btn"
              style={{ top: `${menuPos.top}px`, right: `${menuPos.right}px` }}
            >
              {menuOpen ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
            </button>
            {menuOpen && (
              <nav
                id="warox-customer-menu"
                aria-label="เมนูนำทางด่วน"
                className="warox-minimal-menu-pill"
                style={{ top: `${menuPos.top}px`, right: `${menuPos.right + 54}px` }}
              >
                <button
                  type="button"
                  onClick={() => go('home')}
                  aria-current={page === 'home' ? 'page' : undefined}
                >
                  <Home size={16} aria-hidden="true" />
                  <span>Home</span>
                </button>
                <span className="warox-minimal-menu-divider" aria-hidden="true" />
                <a href={`${BASE_PATH}/staff/`}>
                  <Users size={16} aria-hidden="true" />
                  <span>Staff</span>
                </a>
              </nav>
            )}
          </div>
        </>
      )}

      {/* Fixed 3-item Bottom Navigation */}
      {page !== 'detail' && <nav
        id="nav"
        aria-label="เมนูหลัก"
        className="fantasy-nav warox-dock"
      >
        <div className="warox-dock-grid">
          {(
            [
              ['home', 'หน้าแรก', Home],
              ['library', 'คลังเกม', LibraryBig],
              ['quiz', 'แนะนำเกม', Compass],
            ] as const
          ).map(([p, label, Icon]) => {
            const active = page === p;
            return (
              <button
                key={p}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => go(p)}
                className={`warox-dock-button ${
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
      </nav>}
    </div>
  );
}
