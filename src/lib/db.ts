import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { INITIAL_SEED_DATA } from './seed-data';
import type {
  Achievement,
  ActivityLog,
  BlogPost,
  CollectionName,
  FdpWorkshop,
  LocalStoreShape,
  ProfileData,
  Project,
  Publication,
  SiteSetting,
  SocialLink,
  Subject,
  SubjectModule,
  TeachingResource,
} from './types';

const LOCAL_DB_PATH = path.join(
  process.env.VERCEL ? '/tmp' : process.cwd(),
  '.local-db.json'
);

let memoryStore: LocalStoreShape | null = null;

export function isAppsScriptConfigured(): boolean {
  const url = process.env.APPS_SCRIPT_URL;
  return Boolean(url && !url.includes('YOUR_DEPLOYMENT_ID') && url.startsWith('https://'));
}

async function readLocalStore(): Promise<LocalStoreShape> {
  if (memoryStore) return memoryStore;
  try {
    const raw = await fs.readFile(LOCAL_DB_PATH, 'utf8');
    memoryStore = JSON.parse(raw) as LocalStoreShape;
    return memoryStore;
  } catch {
    memoryStore = structuredClone(INITIAL_SEED_DATA);
    try {
      await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(memoryStore, null, 2), 'utf8');
    } catch {
      /* Read-only filesystem: keep in-memory store */
    }
    return memoryStore;
  }
}

async function writeLocalStore(store: LocalStoreShape): Promise<void> {
  memoryStore = store;
  try {
    await fs.writeFile(LOCAL_DB_PATH, JSON.stringify(store, null, 2), 'utf8');
  } catch {
    /* Read-only filesystem: keep in-memory store */
  }
}

async function callAppsScript<T>(
  method: 'GET' | 'POST',
  params: Record<string, string>,
  body?: Record<string, unknown>
): Promise<T> {
  const baseUrl = process.env.APPS_SCRIPT_URL!;
  const secret = process.env.APPS_SCRIPT_SECRET || '';

  if (method === 'GET') {
    const url = new URL(baseUrl);
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') url.searchParams.set(k, v);
    });
    if (secret && params.includeDrafts === 'true') {
      url.searchParams.set('secret', secret);
    }
    const res = await fetch(url.toString(), { next: { revalidate: params.includeDrafts === 'true' ? 0 : 60 } });
    if (!res.ok) throw new Error(`Apps Script GET failed: ${res.status}`);
    const json = (await res.json()) as { ok: boolean; data: T; error?: string };
    if (!json.ok) throw new Error(json.error || 'Apps Script error');
    return json.data;
  }

  const res = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...body, secret }),
    cache: 'no-store',
  });
  if (!res.ok) throw new Error(`Apps Script POST failed: ${res.status}`);
  const json = (await res.json()) as { ok: boolean; data: T; error?: string };
  if (!json.ok) throw new Error(json.error || 'Apps Script error');
  return json.data;
}

export async function listCollection<T = Record<string, unknown>>(
  collection: CollectionName,
  options: { includeDrafts?: boolean } = {}
): Promise<T[]> {
  if (isAppsScriptConfigured()) {
    try {
      return await callAppsScript<T[]>('GET', {
        action: 'list',
        collection,
        includeDrafts: options.includeDrafts ? 'true' : 'false',
        limit: '200',
      });
    } catch (err) {
      console.error(`[db] Apps Script fallback for ${collection}:`, err);
    }
  }

  const store = await readLocalStore();
  const rows = (store[collection] || []) as unknown as Array<Record<string, unknown>>;
  if (
    !options.includeDrafts &&
    collection !== 'profile' &&
    collection !== 'settings' &&
    collection !== 'logs'
  ) {
    return rows.filter((r) => r.published === true) as unknown as T[];
  }
  return rows as unknown as T[];
}

export async function getRecordById<T = Record<string, unknown>>(
  collection: CollectionName,
  idOrSlug: string,
  options: { includeDrafts?: boolean } = {}
): Promise<T | null> {
  const items = await listCollection<Record<string, unknown>>(collection, options);
  const found = items.find(
    (item) => item.id === idOrSlug || item.slug === idOrSlug || item.key === idOrSlug
  );
  return (found as T) || null;
}

export async function createRecord<T extends Record<string, unknown>>(
  collection: CollectionName,
  data: Partial<T>,
  actor = 'admin'
): Promise<T> {
  const now = new Date().toISOString();
  const id = (data.id as string) || `${collection}-${crypto.randomUUID().slice(0, 8)}`;
  const record = {
    ...data,
    id,
    created_at: (data.created_at as string) || now,
    updated_at: now,
  } as unknown as T;

  if (isAppsScriptConfigured()) {
    return callAppsScript<T>('POST', {}, { action: 'create', collection, data: record, actor });
  }

  const store = await readLocalStore();
  const list = store[collection] as unknown as Array<Record<string, unknown>>;
  list.unshift(record);
  store.logs.unshift({
    id: `log-${crypto.randomUUID().slice(0, 8)}`,
    timestamp: now,
    actor,
    action: 'CREATE',
    collection: collection.toUpperCase(),
    record_id: id,
    summary: String(record.title || record.name || id),
  });
  store.logs = store.logs.slice(0, 100);
  await writeLocalStore(store);
  return record;
}

