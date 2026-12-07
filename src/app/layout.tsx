import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { ThemeProvider } from '@/components/ThemeProvider';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { getProfile, getSocialLinks } from '@/lib/db';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'Arun Xavier | Assistant Professor (EEE) & Technologist',
    template: '%s | Arun Xavier',
  },
  description:
    'Personal portfolio, academic profile, research, software projects, and teaching resources portal of Arun Xavier, Assistant Professor (Senior Grade), Department of Electrical and Electronics Engineering, Vidya Academy of Science and Technology (VAST), Thrissur.',
  openGraph: {
    title: 'Arun Xavier | Teaching. Engineering. Research. Innovation.',
    description:
      'Academic portfolio, projects, and student teaching resources portal of Arun Xavier, Assistant Professor (EEE), VAST Thrissur.',
    type: 'website',
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [profile, socialLinks] = await Promise.all([getProfile(), getSocialLinks(false)]);

  return (
    <html lang="en" className={`${inter.variable} ${plusJakarta.variable}`} suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#060B18] dark:text-slate-100">
        <ThemeProvider>
          <div className="flex min-h-screen flex-col">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer profile={profile} socialLinks={socialLinks} />
          </div>
        </ThemeProvider>
      </body>
    </html>
  );
}
