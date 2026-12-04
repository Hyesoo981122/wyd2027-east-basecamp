'use client';

import React, { useEffect, useState } from 'react';
import {
  Sparkles,
  Check,
  MapPin,
  User,
  Cross,
  Shuffle,
  Glasses,
  Shirt,
  Heart,
  Footprints,
  Lock,
} from 'lucide-react';
import {
  EAST_REGION_PARISHES,
  PLAYER_ROLES,
  WYD_EVENT_INFO,
} from '@/data/eastRegionConfig';
import type {
  BottomStyleId,
  CharacterAppearance,
  HairStyleId,
  HandPropId,
  HeadAccessoryId,
  OuterwearId,
  OutfitStyleId,
  PetCompanionId,
  PlayerProfile,
  PlayerRole,
  ShoeStyleId,
} from '@/types/basecamp';
import CharacterAvatar from './CharacterAvatar';

interface OnboardingModalProps {
  initialProfile: PlayerProfile;
  sessionId?: string;
  isEditing?: boolean;
  onComplete: (profile: PlayerProfile) => void;
  onClose?: () => void;
}

const PRESET_ROLE_NAMES = PLAYER_ROLES.map((r) => r.role).filter((r) => r !== '기타');
const BISHOP_FIXED_NAME = '손희송';
const BISHOP_FIXED_BAPTISMAL = '베네딕토';
const BISHOP_LOCAL_STORAGE_KEY = 'wyd2027_bishop_claimed';

const HAIR_OPTIONS: { id: HairStyleId; label: string }[] = [
  { id: 'short', label: '숏컷' },
  { id: 'parted', label: '가르마' },
  { id: 'spiky', label: '스파이키' },
  { id: 'bob', label: '단발' },
  { id: 'long', label: '긴 생머리' },
  { id: 'wavy', label: '웨이브' },
  { id: 'ponytail', label: '포니테일' },
];

const HAIR_COLORS = [
  { name: '흑발', hex: '#1C1917' },
  { name: '에스프레소', hex: '#2E1E19' },
  { name: '밤색', hex: '#4A2E22' },
  { name: '초코브라운', hex: '#6B4226' },
  { name: '카라멜', hex: '#9A6338' },
  { name: '애쉬그레이', hex: '#475569' },
];

const SKIN_TONES = [
  { name: '밝은 톤', hex: '#FFE5D0' },
  { name: '따뜻한 톤', hex: '#FDE2C8' },
  { name: '건강한 톤', hex: '#F5CCA8' },
];

/** 요즘 트렌드 상의 8종 (컬러 피커 대신 완성형 스타일 코디!) */
const TRENDY_TOPS: { id: OutfitStyleId; label: string; emoji: string; colorHex: string }[] = [
  { id: 'oxford-crop', label: '스트라이프 옥스포드 셔츠', emoji: '👔', colorHex: '#3B82F6' },
  { id: 'cable-knit', label: '케이블 크림 니트', emoji: '🧶', colorHex: '#D97706' },
  { id: 'charcoal-sweat', label: '오버핏 차콜 맨투맨', emoji: '🩶', colorHex: '#3F3F46' },
  { id: 'butter-hoodie', label: '버터 옐로우 후드티', emoji: '🧈', colorHex: '#EAB308' },
  { id: 'sage-polo', label: '세이지 카라 니트', emoji: '🌿', colorHex: '#15803D' },
  { id: 'navy-rugby', label: '네이비 럭비 셔츠', emoji: '⚓', colorHex: '#1E3A8A' },
  { id: 'rose-cardigan', label: '로즈 핑크 니트 탑', emoji: '🌸', colorHex: '#DB2777' },
  { id: 'black-mock', label: '시크 블랙 모크넥', emoji: '🖤', colorHex: '#18181B' },
];

/** 요즘 트렌드 하의 6종 */
const TRENDY_BOTTOMS: { id: BottomStyleId; label: string; emoji: string }[] = [
  { id: 'wide-denim', label: '와이드 생지 데님', emoji: '👖' },
  { id: 'beige-chino', label: '베이지 치노 팬츠', emoji: '🩳' },
  { id: 'charcoal-slacks', label: '차콜 와이드 슬랙스', emoji: '🖤' },
  { id: 'olive-cargo', label: '올리브 카고 팬츠', emoji: '🫒' },
  { id: 'pleated-skirt', label: '플리츠 미디 스커트', emoji: '👗' },
  { id: 'denim-skirt', label: '데님 롱 스커트', emoji: '💙' },
];

