import { MetadataRoute } from 'next';
import { getCachedPressReleases } from '@/lib/sitemap-cache';
import { getCachedBlogPosts } from '@/lib/blogPostCache';

export const revalidate = 300; // Revalidate every 5 minutes

const BASE_URL = 'https://zeestmedia.com';

function safeLastMod(dateStr?: string): Date {
  if (!dateStr) return new Date();
  const date = new Date(dateStr);
  return isNaN(date.getTime()) ? new Date() : date;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [blogs, pressReleases] = await Promise.all([
    getCachedBlogPosts(),
    getCachedPressReleases(),
  ]);

  const blogUrls = blogs.map((post: any) => ({
    url: `${BASE_URL}/${post.slug}/`,           // Confirm this is correct for your blog
    lastModified: safeLastMod(post.date || post.date_gmt),
    changeFrequency: 'weekly' as const,
    priority: 0.7,
  }));

  const pressUrls = pressReleases.map((post: any) => ({
    url: `${BASE_URL}/newsroom/${post.slug}/`,
    lastModified: safeLastMod(post.date || post.date_gmt),
    changeFrequency: 'daily' as const,   // Press releases often need faster crawling
    priority: 0.8,
  }));

  const staticPages: MetadataRoute.Sitemap = [
    {
      url: BASE_URL,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 1,
    },
    {
      url: `${BASE_URL}/website-design-and-development/`,
      lastModified: new Date('2026-05-15T13:05:26Z'),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/seo-and-geo/`,
      lastModified: new Date('2026-05-15T13:05:27Z'),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/blog/`,
      lastModified: new Date('2026-05-15T13:05:27Z'),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${BASE_URL}/newsroom/`,
      lastModified: new Date('2026-05-15T13:05:28Z'),
      changeFrequency: 'daily' as const,
      priority: 0.85,
    },{
      url: `${BASE_URL}/zm-crypto/`,
      lastModified: new Date('2026-07-15T13:05:28Z'),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/contact-us/`,
      lastModified: new Date('2026-05-15T13:05:28Z'),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/aiprwriter/`,
      lastModified: new Date('2026-05-15T13:05:27Z'),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/ai-press-release-geo-analyzer/`,
      lastModified: new Date('2026-05-15T13:05:27Z'),
      changeFrequency: 'monthly' as const,

    },
    {
      url: `${BASE_URL}/content-marketing/`,
      lastModified: new Date('2026-05-15T13:05:28Z'),
      changeFrequency: 'monthly' as const,
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/reports/`,
      lastModified: new Date('2026-05-15T13:05:26Z'),
      changeFrequency: 'monthly' as const,
      priority: 0.75,
    },
    {
      url: `${BASE_URL}/privacy-policy/`,
      lastModified: new Date('2026-05-15T13:05:26Z'),
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    },
    {
      url: `${BASE_URL}/publication-policy/`,
      lastModified: new Date('2026-05-15T13:05:26Z'),
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    },
  ];

  return [...staticPages, ...blogUrls, ...pressUrls];
}
