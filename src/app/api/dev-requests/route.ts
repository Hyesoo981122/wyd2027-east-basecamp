import { NextResponse } from 'next/server';
import { getDevRequests, saveDevRequests } from '@/lib/communityStore';
import type {
  DevRequestCategory,
  DevRequestItem,
  DevRequestStatus,
} from '@/types/community';

export const dynamic = 'force-dynamic';

const STATUS_ORDER: DevRequestStatus[] = ['접수됨', '개발 중', '완료됨'];

function formatToday(): string {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export async function GET() {
  try {
    const items = await getDevRequests();
    return NextResponse.json({ requests: items });
  } catch {
    return NextResponse.json({ error: '개발 요청사항을 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = body.action;

    if (action === 'create') {
      const category = (
        typeof body.category === 'string' ? body.category : '기능 추가'
      ) as DevRequestCategory;
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const description = typeof body.description === 'string' ? body.description.trim() : '';
      const author = typeof body.author === 'string' ? body.author.trim() : '방문자';
      const authorRole = typeof body.authorRole === 'string' ? body.authorRole.trim() : '청년';

      if (!title || !description) {
        return NextResponse.json({ error: '요청 제목과 내용을 입력해 주세요.' }, { status: 400 });
      }

      const items = await getDevRequests();
      const newItem: DevRequestItem = {
        id: `dev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category,
        title,
        description,
        status: '접수됨',
        author,
        authorRole,
        votes: 1,
        createdAt: formatToday(),
      };
      const next = [newItem, ...items];
      await saveDevRequests(next);
      return NextResponse.json({ item: newItem, requests: next });
    }

    if (action === 'cycle-status') {
      const id = typeof body.id === 'string' ? body.id : '';
      const items = await getDevRequests();
      const next = items.map((item) => {
        if (item.id !== id) return item;
        const idx = STATUS_ORDER.indexOf(item.status);
        const nextStatus = STATUS_ORDER[(idx + 1) % STATUS_ORDER.length];
        return { ...item, status: nextStatus };
      });
      await saveDevRequests(next);
      return NextResponse.json({ requests: next });
    }

    if (action === 'vote') {
      const id = typeof body.id === 'string' ? body.id : '';
      const items = await getDevRequests();
      const next = items.map((item) =>
        item.id === id ? { ...item, votes: (item.votes || 0) + 1 } : item
      );
      await saveDevRequests(next);
      return NextResponse.json({ requests: next });
    }

    if (action === 'delete') {
      const id = typeof body.id === 'string' ? body.id : '';
      const items = await getDevRequests();
      const next = items.filter((item) => item.id !== id);
      await saveDevRequests(next);
      return NextResponse.json({ requests: next });
    }

    return NextResponse.json({ error: '지원하지 않는 요청입니다.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: '개발 요청 처리 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
