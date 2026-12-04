'use client';

import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Globe2,
  HelpCircle,
  MessageSquareHeart,
  Volume2,
  X,
} from 'lucide-react';
import { AAC_PHRASE_CARDS, HOMESTAY_FAQS } from '@/data/eastRegionConfig';

interface HomestayKioskModalProps {
  onClose: () => void;
}

export default function HomestayKioskModal({ onClose }: HomestayKioskModalProps) {
  const [tab, setTab] = useState<'faq' | 'aac'>('faq');
  const [openFaqId, setOpenFaqId] = useState<string>(HOMESTAY_FAQS[0].id);
  const [cardIndex, setCardIndex] = useState(0);

  const currentCard = AAC_PHRASE_CARDS[cardIndex];

  const speakPhrase = (text: string, lang: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang;
    utter.rate = 0.94;
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-white/80 overflow-hidden max-h-[90vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#DB2777] via-[#EC4899] to-[#F45D48] px-6 py-5 text-white flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 px-3 py-0.5 rounded-full">
              <Globe2 className="w-3.5 h-3.5" />
              환대·홈스테이 · 글로벌 환대 키오스크
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-extrabold">
              홈스테이 핵심 FAQ & 다국어 그림 소통카드(AAC)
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
            onClick={() => setTab('faq')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
              tab === 'faq'
                ? 'bg-pink-600 text-white shadow'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            홈스테이 핵심 FAQ
          </button>
          <button
            type="button"
            onClick={() => setTab('aac')}
            className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
              tab === 'aac'
                ? 'bg-pink-600 text-white shadow'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <MessageSquareHeart className="w-3.5 h-3.5" />
            다국어 환영 회화 & AAC 카드뉴스 ({cardIndex + 1}/{AAC_PHRASE_CARDS.length})
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scroll">
          {tab === 'faq' ? (
            <div className="space-y-3">
              {/* Key 3 Rules Banner */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-2">
                <div className="rounded-2xl bg-pink-50 border border-pink-200 p-3 text-center">
                  <div className="text-xl">👯</div>
                  <div className="mt-1 text-xs font-extrabold text-pink-900">2인 이상 동성 배정</div>
                  <div className="text-[11px] text-pink-700">안전하고 편안한 기본 원칙</div>
                </div>
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-center">
                  <div className="text-xl">🥐</div>
                  <div className="mt-1 text-xs font-extrabold text-amber-900">평소 같은 아침식사</div>
                  <div className="text-[11px] text-amber-700">소박하고 따뜻한 가족 식탁</div>
                </div>
                <div className="rounded-2xl bg-sky-50 border border-sky-200 p-3 text-center">
                  <div className="text-xl">🕛</div>
                  <div className="mt-1 text-xs font-extrabold text-sky-900">자정 전 귀가 지침</div>
                  <div className="text-[11px] text-sky-700">24시 이전 귀가 · 비상연락망</div>
                </div>
              </div>

              {HOMESTAY_FAQS.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                      className="w-full px-4 py-3.5 flex items-center justify-between gap-2 text-left hover:bg-slate-50 transition"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="px-2 py-0.5 rounded-full bg-pink-100 text-pink-700 text-[10px] font-bold shrink-0">
                          {faq.category}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-slate-800">
                          {faq.question}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-4 pt-1 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-slate-100 bg-slate-50/50">
                        {faq.answer.replace(/\*\*/g, '')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Card Selector Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {AAC_PHRASE_CARDS.map((c, idx) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setCardIndex(idx)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
                      idx === cardIndex
                        ? 'bg-slate-900 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {c.icon} {c.category}
                  </button>
                ))}
              </div>

              {/* AAC Card News Viewer */}
              <div className="rounded-3xl border-2 border-pink-200 bg-gradient-to-br from-pink-50/70 via-white to-amber-50/60 p-5 sm:p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="px-3 py-1 rounded-full bg-pink-600 text-white text-xs font-bold">
                    AAC CARD #{cardIndex + 1} · {currentCard.category}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setCardIndex(
                          (cardIndex - 1 + AAC_PHRASE_CARDS.length) % AAC_PHRASE_CARDS.length
                        )
                      }
                      className="p-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50"
                      aria-label="이전 카드"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCardIndex((cardIndex + 1) % AAC_PHRASE_CARDS.length)}
                      className="p-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50"
                      aria-label="다음 카드"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Big Pictogram + Korean */}
                <div className="mt-4 flex flex-col sm:flex-row items-center gap-4 bg-white rounded-2xl p-4 border border-pink-100">
                  <div className="w-20 h-20 rounded-2xl bg-pink-100/70 flex items-center justify-center text-5xl shrink-0">
                    {currentCard.icon}
                  </div>
                  <div className="text-center sm:text-left">
                    <p className="text-base sm:text-lg font-extrabold text-slate-900">
                      {currentCard.korean}
                    </p>
                    <p className="mt-1 text-xs text-pink-700 font-semibold">
                      👋 AAC 시각 소통 팁: {currentCard.visualCue}
                    </p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      🗣️ 영어 발음 가이드: {currentCard.koreanPronunciationTip}
                    </p>
                  </div>
                </div>

                {/* 4 Languages Grid */}
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {[
                    { flag: '🇺🇸', label: 'English', text: currentCard.english, lang: 'en-US' },
                    { flag: '🇪🇸', label: 'Español', text: currentCard.spanish, lang: 'es-ES' },
                    { flag: '🇫🇷', label: 'Français', text: currentCard.french, lang: 'fr-FR' },
                    { flag: '🇵🇹', label: 'Português', text: currentCard.portuguese, lang: 'pt-BR' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-2xl bg-white border border-slate-200/90 p-3 flex items-start justify-between gap-2"
                    >
                      <div>
                        <span className="text-[11px] font-extrabold text-slate-500">
                          {item.flag} {item.label}
                        </span>
                        <p className="mt-0.5 text-xs sm:text-sm font-bold text-slate-800">
                          {item.text}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => speakPhrase(item.text, item.lang)}
                        title="음성으로 듣기"
                        className="p-2 rounded-xl bg-slate-100 hover:bg-pink-100 text-slate-600 hover:text-pink-700 transition shrink-0"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
