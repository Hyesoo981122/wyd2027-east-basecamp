'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Download,
  Eraser,
  ExternalLink,
  Highlighter,
  Link2,
  Loader2,
  Megaphone,
  MessageCircle,
  PenTool,
  Pin,
  Plus,
  RotateCcw,
  Save,
  Share2,
  StickyNote,
  Trash2,
  X,
} from 'lucide-react';
import { TEAM_GROUPS } from '@/data/eastRegionConfig';
import { formatDigitalNoteForKakao, shareOrCopyForKakao } from '@/lib/kakaoShare';
import type { PlayerProfile, TeamGroupId } from '@/types/basecamp';
import type {
  DigitalBoardCategory,
  DigitalBoardColor,
  DigitalBoardNote,
} from '@/types/community';

interface WhiteboardSketchMeta {
  dataUrl: string;
  updatedBy: string;
  updatedAt: string;
}

interface TeamDigitalBoardModalProps {
  initialTeamId: TeamGroupId;
  player: PlayerProfile;
  onClose: () => void;
}

const CATEGORIES: DigitalBoardCategory[] = ['공지', '메모', '공유'];

const MARKER_COLORS = [
  { id: 'black', label: '검정 마커', hex: '#111827' },
  { id: 'blue', label: '파랑 마커', hex: '#2563EB' },
  { id: 'red', label: '빨강 마커', hex: '#E11D48' },
  { id: 'green', label: '초록 마커', hex: '#059669' },
  { id: 'orange', label: '주황 마커', hex: '#EA580C' },
];

const CARD_STYLES: Record<
  DigitalBoardColor,
  { bg: string; border: string; badge: string; dot: string; label: string }
> = {
  amber: {
    bg: 'bg-[#FEF9C3]',
    border: 'border-amber-300',
    badge: 'bg-amber-200 text-black',
    dot: '#F59E0B',
    label: '레몬 포스트잇',
  },
  sky: {
    bg: 'bg-[#E0F2FE]',
    border: 'border-sky-300',
    badge: 'bg-sky-200 text-black',
    dot: '#0EA5E9',
    label: '스카이 포스트잇',
  },
  rose: {
    bg: 'bg-[#FFE4E6]',
    border: 'border-rose-300',
    badge: 'bg-rose-200 text-black',
    dot: '#F43F5E',
    label: '로즈 포스트잇',
  },
  emerald: {
    bg: 'bg-[#DCFCE7]',
    border: 'border-emerald-300',
    badge: 'bg-emerald-200 text-black',
    dot: '#10B981',
    label: '민트 포스트잇',
  },
  violet: {
    bg: 'bg-[#F3E8FF]',
    border: 'border-violet-300',
    badge: 'bg-violet-200 text-black',
    dot: '#8B5CF6',
    label: '라벤더 포스트잇',
  },
  stone: {
    bg: 'bg-white',
    border: 'border-stone-300',
    badge: 'bg-stone-200 text-black',
    dot: '#57534E',
    label: '화이트 카드',
  },
};

const TEAM_BOARDS = TEAM_GROUPS.filter((t) => t.id !== 'priest');
const CANVAS_W = 1200;
const CANVAS_H = 640;

