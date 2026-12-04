'use client';

import React, { useState } from 'react';
import { MessageCircle, Users, X } from 'lucide-react';
import { NPC_AGENTS, TEAM_GROUPS } from '@/data/eastRegionConfig';
import type { NpcId, TeamGroupId } from '@/types/basecamp';
import CharacterAvatar from './CharacterAvatar';

interface TeamRosterModalProps {
  onSelectCharacter: (npcId: NpcId) => void;
  onClose: () => void;
}

export default function TeamRosterModal({
  onSelectCharacter,
  onClose,
}: TeamRosterModalProps) {
  const [filterTeam, setFilterTeam] = useState<'all' | TeamGroupId>('all');

  const visibleGroups =
    filterTeam === 'all' ? TEAM_GROUPS : TEAM_GROUPS.filter((g) => g.id === filterTeam);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-4xl rounded-3xl bg-white shadow-2xl border border-white/80 overflow-hidden max-h-[90vh] flex flex-col animate-fade-in-up">
        {/* Header (Inspired by 동부지역 청년 조직 구성 slide) */}
        <div className="bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#334155] px-6 py-5 text-white flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-3 py-0.5 rounded-full text-amber-300">
              <Users className="w-3.5 h-3.5" />
              동부지역 청년 조직 구성 · 3개 부서 체계 + 대표단 + 지도 신부님
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-extrabold tracking-tight">
              WYD 2027 동부지역 캐릭터 조직도 ({NPC_AGENTS.length}명)
            </h2>
            <p className="mt-0.5 text-xs text-slate-300">
              캐릭터를 클릭하면 해당 구역으로 이동해 바로 대화할 수 있어요!
            </p>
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

        {/* 3-Department Summary Cards (Matching uploaded slide) */}
        <div className="px-6 pt-4 pb-3 bg-slate-900 text-white grid grid-cols-1 sm:grid-cols-3 gap-2.5 border-b border-slate-800">
          <div className="rounded-xl bg-slate-800/80 border-t-2 border-amber-400 p-3">
            <div className="text-xs font-extrabold text-white">기획부 · 기획팀 (4명)</div>
            <p className="mt-0.5 text-[11px] text-slate-300">
              지역의 날 · 십자가 순회 · 프로그램 기획과 진행
            </p>
          </div>
          <div className="rounded-xl bg-slate-800/80 border-t-2 border-sky-300 p-3">
            <div className="text-xs font-extrabold text-white">홍보부 · 홍보팀 (4명)</div>
            <p className="mt-0.5 text-[11px] text-slate-300">
              카드뉴스 · SNS 운영 · 본당별 소식 전달
            </p>
          </div>
          <div className="rounded-xl bg-slate-800/80 border-t-2 border-[#F45D48] p-3">
            <div className="text-xs font-extrabold text-white">전례부 · 전례팀 (8명)</div>
            <p className="mt-0.5 text-[11px] text-slate-300">
              미사 · 기도 준비 · 성가와 전례 봉사
            </p>
          </div>
        </div>

        {/* Team Filter Tabs */}
        <div className="px-6 py-3 border-b border-slate-100 flex items-center gap-1.5 overflow-x-auto bg-slate-50/70">
          <button
            type="button"
            onClick={() => setFilterTeam('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition ${
              filterTeam === 'all'
                ? 'bg-slate-900 text-white shadow'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
          >
            전체 ({NPC_AGENTS.length})
          </button>
          {TEAM_GROUPS.map((group) => {
            const count = NPC_AGENTS.filter((n) => n.teamId === group.id).length;
            const active = filterTeam === group.id;
            return (
              <button
                key={group.id}
                type="button"
                onClick={() => setFilterTeam(group.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition flex items-center gap-1 ${
                  active
                    ? 'text-white shadow'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
                style={active ? { backgroundColor: group.color } : undefined}
              >
                <span>{group.emoji}</span>
                <span>
                  {group.name} ({count})
                </span>
              </button>
            );
          })}
        </div>

        {/* Character Roster Grid by Team */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scroll space-y-6">
          {visibleGroups.map((group) => {
            const members = NPC_AGENTS.filter((n) => n.teamId === group.id);
            return (
              <section key={group.id}>
                <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: group.color }}
                    />
                    <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                      {group.emoji} {group.name}
                      <span className="ml-1.5 text-xs font-semibold text-slate-400">
                        {group.deptName} · {members.length}명
                      </span>
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold text-slate-500">
                    {group.tagline}
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {members.map((member) => (
                    <button
                      key={member.id}
                      type="button"
                      onClick={() => {
                        onSelectCharacter(member.id);
                        onClose();
                      }}
                      className="group text-left rounded-2xl border border-slate-200 bg-white hover:border-slate-900 hover:shadow-md p-3 transition flex flex-col items-center text-center"
                    >
                      <div className="relative">
                        <CharacterAvatar
                          appearance={member.appearance}
                          size={56}
                          className="drop-shadow-sm group-hover:scale-105 transition-transform"
                        />
                        <span className="absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white" />
                      </div>
                      <div className="mt-2 flex items-center gap-1 flex-wrap justify-center">
                        <span className="text-sm font-black text-black">
                          {member.name}
                        </span>
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-extrabold bg-stone-100 text-black border border-stone-300">
                          {member.teamLabel}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-500 line-clamp-1">
                        {member.specialties[0]}
                      </p>
                      <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 group-hover:text-slate-900">
                        <MessageCircle className="w-3 h-3" />
                        대화하러 가기
                      </span>
                    </button>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
