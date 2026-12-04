import { NextResponse } from 'next/server';
import { getInquiries, saveInquiries } from '@/lib/communityStore';
import type { InquiryCategory, InquiryPost, InquiryReply } from '@/types/community';

export const dynamic = 'force-dynamic';

const STAFF_UNLOCK_KEY = '용기';

function formatToday(): string {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

/** 공개 목록 반환 시 비공개 글의 본문·비밀번호는 서버에서 마스킹하여 보호합니다 */
function sanitizeForList(posts: InquiryPost[]) {
  return posts.map((p) => {
    if (!p.isPrivate) {
      const { passcode: _unused, ...pub } = p;
      void _unused;
      return pub;
    }
    return {
      id: p.id,
      category: p.category,
      title: '🔒 비공개 문의 / 건의입니다.',
      content: '작성자 비밀번호 또는 운영진 확인 코드를 입력하면 내용을 열람할 수 있습니다.',
      isPrivate: true,
      author: p.author,
      authorParish: p.authorParish,
      authorRole: p.authorRole,
      createdAt: p.createdAt,
      replies: [],
      replyCount: p.replies?.length || 0,
    };
  });
}

export async function GET() {
  try {
    const items = await getInquiries();
    return NextResponse.json({ inquiries: sanitizeForList(items) });
  } catch {
    return NextResponse.json({ error: '문의·건의 목록을 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = body.action;

    if (action === 'create') {
      const category = (typeof body.category === 'string' ? body.category : '문의') as InquiryCategory;
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const content = typeof body.content === 'string' ? body.content.trim() : '';
      const isPrivate = Boolean(body.isPrivate);
      const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
      const author = typeof body.author === 'string' ? body.author.trim() : '방문자';
      const authorParish =
        typeof body.authorParish === 'string' ? body.authorParish.trim() : '동부지역';
      const authorRole = typeof body.authorRole === 'string' ? body.authorRole.trim() : '청년';

      if (!title || !content) {
        return NextResponse.json({ error: '제목과 내용을 입력해 주세요.' }, { status: 400 });
      }
      if (isPrivate && passcode.length < 2) {
        return NextResponse.json(
          { error: '비공개 글은 열람용 비밀번호(2~8자)를 입력해 주세요.' },
          { status: 400 }
        );
      }

      const items = await getInquiries();
      const newPost: InquiryPost = {
        id: `inq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category,
        title,
        content,
        isPrivate,
        passcode: isPrivate ? passcode : undefined,
        author,
        authorParish,
        authorRole,
        createdAt: formatToday(),
        replies: [],
      };
      const next = [newPost, ...items];
      await saveInquiries(next);

      const { passcode: _unused, ...createdSafe } = newPost;
      void _unused;
      return NextResponse.json({
        created: createdSafe,
        inquiries: sanitizeForList(next),
      });
    }

    if (action === 'unlock') {
      const postId = typeof body.postId === 'string' ? body.postId : '';
      const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
      const items = await getInquiries();
      const found = items.find((p) => p.id === postId);
      if (!found) {
        return NextResponse.json({ error: '게시글을 찾을 수 없습니다.' }, { status: 404 });
      }
      if (
        !found.isPrivate ||
        passcode === found.passcode ||
        passcode.includes(STAFF_UNLOCK_KEY)
      ) {
        const { passcode: _unused, ...safe } = found;
        void _unused;
        return NextResponse.json({ unlocked: safe });
      }
      return NextResponse.json({ error: '비밀번호가 일치하지 않습니다.' }, { status: 403 });
    }

    if (action === 'reply') {
      const postId = typeof body.postId === 'string' ? body.postId : '';
      const content = typeof body.content === 'string' ? body.content.trim() : '';
      const author = typeof body.author === 'string' ? body.author.trim() : '운영진';
      const authorRole = typeof body.authorRole === 'string' ? body.authorRole.trim() : '대표단';

      if (!postId || !content) {
        return NextResponse.json({ error: '답변 내용을 입력해 주세요.' }, { status: 400 });
      }

      const items = await getInquiries();
      const newReply: InquiryReply = {
        id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        author,
        authorRole,
        content,
        createdAt: formatToday(),
      };
      const next = items.map((item) =>
        item.id === postId ? { ...item, replies: [...(item.replies || []), newReply] } : item
      );
      await saveInquiries(next);

      const updated = next.find((p) => p.id === postId);
      const safeUpdated = updated
        ? (() => {
            const { passcode: _unused, ...rest } = updated;
            void _unused;
            return rest;
          })()
        : null;

      return NextResponse.json({
        updated: safeUpdated,
        inquiries: sanitizeForList(next),
      });
    }

    if (action === 'delete') {
      const postId = typeof body.postId === 'string' ? body.postId : '';
      const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';
      const items = await getInquiries();
      const target = items.find((p) => p.id === postId);
      if (!target) {
        return NextResponse.json({ error: '게시글을 찾을 수 없습니다.' }, { status: 404 });
      }
      if (
        target.isPrivate &&
        passcode &&
        passcode !== target.passcode &&
        !passcode.includes(STAFF_UNLOCK_KEY)
      ) {
        return NextResponse.json({ error: '삭제 권한 비밀번호가 일치하지 않습니다.' }, { status: 403 });
      }
      const next = items.filter((p) => p.id !== postId);
      await saveInquiries(next);
      return NextResponse.json({ inquiries: sanitizeForList(next) });
    }

    return NextResponse.json({ error: '지원하지 않는 요청입니다.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: '문의·건의 처리 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
