import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { getFatherApprovalAuth, saveFatherApprovalAuth } from '@/lib/communityStore';

export const dynamic = 'force-dynamic';

const DEFAULT_PASSCODE = '용기';
const DEFAULT_HINT = '최초 기본 암호(용기) · 입장 후 신부님께서 직접 암호를 변경하실 수 있습니다.';

function hashPasscode(passcode: string, salt: string): string {
  return crypto.createHash('sha256').update(`${salt}:${passcode}`).digest('hex');
}

function verifyAgainstRecord(
  inputPasscode: string,
  record: { passwordHash: string; salt: string; isCustomSet: boolean } | null
): boolean {
  const normalized = inputPasscode.trim();
  if (!normalized) return false;
  if (!record || !record.isCustomSet || !record.passwordHash || !record.salt) {
    return normalized === DEFAULT_PASSCODE;
  }
  const candidate = hashPasscode(normalized, record.salt);
  try {
    return crypto.timingSafeEqual(
      Buffer.from(candidate, 'hex'),
      Buffer.from(record.passwordHash, 'hex')
    );
  } catch {
    return candidate === record.passwordHash;
  }
}

export async function GET() {
  try {
    const record = await getFatherApprovalAuth();
    return NextResponse.json({
      isCustomSet: Boolean(record?.isCustomSet),
      hint: record?.isCustomSet ? record.hint || '신부님께서 직접 설정하신 개인 암호' : DEFAULT_HINT,
      updatedAt: record?.updatedAt || null,
    });
  } catch (error) {
    console.error('[father-approval-auth GET error]', error);
    return NextResponse.json({
      isCustomSet: false,
      hint: DEFAULT_HINT,
      updatedAt: null,
    });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      action?: 'verify' | 'change-passcode';
      passcode?: string;
      currentPasscode?: string;
      newPasscode?: string;
      hint?: string;
    };

    const record = await getFatherApprovalAuth();

    if (body.action === 'verify') {
      const ok = verifyAgainstRecord(body.passcode || '', record);
      if (!ok) {
        return NextResponse.json(
          { error: '결재·승인함 암호가 일치하지 않습니다. 다시 확인해 주세요.' },
          { status: 401 }
        );
      }
      return NextResponse.json({
        ok: true,
        isCustomSet: Boolean(record?.isCustomSet),
        hint: record?.isCustomSet ? record.hint : DEFAULT_HINT,
        updatedAt: record?.updatedAt || null,
      });
    }

    if (body.action === 'change-passcode') {
      const currentPasscode = (body.currentPasscode || '').trim();
      const newPasscode = (body.newPasscode || '').trim();
      const hint = (body.hint || '').trim();

      if (!verifyAgainstRecord(currentPasscode, record)) {
        return NextResponse.json(
          { error: '현재 암호가 일치하지 않습니다.' },
          { status: 401 }
        );
      }

      if (newPasscode.length < 4 || newPasscode.length > 30) {
        return NextResponse.json(
          { error: '새 암호는 4자 이상 30자 이하로 입력해 주세요.' },
          { status: 400 }
        );
      }

      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = hashPasscode(newPasscode, salt);
      const updatedAt = new Date().toISOString();

      await saveFatherApprovalAuth({
        passwordHash,
        salt,
        hint: hint || '신부님께서 직접 설정하신 개인 암호',
        isCustomSet: true,
        updatedAt,
      });

      return NextResponse.json({
        ok: true,
        isCustomSet: true,
        hint: hint || '신부님께서 직접 설정하신 개인 암호',
        updatedAt,
      });
    }

    return NextResponse.json({ error: '지원하지 않는 요청입니다.' }, { status: 400 });
  } catch (error) {
    console.error('[father-approval-auth POST error]', error);
    return NextResponse.json(
      { error: '신부님 결재함 인증 처리 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}
