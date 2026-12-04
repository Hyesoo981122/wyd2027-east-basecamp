'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import { getTeamById } from '@/data/eastRegionConfig';
import type { ChatMessage, NpcAgentConfig, PlayerProfile } from '@/types/basecamp';
import CharacterAvatar from './CharacterAvatar';

interface AgentDrawerProps {
  npc: NpcAgentConfig | null;
  currentStatusText: string;
  messages: ChatMessage[];
  isLoading: boolean;
  aiMode: 'live' | 'demo';
  player: PlayerProfile;
  onSendMessage: (text: string) => void;
  onResetChat: () => void;
  onClose: () => void;
}

function FormattedMessage({ text }: { text: string }) {
  const lines = text.split('\n');
  return (
    <div className="space-y-1.5 text-xs sm:text-[13px] leading-relaxed break-words">
      {lines.map((line, idx) => {
        if (!line.trim()) return <div key={idx} className="h-1" />;
        const parts = line.split(/(\*\*[^*]+\*\*)/g);
        return (
          <p key={idx}>
            {parts.map((part, pIdx) => {
              if (part.startsWith('**') && part.endsWith('**')) {
                return (
                  <strong key={pIdx} className="font-extrabold text-slate-900">
                    {part.slice(2, -2)}
                  </strong>
                );
              }
              return <React.Fragment key={pIdx}>{part}</React.Fragment>;
            })}
          </p>
        );
      })}
    </div>
  );
}

export default function AgentDrawer({
  npc,
  currentStatusText,
  messages,
  isLoading,
  aiMode,
  player,
  onSendMessage,
  onResetChat,
  onClose,
}: AgentDrawerProps) {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, npc?.id]);

  if (!npc) return null;

  const team = getTeamById(npc.teamId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleCopy = (id: string, content: string) => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return;
    navigator.clipboard.writeText(content).catch(() => {});
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <aside className="fixed top-0 right-0 bottom-0 z-40 w-full sm:w-[440px] max-w-full bg-white/95 backdrop-blur-xl shadow-2xl border-l border-slate-200/90 flex flex-col animate-slide-in-right">
      {/* Top Profile Header */}
      <div
        className="px-5 pt-5 pb-4 text-white relative shrink-0"
        style={{
          background: `linear-gradient(135deg, ${npc.avatarColor} 0%, #0F172A 100%)`,
        }}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="relative shrink-0">
              <div className="rounded-2xl bg-white/95 p-0.5 shadow-md">
                <CharacterAvatar appearance={npc.appearance} size={56} />
              </div>
              <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-400 border-2 border-slate-900" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <h2 className="text-lg font-extrabold tracking-tight truncate">{npc.name}</h2>
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-[11px] font-bold">
                  {npc.title}
                </span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-[11px] text-white/80 flex-wrap">
                <span className="font-semibold text-amber-200">{team.deptName}</span>
                <span>·</span>
                <span className="px-1.5 py-0.5 rounded bg-white/20 font-bold text-[10px]">
                  {aiMode === 'live' ? 'AI Live' : 'Demo AI'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onResetChat}
              title="대화 초기화"
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              title="닫기"
              className="p-2 rounded-xl bg-white/15 hover:bg-white/25 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Live Status Pill */}
        <div className="mt-3 rounded-xl bg-black/25 backdrop-blur-sm px-3 py-2 text-xs flex items-center gap-2 border border-white/10">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
          <span className="text-white/95 font-medium truncate">{currentStatusText}</span>
        </div>
      </div>

      {/* Role Bio & Specialties */}
      <div className="px-5 py-3 bg-slate-50/90 border-b border-slate-200/80 shrink-0">
        <p className="text-xs text-slate-600 leading-relaxed">{npc.bio}</p>
        <div className="mt-2 flex items-center gap-1.5 flex-wrap">
          {npc.specialties.map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 rounded-full text-[10px] font-bold border"
              style={{
                backgroundColor: npc.accentColor,
                borderColor: `${npc.avatarColor}33`,
                color: npc.avatarColor,
              }}
            >
              # {tag}
            </span>
          ))}
        </div>
      </div>

          {/* Quick Prompt Chips */}
          <div className="px-5 py-3 bg-white border-b border-slate-100 shrink-0">
            <div className="flex items-center gap-1 text-[11px] font-extrabold text-slate-500 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              빠른 질문 바로 물어보기
            </div>
            <div className="flex flex-col gap-1.5">
              {npc.quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onSendMessage(prompt)}
                  className="text-left px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-900 hover:text-white hover:border-slate-900 text-xs font-semibold text-slate-700 transition disabled:opacity-50"
                >
                  💬 {prompt}
                </button>
              ))}
            </div>
          </div>

          {/* Chat Messages Thread */}
          <div className="flex-1 overflow-y-auto custom-scroll px-5 py-4 space-y-3.5 bg-[#FAF8F4]">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div key={msg.id} className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}>
                  <div className="flex items-center gap-1.5 mb-1 px-1">
                    <span className="text-[10px] font-bold text-slate-500">
                      {isUser
                        ? `${
                            player.baptismalName
                              ? `${player.nickname} · ${player.baptismalName}`
                              : player.nickname || '방문자'
                          } (${player.parish})`
                        : `${npc.emoji} ${npc.teamLabel} ${npc.name}`}
                    </span>
                    <span className="text-[10px] text-slate-400">{msg.timestamp}</span>
                  </div>

                  <div
                    className={`relative max-w-[90%] rounded-2xl px-3.5 py-2.5 shadow-sm ${
                      isUser
                        ? 'bg-slate-900 text-white rounded-tr-sm'
                        : 'bg-white text-slate-800 border border-slate-200/90 rounded-tl-sm'
                    }`}
                  >
                    {isUser ? (
                      <p className="text-xs sm:text-[13px] leading-relaxed whitespace-pre-wrap">
                        {msg.content}
                      </p>
                    ) : (
                      <FormattedMessage text={msg.content} />
                    )}

                    {!isUser && (
                      <button
                        type="button"
                        onClick={() => handleCopy(msg.id, msg.content)}
                        title="답변 복사"
                        className="mt-2 inline-flex items-center gap-1 text-[10px] font-bold text-slate-400 hover:text-slate-700 transition"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-600" />
                            <span className="text-emerald-600">복사됨</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>복사</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start gap-2">
                <div className="rounded-2xl rounded-tl-sm bg-white border border-slate-200 px-4 py-3 shadow-sm flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-400 animate-bounce" />
                  <span
                    className="w-2 h-2 rounded-full bg-slate-400 animate-bounce"
                    style={{ animationDelay: '0.15s' }}
                  />
                  <span
                    className="w-2 h-2 rounded-full bg-slate-400 animate-bounce"
                    style={{ animationDelay: '0.3s' }}
                  />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Chat Composer */}
          <form
            onSubmit={handleSubmit}
            className="p-3.5 bg-white border-t border-slate-200/80 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={`${npc.name}에게 질문하거나 말을 걸어 보세요...`}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900/20 focus:bg-white transition"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="p-2.5 rounded-xl text-white shadow-md transition hover:brightness-105 disabled:opacity-40 shrink-0"
              style={{ backgroundColor: npc.avatarColor }}
              aria-label="메시지 전송"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
    </aside>
  );
}
