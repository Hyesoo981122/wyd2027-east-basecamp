# WYD 2027 동부지역 인터랙티브 가상 공간 (Digital Basecamp) 설계서

## 1. 프로젝트 개요 및 UX/UI 아키텍처
레퍼런스(`goorm-ai-company`)의 **2D 인터랙티브 가상 공간 + 역할별 AI 에이전트 배치 + 실시간 상태 말풍선 + 우측 슬라이드 채팅/워크스페이스 드로어 + 상/하단 글래스모피즘 컨트롤 바** 아키텍처를 기반으로, 2027 서울 세계청년대회(WYD 2027) 동부지역 청년·봉사자·순례자를 위한 디지털 베이스캠프를 구현합니다.

- **디자인 톤**: 밝고 따뜻한 환대·청년 에너지 팔레트
  - Primary Coral Red (`#F45D48`), Warm Gold (`#F59E0B`), Sky Blue (`#0EA5E9`), Eco Green (`#10B981`), Warm Cream Canvas (`#F8F5EE`)
  - 글래스모피즘 오버레이 (`bg-white/85 backdrop-blur-md border-white/60 shadow-lg`)

---

## 2. 2D 가상 공간 맵 & 6대 테마 구역(Zone) 좌표 설계
월드 좌표계는 **1800 × 1200 px** (고해상도 HTML5 Canvas 렌더링 + 카메라 부드러운 팔로우 및 반응형 스케일링)로 구성하며, 중앙 광장에서 6개 테마 구역으로 산책로가 방사형으로 연결됩니다.

| Zone ID | 구역명 | 좌표 영역 (`x, y, w, h`) | 중심/텔레포트 좌표 | 핵심 테마 컬러 | 배치 인터랙티브 오브젝트 |
|---|---|---|---|---|---|
| `welcome-plaza` | 환대의 중앙 광장 (Welcome Plaza) | `620, 390, 560, 400` | `(900, 610)` *(스폰)* | `#F45D48` (코랄 레드) | WYD 상징 십자가 조형물, D-Day & 순례 릴레이 전광판 `(900, 480)` |
| `operations-office` | VOC·POC 운영 본부 (Operations Office) | `80, 70, 500, 370` | `(330, 290)` | `#3B82F6` (코발트 블루) | 실무 데스크, VOC·POC 운영 화이트보드 `(250, 175)` |
| `youth-chapel` | 목요 청년 미사 & 영성 채플 (Youth Chapel) | `1220, 70, 500, 370` | `(1470, 290)` | `#F59E0B` (웜 골드) | 묵주기도 봉헌대 `(1470, 170)`, 기도 나눔 담벼락 `(1615, 250)` |
| `homestay-lounge` | 홈스테이 & 글로벌 환대 라운지 (Homestay Lounge) | `80, 750, 500, 380` | `(330, 950)` | `#EC4899` (로즈 핑크) | 세계 지도 벽화, 아늑한 소파, 글로벌 환대 키오스크 `(240, 865)` |
| `eco-garden` | 온숨 생태 & 로컬 투어 가든 (Eco & Heritage Garden) | `1220, 750, 500, 380` | `(1470, 950)` | `#10B981` (에코 그린) | 한강·북한강 수변 산책로, 동부지역 탐방 안내판 `(1555, 865)` |
| `media-studio` | 찬양 & 미디어 스튜디오 (Praise & Media Studio) | `620, 830, 560, 310` | `(900, 1005)` | `#8B5CF6` (바이올렛) | 찬양 무대 & 포토월, 앰비언트 주크박스 & 갤러리 `(815, 920)` |

---

## 3. 역할별 AI 에이전트 NPC 5인 배치

| NPC ID | 이름 | 직책 배지 | 배치 구역 | 좌표 `(x, y)` | 주요 역할 |
|---|---|---|---|---|---|
| `luka` | 루카 | 총괄 코디네이터 | VOC·POC 운영 본부 | `(420, 255)` | WYD 2027 전체 일정 안내, VOC/POC 역할 분담, 본당 체크리스트 생성 |
| `john` | 요한 | 영성·전례 도우미 | 영성 채플 | `(1345, 260)` | 목요일 청년 저녁 미사 안내, 복음 묵상 질문 추천, 모임 기도문 초안 작성 |
| `maria` | 마리아 | 홈스테이·통역 매니저 | 글로벌 환대 라운지 | `(425, 920)` | 홈스테이 FAQ 상담, 4개 국어(영/스/프/포) 환영 문구 즉시 번역 |
| `clara` | 클라라 | 생태·로컬 큐레이터 | 온숨 생태 가든 | `(1370, 935)` | 동부지역 역사·문화·생태 투어 코스 추천, 폭염 쉼터 & 온숨 실천 미션 제안 |
| `leo` | 레오 | 홍보·문화 디렉터 | 찬양 & 미디어 스튜디오 | `(1020, 965)` | 본당 주보/인스타 공지문 자동 작성, 청년 아이스브레이킹·문화교류 기획 |

