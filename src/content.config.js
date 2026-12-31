import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const value = z.union([z.number(), z.string(), z.boolean()]);

// The build fails if a topic file does not have this shape.
const topics = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/topics' }),
  schema: z.object({
    title: z.string(),
    section: z.number().int().min(1).max(8), // GATE EC section
    year: z.number().int().min(1).max(4),    // BTech year it is usually met in
    goal: z.string(),                        // one line: what this is for
    needs: z.array(z.string()).default([]),  // topic ids to read first
    covers: z.array(z.string()).min(1),      // names from src/data/syllabus.json
    drawing: z.string(),                     // describes the drawing in words
    story: z.array(z.object({
      say: z.string().max(230),
      set: z.record(z.string(), value).default({}),
      view: z.string().optional(),
    })).min(3).max(6),
    gate: z.array(z.object({                 // past questions, in our own words
      year: z.number().int(),
      q: z.number().int(),
      asks: z.string(),
      solve: z.string(),
      key: z.string(),                       // from the official answer key
    })).default([]),
    sources: z.array(z.object({
      kind: z.enum(['book', 'video', 'paper', 'course', 'notes']),
      title: z.string(),
      by: z.string(),
      url: z.url(),
      use: z.string(),                       // what to go there for
    })).min(2),
  }),
});

export const collections = { topics };
