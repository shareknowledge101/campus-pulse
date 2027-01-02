import { useState } from 'react';
import {
  ArrowRight,
  Flame,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { CampusBackdrop } from './CampusBackdrop';
import { FeatureHandoffSkeleton } from './FeatureHandoffSkeleton';
import { SchoolFilterBar, type SchoolFilter } from './SchoolFilterBar';
import { ThemeSquashToggle, type ThemeMode } from './ThemeSquashToggle';
import { EmailAuthPanel } from './EmailAuthPanel';

interface LandingPageProps {
  theme?: ThemeMode;
  onToggleTheme?: () => void;
}

const PREVIEW_ROOMS: Record<
  SchoolFilter,
  {
    room: string;
    author: string;
    message: string;
    noteAuthor: string;
    note: string;
  }
> = {
  ALL: {
    room: '#analyse-s1 · National',
    author: 'Salma · ENSA Tétouan',
    message: 'Taylor-Young TD solutions are pinned—ready for 25m sprint?',
    noteAuthor: 'Youssef · EMI Rabat',
    note: '+120 XP settles in Postgres after RPC verification.'
  },
  ENSA: {
    room: '#ensa-tetouan · Génie Info',
    author: 'Salma · ENSA Tétouan',
    message: 'Graph theory sheet & exam notes synced for S3.',
    noteAuthor: 'Othmane · ENSA Fès',
    note: 'Quiet Pomodoro room starts in 4 minutes.'
  },
  FST: {
    room: '#fst-tanger · MIP',
    author: 'Nadia · FST Tanger',
    message: 'Anyone reviewing linear algebra proofs before lunch?',
    noteAuthor: 'Tariq · FST Settat',
    note: 'Uploaded annotated past paper in pinned note.'
  },
  EMI: {
    room: '#emi-rabat · Systèmes',
    author: 'Youssef · EMI Rabat',
    message: 'Kernel lab walkthrough thread is open.',
    noteAuthor: 'Meryem · EMI Rabat',
    note: 'Server-verified streak active for 12 days.'
  },
  ENCG: {
    room: '#encg-casablanca · Finance',
    author: 'Kenza · ENCG Casablanca',
    message: 'Corporate valuation case deck ready for peer review.',
    noteAuthor: 'Adam · ENCG Agadir',
    note: '2 study sprints completed today.'
  },
  UM6P: {
    room: '#um6p-benguerir · AI Lab',
    author: 'Rayan · UM6P',
    message: 'Transformers study group hopping on live stage.',
    noteAuthor: 'Hiba · UM6P',
    note: 'Realtime reactions enabled.'
  }
};

export function LandingPage({ theme: controlledTheme, onToggleTheme }: LandingPageProps) {
  const [localTheme, setLocalTheme] = useState<ThemeMode>('dark');
  const [schoolFilter, setSchoolFilter] = useState<SchoolFilter>('ALL');
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const theme = controlledTheme ?? localTheme;
  const isDark = theme === 'dark';
  const activePreview = PREVIEW_ROOMS[schoolFilter];

  const handleToggle = () => {
    if (onToggleTheme) {
      onToggleTheme();
    } else {
      setLocalTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setAuthError(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    });
    if (error) {
      setAuthError(error.message);
      setLoading(false);
    }
  };

  return (
    <div
      className={`relative min-h-dvh w-full overflow-x-clip transition-colors duration-300 ${
        isDark
          ? 'text-slate-100 selection:bg-cyan-400/30'
          : 'text-slate-900 selection:bg-amber-300/50'
      }`}
    >
      <CampusBackdrop theme={theme} />

      {/* Header */}
      <header className="safe-top relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-sky-500 to-fuchsia-500 text-sm font-black text-[#060b19] shadow-lg shadow-cyan-500/20">
            CP
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-extrabold tracking-tight">CampusPulse MA</div>
            <div className={`truncate text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Moroccan Student PWA
            </div>
          </div>
        </div>

        <ThemeSquashToggle theme={theme} onToggle={handleToggle} />
      </header>

      {/* Main Hero */}
      <main className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 pt-4 pb-8 sm:px-6 md:grid-cols-12 md:py-12">
        <section className="min-w-0 space-y-6 md:col-span-7">
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              isDark
                ? 'border-cyan-400/30 bg-cyan-400/10 text-cyan-200'
                : 'border-amber-500/35 bg-amber-100 text-amber-900'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.75} />
            ENSA · FST · EMI · ENCG · UM6P
          </div>

          <h1 className="text-4xl font-black leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Study together.{' '}
            <span className="bg-gradient-to-r from-cyan-400 via-sky-400 to-fuchsia-400 bg-clip-text text-transparent">
              Keep every streak real.
            </span>
          </h1>

          <p
            className={`max-w-xl text-base leading-relaxed sm:text-lg ${
              isDark ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            Real-time rooms, Pomodoro focus sprints, and Postgres-enforced XP built for PC and
            phones—with zero{' '}
            <code className="rounded bg-black/15 px-1.5 py-0.5 text-sm">localStorage</code> auth
            persistence.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-sky-500 px-6 py-3 text-sm font-bold text-[#060b19] shadow-lg shadow-cyan-500/25 transition hover:brightness-105 active:scale-[0.98] disabled:opacity-50"
            >
              <span>{loading ? 'Connecting to Google...' : 'Continue with Google'}</span>
              <ArrowRight
                className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                strokeWidth={1.75}
              />
            </button>

            <span
              className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-medium ${
                isDark
                  ? 'border-white/10 bg-slate-900/60 text-slate-300 backdrop-blur-xl'
                  : 'border-slate-900/10 bg-white/75 text-slate-700 backdrop-blur-xl'
              }`}
            >
              <ShieldCheck className="h-4 w-4 text-emerald-400" strokeWidth={1.75} />
              RLS + RPC guarded
            </span>
          </div>

          {authError && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              {authError}
            </div>
          )}

          <div className="mt-4">
            <EmailAuthPanel theme={theme} />
          </div>
        </section>

        {/* Preview Card */}
        <section className="min-w-0 md:col-span-5">
          <div
            className={`rounded-3xl border p-5 transition-colors duration-300 ${
              isDark
                ? 'border-cyan-400/25 bg-slate-900/60 shadow-2xl shadow-cyan-950/50 backdrop-blur-xl'
                : 'border-slate-900/10 bg-white/80 shadow-xl shadow-slate-200/80 backdrop-blur-xl'
            }`}
          >
            <div className="flex items-center justify-between gap-2 border-b border-current/10 pb-3.5">
              <div className="min-w-0">
                <div className="text-xs font-bold uppercase tracking-wider text-cyan-400">
                  Live Study Pulse
                </div>
                <div className="truncate text-sm font-bold">{activePreview.room}</div>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border border-amber-400/40 bg-amber-400/15 px-2.5 py-1 text-xs font-bold text-amber-400">
                <Flame className="h-3.5 w-3.5" strokeWidth={1.75} />
                DB Streak
              </span>
            </div>

            <div className="mt-4 space-y-2.5 text-xs">
              <div
                className={`rounded-2xl border p-3 ${
                  isDark
                    ? 'border-white/10 bg-[#060b19]/80 text-slate-200'
                    : 'border-slate-200 bg-slate-50 text-slate-800'
                }`}
              >
                <div className="font-bold text-cyan-400">{activePreview.author}</div>
                <p className="mt-1">{activePreview.message}</p>
              </div>
              <div
                className={`rounded-2xl border p-3 ${
                  isDark
                    ? 'border-fuchsia-400/25 bg-fuchsia-500/10 text-fuchsia-100'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                <div className="font-bold">{activePreview.noteAuthor}</div>
                <p className="mt-1">{activePreview.note}</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Full-width School Filter & Live Stage Strip */}
      <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-4 sm:px-6">
        <SchoolFilterBar
          theme={theme}
          selected={schoolFilter}
          onSelect={setSchoolFilter}
          mode="study"
          liveMic
        />
      </div>

      {/* Skeleton Handoff Feature Cards */}
      <FeatureHandoffSkeleton theme={theme} loading={loading} />
    </div>
  );
}
