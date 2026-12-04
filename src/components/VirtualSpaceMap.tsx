'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  INTERACTIVE_OBJECTS,
  NPC_AGENTS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  ZONES,
} from '@/data/eastRegionConfig';
import type {
  InteractiveObjectId,
  NearbyTarget,
  NpcId,
  PlayerProfile,
  Point,
  RoomSceneMode,
  ZoneId,
} from '@/types/basecamp';
import CharacterAvatar from './CharacterAvatar';

type ResolvedTimeOfDay = 'morning' | 'day' | 'sunset' | 'night';

const TEAM_SCENE_ZONES: ZoneId[] = [
  'operations-office',
  'youth-chapel',
  'eco-garden',
  'media-studio',
  'meeting-room',
];

const ZONE_WHITEBOARD_ID: Partial<Record<ZoneId, InteractiveObjectId>> = {
  'operations-office': 'board-leaders',
  'youth-chapel': 'board-liturgy',
  'eco-garden': 'board-planning',
  'media-studio': 'board-pr',
};

/**
 * 각 팀 공간의 '캐릭터 전용 배치 안전 구역'
 * — 화이트보드·오브젝트 구역과 완전히 분리되어 이후 인원이 늘어나도 절대 화이트보드를 가리지 않습니다.
 */
const ROOM_CHAR_SAFE_ZONE: Partial<
  Record<ZoneId, { minX: number; maxX: number; minY: number; maxY: number; cols: number }>
> = {
  'operations-office': { minX: 350, maxX: 525, minY: 165, maxY: 365, cols: 2 },
  'youth-chapel': { minX: 1265, maxX: 1690, minY: 235, maxY: 385, cols: 4 },
  'eco-garden': { minX: 1280, maxX: 1475, minY: 855, maxY: 1015, cols: 2 },
  'media-studio': { minX: 280, maxX: 535, minY: 850, maxY: 1015, cols: 3 },
};

function computeSafeCharacterPosition(
  npc: (typeof NPC_AGENTS)[number],
  roomMode: RoomSceneMode,
  zoneMembers: typeof NPC_AGENTS,
  memberIndex: number
): { x: number; y: number } {
  const safe = ROOM_CHAR_SAFE_ZONE[npc.zoneId];
  const meetingPos = MEETING_SEAT_OFFSETS[npc.id];
  const baseX = roomMode === 'meeting' && meetingPos ? meetingPos.x : npc.x;
  const baseY = roomMode === 'meeting' && meetingPos ? meetingPos.y : npc.y;

  // 기본 인원(초기 배치)이 안전 구역 안에 있으면 유지하고,
  // 향후 팀원이 추가되거나 안전 구역을 벗어나면 화이트보드 영역을 피해 자동 정렬합니다.
  if (!safe) return { x: baseX, y: baseY };
  const isOverflowMember =
    (npc.zoneId === 'operations-office' && zoneMembers.length > 4) ||
    (npc.zoneId === 'youth-chapel' && zoneMembers.length > 8) ||
    (npc.zoneId === 'eco-garden' && zoneMembers.length > 4) ||
    (npc.zoneId === 'media-studio' && zoneMembers.length > 4);

  if (isOverflowMember) {
    const cols = Math.max(safe.cols, Math.ceil(Math.sqrt(zoneMembers.length * 1.3)));
    const rows = Math.max(1, Math.ceil(zoneMembers.length / cols));
    const col = memberIndex % cols;
    const row = Math.floor(memberIndex / cols);
    const gx = cols === 1 ? (safe.minX + safe.maxX) / 2 : safe.minX + ((safe.maxX - safe.minX) * col) / (cols - 1);
    const gy = rows === 1 ? (safe.minY + safe.maxY) / 2 : safe.minY + ((safe.maxY - safe.minY) * row) / (rows - 1);
    return { x: gx, y: gy };
  }

  return {
    x: Math.max(safe.minX, Math.min(safe.maxX, baseX)),
    y: Math.max(safe.minY, Math.min(safe.maxY, baseY)),
  };
}

/**
 * 팀 공간이 '회의 풍경(meeting)'일 때 팀원들이 테이블 주변에 둘러앉는 좌표
 * '작업 풍경(work)'일 때는 각자의 기본 워크스테이션 좌표(npc.x, npc.y)를 사용합니다.
 */
const MEETING_SEAT_OFFSETS: Record<string, { x: number; y: number }> = {
  // 대표단 4명 — 타원형 회의 테이블 둘레
  'leader-dohwan': { x: 382, y: 192 },
  'leader-jeongeun': { x: 486, y: 192 },
  'leader-minyoung': { x: 382, y: 296 },
  'leader-minji': { x: 486, y: 296 },
  // 기획팀 4명 — 워크숍 테이블 둘레
  'plan-naeun': { x: 1320, y: 882 },
  'plan-yeji': { x: 1420, y: 882 },
  'plan-dayeon': { x: 1320, y: 974 },
  'plan-yeonju': { x: 1420, y: 974 },
  // 홍보팀 4명 — 2x2 전원 개별 책상 ↔ 라운드 회의
  'pr-hojun': { x: 335, y: 880 },
  'pr-yujeong': { x: 465, y: 880 },
  'pr-eojin': { x: 335, y: 978 },
  'pr-hyesu': { x: 465, y: 978 },
  // 전례팀 8명 — 성전 중앙 라운드 회의
  'lit-mina': { x: 1325, y: 242 },
  'lit-juyoung': { x: 1420, y: 235 },
  'lit-jinkyung': { x: 1520, y: 235 },
  'lit-seonghyun': { x: 1615, y: 242 },
  'lit-eunjin': { x: 1325, y: 345 },
  'lit-yunyoung': { x: 1420, y: 352 },
  'lit-sohyun': { x: 1520, y: 352 },
  'lit-seoyeon': { x: 1615, y: 345 },
};

interface CandleParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

interface VirtualSpaceMapProps {
  player: PlayerProfile;
  playerPos: Point;
  targetPos: Point | null;
  isMoving: boolean;
  isSitting: boolean;
  facingLeft: boolean;
  roomModes: Record<ZoneId, RoomSceneMode>;
  nearbyTarget: NearbyTarget | null;
  activeNpcId: NpcId | null;
  npcStatusIndices: Record<NpcId, number>;
  activeSpeakerIds: Set<NpcId>;
  rosaryCount: number;
  candleBurstTick: number;
  soundOn: boolean;
  zoom: number;
  timeOfDay: ResolvedTimeOfDay;
  onMapClick: (worldPoint: Point) => void;
  onNpcClick: (npcId: NpcId) => void;
  onObjectClick: (objectId: InteractiveObjectId) => void;
  onChangeRoomMode: (zoneId: ZoneId, mode: RoomSceneMode) => void;
  onBirdcageClick: () => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** 책상 위 노트북 일러스트 */
function drawLaptop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  glowColor: string,
  t: number
) {
  ctx.save();
  // Base keyboard
  ctx.fillStyle = '#475569';
  drawRoundedRect(ctx, x - 14, y, 28, 12, 3);
  ctx.fill();
  // Glowing screen
  ctx.fillStyle = '#1E293B';
  drawRoundedRect(ctx, x - 13, y - 10, 26, 12, 2.5);
  ctx.fill();
  const pulse = 0.72 + Math.sin(t * 3 + x * 0.05) * 0.2;
  ctx.fillStyle = glowColor;
  ctx.globalAlpha = pulse;
  drawRoundedRect(ctx, x - 11, y - 8, 22, 8, 1.5);
  ctx.fill();
  ctx.restore();
}

