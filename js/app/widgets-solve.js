/* The automatic solver and the breakers added with it. The work runs in a worker (see CA.work). */
(function () {
  const { w, h, $, stat, stats, out } = CA,
    clean = CA.clean;
  const SAMPLES = {
    'An unknown intercept': CA.enc('autokey', CA.PT, { key: 'HARBOUR' }),
    'Something encoded twice': CA.codes.base64.enc(
      CA.enc('vigenere', 'The package is under the third bench on the north platform', { key: 'MOON' }),
    ),
    'A short transposition': CA.enc('columnar', 'Send more ammunition to the bridge before the river rises', {
      key: 'LANTERN',
    }),
    'A grid of digits': CA.enc('polybius', 'Signal fires on every hill tonight', { key: 'TORCH' }),
  };
  const VERDICT = {
    solved: ['Solved', 'good', 'This reads as English and the text is long enough for the reading to be trusted.'],
    possible: [
      'Possible',
      'gold',
      'This partly reads as English. Either the attack nearly worked, or the text is too short to rule out other keys: check it by eye.',
    ],
    no: ['Not solved', 'bad', 'None of the attacks produced English.'],
  };
  /* Links that carry a ciphertext: #solve-<base64url>. Nothing leaves the browser: the text is only in the address. */
  CA.solveLink = t => {
    const b = CA.b64(CA.utf8(t)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return location.href.split('#')[0] + '#solve-' + b;
  };
  CA.solveUnlink = s => {
    try {
      return CA.from8(CA.unb64(s.replace(/-/g, '+').replace(/_/g, '/')));
    } catch (e) {
      return '';
    }
  };

  /* How the plan was chosen, in plain words: the same numbers the solver used. */
  const why = r => {
    const x = clean(r.input || ''),
      n = x.length;
    if (n < 12) return '';
    const ic = CA.an.ic(x),
      chi = CA.an.chi(CA.an.counts(x), n) / n,
      noJ = !x.includes('J'),
      pairs = n % 2 === 0 && noJ && !(x.match(/../g) || []).some(p => p[0] === p[1]),
      rows = [
        [
          'Index of coincidence',
          ic.toFixed(3),
          ic > 0.055
            ? 'Close to English (0.066): letters were moved, or each replaced by one other. Polyalphabetic ciphers are unlikely.'
            : ic > 0.045
              ? 'Between English and random: a polyalphabetic cipher with a short key, or a digraphic one such as Playfair.'
              : 'Near random (0.038): a long key, many alphabets, or a modern cipher.',
        ],
        [
          'Distance from English counts',
          chi.toFixed(2),
          chi < 0.5
            ? 'The letters themselves are English letters: most likely a transposition, so the plan tries rearrangements first.'
            : 'The letters have been renamed: some substitution is at work.',
        ],
        [
          'Letters',
          n,
          n < 60
            ? 'Short. Few attacks can be trusted below about 60 letters.'
            : n < 200
              ? 'Enough for most classical attacks.'
              : 'Plenty.',
        ],
        ...(pairs
          ? [
              [
                'Even length, no J, no doubled pair',
                'yes',
                'The fingerprint of Playfair, which drops J and splits doubled letters.',
              ],
            ]
          : []),
      ];
    return `<details class="why"><summary>How it chose what to try</summary><table>${rows.map(r => `<tr><th>${r[0]}</th><td class="m">${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table><p class="note">Learn to read these yourself in <a href="#lesson-recognise">Recognising cipher families</a> and <a href="#lesson-ic">The index of coincidence</a>.</p></details>`;
  };
  w('auto', {
    init(el, arg) {
      const start = arg ? CA.solveUnlink(arg) : CA.store.s.tools.auto || Object.values(SAMPLES)[0];
      el.innerHTML = `<header><h2 class="h4">Solve it for me</h2></header><p class="note">Paste anything: an encoding, a classical cipher, or both. The solver strips encodings first, looks at the statistics, then runs the attacks most likely to work, cheapest first. It works on English plaintext.</p><label class="f w"><span>Ciphertext</span><textarea data-t rows="5" spellcheck="false">${h(start)}</textarea></label><div class="row"><button class="b p" data-g>Solve</button><button class="b" data-x disabled>Stop</button><button class="b s" data-l>Copy a link to this ciphertext</button><label class="f"><span>Or try</span><select data-s><option value="">a sample…</option>${Object.keys(
        SAMPLES,
      )
        .map(k => `<option>${h(k)}</option>`)
        .join('')}</select></label></div><div data-o aria-live="polite"></div>`;
      const T = $('[data-t]', el),
        o = $('[data-o]', el),
        g = $('[data-g]', el),
        x = $('[data-x]', el);
      let job;
      const draw = (r, fin) => {
        const b = r.best,
          v = b && VERDICT[b.verdict];
        o.innerHTML =
          (r.layers.length
            ? `<p class="note">Encoding removed: ${r.layers.map(l => `<b class="gold">${h(l.name)}</b>`).join(' then ')}.</p>`
            : '') +
          (b
            ? `<div class="verdict ${v[1]}"><b>${v[0]}</b>${h(b.name)}${b.keyText ? ` <span class="m">· key ${h(b.keyText.slice(0, 60))}</span>` : ''}</div>${out(b.spaced)}<p class="note">${v[2]}${
                b.verdict !== 'no' && b.n < b.unicity * 2.5
                  ? ` With ${b.n} letters and a key this large, about ${b.unicity} letters are needed before only one reading makes sense.`
                  : ''
              }</p>${stats(stat('English score', b.score.toFixed(2), b.score > -4.75 ? 'good' : ''), stat('Letters in real words', Math.round(b.words * 100) + '%'), stat('Letters', b.n))}${
                b.lesson && CA.lessonById[b.lesson]
                  ? `<p><a href="#lesson-${b.lesson}">How ${h(b.name)} works, and why it fell</a></p>`
                  : ''
              }`
            : '') +
          why(r) +
          `<details ${fin ? '' : 'open'}><summary>What was tried (${r.log.length} of ${r.plan.length})</summary><ol class="steps">${r.log
            .map(
              e =>
                `<li class="${e.state}"><span>${h(e.name)}</span><small>${
                  e.state === 'running'
                    ? 'working…'
                    : e.note
                      ? h(e.note)
                      : e.score !== undefined
                        ? `${VERDICT[e.state][0].toLowerCase()} · score ${e.score.toFixed(2)}`
                        : 'no result'
                }</small></li>`,
            )
            .join('')}${r.plan
            .slice(r.log.length)
            .map(n => `<li class="wait"><span>${h(n)}</span><small>${fin ? 'not needed' : 'waiting'}</small></li>`)
            .join('')}</ol></details>`;
      };
      g.onclick = () => {
        const t = T.value.trim();
        if (!t) return;
        CA.store.s.tools.auto = t.slice(0, 20000);
        CA.store.save();
        g.disabled = true;
        x.disabled = false;
        o.innerHTML = '<p class="note">Looking at the text…</p>';
        job = CA.job('auto', { text: t }, o, draw, r => {
          g.disabled = false;
          x.disabled = true;
          if (r && r.best && r.best.verdict === 'solved') CA.store.xp(0);
        });
      };
      x.onclick = () => {
        job && job.stop();
        g.disabled = false;
        x.disabled = true;
        o.insertAdjacentHTML('afterbegin', '<p class="note">Stopped.</p>');
      };
      $('[data-l]', el).onclick = e => CA.copy(CA.solveLink(T.value.trim()), e.target);
      $('[data-s]', el).onchange = e => {
        if (SAMPLES[e.target.value]) T.value = SAMPLES[e.target.value];
        e.target.value = '';
      };
      if (arg) g.click();
    },
  });

  /* Breakers that each run one job and show its key */
  const BR = {
    autokey: [
      'Autokey breaker',
      'Tries primers of 1 to 14 letters. Each primer letter fixes a whole chain of plaintext, so the letters are found one at a time.',
      'autokey',
      { key: 'HARBOUR' },
    ],
    hill: [
      'Hill breaker',
      'Each row of the inverse matrix makes its own share of the letters, so the 17,576 possible rows of a 3 × 3 key are judged one at a time instead of 5 × 10¹² whole matrices.',
      'hill',
      { key: 'GYBNQKURP' },
    ],
    bifid: [
      'Bifid breaker',
      'Guesses the period from repeated letter pairs, then anneals the square. A few seconds; 150 letters or more.',
      'bifid',
      { key: 'LANTERN', period: 7 },
    ],
    adfgvx: [
      'ADFGX and ADFGVX breaker',
      'Tries every column order up to 8 columns. The right one turns the pairs back into an uneven, English-like alphabet, which is then solved as a substitution.',
      'adfgvx',
      {},
    ],
    nihilist: [
      'Nihilist breaker',
      'For each key length, only a few key numbers leave every digit between 1 and 5. What is left is a substitution.',
      'nihilist',
      {},
    ],
  };
  w('breaker', {
    title: a => BR[a][0],
    note: a => BR[a][1],
    init(el, a) {
      const [, , cipher, key] = BR[a],
        src = CA.enc(cipher, ['hill', 'bifid'].includes(cipher) ? clean(CA.PT) : CA.PT, key);
      el.insertAdjacentHTML(
        'beforeend',
        `<label class="f w"><span>Ciphertext</span><textarea data-t rows="4" spellcheck="false">${h(src)}</textarea></label><div class="row"><button class="b p" data-g>Attack</button><button class="b" data-x disabled>Stop</button></div><div data-o aria-live="polite"></div>`,
      );
      const g = $('[data-g]', el),
        x = $('[data-x]', el),
        o = $('[data-o]', el);
      let job;
      g.onclick = () => {
        g.disabled = true;
        x.disabled = false;
        o.innerHTML = '<p class="note">Working…</p>';
        job = CA.job(
          a,
          { text: $('[data-t]', el).value, seed: CA.fresh() },
          o,
          (r, fin) => {
            const b = Array.isArray(r) ? r[0] : r;
            if (!b.text) return (o.innerHTML = `<p class="note">${h(b.note || 'Working…')}</p>`);
            const j = CA.an.judge(b.text);
            o.innerHTML =
              stats(
                b.period ? stat('Period', b.period) : '',
                b.k ? stat('Primer length', b.k) : '',
                b.width ? stat('Columns', b.width) : '',
                stat('Key', `<span class="m" style="font-size:18px">${h(b.key)}</span>`, 'gold'),
                stat('Score', b.score.toFixed(2), j.verdict === 'solved' ? 'good' : ''),
              ) + out(fin && b.spaced ? b.spaced : b.text);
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

  w('enigmabreak', {
    title: 'Enigma breaker, ciphertext only',
    note: 'No crib, no menu. Every rotor order and start position is scored by how uneven the output is; the best are given plugboard cables one pair at a time. About 20 seconds. Reliable with 300 letters or more and up to six plugboard pairs. With the full wartime ten pairs this simple method needs far more text, which is why Bletchley Park relied on cribs and the Bombe.',
    init(el) {
      const pt = clean(CA.PT),
        cfg = { rotors: ['II', 'V', 'III'], rings: 'ADL', pos: 'QEW', reflector: 'B', plugs: 'AT BX CV DG' },
        R = ['I', 'II', 'III', 'IV', 'V'];
      el.insertAdjacentHTML(
        'beforeend',
        `<label class="f w"><span>Ciphertext (enciphered here with II V III, rings ADL, start QEW, plugs AT BX CV DG)</span><textarea data-t rows="4" spellcheck="false">${CA.group(CA.enigmaRun(cfg, pt))}</textarea></label><div class="row"><label class="f"><span>Rotor order</span><select data-r><option value="">Unknown: try all 60</option>${R.flatMap(
          a => R.flatMap(b => R.map(c => [a, b, c])),
        )
          .filter(o => new Set(o).size === 3)
          .map(o => `<option>${o.join(' ')}</option>`)
          .join(
            '',
          )}</select></label><label class="f"><span>Reflector</span><select data-u><option>B</option><option>C</option></select></label><button class="b p" data-g>Break it</button><button class="b" data-x disabled>Stop</button></div><div data-o aria-live="polite"></div>`,
      );
      const g = $('[data-g]', el),
        x = $('[data-x]', el),
        o = $('[data-o]', el);
      let job;
      g.onclick = () => {
        const order = $('[data-r]', el).value;
        g.disabled = true;
        x.disabled = false;
        job = CA.job(
          'enigmaBreak',
          {
            text: $('[data-t]', el).value,
            order: order ? order.split(' ') : undefined,
            reflector: $('[data-u]', el).value,
          },
          o,
          (r, fin) => {
            o.innerHTML =
              `<div class="meter"><b style="width:${Math.round((fin ? 1 : r.done || 0) * 100)}%"></b></div><p class="note">${fin ? 'Finished.' : h(r.stage || '')}</p>` +
              (r.text
                ? stats(
                    stat('Rotors', r.rotors.join(' ')),
                    stat('Rings', r.rings),
                    stat('Start', r.pos),
                    stat('Plugs', `<span class="m" style="font-size:18px">${r.plugs || 'none'}</span>`),
                    stat('Score', r.score.toFixed(2), r.score > -4.7 ? 'good' : ''),
                  ) +
                  out(fin ? r.spaced : r.text) +
                  '<p class="note">Rings and start positions are found only up to an equivalent pair: a different ring with a matching start gives the same text.</p>'
                : '');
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
})();
