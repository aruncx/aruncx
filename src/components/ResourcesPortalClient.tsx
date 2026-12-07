'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Download,
  Eye,
  FileText,
  Filter,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  DEPARTMENTS,
  RESOURCE_CATEGORIES,
  SEMESTERS,
  type Subject,
  type TeachingResource,
} from '@/lib/types';
import { getDriveDownloadUrl, getDrivePreviewUrl } from '@/lib/drive';
import { EmptyState } from './PageHeader';

export function ResourcesPortalClient({
  resources,
  subjects,
  schemes,
  initialSearch = '',
}: {
  resources: TeachingResource[];
  subjects: Subject[];
  schemes: string[];
  initialSearch?: string;
}) {
  const [search, setSearch] = useState(initialSearch);
  const [department, setDepartment] = useState('All');
  const [semester, setSemester] = useState('All');
  const [scheme, setScheme] = useState('All');
  const [moduleNum, setModuleNum] = useState('All');
  const [category, setCategory] = useState('All');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [previewResource, setPreviewResource] = useState<TeachingResource | null>(null);

  const filteredSubjects = useMemo(() => {
    return subjects.filter((s) => {
      const deptOk = department === 'All' || s.department === department;
      const semOk = semester === 'All' || s.semester === semester;
      const schemeOk = scheme === 'All' || s.scheme === scheme;
      return deptOk && semOk && schemeOk;
    });
  }, [subjects, department, semester, scheme]);

  const filteredResources = useMemo(() => {
    const q = search.trim().toLowerCase();
    return resources.filter((r) => {
      if (department !== 'All' && r.department !== department) return false;
      if (semester !== 'All' && r.semester !== semester) return false;
      if (scheme !== 'All' && r.scheme !== scheme) return false;
      if (moduleNum !== 'All' && String(r.module_number) !== moduleNum) return false;
      if (category !== 'All' && r.category !== category) return false;
      if (
        selectedSubject !== 'All' &&
        r.subject_id !== selectedSubject &&
        r.subject_code !== selectedSubject
      ) {
        return false;
      }
      if (q) {
        const hay = `${r.title} ${r.subject_name} ${r.subject_code} ${r.module_name} ${r.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [resources, department, semester, scheme, moduleNum, category, selectedSubject, search]);

  const recentResources = useMemo(() => {
    return [...resources]
      .sort((a, b) => (b.upload_date || b.created_at).localeCompare(a.upload_date || a.created_at))
      .slice(0, 4);
  }, [resources]);

  const popularResources = useMemo(() => {
    return [...resources]
      .filter((r) => r.featured || Number(r.downloads_count || 0) > 0)
      .sort((a, b) => Number(b.downloads_count || 0) - Number(a.downloads_count || 0))
      .slice(0, 4);
  }, [resources]);

  const resetFilters = () => {
    setSearch('');
    setDepartment('All');
    setSemester('All');
    setScheme('All');
    setModuleNum('All');
    setCategory('All');
    setSelectedSubject('All');
  };

  return (
    <div className="space-y-8">
      {/* Quick Banner to Question Papers */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-sky-200 bg-sky-50/70 p-5 sm:flex-row sm:items-center dark:border-sky-500/20 dark:bg-sky-500/10">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">
            Looking for Previous University or Series Question Papers?
          </h2>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
            Use the dedicated Question Paper Repository with Regular, Supplementary, Improvement, and Series Exam filters.
          </p>
        </div>
        <Link
          href="/resources/question-papers"
          className="shrink-0 rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-sky-500"
        >
          Open Question Papers &rarr;
        </Link>
      </div>

      {/* Filters Panel */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <Filter className="h-3.5 w-3.5" /> Filter Study Materials
          </span>
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-sky-600 hover:underline dark:text-sky-400"
          >
            Reset Filters
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by subject name, code, or resource title..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>

          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setSelectedSubject('All');
            }}
            aria-label="Department"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="All">All Departments</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={semester}
            onChange={(e) => {
              setSemester(e.target.value);
              setSelectedSubject('All');
            }}
            aria-label="Semester"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="All">All Semesters (S1–S8)</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={scheme}
            onChange={(e) => setScheme(e.target.value)}
            aria-label="Academic Scheme"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="All">All Schemes</option>
            {schemes.map((sc) => (
              <option key={sc} value={sc}>
                {sc}
              </option>
            ))}
          </select>

          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            aria-label="Subject"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="All">All Subjects</option>
            {filteredSubjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.code} — {sub.name}
              </option>
            ))}
          </select>

          <select
            value={moduleNum}
            onChange={(e) => setModuleNum(e.target.value)}
            aria-label="Module"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="All">All Modules</option>
            {['1', '2', '3', '4', '5', '6'].map((m) => (
              <option key={m} value={m}>
                Module {m}
              </option>
            ))}
          </select>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Resource Category"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="All">All Categories</option>
            {RESOURCE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Recently Uploaded & Popular (shown when no search/filter active) */}
      {!search && department === 'All' && semester === 'All' && category === 'All' && (
        <div className="grid gap-6 lg:grid-cols-2">
          {recentResources.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                <FileText className="h-4 w-4 text-sky-500" /> Recently Uploaded
              </h3>
              <div className="mt-4 space-y-2.5">
                {recentResources.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setPreviewResource(r)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 text-left transition hover:border-sky-400 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {r.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {r.subject_code} • {r.department} {r.semester} • {r.category}
                      </p>
                    </div>
                    <Eye className="h-4 w-4 shrink-0 text-sky-500" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {popularResources.length > 0 && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
              <h3 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                <Sparkles className="h-4 w-4 text-amber-500" /> Featured &amp; Popular Resources
              </h3>
              <div className="mt-4 space-y-2.5">
                {popularResources.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setPreviewResource(r)}
                    className="flex w-full items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-3 text-left transition hover:border-sky-400 dark:border-slate-800 dark:bg-slate-950/60"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                        {r.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {r.subject_code} • {r.category}
                      </p>
                    </div>
                    <Eye className="h-4 w-4 shrink-0 text-sky-500" />
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Results List */}
      {filteredResources.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredResources.map((res) => (
            <div
              key={res.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900/60"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-semibold">
                  <span className="rounded-md bg-sky-50 px-2.5 py-1 text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                    {res.category}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    {res.department} • {res.semester} • {res.scheme}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {res.title}
                </h3>

                <p className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-300">
                  {res.subject_code ? `${res.subject_code} — ` : ''}
                  {res.subject_name}
                  {res.module_number ? ` • Module ${res.module_number}` : ''}
                </p>

                {res.description && (
                  <p className="mt-2 line-clamp-2 text-xs text-slate-500 dark:text-slate-400">
                    {res.description}
                  </p>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                <div className="text-[11px] text-slate-400">
                  {res.file_type || 'PDF'} {res.file_size ? `• ${res.file_size}` : ''}
                </div>
                <div className="flex items-center gap-2">
                  {res.drive_url && (
                    <>
                      <button
                        type="button"
                        onClick={() => setPreviewResource(res)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <Eye className="h-3.5 w-3.5" /> Preview
                      </button>
                      <a
                        href={getDriveDownloadUrl(res.drive_url)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
                      >
                        <Download className="h-3.5 w-3.5" /> Download
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<BookOpen className="h-5 w-5" />}
          title="No Teaching Resources Found"
          description="No published study materials match the selected filters yet. Administrators can add subjects and Google Drive resources from /admin."
        />
      )}

      {/* PDF / Google Drive Preview Modal */}
      {previewResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <div className="min-w-0">
                <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {previewResource.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {previewResource.subject_code} {previewResource.subject_name} •{' '}
                  {previewResource.category}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <a
                  href={getDriveDownloadUrl(previewResource.drive_url)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewResource(null)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <iframe
              src={getDrivePreviewUrl(previewResource.drive_url)}
              className="h-full w-full flex-1 border-0 bg-slate-100 dark:bg-slate-950"
              title={previewResource.title}
            />
          </div>
        </div>
      )}
    </div>
  );
}
