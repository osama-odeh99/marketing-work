import { NextResponse } from 'next/server';
import { getAuthenticatedPocketBase } from '@/lib/pocketbase';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const clientId = searchParams.get('clientId');

    if (!clientId) {
      return NextResponse.json(null);
    }

    const pb = await getAuthenticatedPocketBase();
    const records = await pb.collection('marketing_strategies').getFullList();

    const match = records.find((r: any) => r.client_id === clientId);
    if (match) {
      let parsed = {};
      try {
        if (match.raw_strategy_json) parsed = JSON.parse(match.raw_strategy_json);
      } catch {}
      return NextResponse.json({
        id: match.id,
        client_id: match.client_id,
        title: match.title,
        ...parsed
      });
    }

    // Strictly return null if this client does not have a strategy yet
    return NextResponse.json(null);
  } catch (err: any) {
    console.error('Error fetching marketing strategy:', err);
    return NextResponse.json(null, { status: 200 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { client_id, ...strategyData } = body;

    if (!client_id) {
      return NextResponse.json({ error: 'client_id is required' }, { status: 400 });
    }

    const pb = await getAuthenticatedPocketBase();
    const records = await pb.collection('marketing_strategies').getFullList();
    const existing = records.find((r: any) => r.client_id === client_id);

    const payload = {
      client_id,
      title: strategyData.title || 'V-Search Marketing Strategy',
      summary: strategyData.step1_product_definition?.unique_value || strategyData.summary || '',
      raw_strategy_json: JSON.stringify(strategyData)
    };

    let result;
    if (existing) {
      result = await pb.collection('marketing_strategies').update(existing.id, payload);
    } else {
      result = await pb.collection('marketing_strategies').create(payload);
    }

    return NextResponse.json({
      id: result.id,
      client_id: result.client_id,
      ...strategyData
    }, { status: 200 });
  } catch (err: any) {
    console.error('Error saving marketing strategy:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
