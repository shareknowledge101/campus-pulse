import type { ComponentType } from 'react';
import { Hash, MessageSquare, ShieldCheck, Timer } from 'lucide-react';
import type { ThemeMode } from './ThemeSquashToggle';

export interface FeatureHandoffItem {
  id: string;
  icon: ComponentType<{ className?: string }>;
  title: string;
  desc: string;
  layerTag: string;
}

export const DEFAULT_FEATURE_HANDOFF: FeatureHandoffItem[] = [
  {
    id: 'rooms',
    icon: Hash,
    title: 'Campus Study Rooms',
    desc: 'Jump into #analyse-s1, #algo-python, or #lounge-darija with pinned exam packs.',
    layerTag: 'Postgres · rooms'
  },
  {
    id: 'pomodoro',
    icon: Timer,
    title: 'Server-Verified Pomodoro',
    desc: 'Focus cycles settle through Postgres RPC so XP and daily streaks stay tamper-resistant.',
    layerTag: 'RPC · complete_focus_cycle'
  },
  {
    id: 'realtime',
    icon: MessageSquare,
    title: 'Realtime & Presence',
    desc: 'Live messages, emoji reactions, and room headcounts synced across desktop and mobile.',
    layerTag: 'Realtime · channels'
  },
  {
    id: 'auth',
    icon: ShieldCheck,
    title: 'Memory-Only Session',
    desc: 'Zero localStorage auth tokens—paired with RLS policies and column-restricted updates.',
    layerTag: 'Auth · memoryStorage'
  }
];

interface FeatureHandoffSkeletonProps {
  theme: ThemeMode;
  items?: FeatureHandoffItem[];
  /** Shows pure skeleton placeholders while live metadata/RPC status is still handshaking */
  loading?: boolean;
}

export function FeatureHandoffSkeleton({
  theme,
  items = DEFAULT_FEATURE_HANDOFF,
  loading = false
}: FeatureHandoffSkeletonProps) {
  const isDark = theme === 'dark';

  return (
    <section
      aria-label="Platform capabilities handoff"
      className="safe-bottom relative z-10 mx-auto w-full max-w-6xl px-4 pb-12 sm:px-6"
    >
      {/* Subtle handoff relay track connecting the 4 cards on desktop */}
      <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-1/2 right-6 left-6 hidden h-px -translate-y-1/2 lg:block ${
            isDark
              ? 'bg-gradient-to-r from-cyan-400/0 via-cyan-400/30 to-fuchsia-400/0'
              : 'bg-gradient-to-r from-amber-400/0 via-amber-500/40 to-sky-400/0'
          }`}
        />

        {items.map((item, idx) => {
          const Icon = item.icon;

          if (loading) {
            return (
              <div
                key={item.id}
                style={{ animationDelay: `${idx * 120}ms` }}
                className={`relative overflow-hidden rounded-2xl border p-5 ${
                  isDark
                    ? 'border-white/10 bg-[#0b1328]/85'
                    : 'border-slate-200 bg-white/90'
                }`}
              >
                {/* Handoff shimmer sweep */}
                <div
                  aria-hidden="true"
                  className={`handoff-sweep pointer-events-none absolute inset-0 -translate-x-full ${
                    isDark
                      ? 'bg-gradient-to-r from-transparent via-cyan-400/12 to-transparent'
                      : 'bg-gradient-to-r from-transparent via-amber-300/30 to-transparent'
                  }`}
                />
                <div className="flex items-center justify-between">
                  <div
                    className={`h-5 w-5 animate-pulse rounded-md ${
                      isDark ? 'bg-cyan-400/20' : 'bg-amber-400/25'
                    }`}
                  />
                  <div
                    className={`h-4 w-20 animate-pulse rounded-full ${
                      isDark ? 'bg-white/10' : 'bg-slate-200'
                    }`}
                  />
                </div>
                <div
                  className={`mt-4 h-4 w-3/4 animate-pulse rounded ${
                    isDark ? 'bg-white/15' : 'bg-slate-200'
                  }`}
                />
                <div className="mt-2.5 space-y-1.5">
                  <div
                    className={`h-3 w-full animate-pulse rounded ${
                      isDark ? 'bg-white/10' : 'bg-slate-100'
                    }`}
                  />
                  <div
                    className={`h-3 w-5/6 animate-pulse rounded ${
                      isDark ? 'bg-white/10' : 'bg-slate-100'
                    }`}
                  />
                </div>
              </div>
            );
          }

          return (
            <div
              key={item.id}
              className={`group relative overflow-hidden rounded-2xl border p-5 transition-all duration-300 ${
                isDark
                  ? 'border-white/10 bg-[#0b1328]/90 hover:border-cyan-400/45 hover:shadow-[0_0_28px_rgba(34,211,238,0.12)]'
                  : 'border-slate-200 bg-white/95 hover:border-amber-400/70 hover:shadow-lg hover:shadow-amber-500/10'
              }`}
            >
              {/* Staggered handoff pulse bar along the top edge */}
              <div
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-[2px] opacity-70 transition-opacity group-hover:opacity-100 ${
                  isDark
                    ? 'bg-gradient-to-r from-cyan-400/0 via-cyan-400/70 to-fuchsia-400/0'
                    : 'bg-gradient-to-r from-amber-400/0 via-amber-500/80 to-sky-400/0'
                }`}
              />

              <div className="flex items-center justify-between gap-2">
                <Icon
                  className={`h-5 w-5 transition-transform duration-300 group-hover:scale-110 ${
                    isDark ? 'text-cyan-400' : 'text-amber-600'
                  }`}
                />
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                    isDark
                      ? 'border-cyan-400/20 bg-cyan-400/5 text-cyan-300/80'
                      : 'border-slate-200 bg-slate-50 text-slate-600'
                  }`}
                >
                  0{idx + 1} · {item.layerTag}
                </span>
              </div>

              <h2 className="mt-3.5 text-sm font-bold tracking-tight">{item.title}</h2>
              <p
                className={`mt-1.5 text-xs leading-relaxed ${
                  isDark ? 'text-slate-400' : 'text-slate-600'
                }`}
              >
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
