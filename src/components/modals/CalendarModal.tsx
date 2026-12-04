'use client';

import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  Check,
  ChevronLeft,
  ChevronRight,
  Church,
  Clock,
  Loader2,
  MapPin,
  MessageCircle,
  Plus,
  Search,
  Share2,
  Trash2,
  X,
} from 'lucide-react';
import { EAST_REGION_PARISH_DIRECTORY } from '@/data/eastRegionConfig';
import { formatCalendarEventForKakao, shareOrCopyForKakao } from '@/lib/kakaoShare';
import type { ParishDistrict, ParishInfo, PlayerProfile } from '@/types/basecamp';
import type { CalendarEvent, CalendarEventCategory } from '@/types/community';

interface CalendarModalProps {
  player: PlayerProfile;
  onClose: () => void;
}

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];

const CATEGORY_STYLE: Record<
  CalendarEventCategory,
  { chip: string; badge: string; emoji: string }
> = {
  청년미사: {
    chip: 'bg-rose-100 text-rose-900 border-rose-300',
    badge: 'bg-rose-600 text-white',
    emoji: '⛪',
  },
  'WYD·행사': {
    chip: 'bg-amber-100 text-amber-950 border-amber-300',
    badge: 'bg-amber-600 text-white',
    emoji: '🎉',
  },
  '팀 회의': {
    chip: 'bg-sky-100 text-sky-950 border-sky-300',
    badge: 'bg-sky-700 text-white',
    emoji: '🤝',
  },
  기타: {
    chip: 'bg-stone-200 text-stone-900 border-stone-300',
    badge: 'bg-stone-700 text-white',
    emoji: '📌',
  },
};

