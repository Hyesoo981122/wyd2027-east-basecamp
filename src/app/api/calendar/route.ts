import { NextResponse } from 'next/server';
import { getCalendarEvents, saveCalendarEvents } from '@/lib/communityStore';
import type { CalendarEvent, CalendarEventCategory } from '@/types/community';

export const dynamic = 'force-dynamic';

function formatToday(): string {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export async function GET() {
  try {
    const events = await getCalendarEvents();
    const sorted = [...events].sort((a, b) =>
      `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`)
    );
    return NextResponse.json({ events: sorted });
  } catch {
    return NextResponse.json({ error: '달력 일정을 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = body.action;

    if (action === 'create') {
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const date = typeof body.date === 'string' ? body.date.trim() : '';
      const time = typeof body.time === 'string' ? body.time.trim() : '';
      const category = (
        typeof body.category === 'string' ? body.category : 'WYD·행사'
      ) as CalendarEventCategory;
      const parish = typeof body.parish === 'string' ? body.parish.trim() : '';
      const district = (
        typeof body.district === 'string' ? body.district : '동부전체'
      ) as CalendarEvent['district'];
      const location = typeof body.location === 'string' ? body.location.trim() : '';
      const description = typeof body.description === 'string' ? body.description.trim() : '';
      const author = typeof body.author === 'string' ? body.author.trim() : '방문자';

      if (!title || !date) {
        return NextResponse.json({ error: '일정 제목과 날짜를 입력해 주세요.' }, { status: 400 });
      }

      const events = await getCalendarEvents();
      const newEvent: CalendarEvent = {
        id: `cal-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title,
        date,
        time,
        category,
        parish: parish || undefined,
        district,
        location: location || undefined,
        description: description || undefined,
        author,
        createdAt: formatToday(),
      };
      const next = [...events, newEvent].sort((a, b) =>
        `${a.date} ${a.time || ''}`.localeCompare(`${b.date} ${b.time || ''}`)
      );
      await saveCalendarEvents(next);
      return NextResponse.json({ event: newEvent, events: next });
    }

    if (action === 'delete') {
      const id = typeof body.id === 'string' ? body.id : '';
      const events = await getCalendarEvents();
      const next = events.filter((e) => e.id !== id);
      await saveCalendarEvents(next);
      return NextResponse.json({ events: next });
    }

    return NextResponse.json({ error: '지원하지 않는 요청입니다.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: '일정 저장 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
