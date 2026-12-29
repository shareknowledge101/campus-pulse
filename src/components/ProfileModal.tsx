import { Award, ShieldCheck, Sparkles, X } from 'lucide-react';
import { STUDENT_PROFILE } from '../data/rooms';

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  streak: number;
  xp: number;
  tier: 'Freemium' | 'Campus+ (15 MAD/mo)';
  onToggleTier: () => void;
}

export function ProfileModal({
  open,
  onClose,
  streak,
  xp,
  tier,
  onToggleTier
}: ProfileModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center">
      <div className="msg-pop w-full max-w-md rounded-t-3xl border border-cyan-400/30 bg-[#0b1328] p-5 sm:rounded-3xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="glow-pulse flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-fuchsia-500 font-bold text-[#060b19]">
              YB
            </div>
            <div>
              <h2 className="text-base font-bold text-white">{STUDENT_PROFILE.name}</h2>
              <p className="text-xs text-cyan-300">
                {STUDENT_PROFILE.school} · {STUDENT_PROFILE.major}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/10 p-1.5 text-slate-400 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl border border-white/10 bg-[#060b19]/80 p-3">
            <div className="text-lg font-extrabold text-amber-300">{streak}d</div>
            <div className="text-[11px] text-slate-400">Streak</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#060b19]/80 p-3">
            <div className="text-lg font-extrabold text-cyan-300">{xp}</div>
            <div className="text-[11px] text-slate-400">XP</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#060b19]/80 p-3">
            <div className="text-xs font-bold text-emerald-300">{tier.split(' ')[0]}</div>
            <div className="text-[11px] text-slate-400">Plan</div>
          </div>
        </div>

        <div className="mt-4 space-y-2 rounded-2xl border border-white/10 bg-[#060b19]/70 p-3.5 text-xs">
          <div className="flex items-center gap-2 text-emerald-300">
            <ShieldCheck className="h-4 w-4" />
            <span>Exam Shield Active (protects streak on exam/rest days)</span>
          </div>
          <div className="flex items-center gap-2 text-fuchsia-300">
            <Award className="h-4 w-4" />
            <span>Unlocked: Rattrapage Survivor Badge</span>
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleTier}
          className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-cyan-400 via-emerald-300 to-fuchsia-400 py-3 text-sm font-bold text-[#060b19] transition hover:opacity-95"
        >
          <Sparkles className="h-4 w-4" />
          {tier === 'Freemium'
            ? 'Preview Campus+ (15 MAD/mo)'
            : 'Switch Back to Freemium'}
        </button>
      </div>
    </div>
  );
}
