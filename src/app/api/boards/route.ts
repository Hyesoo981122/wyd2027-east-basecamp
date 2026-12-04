import { NextResponse } from 'next/server';
import { getBoardPosts, saveBoardPosts } from '@/lib/communityStore';
import type { BoardCategory, BoardComment, BoardScopeId, TeamBoardPost } from '@/types/community';

export const dynamic = 'force-dynamic';

function formatToday(): string {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

export async function GET() {
  try {
    const posts = await getBoardPosts();
    return NextResponse.json({ posts });
  } catch {
    return NextResponse.json({ error: '게시판 데이터를 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = body.action;

    if (action === 'create-post') {
      const teamId = (typeof body.teamId === 'string' ? body.teamId : 'all') as BoardScopeId;
      const category = (
        typeof body.category === 'string' ? body.category : 'board'
      ) as BoardCategory;
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const content = typeof body.content === 'string' ? body.content.trim() : '';
      const author = typeof body.author === 'string' ? body.author.trim() : '방문자';
      const authorParish =
        typeof body.authorParish === 'string' ? body.authorParish.trim() : '동부지역';
      const authorRole = typeof body.authorRole === 'string' ? body.authorRole.trim() : '청년';

      if (!title || !content) {
        return NextResponse.json({ error: '제목과 내용을 모두 입력해 주세요.' }, { status: 400 });
      }

      const posts = await getBoardPosts();
      const newPost: TeamBoardPost = {
        id: `post-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        teamId,
        category,
        title,
        content,
        author,
        authorParish,
        authorRole,
        pinned: Boolean(body.pinned) && category === 'notice',
        createdAt: formatToday(),
        meetingDate: typeof body.meetingDate === 'string' ? body.meetingDate.trim() : undefined,
        meetingPlace: typeof body.meetingPlace === 'string' ? body.meetingPlace.trim() : undefined,
        attendees: typeof body.attendees === 'string' ? body.attendees.trim() : undefined,
        decisions: typeof body.decisions === 'string' ? body.decisions.trim() : undefined,
        actionItems: typeof body.actionItems === 'string' ? body.actionItems.trim() : undefined,
        comments: [],
      };

      const nextPosts = [newPost, ...posts];
      await saveBoardPosts(nextPosts);
      return NextResponse.json({ post: newPost, posts: nextPosts });
    }

    if (action === 'add-comment') {
      const postId = typeof body.postId === 'string' ? body.postId : '';
      const content = typeof body.content === 'string' ? body.content.trim() : '';
      const author = typeof body.author === 'string' ? body.author.trim() : '방문자';
      const parish = typeof body.parish === 'string' ? body.parish.trim() : '동부지역';

      if (!postId || !content) {
        return NextResponse.json({ error: '댓글 내용을 입력해 주세요.' }, { status: 400 });
      }

      const posts = await getBoardPosts();
      const newComment: BoardComment = {
        id: `cmt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        author,
        parish,
        content,
        createdAt: formatToday(),
      };

      const nextPosts = posts.map((post) =>
        post.id === postId
          ? { ...post, comments: [...(post.comments || []), newComment] }
          : post
      );
      await saveBoardPosts(nextPosts);
      return NextResponse.json({ posts: nextPosts });
    }

    if (action === 'toggle-pin') {
      const postId = typeof body.postId === 'string' ? body.postId : '';
      const posts = await getBoardPosts();
      const nextPosts = posts.map((post) =>
        post.id === postId ? { ...post, pinned: !post.pinned } : post
      );
      await saveBoardPosts(nextPosts);
      return NextResponse.json({ posts: nextPosts });
    }

    if (action === 'delete-post') {
      const postId = typeof body.postId === 'string' ? body.postId : '';
      if (!postId) {
        return NextResponse.json({ error: '삭제할 게시글 ID가 필요합니다.' }, { status: 400 });
      }
      const posts = await getBoardPosts();
      const nextPosts = posts.filter((post) => post.id !== postId);
      await saveBoardPosts(nextPosts);
      return NextResponse.json({ posts: nextPosts });
    }

    return NextResponse.json({ error: '지원하지 않는 요청입니다.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: '게시판 처리 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
