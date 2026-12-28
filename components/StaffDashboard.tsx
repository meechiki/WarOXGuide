'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Edit3,
  FileSpreadsheet,
  FileUp,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  Search,
  Trash2,
  ShieldAlert,
  X,
} from 'lucide-react';
import type { Game } from './GameCard';
import {
  clearStaffGames,
  csvEscape,
  getCompleteness,
  loadStaffGames,
  parseCsvRows,
  saveStaffGames,
} from '../lib/waroxStore';

import {auth,staffUid,isProduction,useCatalog,writeChanges,createGame,getImageSource,isImageReference,firebaseConnectionMessage} from '../lib/firebaseCatalog';
import {sortCatalog,duplicateCandidates,type GameSortMode} from '../lib/gameCatalog';
import StaffMediaField from './StaffMediaField';
import FirestoreImage from './FirestoreImage';
import StaffBannerManager from './StaffBannerManager';
import SectionNav from './SectionNav';
import StorageUsageCard from './StorageUsageCard';
import {onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'firebase/auth';
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export default function StaffDashboard({ baselineGames }: { baselineGames: Game[] }) {
  const [games, setGames] = useState<Game[]>(baselineGames);
  const [query, setQuery] = useState('');
  const [sortMode, setSortMode] = useState<GameSortMode>('name');
  const [filterMode, setFilterMode] = useState<'all' | 'incomplete' | 'no-cover' | 'hidden' | 'not-in-store' | 'deleted'>('all');
  const [editing, setEditing] = useState<Game | null>(null);
  const [editTab, setEditTab] = useState<'basic' | 'media' | 'tags'>('basic');
  const [showBannerManager, setShowBannerManager] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [setupImageInput, setSetupImageInput] = useState('');
  const [isNew, setIsNew] = useState(false);
  const [notice, setNotice] = useState('');
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const [production, setProduction] = useState<boolean | null>(null);
  const [authorized,setAuthorized]=useState(false);
  const catalog=useCatalog(baselineGames,true,authorized);
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [busy,setBusy]=useState(false);
  const [mediaPending,setMediaPending]=useState(0);
  useEffect(() => {
    const productionHost = isProduction();
    setProduction(productionHost);
    if (!productionHost) return;
    return onAuthStateChanged(auth, (user) => setAuthorized(user?.uid === staffUid));
  }, []);
  useEffect(() => {
    if (production === null) return;
    setGames(production ? catalog.games : loadStaffGames(baselineGames));
  }, [production, catalog.games, baselineGames]);

  function persist(next: Game[], msg?: string) {
    if(production){
      if(busy||catalog.status!=='ready'){setNotice('ฐานข้อมูลยังไม่พร้อม');return}
      setBusy(true);
      writeChanges(games,next).then(()=>setNotice(msg||'บันทึกแล้ว')).catch((error: Error)=>setNotice(error.message || 'บันทึกไม่สำเร็จ')).finally(()=>setBusy(false));
      return;
    }
    try { saveStaffGames(next); } catch {setNotice('พื้นที่พรีวิวเต็ม กรุณาสำรองข้อมูลหรือลดจำนวนรูปก่อนบันทึก');return false;}
    setGames(next);
    if (msg) {
      setNotice(`${msg} (พรีวิวในเครื่องนี้เท่านั้น ไม่ขึ้นเว็บลูกค้า)`);
      setTimeout(() => setNotice(''), 3500);
    }
    return true;
  }

  const stats = useMemo(() => {
    const hiddenCount = games.filter((g) => g.hidden && !g.deletedAt).length;
    const coverCount = games.filter((g) => !g.deletedAt && !g.hidden && g.inStore !== false && Boolean(g.cover?.trim())).length;
    const rulesCount = games.filter((g) => !g.deletedAt && !g.hidden && g.inStore !== false && Boolean(g.rules?.trim() && (g.setup?.trim() || g.setupImages?.some(Boolean)))).length;
    const videoCount = games.filter((g) => !g.deletedAt && !g.hidden && g.inStore !== false && Boolean(g.videoUrl?.trim())).length;
    return { total: games.filter(g=>!g.deletedAt).length, inStoreCount: games.filter(g=>!g.deletedAt && !g.hidden && g.inStore !== false).length, hiddenCount, coverCount, rulesCount, videoCount };
  }, [games]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sortCatalog(games.filter((g) => {
      if (filterMode === 'deleted') return Boolean(g.deletedAt);
      if (g.deletedAt) return false;
      const matchQuery =
        !q ||
        g.id.toLowerCase().includes(q) ||
        g.name.toLowerCase().includes(q) ||
        (g.thaiName && g.thaiName.toLowerCase().includes(q));
      if (!matchQuery) return false;
      if (filterMode === 'hidden') return Boolean(g.hidden);
      if (filterMode === 'not-in-store') return g.inStore === false;
      if (filterMode === 'no-cover') return !g.cover?.trim();
      if (filterMode === 'incomplete') return getCompleteness(g).missing.length > 0;
      return true;
    }), sortMode);
  }, [games, query, filterMode, sortMode]);

  function combinedName(game: Game) {
    const secondary = game.thaiName?.trim();
    return secondary && !game.name.includes(secondary) ? `${game.name} ${secondary}`.trim() : game.name;
  }

  function openNewGame() {
    const maxNum = games.reduce((max, g) => {
      const m = /^BG(\d+)$/i.exec(g.id);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 204);
    const nextId = `BG${String(maxNum + 1).padStart(3, '0')}`;
    setIsNew(true);
    setSetupImageInput('');
    setDisplayName('');
    setEditing({
      id: nextId,
      name: '',
      players: '2 - 4',
      lo: 2,
      hi: 4,
      type: 'ปาร์ตี้',
      level: 'ง่าย',
      inStore: true,
      lastVerified: new Date().toISOString().slice(0, 10),
    });
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || !displayName.trim() || busy || mediaPending > 0) return;
    const nameChanged = displayName.trim() !== combinedName(editing).trim();
    const pendingUrl = setupImageInput.trim();
    if (pendingUrl && !/^https:\/\//i.test(pendingUrl)) {
      setNotice('ลิงก์รูปวิธีเตรียมเกมต้องขึ้นต้นด้วย https://');
      return;
    }
    const withSetup = pendingUrl ? {...editing,setupImages:[...(editing.setupImages||[]).filter(Boolean),pendingUrl]} : editing;
    const game = nameChanged ? {...withSetup,name:displayName.trim(),thaiName:''} : withSetup;
    if (!production && new TextEncoder().encode(JSON.stringify(game)).length > 800_000) {
      setNotice('รูปประกอบในเกมนี้มากเกินขนาดฐานข้อมูล กรุณาลดจำนวนรูปหรือใช้ลิงก์รูป');
      return;
    }
    const duplicates = duplicateCandidates(games,game);
    if (duplicates.length) { setNotice(`อาจซ้ำกับ ${duplicates.map(g => g.name).join(', ')} (รุ่น/ภาคเดียวกัน) กรุณาตรวจสอบก่อนบันทึก`); return; }
    if (production) {
      if (catalog.status !== 'ready') { setNotice('ฐานข้อมูลยังไม่พร้อม'); return; }
      setBusy(true);
      try {
        if (isNew) {
          const id = await createGame(game,games);
          setNotice(`เพิ่มเกม ${id} แล้ว · QR Code สร้างอัตโนมัติ`);
        } else {
          await writeChanges(games,games.map(g => g.id === editing.id ? {...game,guideRevision:1} : g),editing.id);
          setNotice(`บันทึกข้อมูล ${editing.id} แล้ว`);
        }
        setEditing(null); setIsNew(false);
      } catch(error) { setNotice(error instanceof Error ? error.message : 'บันทึกไม่สำเร็จ'); }
      finally { setBusy(false); }
    } else {
      if(persist(isNew ? [...games,{...game,reviewed:false,guideRevision:1}] : games.map(g => g.id === editing.id ? {...game,guideRevision:1} : g), 'บันทึกข้อมูลตัวอย่างแล้ว')){setEditing(null);setIsNew(false);}
    }
  }

  function deleteGame(g: Game) {
    if (!window.confirm(`ลบ ${g.name} (${g.id}) ออกจากรายการ? กู้คืนได้โดยผู้ดูแลระบบ`)) return;
    persist(games.map(x=>x.id===g.id ? {...x,deletedAt:new Date().toISOString(),hidden:true} : x),`ลบ ${g.id} แล้ว`);
  }
  function restoreGame(g: Game) {
    if (!window.confirm(`กู้คืน ${g.name} (${g.id})?`)) return;
    persist(games.map(x=>x.id===g.id ? {...x,deletedAt:'',hidden:false} : x),`กู้คืน ${g.id} แล้ว`);
  }
  function markReviewed(g: Game) {
    persist(games.map(x=>x.id===g.id ? {...x,reviewed:true} : x),`ตรวจสอบ ${g.id} แล้ว`);
  }

  async function exportJson() {
    if(busy)return;
    if(production&&catalog.status!=='ready'){setNotice('ยังสำรองข้อมูลล่าสุดไม่ได้ กรุณารอให้ Firebase ซิงก์สำเร็จก่อน');return;}
    const source=production?catalog.games:games;
    let backup=source;
    if(production && source.some(g=>[g.cover,g.banner,...(g.setupImages||[])].some(isImageReference))){
      if(!window.confirm('สำรอง JSON พร้อมไฟล์รูปทั้งหมด? จะใช้โควตาการอ่าน Firestore เพิ่มขึ้น'))return;
      setBusy(true);
      try{
        backup=[];
        for(const game of source){
          const copy={...game};
          if(copy.cover && isImageReference(copy.cover))copy.cover=await getImageSource(copy.cover);
          if(copy.banner && isImageReference(copy.banner))copy.banner=await getImageSource(copy.banner);
          if(copy.setupImages)copy.setupImages=await Promise.all(copy.setupImages.map(src=>isImageReference(src)?getImageSource(src):src));
          backup.push(copy);
        }
      }catch{setNotice('สำรองรูปไม่สำเร็จ กรุณาลองอีกครั้ง');return;}
      finally{setBusy(false);}
    }
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `warox-games-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportCsv() {
    const headers = [
      'id',
      'name',
      'thaiName',
      'edition',
      'requiresGameId',
      'players',
      'lo',
      'hi',
      'type',
      'level',
      'time',
      'minutes',
      'age',
      'cover',
      'videoUrl',
      'desc',
      'setup',
      'rules',
      'win',
      'hidden',
      'inStore',
      'lastVerified',
    ];
    const lines = [
      headers.join(','),
      ...games.map((g) =>
        headers.map((h) => csvEscape((g as Record<string, unknown>)[h] as string | number | undefined)).join(',')
      ),
    ];
    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `warox-games-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function handleImportJson(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((text) => {
      try {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed) && parsed.length > 0 && parsed[0].id) {
          persist(parsed, `นำเข้า JSON สำเร็จ (${parsed.length} เกม)`);
        } else {
          setNotice('ไฟล์ JSON ไม่ถูกต้อง (ต้องเป็น Array ของเกมที่มี id)');
        }
      } catch {
        setNotice('ไม่สามารถอ่านไฟล์ JSON ได้');
      }
    });
    e.target.value = '';
  }

  function handleImportCsv(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    file.text().then((text) => {
      const rows = parseCsvRows(text.replace(/^\uFEFF/, ''));
      if (rows.length < 2) {
        setNotice('ไฟล์ CSV ไม่มีข้อมูล');
        return;
      }
      const headers = rows[0].map((h) => h.trim());
      const imported: Game[] = rows.slice(1).map((cols) => {
        const obj: Record<string, unknown> = {};
        headers.forEach((h, i) => {
          const val = cols[i] ?? '';
          if (h === 'lo' || h === 'hi' || h === 'minutes') obj[h] = val ? Number(val) : undefined;
          else if (h === 'hidden' || h === 'inStore') obj[h] = val === 'true';
          else if (val !== '') obj[h] = val;
        });
        return obj as Game;
      });
      if (imported.every((g) => g.id && g.name)) {
        persist(imported, `นำเข้า CSV สำเร็จ (${imported.length} เกม)`);
      } else {
        setNotice('CSV ต้องมีคอลัมน์ id และ name ครบทุกแถว');
      }
    });
    e.target.value = '';
  }

  function resetBaseline() {
    if(production){setNotice('ปิดการรีเซ็ตฐานข้อมูลจริงเพื่อป้องกันข้อมูลสูญหาย');return;}
    clearStaffGames();
    setGames(loadStaffGames(baselineGames));
    setNotice('รีเซ็ตเป็นข้อมูลตัวอย่างล่าสุดแล้ว');
  }

  if (production === null) {
    return <main className="max-w-sm mx-auto p-6" role="status">กำลังโหลดหน้าพนักงาน</main>;
  }
  if(production&&!authorized)return <main className="max-w-sm mx-auto p-6 space-y-4"><h1 className="text-xl font-bold">WAROX Staff Login</h1><form className="space-y-3" onSubmit={async e=>{e.preventDefault();try{const result=await signInWithEmailAndPassword(auth,email,password);if(result.user.uid!==staffUid){await signOut(auth);setNotice('ไม่มีสิทธิ์ Staff')}setPassword('')}catch{setNotice('เข้าสู่ระบบไม่สำเร็จ')}}}><input required type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full border rounded-xl p-3"/><input required type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full border rounded-xl p-3"/><button className="bg-[#503520] text-white rounded-xl p-3 w-full">เข้าสู่ระบบ</button></form><p role="status">{notice}</p></main>;
  return (
    <div className="warox-staff min-h-dvh bg-white text-[#503520] p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-4">
        {/* Prototype Warning Banner */}
        <div className="bg-[#FFF4DF] border border-[#E6B35A] rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-[#503520]">
          <ShieldAlert className="w-4 h-4 text-[#C49A50] shrink-0 mt-0.5" />
          <div>
            <strong>{production?'Firebase Production':'Preview — Local Storage'}</strong>{' '}{production?(catalog.status==='ready'?'เชื่อมฐานข้อมูลแล้ว':catalog.status==='error'?firebaseConnectionMessage(catalog.connectionError):'กำลังซิงก์ฐานข้อมูล…'):'ข้อมูลทดสอบไม่กระทบเว็บไซต์จริง'} {production&&catalog.status==='error'&&<a href="https://console.firebase.google.com/project/warox-guide/firestore/usage" target="_blank" rel="noopener noreferrer" className="underline ml-2 font-bold">ตรวจ Firebase Usage</a>} {production&&<button type="button" onClick={catalog.refresh} disabled={catalog.status==='loading'||busy} className="underline ml-2 font-bold disabled:opacity-50">ซิงก์ใหม่</button>} {production&&<button onClick={()=>signOut(auth)} className="underline ml-2">ออกจากระบบ</button>}
          </div>
        </div>

        {/* Header */}
        <div className="bg-white rounded-2xl border border-[#EFE6D8] p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div>
            <h1 className="text-xl font-extrabold text-[#503520]">
              WAROX Staff Dashboard
            </h1>
            <p className="text-xs text-[#79532E]">
              จัดการข้อมูลบอร์ดเกม ตรวจสอบความสมบูรณ์ รูปภาพ วิธีเล่น คลิปสอนเล่น และ QR Code
            </p>
          </div>

          <div className="grid grid-cols-4 gap-1.5 w-full lg:w-[410px] min-w-0">
            <button
              type="button"
              onClick={() => setShowBannerManager(true)}
              className="inline-flex min-h-11 min-w-0 items-center justify-center whitespace-nowrap px-1 sm:px-2 rounded-xl bg-[#FFE4A3] border border-[#DFC07D] text-[#503520] text-[11px] sm:text-xs font-bold cursor-pointer"
            >
              เปลี่ยนปก
            </button>
            <SectionNav current="staff" variant="compact" />
          </div>
        </div>

        {showBannerManager && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="relative max-h-[90dvh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-[#FAF6EE] p-3 shadow-2xl">
              <button
                type="button"
                aria-label="ปิดหน้าต่างเปลี่ยนปก"
                onClick={() => setShowBannerManager(false)}
                className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#DFCCA9] bg-white text-[#503520] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
              <StaffBannerManager gameCount={stats.inStoreCount} />
            </div>
          </div>
        )}

        {notice && (
          <div className="bg-white border border-[#C49A50] rounded-xl px-4 py-2.5 text-xs font-semibold text-[#503520] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#C49A50]" />
            {notice}
          </div>
        )}
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {[
            ['เกมในร้าน', `${stats.inStoreCount}`],
            ['ซ่อนอยู่', `${stats.hiddenCount}`],
            ['มีรูปหน้ากล่อง', `${stats.coverCount}/${stats.inStoreCount}`],
            ['วิธีเล่นครบ', `${stats.rulesCount}/${stats.inStoreCount}`],
            ['มีคลิปสอนเล่น', `${stats.videoCount}/${stats.inStoreCount}`],
          ].map(([label, val]) => (
            <div key={label} className="bg-white rounded-xl border border-[#EFE6D8] p-3">
              <div className="text-[11px] text-[#79532E]">{label}</div>
              <div className="text-lg font-extrabold text-[#503520]">{val}</div>
            </div>
          ))}
          <StorageUsageCard production={production} gameBytes={catalog.cloudPayloadBytes} catalogStatus={catalog.status} />
        </div>

        {/* Toolbar: Search, Filter, Import/Export */}
        <div className="bg-white rounded-2xl border border-[#EFE6D8] p-3.5 space-y-3 shadow-xs">
          <div className="flex flex-wrap gap-2 items-center">
            <div className="relative flex-1 min-w-[200px]">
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

            <select
              aria-label="กรองสถานะข้อมูล"
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value as typeof filterMode)}
              className="h-10 px-3 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-xs font-semibold"
            >
              <option value="all">ทั้งหมด ({stats.total})</option>
              <option value="incomplete">ข้อมูลยังไม่ครบ</option>
              <option value="no-cover">ยังไม่มีรูปหน้ากล่อง</option>
              <option value="hidden">เกมที่ซ่อนอยู่</option>
              <option value="not-in-store">ยังไม่เข้าร้าน</option>
              <option value="deleted">เกมที่ลบ (กู้คืน)</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[#F3EBDC]">
            <button
              type="button"
              onClick={exportJson}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF6EE] border border-[#E5D8C8] text-xs font-semibold cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export JSON
            </button>
            <button
              type="button"
              disabled={production} onClick={() => jsonInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF6EE] border border-[#E5D8C8] text-xs font-semibold cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5" />
              Import JSON
            </button>
            <input ref={jsonInputRef} type="file" accept=".json" onChange={handleImportJson} hidden />

            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF6EE] border border-[#E5D8C8] text-xs font-semibold cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Export CSV
            </button>
            <button
              type="button"
              disabled={production} onClick={() => csvInputRef.current?.click()}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FAF6EE] border border-[#E5D8C8] text-xs font-semibold cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5" />
              Import CSV
            </button>
            <input ref={csvInputRef} type="file" accept=".csv" onChange={handleImportCsv} hidden />

            <button
              type="button"
              onClick={openNewGame}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#503520] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              เพิ่มเกมใหม่
            </button>

            <button
              type="button"
              disabled={production} onClick={resetBaseline}
              className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#8C4A27] hover:bg-[#FAF6EE] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              รีเซ็ตเป็นข้อมูลต้นฉบับ
            </button>
          </div>
        </div>

        {/* Scroll horizontally on narrow screens to keep each status and action on one line. */}
        <div id="staff-games" className="staff-games bg-white rounded-2xl border border-[#EFE6D8] overflow-x-auto shadow-xs">
          <table className="w-full min-w-[760px] text-left text-sm table-fixed">
            <colgroup><col className="w-[34%]"/><col className="w-[36%]"/><col className="w-[10%]"/><col className="w-[10%]"/><col className="w-[10%]"/></colgroup>
            <thead><tr className="border-b border-[#F3EBDC]"><th className="p-3">ชื่อเกม</th><th className="p-3">สถานะ</th><th className="p-3">แก้ไข</th><th className="p-3">QR Code</th><th className="p-3">ลบเกม</th></tr></thead>
            <tbody>{filtered.map(g => { const missing=getCompleteness(g).missing; return <tr key={g.id} className="border-b border-[#F3EBDC] last:border-0">
              <td className="p-3 truncate font-semibold" title={g.name}><span className="font-mono text-xs mr-2">{g.id}</span>{g.name}</td>
              <td className="p-3 whitespace-nowrap overflow-hidden text-ellipsis" title={missing.join(', ')}>
                {g.reviewed===false && <button type="button" onClick={()=>markReviewed(g)} className="text-red-700 font-bold mr-2" title="คลิกเพื่อตรวจสอบแล้ว">เพิ่มใหม่ · ตรวจสอบแล้ว</button>}
                <span className={missing.length?'text-red-700':'text-green-700'}>{missing.length?`ขาด: ${missing.join(', ')}`:'ข้อมูลครบ'}</span>
                {g.inStore === false && !g.deletedAt && <span className="text-red-700 ml-2">ยังไม่เข้าร้าน</span>}{g.hidden && !g.deletedAt && <span className="text-red-700 ml-2">ซ่อน</span>}{g.deletedAt && <span className="text-red-700 ml-2">ลบแล้ว</span>}
              </td>
              <td className="p-3"><button type="button" disabled={Boolean(g.deletedAt)} onClick={()=>{setIsNew(false);setEditTab('basic');setSetupImageInput('');setEditing({...g});setDisplayName(combinedName(g));}} className="inline-flex gap-1 items-center px-2 py-1 rounded-lg border"><Edit3 size={14}/>แก้ไข</button></td>
              <td className="p-3"><a href={`${BASE_PATH}/qr/?id=${g.id}`} className="inline-flex gap-1 items-center px-2 py-1 rounded-lg border"><QrCode size={14}/>QR</a></td>
              <td className="p-3">{g.deletedAt?<button type="button" onClick={()=>restoreGame(g)} className="px-2 py-1 border rounded-lg text-green-700">กู้คืน</button>:<button type="button" onClick={()=>deleteGame(g)} className="inline-flex gap-1 items-center px-2 py-1 rounded-lg border text-red-700"><Trash2 size={14}/>ลบ</button>}</td>
            </tr>;})}</tbody>
          </table>
        </div>
      </div>

      {/* Edit / Add Modal — cleanly split into 3 tabs */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={saveEdit}
            className="bg-white rounded-2xl border border-[#EFE6D8] w-full max-w-2xl max-h-[90dvh] flex flex-col overflow-hidden shadow-xl"
          >
            {/* Modal Header + completeness checklist */}
            <div className="p-4 pb-3 border-b border-[#F3EBDC] space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-[#503520]">
                  {isNew ? `เพิ่มเกมใหม่ (${editing.id})` : `แก้ไขเกม ${editing.id}`}
                </h2>
                <button
                  type="button"
                  disabled={busy || mediaPending > 0} onClick={() => setEditing(null)}
                  className="p-1.5 rounded-lg hover:bg-[#FAF6EE] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                {([
                  ['รูปปก', Boolean(editing.cover?.trim())],
                  ['รายละเอียด', Boolean(editing.desc?.trim())],
                  ['วิธีเล่น', Boolean(editing.rules?.trim() || editing.win?.trim())],
                  ['วิธีเตรียม', Boolean(editing.setupImages?.some(Boolean))],
                  ['คลิป', Boolean(editing.videoUrl?.trim())],
                ] as const).map(([label, ok]) => (
                  <span
                    key={label}
                    className={`rounded-full px-2.5 py-0.5 border ${
                      ok
                        ? 'bg-[#E1F2D5] border-[#B8D9A2] text-[#2F6B24]'
                        : 'bg-[#FDF0EC] border-[#ECC0B3] text-[#A03324]'
                    }`}
                  >
                    {ok ? '✓' : '✕'} {label}
                  </span>
                ))}
              </div>
              {/* 3 Tabs */}
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#F5EDE0] p-1">
                {([
                  ['basic', 'ข้อมูลหลัก'],
                  ['media', 'รูป & คู่มือ'],
                  ['tags', 'แท็กแนะนำเกม'],
                ] as const).map(([tab, label]) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setEditTab(tab)}
                    className={`rounded-lg py-1.5 text-xs font-extrabold transition cursor-pointer ${
                      editTab === tab
                        ? 'bg-[#75492A] text-[#FFF6DC] shadow-xs'
                        : 'text-[#6B4223] hover:bg-[#EFE2CE]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Body */}
            <div className="flex-1 overflow-y-auto p-4 text-xs">
              {editTab === 'basic' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="space-y-1 sm:col-span-2">
                    <span className="font-bold">ชื่อเกม *</span>
                    <input required value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="เช่น 7 Wonders 7 สิ่งมหัศจรรย์" className="w-full h-10 px-3 rounded-lg border border-[#E5D8C8]" />
                    <span className="block text-[11px] text-[#79532E]">พิมพ์ภาษาไทย อังกฤษ หรือทั้งสองภาษาในช่องเดียว</span>
                  </label>

                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="font-bold">ผู้เล่นต่ำสุด (คน)</span>
                      <input
                        type="number"
                        min={1}
                        value={editing.lo}
                        onChange={(e) => {
                          const lo = Math.max(1, Number(e.target.value) || 1);
                          const hi = Math.max(lo, editing.hi);
                          setEditing({ ...editing, lo, hi, players: lo === hi ? `${lo}` : `${lo} - ${hi}` });
                        }}
                        className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8]"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold">ผู้เล่นสูงสุด (คน)</span>
                      <input
                        type="number"
                        min={1}
                        value={editing.hi}
                        onChange={(e) => {
                          const hi = Math.max(1, Number(e.target.value) || 1);
                          const lo = Math.min(editing.lo, hi);
                          setEditing({ ...editing, lo, hi, players: lo === hi ? `${lo}` : `${lo} - ${hi}` });
                        }}
                        className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8]"
                      />
                    </label>
                  </div>
                  <label className="space-y-1">
                    <span className="font-bold">ข้อความจำนวนผู้เล่น (อัตโนมัติ)</span>
                    <input
                      value={editing.players}
                      onChange={(e) => setEditing({ ...editing, players: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8] bg-[#FFFAF1]"
                    />
                  </label>

                  <label className="space-y-1">
                    <span className="font-bold">ประเภทเกม</span>
                    <select
                      value={editing.type || ''}
                      onChange={(e) => setEditing({ ...editing, type: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8]"
                    >
                      <option value="">ยังไม่ระบุ</option>
                      <option value="ปาร์ตี้">ปาร์ตี้</option>
                      <option value="กลยุทธ์">กลยุทธ์</option>
                      <option value="ร่วมมือ">ร่วมมือ</option>
                      <option value="จับโกหก">จับโกหก</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold">ระดับความยาก</span>
                    <select
                      value={editing.level || ''}
                      onChange={(e) => setEditing({ ...editing, level: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8]"
                    >
                      <option value="">ยังไม่ระบุ</option>
                      <option value="ง่าย">ง่าย</option>
                      <option value="กลาง">กลาง</option>
                      <option value="ยาก">ยาก</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold">เวลาเล่น (เช่น 30 - 45)</span>
                    <input
                      value={editing.time || ''}
                      onChange={(e) => setEditing({ ...editing, time: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-bold">อายุที่แนะนำ (เช่น 10+)</span>
                    <input
                      value={editing.age || ''}
                      onChange={(e) => setEditing({ ...editing, age: e.target.value })}
                      className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8]"
                    />
                  </label>
                  <div className="sm:col-span-2 flex flex-wrap gap-4 pt-1">
                    <label className="flex items-center gap-2 font-bold cursor-pointer"><input type="checkbox" checked={editing.inStore !== false} onChange={e=>setEditing({...editing,inStore:e.target.checked})}/>เกมอยู่ในร้านแล้ว</label>
                    <label className="flex items-center gap-2 font-bold cursor-pointer"><input type="checkbox" checked={Boolean(editing.hidden)} onChange={e=>setEditing({...editing,hidden:e.target.checked})}/>ซ่อนเกมจากหน้าลูกค้า</label>
                  </div>
                </div>
              )}

              {editTab === 'media' && (
                <div className="space-y-4">
                  <div className="font-extrabold text-[#503520]">รูปภาพเกม</div>
                  <StaffMediaField id={editing.id} kind="cover" value={editing.cover||''} onChange={cover=>setEditing(prev=>prev?{...prev,cover}:prev)} onError={setNotice} onPending={delta=>setMediaPending(n=>n+delta)} disabled={isNew}/>

                  <div className="rounded-xl border border-[#E8D8BC] bg-[#FFFAF1] p-3 space-y-2">
                    <StaffMediaField id={editing.id} kind="banner" value={editing.banner||''} onChange={banner=>setEditing(prev=>prev?{...prev,banner}:prev)} onError={setNotice} onPending={delta=>setMediaPending(n=>n+delta)} disabled={isNew}/>
                    <label className="flex items-center gap-2 font-semibold text-[#5A371D] cursor-pointer">
                      <input type="checkbox" checked={Boolean(editing.hideBannerTitle)} onChange={e=>setEditing({...editing,hideBannerTitle:e.target.checked})}/>
                      ซ่อนชื่อเกมบน Banner (ติ๊กเมื่อรูป Banner มีโลโก้ชื่อเกมในตัวแล้ว)
                    </label>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-bold">รูปวิธีเตรียมเกม (แนะนำ 1200 × 900 px) (URL หรือไฟล์)</h4>
                    {(editing.setupImages||[]).filter(Boolean).length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {(editing.setupImages||[]).filter(Boolean).map((url,i)=>(
                          <div key={i} className="rounded-lg border border-[#E5D8C8] p-2 space-y-2 bg-[#FFFAF1]">
                            <FirestoreImage src={url} alt={`รูปวิธีเตรียมเกม ${i+1}`} className="w-full h-32 object-contain rounded"/>
                            <button type="button" onClick={()=>setEditing(prev=>prev?{...prev,setupImages:(prev.setupImages||[]).filter(Boolean).filter((_,index)=>index!==i)}:prev)} className="text-xs text-red-700 underline cursor-pointer">ลบรูปนี้</button>
                          </div>
                        ))}
                      </div>
                    )}
                    <StaffMediaField id={editing.id} kind="setup" value={setupImageInput} showLabel={false} onChange={value=>{
                      if (value.startsWith('data:image/')) {
                        setEditing(prev=>prev?{...prev,setupImages:[...(prev.setupImages||[]).filter(Boolean),value]}:prev);
                        setSetupImageInput('');
                      } else setSetupImageInput(value);
                    }} onError={setNotice} onPending={delta=>setMediaPending(n=>n+delta)} disabled={isNew}/>
                    {setupImageInput.trim() && <button type="button" onClick={()=>{
                      const url=setupImageInput.trim();
                      if (!/^https:\/\//i.test(url)) {setNotice('ลิงก์รูปต้องขึ้นต้นด้วย https://');return;}
                      setEditing(prev=>prev?{...prev,setupImages:[...(prev.setupImages||[]).filter(Boolean),url]}:prev);
                      setSetupImageInput('');
                    }} className="rounded-lg border border-[#E5D8C8] px-3 py-1.5 text-xs font-semibold cursor-pointer">เพิ่มรูปจากลิงก์</button>}
                    <p className="text-[11px] text-[#79532E]">ควรใช้รูปแนวนอนที่เห็นการจัดเตรียมครบถ้วน หรือรูปแนวตั้งตามเนื้อหา · เลือกไฟล์แล้วรูปจะอยู่ในรายการด้านบน กดบันทึกข้อมูลเพื่อให้ลูกค้าเห็น</p>
                  </div>

                  <div className="border-t border-[#E8D8BC] pt-3 font-extrabold text-[#503520]">ข้อมูลคู่มือและคลิปสอนเล่น</div>

                  <label className="block space-y-1">
                    <span className="font-bold">รายละเอียดเกม</span>
                    <textarea rows={3} value={editing.desc || ''} onChange={(e) => setEditing({ ...editing, desc: e.target.value })} placeholder="คำอธิบายสั้น ๆ เกี่ยวกับธีมและความสนุกของเกม" className="w-full p-2.5 rounded-lg border border-[#E5D8C8]"/>
                  </label>

                  <label className="block space-y-1">
                    <span className="font-bold">วิธีเล่นและเงื่อนไขการชนะ</span>
                    <textarea rows={4} value={editing.rules || ''} onChange={(e) => setEditing({ ...editing, rules: e.target.value })} placeholder="สรุปวิธีเล่นและเงื่อนไขการชนะ" className="w-full p-2.5 rounded-lg border border-[#E5D8C8]"/>
                  </label>

                  <StaffMediaField id={editing.id} kind="video" value={editing.videoUrl||''} onChange={videoUrl=>setEditing(prev=>prev?{...prev,videoUrl}:prev)} onError={setNotice} onPending={delta=>setMediaPending(n=>n+delta)} disabled={isNew}/>
                </div>
              )}

              {editTab === 'tags' && (
                <div className="space-y-4">
                  {([
                    {key:'tags',label:'ประเภทเพิ่มเติม',options:['ปาร์ตี้','กลยุทธ์','ร่วมมือ','จับโกหก','ครอบครัว','บลัฟ','สืบสวน','การ์ด','ความจำ','ความเร็ว','ทักษะทางกายภาพ','ภาษา','ใบ้คำ','เจรจา','บริหารทรัพยากร','ผจญภัย','ไขปริศนา','เสี่ยงดวง','สงคราม','สวมบทบาท','นามธรรม']},
                    {key:'moods',label:'บรรยากาศ',options:['ชิล','เฮฮา','จริงจัง','ลุ้นระทึก','ปั่นเพื่อน']},
                    {key:'groups',label:'เหมาะกับกลุ่ม',options:['แฟน','เพื่อน','ครอบครัว','เพื่อนร่วมงาน','คนเพิ่งรู้จัก']},
                    {key:'mechanics',label:'กลไกเกม',options:['สะสมชุด','สร้างชุดการ์ด','สร้างกลไก','จัดวางแผ่นเกม','ประมูล','เจรจา','ทอยเต๋า','จัดการมือ','วางคนงาน','ควบคุมพื้นที่','ทรงตัว']},
                  ] as const).map(({key,label,options})=>(
                    <fieldset key={key} className="space-y-1.5">
                      <legend className="font-extrabold text-[#503520]">{label}</legend>
                      <div className="flex flex-wrap gap-1.5">
                        {[...new Set([...options,...(editing[key]||[])])].map(v=>{
                          const active=(editing[key]||[]).includes(v);
                          return (
                            <button
                              key={v}
                              type="button"
                              aria-pressed={active}
                              onClick={()=>setEditing({...editing,[key]:active?(editing[key]||[]).filter(x=>x!==v):[...(editing[key]||[]),v]})}
                              className={`rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer ${
                                active
                                  ? 'bg-[#FFE4A3] border-[#C99235] text-[#43240F]'
                                  : 'bg-[#FFFAF1] border-[#E5D8C8] text-[#6B4223] hover:bg-[#F5E9D3]'
                              }`}
                            >
                              {active ? '✓ ' : ''}{v}
                            </button>
                          );
                        })}
                      </div>
                    </fieldset>
                  ))}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <label className="space-y-1 font-bold">รูปแบบการเล่น
                      <select className="w-full h-9 px-3 border border-[#E5D8C8] rounded-lg" value={editing.playMode||''} onChange={e=>setEditing({...editing,playMode:e.target.value})}>{['','แข่งขัน','ร่วมมือ','กึ่งร่วมมือ'].map(v=><option key={v} value={v}>{v||'ยังไม่ระบุ'}</option>)}</select>
                    </label>
                    <label className="space-y-1 font-bold">ภาษาเกม
                      <select className="w-full h-9 px-3 border border-[#E5D8C8] rounded-lg" value={editing.language||''} onChange={e=>setEditing({...editing,language:e.target.value})}>{['','ภาษาไทย','อังกฤษ','ไม่พึ่งภาษา'].map(v=><option key={v} value={v}>{v||'ยังไม่ระบุ'}</option>)}</select>
                    </label>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white flex justify-end gap-2 px-4 py-3 border-t border-[#F3EBDC]">
              <button
                type="button"
                disabled={busy || mediaPending > 0} onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-xs font-bold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                disabled={busy || mediaPending > 0} className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#503520] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                บันทึกข้อมูล
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}


