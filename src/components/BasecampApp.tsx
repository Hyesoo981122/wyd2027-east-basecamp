'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AVATAR_COLORS,
  detectZoneAtPoint,
  EAST_REGION_PARISHES,
  getNpcById,
  getZoneById,
  INITIAL_OPS_CHECKLIST,
  INITIAL_PRAYER_NOTES,
  INTERACTIVE_OBJECTS,
  NPC_AGENTS,
  TEAM_GROUPS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
  WYD_EVENT_INFO,
  ZONES,
} from '@/data/eastRegionConfig';
import { ambientAudio, type AmbientTrackId } from '@/lib/ambientAudio';
import { generateSmartMockReply } from '@/lib/mockAgentEngine';
import type {
  ChatMessage,
  InteractiveObjectId,
  NearbyTarget,
  NpcId,
  OpsChecklistItem,
  PlayerProfile,
  Point,
  PrayerNote,
  RoomSceneMode,
  TimeOfDayMode,
  ZoneId,
} from '@/types/basecamp';
import type { BoardCategory, OnlineUserPresence } from '@/types/community';
import AgentDrawer from './AgentDrawer';
import BottomControlBar from './BottomControlBar';
import LeftQuickDock from './LeftQuickDock';
import MiniMapOverlay from './MiniMapOverlay';
import CalendarModal from './modals/CalendarModal';
import DevRequestsModal from './modals/DevRequestsModal';
import InquiryBoardModal from './modals/InquiryBoardModal';
import ObjectModalRouter from './modals/ObjectModalRouter';
import PhotoAlbumModal from './modals/PhotoAlbumModal';
import TaskCommandModal from './modals/TaskCommandModal';
import TeamWorkspaceModal from './modals/TeamWorkspaceModal';
import OnboardingModal from './OnboardingModal';
import PasscodeGateModal from './PasscodeGateModal';
import TeamRosterModal from './TeamRosterModal';
import TopDashboardBar from './TopDashboardBar';
import VirtualSpaceMap from './VirtualSpaceMap';

const STORAGE_KEYS = {
  gate: 'wyd2027_gate_unlocked',
  profile: 'wyd2027_player_profile',
  rosary: 'wyd2027_rosary_count',
  prayers: 'wyd2027_prayer_notes',
  checklist: 'wyd2027_ops_checklist',
  roomModes: 'wyd2027_room_modes',
  timeOfDay: 'wyd2027_time_of_day',
};

const DEFAULT_ROOM_MODES: Record<ZoneId, RoomSceneMode> = {
  'welcome-plaza': 'work',
  'operations-office': 'work',
  'youth-chapel': 'work',
  'eco-garden': 'work',
  'media-studio': 'work',
  'meeting-room': 'meeting',
};

