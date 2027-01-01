import { Send } from 'lucide-react';

interface ChatComposerProps {
  value: string;
  placeholder: string;
  disabled?: boolean;
  onChange: (next: string) => void;
  onSubmit: () => void;
}

export function ChatComposer({
  value,
  placeholder,
  disabled,
  onChange,
  onSubmit
}: ChatComposerProps) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="glass-panel safe-bottom flex items-center gap-2 border-t border-white/10 px-3 sm:px-4"
    >
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        maxLength={1000}
        enterKeyHint="send"
        autoComplete="off"
        placeholder={placeholder}
        className="h-11 flex-1 rounded-2xl border border-white/10 bg-[#060b19]/90 px-4 text-base text-white placeholder-slate-500 outline-none transition focus:border-cyan-400/70 focus:ring-2 focus:ring-cyan-400/20 md:text-sm"
      />
      <button
        type="submit"
        disabled={disabled || !value.trim()}
        aria-label="Send message"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-300 to-cyan-500 text-[#060b19] shadow-lg shadow-cyan-500/20 transition active:scale-95 disabled:opacity-40"
      >
        <Send className="h-4 w-4" />
      </button>
    </form>
  );
}
