import React from 'react';
import { Facebook, Github, Globe, Instagram, Linkedin, Mail } from 'lucide-react';
import type { SocialLink } from '@/lib/types';

export function getSocialIcon(platform: string, className = 'h-4 w-4') {
  switch (platform.toLowerCase()) {
    case 'linkedin':
      return <Linkedin className={className} />;
    case 'facebook':
      return <Facebook className={className} />;
    case 'instagram':
      return <Instagram className={className} />;
    case 'github':
      return <Github className={className} />;
    case 'email':
    case 'mail':
      return <Mail className={className} />;
    default:
      return <Globe className={className} />;
  }
}

export function SocialIconRow({
  links,
  variant = 'dark',
}: {
  links: SocialLink[];
  variant?: 'dark' | 'light';
}) {
  const activeLinks = links.filter((l) => l.published && l.url);
  if (activeLinks.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-3">
      {activeLinks.map((link) => {
        const href = link.is_email && !link.url.startsWith('mailto:') ? `mailto:${link.url}` : link.url;
        return (
          <a
            key={link.id}
            href={href}
            target={link.is_email ? undefined : '_blank'}
            rel={link.is_email ? undefined : 'noopener noreferrer'}
            aria-label={link.label}
            title={link.label}
            className={
              variant === 'dark'
                ? 'inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/70 text-slate-300 transition hover:border-sky-400/60 hover:bg-sky-500/10 hover:text-sky-300'
                : 'inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-sky-500/50 hover:text-sky-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-sky-400'
            }
          >
            {getSocialIcon(link.platform)}
          </a>
        );
      })}
    </div>
  );
}