function resolveTimeOfDay(
  mode: TimeOfDayMode,
  hour: number
): 'morning' | 'day' | 'sunset' | 'night' {
  if (mode !== 'auto') return mode;
  if (hour >= 6 && hour < 11) return 'morning';
  if (hour >= 11 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'sunset';
  return 'night';
}

const DEFAULT_PLAYER: PlayerProfile = {
  nickname: '',
  baptismalName: '',
  parish: EAST_REGION_PARISHES[0],
  role: '청년',
  avatarColor: AVATAR_COLORS[0].hex,
  avatarStyle: 'classic',
  appearance: {
    hairStyle: 'bob',
    hairColor: '#2E1E19',
    skinTone: '#FFE5D0',
    outfitStyle: 'oxford-crop',
    bottomStyle: 'wide-denim',
    outfitColor: '#2563EB',
    outfitAccent: '#DBEAFE',
    outerwear: 'cardigan',
    shoes: 'german-trainer',
    handProp: 'bible',
    pet: 'none',
    glasses: false,
    isPriest: false,
    isBishop: false,
    headAccessory: 'none',
  },
};

function formatNowTime(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function createInitialChats(): Record<NpcId, ChatMessage[]> {
  const record: Record<NpcId, ChatMessage[]> = {};
  NPC_AGENTS.forEach((npc) => {
    record[npc.id] = [
      {
        id: `welcome-${npc.id}`,
        role: 'assistant',
        content: npc.greeting,
        timestamp: '방금 전',
      },
    ];
  });
  return record;
}

function createInitialStatusIndices(): Record<NpcId, number> {
  const record: Record<NpcId, number> = {};
  NPC_AGENTS.forEach((npc, idx) => {
    record[npc.id] = idx % npc.statusMessages.length;
  });
  return record;
}

export default function BasecampApp() {
  const [player, setPlayer] = useState<PlayerProfile>(DEFAULT_PLAYER);
  const [gateUnlocked, setGateUnlocked] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [profileChecked, setProfileChecked] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [showTeamRoster, setShowTeamRoster] = useState(false);
  const [showPhotoAlbum, setShowPhotoAlbum] = useState(false);
  const [showInquiryBoard, setShowInquiryBoard] = useState(false);
  const [showDevRequests, setShowDevRequests] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showTaskCommand, setShowTaskCommand] = useState(false);
  const [taskCommandTab, setTaskCommandTab] = useState<'orders' | 'reports' | 'approvals'>('orders');
  const [teamBoardCategory, setTeamBoardCategory] = useState<BoardCategory | null>(null);

  const [playerPos, setPlayerPos] = useState<Point>(ZONES[0].teleportPoint);
  const [targetPos, setTargetPos] = useState<Point | null>(null);
  const [isMoving, setIsMoving] = useState(false);
  const [isSitting, setIsSitting] = useState(false);
  const [roomModes, setRoomModes] = useState<Record<ZoneId, RoomSceneMode>>(DEFAULT_ROOM_MODES);
  const [facingLeft, setFacingLeft] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [timeOfDayMode, setTimeOfDayMode] = useState<TimeOfDayMode>('auto');
  const [currentHour, setCurrentHour] = useState<number>(() => new Date().getHours());

  const [activeNpcId, setActiveNpcId] = useState<NpcId | null>(null);
  const [activeObjectId, setActiveObjectId] = useState<InteractiveObjectId | null>(null);
  const [pendingAction, setPendingAction] = useState<
    { type: 'npc'; id: NpcId } | { type: 'object'; id: InteractiveObjectId } | null
  >(null);

  const [aiMode, setAiMode] = useState<'live' | 'demo'>('demo');
  const [aiProvider, setAiProvider] = useState<string>('mock');
  const [chatMap, setChatMap] = useState<Record<NpcId, ChatMessage[]>>(createInitialChats);
  const [chatLoading, setChatLoading] = useState(false);

  const [npcStatusIndices, setNpcStatusIndices] = useState<Record<NpcId, number>>(
    createInitialStatusIndices
  );
  const [speakerRotationTick, setSpeakerRotationTick] = useState(0);
  const [tickerNpcIdx, setTickerNpcIdx] = useState(0);

  const [rosaryCount, setRosaryCount] = useState(WYD_EVENT_INFO.initialRosaryDecades);
  const [candleBurstTick, setCandleBurstTick] = useState(0);
  const [prayerNotes, setPrayerNotes] = useState<PrayerNote[]>(INITIAL_PRAYER_NOTES);
  const [opsChecklist, setOpsChecklist] = useState<OpsChecklistItem[]>(INITIAL_OPS_CHECKLIST);

  const [soundOn, setSoundOn] = useState(false);
  const [audioTrack, setAudioTrack] = useState<AmbientTrackId>('peace-chime');
  const [onlineUsers, setOnlineUsers] = useState<OnlineUserPresence[]>([]);
  const [mySessionId, setMySessionId] = useState<string>('');
  const [toast, setToast] = useState<{
    message: string;
    actionLabel?: string;
    onAction?: () => void;
  } | null>(null);

  const posRef = useRef<Point>(ZONES[0].teleportPoint);
  const targetRef = useRef<Point | null>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const pendingRef = useRef(pendingAction);
  pendingRef.current = pendingAction;

  const showToast = useCallback(
    (message: string, actionLabel?: string, onAction?: () => void) => {
      setToast({ message, actionLabel, onAction });
    },
    []
  );

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3400);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth < 768) {
        setZoom(0.72);
        setShowMiniMap(false);
      }

      try {
        const savedTod = localStorage.getItem(STORAGE_KEYS.timeOfDay) as TimeOfDayMode | null;
        if (savedTod && ['auto', 'morning', 'day', 'sunset', 'night'].includes(savedTod)) {
          setTimeOfDayMode(savedTod);
        }

        const savedGate = localStorage.getItem(STORAGE_KEYS.gate);
        setGateUnlocked(savedGate === 'true');

        const savedProfile = localStorage.getItem(STORAGE_KEYS.profile);
        if (savedProfile) {
          const parsedProfile = JSON.parse(savedProfile) as Partial<PlayerProfile>;
          if (parsedProfile.nickname && parsedProfile.nickname !== '동부청년') {
            setPlayer({
              ...DEFAULT_PLAYER,
              ...parsedProfile,
              appearance: {
                ...DEFAULT_PLAYER.appearance,
                ...(parsedProfile.appearance || {}),
              },
            });
            // 이미 생성한 캐릭터가 있으면 재접속 시 바로 입장!
            setShowOnboarding(false);
          } else {
            setShowOnboarding(true);
          }
        } else {
          setShowOnboarding(true);
        }
        const savedRosary = localStorage.getItem(STORAGE_KEYS.rosary);
        if (savedRosary) {
          const parsed = parseInt(savedRosary, 10);
          if (!Number.isNaN(parsed)) setRosaryCount(parsed);
        }
        const savedPrayers = localStorage.getItem(STORAGE_KEYS.prayers);
        if (savedPrayers) {
          const parsed = JSON.parse(savedPrayers) as PrayerNote[];
          if (Array.isArray(parsed) && parsed.length > 0) setPrayerNotes(parsed);
        }
        const savedChecklist = localStorage.getItem(STORAGE_KEYS.checklist);
        if (savedChecklist) {
          const parsed = JSON.parse(savedChecklist) as OpsChecklistItem[];
          if (Array.isArray(parsed) && parsed.length > 0) setOpsChecklist(parsed);
        }
        const savedModes = localStorage.getItem(STORAGE_KEYS.roomModes);
        if (savedModes) {
          const parsed = JSON.parse(savedModes) as Partial<Record<ZoneId, RoomSceneMode>>;
          setRoomModes((prev) => ({ ...prev, ...parsed }));
        }
      } catch {
        setShowOnboarding(true);
      } finally {
        setProfileChecked(true);
      }
    }

    fetch('/api/agent-chat')
      .then((r) => r.json())
      .then((data: { mode?: 'live' | 'demo'; provider?: string }) => {
        if (data.mode === 'live' || data.mode === 'demo') {
          setAiMode(data.mode);
          setAiProvider(data.provider || 'mock');
        }
      })
      .catch(() => {});

    return () => {
      ambientAudio.stop();
    };
  }, []);

  // Rotate live status bubbles across teams every 3.8s so each zone has an active speaker without crowding
  useEffect(() => {
    const speakerTimer = setInterval(() => {
      setSpeakerRotationTick((prev) => prev + 1);
      setNpcStatusIndices((prev) => {
        const next = { ...prev };
        NPC_AGENTS.forEach((npc) => {
          next[npc.id] = ((prev[npc.id] ?? 0) + 1) % npc.statusMessages.length;
        });
        return next;
      });
    }, 3900);

    const tickerTimer = setInterval(() => {
      setTickerNpcIdx((prev) => (prev + 1) % NPC_AGENTS.length);
    }, 3600);

    return () => {
      clearInterval(speakerTimer);
      clearInterval(tickerTimer);
    };
  }, []);

  // Pick 1 rotating active speaker per team group so 6 zones always stay lively and readable
  const activeSpeakerIds = useMemo(() => {
    const set = new Set<NpcId>();
    TEAM_GROUPS.forEach((group) => {
      const members = NPC_AGENTS.filter((n) => n.teamId === group.id);
      if (members.length > 0) {
        const chosen = members[speakerRotationTick % members.length];
        set.add(chosen.id);
      }
    });
    return set;
  }, [speakerRotationTick]);

  const currentZone = useMemo(
    () => detectZoneAtPoint(playerPos.x, playerPos.y),
    [playerPos.x, playerPos.y]
  );

  // Real-time online presence heartbeat (tracks active visitors across browsers)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let sid = '';
    try {
      sid = sessionStorage.getItem('wyd2027_session_id') || '';
      if (!sid) {
        sid = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
        sessionStorage.setItem('wyd2027_session_id', sid);
      }
    } catch {
      sid = `sess-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    }
    setMySessionId(sid);
  }, []);

  useEffect(() => {
    if (!mySessionId) return;
    let active = true;

    const displayName = player.baptismalName
      ? `${player.nickname} · ${player.baptismalName}`
      : player.nickname || '방문자';

    const sendHeartbeat = async () => {
      try {
        const res = await fetch('/api/presence', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'heartbeat',
            sessionId: mySessionId,
            name: displayName,
            role: player.role,
            parish: player.parish,
            zoneName: currentZone.shortName,
          }),
        });
        if (!res.ok) return;
        const data = (await res.json()) as { users?: OnlineUserPresence[] };
        if (active && Array.isArray(data.users)) {
          setOnlineUsers(data.users);
        }
      } catch {
        // ignore heartbeat network blip
      }
    };

    sendHeartbeat();
    const interval = setInterval(sendHeartbeat, 20000);

    const handleBeforeUnload = () => {
      try {
        const payload = JSON.stringify({ action: 'leave', sessionId: mySessionId });
        if (navigator.sendBeacon) {
          navigator.sendBeacon('/api/presence', new Blob([payload], { type: 'application/json' }));
        }
      } catch {
        // ignore
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [mySessionId, player.nickname, player.baptismalName, player.role, player.parish, currentZone.shortName]);

  const nearbyTarget = useMemo<NearbyTarget | null>(() => {
    let closest: NearbyTarget | null = null;
    let minDist = Infinity;

    for (const npc of NPC_AGENTS) {
      const d = Math.hypot(playerPos.x - npc.x, playerPos.y - npc.y);
      if (d < 92 && d < minDist) {
        minDist = d;
        closest = {
          type: 'npc',
          id: npc.id,
          name: `${npc.teamLabel} ${npc.name}`,
          actionHint: '대화하기',
          x: npc.x,
          y: npc.y,
        };
      }
    }

    for (const obj of INTERACTIVE_OBJECTS) {
      const d = Math.hypot(playerPos.x - obj.x, playerPos.y - obj.y);
      const maxRange = obj.radius + 42;
      if (d < maxRange && d < minDist) {
        minDist = d;
        closest = {
          type: 'object',
          id: obj.id,
          name: obj.shortLabel,
          actionHint: obj.actionHint,
          x: obj.x,
          y: obj.y,
        };
      }
    }

    return closest;
  }, [playerPos.x, playerPos.y]);

  const handleOfferRosary = useCallback(
    (decades: number, openModalHint = false) => {
      setRosaryCount((prev) => {
        const next = prev + decades;
        try {
          localStorage.setItem(STORAGE_KEYS.rosary, String(next));
        } catch {
          // ignore
        }
        if (openModalHint) {
          showToast(
            `🕯️ 묵주기도 ${decades}단 봉헌 완료! (누적 ${next.toLocaleString()}단)`,
            '봉헌대 상세',
            () => setActiveObjectId('rosary-altar')
          );
        }
        return next;
      });
      setCandleBurstTick((t) => t + 1);
      ambientAudio.playCandleSparkle();
    },
    [showToast]
  );

  const executeObjectInteraction = useCallback(
    (objectId: InteractiveObjectId, fromDirectClick = false) => {
      setActiveNpcId(null);
      if (objectId === 'rosary-altar' && fromDirectClick) {
        handleOfferRosary(1, true);
        return;
      }
      setActiveObjectId(objectId);
    },
    [handleOfferRosary]
  );

  const handleInteractNearby = useCallback(() => {
    if (!nearbyTarget) return;
    if (nearbyTarget.type === 'npc') {
      setActiveObjectId(null);
      setActiveNpcId(nearbyTarget.id as NpcId);
    } else {
      executeObjectInteraction(nearbyTarget.id as InteractiveObjectId, false);
    }
  }, [nearbyTarget, executeObjectInteraction]);

  useEffect(() => {
    const isTypingTarget = (el: EventTarget | null) => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable;
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveObjectId(null);
        setActiveNpcId(null);
        setShowTeamRoster(false);
        setShowPhotoAlbum(false);
        setShowInquiryBoard(false);
        setShowDevRequests(false);
        setShowCalendar(false);
        setShowTaskCommand(false);
        setTeamBoardCategory(null);
        return;
      }

      if (
        !gateUnlocked ||
        showOnboarding ||
        showTeamRoster ||
        showPhotoAlbum ||
        showInquiryBoard ||
        showDevRequests ||
        showCalendar ||
        showTaskCommand ||
        teamBoardCategory ||
        activeObjectId ||
        isTypingTarget(e.target)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
        e.preventDefault();
        setIsSitting(false);
        keysRef.current.add(key);
        targetRef.current = null;
        setTargetPos(null);
        setPendingAction(null);
      } else if (key === 'c' && !activeNpcId) {
        e.preventDefault();
        setIsSitting((prev) => !prev);
      } else if (e.code === 'Space' && !activeNpcId) {
        e.preventDefault();
        handleInteractNearby();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current.delete(e.key.toLowerCase());
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    gateUnlocked,
    showOnboarding,
    showTeamRoster,
    showPhotoAlbum,
    showInquiryBoard,
    showDevRequests,
    showCalendar,
    showTaskCommand,
    teamBoardCategory,
    activeObjectId,
    activeNpcId,
    handleInteractNearby,
  ]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const speed = 290;
      let dx = 0;
      let dy = 0;

      const keys = keysRef.current;
      if (keys.has('w') || keys.has('arrowup')) dy -= 1;
      if (keys.has('s') || keys.has('arrowdown')) dy += 1;
      if (keys.has('a') || keys.has('arrowleft')) dx -= 1;
      if (keys.has('d') || keys.has('arrowright')) dx += 1;

      if (dx !== 0 || dy !== 0) {
        if (dx < 0) setFacingLeft(true);
        else if (dx > 0) setFacingLeft(false);
        const len = Math.hypot(dx, dy);
        const nx = Math.max(45, Math.min(WORLD_WIDTH - 45, posRef.current.x + (dx / len) * speed * dt));
        const ny = Math.max(45, Math.min(WORLD_HEIGHT - 45, posRef.current.y + (dy / len) * speed * dt));
        posRef.current = { x: nx, y: ny };
        setPlayerPos({ x: nx, y: ny });
        setIsMoving(true);
      } else if (targetRef.current) {
        const tx = targetRef.current.x;
        const ty = targetRef.current.y;
        const diffX = tx - posRef.current.x;
        if (Math.abs(diffX) > 2) {
          setFacingLeft(diffX < 0);
        }
        const dist = Math.hypot(diffX, ty - posRef.current.y);

        if (dist <= 10) {
          posRef.current = { x: tx, y: ty };
          targetRef.current = null;
          setPlayerPos({ x: tx, y: ty });
          setTargetPos(null);
          setIsMoving(false);

          const pending = pendingRef.current;
          if (pending) {
            setPendingAction(null);
            if (pending.type === 'npc') {
              setActiveObjectId(null);
              setActiveNpcId(pending.id);
            } else {
              executeObjectInteraction(pending.id, true);
            }
          }
        } else {
          const step = Math.min(dist, speed * 1.15 * dt);
          const nx = posRef.current.x + ((tx - posRef.current.x) / dist) * step;
          const ny = posRef.current.y + ((ty - posRef.current.y) / dist) * step;
          posRef.current = { x: nx, y: ny };
          setPlayerPos({ x: nx, y: ny });
          setIsMoving(true);
        }
      } else {
        setIsMoving(false);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [executeObjectInteraction]);

  const resolvedTimeOfDay = useMemo(
    () => resolveTimeOfDay(timeOfDayMode, currentHour),
    [timeOfDayMode, currentHour]
  );

  useEffect(() => {
    const syncHour = () => setCurrentHour(new Date().getHours());
    syncHour();
    const timer = setInterval(syncHour, 60000);
    return () => clearInterval(timer);
  }, []);

  const handleChangeTimeOfDay = useCallback(
    (mode: TimeOfDayMode) => {
      setTimeOfDayMode(mode);
      try {
        localStorage.setItem(STORAGE_KEYS.timeOfDay, mode);
      } catch {
        // ignore
      }
      const labelMap: Record<TimeOfDayMode, string> = {
        auto: '⏱️ 실시간 시간대 자동 모드로 전환했습니다.',
        morning: '🌅 뉴욕 맨해튼 아침 햇살 풍경으로 전환했습니다.',
        day: '☀️ 뉴욕 맨해튼 맑은 낮 풍경으로 전환했습니다.',
        sunset: '🌇 뉴욕 맨해튼 저녁 노을 풍경으로 전환했습니다.',
        night: '🌙 뉴욕 맨해튼 야경 풍경으로 전환했습니다.',
      };
      showToast(labelMap[mode]);
    },
    [showToast]
  );

  const handleVirtualMoveStart = useCallback((dir: 'up' | 'down' | 'left' | 'right') => {
    const map: Record<'up' | 'down' | 'left' | 'right', string> = {
      up: 'arrowup',
      down: 'arrowdown',
      left: 'arrowleft',
      right: 'arrowright',
    };
    setIsSitting(false);
    targetRef.current = null;
    setTargetPos(null);
    setPendingAction(null);
    keysRef.current.add(map[dir]);
  }, []);

  const handleVirtualMoveEnd = useCallback((dir: 'up' | 'down' | 'left' | 'right') => {
    const map: Record<'up' | 'down' | 'left' | 'right', string> = {
      up: 'arrowup',
      down: 'arrowdown',
      left: 'arrowleft',
      right: 'arrowright',
    };
    keysRef.current.delete(map[dir]);
  }, []);

  const handleMapClick = useCallback((worldPoint: Point) => {
    setIsSitting(false);
    setPendingAction(null);
    targetRef.current = worldPoint;
    setTargetPos(worldPoint);
  }, []);

  const handleChangeRoomMode = useCallback(
    (zoneId: ZoneId, mode: RoomSceneMode) => {
      setRoomModes((prev) => {
        const next = { ...prev, [zoneId]: mode };
        try {
          localStorage.setItem(STORAGE_KEYS.roomModes, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      const zone = getZoneById(zoneId);
      showToast(
        mode === 'meeting'
          ? `🤝 ${zone.shortName} 공간을 [회의 풍경]으로 전환했습니다!`
          : `💻 ${zone.shortName} 공간을 [작업 풍경]으로 전환했습니다!`
      );
    },
    [showToast]
  );

  const handleToggleSit = useCallback(() => {
    setIsSitting((prev) => {
      const next = !prev;
      if (next) {
        targetRef.current = null;
        setTargetPos(null);
        showToast('🪑 자리에 앉았습니다. 이동하거나 C키를 누르면 일어납니다.');
      } else {
        showToast('🧍 자리에서 일어났습니다.');
      }
      return next;
    });
  }, [showToast]);

  const handleBirdcageClick = useCallback(() => {
    ambientAudio.playCandleSparkle();
    showToast('🐦 짹짹 ♪ 신부님 집무실 애완 새가 반갑게 인사를 건넵니다!');
  }, [showToast]);

  const handleTeleportZone = useCallback(
    (zoneId: ZoneId) => {
      const zone = getZoneById(zoneId);
      setIsSitting(false);
      posRef.current = { ...zone.teleportPoint };
      targetRef.current = null;
      setPlayerPos({ ...zone.teleportPoint });
      setTargetPos(null);
      setPendingAction(null);
      setActiveObjectId(null);
      showToast(`✨ ${zone.name}으로 이동했습니다.`);
    },
    [showToast]
  );

  const handleNpcClick = useCallback((npcId: NpcId) => {
    const npc = getNpcById(npcId);
    const dist = Math.hypot(posRef.current.x - npc.x, posRef.current.y - npc.y);
    const dest = { x: npc.x, y: Math.min(WORLD_HEIGHT - 60, npc.y + 56) };

    if (dist > 130) {
      targetRef.current = dest;
      setTargetPos(dest);
    }
    setActiveObjectId(null);
    setActiveNpcId(npcId);
  }, []);

  const handleFocusNpcFromHud = useCallback((npcId: NpcId) => {
    const npc = getNpcById(npcId);
    const dest = { x: npc.x, y: Math.min(WORLD_HEIGHT - 60, npc.y + 56) };
    posRef.current = dest;
    targetRef.current = null;
    setPlayerPos(dest);
    setTargetPos(null);
    setActiveObjectId(null);
    setActiveNpcId(npcId);
  }, []);

  const handleObjectClick = useCallback(
    (objectId: InteractiveObjectId) => {
      const obj = INTERACTIVE_OBJECTS.find((o) => o.id === objectId);
      if (!obj) return;
      const dist = Math.hypot(posRef.current.x - obj.x, posRef.current.y - obj.y);

      if (objectId === 'father-approval-desk') {
        executeObjectInteraction(objectId, true);
        return;
      }

      if (objectId === 'rosary-altar') {
        if (dist > 130) {
          const dest = { x: obj.x, y: obj.y + 62 };
          targetRef.current = dest;
          setTargetPos(dest);
        }
        handleOfferRosary(1, true);
        return;
      }

      if (dist <= 135) {
        executeObjectInteraction(objectId, true);
      } else {
        const dest = { x: obj.x, y: obj.y + 62 };
        targetRef.current = dest;
        setTargetPos(dest);
        setPendingAction({ type: 'object', id: objectId });
      }
    },
    [executeObjectInteraction, handleOfferRosary]
  );

  const handleCompleteOnboarding = (profile: PlayerProfile) => {
    setPlayer(profile);
    setShowOnboarding(false);
    setIsEditingProfile(false);
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
    } catch {
      // ignore
    }
    const label = profile.baptismalName
      ? `${profile.nickname}(${profile.baptismalName})`
      : profile.nickname;
    showToast(`환영합니다, ${label}님! (${profile.parish} · ${profile.role})`);
  };

  const handleAddPrayerNote = (message: string, color: PrayerNote['color']) => {
    const today = new Date();
    const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(
      2,
      '0'
    )}.${String(today.getDate()).padStart(2, '0')}`;
    const newNote: PrayerNote = {
      id: `note-${Date.now()}`,
      author: player.nickname,
      parish: player.parish,
      message,
      color,
      createdAt: dateStr,
    };
    setPrayerNotes((prev) => {
      const next = [newNote, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.prayers, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleToggleOpsChecklist = (id: string) => {
    setOpsChecklist((prev) => {
      const next = prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item));
      try {
        localStorage.setItem(STORAGE_KEYS.checklist, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleAddOpsChecklist = (title: string, category: 'VOC' | 'POC' | '공통') => {
    const newItem: OpsChecklistItem = {
      id: `chk-${Date.now()}`,
      title,
      category,
      dueDate: '2026.12.31',
      done: false,
    };
    setOpsChecklist((prev) => {
      const next = [newItem, ...prev];
      try {
        localStorage.setItem(STORAGE_KEYS.checklist, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleToggleSound = () => {
    const playing = ambientAudio.toggle(audioTrack);
    setSoundOn(playing);
    showToast(playing ? '🎵 따뜻한 앰비언트 차임 사운드가 켜졌습니다.' : '🔇 공간 배경음을 껐습니다.');
  };

  const handleChangeTrack = (track: AmbientTrackId) => {
    setAudioTrack(track);
    ambientAudio.setTrack(track);
    if (!soundOn) {
      ambientAudio.start(track);
      setSoundOn(true);
    }
  };

  const handleSendAgentMessage = async (text: string) => {
    if (!activeNpcId) return;
    const npcId = activeNpcId;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: formatNowTime(),
    };

    const previousHistory = (chatMap[npcId] || []).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    setChatMap((prev) => ({
      ...prev,
      [npcId]: [...(prev[npcId] || []), userMsg],
    }));
    setChatLoading(true);

    try {
      if (process.env.NEXT_PUBLIC_STATIC_MODE === 'true') {
        throw new Error('static-mode');
      }
      const res = await fetch('/api/agent-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          npcId,
          message: text,
          history: previousHistory,
          player,
        }),
      });
      if (!res.ok) {
        throw new Error(`http-${res.status}`);
      }
      const data = (await res.json()) as {
        reply?: string;
        mode?: 'live' | 'demo';
        provider?: string;
        error?: string;
      };

      if (data.mode) {
        setAiMode(data.mode);
        setAiProvider(data.provider || 'mock');
      }

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        content:
          data.reply || data.error || '잠시 응답이 지연되었어요. 한 번 더 말씀해 주시겠어요?',
        timestamp: formatNowTime(),
        mode: data.mode,
      };

      setChatMap((prev) => ({
        ...prev,
        [npcId]: [...(prev[npcId] || []), assistantMsg],
      }));
    } catch {
      const fallbackReply = generateSmartMockReply({
        npcId,
        message: text,
        player,
      });
      setAiMode('demo');
      setAiProvider('mock');
      const fallbackMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: 'assistant',
        content: fallbackReply,
        timestamp: formatNowTime(),
        mode: 'demo',
      };
      setChatMap((prev) => ({
        ...prev,
        [npcId]: [...(prev[npcId] || []), fallbackMsg],
      }));
    } finally {
      setChatLoading(false);
    }
  };

  const handleResetActiveChat = () => {
    if (!activeNpcId) return;
    const npc = getNpcById(activeNpcId);
    setChatMap((prev) => ({
      ...prev,
      [activeNpcId]: [
        {
          id: `welcome-${activeNpcId}-${Date.now()}`,
          role: 'assistant',
          content: npc.greeting,
          timestamp: '방금 전',
        },
      ],
    }));
  };

  const activeNpc = activeNpcId ? getNpcById(activeNpcId) : null;
  const activeNpcStatusText = activeNpc
    ? activeNpc.statusMessages[(npcStatusIndices[activeNpc.id] ?? 0) % activeNpc.statusMessages.length]
    : '';

  const tickerNpc = NPC_AGENTS[tickerNpcIdx % NPC_AGENTS.length];
  const tickerItem = {
    npcId: tickerNpc.id,
    npcName: tickerNpc.name,
    npcTeam: tickerNpc.teamLabel,
    npcEmoji: tickerNpc.emoji,
    text: tickerNpc.statusMessages[
      (npcStatusIndices[tickerNpc.id] ?? 0) % tickerNpc.statusMessages.length
    ],
  };

  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#D8CCB8]">
      <TopDashboardBar
        currentZone={currentZone}
        player={player}
        aiMode={aiMode}
        aiProvider={aiProvider}
        soundOn={soundOn}
        showMiniMap={showMiniMap}
        onlineUsers={onlineUsers}
        mySessionId={mySessionId}
        tickerItem={tickerItem}
        timeOfDayMode={timeOfDayMode}
        resolvedTimeOfDay={resolvedTimeOfDay}
        onChangeTimeOfDay={handleChangeTimeOfDay}
        onToggleSound={handleToggleSound}
        onToggleMiniMap={() => setShowMiniMap((v) => !v)}
        onOpenRoster={() => setShowTeamRoster(true)}
        onTeleportZone={handleTeleportZone}
        onFocusNpc={handleFocusNpcFromHud}
        onEditProfile={() => {
          setIsEditingProfile(true);
          setShowOnboarding(true);
        }}
      />

      <LeftQuickDock
        onOpenTasks={() => {
          setActiveObjectId(null);
          setTeamBoardCategory(null);
          setShowPhotoAlbum(false);
          setShowInquiryBoard(false);
          setShowDevRequests(false);
          setShowCalendar(false);
          setTaskCommandTab('orders');
          setShowTaskCommand(true);
        }}
        onOpenCalendar={() => {
          setActiveObjectId(null);
          setTeamBoardCategory(null);
          setShowPhotoAlbum(false);
          setShowInquiryBoard(false);
          setShowDevRequests(false);
          setShowTaskCommand(false);
          setShowCalendar(true);
        }}
        onOpenPhotoAlbum={() => {
          setActiveObjectId(null);
          setTeamBoardCategory(null);
          setShowInquiryBoard(false);
          setShowDevRequests(false);
          setShowCalendar(false);
          setShowTaskCommand(false);
          setShowPhotoAlbum(true);
        }}
        onOpenTeamBoard={(cat) => {
          setActiveObjectId(null);
          setShowPhotoAlbum(false);
          setShowInquiryBoard(false);
          setShowDevRequests(false);
          setShowCalendar(false);
          setShowTaskCommand(false);
          setTeamBoardCategory(cat);
        }}
        onOpenInquiryBoard={() => {
          setActiveObjectId(null);
          setShowPhotoAlbum(false);
          setTeamBoardCategory(null);
          setShowDevRequests(false);
          setShowCalendar(false);
          setShowTaskCommand(false);
          setShowInquiryBoard(true);
        }}
        onOpenDevRequests={() => {
          setActiveObjectId(null);
          setShowPhotoAlbum(false);
          setTeamBoardCategory(null);
          setShowInquiryBoard(false);
          setShowCalendar(false);
          setShowTaskCommand(false);
          setShowDevRequests(true);
        }}
      />

      <VirtualSpaceMap
        player={player}
        playerPos={playerPos}
        targetPos={targetPos}
        isMoving={isMoving}
        isSitting={isSitting}
        facingLeft={facingLeft}
        roomModes={roomModes}
        nearbyTarget={nearbyTarget}
        activeNpcId={activeNpcId}
        npcStatusIndices={npcStatusIndices}
        activeSpeakerIds={activeSpeakerIds}
        rosaryCount={rosaryCount}
        candleBurstTick={candleBurstTick}
        soundOn={soundOn}
        zoom={zoom}
        timeOfDay={resolvedTimeOfDay}
        onMapClick={handleMapClick}
        onNpcClick={handleNpcClick}
        onObjectClick={handleObjectClick}
        onChangeRoomMode={handleChangeRoomMode}
        onBirdcageClick={handleBirdcageClick}
      />

      {toast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-40 glass-dark text-white px-4 py-2.5 rounded-2xl shadow-xl flex items-center gap-3 text-xs font-bold animate-fade-in-up max-w-[90vw]">
          <span>{toast.message}</span>
          {toast.actionLabel && toast.onAction && (
            <button
              type="button"
              onClick={() => {
                toast.onAction?.();
                setToast(null);
              }}
              className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-900 font-extrabold hover:bg-amber-300 transition shrink-0"
            >
              {toast.actionLabel}
            </button>
          )}
        </div>
      )}

      {showMiniMap && !activeNpcId && (
        <MiniMapOverlay
          playerPos={playerPos}
          currentZoneId={currentZone.id}
          onTeleportZone={handleTeleportZone}
        />
      )}

      <BottomControlBar
        currentZone={currentZone}
        nearbyTarget={nearbyTarget}
        zoom={zoom}
        isSitting={isSitting}
        currentRoomMode={roomModes[currentZone.id] || 'work'}
        onToggleSit={handleToggleSit}
        onChangeRoomMode={handleChangeRoomMode}
        onTeleportZone={handleTeleportZone}
        onOpenRoster={() => setShowTeamRoster(true)}
        onInteractNearby={handleInteractNearby}
        onZoomChange={(delta) =>
          setZoom((z) => Math.max(0.6, Math.min(1.45, Number((z + delta).toFixed(2)))))
        }
        onResetZoom={() =>
          setZoom(typeof window !== 'undefined' && window.innerWidth < 768 ? 0.72 : 1)
        }
        onVirtualMoveStart={handleVirtualMoveStart}
        onVirtualMoveEnd={handleVirtualMoveEnd}
      />

      <AgentDrawer
        npc={activeNpc}
        currentStatusText={activeNpcStatusText}
        messages={activeNpc ? chatMap[activeNpc.id] || [] : []}
        isLoading={chatLoading}
        aiMode={aiMode}
        player={player}
        onSendMessage={handleSendAgentMessage}
        onResetChat={handleResetActiveChat}
        onClose={() => setActiveNpcId(null)}
      />

      <ObjectModalRouter
        activeObjectId={activeObjectId}
        player={player}
        mySessionId={mySessionId}
        rosaryCount={rosaryCount}
        prayerNotes={prayerNotes}
        opsChecklist={opsChecklist}
        soundOn={soundOn}
        track={audioTrack}
        onOfferRosary={(decades) => handleOfferRosary(decades, false)}
        onAddPrayerNote={handleAddPrayerNote}
        onToggleOpsChecklist={handleToggleOpsChecklist}
        onAddOpsChecklist={handleAddOpsChecklist}
        onToggleSound={handleToggleSound}
        onChangeTrack={handleChangeTrack}
        onVolumeChange={(v) => ambientAudio.setVolume(v)}
        onOpenAllMinutes={() => setTeamBoardCategory('minutes')}
        onClose={() => setActiveObjectId(null)}
      />

      {showTeamRoster && (
        <TeamRosterModal
          onSelectCharacter={handleFocusNpcFromHud}
          onClose={() => setShowTeamRoster(false)}
        />
      )}

      {showPhotoAlbum && (
        <PhotoAlbumModal
          player={player}
          onOpenReportBox={() => {
            setTaskCommandTab('reports');
            setShowTaskCommand(true);
          }}
          onClose={() => setShowPhotoAlbum(false)}
        />
      )}

      {showInquiryBoard && (
        <InquiryBoardModal player={player} onClose={() => setShowInquiryBoard(false)} />
      )}

      {showDevRequests && (
        <DevRequestsModal player={player} onClose={() => setShowDevRequests(false)} />
      )}

      {showCalendar && (
        <CalendarModal player={player} onClose={() => setShowCalendar(false)} />
      )}

      {showTaskCommand && (
        <TaskCommandModal
          player={player}
          mySessionId={mySessionId}
          initialTab={taskCommandTab}
          onOpenPhotoAlbum={() => setShowPhotoAlbum(true)}
          onClose={() => setShowTaskCommand(false)}
        />
      )}

      {teamBoardCategory && (
        <TeamWorkspaceModal
          initialCategory={teamBoardCategory}
          player={player}
          onClose={() => setTeamBoardCategory(null)}
        />
      )}

      {profileChecked && !gateUnlocked && (
        <PasscodeGateModal
          onUnlock={() => {
            setGateUnlocked(true);
            try {
              localStorage.setItem(STORAGE_KEYS.gate, 'true');
            } catch {
              // ignore
            }
            showToast('✨ 환영합니다! "용기를 내어라. 내가 세상을 이겼다."');
          }}
        />
      )}

      {profileChecked && gateUnlocked && showOnboarding && (
        <OnboardingModal
          initialProfile={player}
          sessionId={mySessionId}
          isEditing={isEditingProfile}
          onComplete={handleCompleteOnboarding}
          onClose={() => {
            setShowOnboarding(false);
            setIsEditingProfile(false);
          }}
        />
      )}
    </main>
  );
}
