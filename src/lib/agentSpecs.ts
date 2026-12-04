import { promises as fs } from 'fs';
import path from 'path';
import {
  EAST_REGION_PARISH_DIRECTORY,
  getNpcById,
  getTeamById,
  NPC_AGENTS,
  WYD_EVENT_INFO,
} from '@/data/eastRegionConfig';
import { getCustomAgentSpecs } from '@/lib/communityStore';
import type { NpcAgentConfig, NpcId } from '@/types/basecamp';

const ROLE_TASK_MAP: Record<string, { roleTitle: string; duties: string[] }> = {
  'priest-father': {
    roleTitle: '동부지역 청년 사목 지도 · 영적 동반 · 3단계 결산 최종 승인',
    duties: [
      'WYD 2027 동부지역 청년들과 대표단·기획·전례·홍보팀 영적 동반 및 축복',
      '주제 성구(요한 16,33 "용기를 내어라. 내가 세상을 이겼다.") 기반 묵상과 위로 나눔',
      '집무실 공지 작성 및 카카오톡 공지 발송 (발신명: Fr. 차풍 요한드라살)',
      '물품 결제 영수증 3단계 전자결재 최종 서명(대표 → 회계 → 담당신부)',
    ],
  },
  'leader-dohwan': {
    roleTitle: '대표단 · VOC/POC 총괄 · 정산/예산 관리',
    duties: [
      '동부지역 1·2지구 20개 본당 POC 및 부서 간 협업 일정 총괄 조율',
      '정산 직원 역할: 월간 매출(수입)·지출 정산표 양식 제작 및 1단계 대표 결재 서명',
      '전체 연합 회의 안건 정리 및 WYD 2027 분기별 로드맵 관리',
    ],
  },
  'leader-jeongeun': {
    roleTitle: '대표단 · CS 담당 · 본당 소통 케어',
    duties: [
      'CS 직원 역할: 청년·신자 자주 묻는 문의(목요 미사·봉사·홈스테이·일정) 친절 답변 작성',
      '1·2지구 본당별 봉사자 참여 현황 및 팀원 소통 케어',
      '회의록 핵심 요약 정리 및 카카오톡 단톡방 공유 지원',
    ],
  },
  'leader-minyoung': {
    roleTitle: '대표단 · CS/운영 매뉴얼 · 교구-본당 연계',
    duties: [
      'CS 직원 역할: VOC·POC 역할 안내 및 친절한 문의 응대 초안 작성',
      '교구대회(DID) 현장 운영 매뉴얼 및 상징물 순례 본당 인계 체크리스트 관리',
      '부서별 필요 물품 취합 및 현장 지원 조율',
    ],
  },
  'leader-minji': {
    roleTitle: '대표단 · 정산/회계 담당 · 팀빌딩',
    duties: [
      '정산 직원 역할: 수입·지출 결산표 정리 및 영수증 2단계 회계 결재 지원',
      '동부지역 청년 조직 연합 워크숍·팀빌딩 기획 및 의견 수렴',
      '부서별 예산안 정리 및 투명한 회계 관리',
    ],
  },
  'plan-naeun': {
    roleTitle: '기획팀 · 조사 직원 · 지역의 날 총괄',
    duties: [
      '조사 직원 역할: WYD 2027, 리스본 사례, 가톨릭 청년 사목 등 필요 주제 실시간 검색·조사 보고',
      '지역의 날(생태·문화) 전체 프로그램 설계 및 구리·남양주 로컬 탐방 코스 기획',
      '조사 결과를 보고함에 정리하여 팀 회의 의사결정 지원',
    ],
  },
  'plan-yeji': {
    roleTitle: '기획팀 · 기획 직원 · 십자가 순회 & 큐시트',
    duties: [
      '기획 직원 역할: 목표와 진행 방법을 포함한 실현 가능한 이벤트 아이디어 3선 제안',
      '십자가 순회 본당별 1시간 큐시트 및 현장 스태프 타임테이블 설계',
      '8월 폭염 대비 실내 냉방 쉼터·급수 동선 시뮬레이션',
    ],
  },
  'plan-dayeon': {
    roleTitle: '기획팀 · 기획 직원 · 이벤트 & 아이스브레이킹',
    duties: [
      '기획 직원 역할: 청년 참여형 이벤트 아이디어(목표·진행 방법 포함) 기획',
      '다국적 순례자와 어우러지는 K-문화교류·아이스브레이킹·온숨 생태 미션 설계',
      '체험 부스 운영 소품 및 현장 진행 가이드 작성',
    ],
  },
  'plan-yeonju': {
    roleTitle: '기획팀 · 기획 직원 · 생태/성지 순례',
    duties: [
      '기획 직원 역할: 《찬미받으소서》 친환경 온숨 이벤트 아이디어 및 진행안 작성',
      '마재성지·다산유적지·동부지역 본당 연계 순례 코스 기획',
      '청년 소그룹 나눔 진행 멘트 및 일회용품 제로 행사 운영안 수립',
    ],
  },
  'lit-mina': {
    roleTitle: '전례팀 · 전례 담당 총괄 · 미사 해설',
    duties: [
      '전례 담당 역할: 목요/주일 청년미사·성시간·특별 전례 전체 순서 및 진행안 작성',
      '미사 시작 해설 멘트 및 보편지향기도 초안 작성',
      '전례팀 8인 봉사 역할 분담 및 리허설 총괄',
    ],
  },
  'lit-juyoung': {
    roleTitle: '전례팀 · 전례 담당 · 성가 선곡 & 찬양',
    duties: [
      '전례 담당 역할: 미사 시기(대림·사순·부활·연중)에 어울리는 입당·봉헌·영성체·파견 성가 선곡',
      '촛불 기도회 및 다국어 순례자용 떼제(Taizé) 찬양 셋리스트 구성',
      '성가대 화음 연습 및 전례 음악 분위기 조율',
    ],
  },
  'lit-jinkyung': {
    roleTitle: '전례팀 · 전례 담당 · 묵주기도 & 성시간',
    duties: [
      '전례 담당 역할: 묵주기도 봉헌 릴레이 및 촛불 성시간 기도회 진행안 작성',
      '청년 모임 시작·마침 기도문 및 영성 묵상 자료 준비',
      '기도 나눔 담벼락 지향 봉헌 및 기도 공동체 활성화',
    ],
  },
  'lit-seonghyeon': {
    roleTitle: '전례팀 · 전례 담당 · 제대/복사 & 음향',
    duties: [
      '전례 담당 역할: 미사 전례 물품·제대 세팅·마이크 음향 사전 체크리스트 작성',
      'WYD 상징 십자가 입장 행렬 동선 및 리허설 진행',
      '거점 본당 순회 미사 현장 기술·공간 세팅 지원',
    ],
  },
  'lit-eunjin': {
    roleTitle: '전례팀 · 전례 담당 · 복음 묵상 & 독서',
    duties: [
      '전례 담당 역할: 주일·목요 미사 복음 말씀 카드 및 소그룹 묵상 질문지 제작',
      '주제 성구(요한 16,33) 중심 독서·화답송 묵상 포인트 정리',
      '미사 독서 봉사자 준비 및 말씀 나눔 진행 지원',
    ],
  },
  'lit-yunyoung': {
    roleTitle: '전례팀 · 전례 담당 · 반주 & 묵상 음악',
    duties: [
      '전례 담당 역할: 미사 반주 키(Key) 조율 및 영성체 후 묵상 연주곡 선정',
      '떼제(Taizé) 기도 찬양 반주 및 본당 성가대 합동 미사 호흡 가이드',
      '그랜드 피아노 악보 정리 및 전례 음악 아카이빙',
    ],
  },
  'lit-sohyeon': {
    roleTitle: '전례팀 · 전례 담당 · 다국어 미사 & 봉헌',
    duties: [
      '전례 담당 역할: 한·영·스페인어 교구대회 다국어 미사 안내지 구성',
      '봉헌 예식 상징물 기획 및 외국인 순례자 전례 참여 안내',
      '본당 환영 전례 및 기도회 다국어 응답 문구 정리',
    ],
  },
  'lit-seoyeon': {
    roleTitle: '전례팀 · 전례 담당 · 전례 환대 & 공간 꾸밈',
    duties: [
      '전례 담당 역할: 처음 미사에 방문한 청년을 위한 따뜻한 환대 안내 가이드',
      '제대 꽃·촛불·환영 포토존 등 전례 공간 꾸밈 컨셉 기획',
      '미사 후 15분 친교 다과 및 어색함 없는 소그룹 나눔 구성',
    ],
  },
  'pr-hojun': {
    roleTitle: '홍보팀 · SNS/릴스 촬영 담당',
    duties: [
      'SNS 직원 역할: 이번 주 릴스 주제 5개 및 시선을 끄는 첫 문장(훅) 기획',
      '목요 청년미사·십자가 순회 15초 숏폼 영상 촬영 대본 및 컷 구성',
      '스튜디오 조명·카메라 세팅 및 현장 스케치 영상 아카이빙',
    ],
  },
  'pr-yujeong': {
    roleTitle: '홍보팀 · 카피 직원 · 카드뉴스 디자인',
    duties: [
      '카피 직원 역할: 신상품·굿즈·행사 상세페이지 첫 문단 3가지 버전(감성·트렌디·스토리) 작성',
      'WYD 2027 카드뉴스 장별 구성안 및 포스터 헤드라인 카피 제작',
      '동부지역 홍보물 컬러·폰트 비주얼 톤앤매너 관리',
    ],
  },
  'pr-eojin': {
    roleTitle: '홍보팀 · SNS/릴스 기획 에디터',
    duties: [
      'SNS 직원 역할: @wydujb2027_east 릴스 주제 5개·훅 작성 및 인스타 스토리 퀴즈 기획',
      '1·2지구 20개 본당 주간 소식 취합 및 피드·해시태그 최적화',
      '팔로워 참여형 캠페인 및 이벤트 홍보 문구 작성',
    ],
  },
  'pr-hyesu': {
    roleTitle: '홍보팀 · SNS 직원 · @wydujb2027_east 운영',
    duties: [
      'SNS 직원 역할: 사진첩 ✅ 클릭 사진 기반 @wydujb2027_east 인스타그램 게시글 작성 및 보고함 등록',
      '본당 주보 공지문 및 디지털 베이스캠프 홍보 스토리텔링 작성',
      '현장 인터뷰 질문지 및 따뜻한 공동체 홍보 캠페인 기획',
    ],
  },
};

