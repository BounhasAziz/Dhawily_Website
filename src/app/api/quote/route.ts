import { NextRequest, NextResponse } from 'next/server';
import { computePrice } from '@/lib/pricing';

export async function POST(req: NextRequest) {
  try {
    const { width_cm, height_cm, path_length_cm, cuts } = await req.json();
    if (!width_cm || !height_cm || !path_length_cm)
      return NextResponse.json({ error: 'Invalid inputs' }, { status: 400 });
    return NextResponse.json({ success: true, breakdown: computePrice({ width_cm, height_cm, path_length_cm, cuts: cuts || 1 }) });
  } catch { return NextResponse.json({ error: 'Server error' }, { status: 500 }); }
}
