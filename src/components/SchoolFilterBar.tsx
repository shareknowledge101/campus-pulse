import { Radio } from 'lucide-react';
import type { ThemeMode } from './ThemeSquashToggle';

export const MOROCCAN_SCHOOLS = ['ALL', 'ENSA', 'FST', 'EMI', 'ENCG', 'UM6P'] as const;
export type SchoolFilter = (typeof MOROCCAN_SCHOOLS)[number];

interface SchoolFilterBarProps {
  theme: ThemeMode;
  selected: SchoolFilter;
  onSelect: (school: SchoolFilter) => void;
  mode?: 'study' | 'break';
  liveMic?: boolean;
}

export function SchoolFilterBar({
  theme,
  selected,
  onSelect,
  mode = 'study',
  liveMic = true
}: SchoolFilterBarProps) {
  const isDark = theme === 'dark';

  const activeAccent =
    mode === 'study'
      ? isDark
        ? 'border-[#22D3EE]/60 bg-[#22D3EE]/15 text-[#22D3EE] shadow-[0_0_18px_rgba(34,211,238,0.18)]'
        : 'border-cyan-600/40 bg-cyan-500/15 text-cyan-900'
      : isDark
        ? 'border-[#FBBF24]/60 bg-[#FBBF24]/15 text-[#FBBF24] shadow-[0_0_18px_rgba(251,191,36,0.18)]'
        : 'border-amber-600/40 bg-amber-500/15 text-amber-950';

    return (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-2">
            <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1.5 overflow-x-auto py-1">
            {MOROCCAN_SCHOOLS.map((school) => {
                const active = selected === school;
                return (
                <button
                    key={school}
                    type="button"
                    onClick={() => onSelect(school)}
                    className={`min-h-9 shrink-0 whitespace-nowrap rounded-full border px-3 text-xs font-semibold tracking-wide transition-all duration-200 hover:scale-[1.03] active:scale-95 ${
                    active
                        ? activeAccent
                        : isDark
                        ? 'border-white/10 bg-slate-900/60 text-slate-300 backdrop-blur-xl hover:border-white/25 hover:text-white'
                        : 'border-slate-900/10 bg-white/75 text-slate-700 backdrop-blur-xl hover:border-slate-900/25 hover:text-slate-950'
                    }`}
                >
                    {school === 'ALL' ? 'All Campuses' : school}
                </button>
                );
            })}
            </div>

            {liveMic && (
            <div
                className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1.5 text-[11px] font-semibold backdrop-blur-xl ${
                isDark
                    ? 'border-white/10 bg-slate-900/60 text-emerald-300'
                    : 'border-slate-900/10 bg-white/80 text-emerald-700'
                }`}
            >
                <Radio className="h-3.5 w-3.5 shrink-0 text-[#34D399]" strokeWidth={1.75} />
                <span>Live Stage</span>
                <span className="flex h-3.5 shrink-0 items-end gap-[2px]" aria-hidden="true">
                {[0, 180, 360, 120].map((delay, i) => (
                    <span
                    key={i}
                    style={{
                        animation: `micBarPulse 1.05s ease-in-out ${delay}ms infinite`,
                        transformOrigin: 'bottom'
                    }}
                    className="h-full w-[2.5px] rounded-full bg-[#34D399]"
                    />
                ))}
                </span>
            </div>
            )}
        </div>
        );


}
