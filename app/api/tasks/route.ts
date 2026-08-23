import { NextResponse } from 'next/server';
import { getAuthenticatedPocketBase } from '@/lib/pocketbase';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const clientId = searchParams.get('clientId');

    const pb = await getAuthenticatedPocketBase();
    const records = await pb.collection('tasks').getFullList();
    
    // Filter client-side to guarantee 0 database 400 relation errors
    if (clientId) {
      const filtered = records.filter(r => r.client_id === clientId || !r.client_id);
      return NextResponse.json(filtered);
    }

    return NextResponse.json(records);
  } catch (err: any) {
    console.warn('Tasks fetch fallback:', err.message);
    return NextResponse.json([]);
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const pb = await getAuthenticatedPocketBase();
    const record = await pb.collection('tasks').create(body);
    return NextResponse.json(record, { status: 201 });
  } catch (err: any) {
    console.error('Error creating task:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const body = await req.json();
    const { id, ...updates } = body;
    const pb = await getAuthenticatedPocketBase();
    const updated = await pb.collection('tasks').update(id, updates);
    return NextResponse.json(updated);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    const pb = await getAuthenticatedPocketBase();
    await pb.collection('tasks').delete(id);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
