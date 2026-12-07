import React from 'react';
import Link from 'next/link';
import { Calendar, Clock, FileText } from 'lucide-react';
import { listCollection } from '@/lib/db';
import type { BlogPost } from '@/lib/types';
import { EmptyState, PageHeader } from '@/components/PageHeader';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Blog & Technical Articles',
  description: 'Articles on electrical engineering, AI, educational technology, and software development.',
};

export default async function BlogPage() {
  const posts = await listCollection<BlogPost>('blog');

  return (
    <div className="bg-slate-50 pb-20 dark:bg-[#060B18]">
      <PageHeader
        eyebrow="Articles & Insights"
        title="Blog & Technical Articles"
        description="Writing on electrical engineering concepts, AI, educational tools, software development, and teaching."
      />

      <div className="mx-auto mt-10 max-w-7xl px-4 sm:px-6 lg:px-8">
        {posts.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug || post.id}`}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:border-sky-400 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div>
                  {post.cover_image_url && (
                    <div className="aspect-video w-full overflow-hidden bg-slate-100 dark:bg-slate-950">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={post.cover_image_url}
                        alt={post.title}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <span className="rounded-md bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
                      {post.category}
                    </span>
                    <h2 className="mt-3 text-lg font-bold text-slate-900 group-hover:text-sky-600 dark:text-white dark:group-hover:text-sky-400">
                      {post.title}
                    </h2>
                    <p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">
                      {post.short_description}
                    </p>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-slate-100 px-6 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" /> {post.published_date}
                  </span>
                  {post.reading_time && (
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {post.reading_time}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<FileText className="h-5 w-5" />}
            title="No Blog Articles Published Yet"
            description="Technical articles and tutorials can be drafted and published from Admin → Blog Management."
          />
        )}
      </div>
    </div>
  );
}
