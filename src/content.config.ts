import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

// "2026-09". Quoted or not, YAML reads this as a string, not a date.
const month = z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Use YYYY-MM');

const experience = defineCollection({
  loader: file('src/content/experience.yaml'),
  schema: z.object({
    organisation: z.string(),
    role: z.string(),
    start: month,
    /** Left out for the current role. */
    end: month.optional(),
    points: z.array(z.string()).min(1),
    tools: z.array(z.string()),
  }),
});

const volunteering = defineCollection({
  loader: file('src/content/volunteering.yaml'),
  schema: z.object({
    organisation: z.string(),
    role: z.string(),
    start: month,
    /** Left out for the current role. */
    end: month.optional(),
    points: z.array(z.string()).min(1),
  }),
});

// One Markdown file per project; only the frontmatter is used.
const projects = defineCollection({
  loader: glob({ pattern: '*.md', base: 'src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      categories: z.array(z.enum(['AI/ML', 'Full-stack', 'Research'])).min(1),
      summary: z.string(),
      stack: z.array(z.string()),
      problem: z.string(),
      approach: z.string(),
      key_decisions: z.string(),
      outcome: z.string(),
      // With a live site the image sits in a browser window showing its address;
      // without one, in a plain frame.
      links: z.object({
        live: z.url().optional(),
        github: z.url().optional(),
        report: z.url().optional(),
      }),
      image: image(),
      image_alt: z.string(),
      /** true hides the project everywhere, e.g. while its content isn't ready. */
      draft: z.boolean().default(false),
      order: z.number().int(),
    }),
});

export const collections = { experience, projects, volunteering };
