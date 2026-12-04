'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  ClipboardEdit,
  Loader2,
  MapPin,
  Megaphone,
  MessageCircle,
  MessageSquareText,
  Pin,
  Plus,
  Send,
  Share2,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { NPC_AGENTS, TEAM_GROUPS } from '@/data/eastRegionConfig';
import { formatMinutesForKakao, shareOrCopyForKakao } from '@/lib/kakaoShare';
import type { PlayerProfile } from '@/types/basecamp';
import type { BoardCategory, BoardScopeId, TeamBoardPost } from '@/types/community';

interface TeamWorkspaceModalProps {
  initialCategory: BoardCategory;
  initialTeamId?: BoardScopeId;
  player: PlayerProfile;
  onClose: () => void;
}

const CATEGORY_META: Record<
  BoardCategory,
  { label: string; icon: React.ReactNode; writeLabel: string; accent: string }
> = {
  notice: {
    label: '공지사항',
    icon: <Megaphone className="w-3.5 h-3.5" />,
    writeLabel: '새 공지 작성',
    accent: '#F59E0B',
  },
  minutes: {
    label: '회의록',
    icon: <ClipboardEdit className="w-3.5 h-3.5" />,
    writeLabel: '회의록 작성',
    accent: '#2563EB',
  },
  board: {
    label: '게시판',
    icon: <MessageSquareText className="w-3.5 h-3.5" />,
    writeLabel: '새 글 쓰기',
    accent: '#7C3AED',
  },
};

function getTeamLabel(teamId: BoardScopeId): string {
  if (teamId === 'all') return '전체 공용';
  return TEAM_GROUPS.find((t) => t.id === teamId)?.name || teamId;
}

function getTeamColor(teamId: BoardScopeId): string {
  if (teamId === 'all') return '#0F172A';
  return TEAM_GROUPS.find((t) => t.id === teamId)?.color || '#334155';
}

