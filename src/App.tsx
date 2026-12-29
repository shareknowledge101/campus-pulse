import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Download,
  Flame,
  Hash,
  Pin,
  Send,
  Sparkles,
  Users
} from 'lucide-react';
import { INITIAL_ROOMS, STUDENT_PROFILE, type Room } from './data/rooms';
import { PomodoroBar } from './components/PomodoroBar';
import { ProfileModal } from './components/ProfileModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
}

const EMOJIS = ['🔥', '✅', '💡', '😂'];

export function App() {
  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [activeRoomId, setActiveRoomId] = useState<string>(INITIAL_ROOMS[0].id);
  const [draft, setDraft] = useState('');
  const [streak, setStreak] = useState(STUDENT_PROFILE.streakDays);
  const [xp, setXp] = useState(STUDENT_PROFILE.xp);
  const [tier, setTier] = useState<'Freemium' | 'Campus+ (15 MAD/mo)'>('Freemium');
  const [profileOpen, setProfileOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  const activeRoom = rooms.find((r) => r.id === activeRoomId) ?? rooms[0];

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeRoomId, activeRoom.messages.length]);

  const sendMessage = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    setRooms((prev) =>
      prev.map((room) =>
        room.id === activeRoom.id
          ? {
              ...room,
              messages: [
                ...room.messages,
                {
                  id: `msg-${Date.now()}`,
                  sender: STUDENT_PROFILE.name,
                  school: STUDENT_PROFILE.school,
                  major: STUDENT_PROFILE.major,
                  avatar: 'YB',
                  text: trimmed,
                  time,
                  reactions: { '🔥': 1 },
                  isSelf: true
                }
              ]
            }
          : room
      )
    );
    setDraft('');
    setXp((x) => x + 10);
  };

  const toggleReaction = (msgId: string, emoji: string) => {
    setRooms((prev) =>
      prev.map((room) =>
        room.id !== activeRoom.id
          ? room
          : {
              ...room,
              messages: room.messages.map((m) => {
                if (m.id !== msgId) return m;
                const current = m.reactions[emoji] ?? 0;
                return {
                  ...m,
                  reactions: { ...m.reactions, [emoji]: current + 1 }
                };
              })
            }
      )
    );
  };

  const handleCycleComplete = () => {
    setStreak((s) => s + 1);
    setXp((x) => x + 120);
  };

  const accentBorder: Record<Room['accent'], string> = {
    cyan: 'border-cyan-400/50 text-cyan-300 bg-cyan-400/10',
    emerald: 'border-emerald-400/50 text-emerald-300 bg-emerald-400/10',
    fuchsia: 'border-fuchsia-400/50 text-fuchsia-300 bg-fuchsia-400/10',
    amber: 'border-amber-400/50 text-amber-300 bg-amber-400/10'
  };

  return (
    <div className="mx-auto flex h-dvh max-w-md flex-col bg-[#060b19] text-slate-100 sm:my-3 sm:h-[calc(100dvh-1.5rem)] sm:rounded-[2rem] sm:border sm:border-cyan-400/20 sm:shadow-[0_0_50px_rgba(0,240,255,0.12)]">
      {/* Top Profile & Streak Header */}
      <header className="flex items-center justify-between border-b border-white/10 bg-[#091124]/95 px-4 py-3 backdrop-blur-md sm:rounded-t-[2rem]">
        <button
          type="button"
          onClick={() => setProfileOpen(true)}
          className="flex items-center gap-2.5 text-left"
        >
          <div className="glow-cyan flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-fuchsia-500 text-xs font-extrabold text-[#060b19]">
            YB
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-white">CampusPulse</span>
              {tier !== 'Freemium' && (
                <span className="flex items-center gap-0.5 rounded-full bg-fuchsia-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-fuchsia-300">
                  <Sparkles className="h-2.5 w-2.5" />+
                </span>
              )}
            </div>
            <p className="text-[11px] text-slate-400">{STUDENT_PROFILE.school}</p>
          </div>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            className="flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 text-xs font-bold text-amber-300"
          >
            <Flame className="h-3.5 w-3.5" />
            {streak}d
          </button>

          {installPrompt && (
            <button
              type="button"
              onClick={async () => {
                await installPrompt.prompt();
                setInstallPrompt(null);
              }}
              className="flex items-center gap-1 rounded-full bg-cyan-400 px-2.5 py-1 text-[11px] font-bold text-[#060b19]"
            >
              <Download className="h-3 w-3" />
              PWA
            </button>
          )}
        </div>
      </header>

      {/* Room Switcher */}
      <nav className="no-scrollbar flex gap-2 overflow-x-auto border-b border-white/10 bg-[#080f20] px-3 py-2.5">
        {rooms.map((room) => {
          const active = room.id === activeRoom.id;
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => setActiveRoomId(room.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? accentBorder[room.accent]
                  : 'border-white/10 bg-white/[0.03] text-slate-400 hover:text-slate-200'
              }`}
            >
              <Hash className="h-3.5 w-3.5" />
              {room.name.replace('#', '')}
              <span className="rounded-md bg-black/30 px-1.5 py-0.5 text-[10px] text-slate-300">
                {room.online}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Pomodoro Study Timer */}
      <PomodoroBar onCycleComplete={handleCycleComplete} />

      {/* Pinned Room Note */}
      <div className="mx-3 mt-2 flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-slate-300">
        <div className="flex items-center gap-1.5 truncate">
          <Pin className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
          <span className="truncate">{activeRoom.pinnedNote}</span>
        </div>
        <span className="ml-2 flex shrink-0 items-center gap-1 text-emerald-300">
          <Users className="h-3 w-3" />
          {activeRoom.online}
        </span>
      </div>

      {/* Live-Style Chat Feed */}
      <main className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-3 py-3">
        {activeRoom.messages.map((msg) => (
          <div
            key={msg.id}
            className={`msg-pop flex flex-col ${msg.isSelf ? 'items-end' : 'items-start'}`}
          >
            <div
              className={`max-w-[86%] rounded-2xl border px-3.5 py-2.5 ${
                msg.isSelf
                  ? 'border-cyan-400/40 bg-cyan-500/15 text-white'
                  : 'border-white/10 bg-[#0d1730] text-slate-100'
              }`}
            >
              <div className="mb-1 flex items-center justify-between gap-3 text-[10px]">
                <span className="font-bold text-cyan-300">
                  {msg.sender}{' '}
                  <span className="font-normal text-slate-400">
                    · {msg.school}
                  </span>
                </span>
                <span className="text-slate-500">{msg.time}</span>
              </div>
              <p className="text-sm leading-snug">{msg.text}</p>
            </div>

            <div className="mt-1 flex flex-wrap items-center gap-1 px-1">
              {Object.entries(msg.reactions).map(([emoji, count]) => (
                <button
                  key={emoji}
                  type="button"
                  onClick={() => toggleReaction(msg.id, emoji)}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[11px] text-slate-200 transition hover:border-cyan-400/40"
                >
                  {emoji} {count}
                </button>
              ))}
              {EMOJIS.filter((e) => !(e in msg.reactions))
                .slice(0, 1)
                .map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => toggleReaction(msg.id, emoji)}
                    className="rounded-full border border-dashed border-white/15 px-1.5 py-0.5 text-[10px] text-slate-500 hover:text-slate-300"
                  >
                    +{emoji}
                  </button>
                ))}
            </div>
          </div>
        ))}
        <div ref={feedEndRef} />
      </main>

      {/* Chat Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex items-center gap-2 border-t border-white/10 bg-[#091124] px-3 py-3 sm:rounded-b-[2rem]"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-emerald-300">
          <BookOpen className="h-4 w-4" />
        </div>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={`Message ${activeRoom.name}...`}
          className="h-10 flex-1 rounded-xl border border-white/10 bg-[#060b19] px-3.5 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-400/60"
        />
        <button
          type="submit"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-400 text-[#060b19] transition hover:bg-cyan-300"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>

      {/* Footer XP Strip */}
      <div className="hidden items-center justify-between px-5 pb-2 text-[10px] text-slate-500 sm:flex">
        <span>Chat-only PWA v1</span>
        <span>{xp} XP</span>
      </div>

      <ProfileModal
        open={profileOpen}
        onClose={() => setProfileOpen(false)}
        streak={streak}
        xp={xp}
        tier={tier}
        onToggleTier={() =>
          setTier((t) => (t === 'Freemium' ? 'Campus+ (15 MAD/mo)' : 'Freemium'))
        }
      />
    </div>
  );
}

export default App;
