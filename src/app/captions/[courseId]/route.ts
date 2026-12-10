import type { NextRequest } from "next/server";
import { courseById, isPlayable } from "@/lib/lms/catalog";

const CLIP_SECONDS = 20;
const ts = (s: number) => `00:00:${String(Math.floor(s)).padStart(2, "0")}.${String(Math.round((s % 1) * 1000)).padStart(3, "0")}`;

/** WebVTT captions for a course's video lesson, built from its transcript (rule R8). */
export async function GET(_request: NextRequest, ctx: RouteContext<"/captions/[courseId]">) {
  const { courseId } = await ctx.params;
  const course = courseById(courseId);
  const video = course && isPlayable(course) ? course.lessons.find((l) => l.kind === "video") : undefined;
  if (!video || video.kind !== "video") return new Response("Not found", { status: 404 });
  const step = CLIP_SECONDS / video.transcript.length;
  const cues = video.transcript.map((line, i) => `${i + 1}\n${ts(i * step)} --> ${ts((i + 1) * step - 0.05)}\n${line}`);
  return new Response(`WEBVTT\n\n${cues.join("\n\n")}\n`, {
    headers: { "Content-Type": "text/vtt; charset=utf-8", "Cache-Control": "public, max-age=3600" },
  });
}
