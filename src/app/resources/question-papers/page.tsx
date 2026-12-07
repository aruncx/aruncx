import React from 'react';
import { getSettingsMap, listCollection } from '@/lib/db';
import type { Subject, TeachingResource } from '@/lib/types';
import { PageHeader } from '@/components/PageHeader';
import { QuestionPapersClient } from '@/components/QuestionPapersClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Previous Question Papers Repository',
  description: 'Search and download Regular, Supplementary, Improvement, and Series Examination question papers.',
};

export default async function QuestionPapersPage() {
  const [resources, subjects, settings] = await Promise.all([
    listCollection<TeachingResource>('resources'),
    listCollection<Subject>('subjects'),
    getSettingsMap(),
  ]);

  const papers = resources.filter((r) => r.category === 'Previous Question Papers');
  let schemes = ['2019 Scheme', '2024 Scheme'];
  try {
    if (settings.academic_schemes) {
      schemes = JSON.parse(settings.academic_schemes) as string[];
    }
  } catch {
    /* keep default */
  }

  return (
    <div className="bg-slate-50 pb-20 dark:bg-[#060B18]">
      <PageHeader
        eyebrow="Exam Archive"
        title="Previous Question Paper Repository"
        description="Filter previous Regular, Supplementary, Improvement, and Internal Series question papers by department, semester, subject, and scheme."
        action={{ label: 'All Teaching Resources', href: '/resources' }}
      />
      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <QuestionPapersClient papers={papers} subjects={subjects} schemes={schemes} />
      </div>
    </div>
  );
}
