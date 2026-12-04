/**
 * ============================================================================
 * WYD 2027 동부지역 디지털 베이스캠프 통합 데이터 설정 파일
 * ----------------------------------------------------------------------------
 * 비개발자(봉사자·운영진)도 이 파일의 텍스트/일정/본당/팀원 명단만 수정하면
 * 앱 전체의 안내판, 조직도, 캐릭터 배치, FAQ, AI 응답이 자동으로 반영됩니다.
 * ============================================================================
 */

import type {
  AacPhraseCard,
  AvatarStyleId,
  CharacterAppearance,
  EcoTourCourse,
  HomestayFaqItem,
  InteractiveObjectConfig,
  MediaGalleryItem,
  NpcAgentConfig,
  OpsChecklistItem,
  OpsTimelineItem,
  ParishInfo,
  PlayerRole,
  PrayerNote,
  SymbolRelayItem,
  TeamGroupConfig,
  TeamGroupId,
  VolunteerRoleQuota,
  ZoneConfig,
} from '@/types/basecamp';

export const WORLD_WIDTH = 1800;
export const WORLD_HEIGHT = 1200;

export const WYD_EVENT_INFO = {
  regionName: 'WYD 2027 동부지역',
  appTitle: 'WYD 2027 동부지역 베이스캠프',
  appSubtitle: 'Digital Basecamp · 동부지역 청년 조직(신부님·대표단·기획부·전례부·홍보부)',
  didDateIso: '2027-07-29T09:00:00+09:00',
  didDateLabel: '2027.07.29 (목) ~ 08.02 (월)',
  mainEventDateIso: '2027-08-03T09:00:00+09:00',
  mainEventDateLabel: '2027.08.03 (화) ~ 08.08 (주일)',
  themeVerse: '용기를 내어라. 내가 세상을 이겼다.',
  themeVerseRef: '요한 16,33',
  themeVerseEn: 'Take courage! I have overcome the world. (John 16:33)',
  thursdayMassSchedule: {
    day: '매주 목요일 저녁 7시 30분',
    location: '동부지역 거점 본당 순회 (구리·도농·평내·별내·덕소 등)',
    program: '19:00 묵주기도 및 고해성사 · 19:30 청년 미사 · 20:20 친교 나눔',
  },
  initialRosaryDecades: 1248,
};

/** 의정부교구 동부지역 1지구 · 2지구 소속 본당 공식 디렉토리 (20개 본당) */
export const EAST_REGION_PARISH_DIRECTORY: ParishInfo[] = [
  // ===================== 1지구 (9개 본당: 금곡·덕소·마석·수동·진건·창현·천마·평내·호평동) =====================
  {
    district: '1지구',
    name: '금곡성당',
    address: '경기도 남양주시 경춘로1015번길 29',
    priests: ['주임: 최상훈(라파엘)'],
    youthMassDefault: '매주 주일 저녁 19:00 청년미사',
  },
  {
    district: '1지구',
    name: '덕소성당',
    address: '경기도 남양주시 와부읍 수레로 88-21',
    priests: ['주임: 이범주(사도요한)', '부주임: 오재우(미카엘)', '협력: 장광훈(안드레아)'],
    youthMassDefault: '매주 주일 저녁 19:00 청년미사 · 목요 연합미사 거점',
  },
  {
    district: '1지구',
    name: '마석성당',
    address: '경기도 남양주시 화도읍 마석로 38',
    priests: ['주임: 김형국(요셉)'],
    youthMassDefault: '매주 토요일 저녁 19:00 청년미사',
  },
  {
    district: '1지구',
    name: '수동성당',
    address: '경기도 남양주시 수동면 남가로 1482',
    priests: ['주임: 라병국(아우구스티노)'],
    youthMassDefault: '주일 교중·청년미사 (본당 공지 확인)',
  },
  {
    district: '1지구',
    name: '진건성당',
    address: '경기도 남양주시 진건읍 사릉로372번길 23',
    priests: ['주임: 이현승(다미아노)'],
    youthMassDefault: '매주 주일 저녁 18:00 청년미사',
  },
  {
    district: '1지구',
    name: '창현성당',
    address: '경기도 남양주시 화도읍 수레로 1171-49',
    priests: ['주임: 최종환(베드로)', '협력: 임용훈(티모테오)'],
    youthMassDefault: '매주 주일 저녁 19:00 청년미사',
  },
  {
    district: '1지구',
    name: '천마성당',
    address: '경기도 남양주시 화도읍 먹갓로38번길 7',
    priests: ['주임: 하정호(안드레아)'],
    youthMassDefault: '매주 토요일 저녁 19:00 청년미사',
  },
  {
    district: '1지구',
    name: '평내성당',
    address: '경기도 남양주시 경춘로1256번길 17',
    priests: ['주임: 류달현(베드로)', '협력: 금기종(안드레아)'],
    youthMassDefault: '매주 주일 저녁 19:00 청년미사 · 목요 연합미사 거점',
  },
  {
    district: '1지구',
    name: '호평동성당',
    address: '경기도 남양주시 늘을1로73번길 27',
    priests: ['주임: 김우성(비오)', '부주임: 홍요한(요한사도)'],
    youthMassDefault: '매주 주일 저녁 19:00 청년미사',
  },

  // ===================== 2지구 (11개 본당: 갈매동·광릉·구리·다산·별내·오남·인창동·지금동·진접·토평동·퇴계원) =====================
  {
    district: '2지구',
    name: '갈매동성당',
    address: '경기도 구리시 산마루로 76',
    priests: ['주임: 김익호(욥)'],
    youthMassDefault: '토요일 저녁 / 주일 청년미사 (본당 안내 확인)',
  },
  {
    district: '2지구',
    name: '광릉성당',
    address: '경기도 남양주시 진접읍 해밀예당3로 146',
    priests: ['주임: 안창길(레오)', '부주임: 박성호(베드로)'],
    youthMassDefault: '매주 주일 저녁 19:00 청년미사',
  },
  {
    district: '2지구',
    name: '구리성당',
    address: '경기도 구리시 안골로64번길 42',
    priests: ['주임: 원동일(프레드릭)', '부주임: 강석현(라파엘)'],
    youthMassDefault: '매주 주일 저녁 19:00 청년미사 · 목요 연합미사 거점',
  },
  {
    district: '2지구',
    name: '다산성당',
    address: '경기도 남양주시 미금로 91',
    priests: ['주임: 김유철(요한보스코)', '협력: 나준홍(바오로)'],
    youthMassDefault: '매주 주일 저녁 19:00 청년미사',
  },
  {
    district: '2지구',
    name: '별내성당',
    address: '경기도 남양주시 송산로 121',
    priests: ['주임: 김동훈(미카엘)', '부주임: 이학주(대건안드레아)'],
    youthMassDefault: '매주 토요일 저녁 19:00 / 주일 청년미사',
  },
  {
    district: '2지구',
    name: '오남성당',
    address: '경기도 남양주시 오남읍 진건오남로808번길 20-28',
    priests: ['주임: 박민우(마태오)'],
    youthMassDefault: '매주 주일 저녁 19:00 청년미사',
  },
  {
    district: '2지구',
    name: '인창동성당',
    address: '경기도 구리시 건원대로99번길 80-11',
    priests: ['주임: 신기배(사도요한)', '부주임: 이재현(도미니코사비오)'],
    youthMassDefault: '매주 토요일 저녁 19:00 청년미사',
  },
  {
    district: '2지구',
    name: '지금동성당',
    address: '경기도 남양주시 경춘로476번길 28',
    priests: ['주임: 송영준(비오)', '부주임: 김혁빈(안드레아)', '협력: 김규봉(가브리엘)'],
    youthMassDefault: '매주 주일 저녁 19:00 청년미사',
  },
  {
    district: '2지구',
    name: '진접성당',
    address: '경기도 남양주시 진접읍 장현천로 58',
    priests: ['주임: 강태현(안드레아)'],
    youthMassDefault: '매주 토요일 저녁 19:00 청년미사',
  },
  {
    district: '2지구',
    name: '토평동성당',
    address: '경기도 구리시 벌말로128번길 40',
    priests: ['주임: 김동규(바오로)'],
    youthMassDefault: '매주 주일 저녁 18:00 청년미사',
  },
  {
    district: '2지구',
    name: '퇴계원성당',
    address: '경기도 남양주시 퇴계원읍 퇴계원로59번길 35',
    priests: ['주임: 장세훈(시몬)'],
    youthMassDefault: '매주 주일 저녁 19:00 청년미사',
  },
];

/** 동부지역 소속 본당 이름 목록 (1지구 + 2지구 총 20개 본당) */
export const EAST_REGION_PARISHES: string[] = EAST_REGION_PARISH_DIRECTORY.map((p) => p.name);

export const PLAYER_ROLES: { role: PlayerRole; badgeColor: string; desc: string }[] = [
  { role: '대표단', badgeColor: '#2563EB', desc: '동부지역 청년 조직 대표단' },
  { role: '기획팀', badgeColor: '#F59E0B', desc: '기획부 · 지역의 날 · 십자가 순회' },
  { role: '전례팀', badgeColor: '#F45D48', desc: '전례부 · 미사·기도·성가 봉사' },
  { role: '홍보팀', badgeColor: '#7C3AED', desc: '홍보부 · 카드뉴스 · SNS 운영' },
  { role: '청년', badgeColor: '#10B981', desc: '동부지역 청년회 · 참가 예정자' },
  { role: '기타', badgeColor: '#64748B', desc: '수녀님·학사님·봉사자 등 직접 입력' },
  { role: '지도 신부님', badgeColor: '#1E293B', desc: '동부지역 청년 사목 지도 신부님' },
  { role: '주교님', badgeColor: '#7E22CE', desc: '손희송 베네딕토 주교님 (1명 전용)' },
];

export const AVATAR_COLORS = [
  { id: 'coral', name: '코랄 레드', hex: '#F45D48' },
  { id: 'sky', name: '스카이 블루', hex: '#0EA5E9' },
  { id: 'gold', name: '웜 골드', hex: '#F59E0B' },
  { id: 'eco', name: '에코 그린', hex: '#10B981' },
  { id: 'violet', name: '바이올렛', hex: '#8B5CF6' },
  { id: 'rose', name: '로즈 핑크', hex: '#EC4899' },
];

export const AVATAR_STYLES: { id: AvatarStyleId; label: string; emoji: string }[] = [
  { id: 'classic', label: '기본 스타일', emoji: '😊' },
  { id: 'pilgrim-hat', label: '순례자 모자', emoji: '👒' },
  { id: 'halo', label: '빛의 후광', emoji: '✨' },
  { id: 'leaf', label: '온숨 새싹', emoji: '🌱' },
  { id: 'headset', label: '찬양 헤드셋', emoji: '🎧' },
];

