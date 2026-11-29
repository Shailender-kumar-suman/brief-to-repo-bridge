import { createFileRoute, Link } from "@tanstack/react-router";
import { Compass, Target, Map, Hammer, LineChart, MessageSquareText, ArrowRight } from "lucide-react";
import { useAppState } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CareerCompass — From career confusion to a clear plan" },
      { name: "description", content: "AI career coach for tech students: discover paths, find skill gaps, get a personal roadmap, projects and interview prep." },
      { property: "og:title", content: "CareerCompass — AI career coach for tech students" },
      { property: "og:description", content: "Discover paths, find skill gaps, get a personal roadmap and track progress." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const features = [
  { icon: Compass, title: "Discover paths", text: "AI matches careers to your interests, skills and goals — with fit scores and salary ranges." },
  { icon: Target, title: "See your gaps", text: "A skill radar compares where you are with what the role needs, ranked by priority." },
  { icon: Map, title: "Personal roadmap", text: "Week-by-week plan sized to your hours and deadline, with free resources." },
  { icon: Hammer, title: "Portfolio projects", text: "Projects matched to your level, with build steps and portfolio tips." },
  { icon: LineChart, title: "Track progress", text: "Tick off tasks, hit milestones, watch your readiness score climb." },
  { icon: MessageSquareText, title: "AI mentor & interviews", text: "Ask anything about your career and practice role-specific questions." },
];

function Index() {
  const s = useAppState();
  const started = !!s?.profile;
  return (
    <div className="min-h-screen bg-glow">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2 font-bold tracking-tight">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"><Compass className="size-5" /></span>
          CareerCompass
        </div>
        <Link to={started ? "/dashboard" : "/onboarding"} className="rounded-full border border-border px-4 py-2 text-sm hover:bg-secondary">
          {started ? "Open dashboard" : "Get started"}
        </Link>
      </header>
      <main className="mx-auto max-w-6xl px-6">
        <section className="py-20 md:py-28">
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-primary">AI career development platform</p>
          <h1 className="mt-5 max-w-4xl text-5xl font-bold leading-[1.02] tracking-tight md:text-7xl">
            Know where you stand.<br />
            <span className="text-primary">Know what to do next.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
            Tell us your background, skills and interests. CareerCompass finds the tech careers that fit you, shows exactly which skills you're missing, and builds a roadmap you can actually follow.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link to={started ? "/dashboard" : "/onboarding"} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground hover:opacity-90">
              {started ? "Continue my journey" : "Build my career plan"} <ArrowRight className="size-4" />
            </Link>
          </div>
          <p className="mt-4 font-mono text-xs text-muted-foreground">~2 minutes · no sign-up</p>
        </section>
        <section className="grid gap-px overflow-hidden rounded-2xl border border-border bg-border pb-px sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <div key={f.title} className="bg-background p-7">
              <div className="flex items-center justify-between">
                <f.icon className="size-6 text-primary" />
                <span className="font-mono text-xs text-muted-foreground">0{i + 1}</span>
              </div>
              <h3 className="mt-5 text-lg font-semibold">{f.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </section>
        <footer className="py-12 text-center font-mono text-xs text-muted-foreground">Built for the UnsaidTalks AI Career Hackathon 2026</footer>
      </main>
    </div>
  );
}
