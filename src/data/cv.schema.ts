import { z } from "zod";

// Keep free-form keys exactly as read, including labels that match Object.prototype.
function labeledValues<T>(valueSchema: z.ZodType<T>) {
  return z.unknown().transform((value, context): Record<string, T> => {
    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      context.addIssue({ code: 'custom', message: 'Expected an object' });
      return z.NEVER;
    }
    const entries: [string, T][] = [];
    for (const [label, entry] of Object.entries(value)) {
      const parsed = valueSchema.safeParse(entry);
      if (parsed.success) entries.push([label, parsed.data]);
      else context.addIssue({ code: 'custom', path: [label], message: 'Invalid value' });
    }
    return Object.fromEntries(entries);
  });
}

const LinksSchema = labeledValues(z.string());
const MetricsSchema = labeledValues(z.union([z.number(), z.string()]));

const KeyResultSchema = z.strictObject({
  summary: z.string().min(1),
  metrics: MetricsSchema.optional(),
  year: z.union([z.number(), z.string()]).optional()
});

export const AboutDataSchema = z.strictObject({
  header: z
    .strictObject({
      titleKey: z.string().optional(),
      subtitleKey: z.string().optional()
    })
    .optional(),
  aboutMe: z.strictObject({
    professionalJourney: z.array(z.string()).default([]),
    philosophy: z.array(z.string()).default([]),
    toolbox: z.array(z.string()).default([])
  }),
  keyResults: z.array(KeyResultSchema).default([]),
  languages: z
    .array(
      z.strictObject({
        name: z.string().min(1),
        level: z.string().optional()
      })
    )
    .default([]),
  experience: z
    .array(
      z.strictObject({
        company: z.string().min(1),
        role: z.string().min(1),
        start: z.string().min(1),
        end: z.string().min(1),
        location: z.string().optional(),
        summary: z.string().optional(),
        bullets: z.array(z.string()).default([]),
        tech: z.array(z.string()).default([])
      })
    )
    .default([]),
  education: z
    .array(
      z.strictObject({
        school: z.string().min(1),
        degree: z.string().min(1),
        start: z.string().optional(),
        end: z.string().optional(),
        details: z.array(z.string()).optional()
      })
    )
    .default([]),
  skills: z
    .strictObject({
      core: z.array(z.string()).default([]),
      platforms: z.array(z.string()).default([]),
      tooling: z.array(z.string()).default([]),
      soft: z.array(z.string()).default([])
    })
    .default({ core: [], platforms: [], tooling: [], soft: [] }),
  links: LinksSchema.default({})
});

export type AboutData = z.infer<typeof AboutDataSchema>;

export const CvSchema = z.object({
  name: z.string().min(1),
  title: z.string().min(1),
  contact: z.object({
    email: z.string().min(1),
    location: z.string().min(1),
    links: LinksSchema.default({})
  }),
  summary: z.array(z.string()).default([]),
  keyResults: z.array(KeyResultSchema).default([]),
  experience: z
    .array(
      z.object({
        company: z.string().min(1),
        role: z.string().min(1),
        start: z.string().min(1),
        end: z.string().min(1),
        location: z.string().optional(),
        summary: z.string().optional(),
        bullets: z.array(z.string()).default([]),
        tech: z.array(z.string()).default([])
      })
    )
    .default([]),
  skills: z.record(z.string(), z.array(z.string())).default({}),
  education: z
    .array(
      z.object({
        school: z.string().min(1),
        degree: z.string().min(1),
        start: z.string().optional(),
        end: z.string().optional(),
        details: z.array(z.string()).optional()
      })
    )
    .default([]),
  languages: z
    .array(
      z.object({
        name: z.string().min(1),
        level: z.string().optional()
      })
    )
    .default([])
});

export type Cv = z.infer<typeof CvSchema>;
