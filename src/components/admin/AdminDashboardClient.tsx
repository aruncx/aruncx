'use client';

import React, { useCallback, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Award,
  BookOpen,
  Calendar,
  Cpu,
  FileText,
  FolderGit2,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Share2,
  User,
  X,
  ExternalLink,
} from 'lucide-react';
import {
  BLOG_CATEGORIES,
  DEPARTMENTS,
  EXAM_TYPES,
  FDP_CATEGORIES,
  PROJECT_CATEGORIES,
  PUBLICATION_CATEGORIES,
  RESOURCE_CATEGORIES,
  SEMESTERS,
  type ActivityLog,
} from '@/lib/types';
import { AdminCollectionManager, type CollectionConfig } from './AdminCollectionManager';
import { AdminProfileEditor } from './AdminProfileEditor';

type AdminTab =
  | 'dashboard'
  | 'profile'
  | 'projects'
  | 'fdps'
  | 'resources'
  | 'subjects'
  | 'publications'
  | 'achievements'
  | 'blog'
  | 'social'
  | 'settings';

const SIDEBAR_ITEMS: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'profile', label: 'Profile Management', icon: <User className="h-4 w-4" /> },
  { id: 'projects', label: 'Projects Management', icon: <FolderGit2 className="h-4 w-4" /> },
  { id: 'fdps', label: 'FDPs & Workshops', icon: <Calendar className="h-4 w-4" /> },
  { id: 'resources', label: 'Teaching Resources', icon: <BookOpen className="h-4 w-4" /> },
  { id: 'subjects', label: 'Subject Management', icon: <GraduationCap className="h-4 w-4" /> },
  { id: 'publications', label: 'Research & Publications', icon: <Cpu className="h-4 w-4" /> },
  { id: 'achievements', label: 'Achievements', icon: <Award className="h-4 w-4" /> },
  { id: 'blog', label: 'Blog Management', icon: <FileText className="h-4 w-4" /> },
  { id: 'social', label: 'Social Links', icon: <Share2 className="h-4 w-4" /> },
  { id: 'settings', label: 'Website Settings', icon: <Settings className="h-4 w-4" /> },
];

