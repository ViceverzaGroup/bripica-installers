import { NextRequest, NextResponse } from 'next/server';
import { saveLead } from '@/lib/leads';
import { calculateSolar } from '@/lib/solar';

export const runtime = 'nodejs';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'bad-request' }, { status: 400 });
  }

  const email = String(body.email ?? '').trim().toLowerCase();
  const source = body.source === 'contact' ? 'contact' : 'calculator';

  if (!EMAIL_RE.test(email)) return NextResponse.json({ error: 'invalid-email' }, { status: 400 });

  const str = (v: unknown, max = 400) => (typeof v === 'string' ? v.trim().slice(0, max) : undefined);

  let study: Record<string, unknown> | undefined;
  if (source === 'calculator') {
    study = calculateSolar({
      monthlyKwh: Number(body.monthlyKwh) || 0,
      monthlyCost: Number(body.monthlyCost) || 0,
      roofAreaM2: Number(body.roofAreaM2) || undefined,
    }) as unknown as Record<string, unknown>;
  }

  try {
    await saveLead({
      source,
      email,
      name: str(body.name, 120),
      phone: str(body.phone, 40),
      address: str(body.address, 240),
      service: str(body.service, 80),
      message: str(body.message, 2000),
      lang: str(body.lang, 5),
      study,
    });
  } catch (err) {
    console.error('[lead]', err);
    return NextResponse.json({ error: 'storage-error' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, study });
}
