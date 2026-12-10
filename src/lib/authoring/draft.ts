import "server-only";
import { cookies } from "next/headers";
import { z } from "zod";
import { COMPETENCIES, type Competency } from "@/lib/lms/catalog";

/**
 * Minimal course authoring (screen I). One course draft per browser, kept in a cookie because the demo has
 * no database (owner decision). A production build stores every version as a row with its approval trail.
 */
export const AUTHOR_COOKIE = "ga_author";

const COMPETENCY_KEYS = Object.keys(COMPETENCIES) as [Competency, ...Competency[]];

export const TEMPLATES = {
  update: { label: "Requirement update (1 hour, online)", hours: 1 },
  deep: { label: "Governance deep dive (2 hours, online)", hours: 2 },
} as const;
export type TemplateId = keyof typeof TEMPLATES;

const Step = z.object({
  action: z.enum(["created", "submitted", "approved", "returned", "published", "new_version"]),
  by: z.string().max(40),
  offset: z.number().int(),
  version: z.number().int().min(1),
});

const Draft = z.object({
  title: z.string().min(3).max(80),
  template: z.enum(["update", "deep"]),
  creditCategory: z.string().regex(/^[a-z_]+$/),
  hours: z.number().positive().max(6),
  version: z.number().int().min(1).max(20),
  status: z.enum(["draft", "submitted", "approved", "published"]),
  publishedVersion: z.number().int().min(0).max(20),
  objectives: z.array(z.object({ text: z.string().min(3).max(140), competency: z.enum(COMPETENCY_KEYS) })).max(4),
  lessons: z.array(z.object({ kind: z.enum(["video", "document"]), title: z.string().min(3).max(80), body: z.string().min(3).max(400) })).max(3),
  questions: z
    .array(z.object({ prompt: z.string().min(3).max(140), choices: z.array(z.string().min(1).max(60)).length(3), answer: z.number().int().min(0).max(2) }))
    .max(3),
  trail: z.array(Step).max(12),
});
export type CourseDraft = z.infer<typeof Draft>;
export type TrailStep = z.infer<typeof Step>;

export async function readDraft(): Promise<CourseDraft | null> {
  const raw = (await cookies()).get(AUTHOR_COOKIE)?.value;
  if (!raw) return null;
  try {
    const parsed = Draft.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export async function writeDraft(d: CourseDraft) {
  const checked = Draft.parse({ ...d, trail: d.trail.slice(-12) });
  (await cookies()).set(AUTHOR_COOKIE, JSON.stringify(checked), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
}

export async function clearDraft() {
  (await cookies()).delete(AUTHOR_COOKIE);
}

/** What still blocks submitting the draft for approval, in plain words. */
export function missingForSubmit(d: CourseDraft): string[] {
  const out: string[] = [];
  if (d.objectives.length === 0) out.push("at least one objective mapped to a competency");
  if (d.lessons.length === 0) out.push("at least one lesson");
  if (d.questions.length < 2) out.push("at least two knowledge-check questions");
  return out;
}

export const TRAIL_LABEL: Record<TrailStep["action"], string> = {
  created: "Created from a template",
  submitted: "Submitted for approval",
  approved: "Approved",
  returned: "Sent back for changes",
  published: "Published to the catalog",
  new_version: "New version started",
};
