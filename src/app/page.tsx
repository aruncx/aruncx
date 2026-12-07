import React from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  FileText,
  FolderGit2,
  GraduationCap,
  Mail,
  MapPin,
  Sparkles,
  User,
} from 'lucide-react';
import { getPublicBundle } from '@/lib/db';
import { SocialIconRow } from '@/components/SocialIcons';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { profile, projects, fdps, resources, publications, achievements, blog, social, settings } =
    await getPublicBundle();

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 3);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 3);
  const latestResources = resources.slice(0, 4);
  const latestFdps = fdps.slice(0, 3);
  const latestAchievements = achievements.slice(0, 3);
  const latestBlog = blog.slice(0, 3);

  const highlights = [
    {
      label: 'Years of Teaching Experience',
      value: `${profile.years_experience || 11}+`,
      show: true,
    },
    {
      label: 'Published Projects',
      value: projects.length,
      show: projects.length > 0 || settings.show_stats_projects === 'true',
    },
    {
      label: 'FDPs & Workshops',
      value: fdps.length,
      show: fdps.length > 0 || settings.show_stats_fdps === 'true',
    },
    {
      label: 'Teaching Resources',
      value: resources.length,
      show: resources.length > 0 || settings.show_stats_resources === 'true',
    },
    {
      label: 'Publications',
      value: publications.length,
      show: publications.length > 0 || settings.show_stats_publications === 'true',
    },
  ].filter((h) => h.show);

  return (
    <div className="bg-[#060B18] text-slate-100">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-slate-800/80 bg-engineering-grid">
        <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-[44rem] -translate-x-1/2 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="grid items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1.5 text-xs font-medium text-sky-300">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{profile.institution}</span>
              </div>

              <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl">
                {profile.name.toUpperCase()}
              </h1>

              <p className="mt-3 text-lg font-semibold text-sky-400 sm:text-xl">
                {profile.designation} | Electrical &amp; Electronics Engineering
              </p>

              <p className="mt-2 text-sm font-medium tracking-wide text-cyan-300/90">
                &ldquo;{profile.tagline}&rdquo;
              </p>

              <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-300">
                {profile.short_bio}
              </p>

              {/* Hero CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/20 transition hover:bg-sky-400"
                >
                  <FolderGit2 className="h-4 w-4" />
                  Explore Projects
                </Link>
                <Link
                  href="/resources"
                  className="inline-flex items-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/10 px-5 py-3 text-sm font-semibold text-sky-300 transition hover:bg-sky-500/20"
                >
                  <BookOpen className="h-4 w-4" />
                  Teaching Resources
                </Link>
                {profile.cv_url ? (
                  <a
                    href={profile.cv_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
                  >
                    <Download className="h-4 w-4" />
                    Download CV
                  </a>
                ) : (
                  <Link
                    href="/about#cv"
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
                  >
                    <Download className="h-4 w-4" />
                    Download CV
                  </Link>
                )}
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
                >
                  <Mail className="h-4 w-4" />
                  Contact Me
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <span className="text-xs font-medium uppercase tracking-wider text-slate-500">
                  Connect
                </span>
                <SocialIconRow links={social} variant="dark" />
              </div>
            </div>

            {/* Profile Photo Placeholder / Portrait */}
            <div className="lg:col-span-4">
              <div className="relative mx-auto max-w-xs overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-b from-slate-900 to-slate-950 p-3 shadow-2xl">
                <div className="aspect-[4/5] w-full overflow-hidden rounded-2xl border border-slate-800/80 bg-slate-900/90 flex flex-col items-center justify-center text-center">
                  {profile.profile_photo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.profile_photo_url}
                      alt={profile.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-6">
                      <div className="flex h-24 w-24 items-center justify-center rounded-full border border-sky-500/30 bg-sky-500/10 text-sky-400">
                        <User className="h-10 w-10" />
                      </div>
                      <p className="mt-4 text-sm font-semibold text-white">{profile.name}</p>
                      <p className="mt-1 text-xs text-slate-400">{profile.designation}</p>
                      <span className="mt-3 inline-flex items-center gap-1 rounded-full border border-slate-800 bg-slate-950 px-3 py-1 text-[11px] text-slate-400">
                        <MapPin className="h-3 w-3 text-sky-400" />
                        {profile.location}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* PROFESSIONAL HIGHLIGHTS */}
          <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {highlights.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-sm"
              >
                <div className="text-3xl font-bold text-sky-400">{item.value}</div>
                <div className="mt-1 text-xs font-medium text-slate-400">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 1. ABOUT ME */}
      <section className="border-b border-slate-800/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="01 / Biography"
            title="About Me"
            viewAllHref="/about"
            viewAllLabel="Read Full Bio"
          />
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-7 lg:col-span-7">
              <p className="text-base leading-relaxed text-slate-300">{profile.full_bio}</p>
              <p className="mt-4 text-sm italic text-sky-400/90">{profile.alt_tagline}</p>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-7 lg:col-span-5">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-400">
                Core Areas of Interest
              </h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {profile.technical_interests.map((interest) => (
                  <span
                    key={interest}
                    className="rounded-lg border border-sky-500/20 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300"
                  >
                    {interest}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. FEATURED PROJECTS */}
      <section className="border-b border-slate-800/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="02 / Engineering & Software"
            title="Featured Projects"
            viewAllHref="/projects"
            viewAllLabel="View All Projects"
          />
          {displayProjects.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {displayProjects.map((project) => (
                <Link
                  key={project.id}
                  href={`/projects/${project.slug || project.id}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition hover:border-sky-500/50 hover:bg-slate-900"
                >
                  <div>
                    <span className="inline-block rounded-md bg-sky-500/10 px-2.5 py-1 text-[11px] font-semibold text-sky-400">
                      {project.category}
                    </span>
                    <h3 className="mt-3 text-lg font-bold text-white group-hover:text-sky-400">
                      {project.title}
                    </h3>
                    <p className="mt-2 line-clamp-3 text-sm text-slate-400">
                      {project.short_description}
                    </p>
                  </div>
                  <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-400">
                    <span className="truncate">{project.technologies.slice(0, 3).join(' • ')}</span>
                    <ArrowRight className="h-4 w-4 shrink-0 text-sky-400 transition group-hover:translate-x-1" />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-8 text-center text-sm text-slate-400">
              Initial project drafts are staged in the Admin Dashboard and awaiting owner review and publication.
            </div>
          )}
        </div>
      </section>

      {/* 3. ACADEMIC PROFILE & 4. RESEARCH INTERESTS */}
      <section className="border-b border-slate-800/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <SectionHeader
                eyebrow="03 / Academics"
                title="Academic Profile"
                viewAllHref="/academics"
                viewAllLabel="View Academic Profile"
              />
              <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/50 p-6 space-y-4">
                <div className="flex items-start gap-3">
                  <GraduationCap className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
                  <div>
                    <div className="text-sm font-semibold text-white">{profile.designation}</div>
                    <div className="text-xs text-slate-400">
                      Department of {profile.department}, {profile.institution}
                    </div>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-slate-300">
                  {profile.teaching_philosophy || profile.teaching_experience}
                </p>
              </div>
            </div>

            <div>
              <SectionHeader
                eyebrow="04 / Research"
                title="Research Interests"
                viewAllHref="/research"
                viewAllLabel="Explore Research"
              />
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {profile.research_interests.map((area) => (
                  <div
                    key={area}
                    className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5"
                  >
                    <Cpu className="h-5 w-5 text-cyan-400" />
                    <h3 className="mt-3 text-sm font-semibold text-white">{area}</h3>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. LATEST TEACHING RESOURCES */}
      <section className="border-b border-slate-800/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="05 / Student Library"
            title="Latest Teaching Resources"
            viewAllHref="/resources"
            viewAllLabel="Open Resource Portal"
          />
          {latestResources.length > 0 ? (
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {latestResources.map((res) => (
                <Link
                  key={res.id}
                  href={`/resources?search=${encodeURIComponent(res.title)}`}
                  className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 transition hover:border-sky-500/40"
                >
                  <span className="text-[11px] font-semibold text-sky-400">
                    {res.department} • {res.semester}
                  </span>
                  <h3 className="mt-2 line-clamp-2 text-sm font-bold text-white">{res.title}</h3>
                  <p className="mt-1 text-xs text-slate-400">{res.category}</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-slate-800 bg-slate-900/40 p-7 sm:flex-row">
              <div>
                <h3 className="text-base font-semibold text-white">
                  Department &amp; Semester-wise Study Materials
                </h3>
                <p className="mt-1 text-sm text-slate-400">
                  Browse lecture notes, module-wise notes, lab manuals, and previous question papers organized by scheme and semester.
                </p>
              </div>
              <div className="flex shrink-0 gap-3">
                <Link
                  href="/resources"
                  className="rounded-xl bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400"
                >
                  Browse Resources
                </Link>
                <Link
                  href="/resources/question-papers"
                  className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400"
                >
                  Question Papers
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 6. FDPs & WORKSHOPS + 7. ACHIEVEMENTS */}
      <section className="border-b border-slate-800/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <SectionHeader
                eyebrow="06 / Continuous Learning"
                title="FDPs & Workshops"
                viewAllHref="/fdps"
                viewAllLabel="View All FDPs"
              />
              <div className="mt-6 space-y-3">
                {latestFdps.length > 0 ? (
                  latestFdps.map((fdp) => (
                    <div
                      key={fdp.id}
                      className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5"
                    >
                      <div className="flex items-center justify-between text-xs text-sky-400">
                        <span>{fdp.category}</span>
                        <span>{fdp.year}</span>
                      </div>
                      <h3 className="mt-1.5 text-sm font-semibold text-white">{fdp.title}</h3>
                      <p className="mt-1 text-xs text-slate-400">{fdp.institution}</p>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-6 text-sm text-slate-400">
                    FDP, workshop, and conference records can be added and published from the Admin Dashboard.
                  </div>
                )}
              </div>
            </div>

            <div>
              <SectionHeader
                eyebrow="07 / Recognition"
                title="Achievements"
                viewAllHref="/achievements"
                viewAllLabel="View All"
              />
              <div className="mt-6 space-y-3">
                {latestAchievements.length > 0 ? (
                  latestAchievements.map((ach) => (
                    <div
                      key={ach.id}
                      className="flex items-start gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-5"
                    >
                      <Award className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                      <div>
                        <h3 className="text-sm font-semibold text-white">{ach.title}</h3>
                        <p className="mt-1 text-xs text-slate-400">
                          {ach.issuer} {ach.date ? `• ${ach.date}` : ''}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-6 text-sm text-slate-400">
                    Verified academic honors and professional achievements will appear here once published.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. LATEST BLOG ARTICLES */}
      <section className="border-b border-slate-800/60 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            eyebrow="08 / Writing"
            title="Latest Blog Articles"
            viewAllHref="/blog"
            viewAllLabel="Read All Articles"
          />
          {latestBlog.length > 0 ? (
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {latestBlog.map((post) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug || post.id}`}
                  className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 transition hover:border-sky-500/40"
                >
                  <div className="flex items-center gap-2 text-xs text-sky-400">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{post.published_date}</span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-white">{post.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-400">
                    {post.short_description}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-800 bg-slate-900/30 p-8 text-center text-sm text-slate-400">
              Technical articles on electrical engineering, AI, and educational tools will appear here when published.
            </div>
          )}
        </div>
      </section>

      {/* 9. CONTACT SECTION */}
      <section className="py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-8 rounded-3xl border border-sky-500/20 bg-gradient-to-br from-slate-900 via-slate-900 to-sky-950/40 p-8 sm:p-12 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">
                09 / Get in Touch
              </p>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                Collaborate on Academic, Research, or Software Initiatives
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Reach out for academic inquiries, FDP resource-person invitations, engineering projects, or student mentorship.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
              >
                <Mail className="h-4 w-4" />
                Contact Page
              </Link>
              <a
                href="https://github.com/aruncx"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-950/60 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-sky-400"
              >
                <Code2 className="h-4 w-4" />
                GitHub
                <ExternalLink className="h-3.5 w-3.5 opacity-60" />
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function SectionHeader({
  eyebrow,
  title,
  viewAllHref,
  viewAllLabel,
}: {
  eyebrow: string;
  title: string;
  viewAllHref: string;
  viewAllLabel: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-sky-400">{eyebrow}</p>
        <h2 className="mt-1.5 text-2xl font-bold text-white sm:text-3xl">{title}</h2>
      </div>
      <Link
        href={viewAllHref}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-400 transition hover:text-sky-300"
      >
        {viewAllLabel}
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
