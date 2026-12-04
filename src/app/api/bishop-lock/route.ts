import { NextRequest, NextResponse } from 'next/server';
import { getBishopLock, saveBishopLock } from '@/lib/communityStore';

export const dynamic = 'force-dynamic';

const ALLOWED_BISHOP_NAME = '손희송';
const ALLOWED_BISHOP_BAPTISMAL = '베네딕토';

export async function GET(req: NextRequest) {
  try {
    const sessionId = req.nextUrl.searchParams.get('sessionId') || '';
    const lock = await getBishopLock();
    return NextResponse.json({
      claimed: Boolean(lock.claimed),
      isOwner: Boolean(lock.claimed && sessionId && lock.claimedBySessionId === sessionId),
      bishopName: ALLOWED_BISHOP_NAME,
      bishopBaptismalName: ALLOWED_BISHOP_BAPTISMAL,
      claimedAt: lock.claimedAt || null,
    });
  } catch (error) {
    console.error('[bishop-lock GET error]', error);
    return NextResponse.json({
      claimed: false,
      isOwner: false,
      bishopName: ALLOWED_BISHOP_NAME,
      bishopBaptismalName: ALLOWED_BISHOP_BAPTISMAL,
      claimedAt: null,
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      sessionId?: string;
      nickname?: string;
      baptismalName?: string;
      isEditingExistingBishop?: boolean;
    };

    const nickname = (body.nickname || '').trim();
    const baptismalName = (body.baptismalName || '').trim();
    const sessionId = (body.sessionId || `bishop-${Date.now()}`).trim();

    if (nickname !== ALLOWED_BISHOP_NAME || baptismalName !== ALLOWED_BISHOP_BAPTISMAL) {
      return NextResponse.json(
        {
          error:
            '주교님 캐릭터는 손희송 베네딕토 주교님 한 분만 설정할 수 있습니다.',
        },
        { status: 400 }
      );
    }

    const current = await getBishopLock();
    if (current.claimed) {
      // 이미 최초 1회 설정된 이후에는 기존 본인 편집이 아닌 이상 더 이상 생성 불가
      const isSameOwnerEditing =
        Boolean(body.isEditingExistingBishop) &&
        Boolean(current.claimedBySessionId) &&
        current.claimedBySessionId === sessionId;

      if (!isSameOwnerEditing) {
        return NextResponse.json(
          {
            error:
              '손희송 베네딕토 주교님 캐릭터는 이미 최초 1회 설정이 완료되어 더 이상 새로 생성할 수 없습니다.',
            claimed: true,
          },
          { status: 409 }
        );
      }

      return NextResponse.json({
        ok: true,
        claimed: true,
        isOwner: true,
        claimedAt: current.claimedAt || null,
      });
    }

    const now = new Date().toISOString();
    await saveBishopLock({
      claimed: true,
      name: ALLOWED_BISHOP_NAME,
      baptismalName: ALLOWED_BISHOP_BAPTISMAL,
      claimedBySessionId: sessionId,
      claimedAt: now,
    });

    return NextResponse.json({
      ok: true,
      claimed: true,
      isOwner: true,
      claimedAt: now,
    });
  } catch (error) {
    console.error('[bishop-lock POST error]', error);
    return NextResponse.json(
      { error: '주교님 캐릭터 설정 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
