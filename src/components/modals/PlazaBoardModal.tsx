'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, Flame, Sparkles, X } from 'lucide-react';
import { SYMBOL_RELAY_STATUS, WYD_EVENT_INFO } from '@/data/eastRegionConfig';

interface PlazaBoardModalProps {
  onClose: () => void;
}

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function calcCountdown(targetIso: string): CountdownParts {
  const diff = Math.max(0, new Date(targetIso).getTime() - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

export default function PlazaBoardModal({ onClose }: PlazaBoardModalProps) {
  const [didCountdown, setDidCountdown] = useState<CountdownParts>(() =>
    calcCountdown(WYD_EVENT_INFO.didDateIso)
  );
  const [mainCountdown, setMainCountdown] = useState<CountdownParts>(() =>
    calcCountdown(WYD_EVENT_INFO.mainEventDateIso)
  );

  useEffect(() => {
    const timer = setInterval(() => {
      setDidCountdown(calcCountdown(WYD_EVENT_INFO.didDateIso));
      setMainCountdown(calcCountdown(WYD_EVENT_INFO.mainEventDateIso));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const completedCount = SYMBOL_RELAY_STATUS.filter((s) => s.status === '완료').length;
  const progressPct = Math.round(((completedCount + 0.5) / SYMBOL_RELAY_STATUS.length) * 100);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-white/80 overflow-hidden max-h-[90vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#F45D48] via-[#F59E0B] to-[#EA580C] px-6 py-5 text-white flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 px-3 py-0.5 rounded-full">
              <Sparkles className="w-3.5 h-3.5" />
              지도 신부님 · D-DAY 전광판
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-extrabold">
              WYD 2027 서울 세계청년대회 D-Day 현황판
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-6 overflow-y-auto custom-scroll">
          {/* Theme Verse Hero Card */}
          <div className="rounded-2xl bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 border border-amber-200/70 p-5 text-center">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#F45D48]">
              WYD 2027 주제 성구
            </span>
            <p className="mt-2 text-lg sm:text-2xl font-extrabold text-slate-900">
              &ldquo;{WYD_EVENT_INFO.themeVerse}&rdquo;
            </p>
            <p className="mt-1 text-xs sm:text-sm font-semibold text-amber-800">
              — {WYD_EVENT_INFO.themeVerseRef} · {WYD_EVENT_INFO.themeVerseEn}
            </p>
          </div>

          {/* Dual D-Day Countdowns */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-2xl bg-slate-900 text-white p-5 relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-amber-300 font-bold">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  교구대회 (Days in the Dioceses)
                </span>
                <span>2027.07.29</span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-4xl font-black text-amber-400 tabular-nums">
                  D-{didCountdown.days}
                </span>
                <span className="text-xs text-slate-300 tabular-nums">
                  {String(didCountdown.hours).padStart(2, '0')}시간{' '}
                  {String(didCountdown.minutes).padStart(2, '0')}분{' '}
                  {String(didCountdown.seconds).padStart(2, '0')}초
                </span>
              </div>
              <p className="mt-2 text-xs text-slate-400">
                동부지역 홈스테이 · 본당 환대 · 지역의 날(생태·문화)
              </p>
            </div>

            <div className="rounded-2xl bg-gradient-to-br from-[#F45D48] to-[#E11D48] text-white p-5 relative overflow-hidden">
              <div className="flex items-center justify-between text-xs text-rose-100 font-bold">
                <span className="flex items-center gap-1.5">
                  <Flame className="w-3.5 h-3.5" />
                  본대회 개막 (WYD Seoul 2027)
                </span>
                <span>2027.08.03</span>
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-4xl font-black tabular-nums">D-{mainCountdown.days}</span>
                <span className="text-xs text-rose-100 tabular-nums">
                  {String(mainCountdown.hours).padStart(2, '0')}시간{' '}
                  {String(mainCountdown.minutes).padStart(2, '0')}분{' '}
                  {String(mainCountdown.seconds).padStart(2, '0')}초
                </span>
              </div>
              <p className="mt-2 text-xs text-rose-100">
                개막미사 · 교리교육 · 십자가의 길 · 밤샘기도 · 파견미사
              </p>
            </div>
          </div>

          {/* Parish Symbol Pilgrimage Relay */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                ✝️ 동부지역 본당별 상징물 순례 릴레이 현황
              </h3>
              <span className="text-xs font-bold text-[#F45D48]">진행률 {progressPct}%</span>
            </div>

            <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden mb-4">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F45D48] to-[#F59E0B] transition-all"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            <div className="space-y-2.5">
              {SYMBOL_RELAY_STATUS.map((item) => (
                <div
                  key={item.id}
                  className={`rounded-2xl p-3.5 border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                    item.status === '진행중'
                      ? 'bg-amber-50/90 border-amber-300 shadow-sm'
                      : 'bg-slate-50/70 border-slate-200/80'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-extrabold text-slate-900">{item.parish}</span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.status === '완료'
                            ? 'bg-emerald-100 text-emerald-700'
                            : item.status === '진행중'
                            ? 'bg-rose-500 text-white animate-pulse'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {item.status === '완료' && <CheckCircle2 className="w-3 h-3" />}
                        {item.status === '예정' && <Clock className="w-3 h-3" />}
                        {item.status}
                      </span>
                      <span className="text-[11px] text-slate-500">{item.dateRange}</span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{item.highlight}</p>
                  </div>
                  {item.participants && (
                    <span className="text-[11px] font-bold text-slate-500 bg-white px-2.5 py-1 rounded-xl border border-slate-200 shrink-0 self-start sm:self-center">
                      {item.participants}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
