"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { currentPersona } from "@/lib/persona-server";
import { COMPETENCIES } from "@/lib/lms/catalog";
import { RULES } from "@/lib/seed/rules";
import { clearDraft, missingForSubmit, readDraft, TEMPLATES, writeDraft, type CourseDraft, type TemplateId } from "@/lib/authoring/draft";

const CATEGORIES = new Set(RULES.map((r) => r.creditCategory));

async function as(roles: string[]) {
  const persona = await currentPersona();
  if (!roles.includes(persona.id)) redirect("/author");
  return persona;
}

async function editable(): Promise<CourseDraft> {
  await as(["designer"]);
  const d = await readDraft();
  if (!d || d.status !== "draft") redirect("/author");
  return d;
}

const step = (action: CourseDraft["trail"][number]["action"], by: string, d: CourseDraft) => ({ action, by, offset: 0, version: d.version });

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();

export async function createDraft(formData: FormData) {
  const persona = await as(["designer"]);
  const template = (str(formData, "template") in TEMPLATES ? str(formData, "template") : "update") as TemplateId;
  const title = str(formData, "title").slice(0, 80);
  const creditCategory = CATEGORIES.has(str(formData, "creditCategory")) ? str(formData, "creditCategory") : "additional_ce";
  if (title.length < 3) redirect("/author?error=title");
  const d: CourseDraft = {
    title,
    template,
    creditCategory,
    hours: TEMPLATES[template].hours,
    version: 1,
    status: "draft",
    publishedVersion: 0,
    objectives: [],
    lessons: [
      { kind: "video", title: "Why this matters for the board", body: "A two-minute welcome that sets out the question the board has to answer." },
    ],
    questions: [],
    trail: [],
  };
  d.trail.push(step("created", persona.label, d));
  await writeDraft(d);
  redirect("/author#build");
}

export async function addObjective(formData: FormData) {
  const d = await editable();
  const parsed = z.object({ text: z.string().trim().min(3).max(140), competency: z.string().refine((c) => c in COMPETENCIES) }).safeParse({
    text: str(formData, "text"),
    competency: str(formData, "competency"),
  });
  if (!parsed.success || d.objectives.length >= 4) redirect("/author?error=objective#objectives");
  d.objectives.push(parsed.data as CourseDraft["objectives"][number]);
  await writeDraft(d);
  redirect("/author#objectives");
}

export async function addLesson(formData: FormData) {
  const d = await editable();
  const parsed = z
    .object({ kind: z.enum(["video", "document"]), title: z.string().trim().min(3).max(80), body: z.string().trim().min(3).max(400) })
    .safeParse({ kind: str(formData, "kind"), title: str(formData, "title"), body: str(formData, "body") });
  if (!parsed.success || d.lessons.length >= 3) redirect("/author?error=lesson#lessons");
  d.lessons.push(parsed.data);
  await writeDraft(d);
  redirect("/author#lessons");
}

export async function addQuestion(formData: FormData) {
  const d = await editable();
  const parsed = z
    .object({
      prompt: z.string().trim().min(3).max(140),
      choices: z.array(z.string().trim().min(1).max(60)).length(3),
      answer: z.coerce.number().int().min(0).max(2),
    })
    .safeParse({ prompt: str(formData, "prompt"), choices: [0, 1, 2].map((i) => str(formData, `choice${i}`)), answer: str(formData, "answer") });
  if (!parsed.success || d.questions.length >= 3) redirect("/author?error=question#check");
  d.questions.push(parsed.data);
  await writeDraft(d);
  redirect("/author#check");
}

export async function removeItem(list: "objectives" | "lessons" | "questions", index: number) {
  const d = await editable();
  d[list].splice(index, 1);
  await writeDraft(d);
  redirect(`/author#${list === "questions" ? "check" : list}`);
}

export async function submitDraft() {
  const d = await editable();
  if (missingForSubmit(d).length > 0) redirect("/author?error=incomplete#submit");
  d.status = "submitted";
  d.trail.push(step("submitted", "Instructional designer", d));
  await writeDraft(d);
  redirect("/author?done=submitted#trail");
}

export async function approveDraft() {
  const persona = await as(["director"]);
  const d = await readDraft();
  if (!d || d.status !== "submitted") redirect("/author");
  d.status = "approved";
  d.trail.push(step("approved", persona.label, d));
  await writeDraft(d);
  redirect("/author?done=approved#trail");
}

export async function returnDraft() {
  const persona = await as(["director"]);
  const d = await readDraft();
  if (!d || d.status !== "submitted") redirect("/author");
  d.status = "draft";
  d.trail.push(step("returned", persona.label, d));
  await writeDraft(d);
  redirect("/author?done=returned#trail");
}

export async function publishDraft() {
  const persona = await as(["director"]);
  const d = await readDraft();
  if (!d || d.status !== "approved") redirect("/author");
  d.status = "published";
  d.publishedVersion = d.version;
  d.trail.push(step("published", persona.label, d));
  await writeDraft(d);
  redirect("/author?done=published#trail");
}

export async function startNewVersion() {
  const persona = await as(["designer"]);
  const d = await readDraft();
  if (!d || d.status !== "published") redirect("/author");
  d.version += 1;
  d.status = "draft";
  d.trail.push(step("new_version", persona.label, d));
  await writeDraft(d);
  redirect("/author#build");
}

export async function discardDraft() {
  await as(["designer"]);
  await clearDraft();
  redirect("/author");
}
