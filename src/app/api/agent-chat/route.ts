import { NextResponse } from 'next/server';
import { getNpcById, NPC_AGENTS, WYD_EVENT_INFO } from '@/data/eastRegionConfig';
import { resolveAgentMd } from '@/lib/agentSpecs';
import { generateSmartMockReply } from '@/lib/mockAgentEngine';
import type { NpcId, PlayerProfile } from '@/types/basecamp';

export const dynamic = 'force-dynamic';

interface ChatHistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

interface AgentChatRequestBody {
  npcId: NpcId;
  message: string;
  history?: ChatHistoryTurn[];
  player?: Partial<PlayerProfile>;
}

function detectServerAiConfig() {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (geminiKey) {
    return { mode: 'live' as const, provider: 'gemini' as const, key: geminiKey };
  }
  if (openaiKey) {
    return { mode: 'live' as const, provider: 'openai' as const, key: openaiKey };
  }
  return { mode: 'demo' as const, provider: 'mock' as const, key: '' };
}

export async function GET() {
  const cfg = detectServerAiConfig();
  return NextResponse.json({
    mode: cfg.mode,
    provider: cfg.provider,
    characterCount: NPC_AGENTS.length,
  });
}

async function callGemini(
  apiKey: string,
  systemInstruction: string,
  history: ChatHistoryTurn[],
  message: string
): Promise<string> {
  const model = process.env.GEMINI_MODEL?.trim() || 'gemini-2.0-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const contents = [
    ...history.slice(-8).map((turn) => ({
      role: turn.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: turn.content }],
    })),
    {
      role: 'user',
      parts: [{ text: message }],
    },
  ];

  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      system_instruction: { parts: [{ text: systemInstruction }] },
      contents,
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 700,
      },
    }),
  });

  if (!res.ok) {
    throw new Error(`Gemini API status ${res.status}`);
  }

  const data = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const reply = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!reply) {
    throw new Error('Empty Gemini reply');
  }
  return reply;
}

async function callOpenAI(
  apiKey: string,
  systemInstruction: string,
  history: ChatHistoryTurn[],
  message: string
): Promise<string> {
  const model = process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini';
  const messages = [
    { role: 'system', content: systemInstruction },
    ...history.slice(-8).map((turn) => ({
      role: turn.role,
      content: turn.content,
    })),
    { role: 'user', content: message },
  ];

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      temperature: 0.7,
      max_tokens: 700,
    }),
  });

  if (!res.ok) {
    throw new Error(`OpenAI API status ${res.status}`);
  }

  const data = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const reply = data.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    throw new Error('Empty OpenAI reply');
  }
  return reply;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<AgentChatRequestBody>;
    const npcId = body.npcId;
    const message = typeof body.message === 'string' ? body.message.trim() : '';
    const isValidNpc = typeof npcId === 'string' && NPC_AGENTS.some((n) => n.id === npcId);

    if (!isValidNpc || !message || !npcId) {
      return NextResponse.json(
        { error: '유효한 캐릭터 ID와 질문 메시지를 입력해 주세요.' },
        { status: 400 }
      );
    }

    const npc = getNpcById(npcId);
    const history = Array.isArray(body.history) ? body.history : [];
    const player = body.player;
    const cfg = detectServerAiConfig();

    const userContext = player
      ? `\n\n[현재 대화 중인 방문자 정보]\n- 닉네임: ${player.nickname || '방문자'}\n- 소속: ${
          player.parish || '동부지역'
        }\n- 역할: ${player.role || '청년'}`
      : '';

    const resolvedSpec = await resolveAgentMd(npc.id);
    const fullSystemPrompt = `[에이전트 공식 지침 파일: ${resolvedSpec.filePath}]\n${resolvedSpec.content}\n\n[WYD 2027 동부지역 핵심 정보]\n- 교구대회: ${WYD_EVENT_INFO.didDateLabel}\n- 본대회: ${WYD_EVENT_INFO.mainEventDateLabel}\n- 주제 성구: "${WYD_EVENT_INFO.themeVerse}" (${WYD_EVENT_INFO.themeVerseRef})\n- 답변은 위 agent.md 지침을 충실히 따라 한국어로 간결하고 따뜻하며 실용적으로 작성하세요.${userContext}`;

    if (cfg.mode === 'live') {
      try {
        const reply =
          cfg.provider === 'gemini'
            ? await callGemini(cfg.key, fullSystemPrompt, history, message)
            : await callOpenAI(cfg.key, fullSystemPrompt, history, message);

        return NextResponse.json({
          reply,
          mode: 'live',
          provider: cfg.provider,
        });
      } catch {
        // 외부 API 오류 시 자동으로 스마트 Mock 엔진 폴백
      }
    }

    const mockReply = generateSmartMockReply({
      npcId,
      message,
      player,
    });

    return NextResponse.json({
      reply: mockReply,
      mode: 'demo',
      provider: 'mock',
    });
  } catch {
    return NextResponse.json(
      { error: '메시지 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.' },
      { status: 500 }
    );
  }
}
