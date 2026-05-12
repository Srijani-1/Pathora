import { useState, useEffect, useRef } from "react";

// ── Types ──────────────────────────────────────────────────────────────────────
interface Suggestion {
  id: string;
  type: "critical" | "warning" | "info";
  category: string;
  title: string;
  description: string;
}

interface CategoryScore {
  label: string;
  value: number;
}

interface ResumeAnalysisData {
  score: number;
  grade: "Excellent" | "Good" | "Fair" | "Poor";
  summary: string;
  categories: CategoryScore[];
  suggestions: Suggestion[];
  missingKeywords: string[];
}

// ── Mock Data ──────────────────────────────────────────────────────────────────
const mockData: ResumeAnalysisData = {
  score: 73,
  grade: "Good",
  summary:
    "Your resume is well-structured but lacks quantified achievements and key ATS keywords. Targeted improvements can push you into the top 10% of applicants.",
  categories: [
    { label: "Formatting", value: 90 },
    { label: "Experience", value: 78 },
    { label: "Skills", value: 60 },
    { label: "Keywords", value: 52 },
    { label: "Impact", value: 40 },
  ],
  suggestions: [
    {
      id: "s1",
      type: "critical",
      category: "Quantified Impact",
      title: "Add measurable achievements",
      description:
        "Replace vague statements like 'improved performance' with specific numbers. E.g. 'Reduced API latency by 42%, serving 2M+ daily requests.'",
    },
    {
      id: "s2",
      type: "critical",
      category: "Skills Section",
      title: "Skills section is too sparse",
      description:
        "You list only 5 technologies. Recruiters and ATS systems expect 10–15 relevant skills. Add frameworks, tools, and methodologies you've used.",
    },
    {
      id: "s3",
      type: "warning",
      category: "Professional Summary",
      title: "Missing professional summary",
      description:
        "A 2–3 sentence summary at the top dramatically increases recruiter engagement. It's your 10-second pitch — don't skip it.",
    },
    {
      id: "s4",
      type: "warning",
      category: "Action Verbs",
      title: "Weak opening verbs detected",
      description:
        "Phrases like 'responsible for' and 'helped with' dilute impact. Lead with strong verbs: Architected, Spearheaded, Delivered, Scaled, Mentored.",
    },
    {
      id: "s5",
      type: "info",
      category: "Structure",
      title: "Reorder education section",
      description:
        "With 3+ years of experience, move Education below Work Experience. Recruiters prioritize your career track over your degree.",
    },
  ],
  missingKeywords: [
    "Docker",
    "Kubernetes",
    "CI/CD",
    "Agile",
    "REST API",
    "System Design",
    "AWS",
    "TypeScript",
    "Unit Testing",
    "Code Review",
    "Scalability",
    "Leadership",
  ],
};

// ── Animated Counter ───────────────────────────────────────────────────────────
function useCountUp(target: number, duration = 1400, delay = 300) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    const timeout = setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const ease = 1 - Math.pow(1 - progress, 3);
        setValue(Math.round(ease * target));
        if (progress < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, delay);
    return () => clearTimeout(timeout);
  }, [target, duration, delay]);
  return value;
}

// ── Score Circle ───────────────────────────────────────────────────────────────
function ScoreCircle({ score, grade }: { score: number; grade: string }) {
  const animated = useCountUp(score);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const [offset, setOffset] = useState(circumference);

  useEffect(() => {
    const t = setTimeout(() => {
      setOffset(circumference - (circumference * score) / 100);
    }, 350);
    return () => clearTimeout(t);
  }, [score, circumference]);

  const color =
    score >= 80
      ? "#22c55e"
      : score >= 60
      ? "#f59e0b"
      : "#ef4444";

  const gradientId = "scoreGrad";

  return (
    <div className="relative flex items-center justify-center w-36 h-36 flex-shrink-0">
      <svg
        width="144"
        height="144"
        viewBox="0 0 144 144"
        className="-rotate-90"
        style={{ position: "absolute" }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity="0.25" />
            <stop offset="100%" stopColor={color} stopOpacity="0.05" />
          </linearGradient>
        </defs>
        {/* Background track */}
        <circle
          cx="72"
          cy="72"
          r={radius}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="10"
          className="dark:stroke-zinc-700"
        />
        {/* Progress arc */}
        <circle
          cx="72"
          cy="72"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: "stroke-dashoffset 1.4s cubic-bezier(0.34,1.56,0.64,1)" }}
        />
      </svg>
      <div className="flex flex-col items-center z-10">
        <span
          className="text-4xl font-bold tabular-nums tracking-tight"
          style={{ color, fontFamily: "'DM Mono', monospace" }}
        >
          {animated}
        </span>
        <span className="text-xs font-semibold uppercase tracking-widest text-zinc-400 mt-0.5">
          {grade}
        </span>
      </div>
    </div>
  );
}

// ── Category Bar ───────────────────────────────────────────────────────────────
function CategoryBar({ label, value, delay }: CategoryScore & { delay: number }) {
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setWidth(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);

  const color =
    value >= 70
      ? "bg-emerald-400"
      : value >= 50
      ? "bg-amber-400"
      : "bg-red-400";

  return (
    <div className="flex items-center gap-3">
      <span className="w-24 text-xs text-zinc-500 font-medium shrink-0">{label}</span>
      <div className="flex-1 h-1.5 bg-zinc-100 rounded-full overflow-hidden dark:bg-zinc-800">
        <div
          className={`h-full rounded-full ${color}`}
          style={{
            width: `${width}%`,
            transition: `width 0.9s cubic-bezier(0.4, 0, 0.2, 1) ${delay}ms`,
          }}
        />
      </div>
      <span className="w-8 text-xs text-zinc-400 text-right tabular-nums">{value}</span>
    </div>
  );
}

