import { NextResponse } from 'next/server';
import {
  deletePhotoBinary,
  getFolders,
  getPhotos,
  saveFolders,
  savePhotoBinary,
  savePhotos,
} from '@/lib/communityStore';
import type { AlbumPhoto, BoardScopeId, PhotoFolder } from '@/types/community';

export const dynamic = 'force-dynamic';

function formatToday(): string {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(
    d.getDate()
  ).padStart(2, '0')}`;
}

function parseDataUrl(dataUrl: string): { buffer: Uint8Array; contentType: string } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  const contentType = match[1];
  const buffer = new Uint8Array(Buffer.from(match[2], 'base64'));
  return { buffer, contentType };
}

export async function GET() {
  try {
    const [folders, photos] = await Promise.all([getFolders(), getPhotos()]);
    return NextResponse.json({ folders, photos });
  } catch {
    return NextResponse.json({ error: '사진첩 데이터를 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = body.action;

    if (action === 'create-folder') {
      const name = typeof body.name === 'string' ? body.name.trim() : '';
      const eventDate =
        typeof body.eventDate === 'string' && body.eventDate.trim()
          ? body.eventDate.trim()
          : formatToday();
      const description = typeof body.description === 'string' ? body.description.trim() : '';
      const teamId = (typeof body.teamId === 'string' ? body.teamId : 'all') as BoardScopeId;
      const createdBy = typeof body.createdBy === 'string' ? body.createdBy.trim() : '동부청년';

      if (!name) {
        return NextResponse.json({ error: '폴더 이름을 입력해 주세요.' }, { status: 400 });
      }

      const folders = await getFolders();
      const newFolder: PhotoFolder = {
        id: `folder-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name,
        eventDate,
        description,
        teamId,
        createdBy,
        createdAt: formatToday(),
      };
      const nextFolders = [newFolder, ...folders];
      await saveFolders(nextFolders);

      return NextResponse.json({ folder: newFolder, folders: nextFolders });
    }

    if (action === 'delete-folder') {
      const folderId = typeof body.folderId === 'string' ? body.folderId : '';
      if (!folderId) {
        return NextResponse.json({ error: '삭제할 폴더 ID가 필요합니다.' }, { status: 400 });
      }
      const [folders, photos] = await Promise.all([getFolders(), getPhotos()]);
      const toDelete = photos.filter((p) => p.folderId === folderId);
      await Promise.all(toDelete.map((p) => deletePhotoBinary(p.id)));

      const nextFolders = folders.filter((f) => f.id !== folderId);
      const nextPhotos = photos.filter((p) => p.folderId !== folderId);
      await Promise.all([saveFolders(nextFolders), savePhotos(nextPhotos)]);

      return NextResponse.json({ folders: nextFolders, photos: nextPhotos });
    }

    if (action === 'upload-photo') {
      const folderId = typeof body.folderId === 'string' ? body.folderId : '';
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const caption = typeof body.caption === 'string' ? body.caption.trim() : '';
      const uploader = typeof body.uploader === 'string' ? body.uploader.trim() : '방문자';
      const uploaderParish =
        typeof body.uploaderParish === 'string' ? body.uploaderParish.trim() : '동부지역';
      const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';

      if (!folderId || !dataUrl) {
        return NextResponse.json({ error: '폴더와 사진 파일이 필요합니다.' }, { status: 400 });
      }

      const parsed = parseDataUrl(dataUrl);
      if (!parsed) {
        return NextResponse.json({ error: '지원되는 이미지 형식이 아닙니다.' }, { status: 400 });
      }
      if (parsed.buffer.byteLength > 4 * 1024 * 1024) {
        return NextResponse.json(
          { error: '사진 용량이 너무 큽니다. 4MB 이하로 업로드해 주세요.' },
          { status: 400 }
        );
      }

      const photoId = `ph-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      await savePhotoBinary(photoId, parsed.buffer, parsed.contentType);

      const photos = await getPhotos();
      const newPhoto: AlbumPhoto = {
        id: photoId,
        folderId,
        title: title || '행사 사진',
        caption,
        uploader,
        uploaderParish,
        imageUrl: `/api/albums/image/${photoId}`,
        createdAt: formatToday(),
      };
      const nextPhotos = [newPhoto, ...photos];
      await savePhotos(nextPhotos);

      return NextResponse.json({ photo: newPhoto, photos: nextPhotos });
    }

    if (action === 'delete-photo') {
      const photoId = typeof body.photoId === 'string' ? body.photoId : '';
      if (!photoId) {
        return NextResponse.json({ error: '삭제할 사진 ID가 필요합니다.' }, { status: 400 });
      }
      await deletePhotoBinary(photoId);
      const photos = await getPhotos();
      const nextPhotos = photos.filter((p) => p.id !== photoId);
      await savePhotos(nextPhotos);
      return NextResponse.json({ photos: nextPhotos });
    }

    return NextResponse.json({ error: '지원하지 않는 요청입니다.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: '사진첩 처리 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
