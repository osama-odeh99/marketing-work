import { NextResponse } from 'next/server';
import { getAuthenticatedPocketBase } from '@/lib/pocketbase';

const DEFAULT_CLIENTS = [
  {
    id: 'default-apex',
    name: 'Apex Marketing Lab',
    industry: 'E-commerce & SaaS Growth',
    target_audience: 'B2B Founders & E-commerce store owners looking to scale profitably using direct-response funnels.',
    brand_voice: 'Direct-Response, Authoritative, Analytical, High-Converting',
    usp: 'Scientific advertising and neuro-copywriting frameworks derived from 1,796 course vectors.',
    primary_color: '#a855f7',
    secondary_color: '#06b6d4',
    website_url: 'https://apexmarketing.io',
    custom_prompt_rules: 'Always adhere to the PAS and AIDA framework. Emphasize risk reversal and high-converting offer mechanisms.'
  }
];

export async function GET() {
  try {
    const pb = await getAuthenticatedPocketBase();
    const records = await pb.collection('clients').getFullList({ sort: '-created' });
    if (records.length > 0) {
      return NextResponse.json(records);
    }
    return NextResponse.json(DEFAULT_CLIENTS);
  } catch (err: any) {
    console.warn('PocketBase clients fallback to default:', err.message);
    return NextResponse.json(DEFAULT_CLIENTS);
  }
}

export async function POST(req: Request) {
  let body: any = {};
  try {
    body = await req.json();
    const pb = await getAuthenticatedPocketBase();
    const record = await pb.collection('clients').create(body);
    return NextResponse.json(record, { status: 201 });
  } catch (err: any) {
    console.error('Error creating client in PocketBase:', err);
    const fallbackClient = {
      id: `client-${Date.now().toString(36)}`,
      ...body,
      created: new Date().toISOString()
    };
    return NextResponse.json(fallbackClient, { status: 201 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Client ID is required' }, { status: 400 });
    }

    const pb = await getAuthenticatedPocketBase();

    // 1. Delete associated strategies
    try {
      const strategies = await pb.collection('marketing_strategies').getFullList({ filter: `client_id = "${id}"` });
      for (const s of strategies) {
        await pb.collection('marketing_strategies').delete(s.id).catch(() => {});
      }
    } catch (e) {}

    // 2. Delete associated chat messages
    try {
      const msgs = await pb.collection('chat_messages').getFullList({ filter: `client_id = "${id}"` });
      for (const m of msgs) {
        await pb.collection('chat_messages').delete(m.id).catch(() => {});
      }
    } catch (e) {}

    // 3. Delete associated content calendar & tasks
    try {
      const cals = await pb.collection('content_calendar').getFullList({ filter: `client_id = "${id}"` });
      for (const c of cals) {
        await pb.collection('content_calendar').delete(c.id).catch(() => {});
      }
    } catch (e) {}

    try {
      const tasks = await pb.collection('tasks').getFullList({ filter: `client_id = "${id}"` });
      for (const t of tasks) {
        await pb.collection('tasks').delete(t.id).catch(() => {});
      }
    } catch (e) {}

    // 4. Delete the client itself
    await pb.collection('clients').delete(id);

    return NextResponse.json({ success: true, message: 'Workspace deleted successfully' });
  } catch (err: any) {
    console.error('Error deleting client from PocketBase:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
