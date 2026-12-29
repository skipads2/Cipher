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
      `<section class="blk"><h2>Walk through a break</h2><div class="cards"><a class="card" href="#games-walk-sub"><h3>Break a substitution with me</h3><p>Five deductions, from a letter count to the whole message.</p></a><a class="card" href="#games-walk-vig"><h3>Break a Vigenère with me</h3><p>Kasiski, Friedman and chi-squared, the way it was done in 1863.</p></a><a class="card" href="#games-build"><h3>Build a cipher</h3><p>Stack simple steps, then watch the solver attack your design.</p></a><a class="card" href="#games-craft"><h3>Make a paper cipher wheel</h3><p>Print, cut and pin: a Caesar wheel for the kitchen table.</p></a></div></section>`;
  };
  const extra = {
    'walk-sub': ['Break a substitution with me', 'walk', 'sub'],
    'walk-vig': ['Break a Vigenère with me', 'walk', 'vig'],
    build: ['Build a cipher', 'pipeline', ''],
    craft: ['Make a paper cipher wheel', 'craft', ''],
  };
  const R0 = R.games;
  R.games = id => {
    if (extra[id]) {
      const [t, w, a] = extra[id];
      main().innerHTML = `<p><a href="#games">← Games room</a></p><h1>${t}</h1>` + app(w, a);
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
  const dayN = () => Math.floor(Date.now() / 864e5);
  CA.kit.homeExtras = () => {
    const F = CA.facts || [],
      G = CA.glossary || [];
    if (!F.length) return '';
    const f = F[dayN() % F.length],
      g = G.length ? G[(dayN() * 7) % G.length] : null;
    return `<section class="blk"><div class="two"><div class="fact"><h2>Did you know?</h2><p data-fact>${esc(f[0])}</p><p><a href="#${f[1]}" data-fl>Read more</a> · <button class="b s" data-fn>Another</button></p></div>${
      g
        ? `<div class="fact"><h2>Word of the day</h2><p><b class="gold">${esc(g[0])}</b></p><p>${inl(g[1])}</p><p><a href="#revision">Practise the glossary</a></p></div>`
        : ''
    }</div></section><section class="blk"><h2>Play</h2><div class="cards">${CA.GAMES ? '' : ''}${[
      ['games-cryptogram', 'Cryptogram', 'A famous quotation, letter by letter.'],
      ['games-morse', 'Morse by ear', 'Two letters to start. Can you reach forty?'],
      ['games-lightning', 'Lightning round', 'Sixty seconds of questions.'],
      ['games', 'All the games', 'Eight games and four guided breaks.'],
    ]
      .map(c => `<a class="card" href="#${c[0]}"><h3>${c[1]}</h3><p>${c[2]}</p></a>`)
      .join('')}</div></section>`;
  };
  CA.kit.homeBind = () => {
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
