'use client';

import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  Clock,
  Compass,
  MapPin,
  Radio,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { NPC_AGENTS, TEAM_GROUPS, ZONES } from '@/data/eastRegionConfig';
import type { NpcId, PlayerProfile, TimeOfDayMode, ZoneConfig, ZoneId } from '@/types/basecamp';
import type { OnlineUserPresence } from '@/types/community';
import CharacterAvatar from './CharacterAvatar';

const TIME_OF_DAY_BADGE: Record<
  'morning' | 'day' | 'sunset' | 'night',
  { emoji: string; label: string; style: string }
> = {
  morning: {
    emoji: '🌅',
    label: '아침',
    style: 'bg-orange-50 text-orange-900 border-orange-200',
  },
  day: {
    emoji: '☀️',
    label: '낮',
    style: 'bg-sky-50 text-sky-900 border-sky-200',
  },
  sunset: {
    emoji: '🌇',
    label: '저녁',
    style: 'bg-rose-50 text-rose-900 border-rose-200',
  },
  night: {
    emoji: '🌙',
    label: '밤',
    style: 'bg-indigo-950 text-amber-200 border-indigo-700',
  },
};

const TIME_CYCLE_ORDER: TimeOfDayMode[] = ['auto', 'morning', 'day', 'sunset', 'night'];

interface WeatherInfo {
  location: string;
  tempC: number;
  humidity: number | null;
  condition: string;
  emoji: string;
  source: 'live' | 'fallback';
}

interface TopDashboardBarProps {
  currentZone: ZoneConfig;
  player: PlayerProfile;
  aiMode: 'live' | 'demo';
  aiProvider: string;
  soundOn: boolean;
  showMiniMap: boolean;
  timeOfDayMode: TimeOfDayMode;
  resolvedTimeOfDay: 'morning' | 'day' | 'sunset' | 'night';
  onlineUsers: OnlineUserPresence[];
  mySessionId: string;
  tickerItem: { npcId: NpcId; npcName: string; npcTeam: string; npcEmoji: string; text: string };
  onToggleSound: () => void;
  onToggleMiniMap: () => void;
  onChangeTimeOfDay: (mode: TimeOfDayMode) => void;
  onOpenRoster: () => void;
  onTeleportZone: (zoneId: ZoneId) => void;
  onFocusNpc: (npcId: NpcId) => void;
  onEditProfile: () => void;
}

const WEEKDAYS_KO = ['일', '월', '화', '수', '목', '금', '토'];

function formatKoreanClock(date: Date): { dateText: string; timeText: string } {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const dow = WEEKDAYS_KO[date.getDay()];

  const hours24 = date.getHours();
  const period = hours24 < 12 ? '오전' : '오후';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');

  return {
    dateText: `${year}.${month}.${day}(${dow})`,
    timeText: `${period} ${hours12}:${minutes}:${seconds}`,
  };
}

