/* Content registry: parses the lesson format used in js/content and builds the search index. */
(function () {
  CA.modules = [];
  CA.lessonList = [];
  CA.lessonById = {};
  CA.missions = [];
  CA.cases = [];
  CA.archive = [];
  CA.unsolved = [];
  CA.glossary = [];
  CA.formulas = [];
  CA.timeline = [];
  CA.refs = {};
  CA.lines = [];
  CA.module = (m, raw) => {
    m.lessons = [];
    CA.modules.push(m);
    raw
      .split(/^=== /m)
      .slice(1)
      .forEach(b => {
        const nl = b.indexOf('\n'),
          [id, title, mins, tags] = b
            .slice(0, nl)
            .split('|')
            .map(s => s.trim());
        const L = {
          id,
          title,
          mins: +mins || 10,
          tags: (tags || '')
            .split(',')
            .map(s => s.trim())
            .filter(Boolean),
          m,
          sec: {},
        };
        b.slice(nl + 1)
          .split(/^@/m)
          .slice(1)
          .forEach(s => {
            const i = s.indexOf('\n');
            L.sec[s.slice(0, i).trim()] = s.slice(i + 1).trim();
          });
        L.quiz = parseQuiz(L.sec.test || '', id);
        L.task = parseTask(L.sec.mission || '', id);
        m.lessons.push(L);
        CA.lessonList.push(L);
        CA.lessonById[id] = L;
      });
  };
  /* ? question / + right / - wrong / = typed answer / ! explanation */
  const parseQuiz = (t, id) => {
    const q = [];
    for (const l of t.split('\n')) {
      const c = l[0],
        x = l.slice(2).trim();
      if (c === '?') q.push({ id: id + '.' + q.length, q: x, o: [], lesson: id });
      else if (!q.length) continue;
      else {
        const k = q[q.length - 1];
        if (c === '+') k.o.push([x, 1]);
        else if (c === '-') k.o.push([x, 0]);
        else if (c === '=') k.a = x.split(';').map(s => s.trim());
        else if (c === '!') k.e = x;
      }
    }
    return q;
  };
  /* prose, then:  %% cipher key=value | PLAINTEXT | hint     or     %% answer | value;other | question */
  const parseTask = (t, id) => {
    const m = t.match(/^%% (.*)$/m);
    if (!m) return t ? { text: t } : null;
    const p = m[1].split('|').map(s => s.trim()),
      text = t.replace(m[0], '').trim();
    if (p[0] === 'answer') return { text, ans: p[1].split(';').map(s => s.trim()), ask: p[2] || 'Your answer', id };
    const [c, ...ks] = p[0].split(/\s+(?=\w+=)/),
      k = Object.fromEntries(
        ks.map(s => {
          const i = s.indexOf('=');
          return [s.slice(0, i), s.slice(i + 1).replace(/^"|"$/g, '')];
        }),
      );
    const M = {
        enigma: () =>
          CA.group(
            CA.enigmaRun(
              {
                rotors: (k.rotors || 'I,II,III').split(','),
                rings: k.rings || 'AAA',
                pos: k.pos || 'AAA',
                reflector: k.reflector || 'B',
                plugs: k.plugs || '',
              },
              CA.clean(p[1]),
            ),
          ),
        jefferson: () => CA.jeffRun(p[1], k.key, +k.off),
        wheatstone: () => CA.wheatstone(p[1], k.key),
        hagelin: () => CA.group(CA.hagelinRun(p[1], k.key)),
      }[c],
      ct = M ? M() : CA.codes[c] ? CA.codes[c].enc(p[1]) : CA.enc(c, p[1], k);
    return { text, ct, ans: [p[1]], hint: p[2], cipher: c, ask: 'The plaintext', id };
  };
  const norm = (CA.norm = s =>
    String(s)
      .toUpperCase()
      .normalize('NFD')
      .replace(/[^A-Z0-9]/g, '')
      .replace(/J/g, 'I'));
  CA.check = (given, answers) => {
    const g = norm(given);
    if (!g) return false;
    return answers.some(a => {
      const b = norm(a);
      if (g === b) return true;
      const t = g.replace(/X+$/, ''),
        u = b.replace(/X+$/, '');
      if (t === u && u) return true;
      if (b.length < 18 || Math.abs(t.length - u.length) > 1) return false;
      let d = 0;
      for (let i = 0; i < u.length; i++) if (t[i] !== u[i]) d++;
      return d <= Math.ceil(u.length * 0.04);
    });
  };
  let idx;
  CA.search = q => {
    if (!idx) {
      idx = [];
      const add = (t, k, u, b) => idx.push({ t, k, u, b: (b || '').toLowerCase(), l: t.toLowerCase() });
      CA.lessonList.forEach(L =>
        add(L.title, 'Module ' + L.m.n, 'lesson-' + L.id, L.tags.join(' ') + ' ' + Object.values(L.sec).join(' ')),
      );
      CA.PAGES.forEach(p => add(p[1], 'Section', p[0], p[2]));
      CA.LAB.forEach(t => add(t[1], 'Laboratory', 'lab-' + t[0], t[2] + ' tool'));
      CA.missions.forEach(m => add(`Mission ${m.n}: ${m.title}`, 'Campaign', 'mission-' + m.n, m.brief));
      CA.cases.forEach(c => add(c.title, 'Escape room', 'case-' + c.id, c.blurb));
      CA.archive.forEach(a => add(a.title, 'Archive', 'file-' + a.id, a.body));
      CA.unsolved.forEach(a => add(a.title, 'Unsolved', 'unsolved-' + a.id, a.body));
      CA.glossary.forEach(g => add(g[0], 'Glossary', 'glossary', g[1]));
      CA.formulas.forEach(f => add(f[0], 'Formula sheet', 'formulas', f[2]));
    }
    const w = q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    if (!w.length) return [];
    return idx
      .map(e => {
        let s = 0;
        for (const x of w) {
          if (e.l === x || e.l.startsWith(x)) s += 12;
          else if (e.l.includes(x)) s += 8;
          else if (e.b.includes(x)) s += 1 + (e.k === 'Glossary' ? 1 : 0);
          else return null;
        }
        return [s, e];
      })
      .filter(Boolean)
      .sort((a, b) => b[0] - a[0])
      .slice(0, 24)
      .map(x => x[1]);
  };
})();
