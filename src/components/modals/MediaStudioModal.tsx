'use client';

import React, { useState } from 'react';
import { Camera, Music, Pause, Play, Volume2, X } from 'lucide-react';
import { MEDIA_GALLERY_ITEMS } from '@/data/eastRegionConfig';
import type { AmbientTrackId } from '@/lib/ambientAudio';

interface MediaStudioModalProps {
  soundOn: boolean;
  track: AmbientTrackId;
  onToggleSound: () => void;
  onChangeTrack: (track: AmbientTrackId) => void;
  onVolumeChange: (vol: number) => void;
  onClose: () => void;
}

export default function MediaStudioModal({
  soundOn,
  track,
  onToggleSound,
  onChangeTrack,
  onVolumeChange,
  onClose,
}: MediaStudioModalProps) {
  const [volume, setVolume] = useState(0.22);
  const [selectedTag, setSelectedTag] = useState<string>('전체');
  const [selectedPhotoId, setSelectedPhotoId] = useState<string | null>(null);

  const tags = ['전체', '청년 미사', '상징물 순례', '봉사자 양성', '생태 캠페인'];
  const filteredPhotos =
    selectedTag === '전체'
      ? MEDIA_GALLERY_ITEMS
      : MEDIA_GALLERY_ITEMS.filter((item) => item.tag === selectedTag);

  const focusedPhoto = MEDIA_GALLERY_ITEMS.find((p) => p.id === selectedPhotoId) ?? null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-white/80 overflow-hidden max-h-[90vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#7C3AED] via-[#8B5CF6] to-[#EC4899] px-6 py-5 text-white flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 px-3 py-0.5 rounded-full">
              <Music className="w-3.5 h-3.5" />
              홍보부 · 홍보팀 · 주크박스 & 포토 갤러리
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-extrabold">
              공간 앰비언트 주크박스 & 사전 행사 포토 갤러리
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
        <div className="p-5 sm:p-6 overflow-y-auto custom-scroll space-y-6">
          {/* Jukebox Audio Control Card */}
          <div className="rounded-3xl bg-gradient-to-r from-violet-950 via-indigo-950 to-slate-900 text-white p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={onToggleSound}
                className="w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 flex items-center justify-center text-white shadow-lg hover:scale-105 active:scale-95 transition shrink-0"
                aria-label="배경음 재생/일시정지"
              >
                {soundOn ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-0.5" />}
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-amber-300">
                    Web Audio API 앰비언트 신스
                  </span>
                  {soundOn && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 text-[10px] font-bold animate-pulse">
                      ON AIR
                    </span>
                  )}
                </div>
                <h3 className="text-base font-extrabold mt-0.5">
                  {track === 'peace-chime'
                    ? '평화의 앰비언트 차임 (Peace Chime)'
                    : '환대의 어쿠스틱 패드 (Welcome Pad)'}
                </h3>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onChangeTrack('peace-chime')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      track === 'peace-chime'
                        ? 'bg-white text-slate-900'
                        : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    ✨ 평화의 차임
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeTrack('welcome-pad')}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition ${
                      track === 'welcome-pad'
                        ? 'bg-white text-slate-900'
                        : 'bg-white/10 text-slate-300 hover:bg-white/20'
                    }`}
                  >
                    🎹 환대의 패드
                  </button>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-36">
              <Volume2 className="w-4 h-4 text-violet-300 shrink-0" />
              <input
                type="range"
                min={0.05}
                max={0.5}
                step={0.01}
                value={volume}
                onChange={(e) => {
                  const val = parseFloat(e.target.value);
                  setVolume(val);
                  onVolumeChange(val);
                }}
                className="w-full accent-amber-400"
              />
            </div>
          </div>

          {/* Photo Gallery Section */}
          <div>
            <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
              <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-violet-600" />
                동부지역 사전 행사 포토 갤러리
              </h3>
              <div className="flex items-center gap-1.5 flex-wrap">
                {tags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setSelectedTag(t);
                      setSelectedPhotoId(null);
                    }}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition ${
                      selectedTag === t
                        ? 'bg-violet-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {focusedPhoto && (
              <div className="mb-4 rounded-2xl border border-violet-200 bg-violet-50/70 p-4 flex flex-col sm:flex-row gap-4 items-center">
                <div
                  className={`w-full sm:w-44 h-28 rounded-2xl bg-gradient-to-br ${focusedPhoto.gradient} flex items-center justify-center text-5xl shadow-inner shrink-0`}
                >
                  {focusedPhoto.emoji}
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-bold text-violet-700">
                    <span>{focusedPhoto.tag}</span>
                    <span>·</span>
                    <span>{focusedPhoto.date}</span>
                    <span>·</span>
                    <span>{focusedPhoto.location}</span>
                  </div>
                  <h4 className="mt-1 text-base font-extrabold text-slate-900">
                    {focusedPhoto.title}
                  </h4>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {focusedPhoto.description}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredPhotos.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedPhotoId(item.id)}
                  className={`text-left rounded-2xl border overflow-hidden bg-white shadow-sm hover:shadow-md transition group ${
                    selectedPhotoId === item.id
                      ? 'border-violet-500 ring-2 ring-violet-300'
                      : 'border-slate-200'
                  }`}
                >
                  <div
                    className={`h-28 bg-gradient-to-br ${item.gradient} p-4 flex items-end justify-between relative`}
                  >
                    <span className="text-4xl drop-shadow-sm group-hover:scale-110 transition-transform">
                      {item.emoji}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-black/30 backdrop-blur-sm text-white text-[10px] font-bold">
                      {item.attendees}
                    </span>
                  </div>
                  <div className="p-3.5">
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold">
                      <span className="text-violet-600 font-bold">{item.tag}</span>
                      <span>{item.date}</span>
                    </div>
                    <h4 className="mt-1 text-xs sm:text-sm font-extrabold text-slate-900">
                      {item.title}
                    </h4>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2">{item.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