export default function TeamWorkspaceModal({
  initialCategory,
  initialTeamId = 'all',
  player,
  onClose,
}: TeamWorkspaceModalProps) {
  const [teamFilter, setTeamFilter] = useState<BoardScopeId>(initialTeamId);
  const [category, setCategory] = useState<BoardCategory>(initialCategory);
  const [posts, setPosts] = useState<TeamBoardPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [isWriting, setIsWriting] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [showKakaoSummary, setShowKakaoSummary] = useState(false);
  const [kakaoFeedback, setKakaoFeedback] = useState('');

  // Composer Fields
  const [formTeamId, setFormTeamId] = useState<BoardScopeId>(initialTeamId);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [pinned, setPinned] = useState(false);
  const [meetingDate, setMeetingDate] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(
      d.getDate()
    ).padStart(2, '0')} 20:00`;
  });
  const [meetingPlace, setMeetingPlace] = useState('');
  const [attendees, setAttendees] = useState('');
  const [decisions, setDecisions] = useState('');
  const [actionItems, setActionItems] = useState('');

  const displayName = player.baptismalName
    ? `${player.nickname} · ${player.baptismalName}`
    : player.nickname || '동부청년';

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/boards', { cache: 'no-store' });
      const data = (await res.json()) as { posts?: TeamBoardPost[] };
      setPosts(data.posts || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  const filteredPosts = useMemo(() => {
    const list = posts.filter((p) => {
      if (p.category !== category) return false;
      if (teamFilter === 'all') return true;
      return p.teamId === teamFilter || p.teamId === 'all';
    });
    return [...list].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [posts, category, teamFilter]);

  const selectedPost = useMemo(
    () => posts.find((p) => p.id === selectedPostId) ?? null,
    [posts, selectedPostId]
  );

  const handleAutofillAttendees = (targetTeam: BoardScopeId) => {
    const members =
      targetTeam === 'all'
        ? NPC_AGENTS.map((n) => n.name)
        : NPC_AGENTS.filter((n) => n.teamId === targetTeam).map((n) => n.name);
    setAttendees(members.join(', '));
  };

  const handleOpenComposer = () => {
    setFormTeamId(teamFilter);
    setIsWriting(true);
    setSelectedPostId(null);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-post',
          teamId: formTeamId,
          category,
          title: title.trim(),
          content: content.trim(),
          author: displayName,
          authorParish: player.parish,
          authorRole: player.role,
          pinned: category === 'notice' ? pinned : false,
          meetingDate: category === 'minutes' ? meetingDate.trim() : undefined,
          meetingPlace: category === 'minutes' ? meetingPlace.trim() : undefined,
          attendees: category === 'minutes' ? attendees.trim() : undefined,
          decisions: category === 'minutes' ? decisions.trim() : undefined,
          actionItems: category === 'minutes' ? actionItems.trim() : undefined,
        }),
      });
      const data = (await res.json()) as { post?: TeamBoardPost; posts?: TeamBoardPost[] };
      if (res.ok && data.posts) {
        setPosts(data.posts);
        setTitle('');
        setContent('');
        setPinned(false);
        setMeetingPlace('');
        setAttendees('');
        setDecisions('');
        setActionItems('');
        setIsWriting(false);
        if (data.post) {
          setSelectedPostId(data.post.id);
          setShowKakaoSummary(data.post.category === 'minutes');
        }
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPost || !commentText.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'add-comment',
          postId: selectedPost.id,
          content: commentText.trim(),
          author: displayName,
          parish: player.parish,
        }),
      });
      const data = (await res.json()) as { posts?: TeamBoardPost[] };
      if (res.ok && data.posts) {
        setPosts(data.posts);
        setCommentText('');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!window.confirm('이 게시글을 삭제할까요?')) return;
    setSaving(true);
    try {
      const res = await fetch('/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete-post', postId }),
      });
      const data = (await res.json()) as { posts?: TeamBoardPost[] };
      if (res.ok && data.posts) {
        setPosts(data.posts);
        if (selectedPostId === postId) setSelectedPostId(null);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (postId: string) => {
    const res = await fetch('/api/boards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle-pin', postId }),
    });
    const data = (await res.json()) as { posts?: TeamBoardPost[] };
    if (res.ok && data.posts) setPosts(data.posts);
  };

  const handleShareMinutesKakao = async (post: TeamBoardPost) => {
    const teamLabel = getTeamLabel(post.teamId);
    const summaryText = formatMinutesForKakao(post, teamLabel);
    const result = await shareOrCopyForKakao(`[${teamLabel} 회의 요약] ${post.title}`, summaryText);
    if (result === 'shared') {
      setKakaoFeedback('카카오톡 공유 창이 열렸습니다!');
    } else if (result === 'copied') {
      setKakaoFeedback('불참자 공유용 핵심 요약이 복사되었습니다! 카톡방에 바로 붙여넣으세요.');
    } else {
      setKakaoFeedback('복사에 실패했습니다. 아래 요약문을 직접 선택해 복사해 주세요.');
    }
    setTimeout(() => setKakaoFeedback(''), 4200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-2 sm:p-4">
      <div className="w-full max-w-5xl rounded-3xl bg-white shadow-2xl border border-white/80 overflow-hidden h-[90vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0F172A] via-[#1E3A8A] to-[#2563EB] px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-3 py-0.5 rounded-full text-amber-300">
              <ClipboardEdit className="w-3.5 h-3.5" />
              WYD 2027 동부지역 팀 워크스페이스
            </div>
            <h2 className="mt-1.5 text-lg sm:text-2xl font-extrabold">
              팀별 공지사항 · 회의록 · 자유 게시판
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

        {/* Team Filter Strip */}
        <div className="px-4 sm:px-6 py-2.5 bg-slate-900 border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => {
              setTeamFilter('all');
              setSelectedPostId(null);
            }}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
              teamFilter === 'all'
                ? 'bg-amber-400 text-slate-900 shadow'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            🌐 전체 보기
          </button>
          {TEAM_GROUPS.map((team) => {
            const active = teamFilter === team.id;
            return (
              <button
                key={team.id}
                type="button"
                onClick={() => {
                  setTeamFilter(team.id);
                  setSelectedPostId(null);
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition flex items-center gap-1 ${
                  active
                    ? 'text-white shadow'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                }`}
                style={active ? { backgroundColor: team.color } : undefined}
              >
                <span>{team.emoji}</span>
                <span>{team.name}</span>
              </button>
            );
          })}
        </div>

        {/* Category Tabs + Write CTA */}
        <div className="px-4 sm:px-6 py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-2 flex-wrap shrink-0">
          <div className="flex items-center gap-1.5">
            {(['notice', 'minutes', 'board'] as BoardCategory[]).map((cat) => {
              const meta = CATEGORY_META[cat];
              const active = category === cat;
              const count = posts.filter(
                (p) =>
                  p.category === cat &&
                  (teamFilter === 'all' || p.teamId === teamFilter || p.teamId === 'all')
              ).length;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    setCategory(cat);
                    setIsWriting(false);
                    setSelectedPostId(null);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-extrabold transition ${
                    active
                      ? 'text-white shadow'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                  style={active ? { backgroundColor: meta.accent } : undefined}
                >
                  {meta.icon}
                  <span>{meta.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      active ? 'bg-white/25 text-white' : 'bg-white text-slate-500'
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
            onClick={handleOpenComposer}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold hover:bg-slate-800 transition shadow-sm"
          >
            <Plus className="w-4 h-4 text-amber-300" />
            {CATEGORY_META[category].writeLabel}
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden bg-[#FAF8F4]">
          {/* Post List Column */}
          <div
            className={`${
              selectedPost || isWriting ? 'hidden md:flex md:w-[340px]' : 'flex-1'
            } flex-col border-r border-slate-200 bg-white overflow-y-auto custom-scroll p-3.5 space-y-2`}
          >
            {loading ? (
              <div className="py-12 flex justify-center text-slate-400">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="py-14 text-center space-y-2">
                <p className="text-sm font-bold text-slate-600">
                  아직 등록된 {CATEGORY_META[category].label}이 없어요.
                </p>
                <button
                  type="button"
                  onClick={handleOpenComposer}
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold"
                >
                  <Plus className="w-3.5 h-3.5" /> 첫 번째 {CATEGORY_META[category].label} 작성하기
                </button>
              </div>
            ) : (
              filteredPosts.map((post) => {
                const active = selectedPostId === post.id && !isWriting;
                return (
                  <button
                    key={post.id}
                    type="button"
                    onClick={() => {
                      setIsWriting(false);
                      setSelectedPostId(post.id);
                    }}
                    className={`w-full text-left rounded-2xl p-3.5 border transition ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900 shadow-md'
                        : 'bg-slate-50/70 border-slate-200 hover:bg-white hover:border-slate-400 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {post.pinned && (
                        <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold">
                          <Pin className="w-2.5 h-2.5" /> 고정
                        </span>
                      )}
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold text-white"
                        style={{ backgroundColor: getTeamColor(post.teamId) }}
                      >
                        {getTeamLabel(post.teamId)}
                      </span>
                      <span
                        className={`ml-auto text-[10px] ${
                          active ? 'text-slate-300' : 'text-slate-400'
                        }`}
                      >
                        {post.createdAt}
                      </span>
                    </div>
                    <h4 className="mt-1.5 text-xs sm:text-sm font-extrabold leading-snug line-clamp-2">
                      {post.title}
                    </h4>
                    <p
                      className={`mt-1 text-[11px] line-clamp-2 ${
                        active ? 'text-slate-300' : 'text-slate-500'
                      }`}
                    >
                      {post.content}
                    </p>
                    <div
                      className={`mt-2 flex items-center justify-between text-[10px] font-semibold ${
                        active ? 'text-amber-300' : 'text-slate-400'
                      }`}
                    >
                      <span>
                        ✍️ {post.author} ({post.authorRole})
                      </span>
                      <span>댓글 {post.comments?.length || 0}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Right Pane: Composer OR Post Detail */}
          {(isWriting || selectedPost) && (
            <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6">
              {isWriting ? (
                <form
                  onSubmit={handleCreatePost}
                  className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <h3 className="text-base font-extrabold text-slate-900">
                      ✍️ 새 {CATEGORY_META[category].label} 작성
                    </h3>
                    <button
                      type="button"
                      onClick={() => setIsWriting(false)}
                      className="text-xs font-bold text-slate-400 hover:text-slate-700"
                    >
                      목록으로
                    </button>
                  </div>

                  {/* Team Selector & Notice Pin */}
                  <div className="flex flex-wrap items-center gap-3">
                    <div className="flex items-center gap-2">
                      <label className="text-xs font-bold text-slate-600">대상 팀:</label>
                      <select
                        value={formTeamId}
                        onChange={(e) => setFormTeamId(e.target.value as BoardScopeId)}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-800"
                      >
                        <option value="all">전체 공용</option>
                        {TEAM_GROUPS.map((g) => (
                          <option key={g.id} value={g.id}>
                            {g.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {category === 'notice' && (
                      <label className="inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pinned}
                          onChange={(e) => setPinned(e.target.checked)}
                          className="rounded accent-rose-500"
                        />
                        📌 상단 중요 공지로 고정
                      </label>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">제목</label>
                    <input
                      type="text"
                      required
                      maxLength={80}
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder={
                        category === 'minutes'
                          ? '예: 12월 2주차 전례팀 정기 회의록'
                          : category === 'notice'
                          ? '예: [공지] 이번 주 목요 청년 미사 장소 안내'
                          : '게시글 제목을 입력해 주세요'
                      }
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white"
                    />
                  </div>

                  {/* Structured Meeting Minutes Fields */}
                  {category === 'minutes' && (
                    <div className="rounded-2xl bg-blue-50/70 border border-blue-200/80 p-4 space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[11px] font-extrabold text-blue-900 mb-1">
                            📅 회의 일시
                          </label>
                          <input
                            type="text"
                            value={meetingDate}
                            onChange={(e) => setMeetingDate(e.target.value)}
                            placeholder="예: 2026.12.05 (토) 19:00"
                            className="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs text-slate-800"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] font-extrabold text-blue-900 mb-1">
                            📍 회의 장소
                          </label>
                          <input
                            type="text"
                            value={meetingPlace}
                            onChange={(e) => setMeetingPlace(e.target.value)}
                            placeholder="예: 구리 성당 청년실 / 줌(Zoom)"
                            className="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs text-slate-800"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-[11px] font-extrabold text-blue-900">
                            👥 참석자
                          </label>
                          <button
                            type="button"
                            onClick={() => handleAutofillAttendees(formTeamId)}
                            className="text-[11px] font-bold text-blue-700 hover:underline"
                          >
                            + 선택 팀원 자동 채우기
                          </button>
                        </div>
                        <input
                          type="text"
                          value={attendees}
                          onChange={(e) => setAttendees(e.target.value)}
                          placeholder="참석자 세례명/이름 입력"
                          className="w-full rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs text-slate-800"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {category === 'minutes' ? '주요 안건 및 논의 내용' : '본문 내용'}
                    </label>
                    <textarea
                      required
                      rows={5}
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="내용을 자유롭게 작성해 주세요..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white resize-y"
                    />
                  </div>

                  {category === 'minutes' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          ✅ 결정 사항
                        </label>
                        <textarea
                          rows={3}
                          value={decisions}
                          onChange={(e) => setDecisions(e.target.value)}
                          placeholder="1. 확정된 일정이나 역할..."
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-slate-700 mb-1">
                          🚀 다음 할 일 (Action Items)
                        </label>
                        <textarea
                          rows={3}
                          value={actionItems}
                          onChange={(e) => setActionItems(e.target.value)}
                          placeholder="• 담당자: 할 일 (~기한)"
                          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 focus:bg-white"
                        />
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <span className="text-[11px] text-slate-500">
                      작성자: <strong>{displayName}</strong> ({player.parish} · {player.role})
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsWriting(false)}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                      >
                        취소
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-extrabold hover:bg-slate-800 disabled:opacity-50"
                      >
                        {saving ? '저장 중...' : '등록하기'}
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                selectedPost && (
                  <div className="space-y-4">
                    <div className="rounded-3xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <button
                              type="button"
                              onClick={() => setSelectedPostId(null)}
                              className="md:hidden text-xs font-bold text-blue-600 mr-1"
                            >
                              ← 목록
                            </button>
                            <span
                              className="px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                              style={{ backgroundColor: getTeamColor(selectedPost.teamId) }}
                            >
                              {getTeamLabel(selectedPost.teamId)}
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[11px] font-bold">
                              {CATEGORY_META[selectedPost.category].label}
                            </span>
                          </div>
                          <h3 className="mt-2 text-lg sm:text-xl font-extrabold text-slate-900">
                            {selectedPost.title}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            작성: <strong>{selectedPost.author}</strong> ({selectedPost.authorParish} ·{' '}
                            {selectedPost.authorRole}) · {selectedPost.createdAt}
                          </p>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          {selectedPost.category === 'notice' && (
                            <button
                              type="button"
                              onClick={() => handleTogglePin(selectedPost.id)}
                              title="상단 고정 토글"
                              className={`p-2 rounded-xl transition ${
                                selectedPost.pinned
                                  ? 'bg-rose-100 text-rose-600'
                                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                              }`}
                            >
                              <Pin className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeletePost(selectedPost.id)}
                            title="게시글 삭제"
                            className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:bg-rose-100 hover:text-rose-600 transition"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Meeting Minutes Metadata Box */}
                      {selectedPost.category === 'minutes' &&
                        (selectedPost.meetingDate ||
                          selectedPost.meetingPlace ||
                          selectedPost.attendees) && (
                          <div className="rounded-2xl bg-blue-50/80 border border-blue-200 p-3.5 space-y-1.5 text-xs text-blue-950">
                            {selectedPost.meetingDate && (
                              <div className="flex items-center gap-2">
                                <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                <span>
                                  <strong>일시:</strong> {selectedPost.meetingDate}
                                </span>
                              </div>
                            )}
                            {selectedPost.meetingPlace && (
                              <div className="flex items-center gap-2">
                                <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                                <span>
                                  <strong>장소:</strong> {selectedPost.meetingPlace}
                                </span>
                              </div>
                            )}
                            {selectedPost.attendees && (
                              <div className="flex items-start gap-2">
                                <Users className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                                <span>
                                  <strong>참석자:</strong> {selectedPost.attendees}
                                </span>
                              </div>
                            )}
                          </div>
                        )}

                      <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap pt-1">
                        {selectedPost.content}
                      </div>

                      {selectedPost.decisions && (
                        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4">
                          <h4 className="text-xs font-extrabold text-emerald-900 mb-1.5">
                            ✅ 결정 사항
                          </h4>
                          <p className="text-xs sm:text-sm text-emerald-950 whitespace-pre-wrap leading-relaxed">
                            {selectedPost.decisions}
                          </p>
                        </div>
                      )}

                      {selectedPost.actionItems && (
                        <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4">
                          <h4 className="text-xs font-extrabold text-amber-900 mb-1.5">
                            🚀 다음 할 일 (Action Items)
                          </h4>
                          <p className="text-xs sm:text-sm text-amber-950 whitespace-pre-wrap leading-relaxed">
                            {selectedPost.actionItems}
                          </p>
                        </div>
                      )}

                      {/* KakaoTalk Logical Summary Share Box for Meeting Minutes */}
                      {selectedPost.category === 'minutes' && (
                        <div className="rounded-2xl bg-[#FFFDF0] border-2 border-[#FEE500] p-4 space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                              <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#191919]">
                                <MessageCircle className="w-4 h-4 fill-[#FEE500] text-[#191919]" />
                                불참자 공유용 · 논리정연 회의 핵심 요약
                              </span>
                              <p className="text-[11px] text-stone-500 mt-0.5">
                                회의에 못 온 팀원도 한눈에 파악하도록 핵심 논의·결정·할 일을 자동 정리합니다.
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => setShowKakaoSummary((v) => !v)}
                                className="px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-[11px] font-extrabold text-stone-700 hover:bg-amber-50 transition"
                              >
                                {showKakaoSummary ? '미리보기 접기' : '요약 미리보기'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleShareMinutesKakao(selectedPost)}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#FEE500] hover:bg-[#FADA0A] text-[#191919] text-xs font-black shadow-xs transition"
                              >
                                <Share2 className="w-3.5 h-3.5" />
                                카카오톡 공유 / 복사
                              </button>
                            </div>
                          </div>

                          {kakaoFeedback && (
                            <div className="flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-3 py-2 text-xs font-bold">
                              <Check className="w-4 h-4 shrink-0" />
                              <span>{kakaoFeedback}</span>
                            </div>
                          )}

                          {showKakaoSummary && (
                            <pre className="rounded-xl bg-white border border-amber-200 p-3.5 text-xs text-stone-800 whitespace-pre-wrap font-sans leading-relaxed">
                              {formatMinutesForKakao(selectedPost, getTeamLabel(selectedPost.teamId))}
                            </pre>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Comments Section */}
                    <div className="rounded-3xl bg-white border border-slate-200 p-4 shadow-sm space-y-3">
                      <h4 className="text-xs font-extrabold text-slate-700">
                        💬 댓글 ({selectedPost.comments?.length || 0})
                      </h4>

                      <div className="space-y-2">
                        {(selectedPost.comments || []).map((c) => (
                          <div
                            key={c.id}
                            className="rounded-2xl bg-slate-50 border border-slate-100 px-3.5 py-2.5"
                          >
                            <div className="flex items-center justify-between text-[11px] text-slate-500">
                              <span className="font-extrabold text-slate-800">
                                {c.author} · {c.parish}
                              </span>
                              <span>{c.createdAt}</span>
                            </div>
                            <p className="mt-1 text-xs text-slate-700 whitespace-pre-wrap">
                              {c.content}
                            </p>
                          </div>
                        ))}
                      </div>

                      <form onSubmit={handleAddComment} className="flex gap-2">
                        <input
                          type="text"
                          value={commentText}
                          onChange={(e) => setCommentText(e.target.value)}
                          placeholder="댓글이나 피드백을 남겨 주세요..."
                          className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:bg-white"
                        />
                        <button
                          type="submit"
                          disabled={saving || !commentText.trim()}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold hover:bg-slate-800 disabled:opacity-40"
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
