import { NextResponse } from 'next/server';
import {
  getDigitalBoardNotes,
  getWhiteboardSketches,
  saveDigitalBoardNotes,
  saveWhiteboardSketches,
} from '@/lib/communityStore';
import type { TeamGroupId } from '@/types/basecamp';
import type {
  DigitalBoardCategory,
  DigitalBoardColor,
  DigitalBoardNote,
} from '@/types/community';

export const dynamic = 'force-dynamic';

function formatNow(): string {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(
    d.getDate()
  ).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`;
}

function formatToday(): string {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const teamId = searchParams.get('teamId');
    const [allNotes, sketches] = await Promise.all([
      getDigitalBoardNotes(),
      getWhiteboardSketches(),
    ]);
    const notes = teamId ? allNotes.filter((n) => n.teamId === teamId) : allNotes;
    const sketch = teamId ? sketches[teamId] || null : null;
    return NextResponse.json({ notes, sketch });
  } catch {
    return NextResponse.json({ error: '디지털 화이트보드를 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = body.action;

    if (action === 'save-sketch') {
      const teamId = (typeof body.teamId === 'string' ? body.teamId : 'leaders') as TeamGroupId;
      const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
      const updatedBy = typeof body.updatedBy === 'string' ? body.updatedBy.trim() : '방문자';

      if (dataUrl.length > 1_500_000) {
        return NextResponse.json({ error: '판서 이미지 용량이 너무 큽니다.' }, { status: 400 });
      }

      const sketches = await getWhiteboardSketches();
      const entry = {
        dataUrl,
        updatedBy,
        updatedAt: formatNow(),
      };
      sketches[teamId] = entry;
      await saveWhiteboardSketches(sketches);
      return NextResponse.json({ sketch: entry });
    }

    if (action === 'create') {
      const teamId = (typeof body.teamId === 'string' ? body.teamId : 'leaders') as TeamGroupId;
      const category = (
        typeof body.category === 'string' ? body.category : '메모'
      ) as DigitalBoardCategory;
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const content = typeof body.content === 'string' ? body.content.trim() : '';
      const linkUrl = typeof body.linkUrl === 'string' ? body.linkUrl.trim() : '';
      const color = (typeof body.color === 'string' ? body.color : 'amber') as DigitalBoardColor;
      const pinned = Boolean(body.pinned);
      const author = typeof body.author === 'string' ? body.author.trim() : '방문자';
      const authorRole = typeof body.authorRole === 'string' ? body.authorRole.trim() : '청년';

      if (!title || !content) {
        return NextResponse.json({ error: '제목과 내용을 입력해 주세요.' }, { status: 400 });
      }

      const all = await getDigitalBoardNotes();
      const newNote: DigitalBoardNote = {
        id: `db-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        teamId,
        category,
        title,
        content,
        linkUrl: linkUrl || undefined,
        color,
        pinned,
        author,
        authorRole,
        createdAt: formatToday(),
      };
      const next = [newNote, ...all];
      await saveDigitalBoardNotes(next);
      return NextResponse.json({
        note: newNote,
        notes: next.filter((n) => n.teamId === teamId),
      });
    }

    if (action === 'toggle-pin') {
      const id = typeof body.id === 'string' ? body.id : '';
      const teamId = typeof body.teamId === 'string' ? body.teamId : '';
      const all = await getDigitalBoardNotes();
      const next = all.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n));
      await saveDigitalBoardNotes(next);
      return NextResponse.json({
        notes: teamId ? next.filter((n) => n.teamId === teamId) : next,
      });
    }

    if (action === 'delete') {
      const id = typeof body.id === 'string' ? body.id : '';
      const teamId = typeof body.teamId === 'string' ? body.teamId : '';
      const all = await getDigitalBoardNotes();
      const next = all.filter((n) => n.id !== id);
      await saveDigitalBoardNotes(next);
      return NextResponse.json({
        notes: teamId ? next.filter((n) => n.teamId === teamId) : next,
      });
    }

    return NextResponse.json({ error: '지원하지 않는 요청입니다.' }, { status: 400 });
  } catch {
    return NextResponse.json(
      { error: '디지털 화이트보드 저장 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
