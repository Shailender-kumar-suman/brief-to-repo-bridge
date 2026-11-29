import { useSyncExternalStore } from "react";
import type { CareersResult, GapResult, InterviewResult, Profile, ProjectsResult, RoadmapResult } from "./career-types";

export type AppState = {
  profile: Profile | null;
  careers: CareersResult | null;
  gap: GapResult | null;
  roadmap: RoadmapResult | null;
  projects: ProjectsResult | null;
  interview: InterviewResult | null;
  done: string[];
  activity: { date: string; label: string }[];
};

const KEY = "careercompass:v1";
const empty: AppState = { profile: null, careers: null, gap: null, roadmap: null, projects: null, interview: null, done: [], activity: [] };
let state: AppState = empty;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...empty, ...(JSON.parse(raw) as Partial<AppState>) };
  } catch {
    state = empty;
  }
}

export function setState(patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) {
  load();
  const p = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...p };
  window.localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export function logActivity(label: string) {
  setState((s) => ({ activity: [{ date: new Date().toISOString(), label }, ...s.activity].slice(0, 30) }));
}

export function resetState() {
  setState(empty);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Returns null during SSR / before hydration so markup matches. */
export function useAppState(): AppState | null {
  return useSyncExternalStore(
    subscribe,
    () => { load(); return state; },
    () => null,
  );
}
