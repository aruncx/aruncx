import { NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { getAdminOverviewStats } from '@/lib/db';

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  try {
    const stats = await getAdminOverviewStats();
    return NextResponse.json({ ok: true, data: stats });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to load stats' },
      { status: 500 }
    );
  }
}
