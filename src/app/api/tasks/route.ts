import { NextResponse } from 'next/server';
import {
  getExpenseApprovals,
  getTaskReports,
  saveExpenseApprovals,
  savePhotoBinary,
  saveTaskReports,
} from '@/lib/communityStore';
import type { TeamGroupId } from '@/types/basecamp';
import type {
  ExpenseApprovalItem,
  TaskOrderType,
  TaskReportItem,
} from '@/types/community';

export const dynamic = 'force-dynamic';

const EAST_INSTAGRAM_URL = 'https://www.instagram.com/wydujb2027_east';

function formatNow(): string {
  const d = new Date();
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(
    d.getDate()
  ).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(
    d.getMinutes()
  ).padStart(2, '0')}`;
}

function getMonthLabel(): string {
  const d = new Date();
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월`;
}

function parseDataUrl(dataUrl: string): { buffer: Uint8Array; contentType: string } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return null;
  const contentType = match[1];
  const buffer = Uint8Array.from(Buffer.from(match[2], 'base64'));
  return { buffer, contentType };
}

async function fetchQuickWebContext(query: string): Promise<string> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3200);
    const url = `https://ko.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(
      query
    )}&utf8=&format=json&srlimit=3`;
    const res = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(timer);
    if (!res.ok) return '';
    const json = (await res.json()) as {
      query?: { search?: Array<{ title: string; snippet: string }> };
    };
    const hits = json.query?.search || [];
    if (hits.length === 0) return '';
    return hits
      .map((h) => `- ${h.title}: ${h.snippet.replace(/<[^>]+>/g, '')}`)
      .join('\n');
  } catch {
    return '';
  }
}

async function generateWithServerLlm(
  systemPrompt: string,
  userPrompt: string
): Promise<{ text: string; mode: 'live' | 'demo' } | null> {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();

  if (geminiKey) {
    try {
      const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.0-flash';
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:generateContent?key=${encodeURIComponent(geminiKey)}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 14000);
      const res = await fetch(url, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
          generationConfig: { temperature: 0.72, maxOutputTokens: 1100 },
        }),
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (text) return { text, mode: 'live' };
      }
    } catch {
      // fall through
    }
  }

  if (openaiKey) {
    try {
      const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 14000);
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model,
          temperature: 0.72,
          max_tokens: 1100,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const text = data.choices?.[0]?.message?.content?.trim();
        if (text) return { text, mode: 'live' };
      }
    } catch {
      // fall through
    }
  }

  return null;
}

const ACCOUNTING_CSV_TEMPLATE = [
  '날짜,구분(수입/지출),부서,항목명,금액(원),결제수단,영수증여부,대표서명,회계서명,담당신부서명,비고',
  `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-03,수입,대표단,교구 지원금 및 본당 후원금,500000,계좌이체,입금확인,대기,대기,대기,월 운영비`,
  `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-05,지출,전례팀,목요 청년미사 제대 촛불·악보 인쇄,68000,체크카드,첨부완료,대기,대기,대기,구리성당`,
  `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-10,지출,기획팀,연합 행사 다과 및 텀블러 물품,125000,체크카드,첨부완료,대기,대기,대기,영수증 보관`,
  `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}-14,지출,홍보팀,포스터·배너 출력 및 소품,84000,체크카드,첨부완료,대기,대기,대기,1·2지구 배포`,
].join('\n');

interface TaskMeta {
  teamId: TeamGroupId;
  teamLabel: string;
  staffRole: string;
  staffName: string;
  defaultTitle: string;
  systemPrompt: string;
  buildUserPrompt: (input: string, extra?: { photoTitle?: string; photoCaption?: string; folderName?: string; webContext?: string }) => string;
  buildFallback: (input: string, extra?: { photoTitle?: string; photoCaption?: string; folderName?: string; webContext?: string }) => string;
  csvContent?: string;
  instagramUrl?: string;
}

