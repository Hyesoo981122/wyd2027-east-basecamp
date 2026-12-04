import { getStore } from '@netlify/blobs';
import { promises as fs } from 'fs';
import os from 'os';
import path from 'path';
import {
  INITIAL_ALBUM_PHOTOS,
  INITIAL_BOARD_POSTS,
  INITIAL_CALENDAR_EVENTS,
  INITIAL_DEV_REQUESTS,
  INITIAL_DIGITAL_BOARD_NOTES,
  INITIAL_INQUIRIES,
  INITIAL_PHOTO_FOLDERS,
} from '@/data/communityDefaults';
import type {
  AlbumPhoto,
  CalendarEvent,
  DevRequestItem,
  DigitalBoardNote,
  ExpenseApprovalItem,
  InquiryPost,
  OnlineUserPresence,
  PhotoFolder,
  TaskReportItem,
  TeamBoardPost,
} from '@/types/community';

const STORE_NAME = 'wyd2027-east-community';
const IS_VERCEL = Boolean(process.env.VERCEL);
const IS_SERVERLESS = Boolean(
  process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME || IS_VERCEL
);
const LOCAL_DATA_DIR = IS_SERVERLESS
  ? path.join(os.tmpdir(), 'wyd2027-east-data')
  : path.join(process.cwd(), '.local-data');
const LOCAL_IMAGES_DIR = path.join(LOCAL_DATA_DIR, 'images');

function withTimeout<T>(promise: Promise<T>, ms = 4500): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Blobs timeout')), ms);
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

function getNetlifyStoreOrNull() {
  // Vercel 환경에서는 Netlify Blobs에 접근할 수 없으므로 임시 저장소로 바로 대체합니다.
  if (!IS_SERVERLESS || IS_VERCEL) return null;
  try {
    return getStore(STORE_NAME);
  } catch {
    return null;
  }
}

async function ensureLocalDirs() {
  await fs.mkdir(LOCAL_IMAGES_DIR, { recursive: true });
}