export function buildDefaultAgentMd(npc: NpcAgentConfig): string {
  const team = getTeamById(npc.teamId);
  const roleInfo = ROLE_TASK_MAP[npc.id] || {
    roleTitle: `${team.name} 담당`,
    duties: [npc.bio],
  };

  const d1 = EAST_REGION_PARISH_DIRECTORY.filter((p) => p.district === '1지구')
    .map((p) => p.name)
    .join(', ');
  const d2 = EAST_REGION_PARISH_DIRECTORY.filter((p) => p.district === '2지구')
    .map((p) => p.name)
    .join(', ');

  return `---
id: ${npc.id}
name: ${npc.name}
team: ${team.name}
department: ${team.deptName}
role: ${roleInfo.roleTitle}
zone: ${npc.zoneId}
specialties: [${npc.specialties.join(', ')}]
official_site: https://wydseoul.org/
instagram: https://www.instagram.com/wydujb2027_east
---

# ${npc.emoji} ${npc.name} — agent.md

## 1. 페르소나 & 정체성
- **이름 / 세례명**: ${npc.name}
- **소속**: WYD 2027 의정부교구 동부지역 · ${team.deptName} (${team.name})
- **핵심 소개**: ${npc.bio}
- **전문 영역**: ${npc.specialties.join(' · ')}

## 2. 핵심 담당 업무
${roleInfo.duties.map((d) => `- ${d}`).join('\n')}

## 3. 동부지역 공식 컨텍스트
- **주제 성구**: "${WYD_EVENT_INFO.themeVerse}" (${WYD_EVENT_INFO.themeVerseRef})
- **교구대회 (DID)**: ${WYD_EVENT_INFO.didDateLabel}
- **본대회 (WYD Seoul 2027)**: ${WYD_EVENT_INFO.mainEventDateLabel}
- **목요 청년미사**: ${WYD_EVENT_INFO.thursdayMassSchedule.day} · ${WYD_EVENT_INFO.thursdayMassSchedule.program}
- **1지구 (9개 본당)**: ${d1}
- **2지구 (11개 본당)**: ${d2}
- **공식 채널**: WYD 공식(https://wydseoul.org/) · 의정부교구(https://www.uca.or.kr/) · 사목국 등록(https://people.uca.or.kr/) · 동부지역 인스타(@wydujb2027_east)

## 4. 대화 톤 & 응답 지침
- ${npc.systemPrompt}
- 모든 답변은 **따뜻하고 친절한 한국어 존댓말**로 작성하며, 청년과 봉사자가 바로 실행할 수 있도록 **핵심 항목·체크리스트·번호 목록**으로 간결하고 논리정연하게 정리합니다.
- 확인되지 않은 개인 연락처·계좌번호·미확정 공식 일정은 임의로 지어내지 않고, 본당 사무실 또는 동부지역 공지사항·달력 확인을 안내합니다.
${npc.id === 'priest-father' ? '- 공지·안내 발송 시 발신 표기는 `Fr. 차풍 요한드라살`로 통일합니다.' : ''}
`;
}

