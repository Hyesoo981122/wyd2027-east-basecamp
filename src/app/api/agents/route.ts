import { NextResponse } from 'next/server';
import { getNpcById, NPC_AGENTS } from '@/data/eastRegionConfig';
import { buildDefaultAgentMd, resolveAgentMd } from '@/lib/agentSpecs';
import { getCustomAgentSpecs, saveCustomAgentSpecs } from '@/lib/communityStore';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const npcId = searchParams.get('npcId');

    if (npcId) {
      const resolved = await resolveAgentMd(npcId);
      return NextResponse.json({
        npcId,
        filePath: resolved.filePath,
        source: resolved.source,
        content: resolved.content,
      });
    }

    const customMap = await getCustomAgentSpecs();
    const list = NPC_AGENTS.map((npc) => ({
      npcId: npc.id,
      name: npc.name,
      teamLabel: npc.teamLabel,
      filePath: `agents/${npc.id}/agent.md`,
      customized: Boolean(customMap[npc.id]),
    }));

    return NextResponse.json({ count: list.length, agents: list });
  } catch {
    return NextResponse.json({ error: 'agent.md 정보를 불러오지 못했습니다.' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = typeof body.action === 'string' ? body.action : 'save';
    const npcId = typeof body.npcId === 'string' ? body.npcId.trim() : '';

    if (!npcId) {
      return NextResponse.json({ error: 'npcId가 필요합니다.' }, { status: 400 });
    }

    const npc = getNpcById(npcId);
    const customMap = await getCustomAgentSpecs();

    if (action === 'reset') {
      delete customMap[npc.id];
      await saveCustomAgentSpecs(customMap);
      const resolved = await resolveAgentMd(npc.id);
      return NextResponse.json({
        npcId: npc.id,
        filePath: resolved.filePath,
        source: resolved.source,
        content: resolved.content,
      });
    }

    const content = typeof body.content === 'string' ? body.content.trim() : '';
    if (!content) {
      return NextResponse.json({ error: 'agent.md 내용을 입력해 주세요.' }, { status: 400 });
    }

    customMap[npc.id] = content;
    await saveCustomAgentSpecs(customMap);

    return NextResponse.json({
      npcId: npc.id,
      filePath: `agents/${npc.id}/agent.md`,
      source: 'custom',
      content,
      defaultPreviewLength: buildDefaultAgentMd(npc).length,
    });
  } catch {
    return NextResponse.json({ error: 'agent.md 저장 중 오류가 발생했습니다.' }, { status: 500 });
  }
}
