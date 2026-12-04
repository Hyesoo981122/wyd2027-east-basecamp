'use client';

import React, { useState } from 'react';
import { Clock, Leaf, MapPin, ShieldAlert, Trees, X } from 'lucide-react';
import { ECO_TOUR_COURSES } from '@/data/eastRegionConfig';

interface EcoTourModalProps {
  onClose: () => void;
}

export default function EcoTourModal({ onClose }: EcoTourModalProps) {
  const [selectedId, setSelectedId] = useState(ECO_TOUR_COURSES[0].id);
  const selected = ECO_TOUR_COURSES.find((c) => c.id === selectedId) ?? ECO_TOUR_COURSES[0];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-white/80 overflow-hidden max-h-[90vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#059669] via-[#10B981] to-[#0EA5E9] px-6 py-5 text-white flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 px-3 py-0.5 rounded-full">
              <Trees className="w-3.5 h-3.5" />
              기획부 · 기획팀 · 지역의 날 & 생태 코스
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-extrabold">
              구리·남양주 동부지역 역사·문화·생태 탐방 안내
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

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scroll space-y-5">
          {/* Course Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {ECO_TOUR_COURSES.map((course) => {
              const active = course.id === selected.id;
              return (
                <button
                  key={course.id}
                  type="button"
                  onClick={() => setSelectedId(course.id)}
                  className={`text-left rounded-2xl p-3.5 border transition-all ${
                    active
                      ? 'bg-emerald-950 text-white border-emerald-950 shadow-lg'
                      : 'bg-emerald-50/50 border-emerald-200/80 text-slate-800 hover:bg-emerald-50'
                  }`}
                >
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      active ? 'bg-emerald-400/20 text-emerald-200' : 'bg-white text-emerald-700'
                    }`}
                  >
                    {course.theme}
                  </span>
                  <h3 className="mt-2 text-xs sm:text-sm font-extrabold leading-snug">
                    {course.title}
                  </h3>
                  <p
                    className={`mt-1 text-[11px] flex items-center gap-1 ${
                      active ? 'text-emerald-200' : 'text-slate-500'
                    }`}
                  >
                    <Clock className="w-3 h-3" />
                    {course.duration}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Selected Course Details */}
          <div className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50/60 to-sky-50/40 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">{selected.title}</h3>
                <p className="text-xs font-semibold text-emerald-700 flex items-center gap-1 mt-0.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {selected.area}
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-white border border-emerald-200 text-xs font-bold text-emerald-800">
                난이도: {selected.difficulty} · {selected.duration}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{selected.summary}</p>

            {/* Route Stops */}
            <div>
              <h4 className="text-xs font-extrabold text-slate-700 mb-2">📍 추천 탐방 동선</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {selected.stops.map((stop, idx) => (
                  <div
                    key={stop}
                    className="flex items-center gap-2.5 rounded-xl bg-white border border-emerald-100 px-3 py-2.5"
                  >
                    <span className="w-6 h-6 rounded-full bg-emerald-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <span className="text-xs font-bold text-slate-800">{stop}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Heatwave Tip + Eco Mission */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
                  <ShieldAlert className="w-4 h-4 text-amber-600" />
                  8월 폭염 대비 & 실내 쉼터 팁
                </div>
                <p className="mt-1 text-xs text-amber-800 leading-relaxed">{selected.heatTip}</p>
              </div>
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-emerald-900">
                  <Leaf className="w-4 h-4 text-emerald-600" />
                  온숨(생태) 실천 미션
                </div>
                <p className="mt-1 text-xs text-emerald-800 leading-relaxed">
                  {selected.ecoMission}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
