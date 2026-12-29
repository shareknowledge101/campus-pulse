export type RoomCategory = 'study' | 'lounge' | 'pomodoro';

export interface ChatMessage {
  id: string;
  sender: string;
  school: string;
  major: string;
  avatar: string;
  text: string;
  time: string;
  reactions: Record<string, number>;
  isSelf?: boolean;
}

export interface Room {
  id: string;
  name: string;
  city: string;
  category: RoomCategory;
  online: number;
  pinnedNote: string;
  accent: 'cyan' | 'emerald' | 'amber' | 'fuchsia';
  messages: ChatMessage[];
}

export const STUDENT_PROFILE = {
  name: 'Youssef Benali',
  handle: '@youssef_ensa',
  school: 'ENSA Tétouan',
  major: 'Génie Info · S3',
  streakDays: 14,
  xp: 2480,
  tier: 'Freemium',
  shieldActive: true
};

export const INITIAL_ROOMS: Room[] = [
  {
    id: 'analyse-s1',
    name: '#analyse-s1',
    city: 'National',
    category: 'study',
    online: 42,
    pinnedNote: 'Exam pack: Taylor-Young formulas + past TD solutions pinned.',
    accent: 'cyan',
    messages: [
      {
        id: 'm1',
        sender: 'Salma El Idrissi',
        school: 'FST Tanger',
        major: 'MIP',
        avatar: 'SE',
        text: 'Chkoun 3endo corrigé dyal TD 3 f suites numériques?',
        time: '20:41',
        reactions: { '🔥': 6, '📚': 4 }
      },
      {
        id: 'm2',
        sender: 'Mehdi Alaoui',
        school: 'FSJES Rabat',
        major: 'Eco',
        avatar: 'MA',
        text: 'Locking in for 2 Pomodoro cycles before dinner. Stay sharp!',
        time: '20:44',
        reactions: { '⚡': 9 }
      }
    ]
  },
  {
    id: 'bibliotheque-silent',
    name: '#bibliotheque-25m',
    city: 'All Campuses',
    category: 'pomodoro',
    online: 67,
    pinnedNote: 'Silent body-doubling feed. Drop your 1-line goal before starting.',
    accent: 'emerald',
    messages: [
      {
        id: 'm3',
        sender: 'Nadia Berrada',
        school: 'UM6P',
        major: 'CS',
        avatar: 'NB',
        text: 'Goal: finish 12 flashcards on TCP/IP + 1 SQL join drill.',
        time: '20:50',
        reactions: { '✅': 11 }
      }
    ]
  },
  {
    id: 'after-hours-lounge',
    name: '#lounge-darija',
    city: 'Casablanca · Rabat · Tétouan',
    category: 'lounge',
    online: 89,
    pinnedNote: 'Memes, polls, and after-hours banter. Zero exam stress.',
    accent: 'fuchsia',
    messages: [
      {
        id: 'm4',
        sender: 'Othman Tazi',
        school: 'ENCG Casa',
        major: 'Finance',
        avatar: 'OT',
        text: 'Atay b na3na3 at 9 PM hits different during rattrapage week.',
        time: '20:55',
        reactions: { '🍵': 15, '😂': 8 }
      }
    ]
  },
  {
    id: 'algo-python',
    name: '#algo-python',
    city: 'ENSA / EMI',
    category: 'study',
    online: 28,
    pinnedNote: 'DP & graph drills. Paste short snippets only.',
    accent: 'amber',
    messages: [
      {
        id: 'm5',
        sender: 'Sara Mansouri',
        school: 'EMI',
        major: 'GL',
        avatar: 'SM',
        text: 'BFS shortest path on grid: remember to mark visited on enqueue.',
        time: '21:01',
        reactions: { '💡': 7 }
      }
    ]
  }
];
