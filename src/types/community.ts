import type { TeamGroupId } from './basecamp';

export type BoardScopeId = 'all' | TeamGroupId;

export type BoardCategory = 'notice' | 'minutes' | 'board';

export interface PhotoFolder {
  id: string;
  name: string;
  eventDate: string;
  description: string;
  teamId: BoardScopeId;
  createdBy: string;
  createdAt: string;
}

export interface AlbumPhoto {
  id: string;
  folderId: string;
  title: string;
  caption: string;
  uploader: string;
  uploaderParish: string;
  imageUrl: string;
  createdAt: string;
}

export interface BoardComment {
  id: string;
  author: string;
  parish: string;
  content: string;
  createdAt: string;
}

export interface TeamBoardPost {
  id: string;
  teamId: BoardScopeId;
  category: BoardCategory;
  title: string;
  content: string;
  author: string;
  authorParish: string;
  authorRole: string;
  pinned?: boolean;
  createdAt: string;
  // 회의록(minutes) 전용 구조화 필드
  meetingDate?: string;
  meetingPlace?: string;
  attendees?: string;
  decisions?: string;
  actionItems?: string;
  comments: BoardComment[];
}

export type InquiryCategory = '문의' | '건의' | '칭찬·응원' | '기타';

export interface InquiryReply {
  id: string;
  author: string;
  authorRole: string;
  content: string;
  createdAt: string;
}

export interface InquiryPost {
  id: string;
  category: InquiryCategory;
  title: string;
  content: string;
  isPrivate: boolean;
  passcode?: string;
  author: string;
  authorParish: string;
  authorRole: string;
  createdAt: string;
  replies: InquiryReply[];
}

export type DevRequestStatus = '접수됨' | '개발 중' | '완료됨';

export type DevRequestCategory = '기능 추가' | '디자인 개선' | '버그 수정' | '아이디어';

export interface DevRequestItem {
  id: string;
  category: DevRequestCategory;
  title: string;
  description: string;
  status: DevRequestStatus;
  author: string;
  authorRole: string;
  votes: number;
  createdAt: string;
}

export interface OnlineUserPresence {
  sessionId: string;
  name: string;
  role: string;
  parish: string;
  zoneName: string;
  lastSeen: number;
}

export type DigitalBoardCategory = '공지' | '메모' | '공유';
export type DigitalBoardColor = 'amber' | 'sky' | 'rose' | 'emerald' | 'violet' | 'stone';

export interface DigitalBoardNote {
  id: string;
  teamId: TeamGroupId;
  category: DigitalBoardCategory;
  title: string;
  content: string;
  linkUrl?: string;
  color: DigitalBoardColor;
  pinned?: boolean;
  author: string;
  authorRole: string;
  createdAt: string;
}

export type CalendarEventCategory = '청년미사' | 'WYD·행사' | '팀 회의' | '기타';

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string; // e.g. 19:30
  category: CalendarEventCategory;
  parish?: string; // 본당명 (1지구/2지구)
  district?: '1지구' | '2지구' | '동부전체';
  location?: string;
  description?: string;
  author: string;
  createdAt: string;
}

export type TaskOrderType =
  | 'planning-research'
  | 'planning-events'
  | 'pr-copy'
  | 'pr-instagram'
  | 'pr-reels'
  | 'leaders-cs'
  | 'leaders-accounting'
  | 'liturgy-guide';

export interface TaskReportItem {
  id: string;
  taskType: TaskOrderType;
  teamId: TeamGroupId;
  teamLabel: string;
  staffRole: string;
  staffName: string;
  title: string;
  promptInput?: string;
  content: string;
  instagramUrl?: string;
  photoUrl?: string;
  csvContent?: string;
  reviewStatus?: 'pending-review' | 'approved';
  reviewedBy?: string;
  reviewedAt?: string;
  mode: 'live' | 'demo';
  createdBy: string;
  createdAt: string;
}

export interface ApprovalSignSlot {
  signed: boolean;
  signerName?: string;
  signedAt?: string;
}

export interface ExpenseApprovalItem {
  id: string;
  kind: '지출' | '수입';
  title: string;
  amount: number;
  teamLabel: string;
  date: string;
  note?: string;
  receiptImageUrl?: string;
  requester: string;
  requesterSessionId?: string;
  bankName?: string;
  accountNumber?: string;
  accountHolder?: string;
  accountMasked?: string;
  hasBankAccount?: boolean;
  createdAt: string;
  approvals: {
    rep: ApprovalSignSlot;
    accounting: ApprovalSignSlot;
    priest: ApprovalSignSlot;
  };
}