export default function TeamDigitalBoardModal({
  initialTeamId,
  player,
  onClose,
}: TeamDigitalBoardModalProps) {
  const [activeTeamId, setActiveTeamId] = useState<TeamGroupId>(
    initialTeamId === 'priest' ? 'leaders' : initialTeamId
  );
  const [boardTab, setBoardTab] = useState<'draw' | 'notes'>('draw');
  const [notes, setNotes] = useState<DigitalBoardNote[]>([]);
  const [sketchMeta, setSketchMeta] = useState<WhiteboardSketchMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingSketch, setSavingSketch] = useState(false);
  const [catFilter, setCatFilter] = useState<'전체' | DigitalBoardCategory>('전체');
  const [showForm, setShowForm] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  // Drawing tool state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<string[]>([]);
  const [tool, setTool] = useState<'pen' | 'highlighter' | 'eraser'>('pen');
  const [markerColor, setMarkerColor] = useState<string>('#111827');
  const [strokeWidth, setStrokeWidth] = useState<number>(4);
  const [hasUnsavedDraw, setHasUnsavedDraw] = useState(false);

  // Sticky Note Form fields
  const [category, setCategory] = useState<DigitalBoardCategory>('공지');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [color, setColor] = useState<DigitalBoardColor>('amber');
  const [pinned, setPinned] = useState(false);

  const activeTeam = useMemo(
    () => TEAM_GROUPS.find((t) => t.id === activeTeamId) || TEAM_BOARDS[0],
    [activeTeamId]
  );

  const displayName = player.baptismalName
    ? `${player.nickname} · ${player.baptismalName}`
    : player.nickname || '동부청년';

  const notify = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3600);
  };

  const paintDataUrlOnCanvas = useCallback((dataUrl?: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
    if (!dataUrl) {
      historyRef.current = [];
      return;
    }
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
      historyRef.current = [dataUrl];
    };
    img.src = dataUrl;
  }, []);

  const fetchBoardData = useCallback(
    async (teamId: TeamGroupId) => {
      setLoading(true);
      setHasUnsavedDraw(false);
      try {
        const res = await fetch(`/api/digital-boards?teamId=${encodeURIComponent(teamId)}`, {
          cache: 'no-store',
        });
        const data = (await res.json()) as {
          notes?: DigitalBoardNote[];
          sketch?: WhiteboardSketchMeta | null;
        };
        setNotes(data.notes || []);
        setSketchMeta(data.sketch || null);
        setTimeout(() => {
          paintDataUrlOnCanvas(data.sketch?.dataUrl);
        }, 40);
      } finally {
        setLoading(false);
      }
    },
    [paintDataUrlOnCanvas]
  );

  useEffect(() => {
    fetchBoardData(activeTeamId);
  }, [activeTeamId, fetchBoardData]);

  // Restore sketch onto canvas when switching back to draw tab
  useEffect(() => {
    if (boardTab === 'draw') {
      const latest =
        historyRef.current.length > 0
          ? historyRef.current[historyRef.current.length - 1]
          : sketchMeta?.dataUrl;
      setTimeout(() => paintDataUrlOnCanvas(latest), 30);
    }
  }, [boardTab, sketchMeta, paintDataUrlOnCanvas]);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    isDrawingRef.current = true;
    const pt = getCanvasPoint(e);
    lastPointRef.current = pt;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.save();
    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.fillStyle = '#000';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, strokeWidth * 2.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (tool === 'highlighter') {
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, strokeWidth * 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = markerColor;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, strokeWidth / 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    setHasUnsavedDraw(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !lastPointRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pt = getCanvasPoint(e);
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.lineWidth = strokeWidth * 4.8;
      ctx.strokeStyle = 'rgba(0,0,0,1)';
    } else if (tool === 'highlighter') {
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = strokeWidth * 4.4;
      ctx.strokeStyle = '#FACC15';
    } else {
      ctx.lineWidth = strokeWidth;
      ctx.strokeStyle = markerColor;
    }

    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
    ctx.restore();

    lastPointRef.current = pt;
  };

  const handlePointerUp = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    const canvas = canvasRef.current;
    if (canvas) {
      const snap = canvas.toDataURL('image/png');
      historyRef.current = [...historyRef.current.slice(-19), snap];
    }
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (historyRef.current.length <= 1) {
      const ctx = canvas.getContext('2d');
      ctx?.clearRect(0, 0, CANVAS_W, CANVAS_H);
      historyRef.current = [];
      setHasUnsavedDraw(true);
      return;
    }
    const nextHist = historyRef.current.slice(0, -1);
    historyRef.current = nextHist;
    const prevSnap = nextHist[nextHist.length - 1];
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);
      ctx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);
    };
    img.src = prevSnap;
    setHasUnsavedDraw(true);
  };

  const handleClearCanvas = () => {
    if (!window.confirm('화이트보드 판서를 모두 지울까요?')) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, CANVAS_W, CANVAS_H);
    historyRef.current = [];
    setHasUnsavedDraw(true);
  };

  const handleSaveSketch = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setSavingSketch(true);
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const res = await fetch('/api/digital-boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'save-sketch',
          teamId: activeTeamId,
          dataUrl,
          updatedBy: `${displayName} (${player.role})`,
        }),
      });
      const data = (await res.json()) as { sketch?: WhiteboardSketchMeta };
      if (res.ok && data.sketch) {
        setSketchMeta(data.sketch);
        setHasUnsavedDraw(false);
        notify(`✅ ${activeTeam.name} 화이트보드 판서가 실시간 저장되었습니다!`);
      }
    } finally {
      setSavingSketch(false);
    }
  };

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = CANVAS_W;
    exportCanvas.height = CANVAS_H;
    const ectx = exportCanvas.getContext('2d');
    if (!ectx) return;
    ectx.fillStyle = '#FFFFFF';
    ectx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    ectx.drawImage(canvas, 0, 0);
    const link = document.createElement('a');
    link.download = `WYD2027_${activeTeam.name}_화이트보드.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
  };

  const visibleNotes = useMemo(() => {
    const list =
      catFilter === '전체' ? notes : notes.filter((n) => n.category === catFilter);
    return [...list].sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [notes, catFilter]);

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSaving(true);
    try {
      const res = await fetch('/api/digital-boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          teamId: activeTeamId,
          category,
          title: title.trim(),
          content: content.trim(),
          linkUrl: linkUrl.trim(),
          color,
          pinned,
          author: displayName,
          authorRole: player.role,
        }),
      });
      const data = (await res.json()) as { notes?: DigitalBoardNote[] };
      if (res.ok && data.notes) {
        setNotes(data.notes);
        setTitle('');
        setContent('');
        setLinkUrl('');
        setPinned(false);
        setShowForm(false);
        notify('📌 포스트잇이 화이트보드에 붙었습니다!');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (id: string) => {
    const res = await fetch('/api/digital-boards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'toggle-pin', id, teamId: activeTeamId }),
    });
    const data = (await res.json()) as { notes?: DigitalBoardNote[] };
    if (res.ok && data.notes) setNotes(data.notes);
  };

  const handleDeleteNote = async (id: string) => {
    if (!window.confirm('이 포스트잇을 화이트보드에서 뗄까요?')) return;
    const res = await fetch('/api/digital-boards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', id, teamId: activeTeamId }),
    });
    const data = (await res.json()) as { notes?: DigitalBoardNote[] };
    if (res.ok && data.notes) setNotes(data.notes);
  };

  const handleShareKakao = async (note: DigitalBoardNote) => {
    const text = formatDigitalNoteForKakao(note, activeTeam.name);
    const r = await shareOrCopyForKakao(`[${activeTeam.name} 화이트보드] ${note.title}`, text);
    notify(
      r === 'shared'
        ? '카카오톡 공유 창이 열렸습니다!'
        : '포스트잇 내용이 복사되었습니다! 팀 카톡방에 바로 붙여넣기 하세요.'
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-sm p-2 sm:p-4">
      <div className="w-full max-w-6xl rounded-3xl bg-[#F8FAFC] shadow-2xl border-[3px] border-slate-300 overflow-hidden h-[91vh] flex flex-col animate-fade-in-up">
        {/* Crisp Brushed Aluminum Whiteboard Frame Header */}
        <div className="bg-gradient-to-r from-white via-slate-50 to-amber-50/60 px-5 sm:px-6 py-3.5 text-black flex items-center justify-between gap-3 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-black text-amber-300 flex items-center justify-center text-lg shadow-sm shrink-0">
              {activeTeam.emoji}
            </div>
            <div className="min-w-0">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-black text-slate-500 tracking-wider uppercase">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                TEAM DIGITAL WHITEBOARD · 실시간 협업 화이트보드
              </div>
              <h2 className="text-base sm:text-xl font-black text-black truncate">
                {activeTeam.name} 디지털 화이트보드
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Mode Tabs: Freehand Whiteboard <-> Sticky Post-its */}
            <div className="hidden sm:flex items-center bg-slate-200/80 p-1 rounded-2xl gap-1">
              <button
                type="button"
                onClick={() => setBoardTab('draw')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black transition ${
                  boardTab === 'draw'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-slate-600 hover:text-black'
                }`}
              >
                <PenTool className="w-3.5 h-3.5 text-blue-600" />
                화이트보드 판서
              </button>
              <button
                type="button"
                onClick={() => setBoardTab('notes')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black transition ${
                  boardTab === 'notes'
                    ? 'bg-white text-black shadow-sm'
                    : 'text-slate-600 hover:text-black'
                }`}
              >
                <StickyNote className="w-3.5 h-3.5 text-amber-600" />
                포스트잇 공지·메모 ({notes.length})
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-200/70 hover:bg-slate-300/70 text-black transition"
              aria-label="닫기"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Team Switcher + Mobile Tab Switcher */}
        <div className="px-4 sm:px-6 py-2.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {TEAM_BOARDS.map((t) => {
              const active = t.id === activeTeamId;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setActiveTeamId(t.id);
                    setShowForm(false);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition flex items-center gap-1.5 border ${
                    active
                      ? 'bg-black text-amber-300 border-black shadow-xs'
                      : 'bg-slate-50 text-black border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  <span>{t.emoji}</span>
                  <span>{t.name}</span>
                </button>
              );
            })}
          </div>

          <div className="flex sm:hidden items-center gap-1">
            <button
              type="button"
              onClick={() => setBoardTab('draw')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black ${
                boardTab === 'draw' ? 'bg-black text-amber-300' : 'bg-slate-100 text-black'
              }`}
            >
              ✏️ 판서
            </button>
            <button
              type="button"
              onClick={() => setBoardTab('notes')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black ${
                boardTab === 'notes' ? 'bg-black text-amber-300' : 'bg-slate-100 text-black'
              }`}
            >
              📌 포스트잇 ({notes.length})
            </button>
          </div>

          {boardTab === 'notes' && (
            <div className="flex items-center gap-1.5">
              {(['전체', '공지', '메모', '공유'] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-extrabold border transition ${
                    catFilter === cat
                      ? 'bg-black text-white border-black'
                      : 'bg-white text-black border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowForm((v) => !v)}
                className="ml-1 inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-[#FEE500] hover:bg-[#FADA0A] text-black text-xs font-black shadow-xs transition"
              >
                <Plus className="w-3.5 h-3.5" />
                {showForm ? '닫기' : '포스트잇 붙이기'}
              </button>
            </div>
          )}
        </div>

        {/* Toast feedback banner */}
        {toastMsg && (
          <div className="mx-5 mt-3 rounded-2xl bg-emerald-600 text-white px-4 py-2 text-xs font-bold flex items-center gap-2 shadow animate-fade-in-up shrink-0">
            <Check className="w-4 h-4 shrink-0" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* TAB 1: Interactive Freehand Digital Whiteboard Canvas */}
        {boardTab === 'draw' ? (
          <div className="flex-1 flex flex-col min-h-0 p-3 sm:p-4 gap-3 bg-slate-100/80">
            {/* Whiteboard Marker Tray & Actions Toolbar */}
            <div className="rounded-2xl bg-white border border-slate-200 px-3.5 py-2.5 shadow-xs flex flex-wrap items-center justify-between gap-2 shrink-0">
              {/* Pens & Colors */}
              <div className="flex flex-wrap items-center gap-1.5">
                {MARKER_COLORS.map((m) => {
                  const selected = tool === 'pen' && markerColor === m.hex;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => {
                        setTool('pen');
                        setMarkerColor(m.hex);
                      }}
                      title={m.label}
                      className={`w-7 h-7 rounded-full border-2 flex items-center justify-center transition ${
                        selected ? 'border-amber-500 scale-110 shadow' : 'border-slate-200 hover:scale-105'
                      }`}
                      style={{ backgroundColor: m.hex }}
                    >
                      {selected && <span className="w-2 h-2 rounded-full bg-white" />}
                    </button>
                  );
                })}

                <div className="w-px h-6 bg-slate-200 mx-1" />

                <button
                  type="button"
                  onClick={() => setTool('highlighter')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                    tool === 'highlighter'
                      ? 'bg-yellow-200 text-black border-yellow-400 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                  title="노랑 형광펜"
                >
                  <Highlighter className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">형광펜</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTool('eraser')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-extrabold border transition ${
                    tool === 'eraser'
                      ? 'bg-black text-white border-black shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                  title="지우개"
                >
                  <Eraser className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">지우개</span>
                </button>

                <div className="w-px h-6 bg-slate-200 mx-1" />

                {/* Pen Size */}
                <div className="flex items-center gap-1 bg-slate-100 rounded-xl p-1">
                  {[
                    { size: 2.5, label: '얇게' },
                    { size: 4.5, label: '보통' },
                    { size: 8, label: '굵게' },
                  ].map((s) => (
                    <button
                      key={s.size}
                      type="button"
                      onClick={() => setStrokeWidth(s.size)}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-extrabold transition ${
                        strokeWidth === s.size
                          ? 'bg-white text-black shadow-xs'
                          : 'text-slate-500 hover:text-black'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Undo / Clear / Download / Save */}
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUndo}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-black text-xs font-bold transition"
                  title="실행 취소"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">되돌리기</span>
                </button>
                <button
                  type="button"
                  onClick={handleClearCanvas}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition"
                  title="전체 지우기"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">지우기</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPng}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-black text-xs font-bold transition"
                  title="화이트보드 이미지(PNG) 저장"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden md:inline">PNG</span>
                </button>
                <button
                  type="button"
                  onClick={handleSaveSketch}
                  disabled={savingSketch}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-black shadow-xs transition ${
                    hasUnsavedDraw
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-black hover:bg-slate-800 text-amber-300'
                  }`}
                >
                  <Save className="w-3.5 h-3.5" />
                  {savingSketch ? '저장 중...' : hasUnsavedDraw ? '판서 저장하기*' : '화이트보드 저장'}
                </button>
              </div>
            </div>

            {/* Bright White Dot-Grid Interactive Whiteboard Surface */}
            <div
              className="relative flex-1 min-h-0 rounded-3xl bg-white border-2 border-slate-300 shadow-inner overflow-hidden"
              style={{
                backgroundImage:
                  'radial-gradient(circle, rgba(148, 163, 184, 0.38) 1.2px, transparent 1.2px)',
                backgroundSize: '24px 24px',
              }}
            >
              {loading && (
                <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70">
                  <Loader2 className="w-6 h-6 animate-spin text-slate-500" />
                </div>
              )}

              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className={`w-full h-full touch-none ${
                  tool === 'eraser' ? 'cursor-cell' : 'cursor-crosshair'
                }`}
              />

              {/* Subtle Bottom Status Strip on Whiteboard */}
              <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-bold text-slate-400">
                <span>
                  ✏️ 마우스·터치·펜으로 자유롭게 아이디어를 그려 보세요 · 저장하면 팀원 모두 볼 수 있어요
                </span>
                {sketchMeta && (
                  <span className="bg-white/90 px-2.5 py-0.5 rounded-full border border-slate-200 text-slate-600">
                    마지막 저장: {sketchMeta.updatedBy} ({sketchMeta.updatedAt})
                  </span>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* TAB 2: Bright White Dot-Grid Post-it Notes Canvas */
          <div
            className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6 space-y-5 bg-white"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(148, 163, 184, 0.35) 1.2px, transparent 1.2px)',
              backgroundSize: '24px 24px',
            }}
          >
            {/* New Sticky Note Form */}
            {showForm && (
              <form
                onSubmit={handleCreateNote}
                className="rounded-3xl bg-[#FFFDF9] border-2 border-slate-300 p-5 shadow-lg space-y-3.5 animate-fade-in-up"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {CATEGORIES.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setCategory(cat)}
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold border transition ${
                          category === cat
                            ? 'bg-black text-amber-300 border-black'
                            : 'bg-slate-100 text-black border-slate-200'
                        }`}
                      >
                        {cat === '공지' && <Megaphone className="w-3 h-3" />}
                        {cat === '메모' && <StickyNote className="w-3 h-3" />}
                        {cat === '공유' && <Link2 className="w-3 h-3" />}
                        {cat}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {(Object.keys(CARD_STYLES) as DigitalBoardColor[]).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setColor(c)}
                        title={CARD_STYLES[c].label}
                        className={`w-5 h-5 rounded-full border-2 transition ${
                          color === c ? 'border-black scale-115' : 'border-white shadow-xs'
                        }`}
                        style={{ backgroundColor: CARD_STYLES[c].dot }}
                      />
                    ))}
                  </div>
                </div>

                <input
                  type="text"
                  required
                  maxLength={80}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="포스트잇 제목 (예: 이번 주 카드뉴스 초안 피드백 부탁드려요!)"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-bold text-black focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />

                <textarea
                  required
                  rows={3}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="팀원들과 화이트보드에 공유할 공지·메모·아이디어를 자유롭게 적어 주세요..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs sm:text-sm text-stone-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                  <input
                    type="url"
                    value={linkUrl}
                    onChange={(e) => setLinkUrl(e.target.value)}
                    placeholder="참고 URL / 구글드라이브 / 노션 링크 (선택)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-stone-800 focus:bg-white"
                  />
                  <label className="inline-flex items-center gap-1.5 text-xs font-bold text-black cursor-pointer">
                    <input
                      type="checkbox"
                      checked={pinned}
                      onChange={(e) => setPinned(e.target.checked)}
                      className="rounded accent-amber-600"
                    />
                    📌 화이트보드 최상단에 자석 고정
                  </label>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                  <span className="text-[11px] text-slate-500">
                    작성자: <strong className="text-black">{displayName}</strong> ({player.role})
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowForm(false)}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold text-slate-500 hover:bg-slate-100"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-5 py-2 rounded-xl bg-black text-amber-300 text-xs font-extrabold hover:bg-slate-800 disabled:opacity-50"
                    >
                      {saving ? '붙이는 중...' : '포스트잇 붙이기'}
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* Post-it Cards Grid */}
            {loading ? (
              <div className="py-16 flex justify-center text-slate-400">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : visibleNotes.length === 0 ? (
              <div className="py-16 text-center rounded-3xl border-2 border-dashed border-slate-300 bg-white/80 p-6">
                <p className="text-sm font-bold text-slate-600">
                  아직 {activeTeam.name} 화이트보드에 붙은 포스트잇이 없어요.
                </p>
                <button
                  type="button"
                  onClick={() => setShowForm(true)}
                  className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-black text-amber-300 text-xs font-extrabold"
                >
                  <Plus className="w-3.5 h-3.5" /> 첫 번째 포스트잇 붙이기
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {visibleNotes.map((note) => {
                  const st = CARD_STYLES[note.color] || CARD_STYLES.amber;
                  return (
                    <div
                      key={note.id}
                      className={`rounded-2xl p-4 border-2 shadow-md flex flex-col justify-between gap-3 transition hover:-translate-y-0.5 ${st.bg} ${st.border}`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            {note.pinned && (
                              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-black text-amber-300 text-[10px] font-extrabold">
                                <Pin className="w-2.5 h-2.5" /> 자석 고정
                              </span>
                            )}
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${st.badge}`}
                            >
                              {note.category}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleTogglePin(note.id)}
                              title="고정 토글"
                              className={`p-1.5 rounded-lg transition ${
                                note.pinned
                                  ? 'bg-black text-amber-300'
                                  : 'text-stone-500 hover:bg-black/10'
                              }`}
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteNote(note.id)}
                              title="삭제"
                              className="p-1.5 rounded-lg text-stone-500 hover:bg-rose-500/15 hover:text-rose-700 transition"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <h3 className="text-sm sm:text-base font-black text-black leading-snug">
                          {note.title}
                        </h3>
                        <p className="text-xs text-stone-800 whitespace-pre-wrap leading-relaxed">
                          {note.content}
                        </p>

                        {note.linkUrl && (
                          <a
                            href={note.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/95 border border-stone-300 text-[11px] font-bold text-blue-700 hover:bg-white transition max-w-full truncate"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{note.linkUrl}</span>
                          </a>
                        )}
                      </div>

                      <div className="pt-2.5 border-t border-black/10 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold text-stone-600 truncate">
                          ✍️ {note.author} · {note.createdAt}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleShareKakao(note)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-[#FEE500] hover:bg-[#FADA0A] text-black text-[10px] font-black shadow-xs shrink-0 transition"
                        >
                          <MessageCircle className="w-3 h-3 fill-black" />
                          <Share2 className="w-2.5 h-2.5" />
                          카톡 공유
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
