'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import type { CollectionName } from '@/lib/types';

export interface FieldSchema {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'boolean' | 'array' | 'number' | 'date';
  options?: readonly string[];
  required?: boolean;
  placeholder?: string;
}

export interface CollectionConfig {
  collection: CollectionName;
  title: string;
  subtitle: string;
  idField?: 'id' | 'key';
  hasPublish?: boolean;
  hasFeatured?: boolean;
  previewBaseUrl?: string;
  fields: FieldSchema[];
}

const PAGE_SIZE = 10;

export function AdminCollectionManager({
  config,
  onNotify,
  onStatsChange,
}: {
  config: CollectionConfig;
  onNotify: (type: 'success' | 'error', message: string) => void;
  onStatsChange?: () => void;
}) {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [page, setPage] = useState(1);

  const [editingItem, setEditingItem] = useState<Record<string, unknown> | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Record<string, unknown> | null>(null);
  const [driveFiles, setDriveFiles] = useState<
    Array<{ id: string; name: string; url: string; folder: string }>
  >([]);
  const [showDrivePicker, setShowDrivePicker] = useState(false);
  const [loadingDrive, setLoadingDrive] = useState(false);

  const openDriveBrowser = async () => {
    setShowDrivePicker(true);
    setLoadingDrive(true);
    try {
      const res = await fetch('/api/admin/drive');
      const json = (await res.json()) as {
        ok: boolean;
        configured?: boolean;
        data?: Array<{ id: string; name: string; url: string; folder: string }>;
        message?: string;
      };
      if (json.ok && json.data) {
        setDriveFiles(json.data);
        if (json.configured === false && json.message) {
          onNotify('error', json.message);
        }
      }
    } catch {
      onNotify('error', 'Could not load Drive files.');
    } finally {
      setLoadingDrive(false);
    }
  };

  const idField = config.idField || 'id';

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/${config.collection}`);
      const json = (await res.json()) as {
        ok: boolean;
        data?: Array<Record<string, unknown>>;
        error?: string;
      };
      if (!res.ok || !json.ok) throw new Error(json.error || 'Failed to fetch');
      setItems(json.data || []);
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Failed to load items');
    } finally {
      setLoading(false);
    }
  }, [config.collection, onNotify]);

  useEffect(() => {
    setPage(1);
    setSearch('');
    setStatusFilter('all');
    loadItems();
  }, [loadItems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      if (config.hasPublish !== false) {
        if (statusFilter === 'published' && item.published !== true) return false;
        if (statusFilter === 'draft' && item.published === true) return false;
      }
      if (q && !JSON.stringify(item).toLowerCase().includes(q)) return false;
      return true;
    });
  }, [items, search, statusFilter, config.hasPublish]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const openCreate = () => {
    const initial: Record<string, unknown> = {};
    config.fields.forEach((f) => {
      if (f.type === 'boolean') initial[f.key] = false;
      else if (f.type === 'array') initial[f.key] = [];
      else if (f.type === 'number') initial[f.key] = 0;
      else initial[f.key] = '';
    });
    setEditingItem(initial);
    setIsCreating(true);
  };

  const openEdit = (item: Record<string, unknown>) => {
    setEditingItem({ ...item });
    setIsCreating(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    setSaving(true);
    try {
      const method = isCreating ? 'POST' : 'PATCH';
      const payload = isCreating
        ? editingItem
        : { id: editingItem[idField], data: editingItem };

      const res = await fetch(`/api/admin/${config.collection}`, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || 'Save failed');

      onNotify('success', isCreating ? 'Record created.' : 'Record updated.');
      setEditingItem(null);
      await loadItems();
      onStatsChange?.();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const toggleFlag = async (item: Record<string, unknown>, field: 'published' | 'featured') => {
    try {
      const res = await fetch(`/api/admin/${config.collection}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: item[idField],
          data: { [field]: !item[field] },
        }),
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || 'Update failed');
      onNotify(
        'success',
        field === 'published'
          ? !item[field]
            ? 'Published record.'
            : 'Moved to drafts.'
          : 'Updated featured status.'
      );
      await loadItems();
      onStatsChange?.();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Update failed');
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      const id = String(deleteTarget[idField]);
      const res = await fetch(`/api/admin/${config.collection}?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const json = (await res.json()) as { ok: boolean; error?: string };
      if (!res.ok || !json.ok) throw new Error(json.error || 'Delete failed');
      onNotify('success', 'Record deleted.');
      setDeleteTarget(null);
      await loadItems();
      onStatsChange?.();
    } catch (err) {
      onNotify('error', err instanceof Error ? err.message : 'Delete failed');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{config.title}</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{config.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-500"
        >
          <Plus className="h-4 w-4" /> Add New
        </button>
      </div>

      {/* Search & Status Filter */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/60">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder={`Search ${config.title.toLowerCase()}...`}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        {config.hasPublish !== false && (
          <div className="flex gap-1.5">
            {(['all', 'published', 'draft'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold capitalize ${
                  statusFilter === st
                    ? 'bg-sky-600 text-white'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-400">Loading records...</div>
        ) : paged.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No records found. Click &ldquo;Add New&rdquo; to create one.
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950/60">
              <tr>
                <th className="px-5 py-3">Title / Identifier</th>
                <th className="px-4 py-3">Category / Info</th>
                {config.hasPublish !== false && <th className="px-4 py-3">Status</th>}
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {paged.map((item) => {
                const titleText = String(
                  item.title || item.name || item.label || item.key || item[idField]
                );
                const subText = String(
                  item.category ||
                    item.code ||
                    item.platform ||
                    item.description ||
                    item.value ||
                    ''
                );
                const isPub = item.published === true;
                const isFeat = item.featured === true;

                return (
                  <tr key={String(item[idField])} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                    <td className="px-5 py-3.5">
                      <div className="font-semibold text-slate-900 dark:text-white">{titleText}</div>
                      <div className="text-[11px] text-slate-400">{String(item[idField])}</div>
                    </td>
                    <td className="max-w-xs truncate px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {subText}
                    </td>
                    {config.hasPublish !== false && (
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isPub
                              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {isPub ? 'Published' : 'Draft'}
                        </span>
                      </td>
                    )}
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {config.previewBaseUrl && (
                          <a
                            href={`${config.previewBaseUrl}${String(item.slug || item.id || '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Preview"
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        {config.hasFeatured !== false && (
                          <button
                            type="button"
                            onClick={() => toggleFlag(item, 'featured')}
                            title={isFeat ? 'Remove Featured' : 'Mark Featured'}
                            className={`rounded-lg p-1.5 ${
                              isFeat
                                ? 'text-amber-500 hover:bg-amber-500/10'
                                : 'text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                            }`}
                          >
                            <Star className="h-4 w-4" fill={isFeat ? 'currentColor' : 'none'} />
                          </button>
                        )}
                        {config.hasPublish !== false && (
                          <button
                            type="button"
                            onClick={() => toggleFlag(item, 'published')}
                            title={isPub ? 'Unpublish' : 'Publish'}
                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            {isPub ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          title="Edit"
                          className="rounded-lg p-1.5 text-sky-600 hover:bg-sky-50 dark:text-sky-400 dark:hover:bg-sky-500/10"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        {config.idField !== 'key' && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            title="Delete"
                            className="rounded-lg p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>
            Page {page} of {totalPages} ({filtered.length} records)
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40 dark:border-slate-700"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40 dark:border-slate-700"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Create / Edit Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isCreating ? `Add ${config.title}` : `Edit ${config.title}`}
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="flex-1 space-y-4 overflow-y-auto p-6">
              {config.fields.map((field) => {
                const val = editingItem[field.key];
                if (field.type === 'boolean') {
                  return (
                    <label key={field.key} className="flex items-center gap-2.5 text-sm">
                      <input
                        type="checkbox"
                        checked={Boolean(val)}
                        onChange={(e) =>
                          setEditingItem({ ...editingItem, [field.key]: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-slate-300"
                      />
                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {field.label}
                      </span>
                    </label>
                  );
                }

                if (field.type === 'select') {
                  return (
                    <div key={field.key}>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {field.label}
                      </label>
                      <select
                        required={field.required}
                        value={String(val || '')}
                        onChange={(e) =>
                          setEditingItem({ ...editingItem, [field.key]: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      >
                        <option value="">Select {field.label}</option>
                        {(field.options || []).map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }

                if (field.type === 'textarea') {
                  return (
                    <div key={field.key}>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {field.label}
                      </label>
                      <textarea
                        rows={4}
                        required={field.required}
                        value={String(val || '')}
                        placeholder={field.placeholder}
                        onChange={(e) =>
                          setEditingItem({ ...editingItem, [field.key]: e.target.value })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                  );
                }

                if (field.type === 'array') {
                  const arrStr = Array.isArray(val) ? val.join(', ') : String(val || '');
                  return (
                    <div key={field.key}>
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {field.label} (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={arrStr}
                        placeholder={field.placeholder}
                        onChange={(e) =>
                          setEditingItem({
                            ...editingItem,
                            [field.key]: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                      />
                    </div>
                  );
                }

                return (
                  <div key={field.key}>
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                        {field.label}
                      </label>
                      {field.key === 'drive_url' && (
                        <button
                          type="button"
                          onClick={openDriveBrowser}
                          className="text-[11px] font-semibold text-sky-600 hover:underline dark:text-sky-400"
                        >
                          Browse Portfolio Drive
                        </button>
                      )}
                    </div>
                    <input
                      type={field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
                      required={field.required}
                      value={String(val || '')}
                      placeholder={field.placeholder}
                      onChange={(e) =>
                        setEditingItem({
                          ...editingItem,
                          [field.key]:
                            field.type === 'number' ? Number(e.target.value) : e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                    />
                  </div>
                );
              })}

              <div className="flex justify-end gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-500 disabled:opacity-60"
                >
                  {saving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Drive File Picker Modal */}
      {showDrivePicker && editingItem && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="flex max-h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-800 bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Select File from ARUN_XAVIER_PORTFOLIO_DRIVE
              </h4>
              <button
                type="button"
                onClick={() => setShowDrivePicker(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {loadingDrive ? (
                <p className="text-center text-xs text-slate-400 py-6">Loading Drive files...</p>
              ) : driveFiles.length === 0 ? (
                <p className="text-center text-xs text-slate-500 py-6">
                  No files found in ARUN_XAVIER_PORTFOLIO_DRIVE subfolders yet.
                </p>
              ) : (
                driveFiles.map((file) => (
                  <button
                    key={file.id}
                    type="button"
                    onClick={() => {
                      setEditingItem({ ...editingItem, drive_url: file.url });
                      setShowDrivePicker(false);
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-3 text-left text-xs hover:border-sky-500 dark:border-slate-800"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate font-semibold text-slate-900 dark:text-white">
                        {file.name}
                      </div>
                      <div className="text-[11px] text-slate-400">{file.folder}</div>
                    </div>
                    <span className="shrink-0 font-semibold text-sky-600 dark:text-sky-400">
                      Select
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-white p-6 shadow-2xl dark:bg-slate-900">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Confirm Deletion</h3>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Are you sure you want to permanently delete{' '}
              <span className="font-semibold">
                {String(deleteTarget.title || deleteTarget.name || deleteTarget[idField])}
              </span>
              ? This action cannot be undone.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-500"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