const TASK_DEFINITIONS: Record<TaskOrderType, TaskMeta> = {
  'planning-research': {
    teamId: 'planning',
    teamLabel: '기획팀',
    staffRole: '조사 직원',
    staffName: '프란체스카 로마나',
    defaultTitle: 'WYD 관련 리서치 조사 보고서',
    systemPrompt:
      '당신은 WYD 2027 의정부교구 동부지역 기획팀 조사 직원(프란체스카 로마나)입니다. 요청받은 WYD·가톨릭 청년 사목·행사 사례 조사 키워드에 대해 핵심 요약, 주요 사실/사례 3가지, 동부지역(1·2지구 20개 본당) 적용 시사점과 참고 포인트를 논리정연하게 한국어로 보고서 형식으로 작성하세요.',
    buildUserPrompt: (input, extra) =>
      `조사 키워드: "${input || 'WYD 2027 서울 세계청년대회 및 교구대회(DID) 준비 사례'}"\n${
        extra?.webContext ? `\n[참고 검색 요약]\n${extra.webContext}\n` : ''
      }\n위 주제로 기획팀 회의에 바로 활용할 수 있는 조사 보고서를 작성해 주세요.`,
    buildFallback: (input, extra) => {
      const topic = input || 'WYD 2027 서울 세계청년대회 교구대회(DID)';
      return `🔍 [기획팀 조사 보고서] 주제: ${topic}

1. 핵심 개요
• 2027 서울 세계청년대회(WYD Seoul 2027) 주제 성구: "용기를 내어라. 내가 세상을 이겼다." (요한 16,33)
• 교구대회(DID: Days in the Dioceses, 2027.07.29~08.02) 기간 동안 전 세계 청년 순례자들이 의정부교구 동부지역 1·2지구 20개 본당에서 홈스테이·문화교류·생태 순례를 함께합니다.
${extra?.webContext ? `\n2. 관련 검색 자료 요약\n${extra.webContext}\n` : ''}
3. 이전 WYD(리스본 2023 등) 벤치마킹 핵심 포인트
• 폭염 대응: 한여름(7~8월) 야외 프로그램은 오전 집중 배치 + 본당 냉방 쉼터·급수 릴레이 필수
• 언어 장벽 해소: 그림 소통카드(AAC) + QR 다국어 안내지 + 음악/찬양 중심 친교
• 본당 연합: 1지구(금곡~호평동 9개) · 2지구(갈매동~퇴계원 11개) 거점 순회형 프로그램 운영

4. 동부지역 적용 제안
• 조사 결과를 바탕으로 다음 기획팀 회의에서 파일럿(시범) 일정과 본당별 담당자를 확정하면 좋습니다.`;
    },
  },
  'planning-events': {
    teamId: 'planning',
    teamLabel: '기획팀',
    staffRole: '기획 직원',
    staffName: '엘리사벳 · 비비안나',
    defaultTitle: 'WYD 2027 동부지역 이벤트 아이디어 3선',
    systemPrompt:
      '당신은 WYD 2027 의정부교구 동부지역 기획팀 기획 직원(엘리사벳·비비안나)입니다. 요청된 테마에 맞춰 실현 가능하고 매력적인 이벤트 아이디어 3개를 제안하세요. 각 아이디어마다 반드시 [목표]와 [단계별 진행 방법]을 명확히 포함하세요.',
    buildUserPrompt: (input) =>
      `이벤트 주제/대상: "${input || 'WYD 2027 동부지역 1·2지구 청년 연합 및 사전 붐업 이벤트'}"\n이벤트 아이디어 3개를 제안하고, 각각 목표와 구체적인 진행 방법을 포함해 보고서로 작성해 주세요.`,
    buildFallback: (input) => `🌿 [기획팀 이벤트 아이디어 3선] (${input || 'WYD 2027 동부지역 청년 연합'})

1️⃣ 아이디어 1: 「동부지역 20개 본당 촛불·십자가 스탬프 순례」
• 목표: 1지구(9개)·2지구(11개) 본당 청년들이 서로의 성당을 방문하며 자연스럽게 연대감과 WYD 기대감을 형성
• 진행 방법:
  1) 본당별 스탬프 카드(또는 디지털 체크인) 제작 및 목요 연합 청년미사 배포
  2) 3개 이상 본당 방문 + 기도 지향 작성 시 WYD 동부지역 한정 묵주 팔찌 증정
  3) 완주자 인증샷을 사진첩과 @wydujb2027_east 인스타그램에 릴레이 공유

2️⃣ 아이디어 2: 「온숨(생태) 텀블러 한강 수변 플로깅 & 찬양 피크닉」
• 목표: 《찬미받으소서》 생태 영성을 실천하며 외국인 순례자 맞이 코스(동구릉·한강 수변길)를 사전 답사
• 진행 방법:
  1) 오전 09:00 거점 성당 집결 → 개인 텀블러 인증 후 40분 친환경 걷기·플로깅
  2) 실내 쉼터에서 다회용기 다과 나눔 & 전례팀 어쿠스틱 찬양 미니 콘서트
  3) 폭염 대비 급수 포인트와 쉼터 동선을 실제 지도 데이터로 기록

3️⃣ 아이디어 3: 「용기 한 컵 · 목요 청년 오픈 카페 & 다국적 아이스브레이킹」
• 목표: 처음 오는 청년이나 본당 소규모 청년회도 부담 없이 참여할 수 있는 따뜻한 환대 문화 조성
• 진행 방법:
  1) 목요 청년미사 후 40분간 성당 마당/청년실에서 따뜻한 차·라떼 바 운영
  2) "요즘 나에게 가장 필요한 용기 한 가지" 질문 카드로 4인 소그룹 나눔
  3) 글로벌 순례자 환대용 간단 영어/스페인어 인사말 미니 퀴즈로 마무리`,
  },
  'pr-copy': {
    teamId: 'pr',
    teamLabel: '홍보팀',
    staffRole: '카피 직원',
    staffName: '피데스',
    defaultTitle: '신상품·행사 상세페이지 첫 문단 3가지 버전',
    systemPrompt:
      '당신은 WYD 2027 의정부교구 동부지역 홍보팀 카피라이터(피데스)입니다. 신상품(굿즈) 또는 행사의 상세페이지 첫 문단을 [버전 1: 감성·공감형], [버전 2: 트렌디·임팩트형], [버전 3: 스토리·신앙메시지형] 3가지 버전으로 매력적으로 작성해 주세요.',
    buildUserPrompt: (input) =>
      `대상 신상품/행사: "${input || 'WYD 2027 동부지역 공식 순례 굿즈 (용기 에코백 & 묵주 키링)'}"\n상세페이지 첫 문단을 3가지 버전으로 작성해 주세요.`,
    buildFallback: (input) => {
      const item = input || 'WYD 2027 동부지역 공식 굿즈 (용기 에코백 & 묵주 키링)';
      return `✍️ [홍보팀 카피 보고서] 대상: ${item}

■ 버전 1. 감성 · 공감형
"바쁜 일상 속, 잠시 숨을 고르고 싶은 순간마다 작은 용기가 곁에 있다면 어떨까요? 2027 서울 세계청년대회를 향해 걷는 의정부교구 동부지역 청년들의 따뜻한 기도를 담아 만든 「${item}」— 오늘 당신의 하루에 다정한 평화를 건넵니다."

■ 버전 2. 트렌디 · 임팩트형
"들고만 다녀도 시선 집중! 감각적인 데일리 무드에 WYD 2027의 특별한 의미까지 완벽하게 담았습니다. 구리·남양주 동부지역 청년들이 직접 기획하고 디자인한 한정판 「${item}」, 지금 가장 빛나는 당신의 일상에 첫 번째 순례 아이템을 더해 보세요."

■ 버전 3. 스토리 · 신앙 메시지형
"‘용기를 내어라. 내가 세상을 이겼다.’ (요한 16,33) 2027년 여름, 전 세계 청년들과 하나 될 그날을 기다리며 동부지역 20개 본당의 마음을 하나로 엮었습니다. 「${item}」와 함께 일상 속에서 작은 순례자가 되어 걸어가는 기쁨을 만나 보세요."`;
    },
  },
  'pr-instagram': {
    teamId: 'pr',
    teamLabel: '홍보팀',
    staffRole: 'SNS 직원',
    staffName: '소피아',
    defaultTitle: '동부지역 인스타그램(@wydujb2027_east) 게시글',
    instagramUrl: EAST_INSTAGRAM_URL,
    systemPrompt:
      '당신은 WYD 2027 의정부교구 동부지역 홍보팀 SNS 담당(소피아)입니다. 공식 인스타그램(@wydujb2027_east)에 바로 복사해 올릴 수 있는 세련되고 따뜻한 게시글(시선을 끄는 첫 줄, 본문, CTA, 관련 해시태그 10개, 이미지 대체텍스트)을 한국어로 작성하세요.',
    buildUserPrompt: (input, extra) =>
      `대상 계정: ${EAST_INSTAGRAM_URL} (@wydujb2027_east)\n사진 제목: "${extra?.photoTitle || input || '동부지역 행사 현장 스케치'}"\n폴더명: "${extra?.folderName || 'WYD 2027 동부지역 활동'}"\n사진 설명/메모: "${extra?.photoCaption || input || '청년들이 함께 모여 미사와 준비 모임을 나눈 따뜻한 순간'}"\n\n인스타그램 피드 업로드용 완성 게시글을 작성해 주세요.`,
    buildFallback: (input, extra) => {
      const pTitle = extra?.photoTitle || input || 'WYD 2027 동부지역 행사 스케치';
      const folder = extra?.folderName ? `[${extra.folderName}] ` : '';
      const cap = extra?.photoCaption ? `\n${extra.photoCaption}\n` : '';
      return `📸 [인스타그램 @wydujb2027_east 게시용 완성 원고]

✨ ${folder}${pTitle} ✨

"용기를 내어라. 내가 세상을 이겼다." (요한 16,33)
${cap}
의정부교구 동부지역 1·2지구 청년들이 한자리에 모여
웃고 기도하며 2027 서울 세계청년대회를 향해 또 한 걸음 나아갔습니다! 🕊️💛

함께해 주신 모든 본당 청년들과 봉사자 여러분께 진심으로 감사드립니다.
다음 만남에서는 더 많은 반가운 얼굴들과 함께하길 기다릴게요! 🙌

👉 더 많은 현장 사진과 일정은 프로필 링크(동부지역 베이스캠프)에서 확인하세요!

#WYD2027 #WYDSeoul2027 #의정부교구 #의정부교구동부지역 #wydujb2027_east #가톨릭청년 #청년미사 #용기를내어라 #구리남양주성당 #세계청년대회

──────────────────
🔗 업로드 계정: ${EAST_INSTAGRAM_URL}`;
    },
  },
  'pr-reels': {
    teamId: 'pr',
    teamLabel: '홍보팀',
    staffRole: 'SNS 직원',
    staffName: '막시모 · 헬레나',
    defaultTitle: '이번 주 릴스 주제 5개 & 첫 문장(훅)',
    instagramUrl: EAST_INSTAGRAM_URL,
    systemPrompt:
      '당신은 WYD 2027 의정부교구 동부지역 홍보팀 릴스·숏폼 담당(막시모·헬레나)입니다. @wydujb2027_east 계정을 위해 이번 주 바로 촬영 가능한 릴스 주제 5개와, 시청자가 2초 안에 멈추게 만드는 강력한 첫 문장(훅), 간단한 촬영 컷 구성을 작성해 주세요.',
    buildUserPrompt: (input) =>
      `추가 요청/테마: "${input || '이번 주 목요 청년미사 & WYD 2027 동부지역 준비 일상'}"\n이번 주 릴스 주제 5개와 각 주제의 첫 문장(훅)을 작성해 주세요.`,
    buildFallback: () => `🎬 [홍보팀 이번 주 릴스 주제 5선 & 첫 문장(훅)] (@wydujb2027_east)

1️⃣ 주제: 퇴근 후 목요 청년미사 브이로그 (15초)
• 첫 문장(훅): "솔직히 목요일 저녁 7시, 집 가고 싶을 때 딱 1시간만 여기 들러봐요."
• 컷 구성: 지하철/퇴근길 → 성전 문 열리며 따뜻한 촛불 → 찬양 & 미소 → 미사 일정 자막

2️⃣ 주제: 성당 청년들의 '용기 한 마디' 릴레이 인터뷰 (20초)
• 첫 문장(훅): "요즘 가장 용기가 필요했던 순간, 딱 3초 만에 대답해 주세요!"
• 컷 구성: 대표단·기획·전례·홍보팀원 빠른 컷 전환 인터뷰 → "용기를 내어라(요한 16,33)" 엔딩

3️⃣ 주제: WYD 2027 동부지역 디지털 베이스캠프 투어 (15초)
• 첫 문장(훅): "우리 교구 청년들이 직접 만든 메타버스 아지트, 구경해 보실래요?"
• 컷 구성: 신부님 집무실 새장 → 홍보팀 스튜디오 → 캐릭터 꾸미기 화면 녹화

4️⃣ 주제: 1·2지구 20개 성당 초성 퀴즈 챌린지 (15초)
• 첫 문장(훅): "구리·남양주 성당 청년이라면 5초 안에 맞혀야 하는 초성 퀴즈!"
• 컷 구성: ㄱㄱㅅㄷ(금곡성당), ㄷㅅㅅㄷ(덕소성당), ㄱㄹㅅㄷ(구리성당) 댓글 참여 유도

5️⃣ 주제: 전례팀 성가 연습 비하인드 ASMR (15초)
• 첫 문장(훅): "미사 시작 30분 전, 아무도 모르는 성전 안의 가장 따뜻한 소리 🎹"
• 컷 구성: 그랜드 피아노 건반 클로즈업 → 화음 맞추는 순간 → 목요 미사 초대 문구`,
  },
  'leaders-cs': {
    teamId: 'leaders',
    teamLabel: '대표단',
    staffRole: 'CS 직원',
    staffName: '모니카 · 데레사',
    defaultTitle: '자주 들어오는 문의 5개 친절 답변 초안',
    systemPrompt:
      '당신은 WYD 2027 의정부교구 동부지역 대표단 CS 담당(모니카·데레사)입니다. 청년들과 본당 신자분들께 가장 자주 들어오는 문의 5개를 선정하고, 따뜻하고 친절하며 명확한 안내 답변 초안을 작성해 주세요.',
    buildUserPrompt: (input) =>
      `추가 반영할 문의 주제: "${input || '목요 청년미사 첫 방문, 봉사자 신청, 홈스테이, 1·2지구 참여 방법, 일정 확인'}"\n자주 들어오는 문의 5개와 친절한 답변 초안을 작성해 주세요.`,
    buildFallback: () => `💬 [대표단 CS 보고서] 자주 들어오는 문의 5선 & 친절 답변 초안

Q1. 목요 청년미사에 혼자 처음 가는데 사전 신청이 필요한가요?
A. 안녕하세요! 사전 신청 없이 몸만 편하게 오셔도 됩니다 😊 미사 시작 10~15분 전쯤 도착하시면 전례팀과 대표단이 반갑게 맞이하고 자리도 안내해 드릴게요. 처음 오시는 분들이 정말 많으니 부담 갖지 마시고 꼭 놀러 오세요!

Q2. 우리 본당(1·2지구) 청년도 WYD 2027 동부지역 팀에 함께할 수 있나요?
A. 물론입니다! 1지구(금곡~호평동 9개)와 2지구(갈매동~퇴계원 11개) 모든 본당 청년을 두 팔 벌려 환영합니다 🙌 관심 있는 부서(기획팀·전례팀·홍보팀)를 편하게 알려주시면 담당 팀원과 바로 연결해 드릴게요.

Q3. 외국어를 잘 못해도 WYD 교구대회 봉사나 홈스테이에 참여할 수 있나요?
A. 네, 전혀 걱정하지 않으셔도 됩니다! 유창한 외국어보다 따뜻한 미소와 환대가 가장 큰 힘이에요. 동부지역에서 다국어 그림 소통카드(AAC)와 통역 지원 채널을 함께 준비하고 있으니 편안하게 참여해 주세요 💛

Q4. 본당별 청년미사 시간과 동부지역 전체 일정은 어디서 확인하나요?
A. 동부지역 베이스캠프 왼쪽 [달력·미사] 탭에서 1·2지구 20개 본당의 청년미사 안내와 월간 연합 일정을 한눈에 보실 수 있습니다. 변경 사항은 공식 인스타그램(@wydujb2027_east)과 카톡 공지로도 빠르게 안내드려요!

Q5. 건의하고 싶은 아이디어가 있는데 익명이나 비공개로 전달할 수 있나요?
A. 네! 베이스캠프 왼쪽 [문의·건의] 게시판에서 '비공개'를 선택하고 비밀번호를 설정해 남겨 주시면 운영진만 안전하게 확인하고 정성껏 답변드리겠습니다. 언제든 소중한 의견 들려주세요 🙏`,
  },
  'leaders-accounting': {
    teamId: 'leaders',
    teamLabel: '대표단',
    staffRole: '정산 직원',
    staffName: '라이문도 · 루치아',
    defaultTitle: `${getMonthLabel()} 매출·지출 정산표 양식`,
    csvContent: ACCOUNTING_CSV_TEMPLATE,
    systemPrompt:
      '당신은 WYD 2027 의정부교구 동부지역 대표단 정산·회계 담당(라이문도·루치아)입니다. 이번 달 수입(매출/후원/지원금)과 지출을 투명하게 정리할 수 있는 정산표 양식과, 물품 결제 영수증 첨부 후 [대표 ➡️ 회계 ➡️ 담당신부] 3단계 결재 절차를 깔끔한 마크다운 표와 안내문으로 작성하세요.',
    buildUserPrompt: (input) =>
      `정산 기간 및 메모: "${input || `${getMonthLabel()} 동부지역 운영비 및 부서별 물품 결산`}"\n이번 달 매출(수입)과 지출을 정리할 수 있는 표 양식과 결산 체크리스트를 작성해 주세요.`,
    buildFallback: (input) => `📊 [대표단 정산 보고서] ${input || `${getMonthLabel()} 수입·지출 정산표 양식`}

1. 월간 수입·지출 정산표 양식 (하단 CSV 엑셀 다운로드 지원)

| 날짜 | 구분 | 부서 | 항목명 | 금액(원) | 결제수단 | 영수증 | 결재 (대표→회계→담당신부) |
| :--- | :---: | :---: | :--- | ---: | :---: | :---: | :---: |
| 12.03 | 수입 | 대표단 | 교구 지원금 · 후원금 | +500,000 | 계좌이체 | 입금확인 | 대표 ☑ / 회계 ☑ / 신부님 ☑ |
| 12.05 | 지출 | 전례팀 | 제대 촛불 · 악보 인쇄 | -68,000 | 체크카드 | 영수증 첨부 | 대표 ☑ / 회계 ☐ / 신부님 ☐ |
| 12.10 | 지출 | 기획팀 | 행사 다과 · 온숨 물품 | -125,000 | 체크카드 | 영수증 첨부 | 대표 ☐ / 회계 ☐ / 신부님 ☐ |
| 12.14 | 지출 | 홍보팀 | 포스터 · 배너 출력 | -84,000 | 체크카드 | 영수증 첨부 | 대표 ☐ / 회계 ☐ / 신부님 ☐ |

2. 월말 합계 요약란
• 총 수입(매출/후원): 500,000원
• 총 지출: 277,000원
• 잔액 (이월금): 223,000원

3. 3단계 영수증 전자결재 절차
• [영수증 결산·결재] 탭에서 영수증 사진을 첨부해 등록하면
  1단계 대표 서명 ➡️ 2단계 회계 서명 ➡️ 3단계 담당신부(Fr. 차풍 요한드라살) 서명 순으로 투명하게 결산 완료됩니다!`,
  },
  'liturgy-guide': {
    teamId: 'liturgy',
    teamLabel: '전례팀',
    staffRole: '전례 담당',
    staffName: '안젤라 · 레지나 · 전례팀',
    defaultTitle: '천주교 전례 진행 기획안',
    systemPrompt:
      '당신은 WYD 2027 의정부교구 동부지역 전례팀 전례 담당(안젤라·레지나·마더데레사·라파엘·마리아·소화데레사·요한나)입니다. 요청받은 가톨릭 전례(주일/목요 청년미사, 성시간, 묵주기도, 십자가의 길, 대림/사순/부활 전례, 십자가 순회 환영 전례, 전례 봉사자 배치 등 모든 천주교 전례 분야)에 대해 가톨릭 전례 지침에 충실하면서도 청년들에게 깊은 울림을 주는 완벽한 진행안(전례 순서, 시작 해설, 독서·화답송 포인트, 추천 성가, 보편지향기도 4가지, 준비물 및 봉사자 역할 분담)을 작성하세요.',
    buildUserPrompt: (input) =>
      `전례 주제 / 시기 / 목적: "${input || 'WYD 2027 동부지역 목요 청년미사 및 촛불 성시간 전례 진행안'}"\n미사 및 전례 진행을 바로 실행할 수 있도록 순서, 해설, 추천 성가, 보편지향기도, 봉사자 체크리스트까지 상세히 작성해 주세요.`,
    buildFallback: (input) => {
      const topic = input || 'WYD 2027 동부지역 목요 청년미사 & 촛불 성시간';
      return `🕊️ [전례팀 전례 진행안] 주제: ${topic}

1. 전례 전체 흐름표
• 19:00 ~ 19:20 | 묵주기도 5단 봉헌 및 고해성사 준비 (성전 조도 차분하게 조정)
• 19:25 ~ 19:30 | 입당 성가 연습 및 시작 전례 해설
• 19:30 ~ 20:15 | 청년 미사 거행 (시작예식 → 말씀전례 → 성찬전례 → 마침예식)
• 20:15 ~ 20:30 | 촛불 성시간 / 떼제(Taizé) 묵상 찬양 및 파견 축복

2. 시작 전례 해설 멘트 초안
"찬미 예수님! 오늘 「${topic}」에 함께해 주신 동부지역 모든 청년 여러분을 진심으로 환영합니다. '용기를 내어라. 내가 세상을 이겼다.' 하신 주님 말씀을 마음에 품고, 오늘 하루의 분주함을 내려놓으며 기쁜 마음으로 미사를 봉헌합시다."

3. 추천 성가 구성 (성가대 · 반주)
• 입당 성가: 주님께 감사하라 / 오소서 성령이여
• 봉헌 성가: 주님 나의 모든 것을 / 나 주님의 기쁨되기 원하네
• 영성체 성가: 떼제(Taizé) Laudate Dominum · Ubi Caritas
• 파견 성가: 세상의 빛으로 / 용기를 내어라 테마 찬양

4. 보편지향기도 (4가지)
1) 교회를 위하여: 프란치스코 교황님과 의정부교구 주교님, 모든 사제와 수도자들이 주님의 빛으로 교회를 이끌도록 기도합시다.
2) WYD 2027을 위하여: 서울 세계청년대회를 준비하는 전 세계 청년 순례자들과 동부지역 1·2지구 20개 본당 공동체가 사랑과 환대로 하나 되도록 기도합시다.
3) 지치고 힘든 청년들을 위하여: 학업·취업·관계 속에서 불안을 겪는 청년들이 주님 안에서 위로와 용기를 얻도록 기도합시다.
4) 오늘 모인 우리를 위하여: 미사에 참여한 우리 모두가 일상 속에서 평화와 생명의 증인으로 살아가도록 기도합시다.

5. 전례 봉사자 체크리스트
• 해설(1명), 제1·2독서(2명), 보편지향기도(1명), 복사와 제대 준비(2명), 성가·반주(전례팀), 입구 환대 안내(2명)
• 성작·성반·제병·포도주·촛불·마이크 배터리 미사 30분 전 최종 점검`;
    },
  },
};

