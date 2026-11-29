# CareerCompass — AI-Powered Career Development Platform

Built for the **UnsaidTalks AI Career Hackathon (29 Nov 2026)**.

CareerCompass takes a student from *career confusion* to a *structured development journey*: it understands their background, skills and interests, then uses AI to recommend career paths, analyse skill gaps, generate a personalised roadmap, suggest portfolio projects, prepare them for interviews and track progress.

## 🎥 Demo video

> **Mandatory:** add your Google Drive screen-recording link here → `https://drive.google.com/...`

Live app: _add your published URL here_

## Features

| Brief requirement | How CareerCompass does it |
| --- | --- |
| User onboarding | 4-step profile: education, interests, self-rated skills (slider per skill), goal, weekly hours and timeline |
| Career exploration | AI recommends 3–4 paths with fit %, reasons, key skills, entry salary (India), demand and a first step; pick one as your target role |
| Skill assessment | Self-ratings + completed roadmap tasks feed the analysis |
| AI skill gap analysis | Readiness score, skill radar (you vs. required), prioritised gaps, strengths, biggest gap, next step |
| Personalised roadmap | Week-by-week phases sized to your hours/timeline, with tasks, hours, free resources and milestones |
| Project recommendations | 4 projects from beginner to advanced with build steps and portfolio tips |
| Progress tracking | Tick tasks, hours-weighted progress %, milestones, journey checklist, activity log |
| Interview prep | Role/level-specific questions with reveal-able hints and tips |
| **Innovation** | **Adaptive loop** — progress is sent back to the AI so gap analysis, projects, interview prep and mentor advice evolve as you learn. **AI mentor chat** with full profile + progress context |

## Tech stack

- TanStack Start (React 19, TanStack Router, server functions), TypeScript, Tailwind CSS v4, shadcn/ui, Recharts
- **AI:** Lovable AI Gateway (`@lovable.dev/ai-gateway`) with **OpenAI GPT-6.1** via the Responses API and strict JSON-schema structured output
- Built with Lovable; profile and progress are stored in the browser (localStorage) — no sign-up needed

## How the AI is used

All prompts run server-side (`src/lib/career.server.ts`). Each feature sends the student profile plus their current progress, and receives strictly-typed JSON (career paths, gap skills, roadmap phases, projects, questions, mentor replies) that the UI renders directly.

## Setup

```bash
bun install
bun run dev      # http://localhost:8080
bunx vitest run  # tests
```

Requires `LOVABLE_API_KEY` in the server environment (provided automatically when running on Lovable).

## Project structure

```
src/routes/index.tsx        landing page
src/routes/onboarding.tsx   profile builder
src/routes/dashboard.tsx    overview, careers, skills, roadmap, projects, interview, mentor
src/lib/career.server.ts    AI prompts + JSON schemas
src/lib/career.functions.ts server function
src/lib/progress.ts         progress / milestone logic (tested)
src/lib/store.ts            local persistence
```
