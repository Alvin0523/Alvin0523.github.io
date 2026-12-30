import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    period: z.string(),
    start: z.coerce.date(),
    context: z.string().optional(),
    award: z.string().optional(),
    tags: z.array(z.string()).default([]),
    team: z.string().optional(),
    github: z.url().optional(),
    docs: z.url().optional(),
    // YouTube video id, or a path under public/ for a short MP4/WebM loop
    youtube: z.string().optional(),
    video: z.string().optional(),
    report: z.url().optional(),
    // files in public/media; a name without an extension is a .webp image
    media: z.array(z.object({ file: z.string(), caption: z.string() })).default([]),
    featured: z.boolean().default(false),
    ongoing: z.boolean().default(false),
  }),
});

const experience = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/experience' }),
  schema: z.object({
    org: z.string(),
    role: z.string(),
    period: z.string(),
    start: z.coerce.date(),
    location: z.string().optional(),
    note: z.string().optional(),
  }),
});

const notes=defineCollection({
 loader:glob({pattern:'*.md',base:'./src/content/notes'}),
 schema:z.object({title:z.string(),summary:z.string(),category:z.string(),project:z.string().optional()})
})
const publications=defineCollection({
 loader:glob({pattern:'*.md',base:'./src/content/publications'}),
 schema:z.object({
  title:z.string(),authors:z.string(),year:z.number(),venue:z.string(),status:z.enum(['Preprint','Published']),
  pdf:z.url(),doi:z.url().optional(),code:z.url().optional(),project:z.string().optional(),bibtex:z.string().optional(),
  visible:z.boolean().default(false)
 })
})
export const collections={projects,experience,notes,publications}