export async function updateRecord<T extends Record<string, unknown>>(
  collection: CollectionName,
  id: string,
  patch: Partial<T>,
  actor = 'admin'
): Promise<T | null> {
  const now = new Date().toISOString();
  const payload = { ...patch, updated_at: now };

  if (isAppsScriptConfigured()) {
    return callAppsScript<T>('POST', {}, { action: 'update', collection, id, data: payload, actor });
  }

  const store = await readLocalStore();
  const list = store[collection] as unknown as Array<Record<string, unknown>>;
  const idx = list.findIndex((r) => r.id === id || r.key === id);
  if (idx === -1) return null;

  const updated = { ...list[idx], ...payload } as unknown as T;
  list[idx] = updated;
  store.logs.unshift({
    id: `log-${crypto.randomUUID().slice(0, 8)}`,
    timestamp: now,
    actor,
    action: 'UPDATE',
    collection: collection.toUpperCase(),
    record_id: id,
    summary: String(updated.title || updated.name || id),
  });
  store.logs = store.logs.slice(0, 100);
  await writeLocalStore(store);
  return updated;
}

export async function deleteRecord(
  collection: CollectionName,
  id: string,
  actor = 'admin'
): Promise<boolean> {
  if (isAppsScriptConfigured()) {
    await callAppsScript('POST', {}, { action: 'delete', collection, id, actor });
    return true;
  }

  const store = await readLocalStore();
  const list = store[collection] as unknown as Array<Record<string, unknown>>;
  const idx = list.findIndex((r) => r.id === id || r.key === id);
  if (idx === -1) return false;

  const removed = list[idx];
  list.splice(idx, 1);
  store.logs.unshift({
    id: `log-${crypto.randomUUID().slice(0, 8)}`,
    timestamp: new Date().toISOString(),
    actor,
    action: 'DELETE',
    collection: collection.toUpperCase(),
    record_id: id,
    summary: `Deleted ${String(removed.title || removed.name || id)}`,
  });
  store.logs = store.logs.slice(0, 100);
  await writeLocalStore(store);
  return true;
}

export async function getProfile(): Promise<ProfileData> {
  const rows = await listCollection<ProfileData>('profile', { includeDrafts: false });
  return rows[0] || INITIAL_SEED_DATA.profile[0];
}

export async function getSettingsMap(): Promise<Record<string, string>> {
  const rows = await listCollection<SiteSetting>('settings', { includeDrafts: false });
  const map: Record<string, string> = {};
  rows.forEach((r) => {
    map[r.key] = r.value;
  });
  return map;
}

export async function getSocialLinks(includeDrafts = false): Promise<SocialLink[]> {
  const rows = await listCollection<SocialLink>('social', { includeDrafts });
  return rows.sort((a, b) => Number(a.sort_order || 0) - Number(b.sort_order || 0));
}

export async function getPublicBundle() {
  const [profile, projects, fdps, resources, subjects, publications, achievements, blog, social, settings] =
    await Promise.all([
      getProfile(),
      listCollection<Project>('projects'),
      listCollection<FdpWorkshop>('fdps'),
      listCollection<TeachingResource>('resources'),
      listCollection<Subject>('subjects'),
      listCollection<Publication>('publications'),
      listCollection<Achievement>('achievements'),
      listCollection<BlogPost>('blog'),
      getSocialLinks(false),
      getSettingsMap(),
    ]);

  return {
    profile,
    projects,
    fdps,
    resources,
    subjects,
    publications,
    achievements,
    blog,
    social,
    settings,
  };
}

export async function getAdminOverviewStats() {
  const [projects, fdps, subjects, resources, publications, achievements, blog, logs] = await Promise.all([
    listCollection<Project>('projects', { includeDrafts: true }),
    listCollection<FdpWorkshop>('fdps', { includeDrafts: true }),
    listCollection<Subject>('subjects', { includeDrafts: true }),
    listCollection<TeachingResource>('resources', { includeDrafts: true }),
    listCollection<Publication>('publications', { includeDrafts: true }),
    listCollection<Achievement>('achievements', { includeDrafts: true }),
    listCollection<BlogPost>('blog', { includeDrafts: true }),
    listCollection<ActivityLog>('logs', { includeDrafts: true }),
  ]);

  const all = [...projects, ...fdps, ...subjects, ...resources, ...publications, ...achievements, ...blog];
  const published = all.filter((i) => i.published).length;
  const drafts = all.length - published;

  return {
    counts: {
      projects: projects.length,
      fdps: fdps.length,
      subjects: subjects.length,
      resources: resources.length,
      publications: publications.length,
      achievements: achievements.length,
      blog: blog.length,
      published,
      drafts,
    },
    recentLogs: logs.slice(0, 12),
    backendMode: isAppsScriptConfigured() ? 'google-sheets' : 'local-json-fallback',
  };
}

export type { SubjectModule };
