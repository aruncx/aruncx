import { NextRequest, NextResponse } from 'next/server';
import { listCollection } from '@/lib/db';
import type { CollectionName } from '@/lib/types';

const PUBLIC_COLLECTIONS: CollectionName[] = [
  'profile',
  'projects',
  'fdps',
  'resources',
  'subjects',
  'modules',
  'publications',
  'achievements',
  'blog',
  'social',
  'settings',
];

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ collection: string }> }
) {
  const { collection } = await context.params;
  if (!PUBLIC_COLLECTIONS.includes(collection as CollectionName)) {
    return NextResponse.json({ ok: false, error: 'Collection not found' }, { status: 404 });
  }

  try {
    const data = await listCollection(collection as CollectionName, { includeDrafts: false });
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to fetch data' },
      { status: 500 }
    );
  }
}
