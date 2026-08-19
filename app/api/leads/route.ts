import { NextRequest, NextResponse } from 'next/server';
import { leadsToCsv, listLeads } from '@/lib/leads';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function authorized(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token') ?? req.headers.get('x-admin-token');
  const expected = process.env.ADMIN_TOKEN || 'bripica2026';
  return token === expected;
}

export async function GET(req: NextRequest) {
  if (!authorized(req)) return NextResponse.json({ error: 'unauthorized' }, { status: 401 });

  const leads = await listLeads();

  if (req.nextUrl.searchParams.get('format') === 'csv') {
    return new NextResponse(leadsToCsv(leads), {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="bripica-leads-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  }

  return NextResponse.json({ count: leads.length, leads });
}
