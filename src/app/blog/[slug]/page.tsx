import React from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Calendar, Clock } from 'lucide-react';
import { getRecordById } from '@/lib/db';
import type { BlogPost } from '@/lib/types';

export const dynamic = 'force-dynamic';

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getRecordById<BlogPost>('blog', slug);
  if (!post) notFound();

  return (
    <article className="bg-slate-50 py-12 pb-20 dark:bg-[#060B18]">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:underline dark:text-sky-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Blog
        </Link>

        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="rounded-md bg-sky-50 px-2.5 py-1 font-semibold text-sky-700 dark:bg-sky-500/10 dark:text-sky-300">
              {post.category}
            </span>
            {post.published_date && (
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" /> {post.published_date}
              </span>
            )}
            {post.reading_time && (
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {post.reading_time}
              </span>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold text-slate-900 dark:text-white">{post.title}</h1>
          {post.short_description && (
            <p className="mt-3 text-base text-slate-600 dark:text-slate-300">
              {post.short_description}
            </p>
          )}

          {post.cover_image_url && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.cover_image_url} alt={post.title} className="w-full object-cover" />
            </div>
          )}

          <div className="mt-8 whitespace-pre-line text-base leading-relaxed text-slate-700 dark:text-slate-200">
            {post.content}
          </div>

          {post.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2 border-t border-slate-200 pt-6 dark:border-slate-800">
              {post.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
