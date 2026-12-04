import { getPhotoBinary } from '@/lib/communityStore';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  context: { params: { id: string } }
) {
  const rawId = context.params?.id || '';
  if (!/^[a-zA-Z0-9_-]+$/.test(rawId)) {
    return new Response('Invalid photo id', { status: 400 });
  }

  const entry = await getPhotoBinary(rawId);
  if (!entry) {
    return new Response('Not found', { status: 404 });
  }

  return new Response(entry.data, {
    status: 200,
    headers: {
      'Content-Type': entry.contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
