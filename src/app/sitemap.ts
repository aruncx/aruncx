import type { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://arunxavier.vercel.app').replace(/\/$/, '');
  const routes = [
    '',
    '/about',
    '/academics',
    '/research',
    '/projects',
    '/fdps',
    '/resources',
    '/resources/question-papers',
    '/achievements',
    '/blog',
    '/contact',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' || route === '/resources' ? 'weekly' : 'monthly',
    priority: route === '' ? 1 : route === '/resources' ? 0.9 : 0.8,
  }));
}
