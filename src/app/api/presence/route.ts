import { NextResponse } from 'next/server';
import { getOnlinePresence, saveOnlinePresence } from '@/lib/communityStore';
import type { OnlineUserPresence } from '@/types/community';

export const dynamic = 'force-dynamic';

const ACTIVE_WINDOW_MS = 75_000;

function filterActive(users: OnlineUserPresence[], now: number): OnlineUserPresence[] {
  return users
    .filter((u) => u && typeof u.sessionId === 'string' && now - (u.lastSeen || 0) <= ACTIVE_WINDOW_MS)
    .sort((a, b) => b.lastSeen - a.lastSeen);
}

export async function GET() {
  try {
    const now = Date.now();
    const list = await getOnlinePresence();
    const active = filterActive(list, now);
    return NextResponse.json({
      count: active.length,
      users: active,
    });
  } catch {
    return NextResponse.json({ count: 1, users: [] });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = typeof body.action === 'string' ? body.action : 'heartbeat';
    const sessionId = typeof body.sessionId === 'string' ? body.sessionId.trim().slice(0, 64) : '';

    if (!sessionId) {
      return NextResponse.json({ error: 'sessionId is required' }, { status: 400 });
    }

    const now = Date.now();
    const list = await getOnlinePresence();
    const activeOthers = filterActive(list, now).filter((u) => u.sessionId !== sessionId);

    if (action === 'leave') {
      await saveOnlinePresence(activeOthers);
      return NextResponse.json({
        count: activeOthers.length,
        users: activeOthers,
      });
    }

    const name =
      typeof body.name === 'string' && body.name.trim() ? body.name.trim().slice(0, 40) : '방문자';
    const role =
      typeof body.role === 'string' && body.role.trim() ? body.role.trim().slice(0, 24) : '청년';
    const parish =
      typeof body.parish === 'string' && body.parish.trim()
        ? body.parish.trim().slice(0, 30)
        : '동부지역';
    const zoneName =
      typeof body.zoneName === 'string' && body.zoneName.trim()
        ? body.zoneName.trim().slice(0, 30)
        : '신부님 집무실';

    const currentUser: OnlineUserPresence = {
      sessionId,
      name,
      role,
      parish,
      zoneName,
      lastSeen: now,
    };

    const next = [currentUser, ...activeOthers].slice(0, 100);
    await saveOnlinePresence(next);

    return NextResponse.json({
      count: next.length,
      users: next,
    });
  } catch {
    return NextResponse.json({ count: 1, users: [] });
  }
}
