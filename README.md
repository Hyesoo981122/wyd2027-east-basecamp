# WYD 2027 동부지역 디지털 베이스캠프 (Digital Basecamp)

2027 서울 세계청년대회(WYD 2027) 동부지역 청년·봉사자(VOC/POC)·홈스테이 호스트·순례자를 위한 **2D 인터랙티브 가상 공간 + 역할별 AI 에이전트 NPC 웹 애플리케이션**입니다.

## 주요 기능
- **입장 온보딩 & 2D 아바타 이동**: 닉네임, 소속 본당(17개 동부지역 본당 선택 또는 직접 입력), 역할 배지, 아바타 스타일 선택 후 `WASD`/방향키, Click-to-Move, 하단 6대 구역 Quick Teleport로 자유롭게 탐험
- **6대 테마 구역 & 인터랙티브 오브젝트**:
  1. **환대의 중앙 광장**: WYD 2027 교구대회(2027.07.29)·본대회(2027.08.03) D-Day 카운트다운, 주제 성구(요한 16,33), 본당별 상징물 순례 릴레이 현황
  2. **VOC·POC 운영 본부**: 월별 준비 타임라인, 분과별 봉사자 모집 현황판, `localStorage` 연동 회의 안건 체크리스트
  3. **목요 청년 미사 & 영성 채플**: 클릭할 때마다 누적 단수가 올라가고 촛불 파티클이 점등되는 묵주기도 봉헌대 + 포스트잇 기도 나눔 담벼락
  4. **홈스테이 & 글로벌 환대 라운지**: 홈스테이 핵심 FAQ + 4개 국어(영/스/프/포) 환영 회화 및 그림 의사소통카드(AAC) 카드뉴스 뷰어(음성 읽기 지원)
  5. **온숨 생태 & 로컬 투어 가든**: 동구릉, 한강·북한강 생태길, 마재성지 등 구리·남양주 탐방 코스 및 8월 폭염 대비 쉼터 팁
  6. **찬양 & 미디어 스튜디오**: Web Audio API 앰비언트 차임 주크박스 + 사전 행사 포토 갤러리
- **역할별 AI 에이전트 NPC 5인** (`루카`, `요한`, `마리아`, `클라라`, `레오`):
  - 3.5~5초 주기로 갱신되는 실시간 상태 말풍선 + 상단 Live Activity Ticker
  - 우측 슬라이드 워크스페이스 드로어(프로필, 빠른 질문 3개, 실시간 채팅)
  - API 키 없이도 동작하는 도메인 특화 **스마트 Mock 응답 엔진 (`Demo Mode`)** 내장 + 서버 환경변수(`GEMINI_API_KEY` 또는 `OPENAI_API_KEY`) 설정 시 자동 **`AI Live Mode`** 전환

## 비개발자용 콘텐츠 수정 가이드
`src/data/eastRegionConfig.ts` 파일 하나에서 아래 항목을 텍스트만 수정해 바로 반영할 수 있습니다.
- 동부지역 소속 본당 목록 (`EAST_REGION_PARISHES`)
- WYD 일정 및 목요 청년 미사 정보 (`WYD_EVENT_INFO`)
- 본당별 상징물 순례 릴레이 (`SYMBOL_RELAY_STATUS`)
- VOC·POC 타임라인 / 봉사자 현황 / 안건 (`OPS_TIMELINE`, `VOLUNTEER_QUOTAS`, `INITIAL_OPS_CHECKLIST`)
- 홈스테이 FAQ & 다국어 AAC 카드 (`HOMESTAY_FAQS`, `AAC_PHRASE_CARDS`)
- 동부지역 생태 탐방 코스 (`ECO_TOUR_COURSES`)
- AI 에이전트 5인 페르소나·상태 말풍선·빠른 질문 (`NPC_AGENTS`)

## 로컬 실행 방법
```bash
npm install
npm run dev
```
브라우저에서 `http://localhost:3000`에 접속합니다.

## 환경변수 설정 (선택)
`.env.example`을 참고하여 `.env.local`을 생성합니다. (설정하지 않아도 `Demo Mode`로 완벽 동작)
```env
GEMINI_API_KEY=your_gemini_api_key
# 또는
OPENAI_API_KEY=your_openai_api_key
```

## Vercel 배포 방법
1. GitHub 저장소에 프로젝트를 푸시한 뒤 [Vercel](https://vercel.com)에서 Import합니다.
2. Framework Preset은 `Next.js`로 자동 감지됩니다.
3. (선택) Project Settings → Environment Variables에 `GEMINI_API_KEY` 또는 `OPENAI_API_KEY`를 추가하면 `AI Live Mode`가 활성화됩니다.
4. Deploy 버튼을 클릭하면 즉시 배포됩니다.
