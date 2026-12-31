import { useEffect, useState } from 'react';
import { LogOut, ShieldCheck, X } from 'lucide-react';
import { supabase } from '../lib/supabase';

export interface UserProfile {
  id: string;
  email: string | null;
  full_name: string | null;
  avatar_url: string | null;
  school: string;
  major: string;
  streak_days: number;
  xp: number;
}

interface ProfileModalProps {
  open: boolean;
  onClose: () => void;
  profile: UserProfile;
  onSaveProfile: (school: string, major: string) => Promise<void>;
}

const SCHOOLS = [
  'ENSA Tétouan',
  'FST Tanger',
  'FSJES Rabat',
  'ENCG Casablanca',
  'EMI Rabat',
  'UM6P'
];

export function ProfileModal({ open, onClose, profile, onSaveProfile }: ProfileModalProps) {
  const [school, setSchool] = useState(profile.school);
  const [major, setMajor] = useState(profile.major);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setSchool(profile.school);
    setMajor(profile.major);
  }, [profile.school, profile.major, open]);

  if (!open) return null;

  const initials = (profile.full_name || profile.email || 'CP')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSave = async () => {
    setSaving(true);
    await onSaveProfile(school.trim() || 'ENSA Tétouan', major.trim() || 'Génie Info · S3');
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center">
      <div className="msg-pop w-full max-w-md rounded-t-3xl border border-cyan-400/30 bg-[#0b1328] p-5 sm:rounded-3xl">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name ?? 'Avatar'}
                className="h-12 w-12 rounded-2xl object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="glow-pulse flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-fuchsia-500 font-bold text-[#060b19]">
                {initials}
              </div>
            )}
            <div>
              <h2 className="text-base font-bold text-white">{profile.full_name ?? 'Student'}</h2>
              <p className="text-xs text-slate-400">{profile.email}</p>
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

        <div className="mt-4 grid grid-cols-2 gap-2 text-center">
          <div className="rounded-2xl border border-white/10 bg-[#060b19]/80 p-3">
            <div className="text-lg font-extrabold text-amber-300">{profile.streak_days}d</div>
            <div className="text-[11px] text-slate-400">DB Streak</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#060b19]/80 p-3">
            <div className="text-lg font-extrabold text-cyan-300">{profile.xp}</div>
            <div className="text-[11px] text-slate-400">DB XP</div>
          </div>
        </div>

        <div className="mt-4 space-y-3 text-xs">
          <div>
            <label className="mb-1 block text-slate-400">School / Faculty</label>
            <input
              list="ma-schools"
              value={school}
              onChange={(e) => setSchool(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#060b19] px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
            <datalist id="ma-schools">
              {SCHOOLS.map((s) => (
                <option key={s} value={s} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1 block text-slate-400">Filière / Semester</label>
            <input
              value={major}
              onChange={(e) => setMajor(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-[#060b19] px-3 py-2 text-white outline-none focus:border-cyan-400"
            />
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/5 px-3 py-2 text-emerald-300">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>Memory-only session · RLS enforced</span>
          </div>
        </div>

        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex-1 rounded-2xl bg-cyan-400 py-2.5 text-sm font-bold text-[#060b19] transition hover:bg-cyan-300 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Campus'}
          </button>
          <button
            type="button"
            onClick={() => supabase.auth.signOut()}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-200 hover:bg-rose-500/20"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
