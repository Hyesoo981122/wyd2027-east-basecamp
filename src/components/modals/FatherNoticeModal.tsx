'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Loader2,
  Megaphone,
  MessageCircle,
  Pin,
  Plus,
  Send,
  Share2,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { TEAM_GROUPS } from '@/data/eastRegionConfig';
import { formatFatherNoticeForKakao, shareOrCopyForKakao } from '@/lib/kakaoShare';
import type { PlayerProfile } from '@/types/basecamp';
import type { BoardScopeId, TeamBoardPost } from '@/types/community';

interface FatherNoticeModalProps {
  player: PlayerProfile;
  onClose: () => void;
}

const TARGET_OPTIONS: { id: BoardScopeId; label: string }[] = [
  { id: 'all', label: '동부지역 전체 청년 · 봉사자' },
  ...TEAM_GROUPS.filter((t) => t.id !== 'priest').map((t) => ({
    id: t.id as BoardScopeId,
    label: `${t.emoji} ${t.name}`,
  })),
];

const BLESSING_PRESETS = [
  '“용기를 내어라. 내가 세상을 이겼다.” (요한 16,33)',
  '주님의 평화와 기쁨이 동부지역 모든 청년들과 함께하시길 빕니다. ✝️',
  '서로를 격려하며 한 걸음씩 나아가는 우리 모두를 축복합니다!',
];

