import { useState } from 'react';
import { KeyRound, Mail, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { ThemeMode } from './ThemeSquashToggle';

type AuthMode = 'signin' | 'signup' | 'verify-signup' | 'forgot-send' | 'forgot-reset';

interface EmailAuthPanelProps {
  theme: ThemeMode;
}

export function EmailAuthPanel({ theme }: EmailAuthPanelProps) {
  const isDark = theme === 'dark';
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const inputClass = `h-11 w-full rounded-xl border px-3.5 text-base md:text-sm outline-none transition ${
    isDark
      ? 'border-white/10 bg-[#060b19]/85 text-white placeholder-slate-500 focus:border-cyan-400/70'
      : 'border-slate-300 bg-white text-slate-900 placeholder-slate-400 focus:border-cyan-600'
  }`;

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setStatus(null);
    const { error: err } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    });
    if (err) setError(err.message);
    setBusy(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setStatus(null);
    const { error: err } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: window.location.origin }
    });
    if (err) {
      setError(err.message);
    } else {
      setStatus('Verification code sent to your email. Enter it below.');
      setMode('verify-signup');
    }
    setBusy(false);
  };

  const handleVerifySignupOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const { error: err } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: otpCode.trim(),
      type: 'signup'
    });
    if (err) {
      setError(err.message);
    } else {
      setStatus('Email verified. Signing you in...');
    }
    setBusy(false);
  };

  const handleSendResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setStatus(null);
    const { error: err } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin
    });
    if (err) {
      setError(err.message);
    } else {
      setStatus('Reset code sent. Check your inbox and enter the code + new password.');
      setMode('forgot-reset');
    }
    setBusy(false);
  };

  const handleVerifyResetAndUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setStatus(null);

    const { error: verifyErr } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: otpCode.trim(),
      type: 'recovery'
    });
    if (verifyErr) {
      setError(verifyErr.message);
      setBusy(false);
      return;
    }

    const { error: updateErr } = await supabase.auth.updateUser({ password: newPassword });
    if (updateErr) {
      setError(updateErr.message);
    } else {
      setStatus('Password updated in Supabase Auth.');
      setPassword('');
      setOtpCode('');
      setNewPassword('');
      setMode('signin');
    }
    setBusy(false);
  };

  return (
    <div
      className={`rounded-2xl border p-4 backdrop-blur-xl ${
        isDark ? 'border-white/10 bg-slate-900/60' : 'border-slate-900/10 bg-white/80'
      }`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
          <Mail className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Email & Password Auth</span>
        </div>
        <div className="flex gap-1 text-xs">
          <button
            type="button"
            onClick={() => {
              setError(null);
              setStatus(null);
              setMode('signin');
            }}
            className={`rounded-lg px-2.5 py-1 font-semibold ${
              mode === 'signin' ? 'bg-cyan-400/20 text-cyan-300' : 'text-slate-400'
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              setStatus(null);
              setMode('signup');
            }}
            className={`rounded-lg px-2.5 py-1 font-semibold ${
              mode === 'signup' || mode === 'verify-signup'
                ? 'bg-cyan-400/20 text-cyan-300'
                : 'text-slate-400'
            }`}
          >
            Sign up
          </button>
        </div>
      </div>

      {mode === 'signin' && (
        <form onSubmit={handleSignIn} className="space-y-2.5">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@univ.ma"
            className={inputClass}
          />
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className={inputClass}
          />
          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setStatus(null);
                setMode('forgot-send');
              }}
              className="text-xs font-medium text-cyan-400 hover:underline"
            >
              Forgot password?
            </button>
            <button
              type="submit"
              disabled={busy}
              className="min-h-10 rounded-xl bg-cyan-400 px-4 text-xs font-bold text-[#060b19] disabled:opacity-50"
            >
              {busy ? 'Signing in...' : 'Sign in'}
            </button>
          </div>
        </form>
      )}

      {mode === 'signup' && (
        <form onSubmit={handleSignUp} className="space-y-2.5">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="student@univ.ma"
            className={inputClass}
          />
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Create password (min 8 chars)"
            className={inputClass}
          />
          <button
            type="submit"
            disabled={busy}
            className="min-h-10 w-full rounded-xl bg-cyan-400 px-4 text-xs font-bold text-[#060b19] disabled:opacity-50"
          >
            {busy ? 'Sending code...' : 'Send verification code'}
          </button>
        </form>
      )}

      {mode === 'verify-signup' && (
        <form onSubmit={handleVerifySignupOtp} className="space-y-2.5">
          <input
            type="text"
            inputMode="numeric"
            required
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            placeholder="6-digit verification code"
            className={inputClass}
          />
          <button
            type="submit"
            disabled={busy}
            className="min-h-10 w-full rounded-xl bg-emerald-400 px-4 text-xs font-bold text-[#060b19] disabled:opacity-50"
          >
            {busy ? 'Verifying...' : 'Verify & create account'}
          </button>
        </form>
      )}

      {mode === 'forgot-send' && (
        <form onSubmit={handleSendResetCode} className="space-y-2.5">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Account email"
            className={inputClass}
          />
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setMode('signin')}
              className="text-xs text-slate-400 hover:underline"
            >
              Back to sign in
            </button>
            <button
              type="submit"
              disabled={busy}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-xl bg-amber-400 px-4 text-xs font-bold text-[#060b19] disabled:opacity-50"
            >
              <KeyRound className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{busy ? 'Sending...' : 'Send reset code'}</span>
            </button>
          </div>
        </form>
      )}

      {mode === 'forgot-reset' && (
        <form onSubmit={handleVerifyResetAndUpdatePassword} className="space-y-2.5">
          <input
            type="text"
            inputMode="numeric"
            required
            value={otpCode}
            onChange={(e) => setOtpCode(e.target.value)}
            placeholder="Email reset code"
            className={inputClass}
          />
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="New password (min 8 chars)"
            className={inputClass}
          />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-400 px-4 text-xs font-bold text-[#060b19] disabled:opacity-50"
          >
            <ShieldCheck className="h-4 w-4" strokeWidth={1.75} />
            <span>{busy ? 'Updating...' : 'Verify code & save password'}</span>
          </button>
        </form>
      )}

      {status && (
        <p className="mt-2.5 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
          {status}
        </p>
      )}
      {error && (
        <p className="mt-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
          {error}
        </p>
      )}
    </div>
  );
}
