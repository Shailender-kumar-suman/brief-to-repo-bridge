import type { RoadmapResult } from "./career-types";

export function taskId(phase: number, task: number) {
  return `${phase}-${task}`;
}

/** Share of roadmap hours completed, 0-100. Weighted by task hours so big tasks count more. */
export function roadmapProgress(roadmap: RoadmapResult | null, done: string[]) {
  if (!roadmap) return { percent: 0, doneTasks: 0, totalTasks: 0, doneHours: 0, totalHours: 0, milestones: 0 };
  const set = new Set(done);
  let totalHours = 0, doneHours = 0, totalTasks = 0, doneTasks = 0, milestones = 0;
  roadmap.phases.forEach((p, pi) => {
    let all = p.tasks.length > 0;
    p.tasks.forEach((t, ti) => {
      const h = Math.max(1, t.hours);
      totalHours += h;
      totalTasks++;
      if (set.has(taskId(pi, ti))) { doneHours += h; doneTasks++; } else all = false;
    });
    if (all) milestones++;
  });
  const percent = totalHours ? Math.round((doneHours / totalHours) * 100) : 0;
  return { percent, doneTasks, totalTasks, doneHours, totalHours, milestones };
}
