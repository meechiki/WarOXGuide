'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  EyeOff,
  FileSpreadsheet,
  FileUp,
  Plus,
  QrCode,
  RotateCcw,
  Save,
  Search,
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

import {auth,staffUid,isProduction,useCatalog,writeChanges} from '../lib/firebaseCatalog';
import {onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'firebase/auth';
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

export default function StaffDashboard({ baselineGames }: { baselineGames: Game[] }) {
  const [games, setGames] = useState<Game[]>(baselineGames);
  const [query, setQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'incomplete' | 'no-cover' | 'hidden'>('all');
  const [editing, setEditing] = useState<Game | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [notice, setNotice] = useState('');
  const jsonInputRef = useRef<HTMLInputElement>(null);
  const csvInputRef = useRef<HTMLInputElement>(null);

  const catalog=useCatalog(baselineGames);
  const [production, setProduction] = useState<boolean | null>(null);
  const [authorized,setAuthorized]=useState(false);
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [busy,setBusy]=useState(false);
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
      writeChanges(games,next).then(()=>setNotice(msg||'บันทึกแล้ว')).catch(()=>setNotice('บันทึกไม่สำเร็จ ตรวจสอบข้อมูลหรือโหลดใหม่')).finally(()=>setBusy(false));
      return;
    }
    setGames(next);
    saveStaffGames(next);
    if (msg) {
      setNotice(msg);
      setTimeout(() => setNotice(''), 3500);
    }
  }

  const stats = useMemo(() => {
    const hiddenCount = games.filter((g) => g.hidden).length;
    const coverCount = games.filter((g) => Boolean(g.cover?.trim())).length;
    const rulesCount = games.filter((g) => Boolean(g.rules?.trim() && g.setup?.trim() && g.win?.trim())).length;
    const videoCount = games.filter((g) => Boolean(g.videoUrl?.trim())).length;
    return { total: games.length, hiddenCount, coverCount, rulesCount, videoCount };
  }, [games]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return games.filter((g) => {
      const matchQuery =
        !q ||
        g.id.toLowerCase().includes(q) ||
        g.name.toLowerCase().includes(q) ||
        (g.thaiName && g.thaiName.toLowerCase().includes(q));
      if (!matchQuery) return false;
      if (filterMode === 'hidden') return Boolean(g.hidden);
      if (filterMode === 'no-cover') return !g.cover?.trim();
      if (filterMode === 'incomplete') return getCompleteness(g).score < 6;
      return true;
    });
  }, [games, query, filterMode]);

  function openNewGame() {
    const maxNum = games.reduce((max, g) => {
      const m = /^BG(\d+)$/i.exec(g.id);
      return m ? Math.max(max, Number(m[1])) : max;
    }, 204);
    const nextId = `BG${String(maxNum + 1).padStart(3, '0')}`;
    setIsNew(true);
    setEditing({
      id: nextId,
      name: '',
      players: '2 - 4',
      lo: 2,
      hi: 4,
      type: 'ปาร์ตี้',
      level: 'ง่าย',
      lastVerified: new Date().toISOString().slice(0, 10),
    });
  }

  function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || !editing.name.trim()) return;
    if (isNew) {
      persist([...games, editing], `เพิ่มเกม ${editing.id} (${editing.name}) แล้ว`);
    } else {
      persist(
        games.map((g) => (g.id === editing.id ? editing : g)),
        `บันทึกข้อมูล ${editing.id} แล้ว`
      );
    }
    setEditing(null);
    setIsNew(false);
  }

  function toggleHidden(id: string) {
    persist(
      games.map((g) => (g.id === id ? { ...g, hidden: !g.hidden } : g)),
      `อัปเดตสถานะการแสดงผล ${id} แล้ว`
    );
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(games, null, 2)], { type: 'application/json' });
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
          else if (h === 'hidden') obj[h] = val === 'true';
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
    setGames(baselineGames);
    setNotice('รีเซ็ตข้อมูลกลับเป็น data/games.json ต้นฉบับแล้ว');
  }

  if (production === null) {
    return <main className="max-w-sm mx-auto p-6" role="status">กำลังโหลดหน้าพนักงาน</main>;
  }
  if(production&&!authorized)return <main className="max-w-sm mx-auto p-6 space-y-4"><h1 className="text-xl font-bold">WAROX Staff Login</h1><form className="space-y-3" onSubmit={async e=>{e.preventDefault();try{const result=await signInWithEmailAndPassword(auth,email,password);if(result.user.uid!==staffUid){await signOut(auth);setNotice('ไม่มีสิทธิ์ Staff')}setPassword('')}catch{setNotice('เข้าสู่ระบบไม่สำเร็จ')}}}><input required type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} className="w-full border rounded-xl p-3"/><input required type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} className="w-full border rounded-xl p-3"/><button className="bg-[#503520] text-white rounded-xl p-3 w-full">เข้าสู่ระบบ</button></form><p role="status">{notice}</p></main>;
  return (
    <div className="min-h-dvh bg-[#FAF6EE] text-[#503520] p-4 sm:p-6">
      <div className="mx-auto max-w-6xl space-y-4">
        {/* Prototype Warning Banner */}
        <div className="bg-[#FFF4DF] border border-[#E6B35A] rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-[#503520]">
          <ShieldAlert className="w-4 h-4 text-[#C49A50] shrink-0 mt-0.5" />
          <div>
            <strong>{production?'Firebase Production':'Preview — Local Storage'}</strong>{' '}{production?(catalog.status==='ready'?'เชื่อมฐานข้อมูลแล้ว': 'ฐานข้อมูลยังไม่พร้อม'):'ข้อมูลทดสอบไม่กระทบเว็บไซต์จริง'} {production&&<button onClick={()=>signOut(auth)} className="underline ml-2">ออกจากระบบ</button>}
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

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openNewGame}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#503520] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              เพิ่มเกมใหม่
            </button>
            <a
              href={`${BASE_PATH}/qr/`}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFE4A3] text-[#503520] text-xs font-bold"
            >
              <QrCode className="w-4 h-4" />
              ระบบ QR Code
            </a>
          </div>
        </div>

        {notice && (
          <div className="bg-white border border-[#C49A50] rounded-xl px-4 py-2.5 text-xs font-semibold text-[#503520] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#C49A50]" />
            {notice}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {[
            ['เกมทั้งหมด', `${stats.total}`],
            ['ซ่อนอยู่', `${stats.hiddenCount}`],
            ['มีรูปหน้ากล่อง', `${stats.coverCount}/${stats.total}`],
            ['วิธีเล่นครบ', `${stats.rulesCount}/${stats.total}`],
            ['มีคลิปสอนเล่น', `${stats.videoCount}/${stats.total}`],
          ].map(([label, val]) => (
            <div key={label} className="bg-white rounded-xl border border-[#EFE6D8] p-3">
              <div className="text-[11px] text-[#79532E]">{label}</div>
              <div className="text-lg font-extrabold text-[#503520]">{val}</div>
            </div>
          ))}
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

            <select
              aria-label="กรองสถานะข้อมูล"
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value as typeof filterMode)}
              className="h-10 px-3 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-xs font-semibold"
            >
              <option value="all">ทั้งหมด ({games.length})</option>
              <option value="incomplete">ข้อมูลยังไม่ครบ</option>
              <option value="no-cover">ยังไม่มีรูปหน้ากล่อง</option>
              <option value="hidden">เกมที่ซ่อนอยู่</option>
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
              disabled={production} onClick={resetBaseline}
              className="ml-auto inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-[#8C4A27] hover:bg-[#FAF6EE] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              รีเซ็ตเป็นข้อมูลต้นฉบับ
            </button>
          </div>
        </div>

        {/* Game List */}
        <div className="bg-white rounded-2xl border border-[#EFE6D8] overflow-hidden shadow-xs">
          <div className="divide-y divide-[#F3EBDC]">
            {filtered.map((g) => {
              const comp = getCompleteness(g);
              return (
                <div
                  key={g.id}
                  className={`p-3 flex flex-wrap items-center gap-3 ${
                    g.hidden ? 'opacity-60 bg-[#FAF6EE]/60' : ''
                  }`}
                >
                  <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-[#FAF6EE] text-[#79532E] shrink-0">
                    {g.id}
                  </span>

                  <div className="flex-1 min-w-[180px]">
                    <div className="font-bold text-sm text-[#503520]">{g.name}</div>
                    <div className="text-[11px] text-[#79532E] flex flex-wrap gap-2">
                      <span>{g.players} คน</span>
                      <span>• {g.type || 'ยังไม่ระบุประเภท'}</span>
                      <span>• ความครบ {comp.score}/{comp.total}</span>
                      {comp.missing.length > 0 && (
                        <span className="inline-flex items-center gap-0.5 text-[#A66B20]">
                          <AlertCircle className="w-3 h-3" />
                          ขาด: {comp.missing.join(', ')}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsNew(false);
                        setEditing({ ...g });
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF6EE] border border-[#E5D8C8] text-xs font-semibold cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      แก้ไข
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleHidden(g.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FAF6EE] border border-[#E5D8C8] text-xs font-semibold cursor-pointer"
                    >
                      {g.hidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                      {g.hidden ? 'เปิดใช้งาน' : 'ซ่อน'}
                    </button>
                    <a
                      href={`${BASE_PATH}/qr/?id=${g.id}`}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#FFE4A3]/70 text-[#503520] text-xs font-semibold"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                      QR
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Edit / Add Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4 overflow-y-auto">
          <form
            onSubmit={saveEdit}
            className="bg-white rounded-2xl border border-[#EFE6D8] w-full max-w-2xl max-h-[90dvh] overflow-y-auto p-5 space-y-3 shadow-xl"
          >
            <div className="flex items-center justify-between pb-2 border-b border-[#F3EBDC]">
              <h2 className="text-lg font-extrabold text-[#503520]">
                {isNew ? `เพิ่มเกมใหม่ (${editing.id})` : `แก้ไขเกม ${editing.id}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1.5 rounded-lg hover:bg-[#FAF6EE] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <label className="space-y-1">
                <span className="font-bold">ชื่อภาษาอังกฤษ *</span>
                <input
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold">ชื่อภาษาไทย</span>
                <input
                  value={editing.thaiName || ''}
                  onChange={(e) => setEditing({ ...editing, thaiName: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8]"
                />
              </label>
              <label className="space-y-1">
                <span className="font-bold">จำนวนผู้เล่น (เช่น 2 - 4)</span>
                <input
                  value={editing.players}
                  onChange={(e) => setEditing({ ...editing, players: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8]"
                />
              </label>
              <div className="grid grid-cols-2 gap-2">
                <label className="space-y-1">
                  <span className="font-bold">ต่ำสุด (คน)</span>
                  <input
                    type="number"
                    min={1}
                    value={editing.lo}
                    onChange={(e) => setEditing({ ...editing, lo: Number(e.target.value) })}
                    className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8]"
                  />
                </label>
                <label className="space-y-1">
                  <span className="font-bold">สูงสุด (คน)</span>
                  <input
                    type="number"
                    min={1}
                    value={editing.hi}
                    onChange={(e) => setEditing({ ...editing, hi: Number(e.target.value) })}
                    className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8]"
                  />
                </label>
              </div>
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
              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold">URL รูปหน้ากล่อง (Cover Image)</span>
                <input
                  value={editing.cover || ''}
                  onChange={(e) => setEditing({ ...editing, cover: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8]"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold">URL คลิปสอนเล่น (YouTube/Video)</span>
                <input
                  value={editing.videoUrl || ''}
                  onChange={(e) => setEditing({ ...editing, videoUrl: e.target.value })}
                  className="w-full h-9 px-3 rounded-lg border border-[#E5D8C8]"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold">คำอธิบายเกม</span>
                <textarea
                  rows={2}
                  value={editing.desc || ''}
                  onChange={(e) => setEditing({ ...editing, desc: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-[#E5D8C8]"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold">วิธีเตรียมเกม (Setup)</span>
                <textarea
                  rows={2}
                  value={editing.setup || ''}
                  onChange={(e) => setEditing({ ...editing, setup: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-[#E5D8C8]"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold">วิธีเล่นโดยย่อ (How to Play)</span>
                <textarea
                  rows={3}
                  value={editing.rules || ''}
                  onChange={(e) => setEditing({ ...editing, rules: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-[#E5D8C8]"
                />
              </label>
              <label className="space-y-1 sm:col-span-2">
                <span className="font-bold">เงื่อนไขการชนะ</span>
                <textarea
                  rows={2}
                  value={editing.win || ''}
                  onChange={(e) => setEditing({ ...editing, win: e.target.value })}
                  className="w-full p-2.5 rounded-lg border border-[#E5D8C8]"
                />
              </label>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#F3EBDC]">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl bg-[#FAF6EE] border border-[#E5D8C8] text-xs font-bold cursor-pointer"
              >
                ยกเลิก
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-[#503520] text-white text-xs font-bold cursor-pointer"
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
