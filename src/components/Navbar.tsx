'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, Moon, Sun, X, Lock } from 'lucide-react';
import { useTheme } from './ThemeProvider';

interface NavItem {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  {
    label: 'Academics',
    href: '/academics',
    children: [
      { label: 'Academic Profile', href: '/academics' },
      { label: 'Teaching Resources', href: '/resources' },
      { label: 'Question Papers', href: '/resources/question-papers' },
    ],
  },
  { label: 'Research', href: '/research' },
  { label: 'Projects', href: '/projects' },
  { label: 'FDPs & Workshops', href: '/fdps' },
  { label: 'Teaching Resources', href: '/resources' },
  { label: 'Achievements', href: '/achievements' },
  { label: 'Blog', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

export function Navbar() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  if (pathname.startsWith('/admin')) return null;

  const isHome = pathname === '/';

  return (
    <header
      className={`sticky top-0 z-40 border-b backdrop-blur-md transition-colors ${
        isHome
          ? 'border-slate-800/80 bg-[#060B18]/85 text-slate-100'
          : 'border-slate-200/80 bg-white/85 text-slate-900 dark:border-slate-800/80 dark:bg-[#060B18]/90 dark:text-slate-100'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-cyan-500 text-sm font-bold text-slate-950 shadow-sm">
            AX
          </span>
          <div className="leading-tight">
            <span className="block text-sm font-bold tracking-wide">ARUN XAVIER</span>
            <span
              className={`block text-[10px] font-medium ${
                isHome ? 'text-sky-400/90' : 'text-slate-500 dark:text-sky-400/90'
              }`}
            >
              EEE • VAST Thrissur
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 xl:flex" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
            if (item.children) {
              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setOpenDropdown(item.label)}
                  onMouseLeave={() => setOpenDropdown(null)}
                >
                  <button
                    type="button"
                    onClick={() => setOpenDropdown(openDropdown === item.label ? null : item.label)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-medium transition ${
                      active
                        ? 'text-sky-500 dark:text-sky-400'
                        : isHome
                        ? 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                    <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                  </button>
                  {openDropdown === item.label && (
                    <div
                      className={`absolute left-0 top-full w-52 rounded-xl border p-1.5 shadow-xl ${
                        isHome
                          ? 'border-slate-800 bg-slate-900 text-slate-200'
                          : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
                      }`}
                    >
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setOpenDropdown(null)}
                          className="block rounded-lg px-3 py-2 text-xs font-medium transition hover:bg-sky-500/10 hover:text-sky-500"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`rounded-lg px-2.5 py-2 text-xs font-medium transition ${
                  active
                    ? 'bg-sky-500/10 text-sky-500 dark:text-sky-400'
                    : isHome
                    ? 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle dark or light mode"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition ${
              isHome
                ? 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-sky-500/50 hover:text-sky-400'
                : 'border-slate-200 bg-white text-slate-700 hover:border-sky-500/50 hover:text-sky-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <Link
            href="/admin"
            title="Admin Dashboard"
            className={`hidden h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition sm:inline-flex ${
              isHome
                ? 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-sky-500/50 hover:text-sky-400'
                : 'border-slate-200 bg-white text-slate-700 hover:border-sky-500/50 hover:text-sky-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            Admin
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border xl:hidden ${
              isHome
                ? 'border-slate-800 bg-slate-900/70 text-slate-200'
                : 'border-slate-200 bg-white text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
            }`}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex justify-end xl:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-80 max-w-[85vw] flex-col border-l border-slate-800 bg-[#060B18] p-6 text-slate-100 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-sm font-bold tracking-wider text-sky-400">NAVIGATION</span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => (
                <div key={item.label}>
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      pathname === item.href
                        ? 'bg-sky-500/15 text-sky-400'
                        : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                  {item.children && (
                    <div className="ml-4 mt-1 space-y-1 border-l border-slate-800 pl-3">
                      {item.children.map((child) => (
                        <Link
                          key={child.href}
                          href={child.href}
                          onClick={() => setMobileOpen(false)}
                          className="block rounded-lg px-3 py-1.5 text-xs text-slate-400 hover:text-sky-400"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </nav>
            <div className="mt-6 border-t border-slate-800 pt-4">
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-sky-400"
              >
                <Lock className="h-4 w-4" />
                Admin Dashboard
              </Link>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