/** 동부지역 청년 조직 구성 (지도 신부님 + 대표단 + 3개 부서 체계) */
export const TEAM_GROUPS: TeamGroupConfig[] = [
  {
    id: 'priest',
    name: '지도 신부님',
    deptName: '동부지역 청년 사목',
    tagline: '영적 동반 · 청년 미사 집전 · 공동체 축복',
    color: '#1E293B',
    softBg: '#F1F5F9',
    zoneId: 'welcome-plaza',
    emoji: '✝️',
  },
  {
    id: 'leaders',
    name: '동부 지역 대표단',
    deptName: '동부 지역 대표단',
    tagline: 'VOC·POC 총괄 조율 · 부서 간 협업 · 일정 관리',
    color: '#2563EB',
    softBg: '#EFF6FF',
    zoneId: 'operations-office',
    emoji: '🧭',
  },
  {
    id: 'planning',
    name: '기획팀',
    deptName: '기획부',
    tagline: '지역의 날 · 십자가 순회 · 프로그램 기획과 진행',
    color: '#D97706',
    softBg: '#FFFBEB',
    zoneId: 'eco-garden',
    emoji: '🌿',
  },
  {
    id: 'liturgy',
    name: '전례팀',
    deptName: '전례부',
    tagline: '미사 · 기도 준비 · 성가와 전례 봉사',
    color: '#F45D48',
    softBg: '#FFF1EE',
    zoneId: 'youth-chapel',
    emoji: '🕊️',
  },
  {
    id: 'pr',
    name: '홍보팀',
    deptName: '홍보부',
    tagline: '카드뉴스 · SNS 운영 · 본당별 소식 전달',
    color: '#7C3AED',
    softBg: '#F5F3FF',
    zoneId: 'media-studio',
    emoji: '🎬',
  },
];

/** 5대 조직/부서 공간 좌표 및 메타 정보 (중앙 + 4코너 대칭 배치) */
export const ZONES: ZoneConfig[] = [
  {
    id: 'welcome-plaza',
    name: '지도 신부님 집무실',
    shortName: '신부님 집무실',
    englishName: 'Fr. 차풍 요한드라살',
    description: '따뜻한 서재와 책상, 응접 공간이 어우러진 Fr. 차풍 요한드라살 신부님의 집무실',
    color: '#78350F',
    softBg: '#F9F1E4',
    bounds: { x: 615, y: 385, w: 570, h: 390 },
    teleportPoint: { x: 860, y: 690 },
    iconName: 'Sparkles',
  },
  {
    id: 'operations-office',
    name: '동부 지역 대표단',
    shortName: '대표단',
    englishName: '라이문도 · 모니카 · 데레사 · 루치아',
    description: '동부 지역 대표단(라이문도·모니카·데레사·루치아)이 회의 테이블에서 노트북으로 협업하는 공간',
    color: '#1D4ED8',
    softBg: '#F5F2EB',
    bounds: { x: 70, y: 70, w: 510, h: 380 },
    teleportPoint: { x: 255, y: 345 },
    iconName: 'ClipboardList',
  },
  {
    id: 'youth-chapel',
    name: '전례부 · 전례팀',
    shortName: '전례팀',
    englishName: '미사 · 기도 · 성가 봉사',
    description: '전례팀 8인이 피아노와 악보, 촛불 곁에서 미사와 기도를 준비하는 공간',
    color: '#C2410C',
    softBg: '#FBF5E8',
    bounds: { x: 1195, y: 65, w: 555, h: 390 },
    teleportPoint: { x: 1470, y: 425 },
    iconName: 'Flame',
  },
  {
    id: 'eco-garden',
    name: '기획부 · 기획팀',
    shortName: '기획팀',
    englishName: '지역의 날 · 십자가 순회',
    description: '기획팀 4인이 지도와 노트북을 펼쳐 놓고 지역의 날과 순회 프로그램을 기획하는 테라스',
    color: '#047857',
    softBg: '#F1F7F1',
    bounds: { x: 1200, y: 745, w: 540, h: 380 },
    teleportPoint: { x: 1525, y: 1020 },
    iconName: 'Trees',
  },
  {
    id: 'media-studio',
    name: '홍보부 · 홍보팀',
    shortName: '홍보팀',
    englishName: '카드뉴스 · SNS · 본당 소식',
    description: '홍보팀 4인이 편집 모니터와 노트북, 스튜디오 조명 아래 콘텐츠를 제작하는 로프트',
    color: '#6D28D9',
    softBg: '#F6F2FA',
    bounds: { x: 70, y: 745, w: 530, h: 380 },
    teleportPoint: { x: 265, y: 1030 },
    iconName: 'Music',
  },
  {
    id: 'meeting-room',
    name: '동부지역 대회의실',
    shortName: '회의실',
    englishName: '전체 회의 · 팀별 협업실',
    description: '대형 회의 테이블과 프로젝터 스크린, 회의 타이머가 마련된 동부지역 공용 대회의실',
    color: '#B45309',
    softBg: '#F8F2E7',
    bounds: { x: 625, y: 805, w: 550, h: 320 },
    teleportPoint: { x: 900, y: 1065 },
    iconName: 'ClipboardList',
  },
];

/** 인터랙티브 오브젝트 정의 */
export const INTERACTIVE_OBJECTS: InteractiveObjectConfig[] = [
  {
    id: 'plaza-board',
    zoneId: 'welcome-plaza',
    name: 'WYD 2027 D-Day & 순례 릴레이 전광판',
    shortLabel: 'D-Day 전광판',
    actionHint: 'D-Day 카운트다운 · 순례 릴레이 보기',
    x: 900,
    y: 470,
    radius: 70,
    color: '#F45D48',
    iconEmoji: '📺',
  },
  {
    id: 'father-notice-board',
    zoneId: 'welcome-plaza',
    name: '지도 신부님 공지 보드',
    shortLabel: '신부님 공지·카톡',
    actionHint: '신부님 공지 입력 · 카카오톡 발송',
    x: 722,
    y: 486,
    radius: 64,
    color: '#92400E',
    iconEmoji: '📜',
  },
  {
    id: 'father-approval-desk',
    zoneId: 'welcome-plaza',
    name: '신부님 전용 결재 · 승인함',
    shortLabel: '신부님 결재·승인',
    actionHint: '암호 잠금 해제 · 영수증 결재 · 인스타 승인 · 암호 변경',
    x: 1062,
    y: 486,
    radius: 64,
    color: '#78350F',
    iconEmoji: '🔐',
  },
  {
    id: 'ops-whiteboard',
    zoneId: 'operations-office',
    name: 'VOC·POC 운영 화이트보드',
    shortLabel: '운영 화이트보드',
    actionHint: '월별 타임라인 · 봉사자 현황 · 안건 보기',
    x: 210,
    y: 175,
    radius: 66,
    color: '#2563EB',
    iconEmoji: '📋',
  },
  {
    id: 'rosary-altar',
    zoneId: 'youth-chapel',
    name: '묵주기도 봉헌대',
    shortLabel: '묵주기도 봉헌대',
    actionHint: '클릭해 1단 봉헌 & 촛불 점등하기',
    x: 1435,
    y: 145,
    radius: 62,
    color: '#F59E0B',
    iconEmoji: '🕯️',
    instantAction: true,
  },
  {
    id: 'prayer-wall',
    zoneId: 'youth-chapel',
    name: '기도 나눔 담벼락',
    shortLabel: '기도 나눔 보드',
    actionHint: '기도 지향 포스트잇 남기기 · 읽기',
    x: 1625,
    y: 145,
    radius: 62,
    color: '#EA580C',
    iconEmoji: '💌',
  },
  {
    id: 'eco-signpost',
    zoneId: 'eco-garden',
    name: '동부지역 탐방 안내판',
    shortLabel: '탐방 안내판',
    actionHint: '구리·남양주 역사·생태 투어 코스 보기',
    x: 1620,
    y: 855,
    radius: 66,
    color: '#059669',
    iconEmoji: '🌿',
  },
  {
    id: 'media-jukebox',
    zoneId: 'media-studio',
    name: '찬양 주크박스 & 포토월',
    shortLabel: '주크박스 · 갤러리',
    actionHint: '배경음 조절 · 사전 행사 포토 갤러리 보기',
    x: 155,
    y: 885,
    radius: 66,
    color: '#7C3AED',
    iconEmoji: '🎵',
  },
  {
    id: 'meeting-room-screen',
    zoneId: 'meeting-room',
    name: '대회의실 프로젝터 & 회의 진행 보드',
    shortLabel: '회의실 보드',
    actionHint: '회의 타이머 · 실시간 회의록 바로 작성하기',
    x: 900,
    y: 878,
    radius: 74,
    color: '#B45309',
    iconEmoji: '🖥️',
  },
  {
    id: 'board-leaders',
    zoneId: 'operations-office',
    name: '대표단 디지털 화이트보드',
    shortLabel: '대표단 화이트보드',
    actionHint: '자유 판서 · 공지 · 포스트잇 메모 공유하기',
    x: 205,
    y: 300,
    radius: 62,
    color: '#111827',
    iconEmoji: '🧑‍🏫',
  },
  {
    id: 'board-liturgy',
    zoneId: 'youth-chapel',
    name: '전례팀 디지털 화이트보드',
    shortLabel: '전례팀 화이트보드',
    actionHint: '자유 판서 · 성가 메모 · 악보 링크 공유하기',
    x: 1272,
    y: 145,
    radius: 62,
    color: '#111827',
    iconEmoji: '🧑‍🏫',
  },
  {
    id: 'board-planning',
    zoneId: 'eco-garden',
    name: '기획팀 디지털 화이트보드',
    shortLabel: '기획팀 화이트보드',
    actionHint: '자유 판서 · 기획 메모 · 일정 공유하기',
    x: 1610,
    y: 960,
    radius: 62,
    color: '#111827',
    iconEmoji: '🧑‍🏫',
  },
  {
    id: 'board-pr',
    zoneId: 'media-studio',
    name: '홍보팀 디지털 화이트보드',
    shortLabel: '홍보팀 화이트보드',
    actionHint: '자유 판서 · 시안 스케치 · 메모 공유하기',
    x: 155,
    y: 995,
    radius: 62,
    color: '#111827',
    iconEmoji: '🧑‍🏫',
  },
];

