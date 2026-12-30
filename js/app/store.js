/* Progress: one JSON document in localStorage. Survives missing or blocked storage. */
(function () {
  const KEY = 'cipher-academy-v1',
    blank = () => ({
      v: 1,
      xp: 0,
      lessons: {},
      quiz: {},
      missions: {},
      escape: {},
      unsolved: {},
      notes: {},
      journal: [],
      marks: [],
      mistakes: [],
      days: {},
      ach: {},
      daily: {},
      exam: null,
      right: 0,
      total: 0,
      cards: {},
      tools: {},
      ui: {},
      seen: {},
    });
  let s;
  try {
    s = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch (e) {
    s = blank();
  }
  const save = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) {
      CA.noStore = true;
    }
  };
  const day = (d = new Date()) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const RANKS = [
    [0, 'Cadet'],
    [400, 'Signals Clerk'],
    [1000, 'Junior Cryptanalyst'],
    [2200, 'Field Cryptanalyst'],
    [4000, 'Senior Cryptanalyst'],
    [6500, 'Section Head'],
    [9500, 'Cryptographic Researcher'],
    [13000, 'Master Cryptanalyst'],
  ];
  const S = (CA.store = {
    get s() {
      return s;
    },
    save,
    day,
    RANKS,
    rank() {
      let i = 0;
      RANKS.forEach((r, j) => {
        if (s.xp >= r[0]) i = j;
      });
      const a = RANKS[i],
        b = RANKS[i + 1];
      return { i, name: a[1], next: b, pct: b ? ((s.xp - a[0]) / (b[0] - a[0])) * 100 : 100 };
    },
    xp(n, why) {
      const r = S.rank().i;
      s.xp += n;
      S.touch();
      save();
      if (n) CA.toast(`+${n} XP. ${why || ''}`);
      if (S.rank().i > r) CA.toast('Promoted to ' + S.rank().name);
      S.check();
      CA.chrome && CA.chrome();
    },
    touch(min = 0) {
      const d = day();
      s.days[d] = (s.days[d] || 0) + min;
    },
    streak() {
      let n = 0;
      const d = new Date();
      if (s.days[day(d)] === undefined) d.setDate(d.getDate() - 1);
      while (s.days[day(d)] !== undefined) {
        n++;
        d.setDate(d.getDate() - 1);
      }
      return n;
    },
    quiz(id, ok, m) {
      const q = s.quiz[id] || (s.quiz[id] = { box: 0, n: 0 });
      const first = !q.n;
      q.n++;
      s.total++;
      if (ok) {
        s.right++;
        q.ok = true;
        q.box = Math.min(5, q.box + 1);
        s.mistakes.forEach(x => x.id === id && !x.fixed && (x.fixed = Date.now()));
      } else {
        q.box = 0;
        s.mistakes.unshift({ id, t: Date.now(), ...m });
        s.mistakes.length = Math.min(s.mistakes.length, 200);
      }
      q.due = Date.now() + [0, 1, 3, 7, 16, 35][q.box] * 864e5;
      save();
      if (ok && first) S.xp(10, 'Correct first time');
      else S.check();
      return first;
    },
    lesson(id) {
      const l = s.lessons[id] || (s.lessons[id] = { time: 0 });
      if (!l.done) {
        l.done = Date.now();
        S.xp(40, 'Lesson filed');
      }
    },
    ACH: [
      ['first', 'First dossier', 'Complete a lesson', () => done() >= 1],
      ['ten', 'Settling in', 'Complete 10 lessons', () => done() >= 10],
      ['fifty', 'Scholar', 'Complete 50 lessons', () => done() >= 50],
      ['hundred', 'Archivist', 'Complete 100 lessons', () => done() >= 100],
      ['all', 'The whole library', 'Complete every lesson', () => done() >= CA.lessonList.length],
      ['m1', 'First blood', 'Solve a mission', () => mis() >= 1],
      ['m10', 'Field experience', 'Solve 10 missions', () => mis() >= 10],
      ['m30', 'Veteran', 'Solve 30 missions', () => mis() >= 30],
      [
        'nohint',
        'Unaided',
        'Solve 5 missions without a hint',
        () => Object.values(s.missions).filter(m => m.solved && !m.hints).length >= 5,
      ],
      ['esc', 'Case closed', 'Finish an escape-room case', () => Object.values(s.escape).some(e => e.done)],
      [
        'esc3',
        'Case officer',
        'Finish every escape-room case',
        () => CA.cases && CA.cases.every(c => (s.escape[c.id] || {}).done),
      ],
      ['str3', 'Habit', 'Study three days running', () => S.streak() >= 3],
      ['str7', 'Watchkeeper', 'Study seven days running', () => S.streak() >= 7],
      ['daily5', 'Morning traffic', 'Solve five daily ciphers', () => Object.keys(s.daily).length >= 5],
      ['acc', 'Steady hand', '50 answers at 85% accuracy', () => s.total >= 50 && s.right / s.total >= 0.85],
      ['enig', 'Rotor-minded', 'Type 100 letters on the Enigma', () => (s.tools.enigma || 0) >= 100],
      ['exam', 'Commissioned', 'Pass the final examination', () => s.exam && s.exam.pass],
      ['play', 'Off duty', 'Play a game in the games room', () => Object.keys(s.games || {}).length >= 1],
      [
        'crypt5',
        'Puzzle setter’s despair',
        'Solve five cryptograms',
        () => ((s.games || {}).cryptogram || {}).plays >= 5,
      ],
      ['ear', 'Good ear', 'Reach level 10 of Morse by ear', () => ((s.games || {}).morse || {}).level >= 10],
      [
        'quick',
        'Quick on the draw',
        'Score 15 in a lightning round',
        () => ((s.games || {}).lightning || {}).best >= 15,
      ],
      [
        'guided',
        'Apprentice',
        'Finish both guided breaks',
        () => (s.games || {})['walk-sub'] && (s.games || {})['walk-vig'],
      ],
      ['auditor', 'Auditor', 'Spot all six flaws in one round', () => ((s.games || {}).flaw || {}).best >= 6],
      ['bits10', 'Bit flipper', 'Spell ten letters in Flip the bits', () => ((s.games || {}).bits || {}).best >= 10],
      [
        'byhand3',
        'Pencil and paper',
        'Finish the three by-hand exercises',
        () => ['guide-rsa', 'guide-playfair', 'guide-affine'].every(k => (s.games || {})[k]),
      ],
      ['gotd5', 'Regular', 'Play the game of the day on five days', () => (s.gotds || 0) >= 5],
      ['daily3', 'Good habits', 'Do all of today’s three, three times', () => (s.threes || 0) >= 3],
      [
        'hands5',
        'Hands on',
        'Encipher, decipher and break five ciphers yourself',
        () => Object.values(s.diy || {}).filter(r => r.e && r.d && r.b).length >= 5,
      ],
      [
        'everyfamily',
        'Every family',
        'Encipher a cipher from every family by hand',
        () =>
          CA.cipherList &&
          new Set(CA.cipherList.filter(c => (s.diy || {})[c.id] && s.diy[c.id].e).map(c => c.family)).size >= 9,
      ],
      [
        'codebook',
        'Codebook',
        'Encode a word in every code',
        () => Object.keys(s.diy || {}).filter(k => k.startsWith('code-') && s.diy[k].e).length >= 15,
      ],
      ['allgames', 'Games master', 'Play every game', () => CA.GAMES && CA.GAMES.every(g => (s.games || {})[g[0]])],
      [
        'notes',
        'Marginalia',
        'Write five notes',
        () => Object.values(s.notes).filter(Boolean).length + s.journal.length >= 5,
      ],
    ],
    check() {
      for (const [id, n, , f] of S.ACH)
        if (!s.ach[id] && f()) {
          s.ach[id] = Date.now();
          save();
          CA.toast('Achievement: ' + n);
        }
    },
    load(j) {
      const d = JSON.parse(j);
      if (!d || typeof d !== 'object' || typeof d.xp !== 'number' || !d.lessons)
        throw Error('That is not an Academy record.');
      s = Object.assign(blank(), d);
      save();
    },
    reset() {
      s = blank();
      save();
    },
  });
  const done = () => Object.values(s.lessons).filter(l => l.done && !l.known).length,
    mis = () => Object.values(s.missions).filter(m => m.solved).length;
})();