const COLLECTION_CONFIGS: Record<Exclude<AdminTab, 'dashboard' | 'profile'>, CollectionConfig> = {
  projects: {
    collection: 'projects',
    title: 'Projects Management',
    subtitle: 'Manage software projects, Chrome extensions, and engineering systems.',
    previewBaseUrl: '/projects/',
    fields: [
      { key: 'title', label: 'Project Title', type: 'text', required: true },
      { key: 'slug', label: 'URL Slug', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'select', options: PROJECT_CATEGORIES, required: true },
      { key: 'short_description', label: 'Short Description', type: 'textarea', required: true },
      { key: 'detailed_description', label: 'Detailed Description', type: 'textarea' },
      { key: 'screenshot_url', label: 'Screenshot URL (Drive / HTTPS)', type: 'text' },
      { key: 'technologies', label: 'Technologies', type: 'array' },
      { key: 'key_features', label: 'Key Features', type: 'array' },
      { key: 'status', label: 'Development Status', type: 'text', placeholder: 'Active / Completed' },
      { key: 'live_url', label: 'Live Demo URL', type: 'text' },
      { key: 'github_url', label: 'GitHub Repository URL', type: 'text' },
      { key: 'project_date', label: 'Project Date', type: 'text' },
      { key: 'featured', label: 'Featured on Homepage', type: 'boolean' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  fdps: {
    collection: 'fdps',
    title: 'FDPs & Workshops Management',
    subtitle: 'Manage FDPs, workshops, conferences, guest lectures, and certificates.',
    fields: [
      { key: 'title', label: 'Programme Title', type: 'text', required: true },
      { key: 'institution', label: 'Organizing Institution', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'select', options: FDP_CATEGORIES, required: true },
      { key: 'role', label: 'Role', type: 'select', options: ['Participant', 'Organizer', 'Resource Person'] },
      { key: 'start_date', label: 'Start Date', type: 'date' },
      { key: 'end_date', label: 'End Date', type: 'date' },
      { key: 'duration', label: 'Duration (e.g. 5 Days)', type: 'text' },
      { key: 'year', label: 'Year', type: 'text', required: true },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'certificate_url', label: 'Certificate PDF URL (Google Drive)', type: 'text' },
      { key: 'photo_url', label: 'Photograph URL', type: 'text' },
      { key: 'external_url', label: 'External URL', type: 'text' },
      { key: 'featured', label: 'Featured', type: 'boolean' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  resources: {
    collection: 'resources',
    title: 'Teaching Resources Management',
    subtitle: 'Register Google Drive lecture notes, lab manuals, and question papers.',
    fields: [
      { key: 'title', label: 'Resource Title', type: 'text', required: true },
      { key: 'department', label: 'Department', type: 'select', options: DEPARTMENTS, required: true },
      { key: 'semester', label: 'Semester', type: 'select', options: SEMESTERS, required: true },
      { key: 'scheme', label: 'Academic Scheme', type: 'text', placeholder: '2019 Scheme / 2024 Scheme', required: true },
      { key: 'subject_code', label: 'Subject Code', type: 'text', required: true },
      { key: 'subject_name', label: 'Subject Name', type: 'text', required: true },
      { key: 'module_number', label: 'Module Number (1-6)', type: 'text' },
      { key: 'module_name', label: 'Module Name', type: 'text' },
      { key: 'category', label: 'Resource Category', type: 'select', options: RESOURCE_CATEGORIES, required: true },
      { key: 'drive_url', label: 'Google Drive File URL', type: 'text', required: true },
      { key: 'file_type', label: 'File Type', type: 'text', placeholder: 'PDF / PPTX / Video' },
      { key: 'file_size', label: 'File Size (optional)', type: 'text' },
      { key: 'academic_year', label: 'Academic Year', type: 'text' },
      { key: 'exam_type', label: 'Exam Type (for Question Papers)', type: 'select', options: EXAM_TYPES },
      { key: 'exam_year', label: 'Exam Year (for Question Papers)', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'featured', label: 'Featured', type: 'boolean' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  subjects: {
    collection: 'subjects',
    title: 'Subject Management',
    subtitle: 'Manage academic subjects across departments, semesters, and schemes.',
    fields: [
      { key: 'code', label: 'Subject Code', type: 'text', required: true },
      { key: 'name', label: 'Subject Name', type: 'text', required: true },
      { key: 'department', label: 'Department', type: 'select', options: DEPARTMENTS, required: true },
      { key: 'semester', label: 'Semester', type: 'select', options: SEMESTERS, required: true },
      { key: 'scheme', label: 'Academic Scheme', type: 'text', placeholder: '2019 Scheme', required: true },
      { key: 'credits', label: 'Credits (optional)', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'syllabus_url', label: 'Syllabus URL (Drive)', type: 'text' },
      { key: 'featured', label: 'Featured', type: 'boolean' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  publications: {
    collection: 'publications',
    title: 'Research & Publications',
    subtitle: 'Manage verified journal articles, conference papers, patents, and presentations.',
    fields: [
      { key: 'title', label: 'Publication Title', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'select', options: PUBLICATION_CATEGORIES, required: true },
      { key: 'authors', label: 'Authors', type: 'text', required: true },
      { key: 'venue', label: 'Journal / Conference', type: 'text', required: true },
      { key: 'year', label: 'Year', type: 'text', required: true },
      { key: 'doi', label: 'DOI', type: 'text' },
      { key: 'abstract', label: 'Abstract', type: 'textarea' },
      { key: 'publication_url', label: 'Publication URL', type: 'text' },
      { key: 'pdf_url', label: 'PDF URL (Google Drive)', type: 'text' },
      { key: 'featured', label: 'Featured', type: 'boolean' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  achievements: {
    collection: 'achievements',
    title: 'Achievements Management',
    subtitle: 'Manage awards, recognitions, and professional milestones.',
    fields: [
      { key: 'title', label: 'Achievement Title', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'text' },
      { key: 'issuer', label: 'Issuing Organization', type: 'text' },
      { key: 'date', label: 'Date / Year', type: 'text' },
      { key: 'description', label: 'Description', type: 'textarea' },
      { key: 'certificate_url', label: 'Certificate URL', type: 'text' },
      { key: 'external_url', label: 'External URL', type: 'text' },
      { key: 'featured', label: 'Featured', type: 'boolean' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  blog: {
    collection: 'blog',
    title: 'Blog Management',
    subtitle: 'Draft, edit, and publish technical articles and tutorials.',
    previewBaseUrl: '/blog/',
    fields: [
      { key: 'title', label: 'Article Title', type: 'text', required: true },
      { key: 'slug', label: 'URL Slug', type: 'text', required: true },
      { key: 'category', label: 'Category', type: 'select', options: BLOG_CATEGORIES, required: true },
      { key: 'published_date', label: 'Publication Date', type: 'date' },
      { key: 'reading_time', label: 'Reading Time (e.g. 5 min read)', type: 'text' },
      { key: 'cover_image_url', label: 'Cover Image URL', type: 'text' },
      { key: 'short_description', label: 'Short Description', type: 'textarea', required: true },
      { key: 'content', label: 'Full Article Content', type: 'textarea', required: true },
      { key: 'tags', label: 'Tags', type: 'array' },
      { key: 'seo_title', label: 'SEO Title', type: 'text' },
      { key: 'seo_description', label: 'SEO Description', type: 'textarea' },
      { key: 'featured', label: 'Featured', type: 'boolean' },
      { key: 'published', label: 'Published', type: 'boolean' },
    ],
  },
  social: {
    collection: 'social',
    title: 'Social Links',
    subtitle: 'Configure LinkedIn, Facebook, Instagram, GitHub, and official Email.',
    hasFeatured: false,
    fields: [
      { key: 'platform', label: 'Platform Key', type: 'text', required: true },
      { key: 'label', label: 'Display Label', type: 'text', required: true },
      { key: 'url', label: 'Profile URL or Email', type: 'text' },
      { key: 'is_email', label: 'Is Email Address', type: 'boolean' },
      { key: 'sort_order', label: 'Sort Order', type: 'number' },
      { key: 'published', label: 'Visible on Website', type: 'boolean' },
    ],
  },
  settings: {
    collection: 'settings',
    title: 'Website Settings',
    subtitle: 'Configure academic schemes, departments, and homepage counter visibility.',
    idField: 'key',
    hasPublish: false,
    hasFeatured: false,
    fields: [
      { key: 'key', label: 'Setting Key', type: 'text', required: true },
      { key: 'value', label: 'Value', type: 'textarea', required: true },
      { key: 'description', label: 'Description', type: 'text' },
    ],
  },
};

export function AdminDashboardClient({
  adminEmail,
  initialStats,
}: {
  adminEmail: string;
  initialStats: {
    counts: Record<string, number>;
    recentLogs: ActivityLog[];
    backendMode: string;
  };
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [stats, setStats] = useState(initialStats);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const notify = useCallback((type: 'success' | 'error', message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 4000);
  }, []);

  const refreshStats = useCallback(() => {
    fetch('/api/admin/stats')
      .then((r) => r.json())
      .then((res) => {
        if (res.ok && res.data) setStats(res.data);
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
    router.refresh();
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-[#060B18] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white lg:flex dark:border-slate-800 dark:bg-slate-950">
        <div className="border-b border-slate-200 p-5 dark:border-slate-800">
          <div className="text-sm font-bold tracking-wide text-slate-900 dark:text-white">
            AX ADMIN PANEL
          </div>
          <div className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
            {adminEmail}
          </div>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {SIDEBAR_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                activeTab === item.id
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-900'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </nav>
        <div className="space-y-2 border-t border-slate-200 p-3 dark:border-slate-800">
          <Link
            href="/"
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900"
          >
            <ExternalLink className="h-3.5 w-3.5" /> View Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-500/10 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-500/20 dark:text-rose-400"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar (Mobile + Status) */}
        <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-8 dark:border-slate-800 dark:bg-slate-950">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-1.5 text-slate-600 lg:hidden dark:text-slate-300"
              aria-label="Open admin menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <span className="text-sm font-bold text-slate-900 dark:text-white">
              {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
            </span>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
              stats.backendMode === 'google-sheets'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
            }`}
          >
            DB: {stats.backendMode === 'google-sheets' ? 'Google Sheets Connected' : 'Local JSON Fallback'}
          </span>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Total Projects" value={stats.counts.projects} />
                <StatCard label="FDPs & Workshops" value={stats.counts.fdps} />
                <StatCard label="Total Subjects" value={stats.counts.subjects} />
                <StatCard label="Teaching Resources" value={stats.counts.resources} />
                <StatCard label="Publications" value={stats.counts.publications} />
                <StatCard label="Achievements" value={stats.counts.achievements} />
                <StatCard label="Published Items" value={stats.counts.published} accent="emerald" />
                <StatCard label="Draft Items" value={stats.counts.drafts} accent="amber" />
              </div>

              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Recent Activity Logs
                </h3>
                {stats.recentLogs.length > 0 ? (
                  <div className="mt-4 divide-y divide-slate-100 text-xs dark:divide-slate-800">
                    {stats.recentLogs.map((log) => (
                      <div key={log.id} className="flex items-center justify-between py-2.5">
                        <div>
                          <span className="font-semibold text-sky-600 dark:text-sky-400">
                            [{log.action}]
                          </span>{' '}
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {log.collection}
                          </span>{' '}
                          — {log.summary}
                        </div>
                        <span className="text-slate-400">
                          {new Date(log.timestamp).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
                    No administrative actions recorded yet.
                  </p>
                )}
              </section>
            </div>
          )}

          {activeTab === 'profile' && <AdminProfileEditor onNotify={notify} />}

          {activeTab !== 'dashboard' && activeTab !== 'profile' && (
            <AdminCollectionManager
              config={COLLECTION_CONFIGS[activeTab]}
              onNotify={notify}
              onStatsChange={refreshStats}
            />
          )}
        </main>
      </div>

      {/* Mobile Sidebar Drawer */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileMenu(false)} />
          <aside className="relative z-10 flex w-72 flex-col bg-white p-4 dark:bg-slate-950">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-sm font-bold">AX ADMIN</span>
              <button type="button" onClick={() => setMobileMenu(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto">
              {SIDEBAR_ITEMS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenu(false);
                  }}
                  className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold ${
                    activeTab === item.id
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {item.icon}
                  {item.label}
                </button>
              ))}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex items-center justify-center gap-1.5 rounded-xl bg-rose-500/10 py-2.5 text-xs font-semibold text-rose-500"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </aside>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-50 rounded-xl px-4 py-3 text-xs font-semibold text-white shadow-xl ${
            toast.type === 'success' ? 'bg-emerald-600' : 'bg-rose-600'
          }`}
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  accent = 'sky',
}: {
  label: string;
  value: number;
  accent?: 'sky' | 'emerald' | 'amber';
}) {
  const color =
    accent === 'emerald'
      ? 'text-emerald-600 dark:text-emerald-400'
      : accent === 'amber'
      ? 'text-amber-600 dark:text-amber-400'
      : 'text-sky-600 dark:text-sky-400';

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      <div className={`text-3xl font-bold ${color}`}>{value}</div>
      <div className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">{label}</div>
    </div>
  );
}
