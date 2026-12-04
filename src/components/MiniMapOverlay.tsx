'use client';

import React from 'react';
import { NPC_AGENTS, WORLD_HEIGHT, WORLD_WIDTH, ZONES } from '@/data/eastRegionConfig';
import type { Point, ZoneId } from '@/types/basecamp';

interface MiniMapOverlayProps {
  playerPos: Point;
  currentZoneId: ZoneId;
  onTeleportZone: (zoneId: ZoneId) => void;
}

export default function MiniMapOverlay({
  playerPos,
  currentZoneId,
  onTeleportZone,
}: MiniMapOverlayProps) {
  const mapW = 196;
  const mapH = 130;
  const sx = mapW / WORLD_WIDTH;
  const sy = mapH / WORLD_HEIGHT;

  return (
    <div className="fixed bottom-20 right-3 z-20 hidden sm:block glass-panel rounded-2xl p-2 shadow-xl animate-fade-in-up">
      <div className="flex items-center justify-between mb-1.5 px-1">
        <span className="text-[10px] font-extrabold text-slate-600 tracking-wide">
          동부지역 조직 맵
        </span>
        <span className="text-[10px] text-slate-400">클릭 이동</span>
      </div>

      <div
        className="relative rounded-xl bg-[#EFE9DC] border border-slate-200/80 overflow-hidden"
        style={{ width: mapW, height: mapH }}
      >
        {/* Zones */}
        {ZONES.map((z) => {
          const active = z.id === currentZoneId;
          return (
            <button
              key={z.id}
              type="button"
              onClick={() => onTeleportZone(z.id)}
              title={`${z.name}으로 순간이동`}
              className="absolute rounded-md transition hover:brightness-95 flex items-center justify-center"
              style={{
                left: z.bounds.x * sx,
                top: z.bounds.y * sy,
                width: z.bounds.w * sx,
                height: z.bounds.h * sy,
                backgroundColor: z.softBg,
                border: active ? `2px solid ${z.color}` : `1px solid ${z.color}66`,
              }}
            >
              <span
                className="text-[8px] font-bold leading-none px-0.5 truncate"
                style={{ color: z.color }}
              >
                {z.shortName}
              </span>
            </button>
          );
        })}

        {/* NPC Dots */}
        {NPC_AGENTS.map((npc) => (
          <div
            key={npc.id}
            title={`${npc.name} (${npc.title})`}
            className="absolute w-2 h-2 rounded-full border border-white shadow-sm pointer-events-none"
            style={{
              left: npc.x * sx - 4,
              top: npc.y * sy - 4,
              backgroundColor: npc.avatarColor,
            }}
          />
        ))}

        {/* Player Marker */}
        <div
          className="absolute w-3 h-3 rounded-full bg-[#F45D48] border-2 border-white shadow-md pointer-events-none transition-all duration-75"
          style={{
            left: playerPos.x * sx - 6,
            top: playerPos.y * sy - 6,
          }}
        />
      </div>
    </div>
  );
}
