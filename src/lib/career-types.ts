import { z } from "zod";

export const profileSchema = z.object({
  name: z.string().max(80),
  education: z.string().max(120),
  year: z.string().max(40),
  interests: z.array(z.string().max(60)).max(20),
  skills: z.array(z.object({ name: z.string().max(60), level: z.number().min(0).max(100) })).max(40),
  goal: z.string().max(120),
  hoursPerWeek: z.number().min(1).max(80),
  timelineWeeks: z.number().min(1).max(104),
});
export type Profile = z.infer<typeof profileSchema>;

export type CareerPath = { title: string; fit: number; why: string; keySkills: string[]; salaryIndia: string; demand: string; firstStep: string };
export type CareersResult = { summary: string; paths: CareerPath[] };
export type GapSkill = { name: string; required: number; current: number; priority: "high" | "medium" | "low" };
export type GapResult = { targetRole: string; readiness: number; strengths: string[]; skills: GapSkill[]; biggestGap: string; nextStep: string };
export type RoadmapTask = { title: string; hours: number; resource: string };
export type RoadmapPhase = { weeks: string; focus: string; milestone: string; tasks: RoadmapTask[] };
export type RoadmapResult = { title: string; phases: RoadmapPhase[] };
export type Project = { title: string; level: "Beginner" | "Intermediate" | "Advanced"; description: string; skills: string[]; steps: string[]; portfolioTip: string };
export type ProjectsResult = { projects: Project[] };
export type InterviewResult = { questions: { question: string; type: string; hint: string }[]; tips: string[] };
export type MentorResult = { reply: string; actions: string[] };