- 각 NPC는 3.5~5초 간격으로 자연스럽게 상태 말풍선(Status Bubble)이 순환되며, 상단 `Live Activity Ticker`에 실시간 활동으로 반영됩니다.

---

## 4. 컴포넌트 구조

```text
src/
├── app/
│   ├── api/agent-chat/route.ts       # 서버 전용 AI 채팅 API (Gemini/OpenAI 지원 + Smart Mock Fallback + 모드 조회 GET)
│   ├── layout.tsx                    # 폰트 및 메타데이터 설정
│   ├── page.tsx                      # 메인 베이스캠프 컨테이너 마운트
│   └── globals.css                   # Tailwind + 글래스모피즘/파티클 애니메이션 스타일
├── data/
│   └── eastRegionConfig.ts           # 동부지역 본당/일정/순례/FAQ/AAC/생태코스/NPC 페르소나 통합 설정 파일
├── lib/
│   ├── mockAgentEngine.ts            # API 키 미설정 시 작동하는 도메인 특화 스마트 Mock 응답 엔진
│   └── ambientAudio.ts               # Web Audio API 기반 따뜻한 앰비언트 차임 신디사이저
├── types/
│   └── basecamp.ts                   # Zone, NPC, InteractiveObject, Player, ChatMessage 등 타입 정의
└── components/
    ├── BasecampApp.tsx               # 전역 상태 통합 및 단축키(WASD/Space) 컨트롤러
    ├── OnboardingModal.tsx           # 입장 모달 (닉네임, 동부지역 본당, 역할 배지, 아바타 스타일)
    ├── TopDashboardBar.tsx           # 상단 바 (현재 구역, AI Live/Demo 배지, NPC Live Ticker, 사운드, 미니맵/순간이동)
    ├── BottomControlBar.tsx          # 하단 바 (6대 구역 Quick Teleport, NPC 빠른 호출, 줌 컨트롤, 조작 안내)
    ├── VirtualSpaceMap.tsx           # HTML5 Canvas 2D 맵 + 동기화된 DOM 오버레이(NPC 말풍선, 오브젝트 배지, 파티클)
    ├── MiniMapOverlay.tsx            # 우하단/토글 가능한 실시간 미니맵
    ├── AgentDrawer.tsx               # 우측 슬라이드 AI 에이전트 워크스페이스(프로필 + 역할 + 빠른 질문 3개 + 실시간 채팅)
    └── modals/
        ├── ObjectModalRouter.tsx     # 클릭된 오브젝트별 모달 라우터
        ├── PlazaBoardModal.tsx       # D-Day 카운트다운, 주제 성구, 본당별 상징물 순례 릴레이 현황
        ├── OpsWhiteboardModal.tsx    # 월별 준비 타임라인, 봉사자 모집 현황, 인터랙티브 회의 안건 체크리스트
        ├── RosaryChapelModal.tsx     # 묵주기도 봉헌대(누적 단수 + 파티클) & 기도 나눔 담벼락(포스트잇 작성/조회)
        ├── HomestayKioskModal.tsx    # 홈스테이 FAQ & 다국어 환영 회화 + 그림 의사소통카드(AAC) 카드뉴스 뷰어
        ├── EcoTourModal.tsx          # 구리·남양주 등 동부지역 역사·문화·생태 탐방 코스 카드 & 쉼터 안내
        └── MediaStudioModal.tsx      # 앰비언트 주크박스 컨트롤 & 사전 행사 포토 갤러리
```

---

## 5. 상태 관리 흐름
1. **입장 및 프로필 (`player`)**: `OnboardingModal` 완료 시 `localStorage`에 저장되며 상단 바 프로필 칩에서 언제든 수정 가능.
2. **위치 및 이동 (`playerPos`, `targetPos`, `currentZone`)**:
   - `requestAnimationFrame` 루프에서 `WASD`/화살표 입력 또는 Click-to-Move 목표 좌표를 보간 이동.
   - 매 프레임 현재 좌표가 속한 Zone과 가장 가까운 상호작용 대상(`nearbyTarget`: NPC 또는 오브젝트, 반경 115px)을 계산.
   - `Space` 키 또는 클릭 시 `nearbyTarget` 상호작용 실행 (원거리 클릭 시 자동 이동 후 도착 즉시 오픈).
3. **영속성 상태 (`localStorage`)**:
   - 묵주기도 누적 봉헌 단수 (`wyd2027_rosary_count`)
   - 기도 나눔 담벼락 포스트잇 목록 (`wyd2027_prayer_notes`)
   - 운영 본부 회의 안건 체크리스트 (`wyd2027_ops_checklist`)
4. **AI 채팅 & 모드 감지**:
   - 마운트 시 `GET /api/agent-chat`로 서버 환경변수 유무(`live` vs `demo`)를 안전하게 확인해 상단 배지 표시.
   - NPC 대화 전송 시 `POST /api/agent-chat`로 대화 히스토리와 유저 프로필 컨텍스트를 전달하며, 서버 키가 없거나 외부 호출 실패 시 `mockAgentEngine`이 즉각 고품질 응답을 반환.
