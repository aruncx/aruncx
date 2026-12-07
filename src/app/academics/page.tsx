import React from 'react';
import Link from 'next/link';
import { BookOpen, Building2, FlaskConical, GraduationCap, Lightbulb } from 'lucide-react';
import { getProfile, listCollection } from '@/lib/db';
import type { FdpWorkshop, Subject } from '@/lib/types';
import { PageHeader } from '@/components/PageHeader';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Academic Profile',
  description: 'Academic profile, teaching philosophy, subjects handled, and laboratory courses of Arun Xavier.',
};

export default async function AcademicsPage() {
  const [profile, subjects, fdps] = await Promise.all([
    getProfile(),
    listCollection<Subject>('subjects'),
    listCollection<FdpWorkshop>('fdps'),
  ]);

  return (
    <div className="bg-slate-50 pb-20 dark:bg-[#060B18]">
      <PageHeader
        eyebrow="Academics"
        title="Academic Profile"
        description={`${profile.designation}, Department of ${profile.department} at ${profile.institution}.`}
        action={{ label: 'Teaching Resources Portal', href: '/resources' }}
      />

      <div className="mx-auto mt-12 max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        {/* Institution Summary */}
        <div className="grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <Building2 className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <h2 className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Institution
            </h2>
            <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
              {profile.institution}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{profile.location}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <GraduationCap className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <h2 className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Designation &amp; Department
            </h2>
            <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
              {profile.designation}
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{profile.department}</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <BookOpen className="h-5 w-5 text-sky-600 dark:text-sky-400" />
            <h2 className="mt-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Teaching Experience
            </h2>
            <p className="mt-1 text-base font-bold text-slate-900 dark:text-white">
              {profile.years_experience}+ Years
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Engineering Undergraduate Education
            </p>
          </div>
        </div>

        {/* Teaching Philosophy */}
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex items-center gap-2.5 text-sky-600 dark:text-sky-400">
            <Lightbulb className="h-5 w-5" />
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Teaching Philosophy</h2>
          </div>
          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {profile.teaching_philosophy || profile.teaching_experience}
          </p>
        </section>

        {/* Subjects Handled (dynamic from SUBJECTS + profile.subjects_handled) */}
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">Subjects Handled</h2>
            <Link
              href="/resources"
              className="text-xs font-semibold text-sky-600 hover:underline dark:text-sky-400"
            >
              Browse Subject Notes &rarr;
            </Link>
          </div>

          {subjects.length > 0 ? (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {subjects.map((sub) => (
                <div
                  key={sub.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60"
                >
                  <div className="flex items-center justify-between text-xs font-semibold text-sky-600 dark:text-sky-400">
                    <span>{sub.code}</span>
                    <span>
                      {sub.department} • {sub.semester}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    {sub.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{sub.scheme}</p>
                </div>
              ))}
            </div>
          ) : profile.subjects_handled.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.subjects_handled.map((s) => (
                <span
                  key={s}
                  className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {s}
                </span>
              ))}
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              Subjects can be dynamically added and managed from Admin &rarr; Subject Management.
            </p>
          )}
        </section>

        {/* Laboratory Courses & Academic Contributions */}
        <div className="grid gap-8 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-2.5 text-sky-600 dark:text-sky-400">
              <FlaskConical className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Laboratory Courses</h2>
            </div>
            {profile.lab_courses.length > 0 ? (
              <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-600 dark:text-slate-300">
                {profile.lab_courses.map((lab) => (
                  <li key={lab}>{lab}</li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Laboratory courses can be configured from the Admin Dashboard.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Academic Contributions &amp; Training
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {profile.academic_contributions ||
                'Academic committee roles, mentoring, and institutional contributions can be updated from the Admin Dashboard.'}
            </p>
            <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
              <Link
                href="/fdps"
                className="text-xs font-semibold text-sky-600 hover:underline dark:text-sky-400"
              >
                View {fdps.length > 0 ? `${fdps.length} ` : ''}FDPs &amp; Training Activities &rarr;
              </Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
