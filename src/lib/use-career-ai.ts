import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { askCareerAI } from "./career.functions";
import type { Profile } from "./career-types";

type Task = "careers" | "gap" | "roadmap" | "projects" | "interview" | "mentor";

export function useCareerAI<T>(task: Task, onResult: (r: T) => void) {
  const ask = useServerFn(askCareerAI);
  return useMutation({
    mutationFn: async (vars: { profile: Profile; extra?: string }) => {
      const res = await ask({ data: { task, profile: vars.profile, extra: vars.extra ?? "" } });
      if (!res.ok) throw new Error(res.error);
      return JSON.parse(res.json) as T;
    },
    onSuccess: onResult,
    onError: (e) => toast.error(e instanceof Error ? e.message : "Something went wrong"),
  });
}
