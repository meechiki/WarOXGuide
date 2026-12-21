'use client';

import { useState } from 'react';
import {
  BarChart2,
  BookOpen,
  Box,
  ChevronDown,
  ChevronLeft,
  Clock,
  Dices,
  PlayCircle,
  Sparkles,
  Trophy,
  UserCheck,
  Users,
} from 'lucide-react';
import type { Game } from './GameCard';

type GameDetailProps = {
  game: Game;
  requiredGame?: Game;
} & (
  | { onBack: () => void; backHref?: never }
  | { onBack?: never; backHref: string }
);

const backClass = "inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-[#E5D8C8] text-[#503520] text-sm font-semibold shadow-xs hover:bg-[#FAF6EE] transition cursor-pointer";

export default function GameDetail({
  game: g,
  requiredGame,
  onBack,
  backHref,
}: GameDetailProps) {
  const [failed, setFailed] = useState(false);
  const sourceUrl = g.infoSource?.startsWith('https://') ? g.infoSource : undefined;

  const sections: Array<{
    key: string;
    title: string;
    icon: React.ReactNode;
    content?: string;
    list?: string[];
  }> = [
    {
      key: 'components',
      title: 'อุปกรณ์ภายในกล่อง',
      icon: <Box className="w-4 h-4 text-[#C49A50]" />,
      list: g.components,
    },
    {
      key: 'setup',
      title: 'วิธีเตรียมเกม',
      icon: <Sparkles className="w-4 h-4 text-[#C49A50]" />,
      content: g.setup,
    },
    {
      key: 'rules',
      title: 'วิธีเล่นโดยย่อ',
      icon: <BookOpen className="w-4 h-4 text-[#C49A50]" />,
      content: g.rules,
    },
    {
      key: 'win',
      title: 'เงื่อนไขการชนะ',
      icon: <Trophy className="w-4 h-4 text-[#C49A50]" />,
      content: g.win,
    },
  ];

  return (
    <article className="space-y-4">
      <div className="flex items-center justify-between">
        {backHref ? (
          <a href={backHref} className={backClass}>
            <ChevronLeft className="w-4 h-4" />
            กลับคลังเกม
          </a>
        ) : (
          <button type="button" onClick={onBack} className={backClass}>
            <ChevronLeft className="w-4 h-4" />
            กลับคลังเกม
          </button>
        )}
        <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-[#FFE4A3]/70 text-[#503520]">
          {g.id}
        </span>
      </div>

      {/* Hero Overview Card */}
      <section className="bg-white rounded-2xl border border-[#EFE6D8] p-4 shadow-[0_4px_14px_rgba(80,53,32,0.06)]">
        <div className="grid grid-cols-[120px_1fr] sm:grid-cols-[160px_1fr] gap-4 items-start">
          <div className="aspect-square w-full rounded-xl overflow-hidden bg-[#FAF6EE] border border-[#F3EBDC] flex items-center justify-center">
            {g.cover && !failed ? (
              <img
                src={g.cover}
                alt={g.name}
                onError={() => setFailed(true)}
                className="w-full h-full object-contain p-1.5"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-1 text-[#B69A73] p-2 text-center">
                <Dices className="w-8 h-8 stroke-[1.6]" />
                <span className="text-[11px] font-medium">รอรูปหน้ากล่อง</span>
              </div>
            )}
          </div>

          <div className="min-w-0">
            <h1 className="text-[20px] sm:text-[24px] font-extrabold text-[#503520] leading-tight break-words">
              {g.name}
            </h1>
            {g.thaiName && (
              <p className="text-[14px] font-semibold text-[#79532E] mt-0.5">
                {g.thaiName}
              </p>
            )}
            <div className="flex flex-wrap gap-1.5 mt-2">
              {g.type && (
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FFE4A3] text-[#503520] text-[12px] font-bold">
                  {g.type}
                </span>
              )}
              {g.edition && (
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#FAF6EE] border border-[#E5D8C8] text-[#79532E] text-[12px] font-medium">
                  {g.edition}
                </span>
              )}
            </div>
            <p className="text-[14px] text-[#503520]/90 leading-relaxed mt-2.5">
              {g.desc || 'อยู่ระหว่างอัปเดตคำอธิบายเกม'}
            </p>
            {g.requiresGameId && (
              <p className="text-[13px] font-semibold text-[#79532E] mt-2">
                ต้องใช้เกมหลัก
                {requiredGame && (
                  <>
                    {' '}
                    <a
                      href={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/?game=${encodeURIComponent(requiredGame.id)}`}
                      className="underline"
                    >
                      {requiredGame.thaiName || requiredGame.name}
                    </a>
                  </>
                )}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* 4 Key Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="bg-white rounded-xl border border-[#EFE6D8] p-3 text-center shadow-xs">
          <Users className="w-4 h-4 text-[#C49A50] mx-auto mb-1" />
          <div className="text-[11px] text-[#79532E]">จำนวนผู้เล่น</div>
          <div className="text-[14px] font-bold text-[#503520]">{g.players} คน</div>
        </div>
        <div className="bg-white rounded-xl border border-[#EFE6D8] p-3 text-center shadow-xs">
          <Clock className="w-4 h-4 text-[#C49A50] mx-auto mb-1" />
          <div className="text-[11px] text-[#79532E]">เวลาเล่น</div>
          <div className="text-[14px] font-bold text-[#503520]">
            {g.time ? `${g.time} นาที` : 'อยู่ระหว่างอัปเดต'}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#EFE6D8] p-3 text-center shadow-xs">
          <BarChart2 className="w-4 h-4 text-[#C49A50] mx-auto mb-1" />
          <div className="text-[11px] text-[#79532E]">ระดับความยาก</div>
          <div className="text-[14px] font-bold text-[#503520]">
            {g.level || 'อยู่ระหว่างอัปเดต'}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-[#EFE6D8] p-3 text-center shadow-xs">
          <UserCheck className="w-4 h-4 text-[#C49A50] mx-auto mb-1" />
          <div className="text-[11px] text-[#79532E]">อายุที่แนะนำ</div>
          <div className="text-[14px] font-bold text-[#503520]">
            {g.age || 'อยู่ระหว่างอัปเดต'}
          </div>
        </div>
      </div>

      {/* Accordion Sections */}
      <div className="space-y-2.5">
        {sections.map((section, idx) => (
          <details
            key={section.key}
            open={idx === 2}
            className="group bg-white rounded-2xl border border-[#EFE6D8] shadow-xs overflow-hidden"
          >
            <summary className="flex items-center justify-between gap-2 px-4 py-3.5 font-bold text-[15px] text-[#503520] cursor-pointer list-none select-none">
              <span className="flex items-center gap-2">
                {section.icon}
                {section.title}
              </span>
              <ChevronDown className="w-4 h-4 text-[#8C6D4F] transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <div className="px-4 pb-4 pt-1 text-[14px] text-[#503520]/90 leading-relaxed border-t border-[#F7F1E6]">
              {section.list && section.list.length > 0 ? (
                <ul className="list-disc pl-5 space-y-1">
                  {section.list.map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              ) : (
                <p className="whitespace-pre-line">
                  {section.content || 'อยู่ระหว่างอัปเดตข้อมูลที่ตรวจสอบแล้ว'}
                </p>
              )}
            </div>
          </details>
        ))}
      </div>

      {/* Tutorial Video Button */}
      {g.videoUrl ? (
        <a
          href={g.videoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-gradient-to-b from-[#7D522D] to-[#503520] text-white font-bold text-[15px] shadow-md hover:brightness-105 transition"
        >
          <PlayCircle className="w-5 h-5 text-[#FFE4A3]" />
          ดูคลิปสอนเล่น
        </a>
      ) : (
        <button
          type="button"
          disabled
          className="w-full flex items-center justify-center gap-2 py-3.5 px-6 rounded-full bg-[#EFE6D8] text-[#8C6D4F] font-bold text-[15px] cursor-not-allowed"
        >
          <PlayCircle className="w-5 h-5" />
          คลิปสอนเล่น (อยู่ระหว่างอัปเดต)
        </button>
      )}

      {(g.infoSource || g.lastVerified) && (
        <p className="text-[12px] text-[#8C6D4F] text-center">
          {sourceUrl ? (
            <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
              แหล่งข้อมูลและคู่มือ
            </a>
          ) : g.infoSource ? `แหล่งข้อมูล: ${g.infoSource}` : null}
          {g.infoSource && g.lastVerified ? ' • ' : ''}
          {g.lastVerified ? `ตรวจสอบล่าสุด: ${g.lastVerified}` : ''}
        </p>
      )}
    </article>
  );
}
