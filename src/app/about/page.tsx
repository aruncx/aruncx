import React from 'react';
import { Download, Briefcase, Cpu, GraduationCap, Wrench } from 'lucide-react';
import { getProfile } from '@/lib/db';
import { PageHeader } from '@/components/PageHeader';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'About Me',
  description: 'Professional biography, career journey, teaching experience, and technical interests of Arun Xavier.',
};

export default async function AboutPage() {
  const profile = await getProfile();

  return (
    <div className="bg-slate-50 pb-20 dark:bg-[#060B18]">
      <PageHeader
        eyebrow="Biography"
        title={`About ${profile.name}`}
        description={`${profile.designation} in ${profile.department} at ${profile.institution}, ${profile.location}.`}
        action={
          profile.cv_url
            ? { label: 'Download CV', href: profile.cv_url }
            : { label: 'Academic Profile', href: '/academics' }
        }
      />

      <div className="mx-auto mt-12 max-w-7xl space-y-10 px-4 sm:px-6 lg:px-8">
        {/* Professional Introduction */}
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Professional Introduction</h2>
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {profile.full_bio || profile.short_bio}
          </p>
        </section>

        <div className="grid gap-8 md:grid-cols-2">
          {/* Career Journey */}
          <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-2.5 text-sky-600 dark:text-sky-400">
              <Briefcase className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Career Journey</h2>
            </div>
            <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {profile.career_journey ||
                'Career milestones and detailed employment timeline can be configured from the Admin Dashboard.'}
            </p>
          </section>

          {/* Teaching Experience */}
          <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-2.5 text-sky-600 dark:text-sky-400">
              <GraduationCap className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Teaching Experience</h2>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {profile.teaching_experience}
            </p>
            <div className="mt-4 inline-flex items-center rounded-xl bg-sky-50 px-3.5 py-2 text-xs font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
              {profile.years_experience}+ Years of Teaching Experience
            </div>
          </section>
        </div>

        {/* Technical & Research Interests */}
        <div className="grid gap-8 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-2.5 text-sky-600 dark:text-sky-400">
              <Cpu className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Technical Interests</h2>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.technical_interests.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {item}
                </span>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Research Interests</h2>
            <div className="mt-4 flex flex-wrap gap-2">
              {profile.research_interests.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-medium text-sky-700 dark:border-sky-500/30 dark:bg-sky-500/10 dark:text-sky-300"
                >
                  {item}
                </span>
              ))}
            </div>
          </section>
        </div>

        {/* Skills & Tools */}
        <div className="grid gap-8 md:grid-cols-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Professional Skills</h2>
            {profile.skills.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {profile.skills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Skills list can be added from the Admin Dashboard.
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <div className="flex items-center gap-2.5 text-sky-600 dark:text-sky-400">
              <Wrench className="h-5 w-5" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Software &amp; Tools</h2>
            </div>
            {profile.tools.length > 0 ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {profile.tools.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                Software and engineering tools can be configured from the Admin Dashboard.
              </p>
            )}
          </section>
        </div>

        {/* Downloadable CV */}
        <section
          id="cv"
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-900/60"
        >
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Curriculum Vitae</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              {profile.cv_url
                ? 'Download the latest academic and professional CV.'
                : 'CV link has not been uploaded yet. Configure it in Admin → Profile Management.'}
            </p>
          </div>
          {profile.cv_url && (
            <a
              href={profile.cv_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-sky-500"
            >
              <Download className="h-4 w-4" />
              Download CV
            </a>
          )}
        </section>
      </div>
    </div>
  );
}
