import { useState } from 'react';
import { GraduationCap, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';

export function LandingPage() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const signInWithGoogle = async () => {
    setError(null);
    setLoading(true);
    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin
      }
    });
    if (authError) {
      setError(authError.message);
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col justify-between bg-[#060b19] px-4 py-8 text-slate-100 sm:px-8">
      <header className="mx-auto flex w-full max-w-4xl items-center justify-between border-b border-white/10 pb-4">
        <span className="text-base font-bold text-white">CampusPulse MA</span>
        <button
          type="button"
          onClick={signInWithGoogle}
          disabled={loading}
          className="rounded-xl border border-cyan-400/40 bg-cyan-400/10 px-4 py-2 text-xs font-bold text-cyan-300 disabled:opacity-50"
        >
          {loading ? 'Redirecting...' : 'Sign in with Google'}
        </button>
      </header>

      <main className="mx-auto my-auto w-full max-w-4xl space-y-5 py-12">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          <GraduationCap className="h-3.5 w-3.5" />
          Moroccan Student Chat PWA
        </div>
        <h1 className="text-3xl font-extrabold text-white sm:text-5xl">
          Sign in with Google to enter campus rooms.
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={signInWithGoogle}
            disabled={loading}
            className="rounded-2xl bg-cyan-400 px-6 py-3.5 text-sm font-extrabold text-[#060b19] disabled:opacity-50"
          >
            {loading ? 'Opening Google...' : 'Continue with Google'}
          </button>
          <span className="flex items-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            OAuth handled by Supabase Auth
          </span>
        </div>
        {error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-200">
            {error}
          </div>
        )}
      </main>
    </div>
  );
}