/** 따뜻한 실내 화분(올리브/피커스 나무) */
function drawIndoorPlant(ctx: CanvasRenderingContext2D, x: number, y: number, r = 16) {
  ctx.save();
  ctx.fillStyle = 'rgba(28, 25, 23, 0.14)';
  ctx.beginPath();
  ctx.ellipse(x, y + r * 0.65, r * 0.85, r * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Terracotta pot
  ctx.fillStyle = '#B45309';
  ctx.beginPath();
  ctx.arc(x, y + 3, r * 0.58, 0, Math.PI * 2);
  ctx.fill();
  // Lush olive leaves
  ctx.fillStyle = '#4D7C0F';
  ctx.beginPath();
  ctx.arc(x - 4, y - 4, r * 0.62, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 2, r * 0.56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#65A30D';
  ctx.beginPath();
  ctx.arc(x, y - 7, r * 0.52, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** 따뜻한 산책로 황동 정원등 */
function drawWarmLantern(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.save();
  const glowR = 26 + Math.sin(t * 2.2 + x) * 3;
  const g = ctx.createRadialGradient(x, y, 2, x, y, glowR);
  g.addColorStop(0, 'rgba(251, 191, 36, 0.42)');
  g.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, glowR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#78350F';
  ctx.beginPath();
  ctx.arc(x, y, 5.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(x, y, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** 각 팀 공간의 고급 벽걸이형 디지털 화이트보드 (화이트 글래스 보드 + 마커 트레이 + 포스트잇) */
function drawDigitalWallBoard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  title: string,
  accent: string,
  t: number
) {
  ctx.save();
  // Soft warm ambient halo
  const glow = ctx.createRadialGradient(x, y, 8, x, y, 54);
  glow.addColorStop(0, `${accent}22`);
  glow.addColorStop(1, `${accent}00`);
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, 54, 0, Math.PI * 2);
  ctx.fill();

  // Sleek Bright White Glass Whiteboard Surface with Brushed Silver/Gold Bezel
  ctx.shadowColor = 'rgba(24, 24, 27, 0.18)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  drawRoundedRect(ctx, x - 54, y - 26, 108, 50, 9);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRect(ctx, x - 54, y - 26, 108, 50, 9);
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2.4;
  ctx.stroke();

  // Subtle whiteboard marker tray at bottom
  ctx.fillStyle = '#CBD5E1';
  drawRoundedRect(ctx, x - 36, y + 21, 72, 4.5, 2);
  ctx.fill();
  // Colored whiteboard markers sitting on tray
  ctx.fillStyle = '#18181B';
  ctx.fillRect(x - 24, y + 20, 10, 2.5);
  ctx.fillStyle = '#2563EB';
  ctx.fillRect(x - 10, y + 20, 10, 2.5);
  ctx.fillStyle = '#E11D48';
  ctx.fillRect(x + 4, y + 20, 10, 2.5);

  // Live indicator dot
  const pulse = 0.55 + Math.sin(t * 4 + x) * 0.45;
  ctx.fillStyle = `rgba(16, 185, 129, ${pulse})`;
  ctx.beginPath();
  ctx.arc(x - 44, y - 16, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Crisp Black Board Title
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 8.5px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, x + 3, y - 13);

  // Sketch stroke + Mini Post-its on bright whiteboard
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - 42, y + 2);
  ctx.quadraticCurveTo(x - 28, y - 6, x - 14, y + 4);
  ctx.quadraticCurveTo(x - 4, y + 10, x + 6, y);
  ctx.stroke();

  // Colorful Sticky Post-its on right side of whiteboard
  const miniColors = ['#FEF08A', '#FBCFE8', '#BAE6FD'];
  miniColors.forEach((c, idx) => {
    ctx.fillStyle = c;
    drawRoundedRect(ctx, x + 12 + idx * 12, y - 4 + (idx % 2) * 4, 11, 12, 2);
    ctx.fill();
  });
  ctx.restore();
}

/** 신부님 집무실 황동 새장 & 귀여운 애완 새(카나리아/잉꼬) */
function drawFatherBirdcage(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number
) {
  ctx.save();
  // Ground shadow
  ctx.fillStyle = 'rgba(41, 37, 36, 0.16)';
  ctx.beginPath();
  ctx.ellipse(x, y + 26, 20, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tall walnut pedestal stand
  ctx.strokeStyle = '#5C3A21';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x, y + 8);
  ctx.lineTo(x, y + 25);
  ctx.stroke();
  ctx.fillStyle = '#784A29';
  ctx.beginPath();
  ctx.ellipse(x, y + 25, 13, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Warm ambient glow behind cage
  const glow = ctx.createRadialGradient(x, y - 10, 4, x, y - 10, 34);
  glow.addColorStop(0, 'rgba(253, 224, 71, 0.32)');
  glow.addColorStop(1, 'rgba(253, 224, 71, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y - 10, 34, 0, Math.PI * 2);
  ctx.fill();

  // Brass Cage Base Tray
  ctx.fillStyle = '#B45309';
  drawRoundedRect(ctx, x - 18, y + 3, 36, 7, 3);
  ctx.fill();
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Cage Glass/Air Backdrop
  ctx.fillStyle = 'rgba(255, 251, 235, 0.55)';
  ctx.beginPath();
  ctx.arc(x, y - 14, 17, Math.PI, 0);
  ctx.lineTo(x + 17, y + 3);
  ctx.lineTo(x - 17, y + 3);
  ctx.closePath();
  ctx.fill();

  // Wooden Perch Bar inside cage
  ctx.strokeStyle = '#92400E';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(x - 13, y - 5);
  ctx.lineTo(x + 13, y - 5);
  ctx.stroke();

  // Animated Pet Bird (Golden Canary / Sky Parakeet) hopping & bobbing
  const hop = Math.abs(Math.sin(t * 3.6)) * 3.2;
  const sway = Math.sin(t * 1.8) * 3.5;
  const bx = x + sway;
  const by = y - 10 - hop;

  // Tail feathers
  ctx.fillStyle = '#0EA5E9';
  ctx.beginPath();
  ctx.moveTo(bx - 6, by + 1);
  ctx.lineTo(bx - 12, by + 5);
  ctx.lineTo(bx - 9, by - 1);
  ctx.closePath();
  ctx.fill();

  // Chubby bird body
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.ellipse(bx, by, 7.5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing flutter
  const wingLift = Math.sin(t * 11) * 1.6;
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.ellipse(bx - 1.5, by - 0.5 - wingLift * 0.4, 4.5, 2.8, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Head & cute eye & orange beak
  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.arc(bx + 5, by - 4, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1C1917';
  ctx.beginPath();
  ctx.arc(bx + 6.3, by - 4.8, 1.1, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F97316';
  ctx.beginPath();
  ctx.moveTo(bx + 9, by - 4.5);
  ctx.lineTo(bx + 12.8, by - 3.3);
  ctx.lineTo(bx + 9, by - 2.2);
  ctx.closePath();
  ctx.fill();

  // Brass Cage Dome & Bars
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 14, 17, Math.PI, 0);
  ctx.lineTo(x + 17, y + 3);
  ctx.lineTo(x - 17, y + 3);
  ctx.closePath();
  ctx.stroke();

  // Vertical brass bars
  ctx.strokeStyle = 'rgba(180, 83, 9, 0.72)';
  ctx.lineWidth = 1.1;
  [-10, -3.5, 3.5, 10].forEach((ox) => {
    const topY = y - 14 - Math.sqrt(Math.max(0, 17 * 17 - ox * ox));
    ctx.beginPath();
    ctx.moveTo(x + ox, topY);
    ctx.lineTo(x + ox, y + 3);
    ctx.stroke();
  });

  // Top hanging ring
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y - 34, 3.5, 0, Math.PI * 2);
  ctx.stroke();

  // Floating Musical Chirp Note ♪
  const notePhase = (t * 0.9) % 1;
  ctx.globalAlpha = Math.sin(notePhase * Math.PI);
  ctx.fillStyle = '#B45309';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('♪', x + 17 + notePhase * 6, y - 22 - notePhase * 14);
  ctx.restore();
}

/** 각 팀원 개인 책상 + 의자 + 모니터/노트북 워크스테이션 (팀별 고급 디자인) */
function drawPersonalWorkstation(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  variant: 'leaders' | 'liturgy' | 'pr' | 'planning',
  glowColor: string,
  t: number
) {
  ctx.save();
  const isCompact = variant === 'liturgy';
  const deskW = variant === 'pr' ? 104 : isCompact ? 82 : 94;
  const deskH = variant === 'pr' ? 32 : isCompact ? 25 : 29;
  const deskY = y + (isCompact ? 14 : 16);

  // 1. Ergonomic Chair backrest & seat behind seated character
  const chairFill =
    variant === 'leaders'
      ? '#3F271E'
      : variant === 'pr'
        ? '#E7E5E4'
        : variant === 'planning'
          ? '#166534'
          : '#78350F';
  const chairStroke = variant === 'pr' ? '#A8A29E' : '#1C1917';
  ctx.fillStyle = chairFill;
  drawRoundedRect(ctx, x - 18, y - 10, 36, 22, 9);
  ctx.fill();
  ctx.strokeStyle = chairStroke;
  ctx.lineWidth = 1.4;
  ctx.stroke();

  // 2. Individual Desk Shadow & Surface
  ctx.save();
  ctx.shadowColor = 'rgba(28, 25, 23, 0.2)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  drawRoundedRect(ctx, x - deskW / 2, deskY, deskW, deskH, 9);
  if (variant === 'pr') {
    const g = ctx.createLinearGradient(x - deskW / 2, deskY, x + deskW / 2, deskY + deskH);
    g.addColorStop(0, '#FFFDF9');
    g.addColorStop(0.55, '#F9F3E9');
    g.addColorStop(1, '#F1E6D6');
    ctx.fillStyle = g;
  } else if (variant === 'leaders') {
    ctx.fillStyle = '#6B4226';
  } else if (variant === 'planning') {
    ctx.fillStyle = '#92643E';
  } else {
    ctx.fillStyle = '#B8895C';
  }
  ctx.fill();
  ctx.restore();

  // Desk outer trim & inlay
  drawRoundedRect(ctx, x - deskW / 2, deskY, deskW, deskH, 9);
  ctx.strokeStyle =
    variant === 'pr'
      ? '#C49A6C'
      : variant === 'leaders'
        ? '#D4AF37'
        : variant === 'planning'
          ? '#D4AF37'
          : '#784A29';
  ctx.lineWidth = 2;
  ctx.stroke();

  if (variant === 'pr') {
    // Sleek Silver Studio Display + White Magic Keyboard for PR creative team
    drawRoundedRect(ctx, x - 26, deskY + 4, 52, 14, 3.5);
    ctx.fillStyle = '#E2E8F0';
    ctx.fill();
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    drawRoundedRect(ctx, x - 23, deskY + 6, 46, 10, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.fillStyle = glowColor;
    drawRoundedRect(ctx, x - 20, deskY + 8, 22 + Math.sin(t * 2 + x) * 4, 4, 1.5);
    ctx.fill();
    ctx.fillStyle = '#E0E7FF';
    drawRoundedRect(ctx, x + 8, deskY + 8, 12, 6, 1.5);
    ctx.fill();
    // White Magic Keyboard
    ctx.fillStyle = '#FFFFFF';
    drawRoundedRect(ctx, x - 16, deskY + 21, 26, 7, 2);
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    // Coffee mug / palette accent
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(x + 34, deskY + 16, 4, 0, Math.PI * 2);
    ctx.fill();
  } else if (variant === 'liturgy') {
    // Compact Sanctuary Desk: Laptop + Sheet Music / Missal Note
    drawLaptop(ctx, x - 10, deskY + 13, glowColor, t);
    ctx.fillStyle = '#FFFBEB';
    drawRoundedRect(ctx, x + 14, deskY + 7, 18, 13, 2);
    ctx.fill();
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 1;
    ctx.stroke();
  } else {
    // Executive / Botanical Desk: Glowing Laptop + Notebook + Cup
    drawLaptop(ctx, x - 6, deskY + 14, glowColor, t);
    ctx.fillStyle = '#FFFDF7';
    drawRoundedRect(ctx, x + 20, deskY + 8, 16, 14, 2);
    ctx.fill();
    ctx.fillStyle = variant === 'leaders' ? '#93C5FD' : '#86EFAC';
    ctx.fillRect(x + 22, deskY + 11, 11, 2.2);
    ctx.fillRect(x + 22, deskY + 15, 8, 2);
    // Warm desk cup
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(x - 32, deskY + 15, 3.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** 뉴욕 맨해튼 스카이라인 + 아침/낮/저녁/밤 실시간 하늘 배경 */
function drawNewYorkCityBackdrop(
  ctx: CanvasRenderingContext2D,
  vw: number,
  vh: number,
  camX: number,
  timeOfDay: ResolvedTimeOfDay,
  t: number
) {
  ctx.save();
  // 1. Dynamic Sky Gradient by Time of Day
  const skyGrad = ctx.createLinearGradient(0, 0, 0, vh);
  if (timeOfDay === 'morning') {
    skyGrad.addColorStop(0, '#3B82F6');
    skyGrad.addColorStop(0.36, '#93C5FD');
    skyGrad.addColorStop(0.7, '#FDE68A');
    skyGrad.addColorStop(1, '#FDBA74');
  } else if (timeOfDay === 'day') {
    skyGrad.addColorStop(0, '#0284C7');
    skyGrad.addColorStop(0.45, '#38BDF8');
    skyGrad.addColorStop(0.8, '#BAE6FD');
    skyGrad.addColorStop(1, '#E0F2FE');
  } else if (timeOfDay === 'sunset') {
    skyGrad.addColorStop(0, '#1E1B4B');
    skyGrad.addColorStop(0.32, '#7C2D12');
    skyGrad.addColorStop(0.62, '#F43F5E');
    skyGrad.addColorStop(0.84, '#FB923C');
    skyGrad.addColorStop(1, '#FDE047');
  } else {
    skyGrad.addColorStop(0, '#050816');
    skyGrad.addColorStop(0.45, '#0F172A');
    skyGrad.addColorStop(0.8, '#1E1B4B');
    skyGrad.addColorStop(1, '#312E81');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, vw, vh);

  // 2. Celestial Elements (Sun / Clouds / Twinkling Stars & Crescent Moon)
  if (timeOfDay === 'night') {
    for (let i = 0; i < 65; i++) {
      const sx = ((i * 173) % vw);
      const sy = ((i * 89) % Math.max(220, vh * 0.6));
      const twinkle = 0.35 + Math.abs(Math.sin(t * 2.2 + i * 1.3)) * 0.65;
      ctx.fillStyle = `rgba(254, 249, 195, ${twinkle})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 5 === 0 ? 1.8 : 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    // Luminous Crescent Moon
    const mx = vw * 0.84;
    const my = Math.min(120, vh * 0.16);
    const moonGlow = ctx.createRadialGradient(mx, my, 8, mx, my, 68);
    moonGlow.addColorStop(0, 'rgba(254, 240, 138, 0.36)');
    moonGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(mx, my, 68, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath();
    ctx.arc(mx, my, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0B1124';
    ctx.beginPath();
    ctx.arc(mx + 8, my - 5, 17, 0, Math.PI * 2);
    ctx.fill();
  } else if (timeOfDay === 'morning' || timeOfDay === 'sunset') {
    const sx = timeOfDay === 'morning' ? vw * 0.2 : vw * 0.78;
    const sy = vh * 0.24;
    const sunGlow = ctx.createRadialGradient(sx, sy, 10, sx, sy, 140);
    sunGlow.addColorStop(
      0,
      timeOfDay === 'morning' ? 'rgba(254, 243, 199, 0.92)' : 'rgba(253, 224, 71, 0.85)'
    );
    sunGlow.addColorStop(
      0.4,
      timeOfDay === 'morning' ? 'rgba(251, 191, 36, 0.32)' : 'rgba(249, 115, 22, 0.36)'
    );
    sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = sunGlow;
    ctx.beginPath();
    ctx.arc(sx, sy, 140, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = timeOfDay === 'morning' ? '#FFFBEB' : '#FDE047';
    ctx.beginPath();
    ctx.arc(sx, sy, 24, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Drifting NYC Daytime Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    for (let c = 0; c < 5; c++) {
      const cx = (((c * 340 + t * 10) % (vw + 240)) - 120);
      const cy = 62 + (c % 3) * 46;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 48, 16, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 26, cy - 8, 34, 14, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 24, cy - 4, 28, 12, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Panoramic Manhattan Skyline Silhouette (Parallax across entire viewport!)
  const parallax = -((camX - WORLD_WIDTH / 2) * 0.08);
  const horizonY = vh * 0.72;
  const towerFar =
    timeOfDay === 'night'
      ? '#0B132B'
      : timeOfDay === 'sunset'
        ? '#3B1E4A'
        : timeOfDay === 'morning'
          ? '#64748B'
          : '#475569';
  const towerNear =
    timeOfDay === 'night'
      ? '#111827'
      : timeOfDay === 'sunset'
        ? '#271535'
        : timeOfDay === 'morning'
          ? '#475569'
          : '#334155';
  const windowCol =
    timeOfDay === 'night'
      ? 'rgba(253, 224, 71, 0.85)'
      : timeOfDay === 'sunset'
        ? 'rgba(254, 215, 170, 0.78)'
        : timeOfDay === 'morning'
          ? 'rgba(254, 243, 199, 0.45)'
          : 'rgba(224, 242, 254, 0.45)';

  // Far Midtown Manhattan Towers
  ctx.fillStyle = towerFar;
  const farBuildings = [
    { x: -80, w: 68, h: 170 },
    { x: 10, w: 54, h: 210 },
    { x: 90, w: 72, h: 255 },
    { x: 200, w: 64, h: 195 },
    { x: 310, w: 80, h: 290 },
    { x: 430, w: 58, h: 220 },
    { x: 540, w: 74, h: 265 },
    { x: 670, w: 66, h: 310 },
    { x: 785, w: 82, h: 245 },
    { x: 920, w: 60, h: 275 },
    { x: 1030, w: 76, h: 215 },
    { x: 1150, w: 68, h: 250 },
    { x: 1270, w: 84, h: 200 },
    { x: 1400, w: 72, h: 235 },
  ];
  farBuildings.forEach((b) => {
    const bx = b.x + parallax * 0.5;
    ctx.fillRect(bx, horizonY - b.h, b.w, b.h + vh * 0.35);
  });

  // Iconic Landmark 1: One World Trade Center (Left Manhattan)
  const wtcX = vw * 0.14 + parallax;
  ctx.fillStyle = towerNear;
  ctx.beginPath();
  ctx.moveTo(wtcX - 30, vh);
  ctx.lineTo(wtcX - 24, horizonY - 260);
  ctx.lineTo(wtcX + 24, horizonY - 260);
  ctx.lineTo(wtcX + 30, vh);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = timeOfDay === 'night' ? '#38BDF8' : '#CBD5E1';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(wtcX, horizonY - 260);
  ctx.lineTo(wtcX, horizonY - 332);
  ctx.stroke();

  // Iconic Landmark 2: Empire State Building (Center-Left Manhattan)
  const esbX = vw * 0.42 + parallax;
  ctx.fillStyle = towerNear;
  ctx.fillRect(esbX - 34, horizonY - 210, 68, vh);
  ctx.fillRect(esbX - 24, horizonY - 265, 48, 60);
  ctx.fillRect(esbX - 15, horizonY - 305, 30, 44);
  ctx.fillRect(esbX - 7, horizonY - 325, 14, 24);
  // Empire State glowing crown spire
  ctx.strokeStyle =
    timeOfDay === 'night' || timeOfDay === 'sunset' ? '#FDE047' : '#E2E8F0';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(esbX, horizonY - 325);
  ctx.lineTo(esbX, horizonY - 375);
  ctx.stroke();
  if (timeOfDay === 'night' || timeOfDay === 'sunset') {
    const spirePulse = 0.5 + Math.sin(t * 3.2) * 0.5;
    ctx.fillStyle = `rgba(244, 63, 94, ${spirePulse})`;
    ctx.beginPath();
    ctx.arc(esbX, horizonY - 375, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Iconic Landmark 3: Chrysler Building Art-Deco Crown (Center-Right)
  const chX = vw * 0.66 + parallax;
  ctx.fillStyle = towerNear;
  ctx.fillRect(chX - 26, horizonY - 235, 52, vh);
  ctx.beginPath();
  ctx.moveTo(chX - 22, horizonY - 235);
  ctx.quadraticCurveTo(chX, horizonY - 315, chX + 22, horizonY - 235);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(chX, horizonY - 275);
  ctx.lineTo(chX, horizonY - 322);
  ctx.stroke();

  // Iconic Landmark 4: Brooklyn Bridge Suspension Towers & Cables (Right Horizon)
  const bbX = vw * 0.85 + parallax * 0.8;
  ctx.fillStyle = towerNear;
  ctx.fillRect(bbX - 55, horizonY - 125, 22, 170);
  ctx.fillRect(bbX + 55, horizonY - 125, 22, 170);
  ctx.strokeStyle =
    timeOfDay === 'night' ? 'rgba(253, 224, 71, 0.55)' : 'rgba(203, 213, 225, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(bbX - 130, horizonY - 40);
  ctx.quadraticCurveTo(bbX - 44, horizonY - 115, bbX - 44, horizonY - 120);
  ctx.quadraticCurveTo(bbX + 11, horizonY - 52, bbX + 66, horizonY - 120);
  ctx.quadraticCurveTo(bbX + 125, horizonY - 80, bbX + 155, horizonY - 40);
  ctx.stroke();

  // Sparkling Manhattan Skyscraper Windows
  ctx.fillStyle = windowCol;
  const litTowers = [
    { x: wtcX - 18, y: horizonY - 245, cols: 4, rows: 14 },
    { x: esbX - 24, y: horizonY - 200, cols: 5, rows: 12 },
    { x: chX - 18, y: horizonY - 220, cols: 4, rows: 12 },
  ];
  litTowers.forEach((lt, ti) => {
    for (let r = 0; r < lt.rows; r++) {
      for (let c = 0; c < lt.cols; c++) {
        if ((r * 3 + c * 7 + ti) % 4 === 0 && timeOfDay === 'night') continue;
        ctx.fillRect(lt.x + c * 10, lt.y + r * 14, 5, 7);
      }
    }
  });

  // Hudson / East River shimmering reflection at bottom edge
  const riverGrad = ctx.createLinearGradient(0, horizonY + 20, 0, vh);
  if (timeOfDay === 'night') {
    riverGrad.addColorStop(0, 'rgba(15, 23, 42, 0.85)');
    riverGrad.addColorStop(1, 'rgba(30, 41, 59, 0.96)');
  } else if (timeOfDay === 'sunset') {
    riverGrad.addColorStop(0, 'rgba(159, 18, 57, 0.42)');
    riverGrad.addColorStop(1, 'rgba(30, 27, 75, 0.72)');
  } else {
    riverGrad.addColorStop(0, 'rgba(56, 189, 248, 0.35)');
    riverGrad.addColorStop(1, 'rgba(14, 116, 144, 0.58)');
  }
  ctx.fillStyle = riverGrad;
  ctx.fillRect(0, horizonY + 18, vw, vh - horizonY);
  ctx.restore();
}

/** 맨해튼 애비뉴 도로 & 움직이는 뉴욕 옐로우 캡 택시 */
function drawManhattanAvenuesAndCabs(
  ctx: CanvasRenderingContext2D,
  timeOfDay: ResolvedTimeOfDay,
  t: number
) {
  ctx.save();
  // Outer Manhattan Asphalt Avenue surrounding the SoHo Rooftop Terrace
  drawRoundedRect(ctx, -46, -46, WORLD_WIDTH + 92, WORLD_HEIGHT + 92, 62);
  ctx.fillStyle = timeOfDay === 'night' ? '#1E293B' : '#334155';
  ctx.fill();
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 3;
  ctx.stroke();

  // NYC Double-Yellow Lane Markings
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.65)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([22, 18]);
  drawRoundedRect(ctx, -18, -18, WORLD_WIDTH + 36, WORLD_HEIGHT + 36, 54);
  ctx.stroke();
  ctx.setLineDash([]);

  // Animated NYC Yellow Cabs cruising along top & bottom Manhattan Avenues!
  const cabTopX = ((t * 115) % (WORLD_WIDTH + 120)) - 60;
  const cabBottomX = WORLD_WIDTH + 60 - ((t * 95 + 420) % (WORLD_WIDTH + 120));
  const drawYellowCab = (cx: number, cy: number, dir: 1 | -1) => {
    ctx.save();
    // Headlight beam at sunset/night
    if (timeOfDay === 'night' || timeOfDay === 'sunset') {
      const beam = ctx.createRadialGradient(cx + dir * 24, cy, 2, cx + dir * 34, cy, 42);
      beam.addColorStop(0, 'rgba(254, 249, 195, 0.55)');
      beam.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.arc(cx + dir * 34, cy, 42, 0, Math.PI * 2);
      ctx.fill();
    }
    drawRoundedRect(ctx, cx - 22, cy - 9, 44, 18, 6);
    ctx.fillStyle = '#FACC15';
    ctx.fill();
    ctx.strokeStyle = '#A16207';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    // Windshield & rooftop taxi sign
    ctx.fillStyle = '#1E293B';
    drawRoundedRect(ctx, cx - 10, cy - 6, 20, 12, 3);
    ctx.fill();
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(cx - 4, cy - 2.5, 8, 5);
    ctx.restore();
  };

  drawYellowCab(cabTopX, -14, 1);
  drawYellowCab(cabBottomX, WORLD_HEIGHT + 14, -1);

  // Subtle NYC Street Sign Pill at Top Entrance
  drawRoundedRect(ctx, 790, -28, 220, 24, 6);
  ctx.fillStyle = '#047857';
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 10.5px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🗽 WYD 2027 · NEW YORK AVE', 900, -12);
  ctx.restore();
}

export default function VirtualSpaceMap({
  player,
  playerPos,
  targetPos,
  isMoving,
  isSitting,
  facingLeft,
  roomModes,
  nearbyTarget,
  activeNpcId,
  npcStatusIndices,
  activeSpeakerIds,
  rosaryCount,
  candleBurstTick,
  soundOn,
  zoom,
  timeOfDay,
  onMapClick,
  onNpcClick,
  onObjectClick,
  onChangeRoomMode,
  onBirdcageClick,
}: VirtualSpaceMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayRef = useRef<HTMLDivElement | null>(null);

  const [viewport, setViewport] = useState({ width: 1280, height: 800 });
  const [hoveredNpcId, setHoveredNpcId] = useState<NpcId | null>(null);

  const playerPosRef = useRef(playerPos);
  const targetPosRef = useRef(targetPos);
  const isMovingRef = useRef(isMoving);
  const nearbyRef = useRef(nearbyTarget);
  const soundOnRef = useRef(soundOn);
  const zoomRef = useRef(zoom);
  const roomModesRef = useRef(roomModes);
  const timeOfDayRef = useRef<ResolvedTimeOfDay>(timeOfDay);
  const cameraRef = useRef<Point>({ x: playerPos.x, y: playerPos.y });
  const particlesRef = useRef<CandleParticle[]>([]);

  playerPosRef.current = playerPos;
  targetPosRef.current = targetPos;
  isMovingRef.current = isMoving;
  nearbyRef.current = nearbyTarget;
  soundOnRef.current = soundOn;
  zoomRef.current = zoom;
  roomModesRef.current = roomModes;
  timeOfDayRef.current = timeOfDay;

  useEffect(() => {
    if (candleBurstTick === 0) return;
    const colors = ['#FDE047', '#F59E0B', '#FB923C', '#FEF3C7', '#F45D48'];
    for (let i = 0; i < 28; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
      const speed = 0.7 + Math.random() * 2.1;
      particlesRef.current.push({
        x: 1385 + (Math.random() - 0.5) * 44,
        y: 138 + (Math.random() - 0.5) * 14,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.5,
        life: 0,
        maxLife: 45 + Math.random() * 35,
        size: 3 + Math.random() * 4.5,
        color: colors[i % colors.length],
      });
    }
  }, [candleBurstTick]);

  useEffect(() => {
    const updateSize = () => {
      if (!containerRef.current) return;
      setViewport({
        width: containerRef.current.clientWidth,
        height: containerRef.current.clientHeight,
      });
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    let rafId = 0;

    const render = (timeMs: number) => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const vw = viewport.width;
      const vh = viewport.height;
      if (canvas.width !== Math.floor(vw * dpr) || canvas.height !== Math.floor(vh * dpr)) {
        canvas.width = Math.floor(vw * dpr);
        canvas.height = Math.floor(vh * dpr);
      }

      const targetCamX = playerPosRef.current.x;
      const targetCamY = playerPosRef.current.y;
      cameraRef.current.x += (targetCamX - cameraRef.current.x) * 0.14;
      cameraRef.current.y += (targetCamY - cameraRef.current.y) * 0.14;

      const camX = cameraRef.current.x;
      const camY = cameraRef.current.y;
      const currentZoom = zoomRef.current;

      if (overlayRef.current) {
        const tx = vw / 2 - camX * currentZoom;
        const ty = vh / 2 - camY * currentZoom;
        overlayRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${currentZoom})`;
      }

      const t = timeMs / 1000;
      const tod = timeOfDayRef.current;

      ctx.save();
      ctx.scale(dpr, dpr);

      // NYC Manhattan Skyline + Dynamic Morning / Day / Sunset / Night Sky
      drawNewYorkCityBackdrop(ctx, vw, vh, camX, tod, t);

      ctx.translate(vw / 2, vh / 2);
      ctx.scale(currentZoom, currentZoom);
      ctx.translate(-camX, -camY);

      // Manhattan Avenue & Gliding Yellow NYC Taxis around the Rooftop Basecamp
      drawManhattanAvenuesAndCabs(ctx, tod, t);

      // 1. Manhattan SoHo Rooftop Terrace Courtyard (Adapts to Morning / Day / Sunset / Night)
      ctx.save();
      ctx.shadowColor =
        tod === 'night' ? 'rgba(0, 0, 0, 0.45)' : 'rgba(68, 45, 22, 0.22)';
      ctx.shadowBlur = 36;
      ctx.shadowOffsetY = 12;
      drawRoundedRect(ctx, 20, 20, WORLD_WIDTH - 40, WORLD_HEIGHT - 40, 48);
      ctx.fillStyle =
        tod === 'night'
          ? '#D6CEBE'
          : tod === 'sunset'
            ? '#F3E3CF'
            : tod === 'morning'
              ? '#F9F2E4'
              : '#F6EFE3';
      ctx.fill();
      ctx.restore();

      drawRoundedRect(ctx, 20, 20, WORLD_WIDTH - 40, WORLD_HEIGHT - 40, 48);
      ctx.strokeStyle = tod === 'night' ? '#94A3B8' : '#C9B393';
      ctx.lineWidth = 5;
      ctx.stroke();

      // Subtle Architectural Stone Tile Lines
      ctx.save();
      ctx.strokeStyle = 'rgba(168, 144, 114, 0.14)';
      ctx.lineWidth = 1;
      for (let gx = 60; gx < WORLD_WIDTH - 40; gx += 60) {
        ctx.beginPath();
        ctx.moveTo(gx, 40);
        ctx.lineTo(gx, WORLD_HEIGHT - 40);
        ctx.stroke();
      }
      for (let gy = 60; gy < WORLD_HEIGHT - 40; gy += 60) {
        ctx.beginPath();
        ctx.moveTo(40, gy);
        ctx.lineTo(WORLD_WIDTH - 40, gy);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Warm Travertine Walkways + Glowing Brass Garden Lanterns
      ctx.save();
      ctx.strokeStyle = '#E7D8C3';
      ctx.lineWidth = 56;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(740, 480);
      ctx.lineTo(480, 340);
      ctx.moveTo(1060, 480);
      ctx.lineTo(1320, 340);
      ctx.moveTo(740, 690);
      ctx.lineTo(480, 840);
      ctx.moveTo(1060, 690);
      ctx.lineTo(1320, 840);
      ctx.moveTo(900, 755);
      ctx.lineTo(900, 835);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 251, 242, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([10, 14]);
      ctx.stroke();
      ctx.restore();

      // Warm Garden Lanterns along walkways
      [
        [605, 382],
        [1190, 382],
        [605, 785],
        [1190, 785],
        [900, 330],
        [900, 840],
      ].forEach(([lx, ly]) => drawWarmLantern(ctx, lx, ly, t));

      // 3. Render 5 Boutique Architectural Rooms
      ZONES.forEach((zone) => {
        const { x, y, w, h } = zone.bounds;
        ctx.save();
        ctx.shadowColor = 'rgba(68, 45, 22, 0.12)';
        ctx.shadowBlur = 28;
        ctx.shadowOffsetY = 10;
        drawRoundedRect(ctx, x, y, w, h, 30);
        ctx.fillStyle = zone.softBg;
        ctx.fill();
        ctx.restore();

        // Warm wooden plank lines inside each room
        ctx.save();
        drawRoundedRect(ctx, x, y, w, h, 30);
        ctx.clip();
        ctx.strokeStyle = 'rgba(146, 114, 78, 0.11)';
        ctx.lineWidth = 1.2;
        for (let py = y + 28; py < y + h; py += 28) {
          ctx.beginPath();
          ctx.moveTo(x, py);
          ctx.lineTo(x + w, py);
          ctx.stroke();
        }
        ctx.restore();

        // Architectural double-trim wall border
        drawRoundedRect(ctx, x, y, w, h, 30);
        ctx.strokeStyle = '#C9B393';
        ctx.lineWidth = 4;
        ctx.stroke();
        drawRoundedRect(ctx, x + 5, y + 5, w - 10, h - 10, 26);
        ctx.strokeStyle = `${zone.color}38`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });

      // =========================================================================
      // ROOM 1 (CENTER): 지도 신부님 집무실 (Warm Pastoral Study)
      // =========================================================================
      {
        // Woven Champagne-Gold Rug in center of study
        ctx.save();
        drawRoundedRect(ctx, 665, 515, 470, 220, 22);
        ctx.fillStyle = '#EFE1C6';
        ctx.fill();
        ctx.strokeStyle = '#D4B483';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        drawRoundedRect(ctx, 678, 528, 444, 194, 16);
        ctx.strokeStyle = 'rgba(180, 120, 48, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        // Tall Walnut Bookshelf (North-Left & North-Right)
        [
          { bx: 650, by: 422, bw: 145 },
          { bx: 1008, by: 422, bw: 145 },
        ].forEach(({ bx, by, bw }) => {
          ctx.save();
          drawRoundedRect(ctx, bx, by, bw, 46, 8);
          ctx.fillStyle = '#5C3A21';
          ctx.fill();
          ctx.strokeStyle = '#3E2514';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          // Colorful Scripture & Theology Books
          const bookColors = ['#991B1B', '#1E3A8A', '#B45309', '#166534', '#F5F5F4', '#7C2D12', '#334155'];
          for (let i = 0; i < 11; i++) {
            ctx.fillStyle = bookColors[i % bookColors.length];
            ctx.fillRect(bx + 10 + i * 11.5, by + 8, 8.5, 29);
          }
          ctx.restore();
        });

        // Framed WYD 2027 D-Day Wall Board at (900, 470)
        ctx.save();
        drawRoundedRect(ctx, 822, 434, 156, 62, 12);
        ctx.fillStyle = '#292524';
        ctx.fill();
        ctx.strokeStyle = '#C88A2E';
        ctx.lineWidth = 3.5;
        ctx.stroke();
        ctx.fillStyle = '#FDE68A';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('WYD SEOUL 2027', 900, 458);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 10.5px sans-serif';
        ctx.fillText('지도 신부님 집무실 · D-DAY', 900, 479);
        ctx.restore();

        // Father's Dedicated Notice & KakaoTalk Board at (722, 486)
        ctx.save();
        drawRoundedRect(ctx, 666, 470, 112, 42, 10);
        ctx.fillStyle = '#FFFBEB';
        ctx.fill();
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 2.8;
        ctx.stroke();
        ctx.fillStyle = '#92400E';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('📜 신부님 공지 보드', 722, 488);
        ctx.fillStyle = '#B45309';
        ctx.font = 'bold 9px sans-serif';
        ctx.fillText('공지 작성 · 카톡 발송', 722, 503);
        ctx.restore();

        // Father's Private Approval & Sign-off Vault Board at (1062, 486)
        ctx.save();
        drawRoundedRect(ctx, 1006, 470, 112, 42, 10);
        ctx.fillStyle = '#292524';
        ctx.fill();
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 2.8;
        ctx.stroke();
        ctx.fillStyle = '#FDE68A';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('🔐 신부님 결재·승인', 1062, 488);
        ctx.fillStyle = '#F5F5F4';
        ctx.font = 'bold 8.5px sans-serif';
        ctx.fillText('암호 잠금 · 결재함', 1062, 503);
        ctx.restore();

        // Vintage Brass Birdcage & Animated Pet Bird in Father's Study!
        drawFatherBirdcage(ctx, 1138, 535, t);

        // Executive Pastoral Oak Desk (Right side where Fr. 차풍 요한드라살 works!)
        ctx.save();
        ctx.shadowColor = 'rgba(41, 37, 36, 0.2)';
        ctx.shadowBlur = 14;
        ctx.shadowOffsetY = 6;
        drawRoundedRect(ctx, 945, 598, 160, 74, 12);
        ctx.fillStyle = '#784A29';
        ctx.fill();
        ctx.restore();
        drawRoundedRect(ctx, 945, 598, 160, 74, 12);
        ctx.strokeStyle = '#4A2B16';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        // Leather desk blotter
        drawRoundedRect(ctx, 975, 610, 72, 46, 6);
        ctx.fillStyle = '#3F271E';
        ctx.fill();
        // Open Bible on desk
        ctx.fillStyle = '#FFFBEB';
        ctx.fillRect(986, 618, 22, 28);
        ctx.fillRect(1010, 618, 22, 28);
        ctx.strokeStyle = '#C88A2E';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(986, 618, 46, 28);
        // Brass Desk Lamp emitting golden light pool
        const lampGlow = ctx.createRadialGradient(1078, 622, 4, 1078, 622, 48);
        lampGlow.addColorStop(0, 'rgba(253, 224, 71, 0.45)');
        lampGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = lampGlow;
        ctx.beginPath();
        ctx.arc(1078, 622, 48, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#D97706';
        ctx.beginPath();
        ctx.arc(1078, 622, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FEF08A';
        ctx.beginPath();
        ctx.arc(1078, 622, 4.5, 0, Math.PI * 2);
        ctx.fill();
        // Laptop on Father's desk
        drawLaptop(ctx, 965, 646, '#BAE6FD', t);

        // Cozy Visitor Counseling Area (Left side of study: 2 leather armchairs + tea table)
        ctx.save();
        // Armchair 1
        drawRoundedRect(ctx, 688, 560, 52, 46, 14);
        ctx.fillStyle = '#8C5332';
        ctx.fill();
        ctx.strokeStyle = '#5C341D';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Armchair 2
        drawRoundedRect(ctx, 688, 634, 52, 46, 14);
        ctx.fillStyle = '#8C5332';
        ctx.fill();
        ctx.stroke();
        // Round Tea Table with two warm teacups
        ctx.fillStyle = '#A67247';
        ctx.beginPath();
        ctx.arc(782, 620, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#5C341D';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(773, 614, 5, 0, Math.PI * 2);
        ctx.arc(791, 627, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawIndoorPlant(ctx, 650, 735, 16);
        drawIndoorPlant(ctx, 1148, 735, 16);
      }

      // =========================================================================
      // ROOM 2 (TOP-LEFT): 동부 지역 대표단 — 럭셔리 전략 살롱 & 대리석 테이블
      // =========================================================================
      {
        // Luxury Deep Navy & Champagne Woven Carpet
        ctx.save();
        drawRoundedRect(ctx, 306, 124, 254, 244, 24);
        ctx.fillStyle = '#EAE4D8';
        ctx.fill();
        ctx.strokeStyle = '#C8A96E';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        drawRoundedRect(ctx, 316, 134, 234, 224, 18);
        ctx.strokeStyle = 'rgba(30, 58, 138, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();

        // Espresso & Tea Credenza Bar along South-Left Wall
        ctx.save();
        drawRoundedRect(ctx, 132, 368, 140, 38, 10);
        ctx.fillStyle = '#5C3A21';
        ctx.fill();
        ctx.strokeStyle = '#C8A96E';
        ctx.lineWidth = 2;
        ctx.stroke();
        // Espresso machine & cups
        ctx.fillStyle = '#27272A';
        drawRoundedRect(ctx, 148, 376, 26, 22, 4);
        ctx.fill();
        ctx.fillStyle = '#F5F5F4';
        ctx.beginPath();
        ctx.arc(194, 387, 5, 0, Math.PI * 2);
        ctx.arc(212, 387, 5, 0, Math.PI * 2);
        ctx.arc(230, 387, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // VOC·POC Framed Glass Whiteboard at (210, 175)
        ctx.save();
        drawRoundedRect(ctx, 132, 132, 154, 74, 12);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 3;
        ctx.stroke();
        const stickies = ['#FEF08A', '#FBCFE8', '#BAE6FD', '#BBF7D0', '#FED7AA'];
        stickies.forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.fillRect(146 + idx * 25, 148, 19, 19);
        });
        ctx.fillStyle = '#64748B';
        ctx.fillRect(146, 176, 120, 5);
        ctx.fillRect(146, 187, 86, 5);
        ctx.restore();

        // Team Digital Board at (205, 300)
        drawDigitalWallBoard(ctx, 205, 300, '대표단 화이트보드', '#2563EB', t);

        if ((roomModesRef.current['operations-office'] || 'work') === 'meeting') {
          // Executive Leather Chairs around Table
          [384, 488].forEach((cx) => {
            ctx.fillStyle = '#3F271E';
            drawRoundedRect(ctx, cx - 20, 186, 40, 16, 7);
            ctx.fill();
            drawRoundedRect(ctx, cx - 20, 288, 40, 16, 7);
            ctx.fill();
          });

          // Grand Executive Walnut & Champagne Marble-Inlay Conference Table
          ctx.save();
          ctx.shadowColor = 'rgba(28, 25, 23, 0.2)';
          ctx.shadowBlur = 16;
          ctx.shadowOffsetY = 6;
          drawRoundedRect(ctx, 340, 204, 190, 82, 30);
          ctx.fillStyle = '#6B4226';
          ctx.fill();
          ctx.restore();
          drawRoundedRect(ctx, 340, 204, 190, 82, 30);
          ctx.strokeStyle = '#D4AF37';
          ctx.lineWidth = 2.5;
          ctx.stroke();
          // Warm marble center runner
          drawRoundedRect(ctx, 398, 218, 74, 54, 12);
          ctx.fillStyle = '#F7F1E5';
          ctx.fill();

          // 4 Glowing Laptops on the Conference Table
          drawLaptop(ctx, 384, 222, '#93C5FD', t);
          drawLaptop(ctx, 488, 222, '#A5F3FC', t + 1);
          drawLaptop(ctx, 384, 268, '#FDE68A', t + 2);
          drawLaptop(ctx, 488, 268, '#C4B5FD', t + 3);
        } else {
          // 대표단 4명 전원 개별 이그제큐티브 책상 (라이문도 · 모니카 · 데레사 · 루치아)
          [
            { x: 375, y: 175, glow: '#93C5FD' },
            { x: 495, y: 175, glow: '#A5F3FC' },
            { x: 375, y: 305, glow: '#FDE68A' },
            { x: 495, y: 305, glow: '#C4B5FD' },
          ].forEach((seat, idx) =>
            drawPersonalWorkstation(ctx, seat.x, seat.y, 'leaders', seat.glow, t + idx)
          );
        }

        // Warm Brass Pendant Glow over table
        const leaderGlow = ctx.createRadialGradient(435, 245, 8, 435, 245, 76);
        leaderGlow.addColorStop(0, 'rgba(253, 224, 71, 0.22)');
        leaderGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = leaderGlow;
        ctx.beginPath();
        ctx.arc(435, 245, 76, 0, Math.PI * 2);
        ctx.fill();

        drawIndoorPlant(ctx, 108, 415, 16);
        drawIndoorPlant(ctx, 548, 415, 15);
      }

      // =========================================================================
      // ROOM 3 (TOP-RIGHT): 전례부 · 전례팀 — 스테인드글라스 성전 & 그랜드 피아노 아틀리에
      // =========================================================================
      {
        // Stained Glass Lancet Archway on North Wall
        ctx.save();
        const archColors = ['#F59E0B', '#F43F5E', '#38BDF8', '#A855F7'];
        archColors.forEach((col, idx) => {
          ctx.fillStyle = `${col}30`;
          drawRoundedRect(ctx, 1265 + idx * 120, 74, 48, 22, 10);
          ctx.fill();
          ctx.strokeStyle = '#C8A96E';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        });
        // Warm golden & rose stained glass sunbeams
        const beamGrad = ctx.createLinearGradient(1230, 80, 1670, 420);
        beamGrad.addColorStop(0, 'rgba(251, 191, 36, 0.26)');
        beamGrad.addColorStop(0.5, 'rgba(244, 114, 182, 0.1)');
        beamGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = beamGrad;
        ctx.beginPath();
        ctx.moveTo(1260, 75);
        ctx.lineTo(1480, 75);
        ctx.lineTo(1650, 435);
        ctx.lineTo(1380, 435);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Luxury Burgundy & Gold Sanctuary Carpet Runner
        ctx.save();
        drawRoundedRect(ctx, 1432, 186, 74, 248, 12);
        ctx.fillStyle = 'rgba(153, 27, 27, 0.13)';
        ctx.fill();
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();

        // Polished Ebony Grand Piano (Luxury Curved Silhouette + Brass Accent!)
        ctx.save();
        ctx.shadowColor = 'rgba(24, 24, 27, 0.26)';
        ctx.shadowBlur = 12;
        ctx.shadowOffsetY = 5;
        ctx.fillStyle = '#18181B';
        ctx.beginPath();
        ctx.moveTo(1320, 426);
        ctx.lineTo(1320, 392);
        ctx.quadraticCurveTo(1355, 382, 1395, 395);
        ctx.quadraticCurveTo(1432, 405, 1442, 426);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        // Ivory & Ebony Keys
        ctx.fillStyle = '#FFFDF9';
        ctx.fillRect(1328, 417, 86, 8);
        ctx.fillStyle = '#18181B';
        for (let k = 0; k < 10; k++) {
          if (k % 7 !== 2 && k % 7 !== 6) {
            ctx.fillRect(1334 + k * 8.2, 417, 3.8, 5);
          }
        }

        // Choir Sheet Music Stands (Meeting Mode) OR 8 Individual Liturgy Desks (Work Mode)
        if ((roomModesRef.current['youth-chapel'] || 'work') === 'meeting') {
          [1330, 1470, 1585].forEach((mx) => {
            ctx.fillStyle = '#78350F';
            ctx.fillRect(mx - 10, 305, 20, 14);
            ctx.fillStyle = '#FFFBEB';
            ctx.fillRect(mx - 8, 307, 16, 10);
          });
        } else {
          // 전례팀 8명 전원 개별 책상 (2행 x 4열)
          const litGlows = ['#FECDD3', '#FDE68A', '#FED7AA', '#FEF08A', '#FBCFE8', '#BAE6FD', '#BBF7D0', '#DDD6FE'];
          [
            { x: 1265, y: 255 },
            { x: 1400, y: 255 },
            { x: 1535, y: 255 },
            { x: 1670, y: 255 },
            { x: 1265, y: 368 },
            { x: 1400, y: 368 },
            { x: 1535, y: 368 },
            { x: 1670, y: 368 },
          ].forEach((seat, idx) =>
            drawPersonalWorkstation(
              ctx,
              seat.x,
              seat.y,
              'liturgy',
              litGlows[idx % litGlows.length],
              t + idx * 0.6
            )
          );
        }

        // Rosary Candle Altar at (1435, 145)
        ctx.save();
        drawRoundedRect(ctx, 1377, 118, 116, 48, 12);
        ctx.fillStyle = '#FFF7ED';
        ctx.fill();
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 3;
        ctx.stroke();
        [1401, 1423, 1447, 1469].forEach((cx, idx) => {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(cx - 4, 130, 8, 20);
          const flicker = Math.sin(t * 7 + idx * 1.5) * 1.5;
          ctx.fillStyle = '#F59E0B';
          ctx.beginPath();
          ctx.ellipse(cx, 125 + flicker * 0.4, 4.5, 6.5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FEF08A';
          ctx.beginPath();
          ctx.arc(cx, 126, 2.2, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();

        // Prayer Wall Corkboard at (1625, 145)
        ctx.save();
        drawRoundedRect(ctx, 1582, 116, 86, 54, 10);
        ctx.fillStyle = '#F5D0A9';
        ctx.fill();
        ctx.strokeStyle = '#B45309';
        ctx.lineWidth = 3;
        ctx.stroke();
        const noteColors = ['#FEF08A', '#FBCFE8', '#BAE6FD', '#BBF7D0', '#DDD6FE', '#FDE68A'];
        noteColors.forEach((c, idx) => {
          ctx.fillStyle = c;
          const nx = 1594 + (idx % 3) * 22;
          const ny = 124 + Math.floor(idx / 3) * 20;
          ctx.fillRect(nx, ny, 16, 15);
        });
        ctx.restore();

        // 전례팀 화이트보드 at (1272, 145) — 전용 북측 벽면 구역 (캐릭터 절대 가림 없음!)
        drawDigitalWallBoard(ctx, 1272, 145, '전례팀 화이트보드', '#F45D48', t);

        drawIndoorPlant(ctx, 1712, 130, 15);
      }

      // =========================================================================
      // ROOM 4 (BOTTOM-LEFT): 홍보부 · 홍보팀 — 럭셔리 에디토리얼 미디어 펜트하우스 스튜디오
      // =========================================================================
      {
        // Boutique Charcoal-Champagne Studio Carpet with Gold Double Trim
        ctx.save();
        drawRoundedRect(ctx, 218, 804, 360, 286, 24);
        ctx.fillStyle = '#ECE5DA';
        ctx.fill();
        ctx.strokeStyle = '#C8A96E';
        ctx.lineWidth = 2.6;
        ctx.stroke();
        drawRoundedRect(ctx, 228, 814, 340, 266, 18);
        ctx.strokeStyle = 'rgba(24, 24, 27, 0.16)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();

        // Illuminated "ON AIR · WYD CREATIVE STUDIO" Marquee Sign
        ctx.save();
        drawRoundedRect(ctx, 278, 782, 248, 34, 10);
        ctx.fillStyle = '#18181B';
        ctx.fill();
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        const onAirGlow = 0.6 + Math.sin(t * 4) * 0.4;
        ctx.fillStyle = `rgba(244, 63, 94, ${onAirGlow})`;
        ctx.beginPath();
        ctx.arc(298, 799, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FDE68A';
        ctx.font = 'bold 10.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('ON AIR · WYD CREATIVE STUDIO', 410, 803);
        ctx.restore();

        // Dual Studio Softbox Lights casting warm editorial spotlights
        [246, 554].forEach((sx, idx) => {
          ctx.save();
          const coneGrad = ctx.createRadialGradient(sx, 835, 6, 400, 910, 145);
          coneGrad.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
          coneGrad.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = coneGrad;
          ctx.beginPath();
          ctx.arc(sx + (idx === 0 ? 55 : -55), 880, 90, 0, Math.PI * 2);
          ctx.fill();
          // Softbox head
          ctx.fillStyle = '#27272A';
          drawRoundedRect(ctx, sx - 13, 822, 26, 18, 5);
          ctx.fill();
          ctx.fillStyle = '#FEF9C3';
          ctx.fillRect(sx - 9, 826, 18, 10);
          ctx.restore();
        });

        if ((roomModesRef.current['media-studio'] || 'work') === 'meeting') {
          // Chic Ivory Marble & White-Oak Editorial Studio Meeting Table
          ctx.save();
          ctx.shadowColor = 'rgba(120, 90, 58, 0.22)';
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 7;
          drawRoundedRect(ctx, 275, 902, 250, 56, 16);
          const deskGrad = ctx.createLinearGradient(275, 902, 525, 958);
          deskGrad.addColorStop(0, '#FFFDF9');
          deskGrad.addColorStop(0.5, '#F9F3E9');
          deskGrad.addColorStop(1, '#F2E7D8');
          ctx.fillStyle = deskGrad;
          ctx.fill();
          ctx.restore();

          drawRoundedRect(ctx, 275, 902, 250, 56, 16);
          ctx.strokeStyle = '#C49A6C';
          ctx.lineWidth = 2.6;
          ctx.stroke();

          drawLaptop(ctx, 335, 922, '#F43F5E', t);
          drawLaptop(ctx, 465, 922, '#8B5CF6', t + 1);
          drawLaptop(ctx, 335, 944, '#0EA5E9', t + 2);
          drawLaptop(ctx, 465, 944, '#F59E0B', t + 3);
        } else {
          // 홍보팀 4명 전원 개별 크리에이티브 스튜디오 책상 (막시모 · 피데스 · 헬레나 · 소피아 모두 완비!)
          [
            { x: 315, y: 865, glow: '#F43F5E' },
            { x: 485, y: 865, glow: '#8B5CF6' },
            { x: 315, y: 990, glow: '#0EA5E9' },
            { x: 485, y: 990, glow: '#F59E0B' },
          ].forEach((seat, idx) =>
            drawPersonalWorkstation(ctx, seat.x, seat.y, 'pr', seat.glow, t + idx * 0.8)
          );
        }

        // Sleek Silver Cinema Camera on tripod stand + Compact Lounge Bench along South Edge
        ctx.save();
        drawRoundedRect(ctx, 326, 1068, 148, 26, 12);
        ctx.fillStyle = '#B0724A';
        ctx.fill();
        ctx.strokeStyle = '#7C4A2D';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,251,235,0.35)';
        ctx.beginPath();
        ctx.moveTo(375, 1071);
        ctx.lineTo(375, 1091);
        ctx.moveTo(425, 1071);
        ctx.lineTo(425, 1091);
        ctx.stroke();
        // Sleek Silver Cinema Camera on tripod stand
        ctx.fillStyle = '#475569';
        drawRoundedRect(ctx, 232, 1062, 26, 16, 4);
        ctx.fill();
        ctx.strokeStyle = '#CBD5E1';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = '#38BDF8';
        ctx.beginPath();
        ctx.arc(260, 1070, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Chic Ivory & Champagne-Gold Vintage Jukebox at (155, 865)
        ctx.save();
        drawRoundedRect(ctx, 125, 848, 60, 58, 18);
        ctx.fillStyle = '#FAF3E8';
        ctx.fill();
        ctx.strokeStyle = soundOnRef.current ? '#F59E0B' : '#C89B54';
        ctx.lineWidth = 2.8;
        ctx.stroke();
        [0, 1, 2, 3].forEach((bar) => {
          const h = soundOnRef.current ? 8 + Math.abs(Math.sin(t * 6 + bar * 1.4)) * 16 : 6;
          ctx.fillStyle = bar % 2 === 0 ? '#E11D48' : '#D97706';
          ctx.fillRect(137 + bar * 10, 892 - h, 6, h);
        });
        ctx.restore();

        // 홍보팀 디지털 보드 at (155, 995)
        drawDigitalWallBoard(ctx, 155, 995, '홍보팀 화이트보드', '#A855F7', t);

        drawIndoorPlant(ctx, 106, 1086, 16);
        drawIndoorPlant(ctx, 566, 1086, 15);
      }

      // =========================================================================
      // ROOM 5 (BOTTOM-RIGHT): 기획부 · 기획팀 — 보태니컬 글래스하우스 & 건축 기획 스튜디오
      // =========================================================================
      {
        // Sunlit Conservatory Glass Skylight Beams
        ctx.save();
        const glassGrad = ctx.createLinearGradient(1230, 760, 1650, 1080);
        glassGrad.addColorStop(0, 'rgba(254, 243, 199, 0.28)');
        glassGrad.addColorStop(1, 'rgba(167, 243, 208, 0)');
        ctx.fillStyle = glassGrad;
        ctx.beginPath();
        ctx.moveTo(1240, 755);
        ctx.lineTo(1560, 755);
        ctx.lineTo(1710, 1040);
        ctx.lineTo(1320, 1040);
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        // Botanical Sage & Gold Bordered Rug beneath Drafting Island
        ctx.save();
        drawRoundedRect(ctx, 1252, 858, 236, 148, 22);
        ctx.fillStyle = '#E6EFE6';
        ctx.fill();
        ctx.strokeStyle = '#C8A96E';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();

        // Shimmering Han River Reflecting Stream + Stepping Stones
        ctx.save();
        ctx.strokeStyle = '#60A5FA';
        ctx.lineWidth = 34;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(1235, 1080);
        ctx.bezierCurveTo(1380, 1038, 1550, 1110, 1715, 1025);
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
        ctx.lineWidth = 2.8;
        ctx.setLineDash([14, 22]);
        ctx.lineDashOffset = -t * 18;
        ctx.stroke();
        ctx.restore();

        if ((roomModesRef.current['eco-garden'] || 'work') === 'meeting') {
          // Architect's Oak Drafting & Planning Island Table with Brass Trim
          ctx.save();
          ctx.shadowColor = 'rgba(41, 37, 36, 0.18)';
          ctx.shadowBlur = 16;
          ctx.shadowOffsetY = 6;
          drawRoundedRect(ctx, 1272, 895, 196, 68, 16);
          ctx.fillStyle = '#8B5E3C';
          ctx.fill();
          ctx.restore();
          drawRoundedRect(ctx, 1272, 895, 196, 68, 16);
          ctx.strokeStyle = '#D4AF37';
          ctx.lineWidth = 2.2;
          ctx.stroke();

          // Illuminated East Region Route Map on Table
          drawRoundedRect(ctx, 1335, 906, 70, 44, 5);
          ctx.fillStyle = '#FEFCE8';
          ctx.fill();
          ctx.strokeStyle = '#059669';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(1344, 938);
          ctx.quadraticCurveTo(1370, 912, 1396, 932);
          ctx.stroke();
          ctx.fillStyle = '#EF4444';
          ctx.beginPath();
          ctx.arc(1344, 938, 3, 0, Math.PI * 2);
          ctx.arc(1370, 922, 3, 0, Math.PI * 2);
          ctx.arc(1396, 932, 3, 0, Math.PI * 2);
          ctx.fill();

          // 2 Open Laptops on Planning Island
          drawLaptop(ctx, 1304, 922, '#BBF7D0', t);
          drawLaptop(ctx, 1436, 922, '#FDE68A', t + 1.5);
        } else {
          // 기획팀 4명 전원 개별 보태니컬 오크 책상 (프란체스카 로마나 · 엘리사벳 · 비비안나 · 엘리사벳)
          [
            { x: 1300, y: 860, glow: '#BBF7D0' },
            { x: 1430, y: 860, glow: '#FDE68A' },
            { x: 1300, y: 985, glow: '#A7F3D0' },
            { x: 1430, y: 985, glow: '#BAE6FD' },
          ].forEach((seat, idx) =>
            drawPersonalWorkstation(ctx, seat.x, seat.y, 'planning', seat.glow, t + idx * 0.7)
          );
        }

        // Lush Botanical Planters
        drawIndoorPlant(ctx, 1242, 800, 18);
        drawIndoorPlant(ctx, 1702, 795, 20);
        drawIndoorPlant(ctx, 1704, 940, 17);

        // Eco Signpost at (1620, 855)
        drawRoundedRect(ctx, 1570, 826, 100, 56, 10);
        ctx.fillStyle = '#064E3B';
        ctx.fill();
        ctx.strokeStyle = '#D4AF37';
        ctx.lineWidth = 2.5;
        ctx.stroke();
        ctx.fillStyle = '#D1FAE5';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('온숨 ECO TOUR', 1620, 850);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '10px sans-serif';
        ctx.fillText('동구릉 · 한강길', 1620, 868);

        // 기획팀 디지털 보드 at (1610, 960)
        drawDigitalWallBoard(ctx, 1610, 960, '기획팀 화이트보드', '#10B981', t);
      }

      // =========================================================================
      // ROOM 6 (BOTTOM-CENTER): 동부지역 대회의실 (Executive Conference Hall)
      // =========================================================================
      {
        // Large Presentation Projector Screen at (900, 868)
        ctx.save();
        drawRoundedRect(ctx, 795, 840, 210, 52, 10);
        ctx.fillStyle = '#1C1917';
        ctx.fill();
        ctx.strokeStyle = '#C88A2E';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.fillStyle = '#FDE68A';
        ctx.font = 'bold 11.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('WYD 2027 동부지역 대회의실', 900, 862);
        ctx.fillStyle = '#E7E5E4';
        ctx.font = '10px sans-serif';
        ctx.fillText('전체 연합 회의 · 타이머 · 실시간 회의록', 900, 880);
        ctx.restore();

        // Warm Champagne Carpet beneath Conference Table
        drawRoundedRect(ctx, 688, 922, 424, 156, 22);
        ctx.fillStyle = '#EFE1C6';
        ctx.fill();
        ctx.strokeStyle = '#D4B483';
        ctx.lineWidth = 2;
        ctx.stroke();

        // 8 Cushioned Conference Chairs (4 top, 4 bottom)
        [755, 850, 950, 1045].forEach((cx) => {
          ctx.fillStyle = '#57534E';
          drawRoundedRect(ctx, cx - 18, 934, 36, 18, 7);
          ctx.fill();
          drawRoundedRect(ctx, cx - 18, 1046, 36, 18, 7);
          ctx.fill();
        });

        // Grand Executive Walnut Conference Table
        ctx.save();
        ctx.shadowColor = 'rgba(28, 25, 23, 0.2)';
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 6;
        drawRoundedRect(ctx, 725, 956, 350, 86, 20);
        ctx.fillStyle = '#784A29';
        ctx.fill();
        ctx.restore();
        drawRoundedRect(ctx, 725, 956, 350, 86, 20);
        ctx.strokeStyle = '#4A2B16';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // 4 Glowing Laptops & Coffee Cups on Grand Conference Table
        drawLaptop(ctx, 770, 976, '#BAE6FD', t);
        drawLaptop(ctx, 900, 976, '#FDE68A', t + 1);
        drawLaptop(ctx, 1030, 976, '#BBF7D0', t + 2);
        drawLaptop(ctx, 835, 1022, '#DDD6FE', t + 3);
        drawLaptop(ctx, 965, 1022, '#FECDD3', t + 4);

        // Warm pendant light pool over center of table
        const confGlow = ctx.createRadialGradient(900, 998, 12, 900, 998, 95);
        confGlow.addColorStop(0, 'rgba(253, 224, 71, 0.2)');
        confGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
        ctx.fillStyle = confGlow;
        ctx.beginPath();
        ctx.arc(900, 998, 95, 0, Math.PI * 2);
        ctx.fill();

        drawIndoorPlant(ctx, 662, 1086, 15);
        drawIndoorPlant(ctx, 1138, 1086, 15);
      }

      // 4. Gently Drifting Warm Golden Light Motes across Basecamp
      ctx.save();
      for (let i = 0; i < 18; i++) {
        const mx = ((i * 197 + t * 12) % (WORLD_WIDTH - 120)) + 60;
        const my = ((i * 131 + Math.sin(t + i) * 28) % (WORLD_HEIGHT - 120)) + 60;
        ctx.fillStyle = 'rgba(251, 191, 36, 0.25)';
        ctx.beginPath();
        ctx.arc(mx, my, 2.5 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 5. Proximity Highlight Ring
      if (nearbyRef.current) {
        const nb = nearbyRef.current;
        const pulse = 36 + Math.sin(t * 5) * 5;
        ctx.save();
        ctx.beginPath();
        ctx.arc(nb.x, nb.y, pulse, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.78)';
        ctx.lineWidth = 3;
        ctx.setLineDash([7, 6]);
        ctx.stroke();
        ctx.restore();
      }

      // 6. Click-to-Move Path
      if (targetPosRef.current) {
        const tp = targetPosRef.current;
        const pp = playerPosRef.current;
        ctx.save();
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.45)';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(pp.x, pp.y);
        ctx.lineTo(tp.x, tp.y);
        ctx.stroke();

        const r = 10 + ((t * 28) % 16);
        ctx.setLineDash([]);
        ctx.strokeStyle = `rgba(217, 119, 6, ${Math.max(0, 1 - (r - 10) / 16)})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 7. Player subtle golden ground halo
      {
        const pp = playerPosRef.current;
        ctx.save();
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.42)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(pp.x, pp.y + 18, 24, 9, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 8. Candle Sparkle Particles
      if (particlesRef.current.length > 0) {
        const nextParticles: CandleParticle[] = [];
        particlesRef.current.forEach((p) => {
          p.x += p.vx;
          p.y += p.vy;
          p.vy -= 0.015;
          p.life += 1;
          if (p.life < p.maxLife) {
            const alpha = 1 - p.life / p.maxLife;
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
            nextParticles.push(p);
          }
        });
        particlesRef.current = nextParticles;
      }

      ctx.restore();

      // 9. Subtle Time-of-Day Atmospheric Screen Glaze (Morning / Sunset / Night)
      if (tod !== 'day') {
        ctx.save();
        ctx.scale(dpr, dpr);
        if (tod === 'morning') {
          const morningGlow = ctx.createLinearGradient(0, 0, vw, vh);
          morningGlow.addColorStop(0, 'rgba(254, 243, 199, 0.14)');
          morningGlow.addColorStop(1, 'rgba(251, 191, 36, 0.06)');
          ctx.fillStyle = morningGlow;
        } else if (tod === 'sunset') {
          const sunsetGlow = ctx.createLinearGradient(0, 0, vw, vh);
          sunsetGlow.addColorStop(0, 'rgba(244, 63, 94, 0.12)');
          sunsetGlow.addColorStop(0.5, 'rgba(251, 146, 60, 0.15)');
          sunsetGlow.addColorStop(1, 'rgba(124, 45, 18, 0.12)');
          ctx.fillStyle = sunsetGlow;
        } else {
          const nightGlow = ctx.createLinearGradient(0, 0, 0, vh);
          nightGlow.addColorStop(0, 'rgba(15, 23, 42, 0.24)');
          nightGlow.addColorStop(1, 'rgba(30, 27, 75, 0.18)');
          ctx.fillStyle = nightGlow;
        }
        ctx.fillRect(0, 0, vw, vh);
        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [viewport]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    const worldX = (cx - viewport.width / 2) / zoom + cameraRef.current.x;
    const worldY = (cy - viewport.height / 2) / zoom + cameraRef.current.y;
    onMapClick({
      x: Math.max(45, Math.min(WORLD_WIDTH - 45, worldX)),
      y: Math.max(45, Math.min(WORLD_HEIGHT - 45, worldY)),
    });
  };

  return (
    <div
      ref={containerRef}
      onClick={handleCanvasClick}
      className="relative w-full h-screen overflow-hidden cursor-pointer touch-none"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />

      {/* Synchronized World-Space Crisp DOM Overlay */}
      <div
        ref={overlayRef}
        className="absolute top-0 left-0 origin-top-left pointer-events-none"
        style={{ width: WORLD_WIDTH, height: WORLD_HEIGHT }}
      >
        {/* Boutique Room Name Plates + Per-Team Work/Meeting Mode Toggle */}
        {ZONES.map((zone) => {
          const hasSceneToggle = TEAM_SCENE_ZONES.includes(zone.id);
          const mode = roomModes[zone.id] || 'work';
          return (
            <div
              key={zone.id}
              className="absolute flex items-center gap-1.5 rounded-full px-3 py-1 bg-[#FFFDF9]/94 backdrop-blur-sm shadow-sm border border-amber-200/80 pointer-events-auto"
              style={{
                left: zone.bounds.x + 16,
                top: zone.bounds.y + 12,
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <span className="w-2.5 h-2.5 rounded-full shrink-0 bg-black" />
              <span className="text-xs font-black text-black">{zone.name}</span>
              <span className="text-[10px] font-bold text-black/65 hidden sm:inline">
                {zone.englishName}
              </span>
              {hasSceneToggle && (
                <button
                  type="button"
                  onClick={() =>
                    onChangeRoomMode(zone.id, mode === 'work' ? 'meeting' : 'work')
                  }
                  title="클릭하여 작업 풍경 ↔ 회의 풍경 전환"
                  className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold transition border ${
                    mode === 'meeting'
                      ? 'bg-amber-600 text-white border-amber-500 shadow-xs'
                      : 'bg-stone-100 text-stone-700 border-stone-200 hover:bg-stone-200'
                  }`}
                >
                  {mode === 'meeting' ? '🤝 회의 중' : '💻 작업 중'}
                </button>
              )}
              {ZONE_WHITEBOARD_ID[zone.id] && (
                <button
                  type="button"
                  onClick={() => onObjectClick(ZONE_WHITEBOARD_ID[zone.id]!)}
                  title={`${zone.shortName} 디지털 화이트보드 바로 열기`}
                  className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-white text-black border border-slate-300 hover:bg-black hover:text-amber-300 transition shadow-xs"
                >
                  🧑‍🏫 화이트보드
                </button>
              )}
              {zone.id === 'welcome-plaza' && (
                <button
                  type="button"
                  onClick={() => onObjectClick('father-approval-desk')}
                  title="신부님 전용 결재 · 승인함 열기 (암호 잠금)"
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-stone-900 text-amber-300 border border-amber-400/70 hover:bg-amber-700 hover:text-white transition shadow-xs"
                >
                  🔐 결재 · 승인
                </button>
              )}
            </div>
          );
        })}

        {/* Clickable Pet Birdcage Hitbox inside Father's Study */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onBirdcageClick();
          }}
          style={{
            left: 1138,
            top: 530,
            transform: 'translate(-50%, -50%)',
          }}
          title="신부님 집무실 애완 새에게 인사하기"
          className="pointer-events-auto absolute z-10 group flex flex-col items-center focus:outline-none"
        >
          <div className="w-12 h-14 rounded-full" />
          <span className="-mt-1 px-2 py-0.5 rounded-full bg-[#FFFDF9]/95 border border-amber-300/90 text-[10px] font-extrabold text-amber-900 shadow-sm group-hover:bg-amber-500 group-hover:text-white transition whitespace-nowrap">
            🐦 애완 새
          </span>
        </button>

        {/* Interactive Objects Hitboxes & Labels */}
        {INTERACTIVE_OBJECTS.map((obj) => {
          const isNear = nearbyTarget?.type === 'object' && nearbyTarget.id === obj.id;
          return (
            <button
              key={obj.id}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onObjectClick(obj.id);
              }}
              style={{
                left: obj.x,
                top: obj.y,
                transform: 'translate(-50%, -50%)',
              }}
              className="pointer-events-auto absolute group flex flex-col items-center focus:outline-none z-[26]"
            >
              <div
                className={`mt-14 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-md border transition-all whitespace-nowrap flex items-center gap-1 ${
                  isNear
                    ? 'bg-stone-900 text-amber-200 border-amber-400 scale-105'
                    : 'bg-[#FFFDF9]/95 text-stone-800 border-amber-200/80 group-hover:bg-stone-900 group-hover:text-amber-200'
                }`}
              >
                <span>{obj.iconEmoji}</span>
                <span>{obj.shortLabel}</span>
                {obj.id === 'rosary-altar' && (
                  <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-amber-400/25 text-amber-700 group-hover:text-amber-300 text-[10px] font-extrabold">
                    {rosaryCount.toLocaleString()}단
                  </span>
                )}
              </div>
              {isNear && (
                <span className="mt-1 px-2 py-0.5 rounded-full bg-[#D9533F] text-white text-[10px] font-bold shadow animate-bounce">
                  Space / 클릭
                </span>
              )}
            </button>
          );
        })}

        {/* 21 East Region Characters (Dynamic Work / Meeting Scene Positions & Seated Poses) */}
        {NPC_AGENTS.map((npc) => {
          const statusIdx = npcStatusIndices[npc.id] ?? 0;
          const statusText = npc.statusMessages[statusIdx % npc.statusMessages.length];
          const isSelected = activeNpcId === npc.id;
          const isNear = nearbyTarget?.type === 'npc' && nearbyTarget.id === npc.id;
          const isHovered = hoveredNpcId === npc.id;
          const showBubble =
            isSelected || isNear || isHovered || activeSpeakerIds.has(npc.id);

          const roomMode = roomModes[npc.zoneId] || 'work';
          const zoneMembers = NPC_AGENTS.filter((m) => m.zoneId === npc.zoneId);
          const memberIndex = zoneMembers.findIndex((m) => m.id === npc.id);
          const safePos = computeSafeCharacterPosition(npc, roomMode, zoneMembers, memberIndex);
          const displayX = safePos.x;
          const displayY = safePos.y;
          // 모든 팀원(대표단·전례팀·기획팀·홍보팀 소피아 포함)과 지도 신부님이 각자 개별 책상에서 앉아 일하는 모습
          const npcIsSitting = true;

          return (
            <button
              key={npc.id}
              type="button"
              onMouseEnter={() => setHoveredNpcId(npc.id)}
              onMouseLeave={() => setHoveredNpcId((prev) => (prev === npc.id ? null : prev))}
              onClick={(e) => {
                e.stopPropagation();
                onNpcClick(npc.id);
              }}
              style={{
                left: displayX,
                top: displayY,
                transform: 'translate(-50%, -50%)',
                zIndex: isHovered || isSelected ? 30 : showBubble ? 20 : 12,
              }}
              className="pointer-events-auto absolute group flex flex-col items-center focus:outline-none transition-all duration-500"
            >
              {showBubble && (
                <div
                  key={`${npc.id}-${statusIdx}`}
                  className="absolute bottom-full mb-2 w-max max-w-[205px] rounded-2xl bg-[#FFFDF9]/96 backdrop-blur-md px-2.5 py-1.5 shadow-lg border border-amber-200/90 text-[11px] font-semibold text-stone-700 leading-snug animate-fade-in-up pointer-events-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shrink-0" />
                    <span className="truncate">{statusText}</span>
                  </div>
                  <div className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-2.5 h-2.5 bg-[#FFFDF9] border-r border-b border-amber-200/90 rotate-45" />
                </div>
              )}

              <div className="relative">
                {(isSelected || isNear) && (
                  <span
                    className="absolute -inset-2 rounded-full animate-pulse-ring"
                    style={{ backgroundColor: `${npc.avatarColor}44` }}
                  />
                )}
                <div
                  className={`relative transition-transform duration-200 group-hover:scale-110 ${
                    isSelected ? 'scale-110 drop-shadow-xl' : 'drop-shadow-md'
                  }`}
                >
                  <CharacterAvatar
                    appearance={npc.appearance}
                    variant="fullbody"
                    isSitting={npcIsSitting}
                    size={npc.appearance.isPriest ? 64 : 54}
                  />
                </div>
              </div>

              <div className="-mt-1 flex items-center gap-1 rounded-full bg-white/95 text-black px-2.5 py-0.5 text-[10px] font-extrabold shadow-md whitespace-nowrap border border-black/25">
                <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-stone-100 text-black border border-stone-300">
                  {npc.teamLabel === '지도 신부님' ? '집무실' : npc.teamLabel}
                </span>
                <span className="text-[11px] font-black text-black">{npc.name}</span>
              </div>
            </button>
          );
        })}

        {/* Player Full-Body Walking/Sitting 2D Character + Companion Pet + Nameplate */}
        <div
          className="absolute pointer-events-none flex flex-col items-center z-25"
          style={{
            left: playerPos.x,
            top: playerPos.y - 12,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <CharacterAvatar
            appearance={player.appearance}
            variant="fullbody"
            isMoving={isMoving}
            isSitting={isSitting && !isMoving}
            facingLeft={facingLeft}
            size={64}
            className="drop-shadow-lg"
          />
          <div className="-mt-1 px-2.5 py-0.5 rounded-full bg-white/95 shadow-md border border-black/25 flex items-center gap-1 whitespace-nowrap">
            <span className="text-[11px] font-black text-black">
              {player.baptismalName
                ? `${player.nickname} · ${player.baptismalName}`
                : player.nickname || '방문자'}
            </span>
            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black bg-stone-100 text-black border border-stone-300">
              {player.role}
            </span>
          </div>
          <span className="text-[10px] font-semibold text-stone-600 bg-[#FFFDF9]/85 px-1.5 rounded-full mt-0.5 border border-amber-200/50">
            {player.parish}
          </span>
        </div>
      </div>
    </div>
  );
}
