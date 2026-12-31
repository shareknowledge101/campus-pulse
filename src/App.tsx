import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from './lib/supabase';
import { LandingPage } from './components/LandingPage';

export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setReady(true);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#060b19] text-sm text-cyan-300">
        Checking session...
      </div>
    );
  }

  if (!session) {
    return <LandingPage />;
  }

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-[#060b19] p-6 text-center text-slate-100">
      <div className="text-lg font-bold text-white">Signed in as {session.user.email}</div>
      <button
        type="button"
        onClick={() => supabase.auth.signOut()}
        className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-xs font-bold text-rose-200"
      >
        Sign out
      </button>
    </div>
  );
}

export default App;