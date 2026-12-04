'use client';

import React, { useState } from 'react';
import { KeyRound, Lock, Sparkles, Unlock } from 'lucide-react';

interface PasscodeGateModalProps {
  onUnlock: () => void;
}

export default function PasscodeGateModal({ onUnlock }: PasscodeGateModalProps) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = code.replace(/\s+/g, '').trim();
    // "용기" 또는 "용기를내어라", "용기를내어라내가세상을이겼다" 모두 자연스럽게 허용
    if (cleaned.includes('용기')) {
      setError('');
      onUnlock();
      return;
    }
    setError('암호가 맞지 않아요! 힌트를 확인하고 두 글자를 입력해 보세요.');
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-gradient-to-br from-[#292524]/92 via-[#44403C]/90 to-[#78350F]/88 backdrop-blur-md p-4">
      <div className="w-full max-w-md rounded-3xl bg-[#FFFDF9] shadow-2xl border border-amber-200/80 overflow-hidden animate-fade-in-up">
        {/* Top Accent Strip */}
        <div className="h-2 bg-gradient-to-r from-[#D9533F] via-[#F59E0B] to-[#2563EB]" />

        <div className="p-7 sm:p-8 text-center">
          {/* Official WYD 2027 Logo */}
          <div className="mx-auto w-28 h-28 rounded-3xl bg-white shadow-md border border-amber-100 flex items-center justify-center p-3">
            <img
              src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/wyd2027-logo.png`}
              alt="WYD SEOUL 2027 로고"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-amber-100/90 text-amber-900 px-3 py-1 text-[11px] font-extrabold">
            <Lock className="w-3 h-3" />
            WYD 2027 동부지역 디지털 베이스캠프
          </div>

          <h1 className="mt-3 text-xl sm:text-2xl font-extrabold text-stone-900 tracking-tight">
            입장 암호를 입력해 주세요
          </h1>

          {/* Hint Box */}
          <div className="mt-4 rounded-2xl bg-[#FAF3E6] border border-amber-200/90 px-4 py-3 text-left">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-900">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              힌트 : WYD 2027 주제 성구
            </div>
            <p className="mt-1 text-xs text-stone-600 leading-relaxed">
              &ldquo;○○를 내어라. 내가 세상을 이겼다.&rdquo; (요한 16,33)
              <br />
              <span className="text-[11px] text-amber-800 font-semibold">
                * 빈칸의 핵심 두 글자만 입력해도 바로 입장됩니다!
              </span>
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-3">
            <div className="relative">
              <KeyRound className="w-4 h-4 text-amber-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                autoFocus
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (error) setError('');
                }}
                placeholder="암호 입력 (예: 두 글자)"
                className="w-full rounded-2xl border-2 border-stone-200 bg-white pl-10 pr-4 py-3 text-center text-base font-extrabold text-stone-900 tracking-wider focus:outline-none focus:border-amber-500 focus:ring-4 focus:ring-amber-400/20 transition"
              />
            </div>

            {error && (
              <p className="text-xs font-bold text-rose-600 animate-fade-in-up">⚠️ {error}</p>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#292524] via-[#78350F] to-[#D97706] text-white text-sm font-extrabold shadow-lg shadow-amber-900/20 hover:brightness-110 active:scale-[0.99] transition inline-flex items-center justify-center gap-2"
            >
              <Unlock className="w-4 h-4" />
              베이스캠프 문 열기
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