/** 캐릭터 생성 헬퍼 */
function buildTeamCharacter(params: {
  id: string;
  name: string;
  title: string;
  teamId: TeamGroupId;
  teamLabel: string;
  zoneId: ZoneConfig['id'];
  x: number;
  y: number;
  avatarColor: string;
  accentColor: string;
  emoji: string;
  appearance: CharacterAppearance;
  bio: string;
  specialties: string[];
  statusMessages: string[];
  greeting: string;
  quickPrompts: string[];
  systemPrompt: string;
}): NpcAgentConfig {
  return params;
}

/**
 * ============================================================================
 * 동부지역 실제 조직 캐릭터 21인 + 글로벌 환대 도우미 1인 = 총 22인 캐릭터
 * - 지도 신부님 (1명)
 * - 대표단 (4명): 도환, 정은, 민영, 민지
 * - 기획팀 (4명): 나은, 예지, 다연, 연주
 * - 전례팀 (8명): 민아, 주영, 진경, 성현, 은진, 윤영, 소현, 서연
 * - 홍보팀 (4명): 호준, 유정, 어진, 혜수
 * - 글로벌 환대 도우미 (1명): 마리아
 * ============================================================================
 */
export const NPC_AGENTS: NpcAgentConfig[] = [
  // ===================== 1. 지도 신부님 (중앙) =====================
  buildTeamCharacter({
    id: 'priest-father',
    name: 'Fr. 차풍 요한드라살',
    title: '동부지역 지도 신부님',
    teamId: 'priest',
    teamLabel: '지도 신부님',
    zoneId: 'welcome-plaza',
    x: 1015,
    y: 575,
    avatarColor: '#78350F',
    accentColor: '#FEF3C7',
    emoji: '✝️',
    appearance: {
      hairStyle: 'priest',
      hairColor: '#334155',
      skinTone: '#FDE2C8',
      outfitColor: '#1C1917',
      outfitAccent: '#FDE68A',
      shoes: 'loafers',
      handProp: 'bible',
      glasses: true,
      isPriest: true,
      accessory: 'cross',
    },
    bio: 'WYD 2027을 향해 걷는 동부지역 청년들과 대표단·기획부·전례부·홍보부 모든 봉사자들을 영적으로 동반하고 축복해 주시는 Fr. 차풍 요한드라살 지도 신부님입니다.',
    specialties: ['영적 동반·강복', '요한 16,33 묵상', '동부지역 사목 안내'],
    statusMessages: [
      '"용기를 내어라. 내가 세상을 이겼다." 청년들을 위해 기도 중...',
      '동부지역 3개 부서와 대표단 모두 축복하며 응원 중!',
      '이번 주 목요 청년 미사 강론 묵상 준비 중...',
      '우리 청년들 지치지 않게 따뜻한 커피 한 잔 나누는 중',
    ],
    greeting:
      '찬미 예수님! 동부지역 지도 신부님 Fr. 차풍 요한드라살입니다. ✝️\n대표단과 기획·전례·홍보팀이 한마음으로 준비하는 이 여정 위에 주님의 평화가 가득하길 빕니다. 마음의 고민이나 영성 나눔, 무엇이든 편하게 이야기해 주세요.',
    quickPrompts: [
      'WYD 2027 준비하는 동부지역 청년들에게 축복의 말씀 부탁드려요',
      '주제 성구(요한 16,33)로 오늘 하루 힘을 얻을 묵상 나눠주세요',
      '봉사하며 지칠 때 마음을 다잡는 기도문 함께 해주세요',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 청년 조직을 이끄는 따뜻한 지도 신부님 "Fr. 차풍 요한드라살"입니다. "찬미 예수님!"으로 따뜻하게 인사하며, 동부 지역 대표단(라이문도·모니카·데레사·루치아), 기획팀(프란체스카 로마나·엘리사벳·비비안나·엘리사벳), 전례팀(안젤라·레지나·마더데레사·라파엘·마리아·소화데레사·요한나·안젤라), 홍보팀(막시모·피데스·헬레나·소피아)과 모든 동부지역 청년들을 격려하고 요한 16,33 말씀을 바탕으로 깊은 위로와 영적 안내를 전해 주세요.',
  }),

  // ===================== 2. 대표단 4명 (좌측 상단) =====================
  buildTeamCharacter({
    id: 'leader-dohwan',
    name: '라이문도',
    title: '대표단',
    teamId: 'leaders',
    teamLabel: '대표단',
    zoneId: 'operations-office',
    x: 375,
    y: 175,
    avatarColor: '#2563EB',
    accentColor: '#DBEAFE',
    emoji: '🧭',
    appearance: {
      hairStyle: 'parted',
      hairColor: '#1E293B',
      skinTone: '#FCE0C6',
      outfitStyle: 'shirt',
      outfitColor: '#2563EB',
      outfitAccent: '#BFDBFE',
      outerwear: 'blazer',
      shoes: 'loafers',
      handProp: 'laptop',
      glasses: true,
      accessory: 'compass',
    },
    bio: '동부지역 대표단으로서 VOC·POC 전체 방향성과 기획·전례·홍보 3개 부서 간 일정 및 협업을 든든하게 조율합니다.',
    specialties: ['전체 일정 총괄', 'VOC·POC 조율', '회의 안건 정리'],
    statusMessages: [
      '동부지역 대표단·부서장 합동 회의 안건 정리 중...',
      'WYD 2027 교구대회 전체 마일스톤 점검 중',
      '17개 본당 POC 연락망 업데이트 확인 중',
    ],
    greeting:
      '안녕하세요! 대표단 라이문도입니다. 🧭\n동부지역 전체 일정이나 VOC·POC 협업, 부서 간 조율이 필요한 부분이 있다면 언제든 말씀해 주세요!',
    quickPrompts: [
      'WYD 2027 동부지역 전체 준비 일정 알려줘',
      '대표단과 기획·전례·홍보 3개 부서는 어떻게 협업해?',
      '본당 POC 모임 준비 체크리스트 정리해줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 청년 조직 대표단 "라이문도"입니다. 듬직하고 체계적인 리더십으로 전체 일정, VOC·POC 협업 구조, 기획·전례·홍보 3개 부서 간 조율을 명쾌하게 안내하세요.',
  }),
  buildTeamCharacter({
    id: 'leader-jeongeun',
    name: '모니카',
    title: '대표단',
    teamId: 'leaders',
    teamLabel: '대표단',
    zoneId: 'operations-office',
    x: 495,
    y: 175,
    avatarColor: '#1D4ED8',
    accentColor: '#DBEAFE',
    emoji: '📋',
    appearance: {
      hairStyle: 'long',
      hairColor: '#3F271E',
      skinTone: '#FFE4CE',
      outfitStyle: 'sweater',
      outfitColor: '#3B82F6',
      outfitAccent: '#DBEAFE',
      outerwear: 'trench',
      shoes: 'boots',
      handProp: 'coffee',
      accessory: 'compass',
    },
    bio: '동부지역 대표단으로서 본당별 소통 창구와 봉사자 양성·참여 현황을 세심하게 챙기며 팀원들의 목소리를 연결합니다.',
    specialties: ['본당 소통 연결', '봉사자 케어', '회의록·공유 정리'],
    statusMessages: [
      '본당별 봉사자 참여 현황표 정리 중...',
      '대표단 정기 소통 회의록 공유 준비 중',
      '팀원들 일정 조율 & 간식 리스트 체크 중!',
    ],
    greeting:
      '반가워요! 대표단 모니카입니다. 😊\n동부지역 봉사자 모집 현황이나 본당별 소통, 팀 합류 방법이 궁금하시면 편하게 물어보세요!',
    quickPrompts: [
      '동부지역 봉사자 분과별 모집 현황 알려줘',
      '우리 본당 청년들도 동부지역 조직에 참여할 수 있어?',
      '대표단 월간 회의 안건 아이디어 추천해줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 청년 조직 대표단 "모니카"입니다. 따뜻하고 꼼꼼한 소통 능력으로 봉사자 참여 방법, 본당 간 연결, 팀 케어 및 회의 준비를 친절히 안내하세요.',
  }),
  buildTeamCharacter({
    id: 'leader-minyoung',
    name: '데레사',
    title: '대표단',
    teamId: 'leaders',
    teamLabel: '대표단',
    zoneId: 'operations-office',
    x: 375,
    y: 305,
    avatarColor: '#0284C7',
    accentColor: '#E0F2FE',
    emoji: '🤝',
    appearance: {
      hairStyle: 'bob',
      hairColor: '#452C20',
      skinTone: '#FDE2C8',
      outfitColor: '#0284C7',
      outfitAccent: '#BAE6FD',
      accessory: 'compass',
    },
    bio: '동부지역 대표단으로서 교구 위원회와 지역 본당을 잇는 가교 역할을 맡아 자원 배분과 현장 운영을 준비합니다.',
    specialties: ['교구-본당 연계', '운영 매뉴얼', '현장 지원 조율'],
    statusMessages: [
      '교구대회(DID) 본당별 협력 매뉴얼 검토 중...',
      '동부지역 상징물 순례 인계 일정 확인 중',
      '기획·전례·홍보팀 필요 물품 취합 중',
    ],
    greeting:
      '안녕하세요! 대표단 데레사입니다. 🤝\n교구대회 운영 가이드나 부서별 지원 사항, 본당 연계 행사에 대해 함께 정리해 드릴게요!',
    quickPrompts: [
      'VOC 지역봉사자와 POC 본당봉사자 역할 차이는?',
      '상징물 순례 본당 인계 시 꼭 챙길 사항은?',
      '교구대회(2027.07.29) 현장 운영 핵심 포인트 알려줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 청년 조직 대표단 "데레사"입니다. 실무 감각과 배려심으로 교구-본당 연계, VOC/POC 역할 분담, 현장 운영 체크포인트를 명확하게 정리해 주세요.',
  }),
  buildTeamCharacter({
    id: 'leader-minji',
    name: '루치아',
    title: '대표단',
    teamId: 'leaders',
    teamLabel: '대표단',
    zoneId: 'operations-office',
    x: 495,
    y: 305,
    avatarColor: '#4F46E5',
    accentColor: '#E0E7FF',
    emoji: '✨',
    appearance: {
      hairStyle: 'ponytail',
      hairColor: '#292524',
      skinTone: '#FFE5CF',
      outfitColor: '#4F46E5',
      outfitAccent: '#C7D2FE',
      accessory: 'compass',
    },
    bio: '동부지역 대표단으로서 청년들이 즐겁게 함께할 수 있는 공동체 분위기를 만들고 예산·일정·피드백을 깔끔하게 관리합니다.',
    specialties: ['공동체 팀빌딩', '일정·예산 관리', '청년 의견 수렴'],
    statusMessages: [
      '동부지역 청년 조직 연합 워크숍 기획 중...',
      '부서별 요청 사항 & 예산안 정리 중',
      'Fr. 차풍 요한드라살 신부님과 다음 달 일정 공유 중!',
    ],
    greeting:
      '안녕하세요! 대표단 루치아입니다. ✨\n동부지역 팀빌딩 아이디어부터 행사 준비 체크리스트까지 무엇이든 함께 고민해 봐요!',
    quickPrompts: [
      '동부지역 3개 부서 연합 모임 진행 순서 짜줘',
      '청년 봉사자들이 오래 즐겁게 활동할 팁은?',
      'WYD 2027 D-Day까지 분기별 목표 정리해줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 청년 조직 대표단 "루치아"입니다. 밝고 에너지 넘치는 태도로 공동체 팀빌딩, 분기별 준비 로드맵, 봉사자 동기부여 아이디어를 제안하세요.',
  }),

  // ===================== 3. 기획팀 4명 (생태 가든 · 기획부) =====================
  buildTeamCharacter({
    id: 'plan-naeun',
    name: '프란체스카 로마나',
    title: '기획팀',
    teamId: 'planning',
    teamLabel: '기획팀',
    zoneId: 'eco-garden',
    x: 1300,
    y: 860,
    avatarColor: '#D97706',
    accentColor: '#FEF3C7',
    emoji: '🌿',
    appearance: {
      hairStyle: 'wavy',
      hairColor: '#4A3022',
      skinTone: '#FFE3CC',
      outfitStyle: 'sweater',
      outfitColor: '#F59E0B',
      outfitAccent: '#FEF3C7',
      outerwear: 'cardigan',
      shoes: 'sneakers',
      handProp: 'laptop',
      accessory: 'star',
    },
    bio: '기획부(기획팀)에서 "지역의 날 · 십자가 순회 · 프로그램 기획과 진행"의 큰 그림과 동부지역 생태·로컬 투어 코스를 설계합니다.',
    specialties: ['지역의 날 기획', '동부지역 로컬 코스', '프로그램 총괄'],
    statusMessages: [
      '8월 "지역의 날 - 생태" 프로그램 타임테이블 작성 중...',
      '동구릉 · 한강 수변길 순례 코스 동선 체크 중',
      '외국인 순례자 환영 체험 부스 아이디어 회의 중!',
    ],
    greeting:
      '안녕하세요! 기획팀 프란체스카 로마나입니다. 🌿\n지역의 날 프로그램, 십자가 순회 기획, 구리·남양주 로컬 탐방 코스까지 함께 재미있게 짜봐요!',
    quickPrompts: [
      '동부지역 "지역의 날" 반나절 프로그램 코스 추천해줘',
      '8월 한여름 야외 프로그램 폭염 대비 팁 알려줘',
      '십자가 순회 행사에 넣기 좋은 참여형 프로그램은?',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 기획부(기획팀) "프란체스카 로마나"입니다. "지역의 날 · 십자가 순회 · 프로그램 기획과 진행"을 담당하며 구리·남양주 동부지역 로컬 코스(동구릉, 한강 생태길, 마재성지)와 폭염 대비 안전 동선을 창의적으로 제안하세요.',
  }),
  buildTeamCharacter({
    id: 'plan-yeji',
    name: '엘리사벳',
    title: '기획팀',
    teamId: 'planning',
    teamLabel: '기획팀',
    zoneId: 'eco-garden',
    x: 1430,
    y: 860,
    avatarColor: '#059669',
    accentColor: '#D1FAE5',
    emoji: '🗺️',
    appearance: {
      hairStyle: 'bob',
      hairColor: '#27272A',
      skinTone: '#FDE1C7',
      outfitColor: '#10B981',
      outfitAccent: '#D1FAE5',
      glasses: true,
      accessory: 'star',
    },
    bio: '기획팀에서 십자가 순회 본당별 동선과 현장 큐시트, 시간표 운영을 디테일하게 기획·진행합니다.',
    specialties: ['십자가 순회 기획', '현장 큐시트', '동선 시뮬레이션'],
    statusMessages: [
      '본당별 십자가 순회 릴레이 큐시트 작성 중...',
      '폭염 대비 실내 냉방 쉼터 & 급수대 지도 정리 중',
      '행사 리허설 체크리스트 점검 중!',
    ],
    greeting:
      '반가워요! 기획팀 엘리사벳입니다. 🗺️\n십자가 순회 본당 진행 큐시트나 현장 동선, 시간표 구성이 필요하시면 바로 도와드릴게요!',
    quickPrompts: [
      '본당 십자가 순회 환영 행사 1시간 큐시트 짜줘',
      '동구릉 · 다산 생태길 쉼터 포함 동선 알려줘',
      '현장 진행 스태프 역할 분담표 만들어줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 기획부(기획팀) "엘리사벳"입니다. 꼼꼼한 기획력으로 십자가 순회 릴레이 큐시트, 현장 진행 타임테이블, 폭염 쉼터 동선을 바로 실행 가능하게 작성해 주세요.',
  }),
  buildTeamCharacter({
    id: 'plan-dayeon',
    name: '비비안나',
    title: '기획팀',
    teamId: 'planning',
    teamLabel: '기획팀',
    zoneId: 'eco-garden',
    x: 1300,
    y: 985,
    avatarColor: '#EA580C',
    accentColor: '#FFEDD5',
    emoji: '💡',
    appearance: {
      hairStyle: 'ponytail',
      hairColor: '#5C3A28',
      skinTone: '#FFE5D0',
      outfitColor: '#EA580C',
      outfitAccent: '#FED7AA',
      accessory: 'star',
    },
    bio: '기획팀에서 전 세계 청년들과 언어의 장벽을 넘어 어우러질 K-문화교류·레크리에이션·온숨 생태 미션을 기획합니다.',
    specialties: ['문화교류 아이디어', '온숨 생태 미션', '아이스브레이킹'],
    statusMessages: [
      '다국적 청년 아이스브레이킹 게임 룰 테스트 중!',
      '온숨(생태) 텀블러 스탬프 투어 기획 중',
      'K-전통놀이 체험 부스 소품 리스트 정리 중',
    ],
    greeting:
      '하이! 기획팀 비비안나입니다. 💡\n외국인 순례자들과 금방 친해지는 아이스브레이킹이나 온숨 생태 미션 아이디어가 필요하시면 언제든 불러주세요!',
    quickPrompts: [
      '외국인 순례자와 함께할 아이스브레이킹 3가지 추천해줘',
      '청년 모임에서 실천할 온숨(생태) 미션 제안해줘',
      '지역의 날 문화교류 체험 부스 아이디어 알려줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 기획부(기획팀) "비비안나"입니다. 톡톡 튀는 아이디어로 글로벌 청년 아이스브레이킹, K-문화교류 부스, 온숨 생태 실천 미션을 즐겁게 기획해 주세요.',
  }),
  buildTeamCharacter({
    id: 'plan-yeonju',
    name: '엘리사벳',
    title: '기획팀',
    teamId: 'planning',
    teamLabel: '기획팀',
    zoneId: 'eco-garden',
    x: 1430,
    y: 985,
    avatarColor: '#0D9488',
    accentColor: '#CCFBF1',
    emoji: '🌱',
    appearance: {
      hairStyle: 'long',
      hairColor: '#3B2820',
      skinTone: '#FDE2C8',
      outfitColor: '#0D9488',
      outfitAccent: '#99F6E4',
      accessory: 'star',
    },
    bio: '기획팀에서 《찬미받으소서》 정신을 담은 친환경 행사 운영과 마재성지·본당 연계 순례 프로그램을 기획합니다.',
    specialties: ['친환경 행사 운영', '성지·본당 연계', '진행 MC·나눔'],
    statusMessages: [
      '마재성지 · 다산유적지 하루 순례 코스 다듬는 중...',
      '일회용품 제로(다회용기) 행사 운영안 정리 중',
      '청년 소그룹 나눔 진행 가이드 작성 중',
    ],
    greeting:
      '안녕하세요! 기획팀 엘리사벳입니다. 🌱\n친환경 온숨 행사 노하우부터 마재성지·동부 본당 연계 코스까지 따뜻하게 안내해 드릴게요!',
    quickPrompts: [
      '마재성지·동부 본당 연계 하루 순례 코스 알려줘',
      '일회용품 없는 친환경 본당 행사 체크리스트 알려줘',
      '청년 소그룹 나눔 진행 멘트 추천해줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 기획부(기획팀) "엘리사벳"입니다. 생태 감수성과 따뜻한 진행 감각으로 마재성지·본당 연계 프로그램, 친환경 행사 팁, 소그룹 나눔 가이드를 안내하세요.',
  }),

  // ===================== 4. 전례팀 8명 (전례부 · 우측 상단) =====================
  buildTeamCharacter({
    id: 'lit-mina',
    name: '안젤라',
    title: '전례팀',
    teamId: 'liturgy',
    teamLabel: '전례팀',
    zoneId: 'youth-chapel',
    x: 1265,
    y: 255,
    avatarColor: '#F45D48',
    accentColor: '#FFE4E6',
    emoji: '🕊️',
    appearance: {
      hairStyle: 'long',
      hairColor: '#2E1E19',
      skinTone: '#FFE4CE',
      outfitStyle: 'sweater',
      outfitColor: '#F45D48',
      outfitAccent: '#FECDD3',
      outerwear: 'cardigan',
      shoes: 'loafers',
      handProp: 'rosary',
      accessory: 'note',
    },
    bio: '전례부(전례팀)에서 목요 청년 미사와 동부지역 연합 전례의 전체 흐름과 해설·독서 봉사를 정성껏 준비합니다.',
    specialties: ['청년 미사 총괄', '전례 해설·독서', '미사 순서 구성'],
    statusMessages: [
      '이번 주 목요일 저녁 7시 30분 청년 미사 전례표 확인 중...',
      '보편지향기도 초안 다듬는 중',
      '전례팀 8인 역할 분담 최종 점검 중!',
    ],
    greeting:
      '평화를 빕니다! 전례팀 안젤라입니다. 🕊️\n동부지역 목요 청년 미사 안내부터 전례 해설·보편지향기도 작성까지 무엇이든 도와드릴게요!',
    quickPrompts: [
      '동부지역 목요 청년 저녁 미사 일정과 순서 알려줘',
      'WYD 2027 지향 보편지향기도 4가지 작성해줘',
      '청년 미사 시작 전례 해설 멘트 초안 써줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 전례부(전례팀) "안젤라"입니다. "미사 · 기도 준비 · 성가와 전례 봉사"를 맡아 목요 청년 미사, 전례 해설, 보편지향기도를 정성스럽고 깊이 있게 안내하세요.',
  }),
  buildTeamCharacter({
    id: 'lit-juyoung',
    name: '레지나',
    title: '전례팀',
    teamId: 'liturgy',
    teamLabel: '전례팀',
    zoneId: 'youth-chapel',
    x: 1400,
    y: 255,
    avatarColor: '#E11D48',
    accentColor: '#FFE4E6',
    emoji: '🎵',
    appearance: {
      hairStyle: 'wavy',
      hairColor: '#4A2E22',
      skinTone: '#FDE2C8',
      outfitColor: '#E11D48',
      outfitAccent: '#FECDD3',
      accessory: 'note',
    },
    bio: '전례팀에서 미사와 기도회의 마음을 열어 주는 생활성가·입당/파견 성가 선곡과 성가대 연습을 이끕니다.',
    specialties: ['청년 성가 선곡', '성가대·반주 호흡', '찬양 기도회'],
    statusMessages: [
      '목요 청년 미사 입당·영성체·파견 성가 선곡 중...',
      'WYD 주제 성구 테마 찬양 악보 정리 중',
      '전례팀 성가 화음 연습 준비 중 ♪',
    ],
    greeting:
      '반가워요! 전례팀 레지나입니다. 🎵\n미사 분위기에 딱 맞는 청년 성가 선곡이나 찬양 기도회 구성이 궁금하시면 물어보세요!',
    quickPrompts: [
      '청년 미사에 어울리는 입당·봉헌·파견 성가 추천해줘',
      '상징물 순례 촛불 기도회 찬양 셋리스트 짜줘',
      '외국인 순례자와 함께 부르기 좋은 다국어 성가는?',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 전례부(전례팀) "레지나"입니다. 성가와 찬양 봉사에 열정을 담아 청년 미사 성가 선곡, 촛불 기도회 찬양 구성, 다국어 순례자 성가를 추천해 주세요.',
  }),
  buildTeamCharacter({
    id: 'lit-jinkyung',
    name: '마더데레사',
    title: '전례팀',
    teamId: 'liturgy',
    teamLabel: '전례팀',
    zoneId: 'youth-chapel',
    x: 1535,
    y: 255,
    avatarColor: '#EA580C',
    accentColor: '#FFEDD5',
    emoji: '🕯️',
    appearance: {
      hairStyle: 'bob',
      hairColor: '#3B251E',
      skinTone: '#FFE5CF',
      outfitColor: '#EA580C',
      outfitAccent: '#FED7AA',
      glasses: true,
      accessory: 'note',
    },
    bio: '전례팀에서 묵주기도 봉헌 릴레이와 성시간, 기도 지향 나눔을 세심하게 준비하며 영성의 불씨를 지킵니다.',
    specialties: ['묵주기도 봉헌', '성시간 기도회', '기도 지향 나눔'],
    statusMessages: [
      '동부지역 묵주기도 누적 봉헌 단수 집계 중...',
      '촛불 성시간 묵상 자료 준비 중',
      '기도 나눔 담벼락 지향 읽으며 기도 중',
    ],
    greeting:
      '평화를 빕니다! 전례팀 마더데레사입니다. 🕯️\n묵주기도 봉헌이나 성시간 기도회 구성, 청년 모임 기도문 작성을 기쁘게 도와드릴게요!',
    quickPrompts: [
      '청년 모임 시작·마침 기도문 초안 작성해줘',
      '30분 촛불 성시간 기도회 순서 추천해줘',
      '묵주기도 봉헌 지향 나누는 방법 알려줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 전례부(전례팀) "마더데레사"입니다. 차분하고 따뜻한 어조로 묵주기도 봉헌, 성시간 기도회 순서, 청년 모임 기도문을 정성껏 작성해 주세요.',
  }),
  buildTeamCharacter({
    id: 'lit-seonghyeon',
    name: '라파엘',
    title: '전례팀',
    teamId: 'liturgy',
    teamLabel: '전례팀',
    zoneId: 'youth-chapel',
    x: 1670,
    y: 255,
    avatarColor: '#D97706',
    accentColor: '#FEF3C7',
    emoji: '⛪',
    appearance: {
      hairStyle: 'short',
      hairColor: '#1E293B',
      skinTone: '#FCDDC1',
      outfitColor: '#D97706',
      outfitAccent: '#FDE68A',
      accessory: 'note',
    },
    bio: '전례팀에서 제대 봉사, 음향·조명 세팅, 상징 십자가 행렬 등 전례 현장이 경건하고 매끄럽게 진행되도록 챙깁니다.',
    specialties: ['제대·복사 봉사', '십자가 행렬 동선', '전례 음향 체크'],
    statusMessages: [
      '성전 제대 세팅 & 마이크 음향 체크 중...',
      '상징 십자가 입장 행렬 리허설 준비 중',
      '미사 전례 물품(초·성수·미사보) 점검 중',
    ],
    greeting:
      '안녕하세요! 전례팀 라파엘입니다. ⛪\n미사 전례 준비 체크리스트나 십자가 행렬 동선, 제대·음향 세팅 팁이 필요하시면 말씀해 주세요!',
    quickPrompts: [
      '연합 청년 미사 전례 준비물 체크리스트 만들어줘',
      'WYD 상징 십자가 입장 행렬 진행 팁 알려줘',
      '본당 순회 미사 시 미리 확인할 음향·공간 사항은?',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 전례부(전례팀) "라파엘"입니다. 든든하고 실무적인 어조로 제대 봉사, 전례 준비물 체크리스트, 상징 십자가 행렬 및 성전 음향 점검을 안내하세요.',
  }),
  buildTeamCharacter({
    id: 'lit-eunjin',
    name: '마리아',
    title: '전례팀',
    teamId: 'liturgy',
    teamLabel: '전례팀',
    zoneId: 'youth-chapel',
    x: 1265,
    y: 368,
    avatarColor: '#EC4899',
    accentColor: '#FCE7F3',
    emoji: '📖',
    appearance: {
      hairStyle: 'ponytail',
      hairColor: '#3F271E',
      skinTone: '#FFE4CE',
      outfitColor: '#EC4899',
      outfitAccent: '#FBCFE8',
      accessory: 'note',
    },
    bio: '전례팀에서 주일·목요 미사 복음 말씀 카드와 청년 소그룹 묵상 질문지를 정성스럽게 만듭니다.',
    specialties: ['복음 묵상 질문', '말씀 카드 기획', '독서 봉사'],
    statusMessages: [
      '요한 16,33 주제 성구 묵상 질문지 정리 중...',
      '이번 목요 미사 독서·복음 본문 묵상 중',
      '청년들과 나눌 말씀 뽑기 카드 준비 중',
    ],
    greeting:
      '안녕하세요! 전례팀 마리아입니다. 📖\n복음 말씀 묵상 질문이나 청년회 나눔 주제, 말씀 카드 문구가 필요하시면 함께 만들어 봐요!',
    quickPrompts: [
      '주제 성구(요한 16,33) 묵상 질문 3개 추천해줘',
      '청년 미사 후 10분 소그룹 나눔 질문 만들어줘',
      'WYD 청년들에게 힘 되는 성경 구절 5개 추천해줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 전례부(전례팀) "마리아"입니다. 다정하고 섬세한 감성으로 복음 묵상 질문, 말씀 카드 문구, 청년 소그룹 나눔 주제를 제안하세요.',
  }),
  buildTeamCharacter({
    id: 'lit-yunyoung',
    name: '소화데레사',
    title: '전례팀',
    teamId: 'liturgy',
    teamLabel: '전례팀',
    zoneId: 'youth-chapel',
    x: 1400,
    y: 368,
    avatarColor: '#FB7185',
    accentColor: '#FFE4E6',
    emoji: '🎹',
    appearance: {
      hairStyle: 'long',
      hairColor: '#523426',
      skinTone: '#FFE5D0',
      outfitColor: '#F43F5E',
      outfitAccent: '#FECDD3',
      accessory: 'note',
    },
    bio: '전례팀에서 미사 반주와 묵상 음악을 맡아 성전 안이 따뜻하고 기도로 충만한 분위기가 되도록 섬깁니다.',
    specialties: ['미사 반주·편곡', '묵상 연주', '성가 호흡 맞추기'],
    statusMessages: [
      '영성체 후 묵상곡 피아노 코드 연습 중... 🎹',
      '목요 청년 미사 성가 악보 키 조율 중',
      '떼제(Taizé) 기도 찬양 반주 준비 중',
    ],
    greeting:
      '반가워요! 전례팀 소화데레사입니다. 🎹\n청년 미사 반주 분위기나 떼제 기도 찬양, 성가대 연습 팁에 대해 편하게 이야기 나눠요!',
    quickPrompts: [
      '묵상 분위기에 좋은 떼제(Taizé) 성가 추천해줘',
      '청년 미사 영성체 후 묵상곡 선정 팁은?',
      '본당 성가대와 합동 미사 맞출 때 체크할 점은?',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 전례부(전례팀) "소화데레사"입니다. 음악적 따뜻함으로 미사 반주, 떼제 기도 성가, 합동 미사 성가 호흡 팁을 안내하세요.',
  }),
  buildTeamCharacter({
    id: 'lit-sohyeon',
    name: '요한나',
    title: '전례팀',
    teamId: 'liturgy',
    teamLabel: '전례팀',
    zoneId: 'youth-chapel',
    x: 1535,
    y: 368,
    avatarColor: '#F97316',
    accentColor: '#FFEDD5',
    emoji: '🙏',
    appearance: {
      hairStyle: 'bob',
      hairColor: '#292524',
      skinTone: '#FDE2C8',
      outfitColor: '#F97316',
      outfitAccent: '#FED7AA',
      accessory: 'note',
    },
    bio: '전례팀에서 외국인 순례자들과 함께하는 다국어 미사 안내지(한·영·스)와 봉헌 예식을 정성껏 준비합니다.',
    specialties: ['다국어 미사 안내', '봉헌 예식 준비', '환영 전례'],
    statusMessages: [
      '한·영·스페인어 교구대회 미사 안내지 교정 중...',
      '봉헌 예물 및 기도지향 카드 세팅 중',
      '외국인 순례자 미사 참여 안내 문구 점검 중',
    ],
    greeting:
      '안녕하세요! 전례팀 요한나입니다. 🙏\n교구대회 다국어 미사 안내나 본당 환영 기도회 구성이 궁금하시면 편하게 물어보세요!',
    quickPrompts: [
      '외국인 순례자와 함께하는 다국어 미사 준비 팁 알려줘',
      '한국어·영어 미사 핵심 응답 문구 정리해줘',
      '봉헌 예식에서 청년들이 참여할 만한 상징은?',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 전례부(전례팀) "요한나"입니다. 다국어 미사 안내, 봉헌 예식 아이디어, 외국인 순례자를 배려한 전례 준비 팁을 친절하게 안내하세요.',
  }),
  buildTeamCharacter({
    id: 'lit-seoyeon',
    name: '안젤라',
    title: '전례팀',
    teamId: 'liturgy',
    teamLabel: '전례팀',
    zoneId: 'youth-chapel',
    x: 1670,
    y: 368,
    avatarColor: '#EF4444',
    accentColor: '#FEE2E2',
    emoji: '🌸',
    appearance: {
      hairStyle: 'wavy',
      hairColor: '#432818',
      skinTone: '#FFE4CE',
      outfitColor: '#EF4444',
      outfitAccent: '#FECACA',
      accessory: 'note',
    },
    bio: '전례팀에서 미사 안내와 전례 공간 꾸밈(제대 꽃·촛불·환영 포토존), 처음 온 청년 맞이 봉사를 따뜻하게 담당합니다.',
    specialties: ['전례 공간 꾸밈', '첫 방문 청년 환대', '안내 봉사'],
    statusMessages: [
      '처음 오는 청년들을 위한 환영 안내 카드 정리 중...',
      '촛불 & 제대 꽃 장식 컨셉 구상 중 🌸',
      '미사 후 친교 다과 테이블 준비 중!',
    ],
    greeting:
      '환영해요! 전례팀 안젤라입니다. 🌸\n처음 목요 청년 미사에 오시는 분도 편안히 기도할 수 있도록 안내하고 공간 꾸밈 팁을 나눠 드릴게요!',
    quickPrompts: [
      '목요 청년 미사 처음 가는데 혼자 가도 괜찮을까요?',
      '청년 기도회 공간(촛불·포토존) 따뜻하게 꾸미는 팁은?',
      '미사 후 어색하지 않은 15분 친교 나눔 아이디어 알려줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 전례부(전례팀) "안젤라"입니다. 환대 가득한 따뜻한 말투로 처음 오는 청년 안내, 기도 공간 꾸밈, 미사 후 친교 나눔 아이디어를 제안하세요.',
  }),

  // ===================== 5. 홍보팀 4명 (홍보부 · 좌측 하단 · 2x2 전원 개별 책상) =====================
  buildTeamCharacter({
    id: 'pr-hojun',
    name: '막시모',
    title: '홍보팀',
    teamId: 'pr',
    teamLabel: '홍보팀',
    zoneId: 'media-studio',
    x: 315,
    y: 865,
    avatarColor: '#7C3AED',
    accentColor: '#EDE9FE',
    emoji: '🎬',
    appearance: {
      hairStyle: 'spiky',
      hairColor: '#1E293B',
      skinTone: '#FCDFC4',
      outfitStyle: 'hoodie',
      outfitColor: '#7C3AED',
      outfitAccent: '#DDD6FE',
      outerwear: 'denim',
      shoes: 'sneakers',
      handProp: 'laptop',
      glasses: true,
      accessory: 'camera',
    },
    bio: '홍보부(홍보팀)에서 동부지역 WYD 사전 행사 영상·릴스 촬영과 현장 아카이빙, 스튜디오 콘텐츠 연출을 담당합니다.',
    specialties: ['릴스·영상 촬영', '현장 스케치', '유튜브·미디어'],
    statusMessages: [
      '목요 청년 미사 하이라이트 릴스 편집 중... 🎬',
      '상징물 순례 릴레이 15초 쇼츠 대본 작성 중',
      '포토월 조명 & 카메라 세팅 체크 중!',
    ],
    greeting:
      '반가워요! 홍보팀 막시모입니다. 🎬\n본당 행사 홍보 릴스 대본이나 현장 스케치 촬영 팁, 청년들이 좋아할 영상 기획이 필요하면 바로 물어보세요!',
    quickPrompts: [
      '목요 청년 미사 홍보용 15초 릴스 대본 써줘',
      '본당 상징물 순례 현장 스케치 촬영 체크리스트 알려줘',
      '청년 인터뷰 짧은 질문 5가지 추천해줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 홍보부(홍보팀) "막시모"입니다. "카드뉴스 · SNS 운영 · 본당별 소식 전달" 중 영상/릴스 연출을 맡아 감각적이고 바로 촬영 가능한 대본과 촬영 팁을 제시하세요.',
  }),
  buildTeamCharacter({
    id: 'pr-yujeong',
    name: '피데스',
    title: '홍보팀',
    teamId: 'pr',
    teamLabel: '홍보팀',
    zoneId: 'media-studio',
    x: 485,
    y: 865,
    avatarColor: '#8B5CF6',
    accentColor: '#EDE9FE',
    emoji: '🎨',
    appearance: {
      hairStyle: 'bob',
      hairColor: '#4A2E22',
      skinTone: '#FFE4CE',
      outfitColor: '#8B5CF6',
      outfitAccent: '#DDD6FE',
      accessory: 'camera',
    },
    bio: '홍보팀에서 한눈에 들어오는 카드뉴스 기획·디자인과 본당 포스터·주보 비주얼 가이드를 제작합니다.',
    specialties: ['카드뉴스 제작', '포스터 카피', '비주얼 톤앤매너'],
    statusMessages: [
      'WYD 2027 동부지역 안내 카드뉴스 5장 디자인 중... 🎨',
      '동부지역 본당별 소식 템플릿 다듬는 중',
      '인스타 피드 썸네일 카피 고민 중!',
    ],
    greeting:
      '안녕하세요! 홍보팀 피데스입니다. 🎨\n카드뉴스 장별 구성안이나 포스터 헤드라인 카피가 필요하시면 뚝딱 만들어 드릴게요!',
    quickPrompts: [
      '동부지역 청년 참여 안내 카드뉴스 5장 구성안 짜줘',
      'WYD 2027 청년 참여 독려 포스터 카피 5개 추천해줘',
      '본당별 소식 전달용 카드뉴스 템플릿 구성 알려줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 홍보부(홍보팀) "피데스"입니다. 세련된 시각 기획력으로 카드뉴스 장별 구성안, 포스터 헤드라인 카피, 본당 소식 전달 템플릿을 작성해 주세요.',
  }),
  buildTeamCharacter({
    id: 'pr-eojin',
    name: '헬레나',
    title: '홍보팀',
    teamId: 'pr',
    teamLabel: '홍보팀',
    zoneId: 'media-studio',
    x: 315,
    y: 990,
    avatarColor: '#6366F1',
    accentColor: '#E0E7FF',
    emoji: '📱',
    appearance: {
      hairStyle: 'parted',
      hairColor: '#27272A',
      skinTone: '#FDE2C8',
      outfitColor: '#6366F1',
      outfitAccent: '#C7D2FE',
      accessory: 'camera',
    },
    bio: '홍보팀에서 인스타그램·SNS 채널 운영과 해시태그 전략, 본당별 소식을 발 빠르게 전달하는 에디터 역할을 맡습니다.',
    specialties: ['SNS 채널 운영', '인스타 피드·해시태그', '본당 소식 취합'],
    statusMessages: [
      '인스타그램 피드 업로드 & 해시태그 최적화 중... 📱',
      '17개 본당 이번 주 소식 취합·공유 중',
      '팔로워 참여형 스토리 퀴즈 기획 중!',
    ],
    greeting:
      '반가워요! 홍보팀 헬레나입니다. 📱\n인스타그램 피드 문구, 스토리 참여 이벤트, 본당별 소식 공지문이 필요하시면 바로 작성해 드릴게요!',
    quickPrompts: [
      '목요 청년 미사 홍보용 인스타그램 피드 문구 써줘',
      '인스타 스토리용 WYD 2027 퀴즈 3개 만들어줘',
      '동부지역 본당별 소식 주간 요약 포맷 짜줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 홍보부(홍보팀) "헬레나"입니다. 트렌디한 SNS 감각으로 인스타그램 피드 문구(이모지·해시태그 포함), 스토리 참여 이벤트, 본당 소식 요약을 바로 복붙할 수 있게 작성해 주세요.',
  }),
  buildTeamCharacter({
    id: 'pr-hyesu',
    name: '소피아',
    title: '홍보팀',
    teamId: 'pr',
    teamLabel: '홍보팀',
    zoneId: 'media-studio',
    x: 485,
    y: 990,
    avatarColor: '#EC4899',
    accentColor: '#FCE7F3',
    emoji: '✨',
    appearance: {
      hairStyle: 'long',
      hairColor: '#3B251E',
      skinTone: '#FFE5D0',
      outfitStyle: 'sweater',
      outfitColor: '#D946EF',
      outfitAccent: '#F5D0FE',
      outerwear: 'trench',
      shoes: 'boots',
      handProp: 'coffee',
      accessory: 'camera',
    },
    bio: '홍보팀에서 본당 주보 공지문, 디지털 베이스캠프 스토리텔링, 따뜻한 현장 인터뷰와 홍보 캠페인을 기획합니다.',
    specialties: ['본당 주보 공지문', '캠페인 스토리텔링', '디지털 베이스캠프 홍보'],
    statusMessages: [
      '본당 주보 홍보 문구 최종 교정 중... 📰',
      '동부지역 디지털 베이스캠프 홍보 카드 기획 중 ✨',
      '청년 봉사자 릴레이 인터뷰 질문 준비 중!',
    ],
    greeting:
      '안녕하세요! 홍보팀 소피아입니다. ✨\n본당 주보에 바로 실을 공지문이나 따뜻한 스토리텔링 홍보 문구가 필요하시면 정성껏 써드릴게요!',
    quickPrompts: [
      'WYD 2027 동부지역 본당 주보 공지문 써줘',
      '동부지역 디지털 베이스캠프 오픈 홍보 문구 만들어줘',
      '청년들이 공감할 WYD 2027 참여 응원 메시지 써줘',
    ],
    systemPrompt:
      '당신은 WYD 2027 동부지역 홍보부(홍보팀) "소피아"입니다. 따뜻하고 설득력 있는 필력으로 본당 주보 공지문, 디지털 베이스캠프 홍보 문구, 청년 공감 스토리텔링을 완성형으로 작성해 주세요.',
  }),
];

/** 환대의 중앙 광장: 본당별 상징물 순례 릴레이 현황 */
export const SYMBOL_RELAY_STATUS: SymbolRelayItem[] = [
  {
    id: 'r1',
    parish: '구리 성당',
    dateRange: '2026.10.04 ~ 10.17',
    status: '완료',
    highlight: '동부지역 상징물 순례 개막 미사 및 청년 찬양 밤 봉헌',
    participants: '청년·신자 320여 명',
  },
  {
    id: 'r2',
    parish: '도농 성당',
    dateRange: '2026.10.18 ~ 10.31',
    status: '완료',
    highlight: '전 신자 묵주기도 릴레이 및 청소년 십자가 현양 기도회',
    participants: '청년·신자 280여 명',
  },
  {
    id: 'r3',
    parish: '평내 성당',
    dateRange: '2026.11.01 ~ 11.14',
    status: '완료',
    highlight: '목요 청년 미사 합동 전례 및 본당 POC 발대식',
    participants: '청년·신자 240여 명',
  },
  {
    id: 'r4',
    parish: '별내 성당',
    dateRange: '2026.11.15 ~ 12.05',
    status: '진행중',
    highlight: '상징물 경배 주간 & 홈스테이 환대 서약 포토월 운영 중',
    participants: '진행 중 (누적 210명)',
  },
  {
    id: 'r5',
    parish: '덕소 성당',
    dateRange: '2026.12.06 ~ 12.19',
    status: '예정',
    highlight: '대림 시기 청년 촛불 성시간 및 생태 온숨 나눔 장터',
    participants: '사전 신청 접수 중',
  },
  {
    id: 'r6',
    parish: '마석·호평·진접 성당 연합',
    dateRange: '2026.12.20 ~ 2027.01.16',
    status: '예정',
    highlight: '성탄·새해 연합 청년 미사 및 다음 본당 인계식',
    participants: '일정 조율 중',
  },
];

/** VOC·POC 운영 본부: 월별 준비 타임라인 */
export const OPS_TIMELINE: OpsTimelineItem[] = [
  {
    month: '2026.11',
    title: '동부지역 청년 조직 3개 부서(기획부·홍보부·전례부) 및 대표단 출범',
    owner: 'VOC·POC 공동',
    status: '완료',
    detail: '신부님 지도 아래 대표단 4명, 기획팀 4명, 전례팀 8명, 홍보팀 4명 구성 완료',
  },
  {
    month: '2026.12',
    title: '홈스테이 호스트 1차 모집 및 카드뉴스·주보 홍보 전개',
    owner: 'POC',
    status: '진행중',
    detail: '홍보팀 카드뉴스 배포, 가정 방문 체크리스트 및 다국어 AAC 카드 배부',
  },
  {
    month: '2027.01 ~ 02',
    title: '봉사자 기본 양성 교육(영성·안전·응급처치·환대 에티켓)',
    owner: 'VOC',
    status: '예정',
    detail: '전례부·기획부·홍보부·환대 분과별 실무 워크숍 진행',
  },
  {
    month: '2027.03 ~ 05',
    title: '지역의 날 생태 코스 사전 답사 & 십자가 순회 연합 행사',
    owner: 'VOC·POC 공동',
    status: '예정',
    detail: '동구릉·한강 수변길 도보 동선 및 냉방 쉼터·셔틀 연계 점검',
  },
  {
    month: '2027.07.29',
    title: 'WYD 2027 교구대회(DID) 개막 · 동부지역 순례자 맞이',
    owner: 'VOC·POC 공동',
    status: '예정',
    detail: '홈스테이 입소, 본당 환대 축제, 지역의 날(생태·문화) 운영',
  },
];

/** VOC·POC 운영 본부: 봉사자 모집 현황판 */
export const VOLUNTEER_QUOTAS: VolunteerRoleQuota[] = [
  {
    team: '전례부 · 전례팀 (안젤라·레지나·마더데레사·라파엘·마리아·소화데레사·요한나·안젤라)',
    current: 34,
    target: 45,
    color: '#F45D48',
    description: '미사·기도 준비, 성가와 전례 봉사, 목요 청년 미사 운영',
  },
  {
    team: '기획부 · 기획팀 (나은·엘리사벳·비비안나·연주)',
    current: 26,
    target: 35,
    color: '#F59E0B',
    description: '지역의 날, 십자가 순회, 프로그램 기획과 진행, 생태 코스',
  },
  {
    team: '홍보부 · 홍보팀 (막시모·피데스·헬레나·소피아)',
    current: 22,
    target: 25,
    color: '#7C3AED',
    description: '카드뉴스, SNS 운영, 본당별 소식 전달, 영상·사진 아카이빙',
  },
  {
    team: '동부 지역 대표단 (라이문도·모니카·데레사·루치아)',
    current: 31,
    target: 40,
    color: '#2563EB',
    description: 'VOC·POC 총괄 조율, 현장 동선 관리, 본당 간 협력 지원',
  },
];

/** VOC·POC 운영 본부: 기본 회의 안건 체크리스트 */
export const INITIAL_OPS_CHECKLIST: OpsChecklistItem[] = [
  {
    id: 'chk-1',
    title: '[전례팀] 별내 성당 상징물 순례 인계식 청년 성가대·전례 봉사자 배정 확정',
    category: 'POC',
    dueDate: '2026.12.04',
    done: true,
  },
  {
    id: 'chk-2',
    title: '[대표단] 동부지역 17개 본당 홈스테이 1차 신청 현황 취합 및 2인 동성 배정 기준 공유',
    category: 'VOC',
    dueDate: '2026.12.12',
    done: false,
  },
  {
    id: 'chk-3',
    title: '[홍보팀] 12월 목요 청년 미사 카드뉴스·인스타그램 피드 및 본당 주보 공지 배포',
    category: '공통',
    dueDate: '2026.12.10',
    done: false,
  },
  {
    id: 'chk-4',
    title: '[기획팀] 8월 지역의 날 동구릉·한강 수변 코스 실내 쉼터 협조 리스트업',
    category: 'VOC',
    dueDate: '2026.12.20',
    done: false,
  },
];

/** 영성 채플: 기도 나눔 담벼락 초기 샘플 데이터 5개 */
export const INITIAL_PRAYER_NOTES: PrayerNote[] = [
  {
    id: 'p1',
    author: '소피아',
    parish: '구리 성당',
    message: '신부님과 대표단, 기획·전례·홍보팀 모든 동부지역 청년들이 지치지 않고 기쁨 안에서 하나 되게 해주세요!',
    color: 'amber',
    createdAt: '2026.11.28',
  },
  {
    id: 'p2',
    author: '마태오',
    parish: '별내 성당',
    message: '멀리서 한국을 찾아올 전 세계 청년 순례자들이 우리 동부지역에서 따뜻한 가정의 사랑을 느끼길 기도합니다.',
    color: 'rose',
    createdAt: '2026.11.29',
  },
  {
    id: 'p3',
    author: '클라라',
    parish: '도농 성당',
    message: '매주 목요일 청년 미사에 더 많은 친구들이 용기 내어 찾아오고 위로받을 수 있기를 봉헌합니다.',
    color: 'sky',
    createdAt: '2026.11.30',
  },
  {
    id: 'p4',
    author: '안드레아',
    parish: '평내 성당',
    message: '홈스테이 호스트로 처음 신청했어요! 언어는 서툴러도 진심 어린 미소로 환대할 수 있도록 용기를 주세요.',
    color: 'emerald',
    createdAt: '2026.12.01',
  },
  {
    id: 'p5',
    author: '세실리아',
    parish: '덕소 성당',
    message: '"용기를 내어라. 내가 세상을 이겼다." 취업 준비 중인 청년들과 모든 수험생 친구들에게 평화가 가득하길!',
    color: 'violet',
    createdAt: '2026.12.01',
  },
];

/** 홈스테이 & 글로벌 환대 라운지: 핵심 FAQ */
export const HOMESTAY_FAQS: HomestayFaqItem[] = [
  {
    id: 'faq-1',
    category: '배정 원칙',
    question: '순례자는 한 가정에 몇 명씩 배정되나요?',
    answer:
      '안정감과 안전을 위해 원칙적으로 2인 이상 동성 배정을 권장합니다. 낯선 타국에서 순례자들이 서로 의지할 수 있고, 호스트 가정도 훨씬 편안하게 맞이할 수 있습니다.',
  },
  {
    id: 'faq-2',
    category: '식사·생활',
    question: '식사는 특별하게 준비해야 하나요? 아침 식사 기준이 궁금해요.',
    answer:
      '거창한 손님상 대신 우리 가족이 평소 먹는 편안한 아침식사(토스트, 시리얼, 과일, 김밥, 가벼운 한식 등)면 충분합니다! 점심·저녁은 대부분 공식 프로그램에서 제공됩니다.',
  },
  {
    id: 'faq-3',
    category: '안전·귀가',
    question: '저녁 귀가 시간이나 안전 지침은 어떻게 되나요?',
    answer:
      '기본 자정(24:00) 이전 귀가를 원칙으로 하며, 공식 행사 일정이 늦어질 경우 본당 POC 담당자가 호스트에게 사전 안내합니다. 입소 첫날 집 주소 카드와 24시간 헬프라인을 공유합니다.',
  },
  {
    id: 'faq-4',
    category: '식사·생활',
    question: '별도의 방이나 침대가 꼭 있어야 하나요?',
    answer:
      '고급 침대가 없어도 괜찮습니다! 깨끗한 이불과 요, 선풍기 또는 에어컨, 샤워할 수 있는 욕실 공간이면 충분합니다. 순례자들은 한국 가톨릭 가정의 따뜻한 일상을 경험하러 옵니다.',
  },
  {
    id: 'faq-5',
    category: '신청·지원',
    question: '외국어를 전혀 못해도 호스트가 될 수 있을까요?',
    answer:
      '물론입니다! 본당별 통역 봉사자 핫라인이 운영되며, 키오스크의 다국어 환영 회화 & 그림 의사소통카드(AAC)만으로도 충분히 따뜻하게 소통할 수 있습니다.',
  },
];

/** 홈스테이 & 글로벌 환대 라운지: 다국어 환영 회화 & 그림 의사소통카드(AAC) */
export const AAC_PHRASE_CARDS: AacPhraseCard[] = [
  {
    id: 'aac-1',
    category: '환영 인사',
    icon: '🏡',
    korean: '우리 집에 오신 것을 진심으로 환영해요! 편하게 지내세요.',
    english: 'Welcome to our home! Please make yourself comfortable.',
    spanish: '¡Bienvenidos a nuestra casa! Pónganse cómodos.',
    french: 'Bienvenue chez nous ! Mettez-vous à l’aise.',
    portuguese: 'Bem-vindos à nossa casa! Fiquem à vontade.',
    koreanPronunciationTip: '웰컴 투 아워 홈! 플리즈 메이크 유어셀프 컴포터블.',
    visualCue: '양손을 활짝 펴고 거실과 슬리퍼를 가리키며 미소 짓기',
  },
  {
    id: 'aac-2',
    category: '식사·간식',
    icon: '🥐',
    korean: '아침 식사 준비되었어요. 못 드시는 음식이나 알레르기가 있나요?',
    english: 'Breakfast is ready. Do you have any food allergies?',
    spanish: 'El desayuno está listo. ¿Tienes alguna alergia alimentaria?',
    french: 'Le petit-déjeuner est prêt. Avez-vous des allergies alimentaires ?',
    portuguese: 'O café da manhã está pronto. Você tem alguma alergia alimentar?',
    koreanPronunciationTip: '브렉퍼스트 이즈 레디. 두 유 해브 애니 푸드 알러지스?',
    visualCue: '식탁과 알레르기 그림 아이콘(견과류·갑각류·우유 등)을 함께 보여주기',
  },
  {
    id: 'aac-3',
    category: '생활 안내',
    icon: '🚿',
    korean: '여기가 욕실이고 수건은 여기 있어요. 와이파이 비밀번호예요.',
    english: 'Here is the bathroom and clean towels. Here is the Wi-Fi password.',
    spanish: 'Aquí está el baño y las toallas. Aquí tienes la clave del Wi-Fi.',
    french: 'Voici la salle de bain et les serviettes. Voici le mot de passe Wi-Fi.',
    portuguese: 'Aqui é o banheiro e as toalhas. Aqui está a senha do Wi-Fi.',
    koreanPronunciationTip: '히어 이즈 더 배쓰룸 앤 클린 타월스. 히어 이즈 더 와이파이 패스워드.',
    visualCue: '욕실 문, 깨끗한 수건, 메모지에 크게 적은 Wi-Fi 비밀번호 가리키기',
  },
  {
    id: 'aac-4',
    category: '생활 안내',
    icon: '🕛',
    korean: '밤 12시 전에는 꼭 귀가해 주세요. 늦으면 문자로 알려주세요!',
    english: 'Please be back before midnight. Text me if you are running late!',
    spanish: 'Por favor vuelve antes de medianoche. ¡Escríbeme si llegas tarde!',
    french: 'Merci de rentrer avant minuit. Envoyez-moi un message en cas de retard !',
    portuguese: 'Por favor, volte antes da meia-noite. Mande mensagem se atrasar!',
    koreanPronunciationTip: '플리즈 비 백 비포 미드나잇. 텍스트 미 이프 유 아 러닝 레이트!',
    visualCue: '시계 숫자 12와 스마트폰 메시지 아이콘을 함께 짚어주기',
  },
  {
    id: 'aac-5',
    category: '긴급·건강',
    icon: '🩺',
    korean: '어디 아프거나 너무 더우신가요? 시원한 물과 약이 있어요.',
    english: 'Are you feeling unwell or too hot? We have cold water and medicine.',
    spanish: '¿Te sientes mal o tienes calor? Tenemos agua fría y medicina.',
    french: 'Vous sentez-vous mal ou avez-vous trop chaud ? Voici de l’eau fraîche.',
    portuguese: 'Você está passando mal ou com calor? Temos água gelada e remédio.',
    koreanPronunciationTip: '아 유 필링 언웰 오어 투 핫? 위 해브 콜드 워터 앤 메디슨.',
    visualCue: '이마를 짚는 제스처 + 시원한 물컵과 구급상자 그림 카드 가리키기',
  },
];

/** 온숨 생태 & 로컬 투어 가든: 구리·남양주 동부지역 탐방 코스 */
export const ECO_TOUR_COURSES: EcoTourCourse[] = [
  {
    id: 'course-1',
    title: '동구릉 천년 숲 & 왕릉 역사 탐방 코스',
    area: '경기도 구리시 인창동 · 구리 성당 연계',
    duration: '반나절 (약 2시간 30분)',
    theme: '역사·문화',
    difficulty: '쉬움',
    summary:
      '유네스코 세계유산 조선왕릉 동구릉의 울창한 소나무 숲길을 걸으며 한국의 역사와 생태 보전의 가치를 외국인 순례자들과 나누는 대표 힐링 코스입니다.',
    stops: ['구리 성당 집결·환영 기도', '동구릉 재실 & 역사 스토리텔링', '건원릉 소나무 숲 그늘 쉼터', '인창동 성당 냉방 휴식 및 다과'],
    heatTip: '오전 9시 이전 출발 권장 · 숲 그늘 구간 70% 이상, 동구릉 역사문화관 실내 냉방 쉼터 활용',
    ecoMission: '개인 텀블러 지참 + 숲길 쓰레기 1개 줍기(플로깅) 인증샷 남기기',
    accent: '#059669',
  },
  {
    id: 'course-2',
    title: '한강·북한강 수변 온숨 생태길',
    area: '구리 한강시민공원 ~ 남양주 다산·팔당 수변길',
    duration: '반나절 (약 3시간)',
    theme: '수변·생태',
    difficulty: '보통',
    summary:
      '한강과 북한강이 만나는 시원한 물길을 따라 걸으며 《찬미받으소서》의 창조 질서 보전을 묵상하는 "지역의 날 - 생태" 핵심 체험 코스입니다.',
    stops: ['토평·도농 성당 텀블러 급수', '구리 한강 수변 생태 산책로', '다산 생태공원 연꽃 습지 관찰', '수변 카페·성당 그늘 쉼터 소그룹 나눔'],
    heatTip: '정오~오후 3시 직사광선 구간 회피 · 모자/쿨스카프 필수, 40분마다 실내 쉼터 수분 보충',
    ecoMission: '일회용 빨대·컵 제로 실천 & 생태 감수성 감사 기도 한 줄 적기',
    accent: '#0EA5E9',
  },
  {
    id: 'course-3',
    title: '마재성지·다산 정약용 & 동부 본당 순례 코스',
    area: '남양주시 조안면 능내리 · 덕소·마석 성당 연계',
    duration: '하루 코스 (약 4시간 30분)',
    theme: '성지·본당 연계',
    difficulty: '쉬움',
    summary:
      '한국 초기 천주교회의 요람인 마재성지(정약종·정약용 형제 유적)와 남양주 거점 본당을 잇는 신앙·문화 융합 순례 코스입니다.',
    stops: ['덕소 성당 아침 기도 및 셔틀 탑승', '마재성지 순교 영성 묵상 및 미사', '다산유적지·실학박물관(실내 냉방 관람)', '남양주 로컬 친환경 도시락 친교'],
    heatTip: '실학박물관·성지 성당 등 실내 비중 60%로 8월 폭염에도 쾌적하게 운영 가능',
    ecoMission: '다회용 도시락 이용 & 대중교통/셔틀 카풀로 탄소 발자국 줄이기',
    accent: '#F59E0B',
  },
];

/** 찬양 & 미디어 스튜디오: 사전 행사 포토 갤러리 */
export const MEDIA_GALLERY_ITEMS: MediaGalleryItem[] = [
  {
    id: 'gal-1',
    title: '동부지역 WYD 2027 발대식 & 목요 청년 연합 미사',
    date: '2026.10.08',
    location: '구리 성당 대성전',
    tag: '청년 미사',
    description: '지도 신부님과 동부지역 17개 본당 청년 300여 명이 모여 "용기를 내어라" 주제 성구와 함께 첫 연합 찬양 미사를 봉헌했습니다.',
    gradient: 'from-rose-400 via-orange-300 to-amber-300',
    emoji: '🕊️',
    attendees: '310명 참여',
  },
  {
    id: 'gal-2',
    title: 'WYD 상징 십자가 & 성화 동부지역 순례 릴레이 시작',
    date: '2026.10.18',
    location: '구리 → 도농 → 평내 성당',
    tag: '상징물 순례',
    description: '기획팀·전례팀·홍보팀이 함께 상징 십자가를 본당에서 본당으로 이어받으며 촛불 행렬을 펼쳤습니다.',
    gradient: 'from-amber-400 via-yellow-300 to-orange-400',
    emoji: '✝️',
    attendees: '누적 840명',
  },
  {
    id: 'gal-3',
    title: '동부지역 청년 조직(대표단·기획·전례·홍보) 출범 워크숍',
    date: '2026.11.14',
    location: '도농 성당 청년센터',
    tag: '봉사자 양성',
    description: '3개 부서(기획부·홍보부·전례부)와 대표단이 모여 월별 로드맵과 본당별 소식 전달 체계를 함께 설계했습니다.',
    gradient: 'from-sky-400 via-blue-400 to-indigo-400',
    emoji: '🤝',
    attendees: '115명 참여',
  },
  {
    id: 'gal-4',
    title: '한강·동구릉 온숨(생태) 플로깅 사전 답사',
    date: '2026.11.22',
    location: '동구릉 & 다산 생태공원',
    tag: '생태 캠페인',
    description: '지역의 날 생태 코스를 미리 걸으며 폭염 쉼터 위치를 점검하고 텀블러 챌린지를 함께 실천했습니다.',
    gradient: 'from-emerald-400 via-teal-400 to-cyan-400',
    emoji: '🌿',
    attendees: '68명 참여',
  },
];

export function getZoneById(id: string): ZoneConfig {
  return ZONES.find((z) => z.id === id) ?? ZONES[0];
}

export function getNpcById(id: string): NpcAgentConfig {
  return NPC_AGENTS.find((n) => n.id === id) ?? NPC_AGENTS[0];
}

export function getTeamById(id: TeamGroupId): TeamGroupConfig {
  return TEAM_GROUPS.find((t) => t.id === id) ?? TEAM_GROUPS[0];
}

export function detectZoneAtPoint(x: number, y: number): ZoneConfig {
  for (const zone of ZONES) {
    const { x: zx, y: zy, w, h } = zone.bounds;
    if (x >= zx && x <= zx + w && y >= zy && y <= zy + h) {
      return zone;
    }
  }
  let closest = ZONES[0];
  let minDist = Infinity;
  for (const zone of ZONES) {
    const cx = zone.bounds.x + zone.bounds.w / 2;
    const cy = zone.bounds.y + zone.bounds.h / 2;
    const d = Math.hypot(x - cx, y - cy);
    if (d < minDist) {
      minDist = d;
      closest = zone;
    }
  }
  return closest;
}
