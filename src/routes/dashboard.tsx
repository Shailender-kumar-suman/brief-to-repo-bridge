import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Compass, LayoutDashboard, Target, Map, Hammer, MessageSquareText, Mic, Sparkles, Loader2, RefreshCw, Check, ChevronDown, UserPen, Send } from "lucide-react";
import { PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer } from "recharts";
import { setState, logActivity, useAppState, type AppState } from "@/lib/store";
import { useCareerAI } from "@/lib/use-career-ai";
import { roadmapProgress, taskId } from "@/lib/progress";
import type { CareersResult, GapResult, InterviewResult, MentorResult, ProjectsResult, RoadmapResult, Profile } from "@/lib/career-types";

const TABS = ["overview", "careers", "skills", "roadmap", "projects", "interview", "mentor"] as const;
type Tab = (typeof TABS)[number];

export const Route = createFileRoute("/dashboard")({
  validateSearch: (search: Record<string, unknown>): { tab?: Tab } => {
    const t = search["tab"];
    return TABS.includes(t as Tab) ? { tab: t as Tab } : {};
  },
  head: () => ({
    meta: [
      { title: "My career dashboard — CareerCompass" },
      { name: "description", content: "Your AI-built career paths, skill gaps, roadmap, projects and progress." },
      { property: "og:title", content: "My career dashboard — CareerCompass" },
      { property: "og:description", content: "Your AI-built career paths, skill gaps, roadmap, projects and progress." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

const NAV: { tab: Tab; label: string; icon: typeof Compass }[] = [
  { tab: "overview", label: "Overview", icon: LayoutDashboard },
  { tab: "careers", label: "Career paths", icon: Compass },
  { tab: "skills", label: "Skill gaps", icon: Target },
  { tab: "roadmap", label: "Roadmap", icon: Map },
  { tab: "projects", label: "Projects", icon: Hammer },
  { tab: "interview", label: "Interview prep", icon: Mic },
  { tab: "mentor", label: "AI mentor", icon: MessageSquareText },
];

function progressContext(s: AppState) {
  const pr = roadmapProgress(s.roadmap, s.done);
  const doneTitles = s.roadmap?.phases.flatMap((p, pi) => p.tasks.filter((_, ti) => s.done.includes(taskId(pi, ti))).map((t) => t.title)) ?? [];
  return [
    s.gap ? `Target role: ${s.gap.targetRole}` : s.careers?.paths[0] ? `Top recommended path: ${s.careers.paths[0].title}` : "",
    `Roadmap progress: ${pr.percent}% (${pr.doneTasks}/${pr.totalTasks} tasks, ${pr.milestones} milestones)`,
    doneTitles.length ? `Completed tasks: ${doneTitles.join("; ")}` : "",
  ].filter(Boolean).join("\n");
}

function targetRole(s: AppState) {
  return s.gap?.targetRole ?? (s.profile?.goal !== "Not sure yet" ? s.profile?.goal : s.careers?.paths[0]?.title) ?? "";
}

function Dashboard() {
  const s = useAppState();
  const tab = Route.useSearch().tab ?? "overview";
  const navigate = useNavigate();

  useEffect(() => {
    if (s && !s.profile) navigate({ to: "/onboarding" });
  }, [s, navigate]);

  if (!s || !s.profile) return <div className="grid min-h-screen place-items-center"><Loader2 className="size-6 animate-spin text-primary" /></div>;

  return (
    <div className="min-h-screen md:grid md:grid-cols-[240px_1fr]">
      <aside className="border-b border-border bg-sidebar md:sticky md:top-0 md:h-screen md:border-r md:border-b-0">
        <div className="flex items-center justify-between p-5">
          <Link to="/" className="flex items-center gap-2 font-bold"><span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"><Compass className="size-5" /></span>CareerCompass</Link>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:flex-col md:pb-0">
          {NAV.map((n) => (
            <Link key={n.tab} to="/dashboard" search={{ tab: n.tab }} className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm ${tab === n.tab ? "bg-sidebar-accent text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              <n.icon className={`size-4 ${tab === n.tab ? "text-primary" : ""}`} />{n.label}
            </Link>
          ))}
        </nav>
        <div className="hidden p-5 md:absolute md:bottom-0 md:block">
          <Link to="/onboarding" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><UserPen className="size-4" /> Edit profile</Link>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 md:px-10">
        <div className="mx-auto max-w-5xl">
          {tab === "overview" && <Overview s={s} />}
          {tab === "careers" && <Careers s={s} />}
          {tab === "skills" && <Skills s={s} />}
          {tab === "roadmap" && <Roadmap s={s} />}
          {tab === "projects" && <Projects s={s} />}
          {tab === "interview" && <Interview s={s} />}
          {tab === "mentor" && <Mentor s={s} />}
        </div>
      </main>
    </div>
  );
}

function Header({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-primary">{kicker}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight md:text-4xl">{title}</h1>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function AIButton({ onClick, loading, hasResult, label }: { onClick: () => void; loading: boolean; hasResult: boolean; label: string }) {
  return (
    <button type="button" onClick={onClick} disabled={loading} className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold disabled:opacity-60 ${hasResult ? "border border-border hover:bg-secondary" : "bg-primary text-primary-foreground"}`}>
      {loading ? <Loader2 className="size-4 animate-spin" /> : hasResult ? <RefreshCw className="size-4" /> : <Sparkles className="size-4" />}
      {loading ? "Thinking…" : hasResult ? "Regenerate" : label}
    </button>
  );
}

function Empty({ text, children }: { text: string; children: React.ReactNode }) {
  return (
    <div className="grid place-items-center rounded-2xl border border-dashed border-border bg-card/40 px-6 py-20 text-center">
      <Sparkles className="size-8 text-primary" />
      <p className="mt-4 max-w-md text-muted-foreground">{text}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-border bg-card p-6 ${className}`}>{children}</div>;
}

/* ---------------- Overview ---------------- */
function Overview({ s }: { s: AppState }) {
  const p = s.profile as Profile;
  const pr = roadmapProgress(s.roadmap, s.done);
  const readiness = s.gap?.readiness ?? null;
  const steps: { done: boolean; label: string; tab: Tab }[] = [
    { done: !!s.careers, label: "Discover career paths", tab: "careers" },
    { done: !!s.gap, label: "Analyse your skill gaps", tab: "skills" },
    { done: !!s.roadmap, label: "Generate your roadmap", tab: "roadmap" },
    { done: !!s.projects, label: "Pick a portfolio project", tab: "projects" },
    { done: pr.percent >= 25, label: "Complete 25% of your roadmap", tab: "roadmap" },
    { done: !!s.interview, label: "Practise interview questions", tab: "interview" },
  ];
  const next = steps.find((x) => !x.done);
  return (
    <>
      <Header kicker={`${p.education} · ${p.year}`} title={`Hey ${p.name.split(" ")[0]}, here's where you stand.`} />
      <div className="grid gap-4 md:grid-cols-3">
        <Stat label="Career readiness" value={readiness === null ? "—" : `${readiness}%`} hint={s.gap ? s.gap.targetRole : "Run a skill gap analysis"} />
        <Stat label="Roadmap progress" value={`${pr.percent}%`} hint={`${pr.doneTasks}/${pr.totalTasks} tasks · ${pr.doneHours}/${pr.totalHours} h`} bar={pr.percent} />
        <Stat label="Milestones hit" value={`${pr.milestones}`} hint={s.roadmap ? `of ${s.roadmap.phases.length} phases` : "No roadmap yet"} />
      </div>
      {next && (
        <Link to="/dashboard" search={{ tab: next.tab }} className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-primary p-6 text-primary-foreground">
          <div className="min-w-0"><p className="font-mono text-xs uppercase tracking-widest opacity-70">Your next step</p><p className="mt-1 text-xl font-semibold">{next.label}</p></div>
          <Sparkles className="size-6 shrink-0" />
        </Link>
      )}
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Journey checklist</h2>
          <ul className="mt-4 space-y-3">
            {steps.map((x) => (
              <li key={x.label}><Link to="/dashboard" search={{ tab: x.tab }} className="flex items-center gap-3 text-sm">
                <span className={`grid size-5 place-items-center rounded-full border ${x.done ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{x.done && <Check className="size-3" />}</span>
                <span className={x.done ? "text-muted-foreground line-through" : ""}>{x.label}</span>
              </Link></li>
            ))}
          </ul>
        </Card>
        <Card>
          <h2 className="font-semibold">Recent activity</h2>
          {s.activity.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">Nothing yet.</p> : (
            <ul className="mt-4 space-y-3">
              {s.activity.slice(0, 7).map((a, i) => (
                <li key={i} className="flex justify-between gap-4 text-sm"><span className="min-w-0 truncate">{a.label}</span><span className="shrink-0 font-mono text-xs text-muted-foreground">{new Date(a.date).toLocaleDateString()}</span></li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}

function Stat({ label, value, hint, bar }: { label: string; value: string; hint: string; bar?: number }) {
  return (
    <Card>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 font-mono text-4xl font-semibold">{value}</p>
      {bar !== undefined && <div className="mt-3 h-1.5 rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${bar}%` }} /></div>}
      <p className="mt-2 truncate text-xs text-muted-foreground">{hint}</p>
    </Card>
  );
}

/* ---------------- Careers ---------------- */
function Careers({ s }: { s: AppState }) {
  const m = useCareerAI<CareersResult>("careers", (r) => { setState({ careers: r }); logActivity("Discovered career paths"); });
  const choose = (title: string) => {
    setState((st) => ({ profile: st.profile ? { ...st.profile, goal: title } : null, gap: null, projects: null, interview: null }));
    logActivity(`Chose target role: ${title}`);
  };
  return (
    <>
      <Header kicker="Discover" title="Careers that fit you">
        <AIButton label="Find my paths" loading={m.isPending} hasResult={!!s.careers} onClick={() => m.mutate({ profile: s.profile as Profile })} />
      </Header>
      {!s.careers ? <Empty text="AI will read your interests, skills and goal and recommend the tech careers that fit you best.">{null}</Empty> : (
        <>
          <p className="mb-6 text-lg text-muted-foreground">{s.careers.summary}</p>
          <div className="grid gap-4 md:grid-cols-2">
            {s.careers.paths.map((c) => {
              const chosen = s.profile?.goal === c.title;
              return (
                <Card key={c.title} className={chosen ? "border-primary" : ""}>
                  <div className="flex items-start justify-between gap-4">
                    <h3 className="min-w-0 text-xl font-semibold">{c.title}</h3>
                    <span className="shrink-0 rounded-full bg-primary/15 px-3 py-1 font-mono text-sm text-primary">{c.fit}% fit</span>
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground">{c.why}</p>
                  <div className="mt-4 flex flex-wrap gap-1.5">{c.keySkills.map((k) => <span key={k} className="rounded-md bg-secondary px-2 py-1 text-xs">{k}</span>)}</div>
                  <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                    <div><dt className="text-xs text-muted-foreground">Entry salary (India)</dt><dd>{c.salaryIndia}</dd></div>
                    <div><dt className="text-xs text-muted-foreground">Demand</dt><dd>{c.demand}</dd></div>
                  </dl>
                  <p className="mt-4 rounded-lg bg-secondary/60 p-3 text-sm"><span className="text-primary">First step → </span>{c.firstStep}</p>
                  <button type="button" onClick={() => choose(c.title)} disabled={chosen} className="mt-4 w-full rounded-full border border-border py-2 text-sm font-medium hover:bg-secondary disabled:border-primary disabled:text-primary">
                    {chosen ? "✓ Your target role" : "Set as my target role"}
                  </button>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </>
  );
}

/* ---------------- Skills ---------------- */
function Skills({ s }: { s: AppState }) {
  const m = useCareerAI<GapResult>("gap", (r) => { setState({ gap: r }); logActivity(`Skill gap analysis: ${r.readiness}% ready for ${r.targetRole}`); });
  const run = () => m.mutate({ profile: s.profile as Profile, extra: progressContext(s) });
  const g = s.gap;
  return (
    <>
      <Header kicker="Assess" title={g ? `Gap analysis: ${g.targetRole}` : "Your skill gaps"}>
        <AIButton label="Analyse my gaps" loading={m.isPending} hasResult={!!g} onClick={run} />
      </Header>
      {!g ? <Empty text={`AI compares your current skills with what ${targetRole(s) || "your best-fit role"} needs and ranks what to learn first.`}>{null}</Empty> : (
        <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          <Card>
            <div className="flex items-center justify-between"><h2 className="font-semibold">Skill radar</h2><span className="font-mono text-sm"><span className="text-primary">■</span> you <span className="ml-2 text-accent">■</span> required</span></div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={g.skills} outerRadius="72%">
                  <PolarGrid stroke="var(--border)" />
                  <PolarAngleAxis dataKey="name" tick={{ fill: "var(--muted-foreground)", fontSize: 11 }} />
                  <Radar dataKey="required" stroke="var(--accent)" fill="var(--accent)" fillOpacity={0.15} />
                  <Radar dataKey="current" stroke="var(--primary)" fill="var(--primary)" fillOpacity={0.4} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </Card>
          <div className="space-y-4">
            <Card className="flex items-center gap-6">
              <div className="font-mono text-5xl font-semibold text-primary">{g.readiness}%</div>
              <div className="min-w-0"><p className="font-semibold">Career readiness</p><p className="text-sm text-muted-foreground">{g.biggestGap}</p></div>
            </Card>
            <Card>
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Strengths</p>
              <div className="mt-2 flex flex-wrap gap-1.5">{g.strengths.map((x) => <span key={x} className="rounded-md bg-primary/15 px-2 py-1 text-xs text-primary">{x}</span>)}</div>
              <p className="mt-5 text-xs uppercase tracking-widest text-muted-foreground">Recommended next step</p>
              <p className="mt-2 text-sm">{g.nextStep}</p>
            </Card>
          </div>
          <Card className="lg:col-span-2">
            <h2 className="font-semibold">Skills to develop</h2>
            <div className="mt-4 space-y-4">
              {[...g.skills].sort((a, b) => (b.required - b.current) - (a.required - a.current)).map((k) => (
                <div key={k.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 sm:grid-cols-[180px_minmax(0,1fr)_auto]">
                  <span className="truncate text-sm">{k.name}</span>
                  <div className="relative col-span-2 h-2 rounded-full bg-secondary sm:col-span-1">
                    <div className="absolute inset-y-0 left-0 rounded-full bg-accent/40" style={{ width: `${k.required}%` }} />
                    <div className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${Math.min(k.current, 100)}%` }} />
                  </div>
                  <span className={`row-start-1 col-start-2 font-mono text-xs sm:row-auto sm:col-auto ${k.priority === "high" ? "text-destructive" : k.priority === "medium" ? "text-chart-4" : "text-muted-foreground"}`}>{k.priority}</span>
                </div>
              ))}
            </div>
            <p className="mt-6 text-xs text-muted-foreground">Finished roadmap tasks? Hit Regenerate — the analysis adapts to your progress.</p>
          </Card>
        </div>
      )}
    </>
  );
}

/* ---------------- Roadmap ---------------- */
function Roadmap({ s }: { s: AppState }) {
  const p = s.profile as Profile;
  const m = useCareerAI<RoadmapResult>("roadmap", (r) => { setState({ roadmap: r, done: [] }); logActivity(`Generated roadmap: ${r.title}`); });
  const pr = roadmapProgress(s.roadmap, s.done);
  const [open, setOpen] = useState<number | null>(0);
  const toggle = (id: string, title: string) => {
    const was = s.done.includes(id);
    setState((st) => ({ done: was ? st.done.filter((x) => x !== id) : [...st.done, id] }));
    if (!was) logActivity(`Completed: ${title}`);
  };
  const extra = [`Target role: ${targetRole(s)}`, s.gap ? `Skill gaps: ${s.gap.skills.filter((k) => k.required > k.current).map((k) => `${k.name} (${k.current}->${k.required})`).join(", ")}` : ""].join("\n");
  return (
    <>
      <Header kicker={`${p.hoursPerWeek} h/week · ${p.timelineWeeks} weeks`} title={s.roadmap?.title ?? "Your learning roadmap"}>
        <AIButton label="Generate roadmap" loading={m.isPending} hasResult={!!s.roadmap} onClick={() => m.mutate({ profile: p, extra })} />
      </Header>
      {!s.roadmap ? <Empty text="AI builds a week-by-week plan from your current level to your target role, sized to your available hours.">{null}</Empty> : (
        <>
          <Card className="mb-6">
            <div className="flex justify-between text-sm"><span>{pr.doneTasks} of {pr.totalTasks} tasks done</span><span className="font-mono text-primary">{pr.percent}%</span></div>
            <div className="mt-3 h-2 rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pr.percent}%` }} /></div>
          </Card>
          <ol className="relative space-y-4 border-l border-border pl-6">
            {s.roadmap.phases.map((ph, pi) => {
              const doneCount = ph.tasks.filter((_, ti) => s.done.includes(taskId(pi, ti))).length;
              const complete = doneCount === ph.tasks.length && ph.tasks.length > 0;
              return (
                <li key={pi} className="relative">
                  <span className={`absolute -left-[33px] top-6 grid size-4 place-items-center rounded-full border-2 ${complete ? "border-primary bg-primary" : "border-border bg-background"}`} />
                  <Card className="p-0">
                    <button type="button" onClick={() => setOpen(open === pi ? null : pi)} className="flex w-full items-center justify-between gap-4 p-5 text-left">
                      <div className="min-w-0">
                        <p className="font-mono text-xs text-primary">{ph.weeks}</p>
                        <p className="mt-1 text-lg font-semibold">{ph.focus}</p>
                        <p className="text-sm text-muted-foreground">Milestone: {ph.milestone}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3"><span className="font-mono text-sm text-muted-foreground">{doneCount}/{ph.tasks.length}</span><ChevronDown className={`size-4 transition ${open === pi ? "rotate-180" : ""}`} /></div>
                    </button>
                    {open === pi && (
                      <ul className="space-y-2 border-t border-border p-5">
                        {ph.tasks.map((t, ti) => {
                          const id = taskId(pi, ti);
                          const d = s.done.includes(id);
                          return (
                            <li key={ti}>
                              <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-secondary/50">
                                <input type="checkbox" checked={d} onChange={() => toggle(id, t.title)} className="mt-1 size-4 accent-[var(--primary)]" />
                                <span className="min-w-0 flex-1">
                                  <span className={`block text-sm ${d ? "text-muted-foreground line-through" : ""}`}>{t.title}</span>
                                  <span className="block text-xs text-muted-foreground">{t.resource}</span>
                                </span>
                                <span className="shrink-0 font-mono text-xs text-muted-foreground">{t.hours}h</span>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </Card>
                </li>
              );
            })}
          </ol>
        </>
      )}
    </>
  );
}

/* ---------------- Projects ---------------- */
function Projects({ s }: { s: AppState }) {
  const m = useCareerAI<ProjectsResult>("projects", (r) => { setState({ projects: r }); logActivity("Got project recommendations"); });
  return (
    <>
      <Header kicker="Build" title="Portfolio projects">
        <AIButton label="Recommend projects" loading={m.isPending} hasResult={!!s.projects} onClick={() => m.mutate({ profile: s.profile as Profile, extra: progressContext(s) })} />
      </Header>
      {!s.projects ? <Empty text="AI suggests projects matched to your level and target role — each with build steps and tips to make it stand out.">{null}</Empty> : (
        <div className="grid gap-4 md:grid-cols-2">
          {s.projects.projects.map((pj) => (
            <Card key={pj.title}>
              <div className="flex items-start justify-between gap-3"><h3 className="min-w-0 text-lg font-semibold">{pj.title}</h3><span className="shrink-0 rounded-full border border-border px-2.5 py-0.5 font-mono text-xs">{pj.level}</span></div>
              <p className="mt-2 text-sm text-muted-foreground">{pj.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">{pj.skills.map((k) => <span key={k} className="rounded-md bg-secondary px-2 py-1 text-xs">{k}</span>)}</div>
              <ol className="mt-4 space-y-1.5 text-sm">{pj.steps.map((st, i) => <li key={i} className="flex gap-2"><span className="font-mono text-primary">{i + 1}.</span><span>{st}</span></li>)}</ol>
              <p className="mt-4 rounded-lg bg-secondary/60 p-3 text-xs"><span className="text-primary">Portfolio tip: </span>{pj.portfolioTip}</p>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}

/* ---------------- Interview ---------------- */
function Interview({ s }: { s: AppState }) {
  const m = useCareerAI<InterviewResult>("interview", (r) => { setState({ interview: r }); logActivity("Generated interview prep"); });
  const [shown, setShown] = useState<number[]>([]);
  return (
    <>
      <Header kicker="Prepare" title={`Interview prep${targetRole(s) ? `: ${targetRole(s)}` : ""}`}>
        <AIButton label="Generate questions" loading={m.isPending} hasResult={!!s.interview} onClick={() => { setShown([]); m.mutate({ profile: s.profile as Profile, extra: progressContext(s) }); }} />
      </Header>
      {!s.interview ? <Empty text="Practise questions tailored to your target role and level. Think of your answer, then reveal the hint.">{null}</Empty> : (
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-3">
            {s.interview.questions.map((q, i) => (
              <Card key={i} className="p-5">
                <p className="font-mono text-xs uppercase text-primary">{q.type}</p>
                <p className="mt-1 font-medium">{q.question}</p>
                {shown.includes(i) ? <p className="mt-3 rounded-lg bg-secondary/60 p-3 text-sm text-muted-foreground">{q.hint}</p> : (
                  <button type="button" onClick={() => setShown([...shown, i])} className="mt-3 text-sm text-primary hover:underline">Reveal hint</button>
                )}
              </Card>
            ))}
          </div>
          <Card className="h-fit">
            <h2 className="font-semibold">Preparation tips</h2>
            <ul className="mt-4 space-y-3 text-sm">{s.interview.tips.map((t, i) => <li key={i} className="flex gap-2"><Check className="mt-0.5 size-4 shrink-0 text-primary" />{t}</li>)}</ul>
          </Card>
        </div>
      )}
    </>
  );
}

/* ---------------- Mentor ---------------- */
type Msg = { role: "user" | "ai"; text: string; actions?: string[] };
function Mentor({ s }: { s: AppState }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [q, setQ] = useState("");
  const m = useCareerAI<MentorResult>("mentor", (r) => setMsgs((x) => [...x, { role: "ai", text: r.reply, actions: r.actions }]));
  const send = (text: string) => {
    const t = text.trim();
    if (!t || m.isPending) return;
    const history = msgs.slice(-6).map((x) => `${x.role === "user" ? "Student" : "Mentor"}: ${x.text}`).join("\n");
    setMsgs((x) => [...x, { role: "user", text: t }]);
    setQ("");
    m.mutate({ profile: s.profile as Profile, extra: `${progressContext(s)}\n\nConversation so far:\n${history}\n\nStudent's question: ${t}` });
  };
  const starters = ["Am I on track for my goal?", "How do I get my first internship?", "Should I learn DSA or build projects first?", "How do I stay consistent?"];
  return (
    <>
      <Header kicker="Ask anything" title="Your AI mentor" />
      <Card className="flex min-h-[60vh] flex-col p-0">
        <div className="flex-1 space-y-4 p-6">
          {msgs.length === 0 && (
            <div className="grid gap-2 sm:grid-cols-2">
              {starters.map((st) => <button key={st} type="button" onClick={() => send(st)} className="rounded-xl border border-border p-4 text-left text-sm hover:border-primary">{st}</button>)}
            </div>
          )}
          {msgs.map((x, i) => (
            <div key={i} className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${x.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-secondary"}`}>
              <p className="whitespace-pre-wrap">{x.text}</p>
              {x.actions && x.actions.length > 0 && <ul className="mt-3 space-y-1 border-t border-border pt-3">{x.actions.map((a, j) => <li key={j} className="flex gap-2"><span className="text-primary">→</span>{a}</li>)}</ul>}
            </div>
          ))}
          {m.isPending && <div className="flex w-fit items-center gap-2 rounded-2xl bg-secondary px-4 py-3 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" /> Thinking…</div>}
        </div>
        <form className="flex gap-2 border-t border-border p-4" onSubmit={(e) => { e.preventDefault(); send(q); }}>
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about your career, skills, internships…" aria-label="Message" className="min-w-0 flex-1 rounded-full border border-input bg-background px-4 py-2.5 text-sm outline-hidden focus:border-primary" />
          <button type="submit" aria-label="Send" disabled={!q.trim() || m.isPending} className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground disabled:opacity-40"><Send className="size-4" /></button>
        </form>
      </Card>
    </>
  );
}
