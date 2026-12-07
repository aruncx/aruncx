import React from 'react';
import { getSettingsMap, listCollection } from '@/lib/db';
import type { Subject, TeachingResource } from '@/lib/types';
import { PageHeader } from '@/components/PageHeader';
import { ResourcesPortalClient } from '@/components/ResourcesPortalClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Teaching Resources Portal',
  description:
    'Browse, search, preview, and download lecture notes, module-wise notes, lab manuals, and question papers.',
};

export default async function ResourcesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const sp = await searchParams;
  const [resources, subjects, settings] = await Promise.all([
    listCollection<TeachingResource>('resources'),
    listCollection<Subject>('subjects'),
    getSettingsMap(),
  ]);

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
        eyebrow="Student Library"
        title="Teaching Resources Portal"
        description="Department, semester, scheme, and module-wise lecture notes, lab manuals, presentations, and study materials."
        action={{ label: 'Question Papers', href: '/resources/question-papers' }}
      />

      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <ResourcesPortalClient
          resources={resources}
          subjects={subjects}
          schemes={schemes}
          initialSearch={sp.search || ''}
        />
      </div>
    </div>
  );
}
