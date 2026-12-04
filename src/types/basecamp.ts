export type ZoneId =
  | 'welcome-plaza'
  | 'operations-office'
  | 'youth-chapel'
  | 'eco-garden'
  | 'media-studio'
  | 'meeting-room';

export type TeamGroupId =
  | 'priest'
  | 'leaders'
  | 'planning'
  | 'liturgy'
  | 'pr';

export type NpcId = string;

export type InteractiveObjectId =
  | 'plaza-board'
  | 'father-notice-board'
  | 'father-approval-desk'
  | 'ops-whiteboard'
  | 'rosary-altar'
  | 'prayer-wall'
  | 'eco-signpost'
  | 'media-jukebox'
  | 'meeting-room-screen'
  | 'board-leaders'
  | 'board-liturgy'
  | 'board-planning'
  | 'board-pr';

export type ParishDistrict = '1지구' | '2지구';

export interface ParishInfo {
  district: ParishDistrict;
  name: string;
  address: string;
  priests: string[];
  youthMassDefault: string;
}

export type RoomSceneMode = 'work' | 'meeting';

export type TimeOfDayMode = 'auto' | 'morning' | 'day' | 'sunset' | 'night';

export type PlayerRole =
  | '청년'
  | '지도 신부님'
  | '주교님'
  | '대표단'
  | '기획팀'
  | '전례팀'
  | '홍보팀'
  | '기타'
  | 'VOC 지역봉사자'
  | 'POC 본당봉사자'
  | '순례자'
  | (string & {});

export type AvatarStyleId = 'classic' | 'pilgrim-hat' | 'halo' | 'leaf' | 'headset';

export type HairStyleId =
  | 'priest'
  | 'short'
  | 'parted'
  | 'bob'
  | 'long'
  | 'wavy'
  | 'ponytail'
  | 'spiky';

export type HeadAccessoryId =
  | 'none'
  | 'pilgrim-hat'
  | 'beret'
  | 'ballcap'
  | 'beanie'
  | 'headset'
  | 'ribbon'
  | 'halo'
  | 'leaf';

export type OutfitStyleId =
  | 'shirt'
  | 'sweater'
  | 'hoodie'
  | 'oxford-crop'
  | 'cable-knit'
  | 'charcoal-sweat'
  | 'butter-hoodie'
  | 'sage-polo'
  | 'navy-rugby'
  | 'rose-cardigan'
  | 'black-mock';

export type BottomStyleId =
  | 'wide-denim'
  | 'beige-chino'
  | 'charcoal-slacks'
  | 'olive-cargo'
  | 'pleated-skirt'
  | 'denim-skirt';

export type OuterwearId = 'none' | 'trench' | 'blazer' | 'cardigan' | 'denim' | 'puffer-vest';

export type ShoeStyleId =
  | 'loafers'
  | 'sneakers'
  | 'boots'
  | 'coral-run'
  | 'german-trainer'
  | 'ugg-mini'
  | 'mary-jane'
  | 'silver-runner'
  | 'chelsea';

export type HandPropId =
  | 'none'
  | 'bible'
  | 'rosary'
  | 'laptop'
  | 'coffee'
  | 'candle'
  | 'tote-bag'
  | 'camera'
  | 'iced-latte';

export type PetCompanionId = 'none' | 'retriever' | 'maltese' | 'corgi' | 'cat' | 'bird';

export interface CharacterAppearance {
  hairStyle: HairStyleId;
  hairColor: string;
  skinTone: string;
  outfitStyle?: OutfitStyleId;
  bottomStyle?: BottomStyleId;
  outfitColor: string;
  outfitAccent: string;
  outerwear?: OuterwearId;
  shoes?: ShoeStyleId;
  handProp?: HandPropId;
  pet?: PetCompanionId;
  glasses?: boolean;
  isPriest?: boolean;
  isBishop?: boolean;
  headAccessory?: HeadAccessoryId;
  accessory?: 'cross' | 'star' | 'note' | 'camera' | 'compass' | 'leaf' | 'sparkle' | 'heart';
}

export interface PlayerProfile {
  nickname: string;
  baptismalName?: string;
  parish: string;
  role: PlayerRole;
  avatarColor: string;
  avatarStyle: AvatarStyleId;
  appearance: CharacterAppearance;
}

export interface Point {
  x: number;
  y: number;
}

export interface ZoneConfig {
  id: ZoneId;
  name: string;
  shortName: string;
  englishName: string;
  description: string;
  color: string;
  softBg: string;
  bounds: { x: number; y: number; w: number; h: number };
  teleportPoint: Point;
  iconName: 'Sparkles' | 'ClipboardList' | 'Flame' | 'Globe2' | 'Trees' | 'Music';
}

export interface InteractiveObjectConfig {
  id: InteractiveObjectId;
  zoneId: ZoneId;
  name: string;
  shortLabel: string;
  actionHint: string;
  x: number;
  y: number;
  radius: number;
  color: string;
  iconEmoji: string;
  instantAction?: boolean;
}

export interface TeamGroupConfig {
  id: TeamGroupId;
  name: string;
  deptName: string;
  tagline: string;
  color: string;
  softBg: string;
  zoneId: ZoneId;
  emoji: string;
}

export interface NpcAgentConfig {
  id: NpcId;
  name: string;
  title: string;
  teamId: TeamGroupId;
  teamLabel: string;
  zoneId: ZoneId;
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
}

export interface SymbolRelayItem {
  id: string;
  parish: string;
  dateRange: string;
  status: '완료' | '진행중' | '예정';
  highlight: string;
  participants?: string;
}

export interface OpsTimelineItem {
  month: string;
  title: string;
  owner: 'VOC' | 'POC' | 'VOC·POC 공동';
  status: '완료' | '진행중' | '예정';
  detail: string;
}

export interface VolunteerRoleQuota {
  team: string;
  current: number;
  target: number;
  color: string;
  description: string;
}

export interface OpsChecklistItem {
  id: string;
  title: string;
  category: 'VOC' | 'POC' | '공통';
  dueDate: string;
  done: boolean;
}

export interface PrayerNote {
  id: string;
  author: string;
  parish: string;
  message: string;
  color: 'amber' | 'rose' | 'sky' | 'emerald' | 'violet';
  createdAt: string;
}

export interface HomestayFaqItem {
  id: string;
  category: '배정 원칙' | '식사·생활' | '안전·귀가' | '신청·지원';
  question: string;
  answer: string;
}

export interface AacPhraseCard {
  id: string;
  category: '환영 인사' | '식사·간식' | '생활 안내' | '긴급·건강';
  icon: string;
  korean: string;
  english: string;
  spanish: string;
  french: string;
  portuguese: string;
  koreanPronunciationTip: string;
  visualCue: string;
}

export interface EcoTourCourse {
  id: string;
  title: string;
  area: string;
  duration: string;
  theme: '역사·문화' | '수변·생태' | '성지·본당 연계';
  difficulty: '쉬움' | '보통';
  summary: string;
  stops: string[];
  heatTip: string;
  ecoMission: string;
  accent: string;
}

export interface MediaGalleryItem {
  id: string;
  title: string;
  date: string;
  location: string;
  tag: '청년 미사' | '상징물 순례' | '봉사자 양성' | '생태 캠페인';
  description: string;
  gradient: string;
  emoji: string;
  attendees: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  mode?: 'live' | 'demo';
}

export interface NearbyTarget {
  type: 'npc' | 'object';
  id: NpcId | InteractiveObjectId;
  name: string;
  actionHint: string;
  x: number;
  y: number;
}