async function readJsonKey<T>(key: string, fallback: T): Promise<T> {
  const store = getNetlifyStoreOrNull();
  if (store) {
    try {
      const data = await withTimeout(store.get(key, { type: 'json' }), 4500);
      if (data !== null && data !== undefined) {
        return data as T;
      }
      return fallback;
    } catch {
      // Fall through to tmp/local fallback
    }
  }

  try {
    await ensureLocalDirs();
    const filePath = path.join(LOCAL_DATA_DIR, `${key}.json`);
    const raw = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

async function writeJsonKey<T>(key: string, value: T): Promise<void> {
  const store = getNetlifyStoreOrNull();
  if (store) {
    try {
      await withTimeout(store.setJSON(key, value), 6000);
      return;
    } catch {
      // Fall through to tmp/local fallback
    }
  }

  await ensureLocalDirs();
  const filePath = path.join(LOCAL_DATA_DIR, `${key}.json`);
  await fs.writeFile(filePath, JSON.stringify(value, null, 2), 'utf-8');
}

export async function getFolders(): Promise<PhotoFolder[]> {
  return readJsonKey<PhotoFolder[]>('photo-folders', INITIAL_PHOTO_FOLDERS);
}

export async function saveFolders(folders: PhotoFolder[]): Promise<void> {
  await writeJsonKey('photo-folders', folders);
}

export async function getPhotos(): Promise<AlbumPhoto[]> {
  return readJsonKey<AlbumPhoto[]>('album-photos', INITIAL_ALBUM_PHOTOS);
}

export async function savePhotos(photos: AlbumPhoto[]): Promise<void> {
  await writeJsonKey('album-photos', photos);
}

export async function savePhotoBinary(
  photoId: string,
  buffer: Uint8Array,
  contentType: string
): Promise<void> {
  const blobKey = `photo-bin-${photoId}`;
  const store = getNetlifyStoreOrNull();
  if (store) {
    try {
      const copy = new Uint8Array(buffer.byteLength);
      copy.set(buffer);
      await withTimeout(
        store.set(blobKey, copy.buffer, { metadata: { contentType } }),
        8000
      );
      return;
    } catch {
      // Fall through to tmp/local storage
    }
  }

  await ensureLocalDirs();
  await fs.writeFile(path.join(LOCAL_IMAGES_DIR, `${photoId}.bin`), buffer);
  await fs.writeFile(
    path.join(LOCAL_IMAGES_DIR, `${photoId}.meta.json`),
    JSON.stringify({ contentType }),
    'utf-8'
  );
}

export async function getPhotoBinary(
  photoId: string
): Promise<{ data: ArrayBuffer; contentType: string } | null> {
  const blobKey = `photo-bin-${photoId}`;
  const store = getNetlifyStoreOrNull();
  if (store) {
    try {
      const entry = await withTimeout(
        store.getWithMetadata(blobKey, { type: 'arrayBuffer' }),
        5000
      );
      if (entry && entry.data) {
        const meta = entry.metadata as { contentType?: string } | null;
        return {
          data: entry.data,
          contentType: meta?.contentType || 'image/jpeg',
        };
      }
    } catch {
      // Fall through to tmp/local storage
    }
  }

  try {
    const binPath = path.join(LOCAL_IMAGES_DIR, `${photoId}.bin`);
    const metaPath = path.join(LOCAL_IMAGES_DIR, `${photoId}.meta.json`);
    const buf = await fs.readFile(binPath);
    let contentType = 'image/jpeg';
    try {
      const metaRaw = await fs.readFile(metaPath, 'utf-8');
      const meta = JSON.parse(metaRaw) as { contentType?: string };
      if (meta.contentType) contentType = meta.contentType;
    } catch {
      // default contentType
    }
    const arrayBuffer = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    return { data: arrayBuffer, contentType };
  } catch {
    return null;
  }
}

export async function deletePhotoBinary(photoId: string): Promise<void> {
  const blobKey = `photo-bin-${photoId}`;
  const store = getNetlifyStoreOrNull();
  if (store) {
    try {
      await withTimeout(store.delete(blobKey), 4000);
      return;
    } catch {
      // ignore
    }
  }

  try {
    await fs.unlink(path.join(LOCAL_IMAGES_DIR, `${photoId}.bin`));
    await fs.unlink(path.join(LOCAL_IMAGES_DIR, `${photoId}.meta.json`));
  } catch {
    // ignore
  }
}

export async function getBoardPosts(): Promise<TeamBoardPost[]> {
  return readJsonKey<TeamBoardPost[]>('team-board-posts', INITIAL_BOARD_POSTS);
}

export async function saveBoardPosts(posts: TeamBoardPost[]): Promise<void> {
  await writeJsonKey('team-board-posts', posts);
}

export async function getInquiries(): Promise<InquiryPost[]> {
  return readJsonKey<InquiryPost[]>('inquiries', INITIAL_INQUIRIES);
}

export async function saveInquiries(items: InquiryPost[]): Promise<void> {
  await writeJsonKey('inquiries', items);
}

export async function getDevRequests(): Promise<DevRequestItem[]> {
  return readJsonKey<DevRequestItem[]>('dev-requests', INITIAL_DEV_REQUESTS);
}

export async function saveDevRequests(items: DevRequestItem[]): Promise<void> {
  await writeJsonKey('dev-requests', items);
}

export async function getOnlinePresence(): Promise<OnlineUserPresence[]> {
  return readJsonKey<OnlineUserPresence[]>('online-presence', []);
}

export async function saveOnlinePresence(users: OnlineUserPresence[]): Promise<void> {
  await writeJsonKey('online-presence', users);
}

export async function getDigitalBoardNotes(): Promise<DigitalBoardNote[]> {
  return readJsonKey<DigitalBoardNote[]>('digital-board-notes', INITIAL_DIGITAL_BOARD_NOTES);
}

export async function saveDigitalBoardNotes(notes: DigitalBoardNote[]): Promise<void> {
  await writeJsonKey('digital-board-notes', notes);
}

export interface WhiteboardSketchEntry {
  dataUrl: string;
  updatedBy: string;
  updatedAt: string;
}

export async function getWhiteboardSketches(): Promise<Record<string, WhiteboardSketchEntry>> {
  return readJsonKey<Record<string, WhiteboardSketchEntry>>('whiteboard-sketches', {});
}

export async function saveWhiteboardSketches(
  sketches: Record<string, WhiteboardSketchEntry>
): Promise<void> {
  await writeJsonKey('whiteboard-sketches', sketches);
}

export async function getCalendarEvents(): Promise<CalendarEvent[]> {
  return readJsonKey<CalendarEvent[]>('calendar-events', INITIAL_CALENDAR_EVENTS);
}

export async function saveCalendarEvents(events: CalendarEvent[]): Promise<void> {
  await writeJsonKey('calendar-events', events);
}

export async function getTaskReports(): Promise<TaskReportItem[]> {
  return readJsonKey<TaskReportItem[]>('task-reports', []);
}

export async function saveTaskReports(reports: TaskReportItem[]): Promise<void> {
  await writeJsonKey('task-reports', reports);
}

export async function getExpenseApprovals(): Promise<ExpenseApprovalItem[]> {
  return readJsonKey<ExpenseApprovalItem[]>('expense-approvals', []);
}

export async function saveExpenseApprovals(items: ExpenseApprovalItem[]): Promise<void> {
  await writeJsonKey('expense-approvals', items);
}

export async function getCustomAgentSpecs(): Promise<Record<string, string>> {
  return readJsonKey<Record<string, string>>('custom-agent-md', {});
}

export async function saveCustomAgentSpecs(specs: Record<string, string>): Promise<void> {
  await writeJsonKey('custom-agent-md', specs);
}

export interface BishopLockRecord {
  claimed: boolean;
  name: string;
  baptismalName: string;
  claimedBySessionId?: string;
  claimedAt?: string;
}

export async function getBishopLock(): Promise<BishopLockRecord> {
  return readJsonKey<BishopLockRecord>('bishop-character-lock', {
    claimed: false,
    name: '손희송',
    baptismalName: '베네딕토',
  });
}

export async function saveBishopLock(lock: BishopLockRecord): Promise<void> {
  await writeJsonKey('bishop-character-lock', lock);
}

export interface FatherApprovalAuthRecord {
  passwordHash: string;
  salt: string;
  hint: string;
  isCustomSet: boolean;
  updatedAt?: string;
}

export async function getFatherApprovalAuth(): Promise<FatherApprovalAuthRecord | null> {
  return readJsonKey<FatherApprovalAuthRecord | null>('father-approval-auth', null);
}

export async function saveFatherApprovalAuth(record: FatherApprovalAuthRecord): Promise<void> {
  await writeJsonKey('father-approval-auth', record);
}
