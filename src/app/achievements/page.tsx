import React from 'react';
import { Award, ExternalLink, FileText } from 'lucide-react';
import { listCollection } from '@/lib/db';
import type { Achievement } from '@/lib/types';
import { EmptyState, PageHeader } from '@/components/PageHeader';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Achievements',
  description: 'Academic recognitions, awards, and professional milestones of Arun Xavier.',
};

export default async function AchievementsPage() {
  const achievements = await listCollection<Achievement>('achievements');

  return (
    <div className="bg-slate-50 pb-20 dark:bg-[#060B18]">
      <PageHeader
        eyebrow="Recognition"
        title="Achievements & Professional Activities"
        description="Verified awards, recognitions, and key professional milestones."
      />

      <div className="mx-auto mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
        {achievements.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {achievements.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-500">
                      <Award className="h-5 w-5" />
                    </span>
                    {item.date && (
                      <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {item.date}
                      </span>
                    )}
                  </div>
                  <h2 className="mt-4 text-lg font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </h2>
                  {item.issuer && (
                    <p className="mt-1 text-xs font-semibold text-sky-600 dark:text-sky-400">
                      {item.issuer}
                    </p>
                  )}
                  {item.description && (
                    <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                      {item.description}
                    </p>
                  )}
                </div>
                {(item.certificate_url || item.external_url) && (
                  <div className="mt-5 flex gap-4 border-t border-slate-100 pt-4 text-xs dark:border-slate-800">
                    {item.certificate_url && (
                      <a
                        href={item.certificate_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-sky-600 hover:underline dark:text-sky-400"
                      >
                        <FileText className="h-3.5 w-3.5" /> Certificate
                      </a>
                    )}
                    {item.external_url && (
                      <a
                        href={item.external_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-slate-600 hover:underline dark:text-slate-300"
                      >
                        <ExternalLink className="h-3.5 w-3.5" /> Details
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Award className="h-5 w-5" />}
            title="No Achievements Published Yet"
            description="Achievements and professional recognitions can be added and published from the Admin Dashboard."
          />
        )}
      </div>
    </div>
  );
}
