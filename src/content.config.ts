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

// Hex without #, e.g. "0078D4".
const hex = z.string().regex(/^[0-9A-Fa-f]{6}$/, 'Use a 6-digit hex colour without #');

const skills = defineCollection({
  loader: file('src/content/skills.yaml'),
  schema: z.object({
    name: z.string(),
    order: z.number().int(),
    tools: z
      .array(
        z.object({
          name: z.string(),
          /** A Simple Icons slug, or a file name in src/assets/skills/icons/. */
          icon: z.string(),
          /** Brand colour; required for a file in src/assets/skills/icons/. */
          color: hex.optional(),
        }),
      )
      .min(1),
  }),
});

const credentials = defineCollection({
  loader: file('src/content/credentials.yaml'),
  schema: z.object({
    kind: z.enum(['certification', 'course']),
    name: z.string(),
    order: z.number().int(),
    issuer: z.string(),
    /** For a course made of several: their names, shown under it. */
    includes: z.array(z.string()).optional(),
    /** Verification page. */
    url: z.url().optional(),
  }),
});

const research = defineCollection({
  loader: file('src/content/research.yaml'),
  schema: z.object({
    order: z.number().int(),
    kind: z.enum(['paper', 'open-source']),
    title: z.string(),
    /** Where it was published, or the project and programme. */
    venue: z.string(),
    description: z.string(),
    url: z.url(),
    /** The link's text, e.g. "Read paper". */
    link_label: z.string(),
  }),
});

// One row per award; image is the owner's illustration (a placeholder shows until it is added).
const recognition = defineCollection({
  loader: file('src/content/recognition.yaml'),
  schema: ({ image }) =>
    z.object({
      order: z.number().int(),
      name: z.string(),
      organisation: z.string(),
      date: month,
      description: z.string(),
      image: image().optional(),
      image_alt: z.string().optional(),
    }),
});

// One row per degree, shown under About me.
const education = defineCollection({
  loader: file('src/content/education.yaml'),
  schema: z.object({
    order: z.number().int(),
    school: z.string(),
    /** The college or school within the university. */
    college: z.string().optional(),
    degree: z.string(),
    start: month,
    end: month,
    grade: z.string().optional(),
    /** What the grade is out of, e.g. "4.0" or "10". */
    grade_scale: z.string().optional(),
    /** e.g. "Research" or "Capstone Project". */
    highlight_label: z.string().optional(),
    highlight: z.string().optional(),
    coursework: z.array(z.object({ name: z.string(), code: z.string().optional() })).default([]),
    labs: z.string().optional(),
  }),
});

export const collections = {
  experience,
  projects,
  volunteering,
  skills,
  credentials,
  research,
  recognition,
  education,
};