const OUTERWEAR_OPTIONS: { id: OuterwearId; label: string; emoji: string }[] = [
  { id: 'none', label: '겉옷 없음', emoji: '➖' },
  { id: 'trench', label: '오버핏 트렌치코트', emoji: '🧥' },
  { id: 'blazer', label: '테일러드 블레이저', emoji: '🤵' },
  { id: 'cardigan', label: '부클 크림 가디건', emoji: '🧶' },
  { id: 'denim', label: '빈티지 데님 재킷', emoji: '💙' },
  { id: 'puffer-vest', label: '모카 경량 패딩조끼', emoji: '🤎' },
];

const SHOE_OPTIONS: { id: ShoeStyleId; label: string; emoji: string }[] = [
  { id: 'german-trainer', label: '독일군 스니커즈', emoji: '👟' },
  { id: 'loafers', label: '클래식 페니 로퍼', emoji: '👞' },
  { id: 'ugg-mini', label: '어그 미니 부츠', emoji: '🥾' },
  { id: 'mary-jane', label: '버건디 메리제인', emoji: '🩰' },
  { id: 'silver-runner', label: 'Y2K 실버 러닝화', emoji: '⚡' },
  { id: 'chelsea', label: '에스프레소 첼시부츠', emoji: '👢' },
];

const HEAD_ACCESSORIES: { id: HeadAccessoryId; label: string; emoji: string }[] = [
  { id: 'none', label: '없음', emoji: '➖' },
  { id: 'ballcap', label: '네이비 볼캡', emoji: '🧢' },
  { id: 'beanie', label: '차콜 비니', emoji: '🧶' },
  { id: 'beret', label: '와인 베레모', emoji: '🎨' },
  { id: 'headset', label: '실버 헤드폰', emoji: '🎧' },
  { id: 'ribbon', label: '리본 핀', emoji: '🎀' },
  { id: 'pilgrim-hat', label: '순례자 모자', emoji: '👒' },
  { id: 'halo', label: '빛의 후광', emoji: '😇' },
  { id: 'leaf', label: '온숨 새싹', emoji: '🌱' },
];

const HAND_PROPS: { id: HandPropId; label: string; emoji: string }[] = [
  { id: 'none', label: '없음', emoji: '➖' },
  { id: 'bible', label: '성경책', emoji: '📖' },
  { id: 'rosary', label: '묵주', emoji: '📿' },
  { id: 'laptop', label: '노트북', emoji: '💻' },
  { id: 'iced-latte', label: '아이스 라떼', emoji: '🧋' },
  { id: 'tote-bag', label: '에코 토트백', emoji: '👜' },
  { id: 'camera', label: '빈티지 카메라', emoji: '📷' },
  { id: 'coffee', label: '따뜻한 커피', emoji: '☕' },
  { id: 'candle', label: '기도 촛불', emoji: '🕯️' },
];

const PET_COMPANIONS: { id: PetCompanionId; label: string; emoji: string }[] = [
  { id: 'none', label: '없음', emoji: '➖' },
  { id: 'retriever', label: '골든 리트리버', emoji: '🐶' },
  { id: 'maltese', label: '하얀 말티즈', emoji: '🐕' },
  { id: 'corgi', label: '웰시코기', emoji: '🐾' },
  { id: 'cat', label: '치즈 고양이', emoji: '🐱' },
  { id: 'bird', label: '애완 새 (카나리아)', emoji: '🦜' },
];

