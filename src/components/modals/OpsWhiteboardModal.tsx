'use client';

import React, { useState } from 'react';
import { CheckSquare, ClipboardList, Plus, Square, Users, CalendarDays, X } from 'lucide-react';
import { OPS_TIMELINE, VOLUNTEER_QUOTAS } from '@/data/eastRegionConfig';
import type { OpsChecklistItem } from '@/types/basecamp';

interface OpsWhiteboardModalProps {
  checklist: OpsChecklistItem[];
  onToggleItem: (id: string) => void;
  onAddItem: (title: string, category: 'VOC' | 'POC' | '공통') => void;
  onClose: () => void;
}

export default function OpsWhiteboardModal({
  checklist,
  onToggleItem,
  onAddItem,
  onClose,
}: OpsWhiteboardModalProps) {
  const [tab, setTab] = useState<'timeline' | 'volunteers' | 'checklist'>('timeline');
  const [newTask, setNewTask] = useState('');
  const [newCategory, setNewCategory] = useState<'VOC' | 'POC' | '공통'>('공통');

  const doneCount = checklist.filter((i) => i.done).length;
  const totalVolunteers = VOLUNTEER_QUOTAS.reduce((acc, v) => acc + v.current, 0);
  const targetVolunteers = VOLUNTEER_QUOTAS.reduce((acc, v) => acc + v.target, 0);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    onAddItem(newTask.trim(), newCategory);
    setNewTask('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-3 sm:p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-white shadow-2xl border border-white/80 overflow-hidden max-h-[90vh] flex flex-col animate-fade-in-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#2563EB] to-[#0EA5E9] px-6 py-5 text-white flex items-start justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 px-3 py-0.5 rounded-full">
              <ClipboardList className="w-3.5 h-3.5" />
              대표단 · VOC·POC 운영 보드
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-extrabold">
              동부지역 준비 현황 & 협업 보드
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
        <div className="px-6 pt-4 pb-2 border-b border-slate-100 flex items-center gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setTab('timeline')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
              tab === 'timeline'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            월별 준비 타임라인
          </button>
          <button
            type="button"
            onClick={() => setTab('volunteers')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
              tab === 'volunteers'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            봉사자 모집 현황 ({totalVolunteers}/{targetVolunteers})
          </button>
          <button
            type="button"
            onClick={() => setTab('checklist')}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition ${
              tab === 'checklist'
                ? 'bg-blue-600 text-white shadow'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <CheckSquare className="w-3.5 h-3.5" />
            회의 안건 체크리스트 ({doneCount}/{checklist.length})
          </button>
        </div>

        {/* Content */}
        <div className="p-5 sm:p-6 overflow-y-auto custom-scroll space-y-4">
          {tab === 'timeline' && (
            <div className="space-y-3">
              {OPS_TIMELINE.map((item) => (
                <div
                  key={item.month + item.title}
                  className={`rounded-2xl p-4 border ${
                    item.status === '진행중'
                      ? 'bg-blue-50/80 border-blue-300'
                      : 'bg-slate-50/70 border-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-900 text-white text-xs font-bold">
                        {item.month}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-white border border-slate-200 text-[11px] font-bold text-blue-700">
                        {item.owner}
                      </span>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                        item.status === '완료'
                          ? 'bg-emerald-100 text-emerald-700'
                          : item.status === '진행중'
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <h4 className="mt-2 text-sm font-extrabold text-slate-900">{item.title}</h4>
                  <p className="mt-1 text-xs text-slate-600">{item.detail}</p>
                </div>
              ))}
            </div>
          )}

          {tab === 'volunteers' && (
            <div className="space-y-3.5">
              <div className="rounded-2xl bg-blue-50 border border-blue-200 p-4 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold text-blue-800">동부지역 전체 봉사자 모집률</p>
                  <p className="text-xl font-black text-blue-950 mt-0.5">
                    {totalVolunteers}명 / 목표 {targetVolunteers}명 (
                    {Math.round((totalVolunteers / targetVolunteers) * 100)}%)
                  </p>
                </div>
                <span className="text-3xl">🤝</span>
              </div>

              {VOLUNTEER_QUOTAS.map((v) => {
                const pct = Math.min(100, Math.round((v.current / v.target) * 100));
                return (
                  <div
                    key={v.team}
                    className="rounded-2xl border border-slate-200 p-4 bg-white shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold text-slate-800">{v.team}</span>
                      <span className="text-xs font-bold" style={{ color: v.color }}>
                        {v.current} / {v.target}명 ({pct}%)
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">{v.description}</p>
                    <div className="mt-2.5 h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: v.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'checklist' && (
            <div className="space-y-4">
              <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-2">
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as 'VOC' | 'POC' | '공통')}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700"
                >
                  <option value="공통">공통</option>
                  <option value="VOC">VOC</option>
                  <option value="POC">POC</option>
                </select>
                <input
                  type="text"
                  value={newTask}
                  onChange={(e) => setNewTask(e.target.value)}
                  placeholder="새로운 VOC·POC 회의 안건 추가하기..."
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:bg-white"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 transition"
                >
                  <Plus className="w-4 h-4" />
                  추가
                </button>
              </form>

              <div className="space-y-2">
                {checklist.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onToggleItem(item.id)}
                    className={`w-full text-left rounded-2xl p-3.5 border flex items-start gap-3 transition ${
                      item.done
                        ? 'bg-emerald-50/60 border-emerald-200'
                        : 'bg-white border-slate-200 hover:border-blue-300'
                    }`}
                  >
                    {item.done ? (
                      <CheckSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    ) : (
                      <Square className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-xs sm:text-sm font-bold ${
                          item.done ? 'line-through text-slate-400' : 'text-slate-800'
                        }`}
                      >
                        {item.title}
                      </p>
                      <div className="mt-1 flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-bold">
                          {item.category}
                        </span>
                        <span>기한: {item.dueDate}</span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
