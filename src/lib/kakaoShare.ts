'use client';

import type { CalendarEvent, DigitalBoardNote, TeamBoardPost } from '@/types/community';

const BASECAMP_URL = 'https://wyd2027-east-basecamp.netlify.app';

function cleanBullets(raw?: string): string[] {
  if (!raw) return [];
  return raw
    .split(/\n+/)
    .map((line) => line.replace(/^[\s•\-\d.)]+/, '').trim())
    .filter(Boolean);
}

/**
 * 회의에 참석하지 못한 팀원도 30초 만에 핵심을 파악할 수 있도록
 * 회의록을 간결하고 논리정연한 카카오톡 공유용 포맷으로 정리합니다.
 */
export function formatMinutesForKakao(post: TeamBoardPost, teamLabel: string): string {
  const summaryPoints = cleanBullets(post.content).slice(0, 4);
  const decisionPoints = cleanBullets(post.decisions);
  const actionPoints = cleanBullets(post.actionItems);

  const lines: string[] = [
    `📌 [WYD 2027 동부지역 · ${teamLabel} 회의 요약]`,
    `제목: ${post.title}`,
    '',
  ];

  if (post.meetingDate || post.meetingPlace || post.attendees) {
    if (post.meetingDate) lines.push(`📅 일시: ${post.meetingDate}`);
    if (post.meetingPlace) lines.push(`📍 장소: ${post.meetingPlace}`);
    if (post.attendees) lines.push(`👥 참석: ${post.attendees}`);
    lines.push('');
  }

  lines.push('1️⃣ 핵심 논의 요약');
  if (summaryPoints.length > 0) {
    summaryPoints.forEach((p) => lines.push(` • ${p}`));
  } else {
    lines.push(` • ${post.content.trim()}`);
  }

  if (decisionPoints.length > 0) {
    lines.push('');
    lines.push('2️⃣ 확정 결정 사항');
    decisionPoints.forEach((d, idx) => lines.push(` ${idx + 1}) ${d}`));
  }

  if (actionPoints.length > 0) {
    lines.push('');
    lines.push('3️⃣ 다음 할 일 (Action Items)');
    actionPoints.forEach((a) => lines.push(` ▸ ${a}`));
  }

  lines.push('');
  lines.push(`✍️ 정리: ${post.author} (${post.createdAt})`);
  lines.push(`🔗 베이스캠프에서 전체 보기: ${BASECAMP_URL}`);

  return lines.join('\n');
}

/**
 * Fr. 차풍 요한드라살 전용 공지를 카카오톡 단톡방 발송 포맷으로 정리합니다.
 */
export function formatFatherNoticeForKakao(params: {
  title: string;
  targetLabel: string;
  content: string;
  blessing?: string;
}): string {
  const lines = [
    `✝️ [WYD 2027 동부지역 · Fr. 차풍 요한드라살 공지]`,
    `대상: ${params.targetLabel}`,
    `제목: ${params.title}`,
    '──────────────────',
    params.content.trim(),
    '──────────────────',
    params.blessing?.trim() || '“용기를 내어라. 내가 세상을 이겼다.” (요한 16,33)',
    `— Fr. 차풍 요한드라살`,
    '',
    `🔗 동부지역 베이스캠프: ${BASECAMP_URL}`,
  ];
  return lines.join('\n');
}

/**
 * 달력 일정 / 본당 청년미사 이벤트를 카카오톡 공유 포맷으로 정리합니다.
 */
export function formatCalendarEventForKakao(ev: CalendarEvent): string {
  const icon =
    ev.category === '청년미사'
      ? '⛪'
      : ev.category === 'WYD·행사'
      ? '🎉'
      : ev.category === '팀 회의'
      ? '🤝'
      : '📅';

  const lines: string[] = [
    `${icon} [WYD 2027 동부지역 · ${ev.category} 안내]`,
    `제목: ${ev.title}`,
    '──────────────────',
    `📅 날짜: ${ev.date}${ev.time ? ` (${ev.time})` : ''}`,
  ];
  if (ev.parish) {
    lines.push(`⛪ 본당: ${ev.district ? `[${ev.district}] ` : ''}${ev.parish}`);
  }
  if (ev.location) {
    lines.push(`📍 장소: ${ev.location}`);
  }
  if (ev.description?.trim()) {
    lines.push('');
    lines.push(`📝 안내 내용\n${ev.description.trim()}`);
  }
  lines.push('──────────────────');
  lines.push(`✍️ 등록: ${ev.author}`);
  lines.push(`🔗 동부지역 베이스캠프 달력 보기: ${BASECAMP_URL}`);
  return lines.join('\n');
}

/**
 * 팀 디지털 보드 카드(공지/메모/공유)를 카카오톡 공유 문구로 정리합니다.
 */
export function formatDigitalNoteForKakao(note: DigitalBoardNote, teamLabel: string): string {
  const lines = [
    `📌 [WYD 2027 ${teamLabel} 디지털 화이트보드 · ${note.category}]`,
    `제목: ${note.title}`,
    '──────────────────',
    note.content.trim(),
  ];
  if (note.linkUrl?.trim()) {
    lines.push(`🔗 참고 링크: ${note.linkUrl.trim()}`);
  }
  lines.push('──────────────────');
  lines.push(`✍️ 작성: ${note.author} (${note.createdAt})`);
  lines.push(`🔗 베이스캠프 바로가기: ${BASECAMP_URL}`);
  return lines.join('\n');
}

/**
 * 모바일(iOS/Android)에서는 OS 공유 시트(카카오톡 선택 가능)를 열고,
 * PC에서는 클립보드에 깔끔히 복사해 카카오톡 채팅방에 바로 붙여넣을 수 있게 합니다.
 */
export async function shareOrCopyForKakao(
  title: string,
  text: string
): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch {
      // 사용자가 공유 시트를 닫았거나 미지원 시 클립보드 복사로 폴백
    }
  }

  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    try {
      await navigator.clipboard.writeText(text);
      return 'copied';
    } catch {
      // fallback textarea copy
    }
  }

  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
    return 'copied';
  } catch {
    return 'failed';
  }
}
