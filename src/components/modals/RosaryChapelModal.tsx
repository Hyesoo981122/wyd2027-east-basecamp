'use client';

import React, { useState } from 'react';
import { Flame, Heart, Send, Sparkles, X } from 'lucide-react';
import { WYD_EVENT_INFO } from '@/data/eastRegionConfig';
import type { PlayerProfile, PrayerNote } from '@/types/basecamp';

interface RosaryChapelModalProps {
  initialTab: 'rosary' | 'wall';
  rosaryCount: number;
  prayerNotes: PrayerNote[];
  player: PlayerProfile;
  onOfferRosary: (decades: number) => void;
  onAddPrayerNote: (message: string, color: PrayerNote['color']) => void;
  onClose: () => void;
}

const NOTE_STYLES: Record<PrayerNote['color'], string> = {
  amber: 'bg-amber-50 border-amber-200 text-amber-950',
  rose: 'bg-rose-50 border-rose-200 text-rose-950',
  sky: 'bg-sky-50 border-sky-200 text-sky-950',
  emerald: 'bg-emerald-50 border-emerald-200 text-emerald-950',
  violet: 'bg-violet-50 border-violet-200 text-violet-950',
};

const COLOR_DOTS: { id: PrayerNote['color']; hex: string }[] = [
  { id: 'amber', hex: '#F59E0B' },
  { id: 'rose', hex: '#F43F5E' },
  { id: 'sky', hex: '#0EA5E9' },
  { id: 'emerald', hex: '#10B981' },
  { id: 'violet', hex: '#8B5CF6' },
];

export default function RosaryChapelModal({
  initialTab,
  rosaryCount,
  prayerNotes,
  player,
  onOfferRosary,
  onAddPrayerNote,
  onClose,
}: RosaryChapelModalProps) {
  const [tab, setTab] = useState<'rosary' | 'wall'>(initialTab);
  const [noteText, setNoteText] = useState('');
  const [noteColor, setNoteColor] = useState<PrayerNote['color']>('amber');
  const [justLit, setJustLit] = useState(false);

  const handleLightCandle = (decades: number) => {
    onOfferRosary(decades);
    setJustLit(true);
    setTimeout(() => setJustLit(false), 900);
  };

  const handlePostNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    onAddPrayerNote(noteText.trim(), noteColor);
    setNoteText('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-white/80 overflow-hidden max-h-[90vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#D97706] via-[#F59E0B] to-[#EA580C] px-6 py-5 text-white flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 px-3 py-0.5 rounded-full">
              <Flame className="w-3.5 h-3.5" />
              전례부 · 전례팀 · 미사 & 기도 나눔
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-extrabold">
              동부지역 묵주기도 봉헌 & 기도 나눔 담벼락
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/20 hover:bg-white/30 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-6 pt-4 pb-2 border-b border-slate-100 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setTab('rosary')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              tab === 'rosary'
                ? 'bg-amber-500 text-white shadow'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            🕯️ 묵주기도 봉헌대 ({rosaryCount.toLocaleString()}단)
          </button>
          <button
            type="button"
            onClick={() => setTab('wall')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              tab === 'wall'
                ? 'bg-amber-500 text-white shadow'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            💌 기도 나눔 담벼락 ({prayerNotes.length})
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scroll">
          {tab === 'rosary' ? (
            <div className="space-y-5">
              <div className="rounded-3xl bg-gradient-to-b from-amber-50 to-orange-50/60 border border-amber-200 p-6 text-center relative overflow-hidden">
                <div
                  className={`text-5xl transition-transform duration-300 ${
                    justLit ? 'scale-125' : 'scale-100'
                  }`}
                >
                  🕯️
                </div>
                <p className="mt-2 text-xs font-bold text-amber-800">
                  동부지역 청년·봉사자 묵주기도 누적 봉헌
                </p>
                <p className="mt-1 text-4xl sm:text-5xl font-black text-amber-600 tabular-nums">
                  {rosaryCount.toLocaleString()}
                  <span className="text-xl font-bold ml-1">단</span>
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  * 봉헌 횟수는 브라우저에 자동 저장되며, 채플 제대에 촛불 파티클이 점등됩니다.
                </p>

                <div className="mt-5 flex items-center justify-center gap-3 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleLightCandle(1)}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 text-white text-sm font-extrabold shadow-lg shadow-amber-500/25 hover:brightness-105 active:scale-95 transition"
                  >
                    <Sparkles className="w-4 h-4" />
                    묵주기도 1단 봉헌 (+촛불 점등)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLightCandle(5)}
                    className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-white border border-amber-300 text-amber-800 text-sm font-bold hover:bg-amber-50 active:scale-95 transition"
                  >
                    + 5단 (1신비) 봉헌
                  </button>
                </div>
              </div>

              {/* Thursday Mass Info */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
                <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                  ⛪ 동부지역 목요 청년 저녁 미사 안내
                </h3>
                <p className="text-xs text-slate-700">
                  <strong>일시:</strong> {WYD_EVENT_INFO.thursdayMassSchedule.day}
                </p>
                <p className="text-xs text-slate-700">
                  <strong>장소:</strong> {WYD_EVENT_INFO.thursdayMassSchedule.location}
                </p>
                <p className="text-xs text-slate-600">
                  <strong>진행:</strong> {WYD_EVENT_INFO.thursdayMassSchedule.program}
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* New Note Form */}
              <form
                onSubmit={handlePostNote}
                className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-extrabold text-slate-700">
                    ✍️ {player.nickname} ({player.parish})님의 기도 지향 남기기
                  </span>
                  <div className="flex items-center gap-1.5">
                    {COLOR_DOTS.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setNoteColor(c.id)}
                        className={`w-5 h-5 rounded-full transition ${
                          noteColor === c.id ? 'ring-2 ring-offset-2 ring-slate-800 scale-110' : ''
                        }`}
                        style={{ backgroundColor: c.hex }}
                        aria-label={`포스트잇 색상 ${c.id}`}
                      />
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    maxLength={120}
                    value={noteText}
                    onChange={(e) => setNoteText(e.target.value)}
                    placeholder="WYD 2027과 동부지역 청년들을 위한 짧은 기도 지향이나 응원 메시지를 적어주세요..."
                    className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 text-white text-xs font-bold hover:bg-amber-600 transition shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    붙이기
                  </button>
                </div>
              </form>

              {/* Post-it Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {prayerNotes.map((note) => (
                  <div
                    key={note.id}
                    className={`rounded-2xl border p-4 shadow-sm flex flex-col justify-between gap-3 ${NOTE_STYLES[note.color]}`}
                  >
                    <p className="text-xs sm:text-sm font-medium leading-relaxed">
                      &ldquo;{note.message}&rdquo;
                    </p>
                    <div className="flex items-center justify-between text-[11px] opacity-75">
                      <span className="font-bold flex items-center gap-1">
                        <Heart className="w-3 h-3" />
                        {note.author} · {note.parish}
                      </span>
                      <span>{note.createdAt}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
