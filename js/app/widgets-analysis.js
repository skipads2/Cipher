/* Instruments for Module VI: the science of codebreaking. Synthetic targets only. */
(function () {
  const { w, h, $, $$, stat, stats, out, bars, hb, grid, AZ, svg, an, clean } = CA;
  const PT = (CA.PT =
    'The first duty of a codebreaker is patience. Most messages are dull, most guesses are wrong, and the pattern that matters is usually hidden in the traffic that nobody else could be bothered to read. When the pattern appears it seems obvious, and the long weeks before it are quickly forgotten by everyone except the person who sat through them.');
  const C = {
    sub: CA.enc('substitution', PT, { key: 'NIGHTWATCHES' }),
    vig: CA.enc('vigenere', PT, { key: 'RAVEN' }),
    caesar: CA.enc('caesar', PT, { shift: 11 }),
    col: CA.enc('columnar', PT, { key: 'GARDEN' }),
    pf: CA.enc('playfair', PT, { key: 'OBSERVATORY' }),
  };
  CA.samples = C;

  w('freq', {
    title: a => (a === 'compare' ? 'Before and after' : 'Letter frequencies'),
    fields: a => [
      ['t', 'Text', 'area', a === 'sub' ? C.sub : a === 'vig' ? C.vig : a === 'plain' ? PT : C.sub],
      ['s', 'Slide English by', 'range', 0, [0, 25]],
    ],
    run: v => {
      const c = an.counts(v.t),
        n = c.reduce((a, b) => a + b, 0);
      if (!n) return '<p class="note">Type some letters.</p>';
      return (
        bars(
          c.map(x => (x / n) * 100),
          [...AZ],
          {
            ref: AZ.split('').map((_, i) => an.EN[(i - v.s + 26) % 26]),
            names: ['This text', 'English, shifted'],
            fmt: x => x.toFixed(1) + '%',
            alt: 'Letter frequencies compared with English',
          },
        ) +
        stats(
          stat('Letters', n),
          stat('Index of coincidence', an.ic(v.t).toFixed(4)),
          stat(
            'Most common',
            c
              .map((x, i) => [x, AZ[i]])
              .sort((a, b) => b[0] - a[0])
              .slice(0, 5)
              .map(x => x[1])
              .join(' '),
          ),
        ) +
        '<p class="note">If one slide makes the blue bars match the gold ones, the cipher is a shift. If the bars are uneven but no slide fits, it is a general substitution. If they are flat, more than one alphabet is in play.</p>'
      );
    },
  });
  w('brute', {
    title: 'Try all twenty-five',
    fields: [['t', 'Ciphertext', 'wide', CA.enc('caesar', 'The meeting is moved to the boathouse', { shift: 17 })]],
    run: v => {
      const r = an.caesar(v.t),
        b = r.reduce((a, x) => (x.score > a.score ? x : a));
      return `<div class="scroll" style="max-height:360px" tabindex="0" role="region" aria-label="All 25 shifts"><table><tr><th>Shift</th><th>Reading</th><th>Score</th></tr>${r.map(x => `<tr class="${x === b ? 'hit' : ''}"><td>${x.shift}</td><td class="m">${h(x.text)}</td><td>${x.score.toFixed(2)}</td></tr>`).join('')}</table></div><p class="note">The computer cannot read. It adds up how common each run of four letters is in English and keeps the highest total.</p>`;
    },
  });
  w('ident', {
    title: 'Cipher identifier',
    fields: [['t', 'Unknown text', 'area', C.vig]],
    run: v => {
      const r = an.identify(v.t);
      return r.list.length
        ? hb(
            r.list.map((x, i) => [x.name, x.p, x.p + '%', !i]),
            { max: 100 },
          ) +
            r.list.map(x => `<p class="note"><b class="gold">${x.name}.</b> ${h(x.why)}</p>`).join('') +
            '<p class="note">Percentages are rule-of-thumb confidence, not measured probabilities.</p>'
        : '<p class="note">Not enough to go on. Give it at least a dozen letters.</p>';
    },
  });
  w('ngrams', {
    title: 'Digraphs, trigraphs and repeats',
    fields: [
      ['t', 'Text', 'area', C.sub],
      [
        'n',
        'Group size',
        'select',
        2,
        [
          [1, 'Single letters'],
          [2, 'Digraphs'],
          [3, 'Trigraphs'],
          [4, 'Quadgraphs'],
        ],
      ],
    ],
    run: v => {
      const g = an.ngrams(v.t, +v.n).slice(0, 16),
        E = {
          1: 'E T A O I N S H R',
          2: 'TH HE IN ER AN RE ON AT',
          3: 'THE AND ING HER ERE ENT THA',
          4: 'THAT THER WITH TION HERE',
        },
        d = {};
      const x = clean(v.t);
      for (let i = 1; i < x.length; i++) if (x[i] === x[i - 1]) d[x[i] + x[i]] = (d[x[i] + x[i]] || 0) + 1;
      return (
        hb(g.map(q => [`<span class="m">${q[0]}</span>`, q[1]])) +
        `<p class="note">In English expect: <b class="m">${E[v.n]}</b></p><p class="note">Doubled letters here: <span class="m">${
          Object.entries(d)
            .map(q => q[0] + '×' + q[1])
            .join('  ') || 'none'
        }</span>. English doubles L, S, E, O, T, F.</p>`
      );
    },
  });
  w('ic', {
    title: 'Index of coincidence by period',
    note: 'Cut the ciphertext into k columns and measure each. When k is right, every column is a plain shift and its unevenness returns.',
    fields: [['t', 'Ciphertext', 'area', C.vig]],
    run: v => {
      const ks = [...Array(20).keys()].map(i => i + 1),
        I = ks.map(k => an.periodIC(v.t, k));
      return (
        bars(I, ks, {
          max: 0.085,
          hi: i => I[i] > 0.058,
          fmt: x => x.toFixed(4),
          alt: 'Average index of coincidence for each column count',
        }) +
        stats(
          stat('Whole text', an.ic(v.t).toFixed(4)),
          stat('English', '0.0667'),
          stat('Random', '0.0385'),
          stat('Friedman estimate', isFinite(an.friedman(v.t)) ? an.friedman(v.t).toFixed(1) : '–'),
        ) +
        '<p class="note">Red bars pass 0.058. Multiples of the true period also light up, so take the smallest.</p>'
      );
    },
  });
  w('kasiski', {
    title: 'Kasiski examination',
    fields: [['t', 'Ciphertext', 'area', C.vig]],
    run: v => {
      const k = an.kasiski(v.t),
        f = Object.entries(k.factors)
          .map(([a, b]) => [+a, b])
          .slice(0, 14);
      return k.reps.length
        ? `<div class="scroll"><table><tr><th>Repeat</th><th>Positions</th><th>Distances</th></tr>${k.reps
            .slice(0, 9)
            .map(
              r =>
                `<tr><td class="m">${r.g}</td><td>${r.p.join(', ')}</td><td>${r.d.map(d => `${d} = ${CA.nt.factor(d).join('·')}`).join(', ')}</td></tr>`,
            )
            .join(
              '',
            )}</table></div><p class="note">How many distances each number divides (small numbers divide often by luck, so look for one that stands above its neighbours):</p>` +
            bars(
              f.map(x => x[1]),
              f.map(x => x[0]),
              {
                hi: i => i > 0 && f[i][1] >= 0.6 * Math.max(...f.map(q => q[1])) && f[i][0] > 2,
                fmt: x => x + ' of ' + k.total,
              },
            )
        : '<p class="note">No repeated trigraphs. Either the text is short or the cipher is not periodic.</p>';
    },
  });
  w('crib', {
    title: 'Crib dragging',
    note: 'Slide a word you expect along the ciphertext. At each place, subtract it to see what key would be needed. A readable fragment, or a repeat of the keyword, means you have hit.',
    fields: [
      ['t', 'Ciphertext', 'area', C.vig],
      ['c', 'Crib', 'text', 'CODEBREAKER'],
      [
        'm',
        'Cipher',
        'select',
        'vigenere',
        [
          ['vigenere', 'Vigenère'],
          ['beaufort', 'Beaufort'],
        ],
      ],
    ],
    run: v => {
      const r = an.crib(v.t, v.c, v.m);
      const per = k => {
        for (let p = 2; p <= k.length / 2 + 0.5; p++) if ([...k].every((c, i) => i < p || c === k[i - p])) return p;
        return 0;
      };
      r.forEach(x => (x.per = per(x.key)));
      const s = [...r].sort((a, b) => (b.per ? 9 : 0) - (a.per ? 9 : 0) || b.score - a.score).slice(0, 12);
      return `<table><tr><th>Position</th><th>Key needed</th><th>Verdict</th></tr>${s.map(x => `<tr class="${x.per ? 'hit' : ''}"><td>${x.i}</td><td class="m">${x.key}</td><td>${x.per ? `repeats every ${x.per}: ${x.key.slice(0, x.per)}` : ''}</td></tr>`).join('')}</table>`;
    },
  });
  w('solver', {
    title: a =>
      ({ hill: 'Hill climbing', anneal: 'Simulated annealing', genetic: 'Genetic algorithm' })[a] ||
      'Substitution solver',
    init(el, arg) {
      const M = ['hill', 'anneal', 'genetic'].includes(arg) ? arg : '';
      el.insertAdjacentHTML(
        'beforeend',
        `<label class="f w"><span>Ciphertext (simple substitution, 80 letters or more works best)</span><textarea data-t rows="4" spellcheck="false">${h(C.sub)}</textarea></label><div class="row">${M ? '' : `<label class="f"><span>Method</span><select data-m><option value="hill">Hill climbing</option><option value="anneal">Simulated annealing</option><option value="genetic">Genetic algorithm</option></select></label>`}<button class="b p" data-g>Solve</button><button class="b" data-x disabled>Stop</button></div><div data-o></div>`,
      );
      let job;
      const g = $('[data-g]', el),
        x = $('[data-x]', el),
        o = $('[data-o]', el);
      g.onclick = () => {
        if (clean($('[data-t]', el).value).length < 20) {
          o.innerHTML = '<p class="bad">Too short to score. Give it at least 20 letters.</p>';
          return;
        }
        g.disabled = true;
        x.disabled = false;
        job = CA.job(
          'mono',
          { text: $('[data-t]', el).value, method: M || $('[data-m]', el).value, seed: CA.fresh() },
          o,
          (r, fin) => {
            const H = r.hist,
              mn = Math.min(...H),
              mx = Math.max(...H);
            o.innerHTML =
              svg(
                '0 0 600 90',
                `<path d="M${H.map((v, i) => `${(i / Math.max(1, H.length - 1)) * 596 + 2} ${84 - ((v - mn) / (mx - mn || 1)) * 78}`).join('L')}" fill="none" stroke="#c28d24" stroke-width="2"/>`,
                'role="img" aria-label="Fitness over time"',
              ) +
              `<p class="note">Fitness over time: higher reads more like English.</p>` +
              stats(
                stat('Score per letter group', r.score.toFixed(3)),
                stat('Keys tried', r.evals.toLocaleString('en')),
                stat('Of', '4 × 10²⁶'),
              ) +
              out(fin ? r.spaced : r.text) +
              `<p class="m note">Cipher alphabet: ${r.key}</p>`;
          },
          () => {
            g.disabled = false;
            x.disabled = true;
          },
        );
      };
      x.onclick = () => {
        job && job.stop();
        g.disabled = false;
        x.disabled = true;
      };
    },
  });
  w('jobtool', {
    title: a =>
      ({
        columnar: 'Columnar transposition breaker',
        playfair: 'Playfair breaker',
        vigenere: 'Vigenère breaker',
        dictionary: 'Dictionary attack',
      })[a],
    note: a =>
      ({
        columnar: 'Tries every width up to 12 and climbs through column orders.',
        playfair: 'Simulated annealing over 25-letter squares. Give it 150 letters or more; it takes a few seconds.',
        vigenere: 'Every period up to 20, chi-squared on each column, then quadgram polish.',
        dictionary: 'Tries 14,000 English words as the keyword.',
      })[a],
    init(el, a) {
      const s = { columnar: C.col, playfair: C.pf, vigenere: C.vig, dictionary: C.vig }[a];
      el.insertAdjacentHTML(
        'beforeend',
        `<label class="f w"><span>Ciphertext</span><textarea data-t rows="4" spellcheck="false">${h(s)}</textarea></label><div class="row">${a === 'vigenere' ? '<label class="f"><span>Variant</span><select data-m><option value="vigenere">Vigenère</option><option value="beaufort">Beaufort</option></select></label>' : ''}<button class="b p" data-g>Attack</button><button class="b" data-x disabled>Stop</button></div><div data-o></div>`,
      );
      const g = $('[data-g]', el),
        x = $('[data-x]', el),
        o = $('[data-o]', el);
      let job;
      g.onclick = () => {
        const t = $('[data-t]', el).value;
        if (clean(t).length < 20) {
          o.innerHTML = '<p class="bad">At least 20 letters, please.</p>';
          return;
        }
        g.disabled = true;
        x.disabled = false;
        o.innerHTML = '<p class="note">Working…</p>';
        job = CA.job(
          a,
          {
            text: t,
            max: a === 'columnar' ? 12 : 20,
            mode: a === 'vigenere' ? $('[data-m]', el).value : 0,
            seed: CA.fresh(),
          },
          o,
          (r, fin) => {
            if (a === 'vigenere') {
              o.innerHTML =
                stats(stat('Key', r[0].key, 'gold'), stat('Period', r[0].k), stat('Score', r[0].score.toFixed(2))) +
                out(r[0].spaced) +
                `<p class="note">Runners-up: ${r
                  .slice(1, 5)
                  .map(q => `${q.key.slice(0, 20)} (${q.score.toFixed(2)})`)
                  .join(', ')}</p>`;
              return;
            }
            if (a === 'dictionary') {
              o.innerHTML = `<p>${r.tried.toLocaleString('en')} words tried.</p><table><tr><th>Key</th><th>Reading</th><th>Score</th></tr>${r.top.map((q, i) => `<tr class="${!i && q.score > -5 ? 'hit' : ''}"><td class="m">${q.key}</td><td class="m">${h(q.text.slice(0, 60))}</td><td>${q.score.toFixed(2)}</td></tr>`).join('')}</table>${r.top[0].score < -5 ? '<p class="note">Nothing reads as English. The key is not in the dictionary.</p>' : ''}`;
              return;
            }
            o.innerHTML =
              stats(
                a === 'columnar' ? stat('Width', r.width) : '',
                r.key
                  ? stat(
                      a === 'columnar' ? 'Column order' : 'Square',
                      `<span class="m" style="font-size:18px">${r.key}</span>`,
                    )
                  : '',
                stat('Score', r.score.toFixed(2), r.score > -4.7 ? 'good' : ''),
              ) + out((fin && r.spaced) || r.text);
          },
          () => {
            g.disabled = false;
            x.disabled = true;
          },
        );
      };
      x.onclick = () => {
        job && job.stop();
        g.disabled = false;
        x.disabled = true;
      };
    },
  });
  w('score', {
    title: 'How English is it?',
    fields: [['t', 'Text', 'wide', 'THE QUICK BROWN FOX']],
    run: v => {
      const x = clean(v.t);
      if (x.length < 4) return '<p class="note">Four letters or more.</p>';
      const s = an.score(x),
        q = [];
      for (let i = 0; i + 4 <= x.length && i < 24; i++) q.push([x.slice(i, i + 4), an.score(x.slice(i, i + 4))]);
      return (
        stats(
          stat('Average log₁₀ probability', s.toFixed(2), s > -4.7 ? 'good' : s > -5.6 ? 'gold' : 'bad'),
          stat('Verdict', s > -4.7 ? 'English' : s > -5.6 ? 'Partly right' : 'Noise'),
        ) +
        hb(
          q.slice(0, 14).map(([g, p]) => [`<span class="m">${g}</span>`, 9.1 + p, p.toFixed(1), p < -7]),
          { max: 6.5 },
        ) +
        '<p class="note">Each bar is one run of four letters: the longer, the commoner. Try a jumbled version of the same letters.</p>'
      );
    },
  });
  w('pattern', {
    title: 'Word-pattern search',
    note: 'Enter an enciphered word. The shape of its repeats is the same in plaintext, so the list is short.',
    fields: [['t', 'Cipher word', 'text', 'XQQTJV']],
    run: v => {
      const t = clean(v.t),
        m = an.matchPattern(t);
      return (
        `<p>Pattern <b class="m gold">${an.pattern(t)}</b>: ${m.length} word${m.length === 1 ? '' : 's'} fit.</p>` +
        out(m.slice(0, 60).join('  ') || 'none in the list')
      );
    },
  });
  w('chi', {
    title: 'Chi-squared, term by term',
    fields: [
      [
        't',
        'Caesar ciphertext',
        'wide',
        CA.enc('caesar', 'Remember that the statistics speak only on average', { shift: 6 }),
      ],
      ['s', 'Try shift', 'range', 6, [0, 25]],
    ],
    run: v => {
      const all = an.caesar(v.t),
        m = Math.min(...all.map(x => x.chi));
      return (
        out(all[v.s].text) +
        stats(
          stat('χ² at this shift', all[v.s].chi.toFixed(0), all[v.s].chi === m ? 'good' : ''),
          stat('Lowest of all 26', m.toFixed(0)),
        ) +
        bars(
          all.map(x => Math.min(x.chi, 900)),
          [...Array(26).keys()],
          { hi: i => i === v.s, fmt: x => (x >= 900 ? 'over 900' : x.toFixed(0)) },
        ) +
        '<p class="note">Low means close to English. Bars are capped at 900: one stray Z or Q adds a great deal.</p>'
      );
    },
  });
  w('models', {
    title: 'Attack models',
    note: 'Each step down gives the attacker more. A modern cipher must hold at the bottom.',
    init(el) {
      const M = [
        [
          'Ciphertext only',
          'Intercepts and nothing else.',
          'Radio traffic pulled from the air in 1940.',
          'Caesar, substitution, Vigenère all fall here.',
        ],
        [
          'Known plaintext',
          'Some matching plaintext and ciphertext.',
          'A weather report sent in both a broken and an unbroken cipher.',
          'Hill falls to n pairs of blocks and a matrix inverse.',
        ],
        [
          'Chosen plaintext',
          'You may have messages of your choice encrypted.',
          '“Gardening”: the RAF laid mines in a chosen grid square so that the Germans would report it.',
          'Encrypt AAAA… with Vigenère and the key appears.',
        ],
        [
          'Chosen ciphertext',
          'You may have ciphertexts of your choice decrypted, except the target.',
          'A web server that answers differently to bad padding.',
          'Textbook RSA falls at once, because (m·r)ᵉ = mᵉ·rᵉ.',
        ],
      ];
      let i = 0;
      el.insertAdjacentHTML(
        'beforeend',
        `<div class="tabs">${M.map((m, j) => `<button class="b s" data-i="${j}">${m[0]}</button>`).join('')}</div><div data-o></div>`,
      );
      const d = () => {
        $$('[data-i]', el).forEach((b, j) => b.classList.toggle('on', i === j));
        const m = M[i];
        $('[data-o]', el).innerHTML =
          `<div class="hb"><div><span>Attacker’s power</span><i><b style="width:${(i + 1) * 25}%"></b></i><span>${i + 1} of 4</span></div></div><p style="margin-top:12px"><b class="gold">Has:</b> ${m[1]}</p><p><b class="gold">In history:</b> ${m[2]}</p><p><b class="gold">What it breaks:</b> ${m[3]}</p>`;
      };
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-i]');
        if (b) {
          i = +b.dataset.i;
          d();
        }
      });
      d();
    },
  });
  w('ddt', {
    title: 'Difference table of a 4-bit S-box',
    fields: [['a', 'Input difference', 'range', 11, [1, 15]]],
    run: v => {
      const T = CA.spn.ddt(),
        H = '0123456789ABCDEF';
      return (
        grid({ rows: [...H], cols: [...H], cells: T }, [...T[v.a].map((x, i) => [v.a, i, x >= 6 ? 'b' : 'a'])]) +
        `<p class="note">Row = input difference, column = output difference, entry = how many of 16 inputs give it. A perfect S-box would be flat, but entries must be even. For ${H[v.a]} the best output is ${H[T[v.a].indexOf(Math.max(...T[v.a]))]} with probability ${Math.max(...T[v.a])}/16.</p>`
      );
    },
  });
  w('lat', {
    title: 'Linear approximation table',
    fields: [['a', 'Input mask', 'range', 11, [1, 15]]],
    run: v => {
      const T = CA.spn.lat(),
        H = '0123456789ABCDEF',
        b = Math.max(...T[v.a].map(Math.abs));
      return (
        grid(
          { rows: [...H], cols: [...H], cells: T },
          T[v.a].map((x, i) => [v.a, i, Math.abs(x) === b ? 'b' : 'a']),
        ) +
        `<p class="note">Entry = matches minus 8. Zero means the approximation holds half the time and is useless. For mask ${H[v.a]} the best bias is ${b}/16.</p>`
      );
    },
  });
  const spnW = (n, t, def, f, noteT) =>
    w(n, {
      title: t,
      note: noteT,
      init(el) {
        el.insertAdjacentHTML(
          'beforeend',
          `<div class="row"><label class="f"><span>${def[0]}: <b class="m gold" data-l>${def[1]}</b></span><input type="range" min="${def[2]}" max="${def[3]}" step="${def[2]}" value="${def[1]}" data-n></label><button class="b p" data-g>Attack a new random key</button></div><div data-o></div>`,
        );
        const N = $('[data-n]', el);
        N.oninput = () => ($('[data-l]', el).textContent = N.value);
        $('[data-g]', el).onclick = e => {
          const b = e.target,
            o = $('[data-o]', el);
          b.disabled = true;
          o.innerHTML = '<p class="note">Encrypting and counting…</p>';
          CA.job(
            n,
            { seed: CA.fresh(), pairs: +N.value, texts: +N.value },
            o,
            r => {
              const x = q => q.toString(16).toUpperCase().padStart(2, 0);
              o.innerHTML =
                svg(
                  '0 0 640 120',
                  r.counts
                    .map(
                      (c, i) =>
                        `<rect x="${i * 2.5}" y="${110 - (c / Math.max(...r.counts)) * 104}" width="2" height="${(c / Math.max(...r.counts)) * 104}" fill="${i === r.truth ? '#d9595f' : '#c28d24'}"/>`,
                    )
                    .join(''),
                  'role="img" aria-label="Score of each of 256 partial keys"',
                ) +
                `<p class="note">256 candidate values for eight bits of the last round key. The true one is red.</p>` +
                stats(
                  stat('Highest candidate', x(r.best), r.best === r.truth ? 'good' : 'bad'),
                  stat('True value', x(r.truth)),
                  stat(r.best === r.truth ? 'Recovered' : 'Missed', r.best === r.truth ? 'Yes' : 'Try more data'),
                );
            },
            () => (b.disabled = false),
          );
        };
        $('[data-g]', el).click();
      },
    });
  spnW(
    'differential',
    'Differential attack on a four-round toy cipher',
    ['Chosen pairs', 4000, 500, 10000],
    0,
    'A 16-bit teaching cipher, never used for real data. Pairs differing by 0B00 are encrypted; the right partial key makes the predicted difference appear most often.',
  );
  spnW(
    'linear',
    'Linear attack on the same toy cipher',
    ['Known plaintexts', 20000, 2000, 60000],
    0,
    'Same cipher, but the plaintexts are merely known. Count how often one linear equation holds under each key guess and look for the largest bias.',
  );
  w('timing', {
    title: 'A password checker that talks too much',
    note: 'This toy checker compares letter by letter and stops at the first mistake. It never says which letter was wrong. It does not need to.',
    init(el, a, self) {
      let sec = 'ORION',
        known = '';
      el.insertAdjacentHTML(
        'beforeend',
        `<div class="row"><label class="f"><span>Checker</span><select data-c><option value="0">Stops at first mismatch</option><option value="1">Constant time</option></select></label><button class="b p" data-g>Time all 26 next letters</button><button class="b s" data-r>New secret</button></div><p>Recovered so far: <b class="m gold" data-k>_____</b></p><div data-o></div>`,
      );
      const W = 'ORION EMBER QUILL NORTH VAULT CEDAR'.split(' '),
        r = CA.rng(CA.fresh());
      const show = () => ($('[data-k]', el).textContent = known.padEnd(5, '_'));
      $('[data-g]', el).onclick = () => {
        if (known.length === 5) return;
        const ct = +$('[data-c]', el).value,
          T = [...AZ].map(c => {
            const g = (known + c).padEnd(5, '?');
            let s = 0;
            for (let k = 0; k < 40; k++) {
              let n = 0;
              for (let i = 0; i < 5; i++) {
                n++;
                if (!ct && g[i] !== sec[i]) break;
              }
              if (!ct && g === sec) n++;
              s += n * 100 + 60 * Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r());
            }
            return s / 40;
          }),
          m = Math.max(...T),
          b = T.indexOf(m),
          sorted = [...T].sort((a, b) => b - a),
          clear = sorted[0] - sorted[1] > 45;
        $('[data-o]', el).innerHTML =
          bars(
            T.map(x => Math.max(0, x)),
            [...AZ],
            { hi: i => i === b && clear, fmt: x => x.toFixed(0) + ' ns (simulated)' },
          ) +
          `<p class="note">${clear ? `${AZ[b]} took longer: the checker got one letter further.` : ct ? 'No letter stands out. The checker always does the same work.' : 'No clear winner. Measure again.'}</p>`;
        if (clear) known += AZ[b];
        show();
        if (known === sec)
          $('[data-o]', el).insertAdjacentHTML(
            'beforeend',
            '<p class="good">Password recovered in 5 × 26 guesses instead of 26⁵ = 11,881,376.</p>',
          );
      };
      $('[data-r]', el).onclick = () => {
        sec = W[Math.floor(r() * W.length)];
        known = '';
        show();
        $('[data-o]', el).innerHTML = '';
      };
    },
  });
  w('power', {
    title: 'Reading a private key from a power trace',
    note: 'RSA by square-and-multiply: every key bit costs a squaring, and a 1 costs a multiplication as well. On an unprotected chip the two look different on an oscilloscope. Simulated trace.',
    fields: [
      ['d', 'Secret exponent (toy)', 'int', 181, [2, 4095]],
      [
        'c',
        'Countermeasure',
        'select',
        0,
        [
          [0, 'None'],
          [1, 'Always multiply (discard if not needed)'],
        ],
      ],
    ],
    run: v => {
      const b = v.d.toString(2),
        r = CA.rng(v.d);
      let x = 4,
        P = [[0, 80]],
        L = '';
      [...b].forEach((q, i) => {
        const op = (H, w, l) => {
          L += `<text x="${x + w / 2}" y="96" text-anchor="middle" font-size="12" fill="#a5b0c2" font-family="Barlow Condensed">${l}</text>`;
          for (let k = 0; k <= w; k += 2) P.push([x + k, 80 - (k < 3 || k > w - 3 ? 0 : H) + r() * 6]);
          x += w + 5;
        };
        op(34, 14, 'S');
        if (q === '1' || +v.c) op(62, 22, 'M');
      });
      return `<div class="scroll">${svg(`0 0 ${Math.max(300, x)} 100`, `<path d="M${P.map(p => p.join(' ')).join('L')}" fill="none" stroke="#c28d24" stroke-width="1.6"/>` + L, `style="min-width:${Math.min(x, 700)}px" role="img" aria-label="Simulated power trace"`)}</div><p>${+v.c ? 'Every bit now looks the same: S M, S M, S M. Slower, but silent.' : `Read it off: S M is 1, S alone is 0. <b class="m gold">${b}</b> = ${v.d}`}</p>`;
    },
  });
  w('fault', {
    title: 'One glitch gives up the primes',
    note: 'RSA signing with the Chinese remainder shortcut computes half the answer mod p and half mod q. If a voltage glitch spoils one half, a single gcd factors n. Toy numbers.',
    fields: [
      ['m', 'Message', 'int', 1234, [2, 9000]],
      ['g', 'Glitch the q half', 'check', true],
    ],
    run: v => {
      const N = CA.nt,
        p = 101n,
        q = 113n,
        n = p * q,
        e = 3n,
        d = N.inv(e, (p - 1n) * (q - 1n)),
        m = BigInt(v.m) % n,
        sp = N.pow(m, d % (p - 1n), p);
      let sq = N.pow(m, d % (q - 1n), q);
      if (v.g) sq = (sq + 5n) % q;
      const s = N.crt([sp, sq], [p, q]),
        chk = N.pow(s, e, n),
        g = N.gcd(N.mod(chk - m, n), n);
      return `<p class="m">n = ${n}, e = ${e}, m = ${m}<br>s mod p = ${sp}, s mod q = ${sq}${v.g ? ' <b class="bad">(glitched)</b>' : ''}<br>s = ${s}, sᵉ mod n = ${chk} ${chk === m ? '<b class="good">= m, valid</b>' : '<b class="bad">≠ m</b>'}<br>gcd(sᵉ − m, n) = <b class="gold">${g}</b></p><p class="note">${g === n || g === 0n ? 'A correct signature gives nothing away.' : `${g} is a prime factor of n. The whole key is lost. The defence is one line: verify the signature before releasing it.`}</p>`;
    },
  });
  w('mitm', {
    title: 'Meet in the middle',
    note: 'A toy block cipher with 12-bit keys, used twice. Two keys should mean 2²⁴ = 16,777,216 tries. Count what it really takes.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        '<div class="row"><label class="f"><span>First key (0–4095)</span><input type="number" value="1234" min="0" max="4095" data-a></label><label class="f"><span>Second key</span><input type="number" value="3210" min="0" max="4095" data-b></label><button class="b p" data-g>Attack</button></div><div data-o></div>',
      );
      $('[data-g]', el).onclick = () => {
        const o = $('[data-o]', el),
          c = q => Math.max(0, Math.min(4095, +$(q, el).value | 0));
        CA.job(
          'mitm',
          { k1: c('[data-a]'), k2: c('[data-b]') },
          o,
          r =>
            (o.innerHTML =
              stats(
                stat('Cipher operations', r.ops.toLocaleString('en')),
                stat('Exhaustive search', '16,777,216'),
                stat('Candidates after one block', r.cand),
                stat('After three', r.ok.length),
              ) +
              `<p>Recovered: <b class="m gold">${r.ok.map(k => k.join(' and ')).join('; ')}</b></p><p class="note">Encrypt forward from the plaintext under all 4,096 first keys and store the results. Decrypt backward from the ciphertext under all 4,096 second keys and look for a match. Memory replaces time, and the second key adds one bit of security instead of twelve.</p>`),
        );
      };
      $('[data-g]', el).click();
    },
  });
  w('fitness', {
    title: 'Why hill climbers get stuck',
    note: 'A landscape of keys: height is fitness. The climber only goes up. The annealer sometimes accepts a step down, less often as it cools.',
    init(el) {
      const f = x =>
        0.55 * Math.exp(-(((x - 22) / 9) ** 2)) +
        0.7 * Math.exp(-(((x - 48) / 8) ** 2)) +
        Math.exp(-(((x - 82) / 7) ** 2)) +
        0.04 * Math.sin(x);
      el.insertAdjacentHTML(
        'beforeend',
        '<div data-v></div><div class="row"><button class="b p" data-m="0">Climb</button><button class="b" data-m="1">Anneal</button></div><p class="note" data-n>Both start at the same random key.</p>',
      );
      const P = [...Array(101).keys()].map(x => `${x * 6} ${150 - f(x) * 130}`).join('L');
      const d = (x, c) =>
        ($('[data-v]', el).innerHTML = svg(
          '0 0 600 160',
          `<path d="M0 160L${P}L600 160z" fill="#1d3a4a"/><path d="M${P}" fill="none" stroke="#86c7ae" stroke-width="2"/><circle cx="${x * 6}" cy="${150 - f(x) * 130 - 8}" r="8" fill="${c || '#c28d24'}"/><text x="492" y="12" fill="#cfae69" font-size="15" text-anchor="middle" font-family="Barlow Condensed">true key</text>`,
        ));
      d(12);
      let t;
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-m]');
        if (!b) return;
        clearInterval(t);
        const an = +b.dataset.m,
          r = CA.rng(CA.fresh());
        let x = 8 + r() * 50,
          i = 0;
        t = setInterval(() => {
          if (!el.isConnected) return clearInterval(t);
          const T = an ? 0.42 * (1 - i / 260) : 0,
            y = Math.max(0, Math.min(100, x + (r() - 0.5) * (an ? 14 : 4)));
          if (f(y) > f(x) || (an && r() < Math.exp((f(y) - f(x)) / Math.max(0.001, T * 0.5)))) x = y;
          d(x);
          if (++i > (an ? 260 : 120)) {
            clearInterval(t);
            $('[data-n]', el).textContent =
              x > 72
                ? 'Reached the true key.'
                : 'Stuck on a lower hill: every small change makes things worse. Real solvers restart from many random keys.';
          }
        }, 25);
      });
    },
  });
  w('breed', {
    title: 'Crossover on keys',
    note: 'Two parent alphabets. The child takes some positions from one and fills the rest in the order they appear in the other, so it stays a valid key.',
    buttons: { 'Breed again': s => (s.st.n = CA.fresh()) },
    run: (v, s) => {
      const r = CA.rng(s.st.n || 7),
        a = CA.shuffle([...AZ], r),
        b = CA.shuffle([...AZ], r),
        pick = [...AZ].map(() => r() < 0.5),
        u = new Set(a.filter((_, i) => pick[i])),
        rest = b.filter(x => !u.has(x)),
        c = a.map((x, i) => (pick[i] ? x : rest.shift())),
        i = Math.floor(r() * 26),
        j = Math.floor(r() * 26);
      [c[i], c[j]] = [c[j], c[i]];
      return (
        grid({ rows: ['parent A', 'parent B', 'child'], cells: [a, b, c] }, [
          ...pick.map((p, k) => [p ? 0 : 1, k, 'a']),
          [2, i, 'c'],
          [2, j, 'c'],
        ]) +
        '<p class="note">Red marks a random mutation: two letters swapped. Fit children survive to breed again.</p>'
      );
    },
  });
})();
