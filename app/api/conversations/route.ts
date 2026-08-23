import { NextResponse } from 'next/server';
import { getAuthenticatedPocketBase } from '@/lib/pocketbase';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const clientId = searchParams.get('clientId');
    const module = searchParams.get('module') || 'consultant';

    if (!clientId) {
      return NextResponse.json([]);
    }

    const pb = await getAuthenticatedPocketBase();
    const records = await pb.collection('chat_messages').getFullList();

    const filtered = records.filter((r: any) => r.client_id === clientId && r.module === module);

    const formatted = filtered.map((r: any) => ({
      id: r.id,
      role: r.role,
      content: r.content,
      citations: r.citations ? JSON.parse(r.citations) : [],
      created: r.created
    }));

    return NextResponse.json(formatted);
  } catch (err: any) {
    console.error('Error loading chat messages:', err);
    return NextResponse.json([]);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { client_id, module = 'consultant', role, content, citations = [] } = body;

    if (!client_id || !content) {
      return NextResponse.json({ error: 'client_id and content required' }, { status: 400 });
    }

    const pb = await getAuthenticatedPocketBase();
    const record = await pb.collection('chat_messages').create({
      client_id,
      module,
      role,
      content,
      citations: typeof citations === 'string' ? citations : JSON.stringify(citations)
    });

    return NextResponse.json(record, { status: 201 });
  } catch (err: any) {
    console.error('Error saving chat message:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const clientId = searchParams.get('clientId');
    const module = searchParams.get('module') || 'consultant';

    if (!clientId) {
      return NextResponse.json({ error: 'clientId required' }, { status: 400 });
    }

    const pb = await getAuthenticatedPocketBase();
    const records = await pb.collection('chat_messages').getFullList();
    const matches = records.filter((r: any) => r.client_id === clientId && r.module === module);

    for (const r of matches) {
      await pb.collection('chat_messages').delete(r.id);
    }

    return NextResponse.json({ success: true, deleted: matches.length });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
