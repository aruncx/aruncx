import React from 'react';
import { listCollection } from '@/lib/db';
import type { Project } from '@/lib/types';
import { PageHeader } from '@/components/PageHeader';
import { ProjectsClient } from '@/components/ProjectsClient';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Projects',
  description: 'Software applications, Chrome extensions, educational tools, and engineering projects by Arun Xavier.',
};

export default async function ProjectsPage() {
  const projects = await listCollection<Project>('projects');

  return (
    <div className="bg-slate-50 pb-20 dark:bg-[#060B18]">
      <PageHeader
        eyebrow="Portfolio"
        title="Technical Projects & Software"
        description="Web applications, Chrome extensions, educational tools, automation utilities, and engineering systems."
      />
      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        <ProjectsClient projects={projects} />
      </div>
    </div>
  );
}
