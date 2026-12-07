'use client';

import React, { useMemo, useState } from 'react';
import { Calendar, ExternalLink, FileText, Search, X } from 'lucide-react';
import { FDP_CATEGORIES, type FdpWorkshop } from '@/lib/types';
import { getDrivePreviewUrl } from '@/lib/drive';
import { EmptyState } from './PageHeader';

export function FdpsClient({ fdps }: { fdps: FdpWorkshop[] }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [year, setYear] = useState('All');
  const [previewCertUrl, setPreviewCertUrl] = useState<string | null>(null);

  const years = useMemo(() => {
    const set = new Set(fdps.map((f) => f.year).filter(Boolean));
    return ['All', ...Array.from(set).sort((a, b) => b.localeCompare(a))];
  }, [fdps]);

  const sortedAndFiltered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...fdps]
      .sort((a, b) => (b.start_date || b.year || '').localeCompare(a.start_date || a.year || ''))
      .filter((f) => {
        const catMatch = category === 'All' || f.category === category;
        const yearMatch = year === 'All' || f.year === year;
        const qMatch =
          !q ||
          f.title.toLowerCase().includes(q) ||
          f.institution.toLowerCase().includes(q) ||
          f.description.toLowerCase().includes(q);
        return catMatch && yearMatch && qMatch;
      });
  }, [fdps, search, category, year]);

  return (
    <div className="space-y-8">
      {/* Filters */}
      <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-4 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="relative md:col-span-2">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search FDPs, workshops, institutions..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Filter by category"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
        >
          <option value="All">All Categories</option>
          {FDP_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          aria-label="Filter by year"
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-sky-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y === 'All' ? 'All Years' : y}
            </option>
          ))}
        </select>
      </div>

      {/* Timeline */}
      {sortedAndFiltered.length > 0 ? (
        <div className="relative space-y-6 border-l-2 border-sky-500/30 pl-6">
          {sortedAndFiltered.map((fdp) => (
            <div
              key={fdp.id}
              className="relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60"
            >
              <span className="absolute -left-[33px] top-7 h-3.5 w-3.5 rounded-full border-2 border-white bg-sky-500 dark:border-[#060B18]" />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-md bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                    {fdp.category}
                  </span>
                  {fdp.role && (
                    <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                      Role: {fdp.role}
                    </span>
                  )}
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  {fdp.start_date}
                  {fdp.end_date ? ` – ${fdp.end_date}` : ''}
                  {fdp.duration ? ` (${fdp.duration})` : ''}
                </span>
              </div>

              <h2 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{fdp.title}</h2>
              <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-300">
                {fdp.institution}
              </p>

              {fdp.description && (
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {fdp.description}
                </p>
              )}

              <div className="mt-4 flex flex-wrap gap-3 text-xs">
                {fdp.certificate_url && (
                  <button
                    type="button"
                    onClick={() => setPreviewCertUrl(fdp.certificate_url)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-50 px-3 py-1.5 font-semibold text-sky-700 hover:bg-sky-100 dark:bg-sky-500/10 dark:text-sky-300"
                  >
                    <FileText className="h-3.5 w-3.5" /> View Certificate
                  </button>
                )}
                {fdp.external_url && (
                  <a
                    href={fdp.external_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                  >
                    Programme Link <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Calendar className="h-5 w-5" />}
          title="No FDPs or Workshops Published Yet"
          description="Faculty development programmes, workshops, conferences, and guest lectures can be managed from the Admin Dashboard."
        />
      )}

      {/* Certificate Viewer Modal */}
      {previewCertUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="relative flex h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <span className="text-sm font-semibold text-slate-900 dark:text-white">
                Certificate Preview
              </span>
              <div className="flex items-center gap-3">
                <a
                  href={previewCertUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-sky-600 hover:underline dark:text-sky-400"
                >
                  Open Original
                </a>
                <button
                  type="button"
                  onClick={() => setPreviewCertUrl(null)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <iframe
              src={getDrivePreviewUrl(previewCertUrl)}
              className="h-full w-full flex-1 border-0"
              title="Certificate Preview"
            />
          </div>
        </div>
      )}
    </div>
  );
}
