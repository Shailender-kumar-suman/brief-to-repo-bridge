import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { profileSchema } from "./career-types";
import { runCareerTask } from "./career.server";

export const askCareerAI = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        task: z.enum(["careers", "gap", "roadmap", "projects", "interview", "mentor"]),
        profile: profileSchema,
        extra: z.string().max(4000).default(""),
      })
      .parse(d),
  )
  .handler(async ({ data }) => runCareerTask(data.task, data.profile, data.extra));
