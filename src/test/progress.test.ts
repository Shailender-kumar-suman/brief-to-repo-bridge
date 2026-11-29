import { describe, expect, it } from "vitest";
import { roadmapProgress } from "@/lib/progress";

const roadmap = {
  title: "x",
  phases: [
    { weeks: "1", focus: "a", milestone: "m", tasks: [{ title: "t1", hours: 3, resource: "" }, { title: "t2", hours: 1, resource: "" }] },
    { weeks: "2", focus: "b", milestone: "m", tasks: [{ title: "t3", hours: 4, resource: "" }] },
  ],
};

describe("roadmapProgress", () => {
  it("weights progress by task hours", () => {
    expect(roadmapProgress(roadmap, ["0-0"]).percent).toBe(38);
  });
  it("counts a milestone only when every task in the phase is done", () => {
    expect(roadmapProgress(roadmap, ["0-0"]).milestones).toBe(0);
    expect(roadmapProgress(roadmap, ["0-0", "0-1"]).milestones).toBe(1);
  });
  it("is zero without a roadmap", () => {
    expect(roadmapProgress(null, []).percent).toBe(0);
  });
});
