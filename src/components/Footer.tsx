import React from 'react';
import Link from 'next/link';
import { Github } from 'lucide-react';
import type { ProfileData, SocialLink } from '@/lib/types';
import { SocialIconRow } from './SocialIcons';

export function Footer({
  profile,
  socialLinks,
}: {
  profile: ProfileData;
  socialLinks: SocialLink[];
}) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-800/80 bg-[#060B18] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-cyan-500 text-sm font-bold text-slate-950">
                AX
              </span>
              <div>
                <h3 className="text-base font-bold tracking-wide text-white">
                  {profile.name.toUpperCase()}
                </h3>
                <p className="text-xs text-sky-400">
                  {profile.designation} | Electrical &amp; Electronics Engineering
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
              {profile.institution}, {profile.location}.
            </p>
            <p className="mt-2 text-xs font-medium text-slate-500">{profile.tagline}</p>
            <div className="mt-6">
              <SocialIconRow links={socialLinks} variant="dark" />
            </div>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Quick Links
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/about" className="text-slate-400 transition hover:text-sky-400">
                  About Me
                </Link>
              </li>
              <li>
                <Link href="/academics" className="text-slate-400 transition hover:text-sky-400">
                  Academic Profile
                </Link>
              </li>
              <li>
                <Link href="/projects" className="text-slate-400 transition hover:text-sky-400">
                  Projects
                </Link>
              </li>
              <li>
                <Link href="/research" className="text-slate-400 transition hover:text-sky-400">
                  Research &amp; Publications
                </Link>
              </li>
              <li>
                <Link href="/fdps" className="text-slate-400 transition hover:text-sky-400">
                  FDPs &amp; Workshops
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Student Portal &amp; More
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/resources" className="text-slate-400 transition hover:text-sky-400">
                  Teaching Resources
                </Link>
              </li>
              <li>
                <Link
                  href="/resources/question-papers"
                  className="text-slate-400 transition hover:text-sky-400"
                >
                  Question Papers
                </Link>
              </li>
              <li>
                <Link href="/achievements" className="text-slate-400 transition hover:text-sky-400">
                  Achievements
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-slate-400 transition hover:text-sky-400">
                  Blog &amp; Articles
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-slate-400 transition hover:text-sky-400">
                  Contact
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-800/80 pt-8 text-xs text-slate-500 sm:flex-row">
          <p>
            &copy; {year} {profile.name}. All rights reserved.
          </p>
          <a
            href="https://github.com/aruncx"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-slate-400 transition hover:text-sky-400"
          >
            <Github className="h-4 w-4" />
            github.com/aruncx
          </a>
        </div>
      </div>
    </footer>
  );
}
