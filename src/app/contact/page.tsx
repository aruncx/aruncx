import React from 'react';
import { Building2, Mail, MapPin } from 'lucide-react';
import { getProfile, getSocialLinks } from '@/lib/db';
import { PageHeader } from '@/components/PageHeader';
import { SocialIconRow } from '@/components/SocialIcons';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Contact',
  description: 'Contact information and social profiles for Arun Xavier, Assistant Professor (EEE), VAST Thrissur.',
};

export default async function ContactPage() {
  const [profile, socialLinks] = await Promise.all([getProfile(), getSocialLinks(false)]);
  const emailLink = socialLinks.find((l) => l.is_email && l.url);

  return (
    <div className="bg-slate-50 pb-20 dark:bg-[#060B18]">
      <PageHeader
        eyebrow="Get in Touch"
        title="Contact"
        description="Connect for academic collaborations, workshops, software projects, or student guidance."
      />

      <div className="mx-auto mt-12 max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Academic &amp; Office Details
            </h2>
            <div className="mt-6 space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <Building2 className="mt-0.5 h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
                <div>
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {profile.designation}
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">
                    Department of {profile.department}
                  </div>
                  <div className="text-slate-500 dark:text-slate-400">{profile.institution}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
                <div className="text-slate-600 dark:text-slate-300">{profile.location}</div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
                <div>
                  {emailLink ? (
                    <a
                      href={emailLink.url.startsWith('mailto:') ? emailLink.url : `mailto:${emailLink.url}`}
                      className="font-semibold text-sky-600 hover:underline dark:text-sky-400"
                    >
                      {emailLink.url.replace(/^mailto:/, '')}
                    </a>
                  ) : (
                    <span className="text-slate-500 dark:text-slate-400">
                      Official email address can be configured in Admin &rarr; Social Links.
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Social &amp; Developer Profiles
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Follow or connect through verified social and developer channels.
            </p>
            <div className="mt-6">
              <SocialIconRow links={socialLinks} variant="light" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
