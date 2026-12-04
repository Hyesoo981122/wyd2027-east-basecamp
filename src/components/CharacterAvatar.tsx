'use client';

import React from 'react';
import type { CharacterAppearance } from '@/types/basecamp';

interface CharacterAvatarProps {
  appearance: CharacterAppearance;
  size?: number;
  variant?: 'portrait' | 'fullbody';
  isMoving?: boolean;
  isSitting?: boolean;
  facingLeft?: boolean;
  className?: string;
}

const TOP_STYLE_PALETTE: Record<string, { fill: string; trim: string; stripe?: string }> = {
  'oxford-crop': { fill: '#F8FAFC', trim: '#BAE6FD', stripe: '#93C5FD' },
  'cable-knit': { fill: '#F5EFE4', trim: '#D6C7B2' },
  'charcoal-sweat': { fill: '#3F3F46', trim: '#E4E4E7' },
  'butter-hoodie': { fill: '#FEF08A', trim: '#CA8A04' },
  'sage-polo': { fill: '#A7C4A0', trim: '#F7FEE7' },
  'navy-rugby': { fill: '#1E3A8A', trim: '#FFFFFF', stripe: '#E2E8F0' },
  'rose-cardigan': { fill: '#FBCFE8', trim: '#DB2777' },
  'black-mock': { fill: '#18181B', trim: '#71717A' },
};

const BOTTOM_STYLE_PALETTE: Record<string, { fill: string; isSkirt?: boolean; trim?: string }> = {
  'wide-denim': { fill: '#3B5B8C', trim: '#6082B6' },
  'beige-chino': { fill: '#D6C2A3', trim: '#BFA580' },
  'charcoal-slacks': { fill: '#27272A', trim: '#3F3F46' },
  'olive-cargo': { fill: '#556B45', trim: '#3F5233' },
  'pleated-skirt': { fill: '#1E293B', isSkirt: true, trim: '#475569' },
  'denim-skirt': { fill: '#4B6B9B', isSkirt: true, trim: '#7595C4' },
};

const SHOE_PALETTE: Record<string, { main: string; sole: string; strap?: boolean }> = {
  loafers: { main: '#1C1917', sole: '#78716C' },
  sneakers: { main: '#FFFFFF', sole: '#CBD5E1' },
  boots: { main: '#7C4A2D', sole: '#451A03' },
  'coral-run': { main: '#E15543', sole: '#FFFFFF' },
  'german-trainer': { main: '#F8FAFC', sole: '#B48352' },
  'ugg-mini': { main: '#C48F5A', sole: '#7C4A2D' },
  'mary-jane': { main: '#7F1D1D', sole: '#1C1917', strap: true },
  'silver-runner': { main: '#CBD5E1', sole: '#475569' },
  chelsea: { main: '#292524', sole: '#0C0A09' },
};

/**
 * 2D 가상 공간 전용 트렌디 SD(치비) 전신 & 초상화 일러스트 캐릭터 SVG
 * - 상의 8종 + 하의(와이드진·슬랙스·플리츠/데님 스커트) + 겉옷 6종 + 신발 6종
 * - 머리 악세사리(볼캡·비니·베레모 등) + 손 소품(성경책·묵주·맥북·토트백·카메라·아이스라떼)
 * - 동반 반려동물(리트리버·말티즈·코기·고양이·애완 새) + 앉기(isSitting) 포즈 지원
 */
