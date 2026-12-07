import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, CheckCircle2, ExternalLink, Github } from 'lucide-react';
import { getRecordById } from '@/lib/db';
import type { Project } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getRecordById<Project>('projects', id);
  if (!project) notFound();

  return (
    <div className="bg-slate-50 py-12 pb-20 dark:bg-[#060B18]">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/projects"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:underline dark:text-sky-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Projects
        </Link>

        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex flex-wrap items-center gap-3">
            <span className="rounded-lg bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
              {project.category}
            </span>
            {project.status && (
              <span className="text-xs text-slate-500 dark:text-slate-400">{project.status}</span>
            )}
            {project.project_date && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                • {project.project_date}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">
            {project.title}
          </h1>

          <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
            {project.detailed_description || project.short_description}
          </p>

          {project.screenshot_url && (
            <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.screenshot_url}
                alt={project.title}
                className="w-full object-cover"
              />
            </div>
          )}

          {project.key_features.length > 0 && (
            <div className="mt-8">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">Key Features</h2>
              <ul className="mt-3 space-y-2">
                {project.key_features.map((feat) => (
                  <li
                    key={feat}
                    className="flex items-start gap-2.5 text-sm text-slate-600 dark:text-slate-300"
                  >
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sky-500" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {project.technologies.length > 0 && (
            <div className="mt-8">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Technologies Used
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-8 flex flex-wrap gap-3 border-t border-slate-200 pt-6 dark:border-slate-800">
            {project.live_url && (
              <a
                href={project.live_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-sky-500"
              >
                Live Demo <ExternalLink className="h-4 w-4" />
              </a>
            )}
            {project.github_url && (
              <a
                href={project.github_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Github className="h-4 w-4" /> GitHub Repository
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
