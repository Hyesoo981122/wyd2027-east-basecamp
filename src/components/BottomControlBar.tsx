'use client';

import React from 'react';
import {
  Armchair,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ClipboardList,
  Flame,
  Globe2,
  Laptop,
  Music,
  RotateCcw,
  Sparkles,
  Trees,
  Users,
  UsersRound,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { NPC_AGENTS, ZONES } from '@/data/eastRegionConfig';
import type { NearbyTarget, RoomSceneMode, ZoneConfig, ZoneId } from '@/types/basecamp';

type MoveDir = 'up' | 'down' | 'left' | 'right';

interface BottomControlBarProps {
  currentZone: ZoneConfig;
  nearbyTarget: NearbyTarget | null;
  zoom: number;
  isSitting: boolean;
  currentRoomMode: RoomSceneMode;
  onToggleSit: () => void;
  onChangeRoomMode: (zoneId: ZoneId, mode: RoomSceneMode) => void;
  onTeleportZone: (zoneId: ZoneId) => void;
  onOpenRoster: () => void;
  onInteractNearby: () => void;
  onZoomChange: (delta: number) => void;
  onResetZoom: () => void;
  onVirtualMoveStart?: (dir: MoveDir) => void;
  onVirtualMoveEnd?: (dir: MoveDir) => void;
}

const ZONE_ICONS: Record<ZoneConfig['iconName'], React.ReactNode> = {
  Sparkles: <Sparkles className="w-3.5 h-3.5" />,
  ClipboardList: <ClipboardList className="w-3.5 h-3.5" />,
  Flame: <Flame className="w-3.5 h-3.5" />,
  Globe2: <Globe2 className="w-3.5 h-3.5" />,
  Trees: <Trees className="w-3.5 h-3.5" />,
  Music: <Music className="w-3.5 h-3.5" />,
};

const TEAM_SCENE_ZONES: ZoneId[] = [
  'operations-office',
  'youth-chapel',
  'eco-garden',
  'media-studio',
  'meeting-room',
];

export default function BottomControlBar({
  currentZone,
  nearbyTarget,
  zoom,
  isSitting,
  currentRoomMode,
  onToggleSit,
  onChangeRoomMode,
  onTeleportZone,
  onOpenRoster,
  onInteractNearby,
  onZoomChange,
  onResetZoom,
  onVirtualMoveStart,
  onVirtualMoveEnd,
}: BottomControlBarProps) {
  const canSwitchRoomScene = TEAM_SCENE_ZONES.includes(currentZone.id);

  const dpadHandlers = (dir: MoveDir) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.preventDefault();
      onVirtualMoveStart?.(dir);
    },
    onPointerUp: () => onVirtualMoveEnd?.(dir),
    onPointerLeave: () => onVirtualMoveEnd?.(dir),
    onPointerCancel: () => onVirtualMoveEnd?.(dir),
  });

  return (
    <>
      {/* Mobile Ergonomic One-Thumb Virtual D-Pad + Quick Zoom (md:hidden) */}
      <div className="md:hidden fixed bottom-[86px] left-3 z-30 pointer-events-auto select-none">
        <div className="grid grid-cols-3 gap-1 w-[108px]">
          <div />
          <button
            type="button"
            {...dpadHandlers('up')}
            aria-label="위로 이동"
            className="w-8 h-8 rounded-xl bg-stone-900/75 text-white border border-white/25 flex items-center justify-center active:bg-amber-500 active:text-black shadow-lg touch-none"
          >
            <ArrowUp className="w-4 h-4" />
          </button>
          <div />
          <button
            type="button"
            {...dpadHandlers('left')}
            aria-label="왼쪽 이동"
            className="w-8 h-8 rounded-xl bg-stone-900/75 text-white border border-white/25 flex items-center justify-center active:bg-amber-500 active:text-black shadow-lg touch-none"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleSit}
            aria-label="앉기/서기"
            className={`w-8 h-8 rounded-xl border flex items-center justify-center shadow-lg text-[10px] font-black ${
              isSitting
                ? 'bg-amber-500 text-black border-amber-300'
                : 'bg-white/85 text-black border-stone-300'
            }`}
          >
            <Armchair className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            {...dpadHandlers('right')}
            aria-label="오른쪽 이동"
            className="w-8 h-8 rounded-xl bg-stone-900/75 text-white border border-white/25 flex items-center justify-center active:bg-amber-500 active:text-black shadow-lg touch-none"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
          <div />
          <button
            type="button"
            {...dpadHandlers('down')}
            aria-label="아래로 이동"
            className="w-8 h-8 rounded-xl bg-stone-900/75 text-white border border-white/25 flex items-center justify-center active:bg-amber-500 active:text-black shadow-lg touch-none"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
          <div />
        </div>
      </div>

      {/* Mobile Compact Zoom Controls (bottom-right) */}
      <div className="md:hidden fixed bottom-[92px] right-3 z-30 pointer-events-auto flex flex-col gap-1">
        <button
          type="button"
          onClick={() => onZoomChange(0.15)}
          aria-label="확대"
          className="w-9 h-9 rounded-xl glass-panel border border-white/70 shadow-lg flex items-center justify-center text-black active:scale-95"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onZoomChange(-0.15)}
          aria-label="축소"
          className="w-9 h-9 rounded-xl glass-panel border border-white/70 shadow-lg flex items-center justify-center text-black active:scale-95"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
      </div>

      {/* Bottom Dock */}
      <div className="fixed bottom-2.5 sm:bottom-3 left-2.5 sm:left-3 right-2.5 sm:right-3 z-30 pointer-events-none flex flex-col items-center gap-1.5 sm:gap-2">
        {/* Contextual Action Strip: Proximity Pill + Sit/Stand + Team Scene Mode */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {nearbyTarget && (
            <button
              type="button"
              onClick={onInteractNearby}
              className="pointer-events-auto flex items-center gap-1.5 sm:gap-2 rounded-full bg-slate-900/92 text-white px-3.5 sm:px-4 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold shadow-xl border border-white/20 hover:bg-slate-800 transition animate-fade-in-up"
            >
              <kbd className="hidden sm:inline px-1.5 py-0.5 rounded bg-white/20 font-mono text-[10px]">
                SPACE
              </kbd>
              <span className="text-amber-300">{nearbyTarget.name}</span>
              <span className="text-slate-300">· {nearbyTarget.actionHint}</span>
            </button>
          )}

          {/* Sit / Stand Toggle (Desktop/Tablet) */}
          <button
            type="button"
            onClick={onToggleSit}
            title="캐릭터 앉기 / 서기 전환 (단축키 C)"
            className={`hidden md:inline-flex pointer-events-auto items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold shadow-lg border transition ${
              isSitting
                ? 'bg-amber-600 text-white border-amber-400 hover:bg-amber-700'
                : 'glass-panel text-stone-800 border-amber-200/90 hover:bg-white'
            }`}
          >
            <Armchair className="w-3.5 h-3.5" />
            <span>{isSitting ? '일어나기 (C)' : '자리에 앉기 (C)'}</span>
          </button>

          {/* Per-Team Room Scene Mode Toggle (Work <-> Meeting) */}
          {canSwitchRoomScene && (
            <div className="pointer-events-auto glass-panel rounded-full p-0.5 sm:p-1 shadow-lg border border-amber-200/90 flex items-center gap-0.5 sm:gap-1">
              <span className="pl-2 pr-1 text-[10px] font-extrabold text-stone-500 hidden sm:inline">
                {currentZone.shortName} 풍경
              </span>
              <button
                type="button"
                onClick={() => onChangeRoomMode(currentZone.id, 'work')}
                className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-extrabold transition ${
                  currentRoomMode === 'work'
                    ? 'bg-stone-900 text-amber-200 shadow-xs'
                    : 'text-stone-600 hover:bg-white'
                }`}
              >
                <Laptop className="w-3 h-3" />
                <span>작업</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeRoomMode(currentZone.id, 'meeting')}
                className={`inline-flex items-center gap-1 px-2 sm:px-2.5 py-1 rounded-full text-[10px] sm:text-[11px] font-extrabold transition ${
                  currentRoomMode === 'meeting'
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'text-stone-600 hover:bg-white'
                }`}
              >
                <UsersRound className="w-3 h-3" />
                <span>회의</span>
              </button>
            </div>
          )}
        </div>

        {/* Main Dock */}
        <div className="pointer-events-auto w-full max-w-6xl flex items-center justify-between gap-2">
          {/* Quick Teleport Bar (6 Zones) */}
          <div className="glass-panel rounded-2xl p-1 sm:p-1.5 shadow-xl flex items-center gap-1 overflow-x-auto custom-scroll flex-1 sm:flex-initial">
            {ZONES.map((zone) => {
              const active = currentZone.id === zone.id;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => onTeleportZone(zone.id)}
                  className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl text-[11px] sm:text-xs font-bold whitespace-nowrap transition-all ${
                    active
                      ? 'text-white shadow-md'
                      : 'text-black hover:bg-white/90'
                  }`}
                  style={active ? { backgroundColor: zone.color } : undefined}
                >
                  {ZONE_ICONS[zone.iconName]}
                  <span>{zone.shortName}</span>
                </button>
              );
            })}
          </div>

          {/* Right Side: Roster Shortcut & Zoom Controls (Desktop) */}
          <div className="hidden lg:flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenRoster}
              className="glass-panel rounded-2xl px-3.5 py-2 shadow-xl bg-slate-900/95 text-amber-300 hover:bg-slate-800 transition flex items-center gap-1.5 text-xs font-bold"
              title="전체 조직도 보기"
            >
              <Users className="w-3.5 h-3.5" />
              <span>조직도 ({NPC_AGENTS.length}명)</span>
            </button>

            <div className="glass-panel rounded-2xl p-1 shadow-xl flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => onZoomChange(-0.15)}
                className="p-1.5 rounded-xl hover:bg-white text-slate-600 transition"
                title="축소"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onResetZoom}
                className="px-1.5 py-1 rounded-lg hover:bg-white text-[11px] font-bold text-slate-600 tabular-nums"
                title="기본 배율로 재설정"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={() => onZoomChange(0.15)}
                className="p-1.5 rounded-xl hover:bg-white text-slate-600 transition"
                title="확대"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={onResetZoom}
                className="p-1.5 rounded-xl hover:bg-white text-slate-500 transition"
                title="화면 중앙 정렬"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
