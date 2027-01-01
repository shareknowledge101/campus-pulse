import { useState } from 'react';
import {
  ArrowRight,
  Flame,
  Hash,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Timer
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ThemeSquashToggle, type ThemeMode } from './ThemeSquashToggle';

interface LandingPageProps {
  theme?: ThemeMode;
  onToggleTheme?: () => void;
}

const FEATURE_CARDS = [
  {
    icon: Hash,
    title: 'Campus Study Rooms',
    desc: 'Jump into #analyse-s1, #algo-python, or #lounge-darija with pinned exam packs.'
  },
  {
    icon: Timer,
    title: 'Server-Verified Pomodoro',
    desc: 'Focus cycles settle through Postgres RPC so XP and daily streaks stay tamper-resistant.'
  },
  {
    icon: MessageSquare,
    title: 'Realtime & Presence',
    desc: 'Live messages, emoji reactions, and room headcounts synced across desktop and mobile.'
  },
  {
    icon: ShieldCheck,
    title: 'Memory-Only Session',
    desc: 'Zero localStorage auth tokens—paired with RLS policies and column-restricted updates.'
  }
];

export function LandingPage({ theme: controlledTheme, onToggleTheme }: LandingPageProps) {
  const [localTheme, setLocalTheme] = useState<ThemeMode>('dark');
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const theme = controlledTheme ?? localTheme;
  const isDark = theme === 'dark';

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
      className={`relative min-h-dvh overflow-x-hidden transition-colors duration-300 ${
        isDark
          ? 'bg-[#060b19] text-slate-100 selection:bg-cyan-400/30'
          : 'bg-slate-50 text-slate-900 selection:bg-amber-300/50'
      }`}
    >
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-x-0 -top-40 h-96 blur-3xl transition-opacity duration-500 ${
          isDark
            ? 'bg-[radial-gradient(circle_at_top,rgba(34,211,238,0.22),rgba(217,70,239,0.12)_45%,transparent_75%)]'
            : 'bg-[radial-gradient(circle_at_top,rgba(251,191,36,0.35),rgba(14,165,233,0.16)_45%,transparent_75%)]'
        }`}
      />

      {/* Header */}
      <header className="safe-top relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-sky-500 to-fuchsia-500 text-sm font-black text-[#060b19] shadow-lg shadow-cyan-500/20">
            CP
          </div>
          <div>
            <div className="text-sm font-extrabold tracking-tight">CampusPulse MA</div>
            <div className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
              Moroccan Student PWA
            </div>
          </div>
        </div>

        <ThemeSquashToggle theme={theme} onToggle={handleToggle} />
      </header>

      {/* Main Hero */}
      <main className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 pt-4 pb-12 sm:px-6 md:grid-cols-12 md:py-14">
        <section className="space-y-6 md:col-span-7">
          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
              isDark
                ? 'border-cyan-400/30 bg-cyan-400/10 text-cyan-200'
                : 'border-amber-500/35 bg-amber-100 text-amber-900'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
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
            phones—with zero <code className="rounded bg-black/15 px-1.5 py-0.5 text-sm">localStorage</code>{' '}
            auth persistence.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="group inline-flex min-h-12 items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-sky-500 px-6 py-3 text-sm font-bold text-[#060b19] shadow-lg shadow-cyan-500/25 transition hover:brightness-105 active:scale-[0.98] disabled:opacity-50"
            >
              <span>{loading ? 'Connecting to Google...' : 'Continue with Google'}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>

            <span
              className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-4 py-3 text-xs font-medium ${
                isDark
                  ? 'border-white/10 bg-white/[0.03] text-slate-300'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              RLS + RPC guarded
            </span>
          </div>

          {authError && (
            <div className="rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
              {authError}
            </div>
          )}
        </section>

        {/* Preview Card */}
        <section className="md:col-span-5">
          <div
            className={`rounded-3xl border p-5 transition-colors duration-300 ${
              isDark
                ? 'glass-panel border-cyan-400/25 shadow-2xl shadow-cyan-950/50'
                : 'border-slate-200/90 bg-white/90 shadow-xl shadow-slate-200/80 backdrop-blur-md'
            }`}
          >
            <div className="flex items-center justify-between border-b border-current/10 pb-3.5">
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-cyan-500">
                  Live Study Pulse
                </div>
                <div className="text-sm font-bold">#analyse-s1 · National</div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/40 bg-amber-400/15 px-2.5 py-1 text-xs font-bold text-amber-400">
                <Flame className="h-3.5 w-3.5" />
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
                <div className="font-bold text-cyan-400">Salma · ENSA Tétouan</div>
                <p className="mt-1">Taylor-Young TD solutions are pinned—ready for 25m sprint?</p>
              </div>
              <div
                className={`rounded-2xl border p-3 ${
                  isDark
                    ? 'border-fuchsia-400/25 bg-fuchsia-500/10 text-fuchsia-100'
                    : 'border-amber-200 bg-amber-50 text-amber-900'
                }`}
              >
                <div className="font-bold">Youssef · EMI Rabat</div>
                <p className="mt-1">+120 XP settles in Postgres after RPC verification.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Feature Grid */}
      <section className="safe-bottom relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 gap-4 px-4 pb-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {FEATURE_CARDS.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className={`rounded-2xl border p-4 transition-colors duration-300 ${
              isDark
                ? 'border-white/10 bg-[#0b1328]/80 hover:border-cyan-400/40'
                : 'border-slate-200 bg-white hover:border-amber-400/60'
            }`}
          >
            <Icon className="h-5 w-5 text-cyan-400" />
            <h2 className="mt-3 text-sm font-bold">{title}</h2>
            <p className={`mt-1.5 text-xs leading-relaxed ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              {desc}
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