export default function FatherNoticeModal({ player, onClose }: FatherNoticeModalProps) {
  const [notices, setNotices] = useState<TeamBoardPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Composer state
  const [title, setTitle] = useState('');
  const [targetLabel, setTargetLabel] = useState(TARGET_OPTIONS[0].label);
  const [content, setContent] = useState('');
  const [blessing, setBlessing] = useState(BLESSING_PRESETS[0]);
  const [pinned, setPinned] = useState(true);

  const [selectedNoticeId, setSelectedNoticeId] = useState<string | null>(null);
  const [shareFeedback, setShareFeedback] = useState<string>('');

  const fetchNotices = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/boards', { cache: 'no-store' });
      const data = (await res.json()) as { posts?: TeamBoardPost[] };
      const fatherOnly = (data.posts || []).filter(
        (p) => p.category === 'notice' && (p.teamId === 'priest' || p.author.includes('차풍'))
      );
      setNotices(fatherOnly);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const selectedNotice = useMemo(
    () => notices.find((n) => n.id === selectedNoticeId) ?? null,
    [notices, selectedNoticeId]
  );

  const liveKakaoPreview = useMemo(() => {
    if (selectedNotice) {
      return formatFatherNoticeForKakao({
        title: selectedNotice.title,
        targetLabel: '동부지역 전체 청년 · 봉사자',
        content: selectedNotice.content,
        blessing: BLESSING_PRESETS[0],
      });
    }
    return formatFatherNoticeForKakao({
      title: title.trim() || '(공지 제목을 입력해 주세요)',
      targetLabel,
      content: content.trim() || '전달하실 공지 내용을 입력하면 카카오톡 발송 문구가 자동 완성됩니다.',
      blessing,
    });
  }, [selectedNotice, title, targetLabel, content, blessing]);

  const triggerKakaoShare = async (msgTitle: string, text: string) => {
    const result = await shareOrCopyForKakao(msgTitle, text);
    if (result === 'shared') {
      setShareFeedback('카카오톡 공유 창이 열렸습니다!');
    } else if (result === 'copied') {
      setShareFeedback('카카오톡 공지 문구가 복사되었습니다! 단톡방에 바로 붙여넣기(Ctrl+V) 하세요.');
    } else {
      setShareFeedback('복사에 실패했습니다. 미리보기 텍스트를 직접 선택해 복사해 주세요.');
    }
    setTimeout(() => setShareFeedback(''), 4200);
  };

  const handlePublishNotice = async (e: React.FormEvent, alsoShareKakao = false) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    try {
      const composedBody = `${content.trim()}\n\n[대상: ${targetLabel}]\n${blessing.trim()}`;
      const res = await fetch('/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-post',
          teamId: 'priest',
          category: 'notice',
          title: title.trim(),
          content: composedBody,
          author: 'Fr. 차풍 요한드라살',
          authorParish: '동부지역 청년 사목',
          authorRole: '청년 사목',
          pinned,
        }),
      });
      const data = (await res.json()) as { post?: TeamBoardPost; posts?: TeamBoardPost[] };
      if (res.ok && data.posts) {
        const fatherOnly = data.posts.filter(
          (p) => p.category === 'notice' && (p.teamId === 'priest' || p.author.includes('차풍'))
        );
        setNotices(fatherOnly);

        const kakaoText = formatFatherNoticeForKakao({
          title: title.trim(),
          targetLabel,
          content: content.trim(),
          blessing,
        });

        if (alsoShareKakao) {
          await triggerKakaoShare(`[Fr. 차풍 요한드라살 공지] ${title.trim()}`, kakaoText);
        } else {
          setShareFeedback('집무실 공지 보드와 전체 공지사항에 등록되었습니다!');
          setTimeout(() => setShareFeedback(''), 3500);
        }

        setTitle('');
        setContent('');
        if (data.post) setSelectedNoticeId(data.post.id);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (postId: string) => {
    if (!window.confirm('이 공지를 삭제할까요?')) return;
    const res = await fetch('/api/boards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete-post', postId }),
    });
    if (res.ok) {
      setNotices((prev) => prev.filter((n) => n.id !== postId));
      if (selectedNoticeId === postId) setSelectedNoticeId(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 backdrop-blur-sm p-2.5 sm:p-4">
      <div className="w-full max-w-5xl rounded-3xl bg-[#FFFDF9] shadow-2xl border border-amber-300/80 overflow-hidden h-[90vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#292524] via-[#5C3A21] to-[#92400E] px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-3 py-0.5 rounded-full text-amber-200">
              <Megaphone className="w-3.5 h-3.5" />
              Fr. 차풍 요한드라살 · 집무실 공지
            </div>
            <h2 className="mt-1.5 text-lg sm:text-2xl font-extrabold">
              Fr. 차풍 요한드라살 공지 작성 & 카카오톡 발송
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition"
            aria-label="닫기"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
          {/* Left: Composer & Saved Father Notices */}
          <div className="lg:col-span-7 overflow-y-auto custom-scroll p-4 sm:p-6 space-y-5 bg-[#FAF8F4] border-r border-amber-200/60">
            {/* Composer Card */}
            <form
              onSubmit={(e) => handlePublishNotice(e, false)}
              className="rounded-3xl bg-white border border-amber-200 p-5 shadow-sm space-y-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-extrabold text-stone-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" />
                  신부님 새 공지 작성
                </h3>
                {selectedNoticeId && (
                  <button
                    type="button"
                    onClick={() => setSelectedNoticeId(null)}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 hover:underline"
                  >
                    <Plus className="w-3 h-3" /> 새 공지 미리보기 전환
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-bold text-stone-600 mb-1">
                    공지 대상
                  </label>
                  <select
                    value={targetLabel}
                    onChange={(e) => {
                      setSelectedNoticeId(null);
                      setTargetLabel(e.target.value);
                    }}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-stone-800"
                  >
                    {TARGET_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.label}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-end pb-1.5">
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pinned}
                      onChange={(e) => setPinned(e.target.checked)}
                      className="rounded accent-amber-600"
                    />
                    📌 공지사항 최상단에 중요 공지로 고정
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  공지 제목
                </label>
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={title}
                  onChange={(e) => {
                    setSelectedNoticeId(null);
                    setTitle(e.target.value);
                  }}
                  placeholder="예: [신부님 말씀] 이번 주 목요 청년 미사 및 팀별 모임 안내"
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  공지 내용
                </label>
                <textarea
                  required
                  rows={4}
                  value={content}
                  onChange={(e) => {
                    setSelectedNoticeId(null);
                    setContent(e.target.value);
                  }}
                  placeholder="청년들에게 전하실 말씀과 일정 안내를 입력해 주세요..."
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs sm:text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-stone-600 mb-1">
                  맺음 축복 문구
                </label>
                <div className="flex flex-wrap gap-1 mb-1.5">
                  {BLESSING_PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSelectedNoticeId(null);
                        setBlessing(preset);
                      }}
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold border transition ${
                        blessing === preset
                          ? 'bg-amber-100 border-amber-400 text-amber-900'
                          : 'bg-stone-50 border-stone-200 text-stone-500 hover:bg-stone-100'
                      }`}
                    >
                      축복 문구 {idx + 1}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={blessing}
                  onChange={(e) => {
                    setSelectedNoticeId(null);
                    setBlessing(e.target.value);
                  }}
                  className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs text-stone-700"
                />
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-stone-900 text-amber-200 text-xs font-extrabold hover:bg-stone-800 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {saving ? '등록 중...' : '공지 등록하기'}
                </button>
                <button
                  type="button"
                  disabled={saving || !title.trim() || !content.trim()}
                  onClick={(e) => handlePublishNotice(e, true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FEE500] hover:bg-[#FADA0A] text-[#191919] text-xs font-black shadow-sm disabled:opacity-45 transition"
                >
                  <MessageCircle className="w-4 h-4 fill-[#191919]" />
                  공지 등록 + 카카오톡 바로 보내기
                </button>
              </div>
            </form>

            {/* Published Father Notices List */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-extrabold text-stone-600 px-1">
                📜 등록된 Fr. 차풍 요한드라살 공지 ({notices.length})
              </h3>
              {loading ? (
                <div className="py-8 flex justify-center text-stone-400">
                  <Loader2 className="w-5 h-5 animate-spin" />
                </div>
              ) : notices.length === 0 ? (
                <div className="rounded-2xl bg-white border border-stone-200 p-5 text-center text-xs text-stone-500">
                  아직 등록된 공지가 없습니다. 위 양식에서 첫 공지를 작성해 보세요!
                </div>
              ) : (
                notices.map((n) => {
                  const active = selectedNoticeId === n.id;
                  return (
                    <div
                      key={n.id}
                      onClick={() => setSelectedNoticeId(n.id)}
                      className={`cursor-pointer rounded-2xl p-4 border transition ${
                        active
                          ? 'bg-amber-50 border-amber-400 shadow-sm'
                          : 'bg-white border-stone-200 hover:border-amber-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            {n.pinned && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-amber-600 text-white text-[10px] font-bold">
                                <Pin className="w-2.5 h-2.5" /> 중요
                              </span>
                            )}
                            <span className="text-[10px] text-stone-400 font-semibold">
                              {n.createdAt}
                            </span>
                          </div>
                          <h4 className="mt-1 text-sm font-extrabold text-stone-900">{n.title}</h4>
                          <p className="mt-1 text-xs text-stone-600 whitespace-pre-wrap line-clamp-3">
                            {n.content}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(n.id);
                          }}
                          className="p-1.5 rounded-lg text-stone-400 hover:bg-rose-50 hover:text-rose-600 shrink-0"
                          title="삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Right: Live KakaoTalk Notice Preview & 1-Click Share */}
          <div className="lg:col-span-5 bg-[#BACEE0]/45 p-5 flex flex-col justify-between gap-4 overflow-y-auto custom-scroll">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FEE500] text-[#191919] text-xs font-black shadow-sm">
                  <MessageCircle className="w-3.5 h-3.5 fill-[#191919]" />
                  카카오톡 공지 발송 미리보기
                </span>
                <span className="text-[11px] font-bold text-stone-600">
                  {selectedNotice ? '선택한 공지' : '작성 중인 공지'}
                </span>
              </div>

              {/* Kakao Chat Bubble Preview */}
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-stone-900 text-amber-200 flex items-center justify-center text-sm font-black shrink-0 shadow">
                  ✝️
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] font-extrabold text-stone-700 mb-1">
                    Fr. 차풍 요한드라살
                  </div>
                  <div className="rounded-2xl rounded-tl-sm bg-white p-4 shadow-md border border-stone-200/70 text-xs text-stone-800 whitespace-pre-wrap leading-relaxed font-medium">
                    {liveKakaoPreview}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              {shareFeedback && (
                <div className="rounded-2xl bg-emerald-600 text-white px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 shadow animate-fade-in-up">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{shareFeedback}</span>
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  triggerKakaoShare(
                    `[WYD 2027 · Fr. 차풍 요한드라살 공지] ${selectedNotice?.title || title || '공지'}`,
                    liveKakaoPreview
                  )
                }
                className="w-full py-3.5 rounded-2xl bg-[#FEE500] hover:bg-[#FADA0A] text-[#191919] text-sm font-black shadow-lg transition flex items-center justify-center gap-2"
              >
                <Share2 className="w-4 h-4" />
                카카오톡으로 공지 보내기 / 문구 복사
              </button>

              <p className="text-[11px] text-stone-600 text-center leading-relaxed">
                모바일에서는 카카오톡 공유 창이 바로 열리고,<br />
                PC에서는 단톡방에 붙여넣기(Ctrl+V)할 수 있게 자동 복사됩니다.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
