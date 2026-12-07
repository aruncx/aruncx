import React from 'react';
import { BookOpenCheck, Cpu, ExternalLink, FileText } from 'lucide-react';
import { getProfile, listCollection } from '@/lib/db';
import { PUBLICATION_CATEGORIES, type Publication } from '@/lib/types';
import { EmptyState, PageHeader } from '@/components/PageHeader';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Research & Publications',
  description: 'Research interests, publications, patents, and technical presentations of Arun Xavier.',
};

export default async function ResearchPage() {
  const [profile, publications] = await Promise.all([
    getProfile(),
    listCollection<Publication>('publications'),
  ]);

  const grouped = PUBLICATION_CATEGORIES.map((cat) => ({
    category: cat,
    items: publications.filter((p) => p.category === cat),
  })).filter((g) => g.items.length > 0);

  return (
    <div className="bg-slate-50 pb-20 dark:bg-[#060B18]">
      <PageHeader
        eyebrow="Research & Scholarship"
        title="Research & Publications"
        description="Focus areas in Power Electronics, Battery Technology, and Artificial Intelligence, alongside verified publications and technical presentations."
      />

      <div className="mx-auto mt-12 max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
        {/* Research Interests */}
        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Research Interests</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            {profile.research_interests.map((interest) => (
              <div
                key={interest}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60"
              >
                <Cpu className="h-6 w-6 text-sky-600 dark:text-sky-400" />
                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {interest}
                </h3>
              </div>
            ))}
          </div>
        </section>

        {/* Publications */}
        {grouped.length > 0 ? (
          grouped.map((group) => (
            <section key={group.category} className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">{group.category}</h2>
              <div className="space-y-4">
                {group.items.map((pub) => (
                  <article
                    key={pub.id}
                    className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-sky-600 dark:text-sky-400">
                      <span className="font-semibold">{pub.venue}</span>
                      {pub.year && <span className="rounded-md bg-sky-50 px-2 py-0.5 font-semibold dark:bg-sky-500/10">{pub.year}</span>}
                    </div>
                    <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                      {pub.title}
                    </h3>
                    {pub.authors && (
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{pub.authors}</p>
                    )}
                    {pub.abstract && (
                      <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                        {pub.abstract}
                      </p>
                    )}
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-xs">
                      {pub.doi && (
                        <span className="font-mono text-slate-500 dark:text-slate-400">
                          DOI: {pub.doi}
                        </span>
                      )}
                      {pub.publication_url && (
                        <a
                          href={pub.publication_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-sky-600 hover:underline dark:text-sky-400"
                        >
                          View Publication <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      )}
                      {pub.pdf_url && (
                        <a
                          href={pub.pdf_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-slate-700 hover:underline dark:text-slate-200"
                        >
                          <FileText className="h-3.5 w-3.5" /> PDF
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))
        ) : (
          <EmptyState
            icon={<BookOpenCheck className="h-5 w-5" />}
            title="No Published Research Records Yet"
            description="Journal publications, conference papers, patents, and technical presentations can be added and published from the Admin Dashboard."
          />
        )}
      </div>
    </div>
  );
}