export default function OnboardingModal({
  initialProfile,
  sessionId = '',
  isEditing = false,
  onComplete,
  onClose,
}: OnboardingModalProps) {
  const isCustomInitial =
    initialProfile.parish !== '' && !EAST_REGION_PARISHES.includes(initialProfile.parish);
  const isCustomRoleInitial =
    Boolean(initialProfile.role) && !PRESET_ROLE_NAMES.includes(initialProfile.role);

  const [name, setName] = useState(initialProfile.nickname || '');
  const [baptismalName, setBaptismalName] = useState(initialProfile.baptismalName || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [parishMode, setParishMode] = useState<'select' | 'custom'>(
    isCustomInitial ? 'custom' : 'select'
  );
  const [selectedParish, setSelectedParish] = useState(
    isCustomInitial ? EAST_REGION_PARISHES[0] : initialProfile.parish || EAST_REGION_PARISHES[0]
  );
  const [customParish, setCustomParish] = useState(isCustomInitial ? initialProfile.parish : '');
  const [role, setRole] = useState<PlayerRole>(
    isCustomRoleInitial ? '기타' : initialProfile.role || '청년'
  );
  const [customRole, setCustomRole] = useState(isCustomRoleInitial ? initialProfile.role : '');
  const [bishopClaimed, setBishopClaimed] = useState(false);
  const [bishopLoading, setBishopLoading] = useState(true);
  const [styleTab, setStyleTab] = useState<'tops' | 'outer' | 'props' | 'hair'>('tops');
  const [previewPose, setPreviewPose] = useState<'stand' | 'walk' | 'sit'>('stand');

  const isExistingBishopSelf = isEditing && initialProfile.role === '주교님';
  const isBishopLocked = bishopClaimed && !isExistingBishopSelf;

  useEffect(() => {
    let active = true;
    try {
      if (localStorage.getItem(BISHOP_LOCAL_STORAGE_KEY) === 'true') {
        setBishopClaimed(true);
      }
    } catch {
      // ignore
    }

    fetch(`/api/bishop-lock?sessionId=${encodeURIComponent(sessionId)}`)
      .then((res) => res.json())
      .then((data: { claimed?: boolean }) => {
        if (!active) return;
        const claimed = Boolean(data.claimed);
        setBishopClaimed(claimed);
        if (claimed) {
          try {
            localStorage.setItem(BISHOP_LOCAL_STORAGE_KEY, 'true');
          } catch {
            // ignore
          }
        }
      })
      .catch(() => {
        // fallback to localStorage state
      })
      .finally(() => {
        if (active) setBishopLoading(false);
      });

    return () => {
      active = false;
    };
  }, [sessionId]);

  const initApp: Partial<CharacterAppearance> = initialProfile.appearance ?? {};
  const [appearance, setAppearance] = useState<CharacterAppearance>({
    hairStyle: initApp.hairStyle ?? 'bob',
    hairColor: initApp.hairColor ?? '#2E1E19',
    skinTone: initApp.skinTone ?? '#FFE5D0',
    outfitStyle: initApp.outfitStyle ?? 'oxford-crop',
    bottomStyle: initApp.bottomStyle ?? 'wide-denim',
    outfitColor: initApp.outfitColor ?? '#3B82F6',
    outfitAccent: initApp.outfitAccent ?? '#FEF3C7',
    outerwear: initApp.outerwear ?? 'cardigan',
    shoes: initApp.shoes ?? 'german-trainer',
    handProp: initApp.handProp ?? 'bible',
    pet: initApp.pet ?? 'none',
    glasses: initApp.glasses ?? false,
    isPriest: initApp.isPriest ?? false,
    isBishop: initApp.isBishop ?? false,
    headAccessory: initApp.headAccessory ?? 'none',
    accessory: initApp.accessory,
  });

  const previewLabel =
    name.trim() && baptismalName.trim()
      ? `${name.trim()} · ${baptismalName.trim()}`
      : name.trim() || baptismalName.trim() || '이름 / 세례명 입력';

  const displayRoleBadge = role === '기타' ? customRole.trim() || '기타' : role;

  const handleSelectRole = (nextRole: PlayerRole, badgeColor: string) => {
    if (nextRole === '주교님') {
      if (isBishopLocked) {
        setErrorMsg('손희송 베네딕토 주교님 캐릭터는 이미 1회 설정 완료되어 더 이상 생성할 수 없습니다.');
        return;
      }
      setName(BISHOP_FIXED_NAME);
      setBaptismalName(BISHOP_FIXED_BAPTISMAL);
    } else if (role === '주교님' && name === BISHOP_FIXED_NAME && baptismalName === BISHOP_FIXED_BAPTISMAL) {
      setName('');
      setBaptismalName('');
    }
    if (errorMsg) setErrorMsg('');
    setRole(nextRole);
    setAppearance((prev) => ({
      ...prev,
      isPriest: nextRole === '지도 신부님',
      isBishop: nextRole === '주교님',
      outfitColor:
        nextRole === '지도 신부님'
          ? '#1C1917'
          : nextRole === '주교님'
          ? '#7E22CE'
          : badgeColor,
    }));
  };

  const handleRandomize = () => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    const top = pick(TRENDY_TOPS);
    setAppearance((prev) => ({
      ...prev,
      hairStyle: pick(HAIR_OPTIONS).id,
      hairColor: pick(HAIR_COLORS).hex,
      skinTone: pick(SKIN_TONES).hex,
      outfitStyle: top.id,
      bottomStyle: pick(TRENDY_BOTTOMS).id,
      outfitColor: prev.isBishop ? '#7E22CE' : prev.isPriest ? '#1C1917' : top.colorHex,
      outerwear: pick(OUTERWEAR_OPTIONS).id,
      shoes: pick(SHOE_OPTIONS).id,
      handProp: pick(HAND_PROPS).id,
      pet: pick(PET_COMPANIONS).id,
      glasses: Math.random() > 0.65,
      headAccessory: pick(HEAD_ACCESSORIES).id,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const trimmedName = name.trim();
    const trimmedBaptismal = baptismalName.trim();

    if (role === '주교님') {
      if (isBishopLocked) {
        setErrorMsg('손희송 베네딕토 주교님 캐릭터는 이미 1회 설정 완료되어 더 이상 생성할 수 없습니다.');
        return;
      }
      if (trimmedName !== BISHOP_FIXED_NAME || trimmedBaptismal !== BISHOP_FIXED_BAPTISMAL) {
        setErrorMsg('주교님 항목은 손희송 베네딕토 주교님 한 분만 설정할 수 있습니다.');
        return;
      }
    } else if (!trimmedName && !trimmedBaptismal) {
      setErrorMsg('이름 또는 세례명 중 하나 이상을 입력해 주세요!');
      return;
    }

    if (role === '기타' && !customRole.trim()) {
      setErrorMsg('기타 역할을 직접 입력해 주세요! (예: 수녀님, 학사님, 교리교사, 봉사자 등)');
      return;
    }

    if (role === '주교님') {
      setSubmitting(true);
      try {
        const res = await fetch('/api/bishop-lock', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId: sessionId || `bishop-${Date.now()}`,
            nickname: BISHOP_FIXED_NAME,
            baptismalName: BISHOP_FIXED_BAPTISMAL,
            isEditingExistingBishop: isExistingBishopSelf,
          }),
        });
        const data = (await res.json()) as { error?: string; claimed?: boolean };
        if (!res.ok) {
          if (data.claimed) {
            setBishopClaimed(true);
            try {
              localStorage.setItem(BISHOP_LOCAL_STORAGE_KEY, 'true');
            } catch {
              // ignore
            }
          }
          setErrorMsg(
            data.error ||
              '손희송 베네딕토 주교님 캐릭터는 이미 설정 완료되어 더 이상 생성할 수 없습니다.'
          );
          setSubmitting(false);
          return;
        }
        setBishopClaimed(true);
        try {
          localStorage.setItem(BISHOP_LOCAL_STORAGE_KEY, 'true');
        } catch {
          // ignore
        }
      } catch {
        setErrorMsg('주교님 설정 서버 확인 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.');
        setSubmitting(false);
        return;
      } finally {
        setSubmitting(false);
      }
    }

    const finalParish =
      parishMode === 'custom' ? customParish.trim() || '동부지역 본당' : selectedParish;
    const finalRole: PlayerRole = role === '기타' ? customRole.trim() : role;

    onComplete({
      nickname: trimmedName || trimmedBaptismal,
      baptismalName: trimmedName && trimmedBaptismal ? trimmedBaptismal : '',
      parish: finalParish,
      role: finalRole,
      avatarColor: appearance.outfitColor,
      avatarStyle: 'classic',
      appearance,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 backdrop-blur-sm p-2.5 sm:p-4">
      <div className="w-full max-w-3xl rounded-3xl bg-[#FFFDF9] shadow-2xl border border-amber-200/70 overflow-hidden animate-fade-in-up max-h-[94vh] flex flex-col">
        {/* Luxury Warm Header */}
        <div className="bg-gradient-to-r from-[#292524] via-[#44403C] to-[#78350F] px-6 py-4 text-white flex items-center justify-between gap-3 shrink-0">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/30 px-3 py-0.5 text-xs font-bold text-amber-200">
              <Sparkles className="w-3.5 h-3.5" />
              WYD SEOUL 2027 · 트렌디 캐릭터 옷장
            </div>
            <h1 className="mt-1.5 text-lg sm:text-2xl font-extrabold tracking-tight">
              {isEditing ? '내 캐릭터 코디 & 소품 꾸미기' : '동부지역 베이스캠프 캐릭터 만들기'}
            </h1>
            <p className="text-xs text-amber-100/80">
              상의·하의·겉옷·신발·악세사리·반려동물까지 내 취향대로 꾸미고 자동 저장하세요!
            </p>
          </div>
          <button
            type="button"
            onClick={handleRandomize}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 text-amber-100 text-xs font-extrabold transition shrink-0"
          >
            <Shuffle className="w-3.5 h-3.5" />
            랜덤 코디
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-4 sm:p-6 overflow-y-auto custom-scroll space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            {/* Live Stage */}
            <div className="md:col-span-5 rounded-3xl bg-gradient-to-b from-[#FAF3E6] via-[#F6EBDA] to-[#EFE1CA] border border-amber-300/60 p-4 flex flex-col items-center justify-between shadow-inner">
              <div className="w-full flex items-center justify-between gap-1">
                <span className="text-[10px] font-extrabold text-amber-900 bg-white/90 px-2 py-0.5 rounded-full border border-amber-200">
                  PREVIEW
                </span>
                <div className="flex items-center gap-1">
                  {(
                    [
                      { id: 'stand', label: '🧍' },
                      { id: 'walk', label: '🚶' },
                      { id: 'sit', label: '🪑' },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setPreviewPose(p.id)}
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold border transition ${
                        previewPose === p.id
                          ? 'bg-stone-900 text-amber-200 border-stone-900'
                          : 'bg-white/90 text-stone-600 border-stone-200'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="my-2 flex flex-col items-center">
                <CharacterAvatar
                  appearance={appearance}
                  variant="fullbody"
                  isMoving={previewPose === 'walk'}
                  isSitting={previewPose === 'sit'}
                  size={104}
                  className="drop-shadow-md"
                />
                <div className="mt-1 px-3 py-1 rounded-full bg-white/95 shadow-md border border-amber-200/80 flex items-center gap-1.5">
                  <span className="text-xs font-extrabold text-stone-900 max-w-[130px] truncate">
                    {previewLabel}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded-full text-[9px] font-bold text-white shrink-0"
                    style={{ backgroundColor: appearance.outfitColor }}
                  >
                    {displayRoleBadge}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {SKIN_TONES.map((tone) => (
                  <button
                    key={tone.hex}
                    type="button"
                    title={tone.name}
                    onClick={() => setAppearance((p) => ({ ...p, skinTone: tone.hex }))}
                    className={`w-6 h-6 rounded-full border-2 transition ${
                      appearance.skinTone === tone.hex
                        ? 'border-stone-900 scale-110'
                        : 'border-white shadow-sm'
                    }`}
                    style={{ backgroundColor: tone.hex }}
                  />
                ))}
                <button
                  type="button"
                  onClick={() => setAppearance((p) => ({ ...p, glasses: !p.glasses }))}
                  className={`ml-1 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border transition ${
                    appearance.glasses
                      ? 'bg-stone-900 text-amber-200 border-stone-900'
                      : 'bg-white text-stone-600 border-stone-200'
                  }`}
                >
                  <Glasses className="w-3 h-3" />
                  안경
                </button>
              </div>
            </div>

            {/* Right: Identity Inputs */}
            <div className="md:col-span-7 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-stone-700 mb-1">
                    <User className="w-3.5 h-3.5 text-[#D9533F]" />
                    이름
                    {role === '주교님' && (
                      <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-1.5 py-0.5 rounded-full">
                        주교님 고정
                      </span>
                    )}
                  </label>
                  <input
                    type="text"
                    autoFocus={!isEditing}
                    maxLength={14}
                    readOnly={role === '주교님'}
                    value={name}
                    onChange={(e) => {
                      if (role === '주교님') return;
                      setName(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="예: 혜수, 도환"
                    className={`w-full rounded-xl border px-3 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                      role === '주교님'
                        ? 'border-purple-300 bg-purple-50 text-purple-950 font-bold cursor-not-allowed'
                        : 'border-stone-200 bg-white text-stone-800'
                    }`}
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-stone-700 mb-1">
                    <Cross className="w-3.5 h-3.5 text-amber-600" />
                    세례명{' '}
                    <span className="text-[10px] font-normal text-stone-400">
                      {role === '주교님' ? '(고정)' : '(선택)'}
                    </span>
                  </label>
                  <input
                    type="text"
                    maxLength={14}
                    readOnly={role === '주교님'}
                    value={baptismalName}
                    onChange={(e) => {
                      if (role === '주교님') return;
                      setBaptismalName(e.target.value);
                      if (errorMsg) setErrorMsg('');
                    }}
                    placeholder="예: 소피아, 요한"
                    className={`w-full rounded-xl border px-3 py-2 text-sm transition focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                      role === '주교님'
                        ? 'border-purple-300 bg-purple-50 text-purple-950 font-bold cursor-not-allowed'
                        : 'border-stone-200 bg-white text-stone-800'
                    }`}
                  />
                </div>
              </div>
              {errorMsg && <p className="text-xs font-bold text-rose-600">⚠️ {errorMsg}</p>}

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-stone-700">
                    <MapPin className="w-3.5 h-3.5 text-sky-600" />
                    소속 본당
                  </label>
                  <button
                    type="button"
                    onClick={() => setParishMode(parishMode === 'select' ? 'custom' : 'select')}
                    className="text-[11px] font-semibold text-amber-700 hover:underline"
                  >
                    {parishMode === 'select' ? '+ 직접 입력' : '목록에서 선택'}
                  </button>
                </div>
                {parishMode === 'select' ? (
                  <select
                    value={selectedParish}
                    onChange={(e) => setSelectedParish(e.target.value)}
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800"
                  >
                    {EAST_REGION_PARISHES.map((parish) => (
                      <option key={parish} value={parish}>
                        {parish}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    maxLength={20}
                    value={customParish}
                    onChange={(e) => setCustomParish(e.target.value)}
                    placeholder="소속 본당/단체명 입력"
                    className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm text-stone-800"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">소속 팀 / 역할</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {PLAYER_ROLES.map((item) => {
                    const selected = role === item.role;
                    const disabled = item.role === '주교님' && isBishopLocked;
                    return (
                      <button
                        key={item.role}
                        type="button"
                        disabled={disabled}
                        onClick={() => handleSelectRole(item.role, item.badgeColor)}
                        title={
                          disabled
                            ? '손희송 베네딕토 주교님 캐릭터가 이미 설정 완료되어 더 이상 생성할 수 없습니다.'
                            : item.desc
                        }
                        className={`text-left rounded-xl px-2.5 py-2 border transition ${
                          disabled
                            ? 'border-stone-200 bg-stone-100 text-stone-400 cursor-not-allowed opacity-70'
                            : selected
                              ? 'border-stone-900 bg-stone-900 text-amber-200 shadow'
                              : 'border-stone-200 bg-white hover:border-amber-300 text-stone-700'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          {disabled ? (
                            <Lock className="w-3 h-3 shrink-0 text-stone-400" />
                          ) : (
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: item.badgeColor }}
                            />
                          )}
                          <span className="text-xs font-bold truncate">{item.role}</span>
                        </div>
                        {disabled && (
                          <div className="mt-0.5 text-[9px] font-bold text-stone-400 truncate">
                            설정 완료(잠금)
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* 기타 선택 시 직접 입력란 */}
                {role === '기타' && (
                  <div className="mt-2 rounded-xl bg-amber-50/80 border border-amber-200 p-2.5">
                    <label className="block text-[11px] font-extrabold text-amber-900 mb-1">
                      기타 역할 직접 입력
                    </label>
                    <input
                      type="text"
                      maxLength={14}
                      value={customRole}
                      onChange={(e) => {
                        setCustomRole(e.target.value);
                        if (errorMsg) setErrorMsg('');
                      }}
                      placeholder="예: 수녀님, 학사님, 교리교사, 봉사자, 부모님 등"
                      className="w-full rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 focus:outline-none focus:ring-2 focus:ring-amber-400"
                    />
                  </div>
                )}

                {/* 주교님 1인 전용 안내 배너 */}
                {role === '주교님' && (
                  <div className="mt-2 rounded-xl bg-purple-50 border border-purple-200 px-3 py-2 text-[11px] font-semibold text-purple-900 leading-relaxed">
                    ✝️ <strong>손희송 베네딕토 주교님</strong> 한 분만 최초 1회 설정 가능하며, 저장 완료 이후에는 더 이상 주교님 캐릭터를 새로 생성할 수 없습니다.
                  </div>
                )}
                {!bishopLoading && isBishopLocked && role !== '주교님' && (
                  <p className="mt-1.5 text-[10px] font-semibold text-stone-500">
                    🔒 주교님(손희송 베네딕토) 캐릭터는 이미 1회 설정 완료되어 추가 생성이 잠겨 있습니다.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 4-Tab Trendy Fashion Wardrobe */}
          <div className="rounded-2xl bg-[#FAF6EE] border border-amber-200/70 overflow-hidden">
            <div className="grid grid-cols-4 border-b border-amber-200/70 bg-white/80">
              <button
                type="button"
                onClick={() => setStyleTab('tops')}
                className={`py-2.5 text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 transition ${
                  styleTab === 'tops'
                    ? 'bg-stone-900 text-amber-200'
                    : 'text-stone-600 hover:bg-amber-50'
                }`}
              >
                <Shirt className="w-3.5 h-3.5" />
                상의·하의
              </button>
              <button
                type="button"
                onClick={() => setStyleTab('outer')}
                className={`py-2.5 text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 transition ${
                  styleTab === 'outer'
                    ? 'bg-stone-900 text-amber-200'
                    : 'text-stone-600 hover:bg-amber-50'
                }`}
              >
                <Footprints className="w-3.5 h-3.5" />
                겉옷·신발
              </button>
              <button
                type="button"
                onClick={() => setStyleTab('props')}
                className={`py-2.5 text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 transition ${
                  styleTab === 'props'
                    ? 'bg-stone-900 text-amber-200'
                    : 'text-stone-600 hover:bg-amber-50'
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                소품·반려동물
              </button>
              <button
                type="button"
                onClick={() => setStyleTab('hair')}
                className={`py-2.5 text-[11px] sm:text-xs font-extrabold flex items-center justify-center gap-1 transition ${
                  styleTab === 'hair'
                    ? 'bg-stone-900 text-amber-200'
                    : 'text-stone-600 hover:bg-amber-50'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                헤어·모자
              </button>
            </div>

            <div className="p-4 space-y-3.5">
              {styleTab === 'tops' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      트렌디 상의 (8종)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {TRENDY_TOPS.map((top) => (
                        <button
                          key={top.id}
                          type="button"
                          onClick={() =>
                            setAppearance((p) => ({
                              ...p,
                              isPriest: false,
                              outfitStyle: top.id,
                              outfitColor: top.colorHex,
                            }))
                          }
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                            !appearance.isPriest && appearance.outfitStyle === top.id
                              ? 'bg-stone-900 text-amber-200 border-stone-900 shadow-sm'
                              : 'bg-white text-stone-700 border-stone-200 hover:bg-amber-50'
                          }`}
                        >
                          {top.emoji} {top.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      트렌디 하의 (팬츠 · 스커트 6종)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {TRENDY_BOTTOMS.map((bot) => (
                        <button
                          key={bot.id}
                          type="button"
                          onClick={() =>
                            setAppearance((p) => ({ ...p, isPriest: false, bottomStyle: bot.id }))
                          }
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                            !appearance.isPriest && (appearance.bottomStyle || 'wide-denim') === bot.id
                              ? 'bg-amber-100 border-amber-500 text-amber-950 shadow-sm'
                              : 'bg-white text-stone-700 border-stone-200 hover:bg-amber-50'
                          }`}
                        >
                          {bot.emoji} {bot.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {styleTab === 'outer' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">겉옷 아우터</label>
                    <div className="flex flex-wrap gap-1.5">
                      {OUTERWEAR_OPTIONS.map((ow) => (
                        <button
                          key={ow.id}
                          type="button"
                          onClick={() =>
                            setAppearance((p) => ({ ...p, isPriest: false, outerwear: ow.id }))
                          }
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                            !appearance.isPriest && (appearance.outerwear || 'none') === ow.id
                              ? 'bg-amber-100 border-amber-500 text-amber-950 shadow-sm'
                              : 'bg-white border-stone-200 text-stone-700 hover:bg-amber-50'
                          }`}
                        >
                          {ow.emoji} {ow.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">트렌디 슈즈</label>
                    <div className="flex flex-wrap gap-1.5">
                      {SHOE_OPTIONS.map((sh) => (
                        <button
                          key={sh.id}
                          type="button"
                          onClick={() => setAppearance((p) => ({ ...p, shoes: sh.id }))}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                            (appearance.shoes || 'german-trainer') === sh.id
                              ? 'bg-stone-900 text-amber-200 border-stone-900'
                              : 'bg-white border-stone-200 text-stone-700 hover:bg-amber-50'
                          }`}
                        >
                          {sh.emoji} {sh.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {styleTab === 'props' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      악세사리 &amp; 소품 (성경책 · 묵주 · 토트백 · 라떼 · 카메라)
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {HAND_PROPS.map((hp) => (
                        <button
                          key={hp.id}
                          type="button"
                          onClick={() => setAppearance((p) => ({ ...p, handProp: hp.id }))}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                            (appearance.handProp || 'none') === hp.id
                              ? 'bg-amber-100 border-amber-500 text-amber-950 shadow-sm'
                              : 'bg-white border-stone-200 text-stone-700 hover:bg-amber-50'
                          }`}
                        >
                          {hp.emoji} {hp.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      동반 반려견 / 반려동물
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {PET_COMPANIONS.map((pet) => (
                        <button
                          key={pet.id}
                          type="button"
                          onClick={() => setAppearance((p) => ({ ...p, pet: pet.id }))}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                            (appearance.pet || 'none') === pet.id
                              ? 'bg-rose-100 border-rose-400 text-rose-950 shadow-sm'
                              : 'bg-white border-stone-200 text-stone-700 hover:bg-rose-50'
                          }`}
                        >
                          {pet.emoji} {pet.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {styleTab === 'hair' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">헤어스타일</label>
                    <div className="flex flex-wrap gap-1.5">
                      {HAIR_OPTIONS.map((h) => (
                        <button
                          key={h.id}
                          type="button"
                          onClick={() => setAppearance((p) => ({ ...p, hairStyle: h.id }))}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                            appearance.hairStyle === h.id
                              ? 'bg-stone-900 text-white border-stone-900'
                              : 'bg-white text-stone-600 border-stone-200 hover:bg-amber-50'
                          }`}
                        >
                          {h.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">머리색</label>
                    <div className="flex items-center gap-2 flex-wrap">
                      {HAIR_COLORS.map((hc) => {
                        const active = appearance.hairColor === hc.hex;
                        return (
                          <button
                            key={hc.hex}
                            type="button"
                            title={hc.name}
                            onClick={() => setAppearance((p) => ({ ...p, hairColor: hc.hex }))}
                            className={`w-7 h-7 rounded-full flex items-center justify-center transition ${
                              active ? 'ring-2 ring-offset-2 ring-stone-900 scale-110' : 'hover:scale-105'
                            }`}
                            style={{ backgroundColor: hc.hex }}
                          >
                            {active && <Check className="w-3.5 h-3.5 text-white stroke-[3]" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1.5">
                      모자 · 머리 악세사리
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {HEAD_ACCESSORIES.map((acc) => (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => setAppearance((p) => ({ ...p, headAccessory: acc.id }))}
                          className={`px-2.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                            (appearance.headAccessory || 'none') === acc.id
                              ? 'bg-amber-100 border-amber-500 text-amber-950 shadow-sm'
                              : 'bg-white border-stone-200 text-stone-700 hover:bg-amber-50'
                          }`}
                        >
                          {acc.emoji} {acc.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 pt-1">
            <p className="text-[11px] text-stone-500 hidden sm:block">
              &ldquo;{WYD_EVENT_INFO.themeVerse}&rdquo; ({WYD_EVENT_INFO.themeVerseRef})
            </p>
            <div className="flex items-center gap-2 ml-auto">
              {isEditing && onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-stone-600 hover:bg-stone-100 transition"
                >
                  취소
                </button>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#C88A2E] via-[#D97706] to-[#D9533F] text-white text-sm font-extrabold shadow-lg shadow-amber-700/25 hover:brightness-105 active:scale-[0.99] transition disabled:opacity-60"
              >
                {submitting
                  ? '저장 중...'
                  : isEditing
                    ? '캐릭터 저장하기'
                    : '내 캐릭터 저장하고 입장 →'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
