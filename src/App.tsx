import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Flame, Hash, Pin, Send, Trash2, Users } from 'lucide-react';
import { supabase } from './lib/supabase';
import { LandingPage } from './components/LandingPage';
import { PomodoroBar } from './components/PomodoroBar';
import { ProfileModal, type UserProfile } from './components/ProfileModal';

interface RoomRow {
  id: string;
  name: string;
  city: string;
  category: 'study' | 'lounge' | 'pomodoro';
  pinned_note: string;
  accent: 'cyan' | 'emerald' | 'fuchsia' | 'amber';
}

interface MessageRow {
  id: string;
  room_id: string;
  user_id: string;
  body: string;
  created_at: string;
  profiles?: {
    full_name: string | null;
    school: string;
    major: string;
  } | null;
}

interface ReactionRow {
  message_id: string;
  user_id: string;
  emoji: string;
}

const EMOJIS = ['🔥', '✅', '💡', '😂', '🍵'] as const;

export function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [rooms, setRooms] = useState<RoomRow[]>([]);
  const [activeRoomId, setActiveRoomId] = useState<string>('analyse-s1');
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [reactions, setReactions] = useState<ReactionRow[]>([]);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profileOpen, setProfileOpen] = useState(false);
  const [onlineCount, setOnlineCount] = useState(1);
  const feedEndRef = useRef<HTMLDivElement | null>(null);

  const loadProfile = useCallback(async (userId: string) => {
    const { data } = await supabase.from('profiles').select('*').eq('id', userId).single();
    if (data) setProfile(data as UserProfile);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      setAuthReady(true);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setProfile(null);
      return;
    }
    const uid = session.user.id;
    loadProfile(uid);
    supabase
      .from('rooms')
      .select('*')
      .order('id')
      .then(({ data }) => {
        if (data && data.length > 0) {
          const list = data as RoomRow[];
          setRooms(list);
          setActiveRoomId((prev) => (list.some((r) => r.id === prev) ? prev : list[0].id));
        }
      });
  }, [session, loadProfile]);

  const loadRoomMessages = useCallback(async (roomId: string) => {
    const { data: msgs, error: msgError } = await supabase
      .from('messages')
      .select('id, room_id, user_id, body, created_at, profiles!messages_user_id_fkey(full_name, school, major)')
      .eq('room_id', roomId)
      .order('created_at', { ascending: true })
      .limit(100);

    if (msgError) {
      setError(msgError.message);
      return;
    }

    const list = (msgs ?? []) as unknown as MessageRow[];
    setMessages(list);

    if (list.length > 0) {
      const ids = list.map((m) => m.id);
      const { data: rxns } = await supabase
        .from('message_reactions')
        .select('message_id, user_id, emoji')
        .in('message_id', ids);
      setReactions((rxns ?? []) as ReactionRow[]);
    } else {
      setReactions([]);
    }
  }, []);

  useEffect(() => {
    if (!session?.user || !activeRoomId) return;
    const uid = session.user.id;
    loadRoomMessages(activeRoomId);

    const msgChannel = supabase
      .channel(`room-messages-${activeRoomId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'messages', filter: `room_id=eq.${activeRoomId}` },
        () => {
          loadRoomMessages(activeRoomId);
          loadProfile(uid);
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'message_reactions' },
        () => {
          loadRoomMessages(activeRoomId);
        }
      )
      .subscribe();

    const presenceChannel = supabase.channel(`presence-${activeRoomId}`, {
      config: { presence: { key: uid } }
    });

    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        setOnlineCount(Math.max(1, Object.keys(state).length));
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({ user_id: uid });
        }
      });

    return () => {
      supabase.removeChannel(msgChannel);
      supabase.removeChannel(presenceChannel);
    };
  }, [session, activeRoomId, loadRoomMessages, loadProfile]);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, activeRoomId]);

  const reactionsByMsg = useMemo(() => {
    const map = new Map<string, Record<string, { count: number; mine: boolean }>>();
    const uid = session?.user.id;
    for (const r of reactions) {
      const entry = map.get(r.message_id) ?? {};
      const current = entry[r.emoji] ?? { count: 0, mine: false };
      entry[r.emoji] = {
        count: current.count + 1,
        mine: current.mine || r.user_id === uid
      };
      map.set(r.message_id, entry);
    }
    return map;
  }, [reactions, session?.user.id]);

  const activeRoom = rooms.find((r) => r.id === activeRoomId) ?? rooms[0];

  const sendMessage = async () => {
    if (!session?.user) return;
    const trimmed = draft.trim();
    if (!trimmed || sending) return;
    setSending(true);
    setError(null);

    const { error: insertError } = await supabase.from('messages').insert({
      room_id: activeRoomId,
      user_id: session.user.id,
      body: trimmed
    });

    if (insertError) {
      setError(insertError.message);
    } else {
      setDraft('');
      await Promise.all([loadRoomMessages(activeRoomId), loadProfile(session.user.id)]);
    }
    setSending(false);
  };

  const handleFocusComplete = useCallback(async () => {
    if (!session?.user) return;
    const { data, error: rpcError } = await supabase.rpc('complete_focus_cycle');
    if (rpcError) {
      setError(rpcError.message);
      return;
    }
    const row = Array.isArray(data) ? data[0] : data;
    if (row) {
      setProfile((prev) =>
        prev ? { ...prev, streak_days: row.streak_days, xp: row.xp } : prev
      );
    }
  }, [session?.user]);

  const toggleReaction = async (messageId: string, emoji: string) => {
    if (!session?.user) return;
    const mine = reactions.some(
      (r) => r.message_id === messageId && r.user_id === session.user.id && r.emoji === emoji
    );
    if (mine) {
      await supabase
        .from('message_reactions')
        .delete()
        .eq('message_id', messageId)
        .eq('user_id', session.user.id)
        .eq('emoji', emoji);
    } else {
      await supabase.from('message_reactions').insert({
        message_id: messageId,
        user_id: session.user.id,
        emoji
      });
    }
    await loadRoomMessages(activeRoomId);
  };

  const deleteMessage = async (messageId: string) => {
    await supabase.from('messages').delete().eq('id', messageId);
    await loadRoomMessages(activeRoomId);
  };

  const saveProfile = async (school: string, major: string) => {
    if (!session?.user) return;
    const { data } = await supabase
      .from('profiles')
      .update({ school, major })
      .eq('id', session.user.id)
      .select('*')
      .single();
    if (data) setProfile(data as UserProfile);
  };

  if (!authReady) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#060b19] text-sm text-cyan-300">
        Loading session...
      </div>
    );
  }

  if (!session) {
    return <LandingPage />;
  }

  const accentClasses: Record<RoomRow['accent'], string> = {
    cyan: 'border-cyan-400/50 text-cyan-300 bg-cyan-400/10',
    emerald: 'border-emerald-400/50 text-emerald-300 bg-emerald-400/10',
    fuchsia: 'border-fuchsia-400/50 text-fuchsia-300 bg-fuchsia-400/10',
    amber: 'border-amber-400/50 text-amber-300 bg-amber-400/10'
  };

  return (
    <div className="min-h-dvh bg-[#060b19] text-slate-100 md:flex md:justify-center md:p-4">
      <div className="flex h-dvh w-full max-w-5xl flex-col overflow-hidden bg-[#060b19] md:h-[calc(100dvh-2rem)] md:grid md:grid-cols-12 md:rounded-3xl md:border md:border-cyan-400/20">
        <aside className="hidden flex-col border-r border-white/10 bg-[#080f20] p-4 md:col-span-4 md:flex lg:col-span-3">
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            className="flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0d1730] p-3 text-left transition hover:border-cyan-400/40"
          >
            <div className="glow-cyan flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-fuchsia-500 text-xs font-extrabold text-[#060b19]">
              {(profile?.full_name || 'CP').slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-white">
                {profile?.full_name ?? 'Student'}
              </div>
              <div className="truncate text-[11px] text-cyan-300">
                {profile?.school ?? 'ENSA Tétouan'}
              </div>
            </div>
          </button>

          <div className="mt-4 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            Rooms
          </div>
          <div className="mt-2 space-y-1.5">
            {rooms.map((room) => {
              const active = room.id === activeRoomId;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => setActiveRoomId(room.id)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-left text-xs font-semibold transition ${
                    active
                      ? accentClasses[room.accent]
                      : 'border-transparent text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <Hash className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate">{room.name.replace('#', '')}</span>
                  </span>
                  <span className="text-[10px] text-slate-400">{room.city.split(' ')[0]}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <div className="flex min-h-0 flex-1 flex-col md:col-span-8 lg:col-span-9">
          <header className="flex items-center justify-between border-b border-white/10 bg-[#091124]/95 px-4 py-3">
            <button
              type="button"
              onClick={() => setProfileOpen(true)}
              className="flex items-center gap-2.5 text-left md:hidden"
            >
              <div className="glow-cyan flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-fuchsia-500 text-xs font-extrabold text-[#060b19]">
                {(profile?.full_name || 'CP').slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="text-sm font-bold text-white">CampusPulse</div>
                <div className="text-[11px] text-slate-400">{profile?.school ?? 'ENSA Tétouan'}</div>
              </div>
            </button>

            <div className="hidden items-center gap-2 md:flex">
              <Hash className="h-4 w-4 text-cyan-300" />
              <span className="text-sm font-bold text-white">{activeRoom?.name ?? '#room'}</span>
              <span className="text-xs text-slate-400">· {activeRoom?.city}</span>
            </div>

            <div className="flex items-center gap-2">
              <span className="flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-1 text-xs font-bold text-emerald-300">
                <Users className="h-3.5 w-3.5" />
                {onlineCount}
              </span>
              <button
                type="button"
                onClick={() => setProfileOpen(true)}
                className="flex items-center gap-1 rounded-full border border-amber-400/35 bg-amber-400/10 px-2.5 py-1 text-xs font-bold text-amber-300"
              >
                <Flame className="h-3.5 w-3.5" />
                {profile?.streak_days ?? 1}d
              </button>
            </div>
          </header>

          <nav className="no-scrollbar flex gap-2 overflow-x-auto border-b border-white/10 bg-[#080f20] px-3 py-2 md:hidden">
            {rooms.map((room) => {
              const active = room.id === activeRoomId;
              return (
                <button
                  key={room.id}
                  type="button"
                  onClick={() => setActiveRoomId(room.id)}
                  className={`flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                    active
                      ? accentClasses[room.accent]
                      : 'border-white/10 bg-white/[0.03] text-slate-400'
                  }`}
                >
                  <Hash className="h-3.5 w-3.5" />
                  {room.name.replace('#', '')}
                </button>
              );
            })}
          </nav>

          <PomodoroBar onCycleComplete={handleFocusComplete} />

          {activeRoom && (
            <div className="mx-3 mt-2 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[11px] text-slate-300 sm:mx-4">
              <Pin className="h-3.5 w-3.5 shrink-0 text-cyan-300" />
              <span className="truncate">{activeRoom.pinned_note}</span>
            </div>
          )}

          {error && (
            <div className="mx-3 mt-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200 sm:mx-4">
              {error}
            </div>
          )}

          <main className="no-scrollbar flex-1 space-y-3 overflow-y-auto px-3 py-3 sm:px-4">
            {messages.map((msg) => {
              const isSelf = msg.user_id === session.user.id;
              const rxnMap = reactionsByMsg.get(msg.id) ?? {};
              const time = new Date(msg.created_at).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit'
              });

              return (
                <div
                  key={msg.id}
                  className={`msg-pop flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl border px-3.5 py-2.5 sm:max-w-[70%] ${
                      isSelf
                        ? 'border-cyan-400/40 bg-cyan-500/15 text-white'
                        : 'border-white/10 bg-[#0d1730] text-slate-100'
                    }`}
                  >
                    <div className="mb-1 flex items-center justify-between gap-3 text-[10px]">
                      <span className="font-bold text-cyan-300">
                        {msg.profiles?.full_name ?? 'Student'}{' '}
                        <span className="font-normal text-slate-400">
                          · {msg.profiles?.school ?? 'Campus'}
                        </span>
                      </span>
                      <span className="flex items-center gap-1.5 text-slate-500">
                        {time}
                        {isSelf && (
                          <button
                            type="button"
                            onClick={() => deleteMessage(msg.id)}
                            className="text-slate-500 hover:text-rose-300"
                            aria-label="Delete message"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap break-words text-sm leading-snug">{msg.body}</p>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-1 px-1">
                    {EMOJIS.map((emoji) => {
                      const info = rxnMap[emoji];
                      if (!info && !isSelf && Object.keys(rxnMap).length >= 2) return null;
                      return (
                        <button
                          key={emoji}
                          type="button"
                          onClick={() => toggleReaction(msg.id, emoji)}
                          className={`rounded-full border px-2 py-0.5 text-[11px] transition ${
                            info?.mine
                              ? 'border-cyan-400/60 bg-cyan-400/15 text-cyan-200'
                              : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-cyan-400/40'
                          }`}
                        >
                          {emoji} {info?.count ? info.count : '+'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
            <div ref={feedEndRef} />
          </main>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-2 border-t border-white/10 bg-[#091124] px-3 py-3 sm:px-4"
          >
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={1000}
              placeholder={`Message ${activeRoom?.name ?? '#room'}...`}
              className="h-11 flex-1 rounded-xl border border-white/10 bg-[#060b19] px-3.5 text-sm text-white placeholder-slate-500 outline-none focus:border-cyan-400/60"
            />
            <button
              type="submit"
              disabled={sending}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-400 text-[#060b19] transition hover:bg-cyan-300 disabled:opacity-50"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      </div>

      {profile && (
        <ProfileModal
          open={profileOpen}
          onClose={() => setProfileOpen(false)}
          profile={profile}
          onSaveProfile={saveProfile}
        />
      )}
    </div>
  );
}

export default App;
