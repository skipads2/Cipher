/* Games room, plus small additions to other pages: facts and word of the day on home, a study calendar and
   game records on progress, glossary terms explained in lessons. */
(function () {
  const { $, $$, inl, S, main, R, esc, head, app } = CA.kit;

  R.games = id => {
    const g = CA.GAMES.find(x => x[0] === id);
    if (g) {
      main().innerHTML = `<p><a href="#games">← Games room</a></p>` + head(g[1], g[2]) + app('game', g[0]) + more(g[0]);
      return;
    }
    const B = S.s.games || {};
    main().innerHTML =
      head(
        'Games room',
        'Short games that train the skills codebreakers really used: counting, recognising, listening, remembering. Personal bests are kept on this device.',
      ) +
      `<h2 class="sr">Games</h2><div class="cards">${CA.GAMES.map(
        ([k, t, d, tag]) =>
          `<a class="card game-card" href="#games-${k}"><span class="tag">${tag}</span><h3>${t}</h3><p>${d}</p><span class="k"><span>${bestText(k, B[k])}</span><span>${B[k] ? B[k].plays + ' played' : 'not played yet'}</span></span></a>`,
      ).join('')}</div>` +
      gotdCard() +
      EXTRA_GROUPS.map(
        ([n, ids]) =>
          `<section class="blk"><h2>${n}</h2><div class="cards">${ids
            .map(
              k =>
                `<a class="card" href="#games-${k}"><h3>${EXTRA[k][0]}</h3><p>${EXTRA[k][3]}</p>${(S.s.games || {})['guide-' + k] || (S.s.games || {})[k] ? '<span class="k"><span class="good">✓ done</span></span>' : ''}</a>`,
            )
            .join('')}</div></section>`,
      ).join('') +
      trophies();
    $('[data-rand]') &&
      ($('[data-rand]').onclick = () =>
        (location.hash = 'games-' + CA.GAMES[Math.floor(Math.random() * CA.GAMES.length)][0]));
  };
  // the guided exercises and explainers that have their own page in the games room: [title, widget, arg, blurb]
  const EXTRA = (CA.EXTRA = {
    'walk-sub': [
      'Break a substitution with me',
      'walk',
      'sub',
      'Five deductions, from a letter count to the whole message.',
    ],
    'walk-vig': [
      'Break a Vigenère with me',
      'walk',
      'vig',
      'Kasiski, Friedman and chi-squared, the way it was done in 1863.',
    ],
    rsa: [
      'Make an RSA key by hand',
      'guide',
      'rsa',
      'Two small primes, a calculator and five steps to a working key pair.',
    ],
    playfair: [
      'Encipher Playfair by hand',
      'guide',
      'playfair',
      'Build the square, split the pairs, and apply the three rules yourself.',
    ],
    affine: ['Break an affine cipher', 'guide', 'affine', 'Two known letters and some school algebra recover the key.'],
    build: ['Build a cipher', 'pipeline', '', 'Stack simple steps, then watch the solver attack your design.'],
    craft: ['Make a paper cipher wheel', 'craft', '', 'Print, cut and pin: a Caesar wheel for the kitchen table.'],
    overlay: [
      'Slide English over a Caesar',
      'overlay',
      '',
      'Line up the bar shapes by hand, then see chi-squared agree.',
    ],
    digraphs: [
      'Digraph map',
      'digraphmap',
      '',
      'All 676 letter pairs as a heat map: what substitution keeps and Vigenère destroys.',
    ],
    ic: ['The index of coincidence, worked out', 'icx', '', 'The formula done by hand on your own sentence.'],
    alphabet: ['Build a keyword alphabet', 'kwalpha', '', 'Watch a keyword become a cipher alphabet, step by step.'],
    mapping: [
      'See the substitution',
      'mapping',
      '',
      'Lines from plain to cipher letters: parallel, crossed, fanned or tangled.',
    ],
    crib: ['Find a key from a guessed word', 'kpa', '', 'A known-plaintext attack on Vigenère with a crib.'],
    twotime: ['The two-time pad', 'twotime', '', 'Reuse a one-time pad and drag a word to read both messages.'],
    tap: ['Tap code, out loud', 'tapper', '', 'Hear the prisoners’ code, and knock a message of your own.'],
  });
  const EXTRA_GROUPS = [
    ['Walk through a break', ['walk-sub', 'walk-vig', 'affine', 'crib', 'twotime']],
    ['Do it by hand', ['rsa', 'playfair', 'alphabet', 'craft', 'tap']],
    ['See how it works', ['overlay', 'digraphs', 'ic', 'mapping', 'build']],
  ];
  const extra = Object.fromEntries(Object.entries(EXTRA).map(([k, v]) => [k, v]));
  /* game of the day: the same for everyone, worth bonus XP the first time it is played each day */
  const GOTD = [
    'cryptogram',
    'lightning',
    'memory',
    'morse',
    'sprint',
    'freqorder',
    'timeline',
    'family',
    'flaw',
    'passwords',
    'bits',
    'clock',
    'byhand',
    'keylen',
    'pigpen',
  ];
  CA.gameOfDay = () => GOTD[Math.floor(Date.now() / 864e5) % GOTD.length];
  const gotdCard = () => {
    const g = CA.GAMES.find(x => x[0] === CA.gameOfDay());
    if (!g) return '';
    const done = S.s.gotd === S.day();
    return `<section class="blk gotd"><h2>Game of the day</h2><div class="two"><a class="card game-card" href="#games-${g[0]}"><span class="tag">${g[3]}</span><h3>${g[1]}</h3><p>${g[2]}</p><span class="k"><span>${done ? '<b class="good">Bonus collected today</b>' : '+15 XP bonus today'}</span></span></a><div><p>A different game each day, the same for everyone. Or leave it to chance:</p><button class="b p" data-rand>Play a random game</button></div></div></section>`;
  };
  const trophies = () => {
    const A = S.ACH.filter(a =>
      [
        'play',
        'crypt5',
        'ear',
        'quick',
        'guided',
        'allgames',
        'auditor',
        'bits10',
        'byhand3',
        'gotd5',
        'daily3',
      ].includes(a[0]),
    );
    return `<section class="blk"><h2>Trophy shelf</h2><div class="shelf">${A.map(a => `<div class="trophy ${S.s.ach[a[0]] ? 'got' : ''}"><b>${a[1]}</b><span>${a[2]}</span></div>`).join('')}</div></section>`;
  };
  const R0 = R.games;
  R.games = id => {
    if (extra[id]) {
      const [t, w, a, d] = extra[id];
      main().innerHTML = `<p><a href="#games">← Games room</a></p>` + head(t, d) + app(w, a);
      return;
    }
    R0(id);
  };
  const bestText = (k, g) =>
    !g || g.best === undefined
      ? ''
      : {
          cryptogram: 'Best ' + fmt(g.best),
          memory: 'Best ' + g.best + ' moves',
          morse: 'Level ' + g.best,
          freqorder: 'Best ' + g.best + '/21',
          timeline: 'Best ' + g.best + '/10',
          family: 'Best ' + g.best + '/8',
          flaw: 'Best ' + g.best + '/6',
          passwords: 'Best ' + g.best + '/6',
          bits: 'Best ' + g.best + ' letters',
          clock: 'Best ' + g.best + ' right',
          byhand: 'Best ' + fmt(g.best),
          keylen: 'Best ' + g.best + '/5',
          pigpen: 'Best ' + fmt(g.best),
        }[k] || 'Best ' + g.best;
  const fmt = s => (s >= 60 ? Math.floor(s / 60) + ' min ' + (s % 60) + ' s' : s + ' s');
  const more = id =>
    ({
      cryptogram:
        '<p class="note">The method behind it: <a href="#lesson-frequency">frequency analysis</a> and <a href="#lesson-patterns">word patterns</a>.</p>',
      morse: '<p class="note">Why sound and not counting: <a href="#lesson-morsekey">International Morse code</a>.</p>',
      family: '<p class="note">More tests than the bars: <a href="#lesson-ic">the index of coincidence</a>.</p>',
    })[id] || '';

  /* ---------- home: a fact and a word ---------- */
  /* a short "filed" stamp across the screen, for wins and completed lessons */
  CA.stamp = (txt = 'Declassified') => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'less')
      return;
    const d = document.createElement('div');
    d.className = 'bigstamp';
    d.setAttribute('aria-hidden', 'true');
    d.textContent = txt;
    document.body.append(d);
    setTimeout(() => d.remove(), 1600);
  };

  /* lessons: a reading progress bar, read aloud, and a stamp when filed */
  let bar, onScroll;
  const stopLesson = () => {
    if (window.speechSynthesis) speechSynthesis.cancel();
    if (onScroll) removeEventListener('scroll', onScroll);
    if (bar) bar.remove();
    bar = onScroll = null;
  };
  addEventListener('hashchange', stopLesson);
  CA.lessonExtras = root => {
    stopLesson();
    const doc = $('article.doc', root);
    if (!doc) return;
    bar = document.createElement('div');
    bar.className = 'readbar';
    bar.setAttribute('aria-hidden', 'true');
    document.body.append(bar);
    onScroll = () => {
      const r = doc.getBoundingClientRect(),
        p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight)));
      bar.style.transform = `scaleX(${p})`;
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    const dn = $('#dn', root);
    if (dn) dn.addEventListener('click', () => CA.stamp('Filed'));
    const bm = $('#bm', root);
    if (bm && window.speechSynthesis && window.SpeechSynthesisUtterance) {
      bm.insertAdjacentHTML('beforebegin', '<button class="b s" id="ra" aria-pressed="false">Read aloud</button> ');
      const ra = $('#ra', root);
      ra.onclick = () => {
        if (speechSynthesis.speaking) {
          speechSynthesis.cancel();
          ra.textContent = 'Read aloud';
          ra.setAttribute('aria-pressed', 'false');
          return;
        }
        // the prose only: headings and paragraphs, not instruments, quizzes or code
        const parts = $$('.sec > h2, .sec > p, .sec > ul > li, .sec > ol > li, .sec > blockquote', doc)
          .filter(e => !e.closest('.app, .quiz, .terms'))
          .map(e => e.textContent.trim())
          .filter(Boolean);
        ra.textContent = 'Stop reading';
        ra.setAttribute('aria-pressed', 'true');
        parts.forEach((x, i) => {
          const u = new SpeechSynthesisUtterance(x);
          u.lang = 'en-GB';
          u.rate = 0.98;
          if (i === parts.length - 1)
            u.onend = () => ((ra.textContent = 'Read aloud'), ra.setAttribute('aria-pressed', 'false'));
          speechSynthesis.speak(u);
        });
      };
    }
  };

  const dayN = () => Math.floor(Date.now() / 864e5);
  CA.kit.nextLesson = () => CA.lessonList.find(l => !(S.s.lessons[l.id] || {}).done) || CA.lessonList[0];
  CA.kit.homeExtras = () => {
    const F = CA.facts || [],
      G = CA.glossary || [];
    if (!F.length) return '';
    const f = F[dayN() % F.length],
      g = G.length ? G[(dayN() * 7) % G.length] : null;
    return `${dailyThree()}<section class="blk"><div class="two"><div class="fact"><h2>Did you know?</h2><p data-fact>${esc(f[0])}</p><p><a href="#${f[1]}" data-fl>Read more</a> · <button class="b s" data-fn>Another</button></p></div>${
      g
        ? `<div class="fact"><h2>Word of the day</h2><p><b class="gold">${esc(g[0])}</b></p><p>${inl(g[1])}</p><p><a href="#revision">Practise the glossary</a></p></div>`
        : ''
    }</div></section><section class="blk"><h2>Play</h2><div class="cards">${CA.GAMES ? '' : ''}${[
      ['games-cryptogram', 'Cryptogram', 'A famous quotation, letter by letter.'],
      ['games-morse', 'Morse by ear', 'Two letters to start. Can you reach forty?'],
      ['games-lightning', 'Lightning round', 'Sixty seconds of questions.'],
      ['games-' + CA.gameOfDay(), 'Game of the day', 'A different one each day, with bonus XP.'],
      ['games', 'All the games', 'Fifteen games and fifteen guided exercises.'],
    ]
      .map(c => `<a class="card" href="#${c[0]}"><h3>${c[1]}</h3><p>${c[2]}</p></a>`)
      .join('')}</div></section>`;
  };
  /* three small things to do today */
  const today = t => t && new Date(t).toDateString() === new Date().toDateString();
  const dailyThree = () => {
    const L = Object.values(S.s.lessons).some(l => today(l.done)),
      G = Object.values(S.s.games || {}).some(g => today(g.last)),
      D = !!(S.s.daily || {})[S.day()],
      n = L + G + D;
    if (n === 3 && S.s.three !== S.day()) {
      S.s.three = S.day();
      S.s.threes = (S.s.threes || 0) + 1;
      S.xp(20, 'All three done today');
    }
    const row = (ok, href, t) => `<li class="${ok ? 'done' : ''}"><a href="#${href}">${ok ? '✓' : '○'} ${t}</a></li>`;
    return `<section class="blk today"><h2>Today’s three <span class="m note">${n} of 3</span></h2><ul class="three">${row(L, 'lesson-' + CA.kit.nextLesson().id, 'Complete a lesson')}${row(G, 'games-' + CA.gameOfDay(), 'Play a game')}${row(D, 'daily', 'Solve the daily cipher')}</ul><p class="note">${n === 3 ? 'All done. Twenty bonus XP, and see you tomorrow.' : 'Do all three for twenty bonus XP.'} <button class="b s" data-surprise>Surprise me with a lesson</button></p></section>`;
  };
  CA.kit.homeBind = () => {
    const sp = $('[data-surprise]');
    if (sp)
      sp.onclick = () =>
        (location.hash = 'lesson-' + CA.lessonList[Math.floor(Math.random() * CA.lessonList.length)].id);
    const b = $('[data-fn]');
    if (!b) return;
    let i = dayN();
    b.onclick = () => {
      const f = CA.facts[++i % CA.facts.length];
      $('[data-fact]').textContent = f[0];
      $('[data-fl]').href = '#' + f[1];
    };
  };

  /* ---------- progress: a study calendar and game records ---------- */
  const P = R.progress;
  R.progress = () => {
    P();
    const st = $('main .stats');
    if (!st) return;
    const W = 26,
      start = new Date();
    start.setDate(start.getDate() - (W * 7 - 1) - ((start.getDay() + 6) % 7) + 6);
    const cells = [];
    let total = 0,
      active = 0;
    for (let i = 0; i < W * 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const k = S.day(d),
        m = S.s.days[k];
      if (m !== undefined) active++;
      total += m || 0;
      const lvl = m === undefined ? 0 : m < 5 ? 1 : m < 20 ? 2 : m < 45 ? 3 : 4;
      cells.push(
        `<i class="h${lvl}${d > new Date() ? ' f' : ''}" title="${d.toLocaleDateString('en', { day: 'numeric', month: 'short' })}: ${m === undefined ? 'no study' : Math.round(m) + ' min'}"></i>`,
      );
    }
    const B = S.s.games || {},
      played = (CA.GAMES || []).filter(g => B[g[0]]);
    st.insertAdjacentHTML(
      'afterend',
      `<section class="blk"><h2>Six months of study</h2><div class="heat" role="img" aria-label="Study calendar: ${active} active days in the last 26 weeks">${cells.join('')}</div><p class="note">${active} days with study, ${Math.round(total)} minutes logged. Darker squares are longer sessions. A little every day beats a lot once a week: that is what the revision schedule is built on.</p></section>` +
        (played.length
          ? `<section class="blk"><h2>Games</h2><div class="stats">${played.map(g => CA.stat(g[1], bestText(g[0], B[g[0]]).replace('Best ', '') || B[g[0]].plays + ' played')).join('')}</div></section>`
          : ''),
    );
  };

  /* ---------- lessons: glossary terms explained in place ---------- */
  let RX, IDX;
  const build = () => {
    // each name: the term without its bracket, plus any capital abbreviation in the bracket (matched in capitals only)
    const names = [];
    CA.glossary.forEach((g, i) => {
      const base = g[0].replace(/\s*\(.*?\)\s*/g, ' ').trim(),
        ab = (g[0].match(/\(([A-Z0-9-]{2,})\)/) || [])[1];
      if (base.length >= 3) names.push({ n: base, i, cs: /^[A-Z0-9-]+$/.test(base) });
      if (ab) names.push({ n: ab, i, cs: true });
    });
    names.sort((a, b) => b.n.length - a.n.length);
    IDX = new Map(names.map(x => [x.n.toLowerCase().replace(/\s+/g, ' '), x]));
    RX = new RegExp(
      '\\b(' +
        names.map(x => x.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')).join('|') +
        ')(?![\\w-])',
      'gi',
    );
  };
  CA.glossify = root => {
    if (!CA.glossary || !CA.glossary.length || !root) return;
    if (!RX) build();
    const seen = new Set(),
      tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: n =>
          n.parentNode.closest(
            'a,button,code,pre,h1,h2,h3,h4,.katex,.app,.quiz,.lh,.rail,.telegram,.out,label,textarea,.gl',
          ) || !n.nodeValue.trim()
            ? NodeFilter.FILTER_REJECT
            : NodeFilter.FILTER_ACCEPT,
      }),
      nodes = [];
    while (tw.nextNode()) nodes.push(tw.currentNode);
    for (const n of nodes) {
      if (seen.size >= 30) break;
      const t = n.nodeValue;
      RX.lastIndex = 0;
      let m,
        last = 0,
        frag = null;
      while ((m = RX.exec(t))) {
        const e = IDX.get(m[1].toLowerCase().replace(/\s+/g, ' ')),
          i = e && e.i;
        if (!e || seen.has(i) || (e.cs && m[1] !== e.n)) continue;
        seen.add(i);
        frag = frag || document.createDocumentFragment();
        frag.append(t.slice(last, m.index));
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'gl';
        b.dataset.g = i;
        b.textContent = m[1];
        b.setAttribute('aria-expanded', 'false');
        frag.append(b);
        last = m.index + m[1].length;
      }
      if (frag) {
        frag.append(t.slice(last));
        n.replaceWith(frag);
      }
    }
    if (seen.size) {
      const art = $('article.doc', root) || root;
      art.insertAdjacentHTML(
        'beforeend',
        `<section class="sec terms"><h2>Key terms in this lesson</h2><div class="chips">${[...seen]
          .map(
            i =>
              `<button type="button" class="chip gl" data-g="${i}" aria-expanded="false">${esc(CA.glossary[i][0])}</button>`,
          )
          .join('')}</div></section>`,
      );
    }
  };
  // one popover for the whole page
  let pop;
  const close = () => {
    if (pop) pop.hidden = true;
    $$('.gl[aria-expanded=true]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  };
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.gl');
    if (!b) return pop && !pop.contains(e.target) && close();
    const open = b.getAttribute('aria-expanded') === 'true';
    close();
    if (open) return;
    if (!pop) {
      pop = document.createElement('div');
      pop.className = 'pop';
      pop.id = 'glpop';
      pop.setAttribute('role', 'tooltip');
      document.body.append(pop);
    }
    const g = CA.glossary[+b.dataset.g],
      r = b.getBoundingClientRect();
    pop.innerHTML = `<b>${esc(g[0])}</b><p>${inl(g[1])}</p><a href="#glossary">Glossary</a>`;
    pop.hidden = false;
    const wdt = Math.min(340, innerWidth - 24);
    pop.style.width = wdt + 'px';
    pop.style.left = Math.max(12, Math.min(innerWidth - wdt - 12, r.left + scrollX)) + 'px';
    pop.style.top = r.bottom + scrollY + 8 + 'px';
    b.setAttribute('aria-expanded', 'true');
    b.setAttribute('aria-describedby', 'glpop');
  });
  document.addEventListener('keydown', e => e.key === 'Escape' && close());
  addEventListener('hashchange', close);
})();