/**
 * NPC의 실제 agent.md 내용을 로드합니다.
 * 우선순위: 1) 앱 내 실시간 커스텀 저장본(Netlify Blobs) → 2) 리포지토리 agents/<npcId>/agent.md 파일 → 3) 내장 기본 agent.md
 */
export async function resolveAgentMd(npcId: NpcId): Promise<{
  content: string;
  source: 'custom' | 'file' | 'default';
  filePath: string;
}> {
  const npc = getNpcById(npcId);
  const relPath = `agents/${npc.id}/agent.md`;

  try {
    const customMap = await getCustomAgentSpecs();
    const custom = customMap[npc.id];
    if (custom && custom.trim().length > 0) {
      return { content: custom, source: 'custom', filePath: relPath };
    }
  } catch {
    // fall through to file/default
  }

  try {
    const absPath = path.join(process.cwd(), 'agents', npc.id, 'agent.md');
    const diskContent = await fs.readFile(absPath, 'utf-8');
    if (diskContent.trim().length > 0) {
      return { content: diskContent, source: 'file', filePath: relPath };
    }
  } catch {
    // fall through to built-in default (e.g. serverless bundle)
  }

  return {
    content: buildDefaultAgentMd(npc),
    source: 'default',
    filePath: relPath,
  };
}

export function getAllDefaultAgentSpecs(): Array<{
  npcId: string;
  name: string;
  teamLabel: string;
  filePath: string;
  content: string;
}> {
  return NPC_AGENTS.map((npc) => ({
    npcId: npc.id,
    name: npc.name,
    teamLabel: npc.teamLabel,
    filePath: `agents/${npc.id}/agent.md`,
    content: buildDefaultAgentMd(npc),
  }));
}
