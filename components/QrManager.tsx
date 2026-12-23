'use client';

import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  CheckSquare,
  Download,
  Printer,
  QrCode,
  Search,
  Square,
} from 'lucide-react';
import type { Game } from './GameCard';
import { useCatalog } from '../lib/firebaseCatalog';
import { isListedGame, sortCatalog, type GameSortMode } from '../lib/gameCatalog';
import { DEFAULT_PRODUCTION_URL, loadStaffGames } from '../lib/waroxStore';
import SectionNav from './SectionNav';

function QrCard({
  game,
  url,
  selected,
  onToggleSelect,
  onPrintSingle,
}: {
  game: Game;
  url: string;
  selected: boolean;
  onToggleSelect: () => void;
  onPrintSingle: () => void;
}) {
  const [svgMarkup, setSvgMarkup] = useState('');

  useEffect(() => {
    let cancelled = false;
    QRCode.toString(url, {
      type: 'svg',
      width: 240,
      margin: 4,
      color: { dark: '#000000', light: '#FFFFFF' },
    })
      .then((svg) => {
        if (!cancelled) setSvgMarkup(svg);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [url]);

  async function downloadPng() {
    const dataUrl = await QRCode.toDataURL(url, {
      width: 600,
      margin: 4,
      color: { dark: '#000000', light: '#FFFFFF' },
    });
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `${game.id}-${game.name.replace(/[^a-zA-Z0-9_-]+/g, '_')}.png`;
    link.click();
  }

  function downloadSvg() {
    if (!svgMarkup) return;
    const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = `${game.id}-${game.name.replace(/[^a-zA-Z0-9_-]+/g, '_')}.svg`;
    link.click();
    URL.revokeObjectURL(objectUrl);
  }

  return (
    <div
      className={`bg-white rounded-2xl border p-3.5 flex flex-col items-center text-center shadow-xs break-inside-avoid ${
        selected ? 'border-[#503520] ring-2 ring-[#FFE4A3]' : 'border-[#EFE6D8]'
      }`}
    >
      <div className="w-full flex items-center justify-between mb-2 no-print">
        {game.id !== "WAROX" && <button
          type="button"
          onClick={onToggleSelect}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#503520] cursor-pointer"
        >
          {selected ? (
            <CheckSquare className="w-4 h-4 text-[#503520]" />
          ) : (
            <Square className="w-4 h-4 text-[#8C6D4F]" />
          )}
          เลือกพิมพ์
        </button>}
        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-[#FAF6EE] text-[#79532E]">
          {game.id}
        </span>
      </div>

      <div
        className="w-40 h-40 bg-white rounded-xl border border-[#F3EBDC] flex items-center justify-center p-1 mb-2"
        dangerouslySetInnerHTML={{ __html: svgMarkup }}
      />

      <strong className="text-[14px] font-bold text-[#503520] leading-snug line-clamp-2">
        {game.name}
      </strong>
      {game.thaiName && (
        <span className="text-[11px] text-[#79532E] line-clamp-1">{game.thaiName}</span>
      )}
      <span className="text-[10px] font-mono text-[#8C6D4F] mt-1 break-all no-print">
        {url}
      </span>

      <div className="w-full grid grid-cols-3 gap-1.5 mt-3 no-print">
        <button
          type="button"
          onClick={downloadPng}
          className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-[#FAF6EE] border border-[#E5D8C8] text-[11px] font-semibold text-[#503520] hover:bg-[#FFE4A3]/50 cursor-pointer"
        >
          <Download className="w-3 h-3" />
          PNG
        </button>
        <button
          type="button"
          onClick={downloadSvg}
          className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-[#FAF6EE] border border-[#E5D8C8] text-[11px] font-semibold text-[#503520] hover:bg-[#FFE4A3]/50 cursor-pointer"
        >
          <Download className="w-3 h-3" />
          SVG
        </button>
        <button
          type="button"
          onClick={onPrintSingle}
          className="inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg bg-[#503520] text-white text-[11px] font-semibold hover:brightness-110 cursor-pointer"
        >
          <Printer className="w-3 h-3" />
          พิมพ์
        </button>
      </div>
    </div>
  );
}

export default function QrManager({ baselineGames }: { baselineGames: Game[] }) {
  const catalog = useCatalog(baselineGames);
  const [previewGames, setPreviewGames] = useState(baselineGames);
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<GameSortMode>('name');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [printOnlyIds, setPrintOnlyIds] = useState<string[] | null>(null);
  const [websiteQuantity, setWebsiteQuantity] = useState(1);

  useEffect(() => {
    setPreviewGames(loadStaffGames(baselineGames));
    const u = new URL(location.href);
    const idParam = u.searchParams.get('id');
    if (idParam) {
      setQuery(idParam.toUpperCase());
    }
  }, [baselineGames]);

  const catalogReady = catalog.status === 'preview' || catalog.status === 'ready';
  const games = useMemo(() => {
    if (!catalogReady) return [];
    const activeCatalog = catalog.status === 'preview' ? previewGames : catalog.games;
    return sortCatalog(activeCatalog.filter(isListedGame), sortMode);
  }, [catalogReady, catalog.status, catalog.games, previewGames, sortMode]);
  const normalizedBaseUrl = DEFAULT_PRODUCTION_URL;
  const printingWebsite = printOnlyIds?.includes('WAROX') ?? false;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games.filter(
      (g) =>
        !q ||
        g.id.toLowerCase().includes(q) ||
        g.name.toLowerCase().includes(q) ||
        (g.thaiName && g.thaiName.toLowerCase().includes(q))
    );
  }, [games, query]);

  const displayedForPrint = useMemo(() => {
    if (printOnlyIds && printOnlyIds.length > 0) {
      return games.filter((g) => printOnlyIds.includes(g.id));
    }
    if (selectedIds.length > 0) {
      return filtered.filter((g) => selectedIds.includes(g.id));
    }
    return filtered;
  }, [filtered, games, printOnlyIds, selectedIds]);

  function toggleSelect(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  function selectAllFiltered() {
    setSelectedIds(filtered.map((g) => g.id));
  }

  function clearSelection() {
    setSelectedIds([]);
  }

  function triggerPrint(ids?: string[]) {
    if (ids) setPrintOnlyIds(ids);
    else setPrintOnlyIds(null);
    setTimeout(() => {
      window.print();
      setPrintOnlyIds(null);
    }, 120);
  }

  return (
    <div className="min-h-dvh bg-[#FAF6EE] text-[#503520] p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-4">
        <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-[#EFE6D8] p-4 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-[#FFE4A3]/70 text-[#503520]">
              <QrCode className="w-6 h-6" />
            </span>
            <div>
              <h1 className="text-xl font-extrabold text-[#503520]">
                WAROX QR Code Generator ({games.length} เกม)
              </h1>
              <p className="text-xs text-[#79532E]">
                สแกนเพื่อเปิดหน้ารายละเอียดเกมโดยตรง • รองรับ PNG / SVG และพิมพ์หลายเกมพร้อมกัน
              </p>
            </div>
          </div>

          <SectionNav current="qr" />
        </div>

        {!catalogReady && (
          <p className="no-print text-sm text-[#79532E]" role="status">
            {catalog.status === 'error'
              ? 'โหลดคลังเกมไม่สำเร็จ กรุณาโหลดหน้านี้ใหม่ก่อนสร้าง QR เกม'
              : 'กำลังโหลดคลังเกมล่าสุดจากร้าน'}
          </p>
        )}

        <section aria-label="QR Code เว็บไซต์ WAROX" className={printingWebsite ? '' : 'print:hidden'}>
          <div className="no-print flex flex-wrap items-center gap-3 mb-2">
            <h2 className="font-bold text-[#503520]">QR หน้าแรกของร้าน</h2>
            <label className="flex items-center gap-2 text-xs font-semibold">
              จำนวนที่พิมพ์
              <input
                type="number"
                min={1}
                max={200}
                value={websiteQuantity}
                onChange={(e) => setWebsiteQuantity(Math.min(200, Math.max(1, Number(e.target.value) || 1)))}
                className="w-20 h-9 px-2 rounded-lg border border-[#E5D8C8] bg-white"
              />
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 print:grid-cols-4 print:gap-2">
            {Array.from({length: printingWebsite ? websiteQuantity : 1}, (_, index) => (
              <QrCard
                key={index}
                game={{id:'WAROX',name:'WAROX Board Game Guide',players:'',lo:0,hi:0}}
                url={DEFAULT_PRODUCTION_URL + '/'}
                selected={false}
                onToggleSelect={()=>{}}
                onPrintSingle={()=>triggerPrint(['WAROX'])}
              />
            ))}
          </div>
        </section>

        {/* Search & Batch Actions */}
        <div className="no-print bg-white rounded-2xl border border-[#EFE6D8] p-3.5 flex flex-wrap items-center gap-2.5 shadow-xs">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-[#8C6D4F] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              placeholder="ค้นหาชื่อเกม หรือรหัส BG..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-sm"
            />
          </div>

          <select aria-label="เรียงเกมตาม" value={sortMode} onChange={(e) => setSortMode(e.target.value as GameSortMode)} className="h-10 px-3 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-xs font-semibold">
            <option value="name">เรียงชื่อเกม</option>
            <option value="code">เรียงรหัสเกม</option>
          </select>

          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={selectAllFiltered}
            className="px-3 py-2 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-xs font-bold cursor-pointer"
          >
            เลือกทั้งหมดที่แสดง ({filtered.length})
          </button>

          {selectedIds.length > 0 && (
            <button
              type="button"
              onClick={clearSelection}
              className="px-3 py-2 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-xs font-bold cursor-pointer"
            >
              ล้างที่เลือก ({selectedIds.length})
            </button>
          )}

          <button
            type="button"
            onClick={() => triggerPrint()}
            disabled={!normalizedBaseUrl || displayedForPrint.length === 0}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#503520] text-white text-xs font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Printer className="w-4 h-4" />
            พิมพ์ ({displayedForPrint.length} เกม)
          </button>
        </div>

        {/* QR Grid */}
        <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 print:grid-cols-4 print:gap-2 ${printingWebsite ? 'print:hidden' : ''}`}>
          {normalizedBaseUrl && displayedForPrint.map((game) => (
            <QrCard
              key={game.id}
              game={game}
              url={`${normalizedBaseUrl}/?game=${encodeURIComponent(game.id)}`}
              selected={selectedIds.includes(game.id)}
              onToggleSelect={() => toggleSelect(game.id)}
              onPrintSingle={() => triggerPrint([game.id])}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
