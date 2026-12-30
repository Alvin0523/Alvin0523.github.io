import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { url } from '../lib/url';

export const GET: APIRoute = async ({ site }) => {
  const projects = await getCollection('projects');
  const pages = ['/', '/research/', '/projects/', '/notes/', '/about/', '/cv/', '/robots/', ...projects.map(({ id }) => `/projects/${id}/`)];
  const urls = pages.map((page) => `  <url><loc>${new URL(url(page), site ?? 'http://localhost:4321').href}</loc></url>`);
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
