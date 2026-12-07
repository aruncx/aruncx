import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { isAppsScriptConfigured } from '@/lib/db';

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  if (!isAppsScriptConfigured()) {
    return NextResponse.json({
      ok: true,
      configured: false,
      data: [],
      message: 'Connect APPS_SCRIPT_URL to browse files in ARUN_XAVIER_PORTFOLIO_DRIVE.',
    });
  }

  try {
    const folder = request.nextUrl.searchParams.get('folder') || '';
    const url = new URL(process.env.APPS_SCRIPT_URL!);
    url.searchParams.set('action', 'driveFiles');
    url.searchParams.set('secret', process.env.APPS_SCRIPT_SECRET || '');
    if (folder) url.searchParams.set('folder', folder);

    const res = await fetch(url.toString(), { cache: 'no-store' });
    if (!res.ok) throw new Error(`Apps Script Drive listing failed: ${res.status}`);
    const json = (await res.json()) as { ok: boolean; data?: unknown[]; error?: string };
    if (!json.ok) throw new Error(json.error || 'Apps Script error');

    return NextResponse.json({ ok: true, configured: true, data: json.data || [] });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to list Drive files' },
      { status: 500 }
    );
  }
}
