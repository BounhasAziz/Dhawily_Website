import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { name, email, message } = await req.json();
    if (!name?.trim() || !email?.trim() || !message?.trim())
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    console.log('[Contact]', { name, email, message, time: new Date().toISOString() });
    return NextResponse.json({ success: true });
  } catch { return NextResponse.json({ error: 'Server error' }, { status: 500 }); }
}
