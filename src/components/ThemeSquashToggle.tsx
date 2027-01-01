import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';

export type ThemeMode = 'dark' | 'light';

interface ThemeSquashToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
}

export function ThemeSquashToggle({ theme, onToggle }: ThemeSquashToggleProps) {
  const [squashing, setSquashing] = useState(false);
  const isDark = theme === 'dark';

  const handleClick = () => {
    setSquashing(true);
    onToggle();
    window.setTimeout(() => setSquashing(false), 240);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={!isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={handleClick}
      className={`group relative flex h-11 w-20 shrink-0 cursor-pointer items-center rounded-full border p-1 transition-all duration-300 active:scale-95 ${
        squashing ? 'scale-x-110 scale-y-90' : 'scale-100'
      } ${
        isDark
          ? 'border-cyan-400/35 bg-[#0b152e] shadow-[0_0_24px_rgba(34,211,238,0.16)]'
          : 'border-amber-400/60 bg-amber-100/90 shadow-[0_0_24px_rgba(251,191,36,0.28)]'
      }`}
    >
      <span
        className={`flex h-8 w-8 items-center justify-center rounded-full transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] ${
          isDark
            ? 'translate-x-0 bg-gradient-to-br from-cyan-300 to-indigo-500 text-[#060b19] shadow-md'
            : 'translate-x-9 bg-gradient-to-br from-amber-300 to-orange-500 text-white shadow-md'
        } ${squashing ? 'scale-x-125 scale-y-75' : 'scale-100'}`}
      >
        {isDark ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      </span>
    </button>
  );
}
