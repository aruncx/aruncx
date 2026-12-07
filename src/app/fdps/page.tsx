import React from 'react';
import { listCollection } from '@/lib/db';
import type { FdpWorkshop } from '@/lib/types';
import { PageHeader } from '@/components/PageHeader';
import { FdpsClient } from '@/components/FdpsClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'FDPs & Workshops',
  description: 'Faculty Development Programmes, workshops, conferences, and technical events.',
};

export default async function FdpsPage() {
  const fdps = await listCollection<FdpWorkshop>('fdps');

  return (
    <div className="bg-slate-50 pb-20 dark:bg-[#060B18]">
      <PageHeader
        eyebrow="Professional Development"
        title="FDPs, Workshops & Conferences"
        description="Timeline of Faculty Development Programmes attended and conducted, workshops, conferences, and guest lectures."
      />
      <div className="mx-auto mt-10 max-w-5xl px-4 sm:px-6 lg:px-8">
        <FdpsClient fdps={fdps} />
      </div>
    </div>
  );
}
