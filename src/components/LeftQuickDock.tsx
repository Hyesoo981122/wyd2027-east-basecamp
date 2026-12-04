'use client';

import React, { useState } from 'react';
import {
  CalendarDays,
  Camera,
  Church,
  ClipboardEdit,
  ExternalLink,
  MailQuestion,
  Megaphone,
  Menu,
  MessageSquareText,
  UserCheck,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type { BoardCategory } from '@/types/community';

interface LeftQuickDockProps {
  onOpenTasks: () => void;
  onOpenCalendar: () => void;
  onOpenPhotoAlbum: () => void;
  onOpenTeamBoard: (category: BoardCategory) => void;
  onOpenInquiryBoard: () => void;
  onOpenDevRequests: () => void;
}

export default function LeftQuickDock({
  onOpenTasks,
  onOpenCalendar,
  onOpenPhotoAlbum,
  onOpenTeamBoard,
  onOpenInquiryBoard,
  onOpenDevRequests,
}: LeftQuickDockProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const runAndClose = (fn: () => void) => {
    setMobileOpen(false);
    fn();
  };

  const dockContent = (
    <div className="flex flex-col gap-2">
      {/* Official WYD SEOUL 2027 Logo + Diocese & Youth Pastoral & Instagram Links */}
      <div className="glass-panel rounded-2xl p-2 shadow-lg flex flex-col gap-1.5 w-[132px] border border-white/80">
        <a
          href="https://wydseoul.org/"
          target="_blank"
          rel="noopener noreferrer"
          title="WYD SEOUL 2027 공식 홈페이지 바로가기 (https://wydseoul.org/)"
          className="group flex flex-col items-center rounded-xl p-1.5 hover:bg-white transition"
        >
          <div className="w-full rounded-lg bg-white p-1 flex items-center justify-center overflow-hidden shadow-xs">
            <img
              src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/wyd2027-logo.png`}
              alt="WYD SEOUL 2027 공식 로고"
              className="w-20 h-auto object-contain group-hover:scale-105 transition-transform duration-200"
            />
          </div>
          <span className="mt-1 inline-flex items-center gap-0.5 text-[10px] font-extrabold text-slate-700 group-hover:text-[#F45D48] transition text-center leading-tight">
            <span>WYD 공식</span>
            <ExternalLink className="w-2.5 h-2.5 shrink-0" />
          </span>
        </a>

        <div className="border-t border-amber-200/60 pt-1.5 flex flex-col gap-1">
          <a
            href="https://www.uca.or.kr/"
            target="_blank"
            rel="noopener noreferrer"
            title="천주교 의정부교구 공식 홈페이지 (https://www.uca.or.kr/)"
            className="w-full flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl bg-amber-50/80 hover:bg-amber-100 text-stone-800 hover:text-amber-900 transition"
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <Church className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span className="text-[11px] font-extrabold truncate">의정부교구</span>
            </span>
            <ExternalLink className="w-2.5 h-2.5 text-amber-700/70 shrink-0" />
          </a>

          <a
            href="https://people.uca.or.kr/"
            target="_blank"
            rel="noopener noreferrer"
            title="의정부교구 청소년 사목국 등록 시스템 (https://people.uca.or.kr/)"
            className="w-full flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl bg-sky-50/85 hover:bg-sky-100 text-stone-800 hover:text-sky-900 transition"
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <UserCheck className="w-3.5 h-3.5 text-sky-700 shrink-0" />
              <span className="text-[11px] font-extrabold truncate">사목국 등록</span>
            </span>
            <ExternalLink className="w-2.5 h-2.5 text-sky-700/70 shrink-0" />
          </a>

          <a
            href="https://www.instagram.com/wydujb2027_east"
            target="_blank"
            rel="noopener noreferrer"
            title="WYD 2027 동부지역 공식 인스타그램 (@wydujb2027_east)"
            className="w-full flex items-center justify-between gap-1 px-2 py-1.5 rounded-xl bg-gradient-to-r from-pink-50 via-rose-50 to-amber-50 hover:from-pink-100 hover:to-amber-100 text-stone-800 hover:text-pink-900 transition border border-pink-200/60"
          >
            <span className="inline-flex items-center gap-1.5 min-w-0">
              <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 shrink-0" aria-hidden="true">
                <defs>
                  <linearGradient id="ig-dock-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FD5949" />
                    <stop offset="45%" stopColor="#D6249F" />
                    <stop offset="100%" stopColor="#285AEB" />
                  </linearGradient>
                </defs>
                <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#ig-dock-grad)" />
                <circle cx="12" cy="12" r="4.3" fill="none" stroke="#FFFFFF" strokeWidth="1.9" />
                <circle cx="17.2" cy="6.8" r="1.2" fill="#FFFFFF" />
              </svg>
              <span className="text-[11px] font-extrabold truncate">인스타그램</span>
            </span>
            <ExternalLink className="w-2.5 h-2.5 text-pink-700/70 shrink-0" />
          </a>
        </div>
      </div>

      {/* Quick Community Workspace Buttons */}
      <div className="glass-panel rounded-2xl p-1.5 shadow-lg flex flex-col gap-0.5 w-[132px] border border-white/80">
        <button
          type="button"
          onClick={() => runAndClose(onOpenTasks)}
          className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-amber-300 transition text-left shadow-xs mb-0.5"
        >
          <Zap className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="text-xs font-black whitespace-nowrap">업무·보고함</span>
        </button>

        <button
          type="button"
          onClick={() => runAndClose(onOpenCalendar)}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-amber-50/80 hover:bg-amber-100 text-black transition text-left"
        >
          <CalendarDays className="w-4 h-4 text-amber-700 shrink-0" />
          <span className="text-xs font-extrabold whitespace-nowrap">달력·미사</span>
        </button>

        <button
          type="button"
          onClick={() => runAndClose(onOpenPhotoAlbum)}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-rose-50 text-slate-800 hover:text-[#F45D48] transition text-left"
        >
          <Camera className="w-4 h-4 text-[#F45D48] shrink-0" />
          <span className="text-xs font-extrabold whitespace-nowrap">사진첩</span>
        </button>

        <button
          type="button"
          onClick={() => runAndClose(() => onOpenTeamBoard('notice'))}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-amber-50 text-slate-800 hover:text-amber-700 transition text-left"
        >
          <Megaphone className="w-4 h-4 text-amber-500 shrink-0" />
          <span className="text-xs font-extrabold whitespace-nowrap">공지사항</span>
        </button>

        <button
          type="button"
          onClick={() => runAndClose(() => onOpenTeamBoard('minutes'))}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-blue-50 text-slate-800 hover:text-blue-700 transition text-left"
        >
          <ClipboardEdit className="w-4 h-4 text-blue-600 shrink-0" />
          <span className="text-xs font-extrabold whitespace-nowrap">회의록</span>
        </button>

        <button
          type="button"
          onClick={() => runAndClose(() => onOpenTeamBoard('board'))}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-violet-50 text-slate-800 hover:text-violet-700 transition text-left"
        >
          <MessageSquareText className="w-4 h-4 text-violet-600 shrink-0" />
          <span className="text-xs font-extrabold whitespace-nowrap">게시판</span>
        </button>

        <button
          type="button"
          onClick={() => runAndClose(onOpenInquiryBoard)}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-orange-50 text-slate-800 hover:text-orange-700 transition text-left border-t border-amber-200/50 mt-0.5 pt-2"
        >
          <MailQuestion className="w-4 h-4 text-[#D9533F] shrink-0" />
          <span className="text-xs font-extrabold whitespace-nowrap">문의·건의</span>
        </button>

        <button
          type="button"
          onClick={() => runAndClose(onOpenDevRequests)}
          className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-teal-50 text-slate-800 hover:text-teal-800 transition text-left"
        >
          <Wrench className="w-4 h-4 text-teal-600 shrink-0" />
          <span className="text-xs font-extrabold whitespace-nowrap">개발 요청</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop: Always-visible Left Dock */}
      <aside className="hidden md:flex fixed left-3 top-[76px] z-30 flex-col pointer-events-auto max-h-[calc(100vh-155px)] overflow-y-auto custom-scroll pr-0.5">
        {dockContent}
      </aside>

      {/* Mobile: Compact Floating Menu Toggle (Leaves Full Map Unobstructed!) */}
      <div className="md:hidden fixed left-2.5 top-[60px] z-30 pointer-events-auto">
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-stone-900/95 text-amber-300 shadow-xl border border-amber-300/30 text-xs font-black active:scale-95 transition"
          aria-label="메뉴 열기/닫기"
        >
          {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          <span>{mobileOpen ? '닫기' : '메뉴'}</span>
        </button>

        {mobileOpen && (
          <>
            <div
              className="fixed inset-0 bg-black/25 -z-10"
              onClick={() => setMobileOpen(false)}
            />
            <div className="mt-2 max-h-[calc(100vh-170px)] overflow-y-auto custom-scroll animate-fade-in-up">
              {dockContent}
            </div>
          </>
        )}
      </div>
    </>
  );
}
