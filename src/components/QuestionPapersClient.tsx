'use client';

import React, { useMemo, useState } from 'react';
import { Download, Eye, FileQuestion, LayoutGrid, Table as TableIcon, X } from 'lucide-react';
import { DEPARTMENTS, EXAM_TYPES, SEMESTERS, type Subject, type TeachingResource } from '@/lib/types';
import { getDriveDownloadUrl, getDrivePreviewUrl } from '@/lib/drive';
import { EmptyState } from './PageHeader';

export function QuestionPapersClient({
  papers,
  subjects,
  schemes,
}: {
  papers: TeachingResource[];
  subjects: Subject[];
  schemes: string[];
}) {
  const [department, setDepartment] = useState('All');
  const [semester, setSemester] = useState('All');
  const [subject, setSubject] = useState('All');
  const [scheme, setScheme] = useState('All');
  const [examType, setExamType] = useState('All');
  const [examYear, setExamYear] = useState('All');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [previewPaper, setPreviewPaper] = useState<TeachingResource | null>(null);

  const years = useMemo(() => {
    const set = new Set(papers.map((p) => p.exam_year).filter(Boolean));
    return ['All', ...Array.from(set).sort((a, b) => b.localeCompare(a))];
  }, [papers]);

  const filtered = useMemo(() => {
    return papers.filter((p) => {
      if (department !== 'All' && p.department !== department) return false;
      if (semester !== 'All' && p.semester !== semester) return false;
      if (scheme !== 'All' && p.scheme !== scheme) return false;
      if (examType !== 'All' && p.exam_type !== examType) return false;
      if (examYear !== 'All' && p.exam_year !== examYear) return false;
      if (subject !== 'All' && p.subject_id !== subject && p.subject_code !== subject) return false;
      return true;
    });
  }, [papers, department, semester, subject, scheme, examType, examYear]);

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            aria-label="Department"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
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
            onChange={(e) => setSemester(e.target.value)}
            aria-label="Semester"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="All">All Semesters</option>
            {SEMESTERS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            aria-label="Subject"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="All">All Subjects</option>
            {subjects.map((sub) => (
              <option key={sub.id} value={sub.id}>
                {sub.code} — {sub.name}
              </option>
            ))}
          </select>

          <select
            value={scheme}
            onChange={(e) => setScheme(e.target.value)}
            aria-label="Scheme"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="All">All Schemes</option>
            {schemes.map((sc) => (
              <option key={sc} value={sc}>
                {sc}
              </option>
            ))}
          </select>

          <select
            value={examType}
            onChange={(e) => setExamType(e.target.value)}
            aria-label="Examination Type"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            <option value="All">All Exam Types</option>
            {EXAM_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={examYear}
            onChange={(e) => setExamYear(e.target.value)}
            aria-label="Examination Year"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-white"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y === 'All' ? 'All Years' : y}
              </option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Showing {filtered.length} question paper{filtered.length === 1 ? '' : 's'}
          </span>
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 p-0.5 dark:border-slate-700">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`rounded-md p-1.5 ${
                viewMode === 'table'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
              title="Table View"
            >
              <TableIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`rounded-md p-1.5 ${
                viewMode === 'cards'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400'
              }`}
              title="Card View"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={<FileQuestion className="h-5 w-5" />}
          title="No Question Papers Available Yet"
          description="Previous University and Series Examination question papers can be uploaded and linked in Admin → Teaching Resources with category 'Previous Question Papers'."
        />
      ) : viewMode === 'table' ? (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-950/60">
              <tr>
                <th className="px-5 py-3.5">Title &amp; Subject</th>
                <th className="px-4 py-3.5">Dept / Sem</th>
                <th className="px-4 py-3.5">Scheme</th>
                <th className="px-4 py-3.5">Exam Type</th>
                <th className="px-4 py-3.5">Year</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filtered.map((paper) => (
                <tr key={paper.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="px-5 py-4">
                    <div className="font-semibold text-slate-900 dark:text-white">{paper.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {paper.subject_code} {paper.subject_name}
                    </div>
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600 dark:text-slate-300">
                    {paper.department} • {paper.semester}
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600 dark:text-slate-300">
                    {paper.scheme}
                  </td>
                  <td className="px-4 py-4 text-xs text-slate-600 dark:text-slate-300">
                    {paper.exam_type || 'Regular'}
                  </td>
                  <td className="px-4 py-4 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    {paper.exam_year || '—'}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex gap-2">
                      {paper.drive_url && (
                        <>
                          <button
                            type="button"
                            onClick={() => setPreviewPaper(paper)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200"
                          >
                            <Eye className="h-3.5 w-3.5" /> Preview
                          </button>
                          <a
                            href={getDriveDownloadUrl(paper.drive_url)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-sky-500"
                          >
                            <Download className="h-3.5 w-3.5" /> Download
                          </a>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((paper) => (
            <div
              key={paper.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-semibold text-sky-600 dark:text-sky-400">
                  <span>{paper.exam_type || 'Regular'}</span>
                  <span>{paper.exam_year}</span>
                </div>
                <h3 className="mt-2 text-base font-bold text-slate-900 dark:text-white">
                  {paper.title}
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {paper.subject_code} {paper.subject_name} • {paper.department} {paper.semester} •{' '}
                  {paper.scheme}
                </p>
              </div>
              {paper.drive_url && (
                <div className="mt-4 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setPreviewPaper(paper)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                  >
                    <Eye className="h-3.5 w-3.5" /> Preview
                  </button>
                  <a
                    href={getDriveDownloadUrl(paper.drive_url)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <Download className="h-3.5 w-3.5" /> Download
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {previewPaper && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
          <div className="flex h-[88vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-800 bg-white shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3 dark:border-slate-800">
              <span className="truncate text-sm font-bold text-slate-900 dark:text-white">
                {previewPaper.title}
              </span>
              <button
                type="button"
                onClick={() => setPreviewPaper(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <iframe
              src={getDrivePreviewUrl(previewPaper.drive_url)}
              className="h-full w-full flex-1 border-0"
              title={previewPaper.title}
            />
          </div>
        </div>
      )}
    </div>
  );
}