function maskBankAccount(bankName?: string, accountNumber?: string, holder?: string): string {
  if (!accountNumber) return '';
  const cleaned = accountNumber.trim();
  const tail = cleaned.length > 4 ? cleaned.slice(-4) : cleaned;
  const bankPrefix = bankName ? `${bankName} ` : '';
  const holderSuffix = holder ? ` (${holder.slice(0, 1)}**)` : '';
  return `${bankPrefix}****-****-${tail}${holderSuffix}`;
}

function sanitizeApprovalsForPublic(items: ExpenseApprovalItem[]): ExpenseApprovalItem[] {
  return items.map((item) => {
    const hasBank = Boolean(item.accountNumber && item.accountNumber.trim());
    return {
      ...item,
      hasBankAccount: hasBank,
      accountMasked: hasBank
        ? maskBankAccount(item.bankName, item.accountNumber, item.accountHolder)
        : undefined,
      // 일반 목록 응답에서는 원문 계좌번호를 노출하지 않음!
      bankName: undefined,
      accountNumber: undefined,
      accountHolder: undefined,
    };
  });
}

export async function GET() {
  try {
    const [reports, approvals] = await Promise.all([
      getTaskReports(),
      getExpenseApprovals(),
    ]);
    return NextResponse.json({
      reports,
      approvals: sanitizeApprovalsForPublic(approvals),
    });
  } catch {
    return NextResponse.json({ error: '업무지시·보고함을 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = body.action;

    if (action === 'run-task') {
      const taskType = body.taskType as TaskOrderType;
      const meta = TASK_DEFINITIONS[taskType];
      if (!meta) {
        return NextResponse.json({ error: '지원하지 않는 업무지시 유형입니다.' }, { status: 400 });
      }

      const promptInput = typeof body.promptInput === 'string' ? body.promptInput.trim() : '';
      const photoTitle = typeof body.photoTitle === 'string' ? body.photoTitle.trim() : undefined;
      const photoCaption =
        typeof body.photoCaption === 'string' ? body.photoCaption.trim() : undefined;
      const folderName = typeof body.folderName === 'string' ? body.folderName.trim() : undefined;
      const photoUrl = typeof body.photoUrl === 'string' ? body.photoUrl.trim() : undefined;
      const createdBy = typeof body.createdBy === 'string' ? body.createdBy.trim() : '운영진';

      let webContext = '';
      if (taskType === 'planning-research') {
        webContext = await fetchQuickWebContext(promptInput || '세계청년대회 WYD 2027 서울');
      }

      const extra = { photoTitle, photoCaption, folderName, webContext };
      const userPrompt = meta.buildUserPrompt(promptInput, extra);

      const llmResult = await generateWithServerLlm(meta.systemPrompt, userPrompt);
      const content = llmResult ? llmResult.text : meta.buildFallback(promptInput, extra);
      const mode: 'live' | 'demo' = llmResult ? llmResult.mode : 'demo';

      const reportTitle =
        taskType === 'pr-instagram' && photoTitle
          ? `[인스타 게시글] ${photoTitle}`
          : promptInput
          ? `${meta.defaultTitle} — ${promptInput.slice(0, 32)}`
          : meta.defaultTitle;

      const newReport: TaskReportItem = {
        id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        taskType,
        teamId: meta.teamId,
        teamLabel: meta.teamLabel,
        staffRole: meta.staffRole,
        staffName: meta.staffName,
        title: reportTitle,
        promptInput: promptInput || photoTitle || undefined,
        content,
        instagramUrl: meta.instagramUrl,
        photoUrl,
        csvContent: meta.csvContent,
        // 인스타그램 게시글은 바로 올리지 않고 검토 → 신부님 최종 승인 후 게시 가능!
        reviewStatus: taskType === 'pr-instagram' ? 'pending-review' : undefined,
        mode,
        createdBy,
        createdAt: formatNow(),
      };

      const existing = await getTaskReports();
      const next = [newReport, ...existing].slice(0, 80);
      await saveTaskReports(next);

      return NextResponse.json({ report: newReport, reports: next });
    }

    if (action === 'update-report') {
      const id = typeof body.id === 'string' ? body.id : '';
      const content = typeof body.content === 'string' ? body.content.trim() : '';
      if (!id || !content) {
        return NextResponse.json({ error: '수정할 내용을 입력해 주세요.' }, { status: 400 });
      }
      const existing = await getTaskReports();
      const next = existing.map((r) => (r.id === id ? { ...r, content } : r));
      await saveTaskReports(next);
      return NextResponse.json({ reports: next });
    }

    if (action === 'approve-report') {
      const id = typeof body.id === 'string' ? body.id : '';
      const reviewer =
        typeof body.reviewer === 'string' && body.reviewer.trim()
          ? body.reviewer.trim()
          : 'Fr. 차풍 요한드라살';
      const existing = await getTaskReports();
      const next = existing.map((r) =>
        r.id === id
          ? {
              ...r,
              reviewStatus: 'approved' as const,
              reviewedBy: reviewer,
              reviewedAt: formatNow(),
            }
          : r
      );
      await saveTaskReports(next);
      return NextResponse.json({ reports: next });
    }

    if (action === 'delete-report') {
      const id = typeof body.id === 'string' ? body.id : '';
      const existing = await getTaskReports();
      const next = existing.filter((r) => r.id !== id);
      await saveTaskReports(next);
      return NextResponse.json({ reports: next });
    }

    if (action === 'create-approval') {
      const kind = body.kind === '수입' ? '수입' : '지출';
      const title = typeof body.title === 'string' ? body.title.trim() : '';
      const amount = Number(body.amount);
      const teamLabel = typeof body.teamLabel === 'string' ? body.teamLabel.trim() : '대표단';
      const date = typeof body.date === 'string' ? body.date.trim() : formatNow().slice(0, 10);
      const note = typeof body.note === 'string' ? body.note.trim() : '';
      const requester = typeof body.requester === 'string' ? body.requester.trim() : '봉사자';
      const requesterSessionId =
        typeof body.requesterSessionId === 'string' ? body.requesterSessionId.trim() : '';
      const bankName = typeof body.bankName === 'string' ? body.bankName.trim() : '';
      const accountNumber =
        typeof body.accountNumber === 'string' ? body.accountNumber.trim() : '';
      const accountHolder =
        typeof body.accountHolder === 'string' ? body.accountHolder.trim() : '';
      const receiptDataUrl =
        typeof body.receiptDataUrl === 'string' ? body.receiptDataUrl.trim() : '';

      if (!title || Number.isNaN(amount) || amount <= 0) {
        return NextResponse.json({ error: '항목명과 올바른 금액을 입력해 주세요.' }, { status: 400 });
      }

      let receiptImageUrl: string | undefined;
      if (receiptDataUrl) {
        const parsed = parseDataUrl(receiptDataUrl);
        if (parsed && parsed.buffer.byteLength <= 4.5 * 1024 * 1024) {
          const receiptId = `rcpt-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          await savePhotoBinary(receiptId, parsed.buffer, parsed.contentType);
          receiptImageUrl = `/api/albums/image/${receiptId}`;
        }
      }

      const newItem: ExpenseApprovalItem = {
        id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        kind,
        title,
        amount,
        teamLabel,
        date,
        note: note || undefined,
        receiptImageUrl,
        requester,
        requesterSessionId: requesterSessionId || undefined,
        bankName: bankName || undefined,
        accountNumber: accountNumber || undefined,
        accountHolder: accountHolder || undefined,
        createdAt: formatNow(),
        approvals: {
          rep: { signed: false },
          accounting: { signed: false },
          priest: { signed: false },
        },
      };

      const existing = await getExpenseApprovals();
      const next = [newItem, ...existing].slice(0, 100);
      await saveExpenseApprovals(next);
      return NextResponse.json({
        item: sanitizeApprovalsForPublic([newItem])[0],
        approvals: sanitizeApprovalsForPublic(next),
      });
    }

    if (action === 'reveal-account') {
      const id = typeof body.id === 'string' ? body.id : '';
      const viewerRole = typeof body.viewerRole === 'string' ? body.viewerRole : '';
      const viewerName = typeof body.viewerName === 'string' ? body.viewerName : '';
      const viewerSessionId =
        typeof body.viewerSessionId === 'string' ? body.viewerSessionId : '';
      const passcode = typeof body.passcode === 'string' ? body.passcode.trim() : '';

      const existing = await getExpenseApprovals();
      const target = existing.find((i) => i.id === id);
      if (!target) {
        return NextResponse.json({ error: '결산 항목을 찾을 수 없습니다.' }, { status: 404 });
      }

      const isSelf =
        (Boolean(viewerSessionId) && target.requesterSessionId === viewerSessionId) ||
        (Boolean(viewerName) && target.requester.includes(viewerName));
      const isAuthorizedStaff =
        viewerRole === '지도 신부님' ||
        viewerRole === '주교님' ||
        viewerRole === '대표단' ||
        passcode === '용기';

      if (!isSelf && !isAuthorizedStaff) {
        return NextResponse.json(
          {
            error:
              '개인 계좌는 작성자 본인, 정산 담당자(대표단/회계), 담당 신부님만 열람할 수 있습니다. (담당자 확인 코드: 용기)',
          },
          { status: 403 }
        );
      }

      return NextResponse.json({
        id: target.id,
        bankName: target.bankName || '',
        accountNumber: target.accountNumber || '',
        accountHolder: target.accountHolder || '',
      });
    }

    if (action === 'sign-approval') {
      const id = typeof body.id === 'string' ? body.id : '';
      const step = body.step as 'rep' | 'accounting' | 'priest';
      const signerName = typeof body.signerName === 'string' ? body.signerName.trim() : '서명자';

      if (!['rep', 'accounting', 'priest'].includes(step)) {
        return NextResponse.json({ error: '잘못된 결재 단계입니다.' }, { status: 400 });
      }

      const existing = await getExpenseApprovals();
      let completedItem: ExpenseApprovalItem | null = null;
      let orderError = '';

      const next = existing.map((item) => {
        if (item.id !== id) return item;
        if (step === 'accounting' && !item.approvals.rep.signed) {
          orderError = '1단계 [대표] 서명이 완료된 뒤 [회계] 서명이 가능합니다.';
          return item;
        }
        if (step === 'priest' && !item.approvals.accounting.signed) {
          orderError = '2단계 [회계] 서명이 완료된 뒤 [담당신부] 서명이 가능합니다.';
          return item;
        }

        const updated: ExpenseApprovalItem = {
          ...item,
          approvals: {
            ...item.approvals,
            [step]: {
              signed: true,
              signerName: step === 'priest' ? 'Fr. 차풍 요한드라살' : signerName,
              signedAt: formatNow(),
            },
          },
        };
        if (step === 'priest') {
          completedItem = updated;
        }
        return updated;
      });

      if (orderError) {
        return NextResponse.json({ error: orderError }, { status: 400 });
      }

      await saveExpenseApprovals(next);

      // 최종 담당신부 서명 완료 시 보고함에도 결산 완료 기록 자동 등록!
      let reports = await getTaskReports();
      if (completedItem) {
        const ci = completedItem as ExpenseApprovalItem;
        const autoReport: TaskReportItem = {
          id: `rep-exp-${Date.now()}`,
          taskType: 'leaders-accounting',
          teamId: 'leaders',
          teamLabel: '대표단',
          staffRole: '정산 결재 완료',
          staffName: '대표 → 회계 → Fr. 차풍 요한드라살',
          title: `[최종 결산 승인] ${ci.title} (${ci.kind} ${ci.amount.toLocaleString()}원)`,
          content: `🏆 3단계 전자결재가 모두 완료되었습니다!\n\n• 구분 / 금액: ${ci.kind} ${ci.amount.toLocaleString()}원\n• 부서 / 항목: ${ci.teamLabel} · ${ci.title}\n• 결제일: ${ci.date}\n${ci.note ? `• 비고: ${ci.note}\n` : ''}\n[결재 서명 이력]\n1️⃣ 대표 서명: ${ci.approvals.rep.signerName} (${ci.approvals.rep.signedAt})\n2️⃣ 회계 서명: ${ci.approvals.accounting.signerName} (${ci.approvals.accounting.signedAt})\n3️⃣ 담당신부 서명: ${ci.approvals.priest.signerName} (${ci.approvals.priest.signedAt})`,
          photoUrl: ci.receiptImageUrl,
          mode: 'live',
          createdBy: ci.requester,
          createdAt: formatNow(),
        };
        reports = [autoReport, ...reports].slice(0, 80);
        await saveTaskReports(reports);
      }

      return NextResponse.json({ approvals: sanitizeApprovalsForPublic(next), reports });
    }

    if (action === 'delete-approval') {
      const id = typeof body.id === 'string' ? body.id : '';
      const existing = await getExpenseApprovals();
      const next = existing.filter((i) => i.id !== id);
      await saveExpenseApprovals(next);
      return NextResponse.json({ approvals: sanitizeApprovalsForPublic(next) });
    }

    return NextResponse.json({ error: '지원하지 않는 요청입니다.' }, { status: 400 });
  } catch {
    return NextResponse.json({ error: '업무 처리 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