// ── Suggestion Card ────────────────────────────────────────────────────────────
const typeConfig = {
  critical: {
    bg: "bg-red-50 dark:bg-red-950/30",
    border: "border-red-200 dark:border-red-800/50",
    badge: "bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300",
    dot: "bg-red-500",
    label: "Critical",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 1a7 7 0 110 14A7 7 0 018 1zm0 4a.75.75 0 01.75.75v2.5a.75.75 0 01-1.5 0v-2.5A.75.75 0 018 5zm0 6a1 1 0 110-2 1 1 0 010 2z"/>
      </svg>
    ),
  },
  warning: {
    bg: "bg-amber-50 dark:bg-amber-950/30",
    border: "border-amber-200 dark:border-amber-800/50",
    badge: "bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300",
    dot: "bg-amber-400",
    label: "Warning",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
        <path d="M6.457 1.047c.659-1.234 2.427-1.234 3.086 0l6.082 11.378A1.75 1.75 0 0114.082 15H1.918a1.75 1.75 0 01-1.543-2.575zM8 5a.75.75 0 01.75.75v2.5a.75.75 0 01-1.5 0v-2.5A.75.75 0 018 5zm0 6a1 1 0 110-2 1 1 0 010 2z"/>
      </svg>
    ),
  },
  info: {
    bg: "bg-sky-50 dark:bg-sky-950/30",
    border: "border-sky-200 dark:border-sky-800/50",
    badge: "bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300",
    dot: "bg-sky-400",
    label: "Tip",
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 1a7 7 0 110 14A7 7 0 018 1zm0 4a1 1 0 110 2 1 1 0 010-2zm0 3.25a.75.75 0 01.75.75v2.5a.75.75 0 01-1.5 0V9a.75.75 0 01.75-.75z"/>
      </svg>
    ),
  },
};

function SuggestionCard({ suggestion, index }: { suggestion: Suggestion; index: number }) {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const cfg = typeConfig[suggestion.type];

  useEffect(() => {
    const t = setTimeout(() => setVisible(true), 150 + index * 80);
    return () => clearTimeout(t);
  }, [index]);

  return (
    <div
      ref={ref}
      className={`
        border rounded-xl p-4 transition-all duration-500
        ${cfg.bg} ${cfg.border}
        ${visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"}
      `}
      style={{ transitionDelay: `${index * 60}ms` }}
    >
      <div className="flex items-start gap-3">
        <div className={`mt-0.5 shrink-0 ${cfg.badge.split(" ").slice(0, 2).join(" ")} p-1.5 rounded-lg`}
          style={{ color: "inherit" }}>
          <span className={cfg.badge.split(" ").slice(2).join(" ")}>{cfg.icon}</span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${cfg.badge}`}>
              {cfg.label}
            </span>
            <span className="text-xs text-zinc-400 font-medium">{suggestion.category}</span>
          </div>
          <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-100 mb-1">
            {suggestion.title}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {suggestion.description}
          </p>
        </div>
      </div>
    </div>
  );
}

// ── Main Component ─────────────────────────────────────────────────────────────
export default function ResumeAnalysisResults({
  data = mockData,
}: {
  data?: ResumeAnalysisData;
}) {
  const criticalCount = data.suggestions.filter((s) => s.type === "critical").length;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 p-4 sm:p-8 font-sans">
      {/* Google Fonts */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=DM+Sans:wght@400;500;600;700&display=swap'); * { font-family: 'DM Sans', sans-serif; }`}</style>

      <div className="max-w-2xl mx-auto space-y-4">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 tracking-tight">
            Resume Analysis
          </h1>
          <p className="text-sm text-zinc-500 mt-1">
            {criticalCount > 0
              ? `${criticalCount} critical issue${criticalCount > 1 ? "s" : ""} need your attention`
              : "Looking good — a few improvements will help you stand out"}
          </p>
        </div>

        {/* Score + Summary */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center gap-6">
            <ScoreCircle score={data.score} grade={data.grade} />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {data.summary}
              </p>
              <div className="mt-4 space-y-2.5">
                {data.categories.map((cat, i) => (
                  <CategoryBar key={cat.label} {...cat} delay={400 + i * 100} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Suggestions */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
              Suggestions
            </h2>
            <span className="text-xs text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2.5 py-1 rounded-full font-medium">
              {data.suggestions.length} items
            </span>
          </div>
          <div className="space-y-3">
            {data.suggestions.map((s, i) => (
              <SuggestionCard key={s.id} suggestion={s} index={i} />
            ))}
          </div>
        </div>

        {/* Missing Keywords */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 uppercase tracking-wider">
              Missing keywords
            </h2>
            <span className="text-xs text-red-500 bg-red-50 dark:bg-red-950/40 px-2.5 py-1 rounded-full font-medium border border-red-100 dark:border-red-900/50">
              {data.missingKeywords.length} not found
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.missingKeywords.map((kw, i) => (
              <span
                key={kw}
                className="text-xs font-medium px-3 py-1.5 rounded-full border border-red-200 dark:border-red-800/60 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30"
                style={{
                  opacity: 0,
                  animation: `fadeIn 0.3s ease forwards ${300 + i * 40}ms`,
                }}
              >
                {kw}
              </span>
            ))}
          </div>
        </div>

        {/* CTA */}
        <button className="w-full py-3 text-sm font-semibold text-white bg-zinc-901 dark:bg-zinc-100 dark:text-zinc-900 rounded-xl hover:opacity-90 active:scale-[0.99] transition-all duration-150 tracking-wide">
          Download Full Report
        </button>
      </div>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
      `}</style>
    </div>
  );
}