export default function CharacterAvatar({
  appearance,
  size = 56,
  variant = 'portrait',
  isMoving = false,
  isSitting = false,
  facingLeft = false,
  className = '',
}: CharacterAvatarProps) {
  const {
    hairStyle,
    hairColor,
    skinTone,
    outfitStyle = 'shirt',
    bottomStyle = 'wide-denim',
    outfitColor,
    outfitAccent,
    outerwear = 'none',
    shoes = 'loafers',
    handProp = 'none',
    pet = 'none',
    glasses,
    isPriest,
    isBishop,
    headAccessory = 'none',
    accessory,
  } = appearance;

  const isClergy = Boolean(isPriest || isBishop);
  const styledTop = TOP_STYLE_PALETTE[outfitStyle];
  const bodyFill = isBishop ? '#2E1065' : isPriest ? '#1C1917' : styledTop ? styledTop.fill : outfitColor;
  const bottomDef = BOTTOM_STYLE_PALETTE[bottomStyle] || BOTTOM_STYLE_PALETTE['wide-denim'];
  const pantsColor = isClergy ? '#0C0A09' : bottomDef.fill;
  const activeShoe = SHOE_PALETTE[shoes] || SHOE_PALETTE.loafers;

  const renderHeadAccessory = () => {
    if (headAccessory === 'pilgrim-hat') {
      return (
        <g>
          <ellipse cx="32" cy="14" rx="18" ry="4.2" fill="#FDE68A" stroke="#C88A2E" strokeWidth="1.4" />
          <path d="M21 14C21 7.5 25.5 5 32 5C38.5 5 43 7.5 43 14Z" fill="#FCD34D" stroke="#C88A2E" strokeWidth="1.4" />
          <path d="M21.5 12.2H42.5" stroke="#D9533F" strokeWidth="2.2" />
        </g>
      );
    }
    if (headAccessory === 'beret') {
      return (
        <g>
          <ellipse cx="30" cy="12.2" rx="13.5" ry="5.5" transform="rotate(-10 30 12.2)" fill="#9F1239" stroke="#881337" strokeWidth="1.2" />
          <path d="M28 6.8L29.5 4.8" stroke="#881337" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      );
    }
    if (headAccessory === 'ballcap') {
      return (
        <g>
          <path d="M19 16C19 9.5 24.5 6.5 32 6.5C39.5 6.5 45 9.5 45 16Z" fill="#1E3A8A" stroke="#0F172A" strokeWidth="1.1" />
          <path d="M24 15.5H49.5C49 18.2 44 19 37 18H24Z" fill="#1D4ED8" />
          <circle cx="32" cy="11.5" r="1.7" fill="#FEF08A" />
        </g>
      );
    }
    if (headAccessory === 'beanie') {
      return (
        <g>
          <path d="M18.5 17C18.5 9.5 24.5 6 32 6C39.5 6 45.5 9.5 45.5 17Z" fill="#57534E" stroke="#292524" strokeWidth="1.1" />
          <rect x="17.5" y="14.5" width="29" height="4.5" rx="2.2" fill="#44403C" />
        </g>
      );
    }
    if (headAccessory === 'halo') {
      return <ellipse cx="32" cy="6.2" rx="11" ry="3" fill="none" stroke="#EAB308" strokeWidth="2.4" />;
    }
    if (headAccessory === 'leaf') {
      return (
        <g>
          <path d="M32 11.5V6" stroke="#15803D" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="28.5" cy="6.2" rx="4.2" ry="2.3" transform="rotate(-24 28.5 6.2)" fill="#22C55E" />
          <ellipse cx="35.5" cy="6.2" rx="4.2" ry="2.3" transform="rotate(24 35.5 6.2)" fill="#4ADE80" />
        </g>
      );
    }
    if (headAccessory === 'headset') {
      return (
        <g>
          <path d="M17.5 26C17.5 14.5 23.8 9.5 32 9.5C40.2 9.5 46.5 14.5 46.5 26" stroke="#64748B" strokeWidth="2.6" fill="none" />
          <rect x="14.5" y="23" width="4.8" height="9" rx="2.4" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
          <rect x="44.7" y="23" width="4.8" height="9" rx="2.4" fill="#CBD5E1" stroke="#475569" strokeWidth="1" />
        </g>
      );
    }
    if (headAccessory === 'ribbon') {
      return (
        <g transform="translate(38, 9)">
          <path d="M5 5L0 1.5V8.5L5 5Z" fill="#E11D48" />
          <path d="M5 5L10 1.5V8.5L5 5Z" fill="#FB7185" />
          <circle cx="5" cy="5" r="2" fill="#FFF1F2" />
        </g>
      );
    }
    return null;
  };

  const renderBackHair = () => {
    if (hairStyle === 'long') {
      return (
        <path
          d="M17 26C17 15 24 10 32 10C40 10 47 15 47 26V44C47 46 44 47 42 46H22C20 47 17 46 17 44V26Z"
          fill={hairColor}
        />
      );
    }
    if (hairStyle === 'wavy') {
      return (
        <path
          d="M16 26C16 15 23 10 32 10C41 10 48 15 48 26C49 32 46 37 48 43C48 46 44 47 41 46H23C20 47 16 46 16 43C18 37 15 32 16 26Z"
          fill={hairColor}
        />
      );
    }
    if (hairStyle === 'bob') {
      return (
        <path
          d="M17 26C17 15 24 10 32 10C40 10 47 15 47 26V37C47 39 44 40 42 39H22C20 40 17 39 17 37V26Z"
          fill={hairColor}
        />
      );
    }
    if (hairStyle === 'ponytail') {
      return (
        <>
          <ellipse cx="46" cy="24" rx="6" ry="9" transform="rotate(18 46 24)" fill={hairColor} />
          <circle cx="43" cy="20" r="2.2" fill={outfitColor} />
        </>
      );
    }
    return null;
  };

  const renderFrontHair = () => {
    if (hairStyle === 'short' || hairStyle === 'priest') {
      return (
        <path
          d="M19 25C19 16 24.5 11.5 32 11.5C39.5 11.5 45 16 45 25C43 21.5 39 19.5 34.5 19.5C30 19.5 25 21 19 25Z"
          fill={hairColor}
        />
      );
    }
    if (hairStyle === 'parted') {
      return (
        <path
          d="M19 26C18.5 16.5 24 11.5 32 11.5C40 11.5 45.5 16.5 45 26C42.5 22 39 19 35 18.5C33.5 21 29.5 22.5 27.5 19C24 20 21 22.5 19 26Z"
          fill={hairColor}
        />
      );
    }
    if (hairStyle === 'spiky') {
      return (
        <path
          d="M19 25C18.5 16.5 24 11 32 11C40 11 45.5 16.5 45 25L41 20L36 22L32 18L27 22L23 20L19 25Z"
          fill={hairColor}
        />
      );
    }
    return (
      <path
        d="M19 26C19 16 24.5 11.5 32 11.5C39.5 11.5 45 16 45 26C42 22 38 20.5 32 20.5C26 20.5 22 22 19 26Z"
        fill={hairColor}
      />
    );
  };

  const getOuterwearColor = () => {
    if (outerwear === 'trench') return '#D6B98C';
    if (outerwear === 'blazer') return '#1E293B';
    if (outerwear === 'cardigan') return '#F5EFE6';
    if (outerwear === 'denim') return '#3B6EA5';
    if (outerwear === 'puffer-vest') return '#785A46';
    return bodyFill;
  };

  const renderOuterwearFullbody = () => {
    if (isPriest || outerwear === 'none') return null;

    if (outerwear === 'trench') {
      return (
        <g>
          <path d="M17.5 40H27.5V62.5H16.5L17.5 40Z" fill="#D6B98C" stroke="#A68658" strokeWidth="1" />
          <path d="M36.5 40H46.5L47.5 62.5H36.5V40Z" fill="#D6B98C" stroke="#A68658" strokeWidth="1" />
          <path d="M22 40L27.5 47.5L23.5 49.5L19 42Z" fill="#C2A06E" />
          <path d="M42 40L36.5 47.5L40.5 49.5L45 42Z" fill="#C2A06E" />
        </g>
      );
    }
    if (outerwear === 'blazer') {
      return (
        <g>
          <path d="M18 39.5H27.5V59.5H18V39.5Z" fill="#1E293B" stroke="#0F172A" strokeWidth="1" />
          <path d="M36.5 39.5H46V59.5H36.5V39.5Z" fill="#1E293B" stroke="#0F172A" strokeWidth="1" />
          <path d="M24 39.5L28 47L24.5 48.5L21 41Z" fill="#334155" />
          <path d="M40 39.5L36 47L39.5 48.5L43 41Z" fill="#334155" />
        </g>
      );
    }
    if (outerwear === 'cardigan') {
      return (
        <g>
          <path d="M18 39.5H27.5V60H18V39.5Z" fill="#F5EFE6" stroke="#D6C7B2" strokeWidth="1.2" />
          <path d="M36.5 39.5H46V60H36.5V39.5Z" fill="#F5EFE6" stroke="#D6C7B2" strokeWidth="1.2" />
          <circle cx="25" cy="48" r="1.1" fill="#A89078" />
          <circle cx="25" cy="54" r="1.1" fill="#A89078" />
        </g>
      );
    }
    if (outerwear === 'denim') {
      return (
        <g>
          <path d="M18 39.5H27.5V58.5H18V39.5Z" fill="#3B6EA5" stroke="#1E40AF" strokeWidth="1" />
          <path d="M36.5 39.5H46V58.5H36.5V39.5Z" fill="#3B6EA5" stroke="#1E40AF" strokeWidth="1" />
          <rect x="20" y="47" width="5" height="4.5" rx="0.8" fill="#6094C9" />
          <rect x="39" y="47" width="5" height="4.5" rx="0.8" fill="#6094C9" />
        </g>
      );
    }
    if (outerwear === 'puffer-vest') {
      return (
        <g>
          <rect x="19" y="39.5" width="9.5" height="19.5" rx="3" fill="#785A46" stroke="#4A3525" strokeWidth="1" />
          <rect x="35.5" y="39.5" width="9.5" height="19.5" rx="3" fill="#785A46" stroke="#4A3525" strokeWidth="1" />
          <line x1="19.5" y1="46" x2="28" y2="46" stroke="#5C4230" strokeWidth="1" />
          <line x1="19.5" y1="52.5" x2="28" y2="52.5" stroke="#5C4230" strokeWidth="1" />
          <line x1="36" y1="46" x2="44.5" y2="46" stroke="#5C4230" strokeWidth="1" />
          <line x1="36" y1="52.5" x2="44.5" y2="52.5" stroke="#5C4230" strokeWidth="1" />
        </g>
      );
    }
    return null;
  };

  const renderHandProp = () => {
    if (handProp === 'bible') {
      return (
        <g transform="translate(45, 45)">
          <rect x="0" y="0" width="12.5" height="15.5" rx="2.2" fill="#7C2D12" stroke="#451A03" strokeWidth="1.2" />
          <rect x="1.6" y="1.4" width="1.2" height="12.8" fill="#FDE68A" fillOpacity="0.4" />
          <path d="M7.2 4.2V11.2M4.7 6.8H9.7" stroke="#FCD34D" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    }
    if (handProp === 'rosary') {
      return (
        <g transform="translate(46, 46)">
          <ellipse cx="6" cy="5.5" rx="4.6" ry="5.5" fill="none" stroke="#F59E0B" strokeWidth="1.3" strokeDasharray="2 1.8" />
          <circle cx="6" cy="11.5" r="1.4" fill="#FDE047" />
          <path d="M6 12.8V17.2M4 14.5H8" stroke="#D97706" strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
    }
    if (handProp === 'laptop') {
      return (
        <g transform="translate(42, 46)">
          <rect x="1" y="0" width="14" height="9.5" rx="1.6" fill="#334155" stroke="#0F172A" strokeWidth="1" />
          <rect x="2.5" y="1.5" width="11" height="6.5" rx="0.8" fill="#BAE6FD" />
          <path d="M0 9.8H16L17 11.8H-1L0 9.8Z" fill="#94A3B8" />
        </g>
      );
    }
    if (handProp === 'coffee') {
      return (
        <g transform="translate(46, 48)">
          <path d="M2 3H10L9 13H3L2 3Z" fill="#FFFBEB" stroke="#92400E" strokeWidth="1.1" />
          <rect x="2.4" y="6.2" width="7.2" height="3.2" fill="#D97706" />
          <rect x="1" y="1.5" width="10" height="2" rx="1" fill="#78350F" />
        </g>
      );
    }
    if (handProp === 'iced-latte') {
      return (
        <g transform="translate(46, 46)">
          <line x1="6" y1="-2" x2="7.2" y2="5" stroke="#16A34A" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M2 4H10L9 15H3L2 4Z" fill="#E0F2FE" fillOpacity="0.85" stroke="#78350F" strokeWidth="1" />
          <path d="M2.6 8H9.4L8.8 14.5H3.2L2.6 8Z" fill="#C28B56" />
          <path d="M2 4C2 1.8 10 1.8 10 4Z" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="0.9" />
        </g>
      );
    }
    if (handProp === 'tote-bag') {
      return (
        <g transform="translate(44, 49)">
          <path d="M3 4C3 -1 11 -1 11 4" stroke="#A89078" strokeWidth="1.6" fill="none" />
          <rect x="1" y="4" width="12" height="13.5" rx="2" fill="#F5EFE6" stroke="#B8A389" strokeWidth="1.2" />
          <circle cx="7" cy="10.8" r="2.2" fill="#D9533F" fillOpacity="0.7" />
        </g>
      );
    }
    if (handProp === 'camera') {
      return (
        <g transform="translate(43, 48)">
          <rect x="1" y="3" width="14" height="9.5" rx="2.2" fill="#292524" stroke="#0C0A09" strokeWidth="1" />
          <rect x="1" y="3" width="14" height="3.5" rx="1.5" fill="#CBD5E1" />
          <circle cx="8" cy="8.2" r="3" fill="#475569" stroke="#E2E8F0" strokeWidth="1" />
          <circle cx="8" cy="8.2" r="1.2" fill="#38BDF8" />
        </g>
      );
    }
    if (handProp === 'candle') {
      return (
        <g transform="translate(48, 45)">
          <rect x="2.5" y="6" width="5" height="10" rx="1.2" fill="#FFFBEB" stroke="#D97706" strokeWidth="0.9" />
          <ellipse cx="5" cy="3.5" rx="2.5" ry="3.6" fill="#F59E0B" />
          <circle cx="5" cy="4.2" r="1.2" fill="#FEF08A" />
        </g>
      );
    }
    return null;
  };

  const renderCompanionPet = () => {
    if (pet === 'none') return null;

    if (pet === 'retriever') {
      return (
        <g transform="translate(55, 53)">
          <ellipse cx="11" cy="21" rx="8" ry="2.6" fill="#0F172A" fillOpacity="0.16" />
          <ellipse cx="11" cy="14" rx="8" ry="5.5" fill="#E6B15C" stroke="#B47B2B" strokeWidth="1" />
          <circle cx="6.5" cy="7.5" r="5.5" fill="#F0C171" stroke="#B47B2B" strokeWidth="1" />
          <ellipse cx="2.5" cy="8.5" rx="2" ry="3.8" fill="#C98D3B" />
          <ellipse cx="10.8" cy="8.5" rx="2" ry="3.8" fill="#C98D3B" />
          <circle cx="5" cy="7" r="1" fill="#1C1917" />
          <circle cx="8" cy="7" r="1" fill="#1C1917" />
          <ellipse cx="6.5" cy="9" rx="1.3" ry="0.9" fill="#292524" />
          <path d="M18.5 11.5C21 9.5 22 7 21 5.5" stroke="#E6B15C" strokeWidth="2.4" strokeLinecap="round" />
          <rect x="6" y="17.5" width="2.5" height="3.8" rx="1.2" fill="#D99B43" />
          <rect x="13" y="17.5" width="2.5" height="3.8" rx="1.2" fill="#D99B43" />
        </g>
      );
    }
    if (pet === 'maltese') {
      return (
        <g transform="translate(56, 55)">
          <ellipse cx="10" cy="19" rx="7" ry="2.4" fill="#0F172A" fillOpacity="0.15" />
          <ellipse cx="10" cy="13.5" rx="6.8" ry="4.8" fill="#FFFFFF" stroke="#D6D3D1" strokeWidth="1.1" />
          <circle cx="6.5" cy="7.5" r="5.2" fill="#FFFFFF" stroke="#D6D3D1" strokeWidth="1.1" />
          <ellipse cx="2.6" cy="8.5" rx="1.8" ry="3.2" fill="#F5F5F4" stroke="#D6D3D1" strokeWidth="0.9" />
          <ellipse cx="10.4" cy="8.5" rx="1.8" ry="3.2" fill="#F5F5F4" stroke="#D6D3D1" strokeWidth="0.9" />
          <circle cx="5" cy="7.2" r="1" fill="#1C1917" />
          <circle cx="8" cy="7.2" r="1" fill="#1C1917" />
          <circle cx="6.5" cy="9" r="1" fill="#1C1917" />
          <path d="M3.5 11.5H10" stroke="#F43F5E" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="6" y="16.5" width="2.2" height="3" rx="1" fill="#E7E5E4" />
          <rect x="12" y="16.5" width="2.2" height="3" rx="1" fill="#E7E5E4" />
        </g>
      );
    }
    if (pet === 'corgi') {
      return (
        <g transform="translate(55, 54)">
          <ellipse cx="11" cy="20" rx="8" ry="2.4" fill="#0F172A" fillOpacity="0.16" />
          <ellipse cx="11" cy="14" rx="8.2" ry="4.8" fill="#EA903C" stroke="#B45309" strokeWidth="1" />
          <ellipse cx="10" cy="15.8" rx="6" ry="2.6" fill="#FFFFFF" />
          <circle cx="6.2" cy="8" r="5.2" fill="#EA903C" stroke="#B45309" strokeWidth="1" />
          <path d="M3 4.5L1.2 0L6 2.5Z" fill="#EA903C" stroke="#B45309" strokeWidth="0.9" />
          <path d="M9.5 4.5L11.2 0L6.5 2.5Z" fill="#EA903C" stroke="#B45309" strokeWidth="0.9" />
          <ellipse cx="6.2" cy="9.8" rx="3" ry="2.2" fill="#FFFFFF" />
          <circle cx="4.8" cy="7.4" r="0.95" fill="#1C1917" />
          <circle cx="7.8" cy="7.4" r="0.95" fill="#1C1917" />
          <circle cx="6.2" cy="9.2" r="1" fill="#1C1917" />
          <rect x="6" y="17" width="2.4" height="3.2" rx="1" fill="#FFFFFF" />
          <rect x="13" y="17" width="2.4" height="3.2" rx="1" fill="#FFFFFF" />
        </g>
      );
    }
    if (pet === 'cat') {
      return (
        <g transform="translate(56, 55)">
          <ellipse cx="10" cy="19" rx="6.8" ry="2.3" fill="#0F172A" fillOpacity="0.15" />
          <ellipse cx="10" cy="13.8" rx="6.2" ry="4.6" fill="#FDBA74" stroke="#C2410C" strokeWidth="1" />
          <circle cx="6.5" cy="7.5" r="4.8" fill="#FED7AA" stroke="#C2410C" strokeWidth="1" />
          <path d="M3 4.5L2.2 0.8L6 3.2Z" fill="#FDBA74" stroke="#C2410C" strokeWidth="0.9" />
          <path d="M10 4.5L10.8 0.8L7 3.2Z" fill="#FDBA74" stroke="#C2410C" strokeWidth="0.9" />
          <circle cx="5" cy="7.4" r="0.9" fill="#1C1917" />
          <circle cx="8" cy="7.4" r="0.9" fill="#1C1917" />
          <circle cx="6.5" cy="8.9" r="0.7" fill="#FB7185" />
          <path d="M16 13C19 11 20 7.5 18 5.5" stroke="#FDBA74" strokeWidth="2.1" strokeLinecap="round" />
        </g>
      );
    }
    if (pet === 'bird') {
      return (
        <g transform="translate(56, 30)">
          <ellipse cx="9" cy="11" rx="6.2" ry="5" fill="#FDE047" stroke="#CA8A04" strokeWidth="1" />
          <ellipse cx="10.5" cy="11.5" rx="3.4" ry="2.4" fill="#38BDF8" />
          <circle cx="6.2" cy="9.2" r="1.1" fill="#1C1917" />
          <path d="M2.8 10L0.5 11.2L3 12.2Z" fill="#F97316" />
          <path d="M15 11L19.5 9.2L17.8 13.5Z" fill="#0EA5E9" />
        </g>
      );
    }
    return null;
  };

  const renderCornerBadge = () => {
    if (accessory === 'cross') {
      return (
        <g transform="translate(47, 7)">
          <circle cx="5" cy="5" r="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
          <path d="M5 1.8V8.2M2.5 4.2H7.5" stroke="#B45309" strokeWidth="1.7" strokeLinecap="round" />
        </g>
      );
    }
    if (accessory === 'compass') {
      return (
        <g transform="translate(47, 7)">
          <circle cx="5" cy="5" r="6" fill="#DBEAFE" stroke="#2563EB" strokeWidth="1.2" />
          <path d="M5 1.8L6.5 5L5 8.2L3.5 5L5 1.8Z" fill="#2563EB" />
        </g>
      );
    }
    if (accessory === 'star') {
      return (
        <g transform="translate(47, 7)">
          <circle cx="5" cy="5" r="6" fill="#FEF3C7" stroke="#D97706" strokeWidth="1.2" />
          <circle cx="5" cy="5" r="2.2" fill="#D97706" />
        </g>
      );
    }
    if (accessory === 'note') {
      return (
        <g transform="translate(47, 7)">
          <circle cx="5" cy="5" r="6" fill="#FFE4E6" stroke="#F45D48" strokeWidth="1.2" />
          <circle cx="4.2" cy="6.8" r="1.5" fill="#F45D48" />
          <path d="M5.5 6.8V2.5L8 3.3" stroke="#F45D48" strokeWidth="1.4" strokeLinecap="round" />
        </g>
      );
    }
    if (accessory === 'camera') {
      return (
        <g transform="translate(47, 7)">
          <circle cx="5" cy="5" r="6" fill="#EDE9FE" stroke="#7C3AED" strokeWidth="1.2" />
          <rect x="2" y="3.2" width="6" height="4" rx="1" fill="#7C3AED" />
          <circle cx="5" cy="5.2" r="1.1" fill="#FFFFFF" />
        </g>
      );
    }
    return null;
  };

  if (variant === 'fullbody') {
    const hasPet = pet !== 'none';
    const vbWidth = hasPet ? 84 : 64;
    const width = hasPet ? Math.round(size * 1.28) : size;
    const height = Math.round(size * 1.24);
    const armFill = !isClergy && outerwear !== 'none' && outerwear !== 'puffer-vest' ? getOuterwearColor() : bodyFill;

    return (
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${vbWidth} 80`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={{
          transform: facingLeft ? 'scaleX(-1)' : undefined,
        }}
      >
        {/* Ground Shadow (wider cushion shadow when sitting) */}
        <ellipse
          cx="32"
          cy="74"
          rx={isSitting ? 19 : 16.5}
          ry={isSitting ? 5.5 : 4.6}
          fill="#1C1917"
          fillOpacity="0.18"
        />

        {/* Cute wooden stool/cushion hint when sitting */}
        {isSitting && (
          <rect x="17" y="61" width="30" height="8" rx="4" fill="#A67247" stroke="#5C3A21" strokeWidth="1.4" />
        )}

        <g
          className={isMoving ? 'animate-char-walk' : isSitting ? '' : 'animate-char-idle'}
          transform={isSitting ? 'translate(0, 6)' : undefined}
        >
          {/* Legs / Skirt & Shoes */}
          {isSitting ? (
            <>
              {/* Seated bent knees forward */}
              <rect x="20" y="55" width="10" height="7.5" rx="3.5" fill={pantsColor} />
              <rect x="34" y="55" width="10" height="7.5" rx="3.5" fill={pantsColor} />
              <ellipse cx="23.5" cy="64" rx="5.2" ry="3" fill={activeShoe.main} stroke="#1C1917" strokeWidth="0.7" />
              <ellipse cx="40.5" cy="64" rx="5.2" ry="3" fill={activeShoe.main} stroke="#1C1917" strokeWidth="0.7" />
            </>
          ) : (
            <>
              {bottomDef.isSkirt && !isPriest ? (
                <>
                  {/* Bare calves & skirt */}
                  <rect x="24" y="61" width="4.5" height="7.5" rx="2" fill={skinTone} />
                  <rect x="35.5" y="61" width="4.5" height="7.5" rx="2" fill={skinTone} />
                  <ellipse cx="26.2" cy="69.4" rx="4.8" ry="2.8" fill={activeShoe.main} stroke="#1C1917" strokeWidth="0.7" />
                  <ellipse cx="37.8" cy="69.4" rx="4.8" ry="2.8" fill={activeShoe.main} stroke="#1C1917" strokeWidth="0.7" />
                  <path d="M19 54H45L48.5 64.5H15.5L19 54Z" fill={pantsColor} stroke={bottomDef.trim} strokeWidth="1" />
                  <line x1="25" y1="55" x2="23" y2="64" stroke={bottomDef.trim} strokeWidth="0.9" />
                  <line x1="32" y1="55" x2="32" y2="64" stroke={bottomDef.trim} strokeWidth="0.9" />
                  <line x1="39" y1="55" x2="41" y2="64" stroke={bottomDef.trim} strokeWidth="0.9" />
                </>
              ) : (
                <>
                  <g className={isMoving ? 'animate-leg-l' : ''}>
                    <rect x="21.5" y="55" width="8.5" height="13.5" rx="3.2" fill={pantsColor} />
                    <ellipse cx="25.8" cy="69.4" rx="4.8" ry="2.8" fill={activeShoe.main} stroke="#1C1917" strokeWidth="0.7" />
                    <path d="M21.8 70.6H29.8" stroke={activeShoe.sole} strokeWidth="1.2" strokeLinecap="round" />
                  </g>
                  <g className={isMoving ? 'animate-leg-r' : ''}>
                    <rect x="34" y="55" width="8.5" height="13.5" rx="3.2" fill={pantsColor} />
                    <ellipse cx="38.2" cy="69.4" rx="4.8" ry="2.8" fill={activeShoe.main} stroke="#1C1917" strokeWidth="0.7" />
                    <path d="M34.2 70.6H42.2" stroke={activeShoe.sole} strokeWidth="1.2" strokeLinecap="round" />
                  </g>
                </>
              )}
            </>
          )}

          {/* Back Hair */}
          {renderBackHair()}

          {/* Arms */}
          <rect x="14.5" y="42" width="6.2" height="14" rx="3.1" transform="rotate(12 14.5 42)" fill={armFill} />
          <circle cx="15.5" cy="55.5" r="2.7" fill={skinTone} />

          <rect x="43.3" y="42" width="6.2" height="14" rx="3.1" transform="rotate(-12 43.3 42)" fill={armFill} />
          <circle cx="48.5" cy="55.5" r="2.7" fill={skinTone} />

          {/* Torso / Outfit */}
          {isBishop ? (
            <>
              {/* Bishop Cassock with Royal Purple Fascia & Golden Pectoral Cross */}
              <path
                d="M19 42C19 39.5 22 38 32 38C42 38 45 39.5 45 42L47 64H17L19 42Z"
                fill="#1E1B2E"
                stroke="#581C87"
                strokeWidth="1.2"
              />
              {/* Royal purple fascia (waistband) */}
              <rect x="18" y="53" width="28" height="4.8" rx="1.4" fill="#9333EA" />
              {/* Purple piped front trim */}
              <line x1="32" y1="43" x2="32" y2="63" stroke="#A855F7" strokeWidth="1.4" />
              {/* Roman Collar */}
              <rect x="27" y="38.5" width="10" height="4.8" rx="1.5" fill="#18181B" />
              <rect x="29.6" y="39.4" width="4.8" height="3" rx="0.8" fill="#FFFFFF" />
              {/* Gold Pectoral Cross & Cord */}
              <path d="M27.5 41.5L32 48L36.5 41.5" fill="none" stroke="#FACC15" strokeWidth="1.1" />
              <path d="M32 47.5V52.5M29.8 49.5H34.2" stroke="#FACC15" strokeWidth="1.7" strokeLinecap="round" />
            </>
          ) : isPriest ? (
            <>
              <path
                d="M19 42C19 39.5 22 38 32 38C42 38 45 39.5 45 42L47 64H17L19 42Z"
                fill="#1C1917"
                stroke="#0C0A09"
                strokeWidth="1.2"
              />
              <rect x="27" y="38.5" width="10" height="4.8" rx="1.5" fill="#0C0A09" />
              <rect x="29.6" y="39.4" width="4.8" height="3" rx="0.8" fill="#FFFFFF" />
              <path d="M24 41L25.5 62" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
              <path d="M40 41L38.5 62" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
            </>
          ) : (
            <>
              <rect
                x="19"
                y="39"
                width="26"
                height="19.5"
                rx="7.5"
                fill={bodyFill}
                stroke={styledTop?.trim || 'rgba(28, 25, 23, 0.14)'}
                strokeWidth="1"
              />
              {styledTop?.stripe && (
                <>
                  <line x1="20" y1="46" x2="44" y2="46" stroke={styledTop.stripe} strokeWidth="2.4" />
                  <line x1="20" y1="52" x2="44" y2="52" stroke={styledTop.stripe} strokeWidth="2.4" />
                </>
              )}
              {(outfitStyle === 'shirt' || outfitStyle === 'oxford-crop' || outfitStyle === 'sage-polo') && (
                <path
                  d="M27.5 40.5L32 44.5L36.5 40.5"
                  fill="none"
                  stroke="rgba(15, 23, 42, 0.28)"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
              {(outfitStyle === 'hoodie' || outfitStyle === 'butter-hoodie') && (
                <>
                  <line x1="29.5" y1="43" x2="29.5" y2="49" stroke="#78716C" strokeWidth="1.3" strokeLinecap="round" />
                  <line x1="34.5" y1="43" x2="34.5" y2="49" stroke="#78716C" strokeWidth="1.3" strokeLinecap="round" />
                </>
              )}
              {renderOuterwearFullbody()}
            </>
          )}

          {/* Neck, Ears, Head (clean natural face with no white mask/border) */}
          <rect x="28.5" y="34" width="7" height="6" rx="3" fill={skinTone} />
          <circle cx="19.5" cy="26.5" r="3" fill={skinTone} />
          <circle cx="44.5" cy="26.5" r="3" fill={skinTone} />
          <circle cx="32" cy="25" r="12.6" fill={skinTone} />

          {/* Face */}
          <ellipse cx="24.5" cy="29" rx="2.1" ry="1.1" fill="#FDA4AF" fillOpacity="0.45" />
          <ellipse cx="39.5" cy="29" rx="2.1" ry="1.1" fill="#FDA4AF" fillOpacity="0.45" />
          <circle cx="27" cy="25.8" r="1.8" fill="#1C1917" />
          <circle cx="37" cy="25.8" r="1.8" fill="#1C1917" />
          <circle cx="27.5" cy="25.2" r="0.6" fill="#FFFFFF" />
          <circle cx="37.5" cy="25.2" r="0.6" fill="#FFFFFF" />
          <path
            d="M28.8 30.8C30 32.4 34 32.4 35.2 30.8"
            fill="none"
            stroke="#7C2D12"
            strokeWidth="1.5"
            strokeLinecap="round"
          />

          {glasses && (
            <g stroke="#334155" strokeWidth="1.4" fill="none">
              <circle cx="27" cy="26" r="3.6" />
              <circle cx="37" cy="26" r="3.6" />
              <line x1="30.6" y1="26" x2="33.4" y2="26" />
            </g>
          )}

          <g transform="translate(0, -1.5)">{renderFrontHair()}</g>
          {/* Royal Purple Bishop Zucchetto (주교관) */}
          {isBishop && (
            <path
              d="M23.5 14.2C24.5 9.8 28 8.2 32 8.2C36 8.2 39.5 9.8 40.5 14.2Z"
              fill="#9333EA"
              stroke="#6B21A8"
              strokeWidth="1.1"
            />
          )}
          {renderHeadAccessory()}
          {renderHandProp()}
          {renderCornerBadge()}
        </g>

        {/* Companion Pet */}
        <g className={isMoving ? 'animate-char-walk' : 'animate-char-idle'}>
          {renderCompanionPet()}
        </g>
      </svg>
    );
  }

  // Portrait variant
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      <circle cx="32" cy="32" r="30" fill="#FFFDF9" />
      <circle cx="32" cy="32" r="27" fill={outfitAccent} fillOpacity="0.45" />

      {renderBackHair()}
      <path d="M15 58C15 46.5 22 41 32 41C42 41 49 46.5 49 58" fill={bodyFill} />

      {isBishop ? (
        <>
          <rect x="27" y="40.5" width="10" height="5" rx="1.5" fill="#18181B" />
          <rect x="29.5" y="41.5" width="5" height="3.2" rx="0.8" fill="#FFFFFF" />
          <path d="M26 43L32 50L38 43" fill="none" stroke="#FACC15" strokeWidth="1.2" />
          <path d="M32 49.5V55M29.5 51.8H34.5" stroke="#FACC15" strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : isPriest ? (
        <>
          <rect x="27" y="40.5" width="10" height="5" rx="1.5" fill="#0C0A09" />
          <rect x="29.5" y="41.5" width="5" height="3.2" rx="0.8" fill="#FFFFFF" />
          <path d="M23 43L26 57" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M41 43L38 57" stroke="#D97706" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path
            d="M27.5 42.5L32 46.5L36.5 42.5"
            fill="none"
            stroke="rgba(15, 23, 42, 0.25)"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {outerwear !== 'none' && (
            <>
              <path d="M16 58C16 48 21 43 27 42V58H16Z" fill={getOuterwearColor()} />
              <path d="M48 58C48 48 43 43 37 42V58H48Z" fill={getOuterwearColor()} />
            </>
          )}
        </>
      )}

      <rect x="28.5" y="36" width="7" height="6" rx="3" fill={skinTone} />
      <circle cx="19.5" cy="28" r="3" fill={skinTone} />
      <circle cx="44.5" cy="28" r="3" fill={skinTone} />
      <circle cx="32" cy="26.5" r="12.5" fill={skinTone} />
      <ellipse cx="24.5" cy="30.5" rx="2.3" ry="1.3" fill="#FDA4AF" fillOpacity="0.55" />
      <ellipse cx="39.5" cy="30.5" rx="2.3" ry="1.3" fill="#FDA4AF" fillOpacity="0.55" />
      <circle cx="27" cy="27.5" r="1.7" fill="#1C1917" />
      <circle cx="37" cy="27.5" r="1.7" fill="#1C1917" />
      <circle cx="27.5" cy="26.9" r="0.55" fill="#FFFFFF" />
      <circle cx="37.5" cy="26.9" r="0.55" fill="#FFFFFF" />
      <path d="M28.5 32.5C29.7 34.1 34.3 34.1 35.5 32.5" stroke="#7C2D12" strokeWidth="1.6" strokeLinecap="round" />

      {glasses && (
        <g stroke="#334155" strokeWidth="1.4" fill="none">
          <circle cx="27" cy="27.5" r="3.6" />
          <circle cx="37" cy="27.5" r="3.6" />
          <line x1="30.6" y1="27.5" x2="33.4" y2="27.5" />
        </g>
      )}

      {renderFrontHair()}
      {isBishop && (
        <path
          d="M23.5 15.8C24.5 11.4 28 9.8 32 9.8C36 9.8 39.5 11.4 40.5 15.8Z"
          fill="#9333EA"
          stroke="#6B21A8"
          strokeWidth="1.1"
        />
      )}
      <g transform="translate(0, 1.5)">{renderHeadAccessory()}</g>
      {renderCornerBadge()}
    </svg>
  );
}
