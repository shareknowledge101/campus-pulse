import { useEffect, useState } from 'react';
import { Flame, Pause, Play, RotateCcw, Timer } from 'lucide-react';

interface PomodoroBarProps {
  onCycleComplete: () => void;
}

const WORK_SECONDS = 25 * 60;
const BREAK_SECONDS = 5 * 60;

export function PomodoroBar({ onCycleComplete }: PomodoroBarProps) {
  const [mode, setMode] = useState<'focus' | 'break'>('focus');
  const [secondsLeft, setSecondsLeft] = useState(WORK_SECONDS);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setRunning(false);
        if (mode === 'focus') {
          onCycleComplete();
          setMode('break');
          return BREAK_SECONDS;
        }
        setMode('focus');
        return WORK_SECONDS;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, mode, onCycleComplete]);

  const total = mode === 'focus' ? WORK_SECONDS : BREAK_SECONDS;
  const pct = Math.round(((total - secondsLeft) / total) * 100);
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const toggleMode = (next: 'focus' | 'break') => {
    setRunning(false);
    setMode(next);
    setSecondsLeft(next === 'focus' ? WORK_SECONDS : BREAK_SECONDS);
  };

  return (
    <div className="mx-3 mt-2 rounded-2xl border border-cyan-400/25 bg-[#0d1730]/90 p-3 backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-400/15 text-cyan-300">
            {mode === 'focus' ? <Timer className="h-4 w-4" /> : <Flame className="h-4 w-4 text-amber-300" />}
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-lg font-bold tracking-wider text-white">
                {mm}:{ss}
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
                  mode === 'focus'
                    ? 'bg-emerald-400/15 text-emerald-300'
                    : 'bg-amber-400/15 text-amber-300'
                }`}
              >
                {mode === 'focus' ? 'Focus' : 'Break'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Silent Pomodoro · Auto-syncs streak</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => toggleMode(mode === 'focus' ? 'break' : 'focus')}
            className="rounded-lg border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-300 transition hover:border-cyan-400/40"
          >
            {mode === 'focus' ? '5m' : '25m'}
          </button>
          <button
            type="button"
            onClick={() => setRunning((r) => !r)}
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-cyan-400 text-[#060b19] transition hover:bg-cyan-300"
            aria-label={running ? 'Pause timer' : 'Start timer'}
          >
            {running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4 ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setRunning(false);
              setSecondsLeft(total);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:text-white"
            aria-label="Reset timer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-fuchsia-400 transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
