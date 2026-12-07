import { NextRequest, NextResponse } from 'next/server';
import { getAdminSession } from '@/lib/auth';
import { createRecord, deleteRecord, listCollection, updateRecord } from '@/lib/db';
import type { CollectionName } from '@/lib/types';

const VALID_COLLECTIONS: CollectionName[] = [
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
  'logs',
];

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ collection: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { collection } = await context.params;
  if (!VALID_COLLECTIONS.includes(collection as CollectionName)) {
    return NextResponse.json({ ok: false, error: 'Invalid collection' }, { status: 400 });
  }

  try {
    const data = await listCollection(collection as CollectionName, { includeDrafts: true });
    return NextResponse.json({ ok: true, data });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to list collection' },
      { status: 500 }
    );
  }
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ collection: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { collection } = await context.params;
  if (!VALID_COLLECTIONS.includes(collection as CollectionName)) {
    return NextResponse.json({ ok: false, error: 'Invalid collection' }, { status: 400 });
  }

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const created = await createRecord(collection as CollectionName, body, session.email);
    return NextResponse.json({ ok: true, data: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to create record' },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ collection: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { collection } = await context.params;
  if (!VALID_COLLECTIONS.includes(collection as CollectionName)) {
    return NextResponse.json({ ok: false, error: 'Invalid collection' }, { status: 400 });
  }

  try {
    const body = (await request.json()) as { id?: string; key?: string; data?: Record<string, unknown> };
    const id = body.id || body.key;
    if (!id) {
      return NextResponse.json({ ok: false, error: 'Record id or key is required' }, { status: 400 });
    }
    const patch = body.data || body;
    const updated = await updateRecord(collection as CollectionName, id, patch, session.email);
    if (!updated) {
      return NextResponse.json({ ok: false, error: 'Record not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, data: updated });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to update record' },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ collection: string }> }
) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 });

  const { collection } = await context.params;
  if (!VALID_COLLECTIONS.includes(collection as CollectionName)) {
    return NextResponse.json({ ok: false, error: 'Invalid collection' }, { status: 400 });
  }

  try {
    const id = request.nextUrl.searchParams.get('id');
    if (!id) {
      return NextResponse.json({ ok: false, error: 'Query param id is required' }, { status: 400 });
    }
    const deleted = await deleteRecord(collection as CollectionName, id, session.email);
    if (!deleted) {
      return NextResponse.json({ ok: false, error: 'Record not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true, id });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : 'Failed to delete record' },
      { status: 500 }
    );
  }
}
