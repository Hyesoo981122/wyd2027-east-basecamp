'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Loader2,
  Plus,
  Sparkles,
  ThumbsUp,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import type { PlayerProfile } from '@/types/basecamp';
import type {
  DevRequestCategory,
  DevRequestItem,
  DevRequestStatus,
} from '@/types/community';

interface DevRequestsModalProps {
  player: PlayerProfile;
  onClose: () => void;
}

const CATEGORIES: DevRequestCategory[] = ['기능 추가', '디자인 개선', '버그 수정', '아이디어'];

const STATUS_STYLE: Record<
  DevRequestStatus,
  { badge: string; dot: string; label: string }
> = {
  접수됨: {
    badge: 'bg-amber-100 text-amber-800 border-amber-200',
    dot: 'bg-amber-500',
    label: '접수됨',
  },
  '개발 중': {
    badge: 'bg-blue-100 text-blue-800 border-blue-200',
    dot: 'bg-blue-500',
    label: '개발 중',
  },
  완료됨: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    dot: 'bg-emerald-500',
    label: '완료됨',
  },
};

export default function DevRequestsModal({ player, onClose }: DevRequestsModalProps) {
  const [items, setItems] = useState<DevRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusFilter, setStatusFilter] = useState<'전체' | DevRequestStatus>('전체');
  const [showForm, setShowForm] = useState(false);

  const [category, setCategory] = useState<DevRequestCategory>('기능 추가');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [votedIds, setVotedIds] = useState<Set<string>>(new Set());

  const displayName = player.baptismalName
    ? `${player.nickname} · ${player.baptismalName}`
    : player.nickname || '동부청년';

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/dev-requests', { cache: 'no-store' });
        const data = (await res.json()) as { requests?: DevRequestItem[] };
        setItems(data.requests || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const counts = useMemo(() => {
    return {
      all: items.length,
      접수됨: items.filter((i) => i.status === '접수됨').length,
      '개발 중': items.filter((i) => i.status === '개발 중').length,
      완료됨: items.filter((i) => i.status === '완료됨').length,
    };
  }, [items]);

  const filtered = useMemo(() => {
    if (statusFilter === '전체') return items;
    return items.filter((i) => i.status === statusFilter);
  }, [items, statusFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/dev-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          category,
          title: title.trim(),
          description: description.trim(),
          author: displayName,
          authorRole: player.role,
        }),
      });
      const data = (await res.json()) as { requests?: DevRequestItem[] };
      if (res.ok && data.requests) {
        setItems(data.requests);
        setTitle('');
        setDescription('');
        setShowForm(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleVote = async (id: string) => {
    if (votedIds.has(id)) return;
    setVotedIds((prev) => new Set(prev).add(id));
    const res = await fetch('/api/dev-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'vote', id }),
    });
    const data = (await res.json()) as { requests?: DevRequestItem[] };
    if (res.ok && data.requests) setItems(data.requests);
  };

  const handleCycleStatus = async (id: string) => {
    const res = await fetch('/api/dev-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'cycle-status', id }),
    });
    const data = (await res.json()) as { requests?: DevRequestItem[] };
    if (res.ok && data.requests) setItems(data.requests);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('이 개발 요청사항을 삭제할까요?')) return;
    const res = await fetch('/api/dev-requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', id }),
    });
    const data = (await res.json()) as { requests?: DevRequestItem[] };
    if (res.ok && data.requests) setItems(data.requests);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-sm p-2.5 sm:p-4">
      <div className="w-full max-w-4xl rounded-3xl bg-[#FFFDF9] shadow-2xl border border-amber-200/80 overflow-hidden h-[88vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#1E293B] via-[#334155] to-[#0F766E] px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-3 py-0.5 rounded-full text-teal-200">
              <Wrench className="w-3.5 h-3.5" />
              WYD 2027 베이스캠프 · DEV ROADMAP
            </div>
            <h2 className="mt-1.5 text-lg sm:text-2xl font-extrabold">
              개발 요청사항 & 업데이트 현황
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

        {/* Status Summary & Filter Strip */}
        <div className="px-5 py-3 bg-white border-b border-stone-200 flex items-center justify-between gap-2 flex-wrap shrink-0">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(['전체', '접수됨', '개발 중', '완료됨'] as const).map((st) => {
              const active = statusFilter === st;
              const count = st === '전체' ? counts.all : counts[st];
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition flex items-center gap-1.5 ${
                    active
                      ? 'bg-stone-900 text-amber-200 shadow-sm'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  <span>{st}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      active ? 'bg-white/20 text-white' : 'bg-white text-stone-500'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-extrabold shadow-sm transition"
          >
            <Plus className="w-4 h-4" />
            {showForm ? '작성 닫기' : '새 개발 요청 등록'}
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6 space-y-4 bg-[#FAF8F4]">
          {/* New Request Form */}
          {showForm && (
            <form
              onSubmit={handleCreate}
              className="rounded-3xl bg-white border border-teal-200 p-5 shadow-sm space-y-3.5 animate-fade-in-up"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-extrabold text-stone-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-teal-600" />
                  베이스캠프에 추가·개선하고 싶은 기능을 알려 주세요
                </h3>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`px-3 py-1 rounded-full text-xs font-bold border transition ${
                      category === cat
                        ? 'bg-teal-700 text-white border-teal-700'
                        : 'bg-stone-50 text-stone-600 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <input
                type="text"
                required
                maxLength={80}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="요청 제목 (예: 전례팀 성가 악보 PDF 다운로드 기능 추가)"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />

              <textarea
                required
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="어떤 상황에서 필요한 기능인지, 원하시는 동작을 편하게 적어 주세요..."
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs sm:text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
              />

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-stone-500">
                  요청자: <strong>{displayName}</strong> ({player.role})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-stone-500 hover:bg-stone-100"
                  >
                    취소
                  </button>
                  <button
                    type="submit"
                    disabled={saving}
                    className="px-5 py-2 rounded-xl bg-stone-900 text-amber-200 text-xs font-extrabold hover:bg-stone-800 disabled:opacity-50"
                  >
                    {saving ? '등록 중...' : '개발 요청 올리기'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Request Cards */}
          {loading ? (
            <div className="py-16 flex justify-center text-stone-400">
              <Loader2 className="w-6 h-6 animate-spin" />
            </div>
          ) : filtered.length === 0 ? (
            <div className="py-16 text-center rounded-3xl bg-white border border-stone-200 p-6">
              <p className="text-sm font-bold text-stone-600">
                해당 상태의 개발 요청사항이 아직 없어요.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filtered.map((item) => {
                const st = STATUS_STYLE[item.status] || STATUS_STYLE['접수됨'];
                const voted = votedIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className="rounded-3xl bg-white border border-stone-200/90 p-4 sm:p-5 shadow-sm hover:border-teal-300 transition flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <button
                          type="button"
                          onClick={() => handleCycleStatus(item.id)}
                          title="클릭하여 진행 상태 변경 (접수됨 → 개발 중 → 완료됨)"
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border transition hover:opacity-80 ${st.badge}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                          {st.label}
                        </button>
                        <span className="px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 text-[11px] font-bold">
                          {item.category}
                        </span>
                        <span className="text-[11px] text-stone-400 flex items-center gap-1">
                          {item.status === '완료됨' ? (
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          {item.createdAt}
                        </span>
                      </div>

                      <h4 className="text-sm sm:text-base font-extrabold text-stone-900">
                        {item.title}
                      </h4>
                      <p className="text-xs sm:text-sm text-stone-600 leading-relaxed whitespace-pre-wrap">
                        {item.description}
                      </p>
                      <p className="text-[11px] text-stone-400 font-semibold pt-0.5">
                        ✍️ {item.author} ({item.authorRole})
                      </p>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleVote(item.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-2xl text-xs font-extrabold border transition ${
                          voted
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-teal-50 hover:border-teal-300'
                        }`}
                        title="공감하기"
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span>{item.votes || 0}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded-xl text-stone-400 hover:bg-rose-50 hover:text-rose-600 transition"
                        title="삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <p className="text-[11px] text-stone-400 text-center pt-1">
            💡 각 요청 카드의 상태 배지(접수됨 · 개발 중 · 완료됨)를 클릭하면 진행 상태를 바로 전환할 수 있습니다.
          </p>
        </div>
      </div>
    </div>
  );
}
