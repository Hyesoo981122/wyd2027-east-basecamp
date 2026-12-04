'use client';

import React, { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  ClipboardEdit,
  Clock,
  MessageCircle,
  Pause,
  Play,
  RotateCcw,
  Share2,
  Users,
  X,
} from 'lucide-react';
import { NPC_AGENTS, TEAM_GROUPS } from '@/data/eastRegionConfig';
import { formatMinutesForKakao, shareOrCopyForKakao } from '@/lib/kakaoShare';
import type { PlayerProfile } from '@/types/basecamp';
import type { BoardScopeId, TeamBoardPost } from '@/types/community';

interface MeetingRoomModalProps {
  player: PlayerProfile;
  onOpenAllMinutes: () => void;
  onClose: () => void;
}

export default function MeetingRoomModal({
  player,
  onOpenAllMinutes,
  onClose,
}: MeetingRoomModalProps) {
  // Meeting Timer State
  const [secondsLeft, setSecondsLeft] = useState(30 * 60);
  const [running, setRunning] = useState(false);

  // Quick Minutes Composer
  const [teamId, setTeamId] = useState<BoardScopeId>('all');
  const [title, setTitle] = useState('');
  const [attendees, setAttendees] = useState('');
  const [agenda, setAgenda] = useState('');
  const [decisions, setDecisions] = useState('');
  const [actionItems, setActionItems] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState('');
  const [lastSavedPost, setLastSavedPost] = useState<TeamBoardPost | null>(null);
  const [kakaoFeedback, setKakaoFeedback] = useState('');

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const displayName = player.baptismalName
    ? `${player.nickname} · ${player.baptismalName}`
    : player.nickname || '동부청년';

  const handlePresetTimer = (minutes: number) => {
    setRunning(false);
    setSecondsLeft(minutes * 60);
  };

  const handleAutofillTeam = (target: BoardScopeId) => {
    const names =
      target === 'all'
        ? NPC_AGENTS.map((n) => n.name)
        : NPC_AGENTS.filter((n) => n.teamId === target).map((n) => n.name);
    setAttendees(names.join(', '));
  };

  const handleSaveMinutes = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !agenda.trim()) return;
    setSaving(true);
    setSavedBanner('');
    try {
      const now = new Date();
      const dateLabel = `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(
        2,
        '0'
      )}.${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(
        2,
        '0'
      )}:${String(now.getMinutes()).padStart(2, '0')}`;

      const res = await fetch('/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-post',
          teamId,
          category: 'minutes',
          title: title.trim(),
          content: agenda.trim(),
          author: displayName,
          authorParish: player.parish,
          authorRole: player.role,
          meetingDate: dateLabel,
          meetingPlace: 'WYD 2027 동부지역 대회의실',
          attendees: attendees.trim() || displayName,
          decisions: decisions.trim(),
          actionItems: actionItems.trim(),
        }),
      });
      const data = (await res.json()) as { post?: TeamBoardPost };
      if (res.ok) {
        setTitle('');
        setAgenda('');
        setDecisions('');
        setActionItems('');
        if (data.post) setLastSavedPost(data.post);
        setSavedBanner('회의록이 팀별 회의록 게시판에 실시간 저장되었습니다!');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-[#FFFDF9] shadow-2xl border border-amber-200/80 overflow-hidden max-h-[90vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#44403C] via-[#78350F] to-[#B45309] px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-3 py-0.5 rounded-full text-amber-200">
              <Users className="w-3.5 h-3.5" />
              동부지역 대회의실 · LIVE MEETING ROOM
            </div>
            <h2 className="mt-1.5 text-lg sm:text-2xl font-extrabold">
              회의 타이머 & 실시간 회의록 작성 보드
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

        <div className="p-5 sm:p-6 overflow-y-auto custom-scroll space-y-5">
          {/* Top Timer Card */}
          <div className="rounded-3xl bg-stone-900 text-white p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center text-amber-300">
                <Clock className="w-7 h-7" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-amber-300">회의 진행 타이머</span>
                <div className="text-3xl sm:text-4xl font-black tabular-nums tracking-tight">
                  {mins}:{secs}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {[10, 30, 60].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => handlePresetTimer(m)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold"
                >
                  {m}분
                </button>
              ))}
              <button
                type="button"
                onClick={() => setRunning((r) => !r)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-extrabold"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {running ? '일시정지' : '시작'}
              </button>
              <button
                type="button"
                onClick={() => handlePresetTimer(30)}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20"
                title="초기화"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Quick Live Minutes Form */}
          <form
            onSubmit={handleSaveMinutes}
            className="rounded-3xl bg-white border border-amber-200/80 p-5 shadow-sm space-y-3.5"
          >
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h3 className="text-sm font-extrabold text-stone-900 flex items-center gap-1.5">
                <ClipboardEdit className="w-4 h-4 text-amber-700" />
                대회의실 빠른 회의록 작성 (저장 시 팀별 회의록 게시판에 즉시 등록)
              </h3>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAllMinutes();
                }}
                className="text-xs font-bold text-amber-700 hover:underline"
              >
                전체 회의록 목록 보기 →
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <select
                value={teamId}
                onChange={(e) => setTeamId(e.target.value as BoardScopeId)}
                className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-stone-800"
              >
                <option value="all">🌐 전체 연합 회의</option>
                {TEAM_GROUPS.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.emoji} {g.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="회의 제목 (예: 12월 전체 연합 회의)"
                className="sm:col-span-2 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs sm:text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-bold text-stone-600">참석자</label>
                <button
                  type="button"
                  onClick={() => handleAutofillTeam(teamId)}
                  className="text-[11px] font-bold text-amber-700 hover:underline"
                >
                  + 선택 팀원 자동 채우기
                </button>
              </div>
              <input
                type="text"
                value={attendees}
                onChange={(e) => setAttendees(e.target.value)}
                placeholder="참석자 세례명 / 이름 입력"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs text-stone-800 focus:bg-white"
              />
            </div>

            <textarea
              required
              rows={3}
              value={agenda}
              onChange={(e) => setAgenda(e.target.value)}
              placeholder="주요 안건 및 논의 내용을 실시간으로 기록해 주세요..."
              className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs sm:text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <textarea
                rows={2}
                value={decisions}
                onChange={(e) => setDecisions(e.target.value)}
                placeholder="✅ 확정 결정 사항 (선택)"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs text-stone-800 focus:bg-white"
              />
              <textarea
                rows={2}
                value={actionItems}
                onChange={(e) => setActionItems(e.target.value)}
                placeholder="🚀 다음 할 일 / 담당자 (선택)"
                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs text-stone-800 focus:bg-white"
              />
            </div>

            {savedBanner && (
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{savedBanner}</span>
                </div>

                {lastSavedPost && (
                  <div className="rounded-2xl bg-[#FFFDF0] border-2 border-[#FEE500] p-3.5 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#191919]">
                        <MessageCircle className="w-4 h-4 fill-[#FEE500] text-[#191919]" />
                        불참자 공유용 · 카톡 핵심 요약 준비 완료!
                      </span>
                      <button
                        type="button"
                        onClick={async () => {
                          const teamLabel =
                            lastSavedPost.teamId === 'all'
                              ? '전체 연합'
                              : TEAM_GROUPS.find((g) => g.id === lastSavedPost.teamId)?.name ||
                                lastSavedPost.teamId;
                          const summaryText = formatMinutesForKakao(lastSavedPost, teamLabel);
                          const r = await shareOrCopyForKakao(
                            `[${teamLabel} 회의 요약] ${lastSavedPost.title}`,
                            summaryText
                          );
                          setKakaoFeedback(
                            r === 'shared'
                              ? '카카오톡 공유 창이 열렸습니다!'
                              : '요약문이 복사되었습니다! 카톡 단톡방에 붙여넣기(Ctrl+V) 하세요.'
                          );
                          setTimeout(() => setKakaoFeedback(''), 4000);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#FEE500] hover:bg-[#FADA0A] text-[#191919] text-xs font-black shadow-xs transition"
                      >
                        <Share2 className="w-3.5 h-3.5" />
                        카카오톡으로 바로 공유 / 복사
                      </button>
                    </div>
                    {kakaoFeedback && (
                      <div className="flex items-center gap-1.5 rounded-xl bg-emerald-600 text-white px-3 py-1.5 text-[11px] font-bold">
                        <Check className="w-3.5 h-3.5 shrink-0" />
                        <span>{kakaoFeedback}</span>
                      </div>
                    )}
                    <pre className="rounded-xl bg-white border border-amber-200 p-3 text-[11px] text-stone-800 whitespace-pre-wrap font-sans leading-relaxed max-h-44 overflow-y-auto custom-scroll">
                      {formatMinutesForKakao(
                        lastSavedPost,
                        lastSavedPost.teamId === 'all'
                          ? '전체 연합'
                          : TEAM_GROUPS.find((g) => g.id === lastSavedPost.teamId)?.name ||
                              lastSavedPost.teamId
                      )}
                    </pre>
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-stone-500">
                기록자: <strong>{displayName}</strong> ({player.parish})
              </span>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2.5 rounded-xl bg-stone-900 text-amber-200 text-xs font-extrabold hover:bg-stone-800 disabled:opacity-50"
              >
                {saving ? '저장 중...' : '회의록 게시판에 저장하기'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