export default function TopDashboardBar({
  currentZone,
  player,
  aiMode,
  aiProvider,
  soundOn,
  showMiniMap,
  timeOfDayMode,
  resolvedTimeOfDay,
  onlineUsers,
  mySessionId,
  tickerItem,
  onToggleSound,
  onToggleMiniMap,
  onChangeTimeOfDay,
  onOpenRoster,
  onTeleportZone,
  onFocusNpc,
  onEditProfile,
}: TopDashboardBarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [onlineOpen, setOnlineOpen] = useState(false);
  const [nowClock, setNowClock] = useState<{ dateText: string; timeText: string } | null>(null);
  const [weather, setWeather] = useState<WeatherInfo | null>(null);

  useEffect(() => {
    const updateClock = () => setNowClock(formatKoreanClock(new Date()));
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    const fetchWeather = async () => {
      try {
        const res = await fetch('/api/weather', { cache: 'no-store' });
        if (!res.ok) return;
        const data = (await res.json()) as WeatherInfo;
        if (active && typeof data.tempC === 'number') {
          setWeather(data);
        }
      } catch {
        // ignore network hiccup
      }
    };
    fetchWeather();
    const interval = setInterval(fetchWeather, 5 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  const onlineCount = Math.max(1, onlineUsers.length);
  const todBadge = TIME_OF_DAY_BADGE[resolvedTimeOfDay];

  const handleCycleTimeOfDay = () => {
    const idx = TIME_CYCLE_ORDER.indexOf(timeOfDayMode);
    const next = TIME_CYCLE_ORDER[(idx + 1) % TIME_CYCLE_ORDER.length];
    onChangeTimeOfDay(next);
  };

  return (
    <header className="fixed top-2 sm:top-3 left-2.5 sm:left-3 right-2.5 sm:right-3 z-30 pointer-events-none flex items-center justify-between gap-1.5 sm:gap-2">
      {/* Left: Brand + Current Zone */}
      <div className="pointer-events-auto glass-panel rounded-2xl px-2.5 sm:px-3 py-1.5 sm:py-2 shadow-lg flex items-center gap-2 min-w-0">
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-gradient-to-br from-[#F45D48] via-[#F59E0B] to-[#0EA5E9] flex items-center justify-center text-white shadow-sm shrink-0">
          <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-[11px] sm:text-sm font-extrabold text-slate-900 truncate">
              WYD 2027 동부
            </span>
            <span
              title={
                aiMode === 'live'
                  ? `실시간 LLM 연결됨 (${aiProvider})`
                  : 'API 키 미설정 — 내장 스마트 Mock AI로 동작 중'
              }
              className={`hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                aiMode === 'live'
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                  : 'bg-amber-100 text-amber-800 border border-amber-200'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  aiMode === 'live' ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'
                }`}
              />
              {aiMode === 'live' ? 'AI Live' : 'Demo'}
            </span>
          </div>
          <div className="flex items-center gap-1 text-[10px] sm:text-[11px] text-slate-500">
            <MapPin className="w-2.5 h-2.5 sm:w-3 sm:h-3 shrink-0" style={{ color: currentZone.color }} />
            <span className="font-semibold text-slate-700 truncate">{currentZone.shortName}</span>
          </div>
        </div>
      </div>

      {/* Center: Live Clock + Date(Day) + East Region Weather + NYC Morning/Evening Switcher */}
      <div className="pointer-events-auto hidden md:flex items-center gap-2">
        <div className="glass-panel rounded-2xl px-3 py-1.5 shadow-lg flex items-center gap-2.5 border border-amber-200/70">
          {/* Date & Live Time */}
          <div className="flex items-center gap-1.5 text-stone-800">
            <Clock className="w-3.5 h-3.5 text-amber-700 shrink-0" />
            <div className="leading-tight">
              <div className="text-[10px] font-bold text-stone-500 tabular-nums">
                {nowClock ? nowClock.dateText : '불러오는 중...'}
              </div>
              <div className="text-[11px] sm:text-xs font-extrabold text-stone-900 tabular-nums">
                {nowClock ? nowClock.timeText : '--:--:--'}
              </div>
            </div>
          </div>

          {/* Live East Region Weather */}
          <div
            className="pl-2.5 border-l border-amber-200/80 flex items-center gap-1.5"
            title={
              weather
                ? `${weather.location} 현재 날씨: ${weather.condition} ${weather.tempC}°C${
                    weather.humidity !== null ? ` · 습도 ${weather.humidity}%` : ''
                  }`
                : '동부지역 날씨 정보'
            }
          >
            <span className="text-base leading-none">{weather ? weather.emoji : '🌤️'}</span>
            <div className="leading-tight">
              <div className="text-[10px] font-bold text-stone-500">
                {weather ? weather.location : '구리·남양주'}
              </div>
              <div className="text-[11px] sm:text-xs font-extrabold text-stone-900 whitespace-nowrap">
                {weather ? `${weather.tempC}°C · ${weather.condition}` : '날씨 확인 중'}
              </div>
            </div>
          </div>

          {/* NYC Morning/Day/Sunset/Night Indicator & 1-Click Switcher */}
          <button
            type="button"
            onClick={handleCycleTimeOfDay}
            title="클릭하여 뉴욕 하늘 시간대 전환 (자동 → 아침 → 낮 → 저녁 → 밤)"
            className={`pl-2 pr-2.5 py-1 rounded-xl border text-[11px] font-extrabold flex items-center gap-1 transition hover:opacity-85 ${todBadge.style}`}
          >
            <span>{todBadge.emoji}</span>
            <span>{todBadge.label}</span>
            {timeOfDayMode === 'auto' && <span className="text-[9px] opacity-70">자동</span>}
          </button>
        </div>

        {/* Live Character Activity Ticker (2XL screens) */}
        <button
          type="button"
          onClick={() => onFocusNpc(tickerItem.npcId)}
          className="hidden 2xl:flex items-center gap-2 glass-panel rounded-2xl px-3 py-2 shadow-lg hover:bg-white transition max-w-xs group"
          title="클릭하여 해당 캐릭터에게 이동하고 대화하기"
        >
          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-rose-50 text-[#F45D48] text-[10px] font-bold shrink-0">
            <Radio className="w-3 h-3 animate-pulse" />
            LIVE
          </span>
          <span className="text-xs font-extrabold text-slate-900 shrink-0">
            {tickerItem.npcName}
          </span>
          <span className="text-[11px] text-slate-600 truncate group-hover:text-slate-900">
            {tickerItem.text}
          </span>
        </button>
      </div>

      {/* Right: Compact Mobile Time/Weather + Online Count + Roster + Controls */}
      <div className="pointer-events-auto flex items-center gap-1 sm:gap-2">
        {/* Compact Mobile Time-of-Day + Weather Chip */}
        <button
          type="button"
          onClick={handleCycleTimeOfDay}
          className={`md:hidden inline-flex items-center gap-1 rounded-2xl px-2 py-1.5 shadow-lg border text-[10px] font-extrabold ${todBadge.style}`}
          title="시간대 전환 (자동/아침/낮/저녁/밤)"
        >
          <span>{todBadge.emoji}</span>
          <span>{weather ? `${weather.tempC}°` : todBadge.label}</span>
        </button>
        {/* Live Online Visitors Count + Popover */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setOnlineOpen((v) => !v);
              setDropdownOpen(false);
            }}
            className="glass-panel rounded-2xl px-2.5 sm:px-3 py-2 shadow-lg hover:bg-white transition flex items-center gap-1.5 text-xs font-extrabold text-emerald-900 border border-emerald-300/80"
            title="현재 베이스캠프 접속 인원 보기"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span className="hidden sm:inline">접속</span>
            <span className="text-emerald-700 tabular-nums">{onlineCount}명</span>
          </button>

          {onlineOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setOnlineOpen(false)} />
              <div className="absolute right-0 mt-2 w-64 sm:w-72 rounded-2xl bg-white/96 backdrop-blur-xl shadow-2xl border border-emerald-200/80 p-3 z-20 animate-fade-in-up">
                <div className="flex items-center justify-between pb-2 border-b border-stone-100">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-xs font-extrabold text-stone-900">
                      현재 접속 인원 ({onlineCount}명)
                    </span>
                  </div>
                  <span className="text-[10px] font-semibold text-stone-400">실시간</span>
                </div>

                <div className="mt-2 space-y-1.5 max-h-60 overflow-y-auto custom-scroll">
                  {onlineUsers.length === 0 ? (
                    <div className="rounded-xl bg-emerald-50/70 px-3 py-2 text-xs font-bold text-emerald-900">
                      {player.baptismalName
                        ? `${player.nickname} · ${player.baptismalName}`
                        : player.nickname || '나'}{' '}
                      (접속 중)
                    </div>
                  ) : (
                    onlineUsers.map((u) => {
                      const isMe = u.sessionId === mySessionId;
                      return (
                        <div
                          key={u.sessionId}
                          className={`rounded-xl px-2.5 py-2 flex items-center justify-between gap-2 text-xs ${
                            isMe
                              ? 'bg-emerald-50 border border-emerald-200'
                              : 'bg-stone-50 border border-stone-100'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-extrabold text-stone-900 truncate flex items-center gap-1">
                              <span>{u.name}</span>
                              {isMe && (
                                <span className="px-1.5 py-0.5 rounded-full bg-emerald-600 text-white text-[9px] font-bold">
                                  나
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-stone-500 truncate">
                              {u.parish} · {u.role}
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-white border border-stone-200 text-[10px] font-bold text-stone-600 shrink-0">
                            📍 {u.zoneName}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Team Roster Button */}
        <button
          type="button"
          onClick={onOpenRoster}
          className="rounded-2xl px-2.5 sm:px-3 py-2 shadow-lg bg-slate-900 text-white hover:bg-slate-800 transition flex items-center gap-1.5 text-xs font-bold"
          title="신부님·대표단·기획팀·전례팀·홍보팀 조직도 보기"
        >
          <Users className="w-4 h-4 text-amber-300" />
          <span className="hidden md:inline">조직도</span>
          <span className="px-1.5 py-0.5 rounded-full bg-white/15 text-[10px] text-amber-200">
            {NPC_AGENTS.length}
          </span>
        </button>

        {/* Quick Zone / Team Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setDropdownOpen((v) => !v);
              setOnlineOpen(false);
            }}
            className="glass-panel rounded-2xl px-2.5 sm:px-3 py-2 shadow-lg flex items-center gap-1.5 text-xs font-bold text-slate-700 hover:bg-white transition"
          >
            <Compass className="w-4 h-4 text-[#0EA5E9]" />
            <span className="hidden lg:inline">순간이동</span>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {dropdownOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
              <div className="absolute right-0 mt-2 w-72 rounded-2xl bg-white/95 backdrop-blur-xl shadow-2xl border border-slate-200/80 p-2 z-20 animate-fade-in-up max-h-[75vh] overflow-y-auto custom-scroll">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  조직 / 부서 바로가기
                </div>
                <div className="space-y-0.5">
                  {ZONES.map((z) => (
                    <button
                      key={z.id}
                      type="button"
                      onClick={() => {
                        onTeleportZone(z.id);
                        setDropdownOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-left text-xs transition ${
                        currentZone.id === z.id
                          ? 'bg-slate-900 text-white font-bold'
                          : 'hover:bg-slate-100 text-slate-700 font-medium'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: z.color }}
                        />
                        <span className="truncate">{z.name}</span>
                      </span>
                    </button>
                  ))}
                </div>

                <div className="mt-2 pt-2 border-t border-slate-100 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                  부서별 캐릭터 바로 만나기
                </div>
                <div className="space-y-2 px-1 py-1">
                  {TEAM_GROUPS.map((group) => {
                    const members = NPC_AGENTS.filter((n) => n.teamId === group.id);
                    return (
                      <div key={group.id}>
                        <div className="text-[10px] font-extrabold text-slate-500 px-1 mb-1">
                          {group.emoji} {group.name} ({members.length})
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {members.map((m) => (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => {
                                onFocusNpc(m.id);
                                setDropdownOpen(false);
                              }}
                              className="px-2 py-1 rounded-lg text-[11px] font-bold bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-700 transition"
                            >
                              {m.name}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* MiniMap Toggle */}
        <button
          type="button"
          onClick={onToggleMiniMap}
          className={`glass-panel rounded-2xl px-2.5 py-2 shadow-lg text-xs font-bold transition hidden sm:flex items-center gap-1 ${
            showMiniMap ? 'text-[#0EA5E9] ring-1 ring-[#0EA5E9]/40' : 'text-slate-600'
          }`}
          title="미니맵 표시/숨기기"
        >
          🗺️ <span className="hidden xl:inline">미니맵</span>
        </button>

        {/* Sound Toggle */}
        <button
          type="button"
          onClick={onToggleSound}
          className={`glass-panel rounded-2xl p-2 shadow-lg transition ${
            soundOn
              ? 'text-[#7C3AED] ring-1 ring-[#7C3AED]/40 bg-violet-50/90'
              : 'text-slate-600 hover:bg-white'
          }`}
          title={soundOn ? '앰비언트 사운드 끄기' : '앰비언트 차임 사운드 켜기'}
          aria-label="배경 사운드 토글"
        >
          {soundOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
        </button>

        {/* Player Profile Chip */}
        <button
          type="button"
          onClick={onEditProfile}
          className="glass-panel rounded-2xl pl-1.5 pr-2.5 sm:pr-3 py-1 shadow-lg flex items-center gap-2 hover:bg-white transition"
          title="클릭하여 내 캐릭터 꾸미기 / 정보 수정"
        >
          <div className="shrink-0">
            <CharacterAvatar appearance={player.appearance} variant="portrait" size={32} />
          </div>
          <div className="text-left hidden md:block leading-tight">
            <div className="text-xs font-bold text-slate-800 max-w-[115px] truncate">
              {player.baptismalName
                ? `${player.nickname} · ${player.baptismalName}`
                : player.nickname || '이름 설정'}
            </div>
            <div className="text-[10px] text-slate-500 max-w-[115px] truncate">
              {player.parish} · {player.role}
            </div>
          </div>
        </button>
      </div>
    </header>
  );
}
