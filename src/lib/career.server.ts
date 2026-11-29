import { generateResponse, GatewayError } from "@lovable.dev/ai-gateway";
import type { Profile } from "./career-types";

const MODEL = "openai/gpt-6.1-sol";

export type Task = "careers" | "gap" | "roadmap" | "projects" | "interview" | "mentor";

const str = { type: "string" } as const;
const strArr = { type: "array", items: str } as const;
function obj(properties: Record<string, unknown>) {
  return { type: "object", properties, required: Object.keys(properties), additionalProperties: false };
}

const SCHEMAS: Record<Task, Record<string, unknown>> = {
  careers: obj({
    summary: str,
    paths: {
      type: "array",
      items: obj({ title: str, fit: { type: "integer" }, why: str, keySkills: strArr, salaryIndia: str, demand: str, firstStep: str }),
    },
  }),
  gap: obj({
    targetRole: str,
    readiness: { type: "integer" },
    strengths: strArr,
    skills: { type: "array", items: obj({ name: str, required: { type: "integer" }, current: { type: "integer" }, priority: { type: "string", enum: ["high", "medium", "low"] } }) },
    biggestGap: str,
    nextStep: str,
  }),
  roadmap: obj({
    title: str,
    phases: {
      type: "array",
      items: obj({
        weeks: str,
        focus: str,
        milestone: str,
        tasks: { type: "array", items: obj({ title: str, hours: { type: "integer" }, resource: str }) },
      }),
    },
  }),
  projects: obj({
    projects: {
      type: "array",
      items: obj({ title: str, level: { type: "string", enum: ["Beginner", "Intermediate", "Advanced"] }, description: str, skills: strArr, steps: strArr, portfolioTip: str }),
    },
  }),
  interview: obj({
    questions: { type: "array", items: obj({ question: str, type: str, hint: str }) },
    tips: strArr,
  }),
  mentor: obj({ reply: str, actions: strArr }),
};

const INSTRUCTIONS: Record<Task, string> = {
  careers: "Recommend 3-4 technology career paths that best fit this student. fit is 0-100. Be specific to their interests and skills; salaryIndia is an entry-level range in INR LPA.",
  gap: "Do a skill gap analysis for the student's target role (or their best-fit role if unsure). List 6-9 skills the role needs with required level and the student's current level (0-100, using their self-ratings and completed tasks). readiness is 0-100.",
  roadmap: "Create a week-by-week learning roadmap that fits the student's weekly hours and timeline, starting from their current level and skipping what they already know. 4-6 phases, 3-4 concrete tasks each, with free resources by name.",
  projects: "Recommend 4 portfolio projects ordered from easiest to hardest, matched to the student's level and target role. Each with 4-6 build steps.",
  interview: "Create 8 interview questions (mix of technical, conceptual and behavioral) for the student's target role at their level, with a short hint each, plus 4 preparation tips.",
  mentor: "You are a warm, direct career mentor. Answer the student's question in under 150 words using their profile and progress, then give 2-3 concrete next actions.",
};

export async function runCareerTask(task: Task, profile: Profile, extra: string) {
  const context = `STUDENT PROFILE (JSON):\n${JSON.stringify(profile)}\n${extra ? `\nADDITIONAL CONTEXT:\n${extra}` : ""}`;
  try {
    const res = await generateResponse({
      model: MODEL,
      instructions: `You are CareerCompass, an AI career coach for tech students. ${INSTRUCTIONS[task]}`,
      input: [{ role: "user", content: context }],
      text: { format: { type: "json_schema", name: task, schema: SCHEMAS[task], strict: true } },
    });
    const text = extractText(res);
    return { ok: true as const, json: text };
  } catch (e) {
    if (e instanceof GatewayError) {
      console.error("AI gateway error", e.code, e.httpStatus);
      const msg = e.httpStatus === 402 ? "AI credits are used up." : e.httpStatus === 429 ? "Too many requests, try again in a minute." : "The AI coach is unavailable right now.";
      return { ok: false as const, error: msg };
    }
    throw e;
  }
}

function extractText(res: unknown): string {
  const out = (res as { output?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }> }).output ?? [];
  for (const item of out) {
    for (const c of item.content ?? []) if (c.type === "output_text" && c.text) return c.text;
  }
  throw new Error("Empty AI response");
}
