'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Globe2,
  KeyRound,
  Loader2,
  Lock,
  MailQuestion,
  Plus,
  Send,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import type { PlayerProfile } from '@/types/basecamp';
import type { InquiryCategory, InquiryPost } from '@/types/community';

interface InquiryBoardModalProps {
  player: PlayerProfile;
  onClose: () => void;
}

type InquiryListItem = InquiryPost & { replyCount?: number };

const CATEGORIES: InquiryCategory[] = ['문의', '건의', '칭찬·응원', '기타'];

export default function InquiryBoardModal({ player, onClose }: InquiryBoardModalProps) {
  const [items, setItems] = useState<InquiryListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'public' | 'private'>('all');
  const [isWriting, setIsWriting] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Unlocked private posts stored in component session memory
  const [unlockedMap, setUnlockedMap] = useState<Record<string, InquiryPost>>({});
  const [unlockInput, setUnlockInput] = useState('');
  const [unlockError, setUnlockError] = useState('');

  // Composer State
  const [category, setCategory] = useState<InquiryCategory>('문의');
  const [isPrivate, setIsPrivate] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [formError, setFormError] = useState('');

  // Reply State
  const [replyText, setReplyText] = useState('');

  const displayName = player.baptismalName
    ? `${player.nickname} · ${player.baptismalName}`
    : player.nickname || '동부청년';

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/inquiries', { cache: 'no-store' });
      const data = (await res.json()) as { inquiries?: InquiryListItem[] };
      setItems(data.inquiries || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInquiries();
  }, []);

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (visibilityFilter === 'public') return !item.isPrivate;
      if (visibilityFilter === 'private') return item.isPrivate;
      return true;
    });
  }, [items, visibilityFilter]);

  const rawSelected = items.find((i) => i.id === selectedId) ?? null;
  const activePost: InquiryListItem | null =
    rawSelected && rawSelected.isPrivate && unlockedMap[rawSelected.id]
      ? unlockedMap[rawSelected.id]
      : rawSelected;
  const isLockedView = Boolean(
    rawSelected && rawSelected.isPrivate && !unlockedMap[rawSelected.id]
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!title.trim() || !content.trim()) {
      setFormError('제목과 내용을 입력해 주세요.');
      return;
    }
    if (isPrivate && passcode.trim().length < 2) {
      setFormError('비공개 글 열람용 비밀번호(2~8자)를 입력해 주세요.');
      return;
    }

    setSaving(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          category,
          title: title.trim(),
          content: content.trim(),
          isPrivate,
          passcode: isPrivate ? passcode.trim() : undefined,
          author: anonymous ? '익명' : displayName,
          authorParish: anonymous ? '동부지역' : player.parish,
          authorRole: anonymous ? '청년' : player.role,
        }),
      });
      const data = (await res.json()) as {
        created?: InquiryPost;
        inquiries?: InquiryListItem[];
        error?: string;
      };
      if (!res.ok) {
        setFormError(data.error || '등록에 실패했습니다.');
        return;
      }
      setItems(data.inquiries || []);
      if (data.created) {
        if (data.created.isPrivate) {
          setUnlockedMap((prev) => ({ ...prev, [data.created!.id]: data.created! }));
        }
        setSelectedId(data.created.id);
      }
      setTitle('');
      setContent('');
      setPasscode('');
      setIsPrivate(false);
      setIsWriting(false);
    } finally {
      setSaving(false);
    }
  };

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawSelected || !unlockInput.trim()) return;
    setSaving(true);
    setUnlockError('');
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'unlock',
          postId: rawSelected.id,
          passcode: unlockInput.trim(),
        }),
      });
      const data = (await res.json()) as { unlocked?: InquiryPost; error?: string };
      if (!res.ok || !data.unlocked) {
        setUnlockError(data.error || '비밀번호가 일치하지 않습니다.');
        return;
      }
      setUnlockedMap((prev) => ({ ...prev, [data.unlocked!.id]: data.unlocked! }));
      setUnlockInput('');
    } finally {
      setSaving(false);
    }
  };

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost || !replyText.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'reply',
          postId: activePost.id,
          content: replyText.trim(),
          author: displayName,
          authorRole: player.role,
        }),
      });
      const data = (await res.json()) as {
        updated?: InquiryPost;
        inquiries?: InquiryListItem[];
      };
      if (res.ok) {
        if (data.inquiries) setItems(data.inquiries);
        if (data.updated && data.updated.isPrivate) {
          setUnlockedMap((prev) => ({ ...prev, [data.updated!.id]: data.updated! }));
        }
        setReplyText('');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (postId: string) => {
    if (!window.confirm('이 문의/건의 글을 삭제할까요?')) return;
    setSaving(true);
    try {
      const res = await fetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', postId }),
      });
      const data = (await res.json()) as { inquiries?: InquiryListItem[] };
      if (res.ok && data.inquiries) {
        setItems(data.inquiries);
        if (selectedId === postId) setSelectedId(null);
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-sm p-2 sm:p-4">
      <div className="w-full max-w-5xl rounded-3xl bg-[#FFFDF9] shadow-2xl border border-amber-200/80 overflow-hidden h-[90vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#7C2D12] via-[#B45309] to-[#D97706] px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-3 py-0.5 rounded-full text-amber-100">
              <MailQuestion className="w-3.5 h-3.5" />
              WYD 2027 동부지역 소통함
            </div>
            <h2 className="mt-1.5 text-lg sm:text-2xl font-extrabold">
              문의 · 건의 게시판 (공개 &amp; 비공개 선택 작성)
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter & Write Bar */}
        <div className="px-4 sm:px-6 py-3 bg-white border-b border-amber-200/70 flex items-center justify-between gap-2 flex-wrap shrink-0">
          <div className="flex items-center gap-1.5">
            {[
              { id: 'all', label: `전체 (${items.length})` },
              {
                id: 'public',
                label: `🌐 공개 (${items.filter((i) => !i.isPrivate).length})`,
              },
              {
                id: 'private',
                label: `🔒 비공개 (${items.filter((i) => i.isPrivate).length})`,
              },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setVisibilityFilter(f.id as 'all' | 'public' | 'private')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  visibilityFilter === f.id
                    ? 'bg-stone-900 text-amber-200 shadow'
                    : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setIsWriting(true);
              setSelectedId(null);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#D9533F] text-white text-xs font-extrabold hover:brightness-105 shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            문의 · 건의 작성하기
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden bg-[#FAF6EE]">
          {/* List Column */}
          <div
            className={`${
              isWriting || rawSelected ? 'hidden md:flex md:w-[340px]' : 'flex-1'
            } flex-col border-r border-amber-200/70 bg-white overflow-y-auto custom-scroll p-3.5 space-y-2`}
          >
            {loading ? (
              <div className="py-12 flex justify-center text-stone-400">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="py-14 text-center text-xs text-stone-500">
                아직 등록된 문의나 건의가 없습니다.
              </div>
            ) : (
              filteredItems.map((item) => {
                const active = selectedId === item.id && !isWriting;
                const replyCnt =
                  typeof item.replyCount === 'number'
                    ? item.replyCount
                    : item.replies?.length || 0;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setIsWriting(false);
                      setSelectedId(item.id);
                      setUnlockError('');
                      setUnlockInput('');
                    }}
                    className={`w-full text-left rounded-2xl p-3.5 border transition ${
                      active
                        ? 'bg-stone-900 text-white border-stone-900 shadow-md'
                        : 'bg-[#FFFDF9] border-stone-200 hover:border-amber-400 text-stone-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          item.isPrivate
                            ? 'bg-amber-500/20 text-amber-600'
                            : 'bg-emerald-500/15 text-emerald-700'
                        }`}
                      >
                        {item.isPrivate ? '🔒 비공개' : '🌐 공개'}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[10px] font-bold">
                        {item.category}
                      </span>
                      <span
                        className={`ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          replyCnt > 0
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-stone-100 text-stone-400'
                        }`}
                      >
                        {replyCnt > 0 ? `답변 ${replyCnt}` : '대기중'}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-xs sm:text-sm font-extrabold line-clamp-2">
                      {item.isPrivate && unlockedMap[item.id]
                        ? `🔓 ${unlockedMap[item.id].title}`
                        : item.title}
                    </h4>
                    <div
                      className={`mt-2 flex items-center justify-between text-[10px] ${
                        active ? 'text-stone-300' : 'text-stone-400'
                      }`}
                    >
                      <span>
                        {item.author} ({item.authorParish})
                      </span>
                      <span>{item.createdAt}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Detail or Composer Pane */}
          {(isWriting || rawSelected) && (
            <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6">
              {isWriting ? (
                <form
                  onSubmit={handleCreate}
                  className="rounded-3xl bg-white border border-amber-200/80 p-5 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-stone-100 pb-3">
                    <h3 className="text-base font-extrabold text-stone-900">
                      📮 문의 · 건의 작성
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsWriting(false)}
                      className="text-xs font-bold text-stone-400 hover:text-stone-700"
                    >
                      목록으로
                    </button>
                  </div>

                  {/* Public vs Private Toggle */}
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      공개 설정
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setIsPrivate(false)}
                        className={`rounded-2xl p-3 border text-left transition flex items-center gap-2.5 ${
                          !isPrivate
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-950 shadow-sm'
                            : 'bg-stone-50 border-stone-200 text-stone-600'
                        }`}
                      >
                        <Globe2 className="w-5 h-5 text-emerald-600 shrink-0" />
                        <div>
                          <div className="text-xs font-extrabold">공개 작성</div>
                          <div className="text-[10px] opacity-75">모두가 보고 공감·답변 가능</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsPrivate(true)}
                        className={`rounded-2xl p-3 border text-left transition flex items-center gap-2.5 ${
                          isPrivate
                            ? 'bg-amber-50 border-amber-500 text-amber-950 shadow-sm'
                            : 'bg-stone-50 border-stone-200 text-stone-600'
                        }`}
                      >
                        <Lock className="w-5 h-5 text-amber-600 shrink-0" />
                        <div>
                          <div className="text-xs font-extrabold">비공개 (비밀글)</div>
                          <div className="text-[10px] opacity-75">작성자·운영진만 열람 가능</div>
                        </div>
                      </button>
                    </div>
                  </div>

                  {/* Category & Optional Passcode */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      {CATEGORIES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setCategory(c)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                            category === c
                              ? 'bg-stone-900 text-white border-stone-900'
                              : 'bg-white text-stone-600 border-stone-200'
                          }`}
                        >
                          {c}
                        </button>
                      ))}
                    </div>

                    <label className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold text-stone-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={anonymous}
                        onChange={(e) => setAnonymous(e.target.checked)}
                        className="rounded accent-amber-600"
                      />
                      익명으로 남기기
                    </label>
                  </div>

                  {isPrivate && (
                    <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3.5 space-y-1.5">
                      <label className="flex items-center gap-1.5 text-xs font-extrabold text-amber-950">
                        <KeyRound className="w-3.5 h-3.5 text-amber-600" />
                        비공개 글 열람 비밀번호 설정 (2~8자)
                      </label>
                      <input
                        type="password"
                        maxLength={8}
                        value={passcode}
                        onChange={(e) => setPasscode(e.target.value)}
                        placeholder="예: 1234 (본인 확인 및 답변 열람용)"
                        className="w-full sm:w-64 rounded-xl border border-amber-300 bg-white px-3 py-2 text-xs text-stone-900"
                      />
                      <p className="text-[11px] text-amber-800">
                        * 지도 신부님과 대표단은 운영진 코드로 비공개 건의도 안전하게 확인·답변할 수 있습니다.
                      </p>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">제목</label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="문의하거나 건의하고 싶은 제목을 적어주세요"
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">내용</label>
                    <textarea
                      required
                      rows={5}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="자유롭게 의견을 남겨 주세요..."
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>

                  {formError && <p className="text-xs font-bold text-rose-600">⚠️ {formError}</p>}

                  <div className="flex justify-end gap-2 pt-2 border-t border-stone-100">
                    <button
                      type="button"
                      onClick={() => setIsWriting(false)}
                      className="px-4 py-2 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-5 py-2 rounded-xl bg-stone-900 text-amber-200 text-xs font-extrabold hover:bg-stone-800 disabled:opacity-50"
                    >
                      {saving ? '등록 중...' : isPrivate ? '🔒 비공개로 등록' : '🌐 공개로 등록'}
                    </button>
                  </div>
                </form>
              ) : isLockedView && rawSelected ? (
                <div className="rounded-3xl bg-white border border-amber-200 p-8 text-center shadow-sm max-w-md mx-auto mt-6 space-y-4">
                  <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                    <Lock className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-stone-900">
                      비공개 문의 · 건의입니다
                    </h3>
                    <p className="mt-1 text-xs text-stone-500">
                      작성 시 설정한 비밀번호 또는 운영진 열람 코드를 입력하면 내용을 확인하고 답변할 수 있습니다.
                    </p>
                  </div>
                  <form onSubmit={handleUnlock} className="space-y-2.5">
                    <input
                      type="password"
                      value={unlockInput}
                      onChange={(e) => setUnlockInput(e.target.value)}
                      placeholder="비밀번호 또는 운영진 코드 입력"
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-center text-sm font-bold text-stone-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                    {unlockError && (
                      <p className="text-xs font-bold text-rose-600">⚠️ {unlockError}</p>
                    )}
                    <button
                      type="submit"
                      disabled={saving}
                      className="w-full py-2.5 rounded-xl bg-stone-900 text-amber-200 text-xs font-extrabold inline-flex items-center justify-center gap-1.5"
                    >
                      <Unlock className="w-3.5 h-3.5" />
                      내용 열람하기
                    </button>
                  </form>
                </div>
              ) : (
                activePost && (
                  <div className="space-y-4">
                    <div className="rounded-3xl bg-white border border-amber-200/80 p-5 shadow-sm space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setSelectedId(null)}
                              className="md:hidden text-xs font-bold text-amber-700 mr-1"
                            >
                              ← 목록
                            </button>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                activePost.isPrivate
                                  ? 'bg-amber-100 text-amber-800'
                                  : 'bg-emerald-100 text-emerald-800'
                              }`}
                            >
                              {activePost.isPrivate ? '🔒 비공개 글' : '🌐 공개 글'}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[11px] font-bold">
                              {activePost.category}
                            </span>
                          </div>
                          <h3 className="mt-2 text-lg font-extrabold text-stone-900">
                            {activePost.title}
                          </h3>
                          <p className="text-xs text-stone-500 mt-0.5">
                            작성: <strong>{activePost.author}</strong> ({activePost.authorParish} ·{' '}
                            {activePost.authorRole}) · {activePost.createdAt}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDelete(activePost.id)}
                          title="삭제"
                          className="p-2 rounded-xl bg-stone-100 text-stone-500 hover:bg-rose-100 hover:text-rose-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="pt-2 border-t border-stone-100 text-sm text-stone-800 whitespace-pre-wrap leading-relaxed">
                        {activePost.content}
                      </div>
                    </div>

                    {/* Replies */}
                    <div className="rounded-3xl bg-white border border-amber-200/80 p-4 shadow-sm space-y-3">
                      <h4 className="text-xs font-extrabold text-stone-700">
                        💬 답변 및 의견 ({activePost.replies?.length || 0})
                      </h4>
                      <div className="space-y-2">
                        {(activePost.replies || []).map((rep) => (
                          <div
                            key={rep.id}
                            className="rounded-2xl bg-[#FAF6EE] border border-amber-200/60 px-3.5 py-2.5"
                          >
                            <div className="flex items-center justify-between text-[11px] text-stone-500">
                              <span className="font-extrabold text-stone-900">
                                {rep.author} ({rep.authorRole})
                              </span>
                              <span>{rep.createdAt}</span>
                            </div>
                            <p className="mt-1 text-xs text-stone-700 whitespace-pre-wrap">
                              {rep.content}
                            </p>
                          </div>
                        ))}
                      </div>
                      <form onSubmit={handleReply} className="flex gap-2">
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="답변이나 공감 댓글을 남겨 주세요..."
                          className="flex-1 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                        />
                        <button
                          type="submit"
                          disabled={saving || !replyText.trim()}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-stone-900 text-amber-200 text-xs font-bold disabled:opacity-40"
                        >
                          <Send className="w-3.5 h-3.5" />
                          등록
                        </button>
                      </form>
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
