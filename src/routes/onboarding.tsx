import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Compass, X, ArrowRight, ArrowLeft } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { setState, useAppState, logActivity } from "@/lib/store";
import type { Profile } from "@/lib/career-types";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Build your profile — CareerCompass" },
      { name: "description", content: "Tell CareerCompass about your education, skills and interests." },
      { property: "og:title", content: "Build your profile — CareerCompass" },
      { property: "og:description", content: "Tell CareerCompass about your education, skills and interests." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Onboarding,
});

const INTERESTS = ["Artificial Intelligence", "Web Development", "Mobile Apps", "Data & Analytics", "Cloud & DevOps", "Cybersecurity", "Game Dev", "UI/UX Design", "Blockchain", "Problem Solving", "Embedded / IoT", "Product Management"];
const SKILL_SUGGEST = ["Python", "JavaScript", "HTML", "CSS", "Java", "C++", "SQL", "React", "Git", "Basic Mathematics", "Statistics", "Linux", "Node.js", "Figma"];
const GOALS = ["Not sure yet", "AI/ML Engineer", "Data Scientist", "Full Stack Developer", "Frontend Developer", "Backend Developer", "DevOps Engineer", "Cybersecurity Analyst", "Mobile Developer", "Product Manager"];

const blank: Profile = { name: "", education: "", year: "", interests: [], skills: [], goal: "Not sure yet", hoursPerWeek: 10, timelineWeeks: 12 };

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={`rounded-full border px-4 py-2 text-sm transition ${on ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary/60"}`}>
      {children}
    </button>
  );
}

function Onboarding() {
  const app = useAppState();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [p, setP] = useState<Profile>(blank);
  const [skillText, setSkillText] = useState("");

  useEffect(() => {
    if (app?.profile) setP(app.profile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [app === null]);

  const toggleInterest = (i: string) => setP((x) => ({ ...x, interests: x.interests.includes(i) ? x.interests.filter((y) => y !== i) : [...x.interests, i] }));
  const addSkill = (name: string) => {
    const n = name.trim();
    if (!n || p.skills.some((s) => s.name.toLowerCase() === n.toLowerCase())) return;
    setP((x) => ({ ...x, skills: [...x.skills, { name: n, level: 30 }] }));
  };

  const steps = [
    {
      title: "Let's start with you",
      valid: p.name.trim() && p.education.trim(),
      body: (
        <div className="space-y-5">
          <label className="block"><span className="text-sm text-muted-foreground">Your name</span><Input className="mt-2 h-12" value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} placeholder="Aarav" /></label>
          <label className="block"><span className="text-sm text-muted-foreground">Education</span><Input className="mt-2 h-12" value={p.education} onChange={(e) => setP({ ...p, education: e.target.value })} placeholder="B.Tech Computer Science" /></label>
          <label className="block"><span className="text-sm text-muted-foreground">Year / stage</span><Input className="mt-2 h-12" value={p.year} onChange={(e) => setP({ ...p, year: e.target.value })} placeholder="2nd year" /></label>
        </div>
      ),
    },
    {
      title: "What excites you?",
      valid: p.interests.length > 0,
      body: <div className="flex flex-wrap gap-2">{INTERESTS.map((i) => <Chip key={i} on={p.interests.includes(i)} onClick={() => toggleInterest(i)}>{i}</Chip>)}</div>,
    },
    {
      title: "Rate your skills",
      valid: p.skills.length > 0,
      body: (
        <div className="space-y-5">
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); addSkill(skillText); setSkillText(""); }}>
            <Input className="h-12" value={skillText} onChange={(e) => setSkillText(e.target.value)} placeholder="Add a skill and press Enter" />
          </form>
          <div className="flex flex-wrap gap-2">
            {SKILL_SUGGEST.filter((s) => !p.skills.some((k) => k.name === s)).map((s) => (
              <button key={s} type="button" onClick={() => addSkill(s)} className="rounded-full border border-dashed border-border px-3 py-1 text-xs text-muted-foreground hover:border-primary hover:text-foreground">+ {s}</button>
            ))}
          </div>
          <div className="space-y-4">
            {p.skills.map((s, i) => (
              <div key={s.name} className="rounded-xl border border-border bg-card p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{s.name}</span>
                  <span className="flex items-center gap-3 font-mono text-xs text-muted-foreground">
                    {s.level < 34 ? "Beginner" : s.level < 67 ? "Intermediate" : "Advanced"}
                    <button type="button" aria-label={`Remove ${s.name}`} onClick={() => setP({ ...p, skills: p.skills.filter((_, j) => j !== i) })}><X className="size-4" /></button>
                  </span>
                </div>
                <Slider className="mt-3" value={[s.level]} max={100} step={5} onValueChange={(v) => setP({ ...p, skills: p.skills.map((k, j) => (j === i ? { ...k, level: v[0] ?? k.level } : k)) })} />
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      title: "Where are you heading?",
      valid: true,
      body: (
        <div className="space-y-8">
          <div className="flex flex-wrap gap-2">{GOALS.map((g) => <Chip key={g} on={p.goal === g} onClick={() => setP({ ...p, goal: g })}>{g}</Chip>)}</div>
          <div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Learning time per week</span><span className="font-mono">{p.hoursPerWeek} h</span></div>
            <Slider className="mt-3" value={[p.hoursPerWeek]} min={2} max={40} step={1} onValueChange={(v) => setP({ ...p, hoursPerWeek: v[0] ?? 10 })} />
          </div>
          <div>
            <div className="flex justify-between text-sm"><span className="text-muted-foreground">Target timeline</span><span className="font-mono">{p.timelineWeeks} weeks</span></div>
            <Slider className="mt-3" value={[p.timelineWeeks]} min={4} max={52} step={1} onValueChange={(v) => setP({ ...p, timelineWeeks: v[0] ?? 12 })} />
          </div>
        </div>
      ),
    },
  ];
  const cur = steps[step]!;

  const finish = () => {
    const changed = JSON.stringify(app?.profile) !== JSON.stringify(p);
    setState(changed ? { profile: p, careers: null, gap: null, projects: null, interview: null } : { profile: p });
    logActivity(app?.profile ? "Updated profile" : "Created profile");
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="min-h-screen bg-glow">
      <div className="mx-auto max-w-2xl px-6 py-10">
        <div className="flex items-center gap-2 font-bold"><span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground"><Compass className="size-5" /></span>CareerCompass</div>
        <div className="mt-10 flex gap-2">{steps.map((_, i) => <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? "bg-primary" : "bg-secondary"}`} />)}</div>
        <p className="mt-8 font-mono text-xs text-muted-foreground">STEP {step + 1} / {steps.length}</p>
        <h1 className="mt-2 text-4xl font-bold tracking-tight">{cur.title}</h1>
        <div className="mt-8">{cur.body}</div>
        <div className="mt-10 flex justify-between">
          <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)} className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm text-muted-foreground disabled:opacity-0"><ArrowLeft className="size-4" /> Back</button>
          <button type="button" disabled={!cur.valid} onClick={() => (step === steps.length - 1 ? finish() : setStep(step + 1))} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground disabled:opacity-40">
            {step === steps.length - 1 ? "Generate my plan" : "Continue"} <ArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