function toDateKey(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export default function CalendarModal({ player, onClose }: CalendarModalProps) {
  const today = useMemo(() => new Date(), []);
  const [activeTab, setActiveTab] = useState<'calendar' | 'parishes'>('calendar');
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState(
    toDateKey(today.getFullYear(), today.getMonth(), today.getDate())
  );

  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Filters
  const [categoryFilter, setCategoryFilter] = useState<'전체' | CalendarEventCategory>('전체');
  const [parishFilter, setParishFilter] = useState<string>('전체');
  const [districtFilter, setDistrictFilter] = useState<'전체' | ParishDistrict>('전체');
  const [parishSearch, setParishSearch] = useState('');

  // Composer State
  const [showComposer, setShowComposer] = useState(false);
  const [title, setTitle] = useState('');
  const [eventDate, setEventDate] = useState(selectedDate);
  const [eventTime, setEventTime] = useState('19:30');
  const [category, setCategory] = useState<CalendarEventCategory>('청년미사');
  const [selectedParish, setSelectedParish] = useState<string>('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');

  const [shareFeedback, setShareFeedback] = useState('');
  const [lastCreatedEvent, setLastCreatedEvent] = useState<CalendarEvent | null>(null);

  const displayName = player.baptismalName
    ? `${player.nickname} · ${player.baptismalName}`
    : player.nickname || '동부청년';

  const district1 = useMemo(
    () => EAST_REGION_PARISH_DIRECTORY.filter((p) => p.district === '1지구'),
    []
  );
  const district2 = useMemo(
    () => EAST_REGION_PARISH_DIRECTORY.filter((p) => p.district === '2지구'),
    []
  );

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await fetch('/api/calendar', { cache: 'no-store' });
        const data = (await res.json()) as { events?: CalendarEvent[] };
        setEvents(data.events || []);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (categoryFilter !== '전체' && ev.category !== categoryFilter) return false;
      if (parishFilter !== '전체' && ev.parish !== parishFilter) return false;
      return true;
    });
  }, [events, categoryFilter, parishFilter]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, CalendarEvent[]> = {};
    filteredEvents.forEach((ev) => {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    });
    return map;
  }, [filteredEvents]);

  const calendarCells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

  const selectedDayEvents = useMemo(
    () => eventsByDate[selectedDate] || [],
    [eventsByDate, selectedDate]
  );

  const monthEvents = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    return filteredEvents.filter((ev) => ev.date.startsWith(prefix));
  }, [filteredEvents, viewYear, viewMonth]);

  const filteredParishes = useMemo(() => {
    const q = parishSearch.trim();
    return EAST_REGION_PARISH_DIRECTORY.filter((p) => {
      if (districtFilter !== '전체' && p.district !== districtFilter) return false;
      if (!q) return true;
      return (
        p.name.includes(q) ||
        p.address.includes(q) ||
        p.priests.some((pr) => pr.includes(q))
      );
    });
  }, [districtFilter, parishSearch]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectParishInForm = (parishName: string) => {
    setSelectedParish(parishName);
    const found = EAST_REGION_PARISH_DIRECTORY.find((p) => p.name === parishName);
    if (found) {
      setLocation(`${found.name} (${found.address})`);
    }
  };

  const handleQuickRegisterForParish = (parish: ParishInfo) => {
    setActiveTab('calendar');
    setShowComposer(true);
    setCategory('청년미사');
    setSelectedParish(parish.name);
    setTitle(`${parish.name} 청년미사`);
    setLocation(`${parish.name} (${parish.address})`);
    setEventDate(selectedDate);
    setEventTime('19:00');
    setDescription(`${parish.district} ${parish.name} 청년미사 (${parish.priests.join(', ')})`);
  };

  const handleCreateEvent = async (e: React.FormEvent, alsoShareKakao = false) => {
    e.preventDefault();
    if (!title.trim() || !eventDate) return;
    setSaving(true);
    try {
      const foundParish = EAST_REGION_PARISH_DIRECTORY.find((p) => p.name === selectedParish);
      const res = await fetch('/api/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create',
          title: title.trim(),
          date: eventDate,
          time: eventTime.trim(),
          category,
          parish: selectedParish || undefined,
          district: foundParish ? foundParish.district : '동부전체',
          location: location.trim() || undefined,
          description: description.trim() || undefined,
          author: `${displayName} (${player.role})`,
        }),
      });
      const data = (await res.json()) as { event?: CalendarEvent; events?: CalendarEvent[] };
      if (res.ok && data.events) {
        setEvents(data.events);
        setSelectedDate(eventDate);
        const parts = eventDate.split('-').map(Number);
        if (parts.length === 3 && !Number.isNaN(parts[0])) {
          setViewYear(parts[0]);
          setViewMonth(parts[1] - 1);
        }
        if (data.event) {
          setLastCreatedEvent(data.event);
          if (alsoShareKakao) {
            await handleShareKakao(data.event);
          }
        }
        setTitle('');
        setDescription('');
        setShowComposer(false);
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteEvent = async (id: string) => {
    if (!window.confirm('이 일정을 달력에서 삭제할까요?')) return;
    const res = await fetch('/api/calendar', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'delete', id }),
    });
    const data = (await res.json()) as { events?: CalendarEvent[] };
    if (res.ok && data.events) {
      setEvents(data.events);
      if (lastCreatedEvent?.id === id) setLastCreatedEvent(null);
    }
  };

  const handleShareKakao = async (ev: CalendarEvent) => {
    const text = formatCalendarEventForKakao(ev);
    const result = await shareOrCopyForKakao(`[WYD 2027 일정] ${ev.title}`, text);
    setShareFeedback(
      result === 'shared'
        ? '카카오톡 공유 창이 열렸습니다!'
        : '일정 안내 문구가 복사되었습니다! 카카오톡 단톡방에 붙여넣기(Ctrl+V) 하세요.'
    );
    setTimeout(() => setShareFeedback(''), 4200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/65 backdrop-blur-sm p-2 sm:p-4">
      <div className="w-full max-w-6xl rounded-3xl bg-[#FFFDF9] shadow-2xl border border-amber-200/80 overflow-hidden h-[91vh] flex flex-col animate-fade-in-up">
        {/* Luxury Header */}
        <div className="bg-gradient-to-r from-[#18181B] via-[#3F2E21] to-[#92400E] px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-3 py-0.5 rounded-full text-amber-200">
              <CalendarIcon className="w-3.5 h-3.5" />
              WYD 2027 동부지역 · 1·2지구 본당 청년미사 & 통합 캘린더
            </div>
            <h2 className="mt-1.5 text-lg sm:text-2xl font-extrabold">
              동부지역 달력 · 본당별 청년미사 · 일정 카카오톡 공유
            </h2>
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

        {/* Mode Switcher Bar */}
        <div className="px-4 sm:px-6 py-2.5 bg-white border-b border-stone-200 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveTab('calendar')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                activeTab === 'calendar'
                  ? 'bg-black text-amber-300 shadow-sm'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              월간 달력 · 청년미사 & 일정
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('parishes')}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition ${
                activeTab === 'parishes'
                  ? 'bg-black text-amber-300 shadow-sm'
                  : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
              }`}
            >
              <Church className="w-3.5 h-3.5" />
              1·2지구 성당 목록 & 본당별 청년미사 (20)
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              setActiveTab('calendar');
              setEventDate(selectedDate);
              setShowComposer((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FEE500] hover:bg-[#FADA0A] text-black text-xs font-black shadow-xs transition"
          >
            <Plus className="w-4 h-4" />
            {showComposer ? '일정 등록 닫기' : '새 일정 · 청년미사 등록'}
          </button>
        </div>

        {/* Body */}
        {activeTab === 'calendar' ? (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden bg-[#FAF8F4]">
            {/* Left 7 cols: Monthly Calendar */}
            <div className="lg:col-span-7 overflow-y-auto custom-scroll p-4 sm:p-5 border-r border-stone-200 space-y-3.5">
              {/* Month Controls + Category & Parish Filter */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrevMonth}
                    className="p-1.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-100"
                  >
                    <ChevronLeft className="w-4 h-4 text-black" />
                  </button>
                  <h3 className="text-base sm:text-lg font-black text-black tabular-nums min-w-[115px] text-center">
                    {viewYear}년 {viewMonth + 1}월
                  </h3>
                  <button
                    type="button"
                    onClick={handleNextMonth}
                    className="p-1.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-100"
                  >
                    <ChevronRight className="w-4 h-4 text-black" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const d = new Date();
                      setViewYear(d.getFullYear());
                      setViewMonth(d.getMonth());
                      setSelectedDate(toDateKey(d.getFullYear(), d.getMonth(), d.getDate()));
                    }}
                    className="px-2.5 py-1 rounded-lg bg-stone-200 text-[11px] font-bold text-black hover:bg-stone-300"
                  >
                    오늘
                  </button>
                </div>

                {/* Parish Filter Dropdown (1지구 / 2지구) */}
                <select
                  value={parishFilter}
                  onChange={(e) => setParishFilter(e.target.value)}
                  className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-black"
                >
                  <option value="전체">⛪ 전체 본당 보기 (1·2지구)</option>
                  <optgroup label={`── 1지구 (${district1.length}개 본당) ──`}>
                    {district1.map((p) => (
                      <option key={p.name} value={p.name}>
                        [1지구] {p.name}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label={`── 2지구 (${district2.length}개 본당) ──`}>
                    {district2.map((p) => (
                      <option key={p.name} value={p.name}>
                        [2지구] {p.name}
                      </option>
                    ))}
                  </optgroup>
                </select>
              </div>

              {/* Category Filter Pills */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(['전체', '청년미사', 'WYD·행사', '팀 회의', '기타'] as const).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`px-3 py-1 rounded-full text-[11px] font-extrabold border transition ${
                      categoryFilter === cat
                        ? 'bg-black text-amber-300 border-black'
                        : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-100'
                    }`}
                  >
                    {cat === '전체' ? '🌐 전체 일정' : `${CATEGORY_STYLE[cat].emoji} ${cat}`}
                  </button>
                ))}
              </div>

              {/* Calendar Grid */}
              <div className="rounded-2xl bg-white border border-stone-200 overflow-hidden shadow-xs">
                <div className="grid grid-cols-7 bg-stone-100 border-b border-stone-200">
                  {WEEKDAYS.map((day, idx) => (
                    <div
                      key={day}
                      className={`py-2 text-center text-xs font-extrabold ${
                        idx === 0
                          ? 'text-rose-600'
                          : idx === 6
                          ? 'text-sky-700'
                          : 'text-stone-700'
                      }`}
                    >
                      {day}
                    </div>
                  ))}
                </div>

                {loading ? (
                  <div className="py-16 flex justify-center text-stone-400">
                    <Loader2 className="w-6 h-6 animate-spin" />
                  </div>
                ) : (
                  <div className="grid grid-cols-7">
                    {calendarCells.map((day, i) => {
                      if (day === null) {
                        return (
                          <div
                            key={`empty-${i}`}
                            className="min-h-[72px] sm:min-h-[82px] border-b border-r border-stone-100 bg-stone-50/50"
                          />
                        );
                      }
                      const key = toDateKey(viewYear, viewMonth, day);
                      const dayEvents = eventsByDate[key] || [];
                      const isSelected = selectedDate === key;
                      const isToday =
                        key === toDateKey(today.getFullYear(), today.getMonth(), today.getDate());
                      const dow = i % 7;

                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setSelectedDate(key);
                            setEventDate(key);
                          }}
                          className={`min-h-[72px] sm:min-h-[82px] p-1.5 border-b border-r border-stone-100 text-left flex flex-col gap-1 transition ${
                            isSelected
                              ? 'bg-amber-50 ring-2 ring-inset ring-amber-500'
                              : 'bg-white hover:bg-stone-50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-xs font-extrabold w-5 h-5 rounded-full flex items-center justify-center ${
                                isToday
                                  ? 'bg-black text-amber-300'
                                  : dow === 0
                                  ? 'text-rose-600'
                                  : dow === 6
                                  ? 'text-sky-700'
                                  : 'text-stone-800'
                              }`}
                            >
                              {day}
                            </span>
                            {dayEvents.length > 0 && (
                              <span className="text-[9px] font-extrabold text-stone-500">
                                {dayEvents.length}
                              </span>
                            )}
                          </div>

                          <div className="space-y-0.5 w-full overflow-hidden">
                            {dayEvents.slice(0, 2).map((ev) => (
                              <div
                                key={ev.id}
                                className={`px-1 py-0.5 rounded text-[9px] font-bold truncate border ${
                                  CATEGORY_STYLE[ev.category].chip
                                }`}
                              >
                                {CATEGORY_STYLE[ev.category].emoji} {ev.parish || ev.title}
                              </div>
                            ))}
                            {dayEvents.length > 2 && (
                              <div className="text-[9px] font-extrabold text-amber-800 pl-0.5">
                                +{dayEvents.length - 2}건 더보기
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Right 5 cols: Event Composer + Selected Date & Month Schedule + KakaoTalk Share */}
            <div className="lg:col-span-5 overflow-y-auto custom-scroll p-4 sm:p-5 space-y-4">
              {shareFeedback && (
                <div className="rounded-2xl bg-emerald-600 text-white px-4 py-2.5 text-xs font-bold flex items-center gap-2 shadow animate-fade-in-up">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{shareFeedback}</span>
                </div>
              )}

              {/* Event Registration Composer */}
              {showComposer && (
                <form
                  onSubmit={(e) => handleCreateEvent(e, false)}
                  className="rounded-3xl bg-white border-2 border-amber-300 p-4 shadow-sm space-y-3 animate-fade-in-up"
                >
                  <h4 className="text-sm font-extrabold text-black flex items-center gap-1.5">
                    <Plus className="w-4 h-4 text-amber-600" />새 일정 / 본당 청년미사 등록
                  </h4>

                  <div className="flex flex-wrap gap-1">
                    {(['청년미사', 'WYD·행사', '팀 회의', '기타'] as CalendarEventCategory[]).map(
                      (cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setCategory(cat)}
                          className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border transition ${
                            category === cat
                              ? 'bg-black text-amber-300 border-black'
                              : 'bg-stone-50 text-stone-700 border-stone-200'
                          }`}
                        >
                          {CATEGORY_STYLE[cat].emoji} {cat}
                        </button>
                      )
                    )}
                  </div>

                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="일정 제목 (예: 구리성당 목요 연합 청년미사)"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs sm:text-sm font-bold text-black focus:bg-white"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="date"
                      required
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-black"
                    />
                    <input
                      type="text"
                      value={eventTime}
                      onChange={(e) => setEventTime(e.target.value)}
                      placeholder="시간 (예: 19:30)"
                      className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-black"
                    />
                  </div>

                  <select
                    value={selectedParish}
                    onChange={(e) => handleSelectParishInForm(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-black"
                  >
                    <option value="">⛪ 해당 본당 선택 (선택 사항 · 동부전체)</option>
                    <optgroup label={`── 1지구 (${district1.length}개 본당) ──`}>
                      {district1.map((p) => (
                        <option key={p.name} value={p.name}>
                          [1지구] {p.name}
                        </option>
                      ))}
                    </optgroup>
                    <optgroup label={`── 2지구 (${district2.length}개 본당) ──`}>
                      {district2.map((p) => (
                        <option key={p.name} value={p.name}>
                          [2지구] {p.name}
                        </option>
                      ))}
                    </optgroup>
                  </select>

                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="상세 장소 / 주소 (본당 선택 시 자동 입력)"
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-800 focus:bg-white"
                  />

                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="준비물, 미사 안내, 모임 공지 등 상세 설명..."
                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-800 focus:bg-white"
                  />

                  <div className="flex flex-wrap justify-end gap-2 pt-1">
                    <button
                      type="submit"
                      disabled={saving}
                      className="px-4 py-2 rounded-xl bg-black text-amber-300 text-xs font-extrabold hover:bg-stone-800 disabled:opacity-50"
                    >
                      {saving ? '등록 중...' : '달력에 등록'}
                    </button>
                    <button
                      type="button"
                      disabled={saving || !title.trim()}
                      onClick={(e) => handleCreateEvent(e, true)}
                      className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-[#FEE500] hover:bg-[#FADA0A] text-black text-xs font-black disabled:opacity-45"
                    >
                      <MessageCircle className="w-3.5 h-3.5 fill-black" />
                      등록 + 카톡 공유
                    </button>
                  </div>
                </form>
              )}

              {/* Selected Date Events */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold text-black">
                    📅 {selectedDate} 일정 ({selectedDayEvents.length}건)
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      setEventDate(selectedDate);
                      setShowComposer(true);
                    }}
                    className="text-[11px] font-extrabold text-amber-700 hover:underline"
                  >
                    + 이 날짜에 일정 추가
                  </button>
                </div>

                {selectedDayEvents.length === 0 ? (
                  <div className="rounded-2xl bg-white border border-stone-200 p-4 text-center text-xs text-stone-500">
                    선택한 날짜에 등록된 일정이 없습니다.
                  </div>
                ) : (
                  selectedDayEvents.map((ev) => (
                    <div
                      key={ev.id}
                      className="rounded-2xl bg-white border border-amber-200/90 p-4 shadow-xs space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                                CATEGORY_STYLE[ev.category].badge
                              }`}
                            >
                              {CATEGORY_STYLE[ev.category].emoji} {ev.category}
                            </span>
                            {ev.parish && (
                              <span className="px-2 py-0.5 rounded-full bg-stone-100 border border-stone-200 text-[10px] font-extrabold text-black">
                                {ev.district ? `[${ev.district}] ` : ''}
                                {ev.parish}
                              </span>
                            )}
                          </div>
                          <h5 className="text-sm font-extrabold text-black">{ev.title}</h5>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteEvent(ev.id)}
                          className="p-1.5 rounded-lg text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                          title="삭제"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-[11px] text-stone-600 space-y-1">
                        {ev.time && (
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3 h-3 text-amber-700 shrink-0" />
                            <span>
                              {ev.date} · {ev.time}
                            </span>
                          </div>
                        )}
                        {ev.location && (
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3 h-3 text-rose-600 shrink-0" />
                            <span>{ev.location}</span>
                          </div>
                        )}
                        {ev.description && (
                          <p className="text-stone-700 whitespace-pre-wrap pt-1 leading-relaxed">
                            {ev.description}
                          </p>
                        )}
                      </div>

                      <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-stone-400 font-semibold">
                          등록: {ev.author}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleShareKakao(ev)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#FEE500] hover:bg-[#FADA0A] text-black text-[11px] font-black shadow-xs transition"
                        >
                          <Share2 className="w-3 h-3" />
                          카카오톡 공유
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* This Month Full Schedule Summary */}
              <div className="pt-2 border-t border-stone-200 space-y-2">
                <h4 className="text-xs font-extrabold text-stone-600">
                  🗓️ {viewMonth + 1}월 전체 일정 요약 ({monthEvents.length}건)
                </h4>
                <div className="space-y-1.5">
                  {monthEvents.map((ev) => (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setSelectedDate(ev.date)}
                      className={`w-full text-left rounded-xl px-3 py-2 border transition flex items-center justify-between gap-2 ${
                        selectedDate === ev.date
                          ? 'bg-amber-50 border-amber-400'
                          : 'bg-white border-stone-200 hover:border-stone-400'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-[10px] font-bold text-stone-500">
                          {ev.date} {ev.time} {ev.parish ? `· ${ev.parish}` : ''}
                        </div>
                        <div className="text-xs font-extrabold text-black truncate">
                          {CATEGORY_STYLE[ev.category].emoji} {ev.title}
                        </div>
                      </div>
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          handleShareKakao(ev);
                        }}
                        className="px-2 py-1 rounded-lg bg-[#FEE500] text-black text-[10px] font-black shrink-0"
                      >
                        카톡
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* TAB 2: 1지구 · 2지구 20개 본당 공식 디렉토리 & 본당별 청년미사 */
          <div className="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6 space-y-4 bg-[#FAF8F4]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                {(['전체', '1지구', '2지구'] as const).map((dist) => (
                  <button
                    key={dist}
                    type="button"
                    onClick={() => setDistrictFilter(dist)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition ${
                      districtFilter === dist
                        ? 'bg-black text-amber-300 shadow-sm'
                        : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
                    }`}
                  >
                    {dist === '전체'
                      ? `전체 (${EAST_REGION_PARISH_DIRECTORY.length})`
                      : dist === '1지구'
                      ? `1지구 (${district1.length})`
                      : `2지구 (${district2.length})`}
                  </button>
                ))}
              </div>

              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={parishSearch}
                  onChange={(e) => setParishSearch(e.target.value)}
                  placeholder="성당명 · 주소 · 사제명 검색..."
                  className="w-full rounded-xl border border-stone-200 bg-white pl-8 pr-3 py-1.5 text-xs text-black focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {filteredParishes.map((parish) => {
                const countInCalendar = events.filter(
                  (e) => e.parish === parish.name && e.category === '청년미사'
                ).length;
                return (
                  <div
                    key={parish.name}
                    className="rounded-2xl bg-white border border-stone-200 p-4 shadow-xs hover:border-amber-400 transition flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              parish.district === '1지구'
                                ? 'bg-indigo-100 text-indigo-900'
                                : 'bg-amber-100 text-amber-900'
                            }`}
                          >
                            {parish.district}
                          </span>
                          <h4 className="text-sm sm:text-base font-extrabold text-black">
                            {parish.name}
                          </h4>
                        </div>
                        {countInCalendar > 0 && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-800 text-[10px] font-extrabold">
                            달력 미사 {countInCalendar}건
                          </span>
                        )}
                      </div>

                      <p className="text-xs text-stone-600 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-stone-400 shrink-0" />
                        {parish.address}
                      </p>

                      <div className="flex flex-wrap gap-1 pt-0.5">
                        {parish.priests.map((pr) => (
                          <span
                            key={pr}
                            className="px-2 py-0.5 rounded-lg bg-stone-100 text-[11px] font-bold text-stone-700"
                          >
                            ✝️ {pr}
                          </span>
                        ))}
                      </div>

                      <p className="text-[11px] font-bold text-rose-700 bg-rose-50/70 border border-rose-100 rounded-xl px-2.5 py-1.5">
                        ⛪ {parish.youthMassDefault}
                      </p>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-1 border-t border-stone-100">
                      <button
                        type="button"
                        onClick={() => {
                          setParishFilter(parish.name);
                          setCategoryFilter('청년미사');
                          setActiveTab('calendar');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-black text-[11px] font-extrabold transition"
                      >
                        달력에서 미사 보기
                      </button>
                      <button
                        type="button"
                        onClick={() => handleQuickRegisterForParish(parish)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-black text-amber-300 hover:bg-stone-800 text-[11px] font-extrabold transition"
                      >
                        <Plus className="w-3 h-3" />
                        청년미사 등록
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
