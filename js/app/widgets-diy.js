/* Do it yourself: a hands-on exercise for every cipher and every code.
   Ciphers (widget diy:<id>): 1 encipher a word step by step, checked at each step against the cipher's own trace;
   2 decipher a word; 3 break one, by turning the key yourself where the keyspace is small, or by the method
   that breaks it. Codes (widget diycode:<id>): encode a word symbol by symbol with a reference card, then decode.
   Progress is kept in S.s.diy = { id: { e, d, b } } (optional, so older saves load unchanged). */
(function () {
  const { w, h, $, $$, out } = CA,
    clean = CA.clean,
    AZ = [...CA.AZ],
    S = () => CA.store,
    pick = a => a[Math.floor(Math.random() * a.length)],
    norm = x => String(x).toUpperCase().replace(/\s+/g, ''),
    lesson = (id, t) => (CA.lessonById && CA.lessonById[id] ? `<a href="#lesson-${id}">${t}</a>` : t);

  const P = () => (S().s.diy = S().s.diy || {});
  const mark = (id, stage) => {
    const r = (P()[id] = P()[id] || {});
    if (r[stage]) return false;
    r[stage] = Date.now();
    S().xp(stage === 'b' ? 15 : 8, 'Hands-on: ' + id);
    S().save();
    S().check();
    return true;
  };
  CA.diyDone = id => P()[id] || {};

  // where each cipher and code is taught
  CA.diyLesson = id =>
    ({
      adfgx: 'adfgvx',
      morse: 'morsekey',
      amorse: 'american-morse',
      binary: 'number-bases',
      octal: 'number-bases',
      hex: 'number-bases',
      a1z26: 'signals-or-secrets',
      tap: 'tap-code',
    })[id] || id;

  // real words of each length: exercises never cut a word short
  const WORDS = {
    4: ['CODE', 'SAFE', 'MAPS', 'KING', 'GOLD', 'SHIP', 'FIRE', 'WOLF', 'LAMP', 'DUSK'],
    5: ['NORTH', 'RIVER', 'TOWER', 'STORM', 'CLOCK', 'EAGLE', 'PLANE', 'TRAIN', 'HOUSE', 'LIGHT'],
    6: ['ATTACK', 'CIPHER', 'SECRET', 'HARBOR', 'BRIDGE', 'SIGNAL', 'ORANGE', 'MARKET', 'CASTLE', 'WINTER'],
  };
  const SHORT = ['CAT', 'MAP', 'SPY', 'KEY', 'FOX', 'OWL', 'SUN', 'INK', 'BOX', 'RAY'];

  const keyText = c => {
    const k = CA.defaults(c.id);
    return c.keys.length
      ? c.keys.map(x => `${h(x.label)}: <b class="m gold">${h(String(k[x.k]))}</b>`).join(' · ')
      : '<b>No key.</b> Anyone who knows the method can read it.';
  };
  const gridsFor = (T, s, show, done) => {
    const G = (s && s.grids) || T.grids || [],
      seen = T.write ? done.map(q => (q.hl || [])[0]).filter(Boolean) : [],
      hl = s ? (s.hl || []).filter(q => show || q[3] === 'a') : [];
    return G.map((g, gi) =>
      CA.grid(g, [
        ...seen.filter(q => q[0] === gi).map(q => [q[1], q[2], 'a']),
        ...hl.filter(q => q[0] === gi).map(q => q.slice(1)),
      ]),
    ).join('');
  };
  const tabs = (el, list, on) =>
    `<div class="row diytabs" role="tablist">${list.map(([k, t], i) => `<button class="b s ${k === on ? 'on' : ''}" role="tab" aria-selected="${k === on}" data-st="${k}">${i + 1}. ${t}${CA.diyDone(el.dataset.diy)[k] ? ' ✓' : ''}</button>`).join('')}</div>`;

  /* small keyspaces the learner can search by hand */
  const AFF = [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25];
  const BREAK = {
    caesar: {
      ctl: [['shift', 'Shift', 0, 25]],
      key: () => ({ shift: 1 + Math.floor(Math.random() * 25) }),
      why: 'There are only 25 shifts: trying them all takes a minute by hand.',
    },
    affine: {
      ctl: [
        ['a', 'a', AFF],
        ['b', 'b', 0, 25],
      ],
      key: () => ({ a: pick(AFF.slice(1)), b: Math.floor(Math.random() * 26) }),
      why: 'Only 12 × 26 = 312 keys. Try E → the commonest letter to cut it down.',
    },
    railfence: {
      ctl: [['rails', 'Rails', 2, 8]],
      key: () => ({ rails: 2 + Math.floor(Math.random() * 6) }),
      why: 'The only key is the number of rails: try each one.',
    },
    scytale: {
      ctl: [['faces', 'Faces round the rod', 2, 8]],
      key: () => ({ faces: 2 + Math.floor(Math.random() * 6) }),
      why: 'The rod’s thickness is the whole key: try each width.',
    },
    gronsfeld: null,
    rot13: { none: 1, why: 'ROT13 has no key at all. It hides text from a casual glance, nothing more.' },
    atbash: { none: 1, why: 'Atbash has no key: reverse the alphabet and read.' },
    trithemius: { none: 1, why: 'The progressive shift is fixed, so there is no key to find.' },
  };
  // for the rest: where the real break is practised
  const BREAKWAY = {
    keyword: ['games-cryptogram', 'Solve a cryptogram', 'Solve it as a substitution: frequency, then word patterns.'],
    substitution: ['games-walk-sub', 'Break a substitution with me', 'Frequency analysis, then word patterns.'],
    homophonic: [
      'lesson-homophonic',
      'Read how homophones were broken',
      'Count the codes: each letter owns several, so look for pairs and words.',
    ],
    nomenclator: [
      'lesson-nomenclator',
      'The Babington plot',
      'Frequency still works on the letters; the code words fall to context.',
    ],
    vigenere: [
      'games-walk-vig',
      'Break a Vigenère with me',
      'Find the key length, then solve each column as a Caesar.',
    ],
    beaufort: ['games-keylen', 'Key-length detective', 'Breaks exactly like a Vigenère: key length first.'],
    gronsfeld: ['games-keylen', 'Key-length detective', 'A Vigenère limited to ten shifts: key length, then columns.'],
    runningkey: [
      'games-crib',
      'Find a key from a guessed word',
      'The key is English too, so guess common words in both.',
    ],
    otp: ['games-twotime', 'The two-time pad', 'Used once, it cannot be broken. Used twice, it falls.'],
    autokey: [
      'solve',
      'Let the solver try',
      'Guess the primer: once a few letters are right, the message keys itself.',
    ],
    alberti: ['lesson-alberti', 'How the disk was attacked', 'Each stretch between turns is a Caesar: find the turns.'],
    columnar: [
      'solve',
      'Let the solver try',
      'Try key lengths, lay the text in columns and slide them until words appear (anagramming).',
    ],
    double: [
      'lesson-double',
      'Why double transposition was trusted',
      'Hard by hand. Two messages of the same length and key can be solved together.',
    ],
    myszkowski: ['solve', 'Let the solver try', 'Like columnar: try widths, then rearrange columns.'],
    route: ['lesson-route', 'Route ciphers in the Civil War', 'Try grid widths and the usual routes.'],
    polybius: ['games-cryptogram', 'Solve a cryptogram', 'Each pair of digits is one letter: it is a substitution.'],
    playfair: ['solve', 'Let the solver try', 'Count digraphs, guess a word, and rebuild the square.'],
    foursquare: ['solve', 'Let the solver try', 'Digraph frequencies, then a crib.'],
    twosquare: ['solve', 'Let the solver try', 'Digraph frequencies, then a crib.'],
    hill: [
      'lesson-hill',
      'Breaking Hill with known plaintext',
      'Three known blocks give the matrix by linear algebra.',
    ],
    bifid: ['solve', 'Let the solver try', 'Find the period, then attack the square.'],
    trifid: ['lesson-trifid', 'Trifid', 'Find the period from the statistics, then the cube.'],
    adfgx: ['lesson-adfgvx', 'How Painvin broke it', 'Undo the transposition first, then it is a substitution.'],
    adfgvx: ['lesson-adfgvx', 'How Painvin broke it', 'Undo the transposition first, then it is a substitution.'],
    nihilist: [
      'lesson-nihilist',
      'Nihilist cipher',
      'Every number is a square value plus a key value: subtract to find the key period.',
    ],
    fracmorse: ['lesson-fracmorse', 'Fractionated Morse', 'A crib in Morse breaks the table.'],
    chaocipher: [
      'lesson-chaocipher',
      'Chaocipher',
      'Byrne’s machine resisted for decades; known plaintext opened it in 2010.',
    ],
  };

  w('diy', {
    init(el, id) {
      const c = CA.ciphers[id];
      if (!c) return (el.innerHTML = `<p class="bad">No cipher called ${h(id)}.</p>`);
      el.dataset.diy = id;
      const K = CA.defaults(id),
        stages = [
          ['e', 'Encipher'],
          ['d', 'Decipher'],
          ['b', 'Break one'],
        ],
        tr = c.family === 'Transposition',
        len = /Digraphic/.test(c.family) ? 4 : id === 'hill' ? 6 : tr || /Fractionation/.test(c.family) ? 6 : 5;
      const word = () => pick(WORDS[len]);
      const head = st =>
        `<header><h2 class="h4">Do it yourself: ${h(c.name)}</h2><span class="m">${h(c.family)}</span></header>${tabs(el, stages, st)}<p class="note">${st === 'b' ? 'The key is unknown: that is the point.' : keyText(c)}</p>`;
      const bind = () => $$('[data-st]', el).forEach(b => (b.onclick = () => go[b.dataset.st]()));

      const go = {
        /* 1. encipher, one step at a time */
        e() {
          const pt = word(),
            T = c.trace(pt, K),
            steps = T.steps,
            ct = CA.enc(id, pt, K);
          let i = 0,
            tries = 0,
            show = false;
          const draw = (msg = '') => {
            const s = steps[i],
              done = steps.slice(0, i);
            el.innerHTML =
              head('e') +
              `<p class="lq">Encipher <b class="m gold">${pt}</b>${steps.length > 1 ? ` in ${steps.length} steps` : ''}.</p>` +
              `<div class="tape">${steps
                .map(
                  (q, j) =>
                    `<span class="${j === i ? 'now' : ''}"><i>${tr ? j + 1 : h(q.p)}</i>${q.k !== undefined ? `<i>${h(q.k)}</i>` : ''}<i class="${j >= i ? 'o' : ''}">${j < i ? h(q.c) : j === i ? '?' : '·'}</i></span>`,
                )
                .join('')}</div>` +
              (s
                ? `<p>${tr ? `Ciphertext letter ${i + 1}: which plaintext letter goes here? Read it from the grid.` : `Plain <b class="m">${h(s.p)}</b>${s.k !== undefined ? `, key <b class="m">${h(s.k)}</b>` : ''}: what does it become?`}</p>` +
                  gridsFor(T, s, show, done) +
                  `<div class="row"><label class="f"><span>Answer</span><input type="text" data-a autocomplete="off" spellcheck="false" autocapitalize="characters"></label><button class="b p s" data-g>Check</button><button class="b s" data-h>Hint</button></div><p data-m aria-live="polite">${msg}</p>`
                : finish());
            bind();
            if (!s) return;
            const A = $('[data-a]', el);
            A.focus();
            const ok = () => {
              const a = norm(A.value),
                right = norm(s.c);
              if (a === right) return true;
              // homophones: any of the letter's codes is right
              if (/Homophonic/.test(c.family) && a) {
                try {
                  return norm(CA.dec(id, A.value, K)).startsWith(norm(s.p));
                } catch (e) {
                  return false;
                }
              }
              return false;
            };
            $('[data-g]', el).onclick = () => {
              if (ok()) {
                const note = s.note;
                i++;
                tries = 0;
                show = false;
                return draw(`<b class="good">Right.</b> ${h(note)}`);
              }
              tries++;
              if (tries >= 2) show = true;
              draw(
                tries >= 3
                  ? `<b class="bad">It is ${h(s.c)}.</b> ${h(s.note)} Type it to go on.`
                  : `<b class="bad">Not yet.</b> ${tries === 2 ? 'The cells you need are lit in the grid.' : 'Try again, or press Hint.'}`,
              );
            };
            $('[data-h]', el).onclick = () => {
              tries = Math.max(tries, 2) + 1;
              show = true;
              draw(`${h(s.note)}`);
            };
            A.onkeydown = e => e.key === 'Enter' && $('[data-g]', el).click();
          };
          const finish = () => {
            const first = mark(id, 'e'),
              mine = steps.map(q => q.c).join(tr ? '' : ' ');
            return `<div class="verdict good"><b>Enciphered</b>${first ? '+8 XP' : ''}</div><p>Your work: <b class="m">${h(mine)}</b>${norm(mine) !== norm(ct) ? `. The finished ciphertext is <b class="m gold">${h(ct)}</b>${/ADFG/.test(c.name) ? ' after the second stage, the columnar transposition, mixes the pairs.' : '.'}` : ', which is exactly what the machine produces.'}</p><div class="row"><button class="b p s" data-st="d">Now decipher one</button><button class="b s" data-st="e">Another word</button></div>`;
          };
          draw();
        },
        /* 2. decipher a whole word, with letter hints */
        d() {
          const pt = word(),
            ct = CA.enc(id, pt, K),
            T = c.trace(pt, K),
            back = clean(CA.dec(id, ct, K));
          let hints = 0;
          const draw = msg => {
            el.innerHTML =
              head('d') +
              `<p class="lq">Decipher <b class="m gold">${h(ct)}</b></p><p class="note">Work backwards with the same key${tr ? ': rebuild the grid by filling the ciphertext in the order it was read out, then read the rows' : ''}.</p>` +
              gridsFor(T, null, false, []) +
              `<div class="row"><label class="f"><span>Plaintext</span><input type="text" data-a autocomplete="off" spellcheck="false" autocapitalize="characters"></label><button class="b p s" data-g>Check</button><button class="b s" data-h>Reveal a letter</button></div><p data-m aria-live="polite">${msg || ''}</p>`;
            bind();
            const A = $('[data-a]', el);
            A.focus();
            $('[data-g]', el).onclick = () => {
              const a = clean(A.value);
              if (a === pt || a === back || a.replace(/[XQ]/g, '') === pt.replace(/[XQ]/g, '')) {
                const first = mark(id, 'd');
                el.innerHTML =
                  head('d') +
                  `<div class="verdict good"><b>${pt}</b>${first ? '+8 XP' : ''}</div><p>${hints ? `With ${hints} letter${hints > 1 ? 's' : ''} revealed. ` : 'Unaided. '}Deciphering with the key is the easy direction. Now try it without the key.</p><div class="row"><button class="b p s" data-st="b">Break one</button><button class="b s" data-st="d">Another word</button></div>`;
                return bind();
              }
              $('[data-m]', el).innerHTML =
                `<b class="bad">Not yet.</b> ${a.length && pt.startsWith(a.slice(0, 1)) ? 'The start is right.' : ''}`;
            };
            $('[data-h]', el).onclick = () => {
              hints = Math.min(pt.length, hints + 1);
              A.value = pt.slice(0, hints);
              const st = T.steps[Math.min(hints, T.steps.length) - 1];
              $('[data-m]', el).innerHTML =
                `The first ${hints} letter${hints > 1 ? 's are' : ' is'} <b class="m">${pt.slice(0, hints)}</b>.${st && !tr ? ' Enciphering it was: ' + h(st.note) : ''}`;
            };
            A.onkeydown = e => e.key === 'Enter' && $('[data-g]', el).click();
          };
          draw();
        },
        /* 3. break one */
        b() {
          const B = BREAK[id],
            way = BREAKWAY[id],
            pt = clean(pick(CA.lines)).slice(0, 90);
          if (B && B.none) {
            const ct = CA.enc(id, pt, K);
            el.innerHTML =
              head('b') +
              `<p class="lq">An intercept. ${B.why}</p>${out(ct)}<div class="row"><label class="f w"><span>What does it say?</span><input type="text" data-a autocomplete="off" spellcheck="false"></label><button class="b p s" data-g>Check</button></div><p data-m aria-live="polite"></p>`;
            bind();
            $('[data-g]', el).onclick = () => {
              const a = clean($('[data-a]', el).value);
              if (a.length >= 12 && pt.startsWith(a.slice(0, 12))) {
                const first = mark(id, 'b');
                $('[data-m]', el).innerHTML =
                  `<b class="good">Broken${first ? ', +15 XP' : ''}.</b> ${out(pt)} <p class="note">The first twelve letters are enough. A cipher with no key is only an encoding.</p>`;
              } else
                $('[data-m]', el).innerHTML = '<b class="bad">Not yet.</b> Give at least the first twelve letters.';
            };
            return;
          }
          if (B) {
            const key = B.key(),
              ct = CA.enc(id, pt, key),
              ctl = B.ctl
                .map(([k, lab, a, b]) =>
                  Array.isArray(a)
                    ? `<label class="f n"><span>${lab}</span><select data-c="${k}">${a.map(v => `<option>${v}</option>`).join('')}</select></label>`
                    : `<label class="f w"><span>${lab} <b class="m gold" data-v="${k}">${a}</b></span><input type="range" min="${a}" max="${b}" value="${a}" data-c="${k}"></label>`,
                )
                .join('');
            el.innerHTML =
              head('b') +
              `<p class="lq">An intercept, key unknown. Turn the key until it reads.</p><p class="note">${B.why}</p>${out(ct)}<div class="row">${ctl}</div><div data-o aria-live="polite"></div>`;
            bind();
            let won = false;
            const upd = () => {
              const k = Object.fromEntries($$('[data-c]', el).map(x => [x.dataset.c, +x.value]));
              $$('[data-v]', el).forEach(x => (x.textContent = k[x.dataset.v]));
              let t = '';
              try {
                t = CA.dec(id, ct, k);
              } catch (e) {
                t = '';
              }
              const sc = CA.an.score(t),
                right = clean(t) === pt,
                pct = Math.max(0, Math.min(100, ((sc + 6.5) / 2.4) * 100));
              $('[data-o]', el).innerHTML =
                `${out(t.slice(0, 120))}<div class="meter" role="img" aria-label="How English it reads: ${Math.round(pct)}%"><i style="width:${pct}%"></i></div><p class="note">How English it reads (quadgram score ${sc.toFixed(2)}; English is about −4.2, gibberish below −5.5).</p>${right ? `<p><b class="good">Broken.</b> The key was ${B.ctl.map(x => x[1] + ' ' + key[x[0]]).join(', ')}.</p>` : ''}`;
              if (right && !won) {
                won = true;
                mark(id, 'b');
                CA.stamp && CA.stamp('Broken');
              }
            };
            el.addEventListener('input', upd);
            upd();
            return;
          }
          el.innerHTML =
            head('b') +
            `<p class="lq">Breaking a ${h(c.name)} by hand</p><p>${way ? h(way[2]) : 'See the lesson for how it was broken.'}</p><div class="row">${way ? `<a class="b p s" href="#${way[0]}" data-go>${h(way[1])}</a>` : ''}<a class="b s" href="#lesson-${CA.diyLesson(id)}">The lesson’s break section</a></div><p class="note">The exercise counts as done when you open the break.</p>`;
          bind();
          const gl = $('[data-go]', el);
          if (gl && way[0] === 'solve' && CA.solveLink) gl.href = '#' + CA.solveLink(CA.enc(id, pt, K)).split('#')[1];
          if (gl) gl.addEventListener('click', () => mark(id, 'b'));
        },
      };
      go.e();
    },
  });

  /* ---------- codes ---------- */
  const PICK = { braille: 1, music: 1, amorse: 1 }; // symbols that are hard to type: choose instead
  w('diycode', {
    init(el, id) {
      const c = CA.codes[id];
      if (!c) return (el.innerHTML = `<p class="bad">No code called ${h(id)}.</p>`);
      el.dataset.diy = id;
      const L = id === 'tap' ? AZ.filter(x => x !== 'K') : AZ,
        sym = x => c.enc(x),
        card = () =>
          id === 'base64'
            ? `<details open><summary>The Base64 alphabet</summary><div class="cardgrid">${[...'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'].map((x, i) => `<span><small>${i}</small><b>${x}</b></span>`).join('')}</div></details>`
            : `<details open><summary>Reference card</summary><div class="cardgrid ${id === 'braille' ? 'big' : ''}">${L.map(x => `<span><small>${x}</small><b>${h(sym(x))}</b></span>`).join('')}</div>${id === 'tap' ? '<p class="note">K is sent as C.</p>' : ''}</details>`,
        stages = [
          ['e', 'Encode'],
          ['d', 'Decode'],
        ],
        head = st => `<header><h2 class="h4">Do it yourself: ${h(c.name)}</h2></header>${tabs(el, stages, st)}`,
        bind = () => $$('[data-st]', el).forEach(b => (b.onclick = () => go[b.dataset.st]()));
      const b64steps = wd => {
        const bits = [...wd].map(x => x.charCodeAt(0).toString(2).padStart(8, '0')).join(''),
          A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
        return bits.match(/.{6}/g).map(g => ({
          p: g,
          c: A64[parseInt(g, 2)],
          note: `${g} is ${parseInt(g, 2)}, which is ${A64[parseInt(g, 2)]}.`,
        }));
      };
      const go = {
        e() {
          const wd = id === 'base64' ? pick(SHORT) : pick(WORDS[5]),
            steps =
              id === 'base64'
                ? b64steps(wd)
                : [...wd].map(x => ({ p: x, c: sym(x === 'K' && id === 'tap' ? 'C' : x) }));
          let i = 0,
            tries = 0;
          const draw = msg => {
            const s = steps[i];
            el.innerHTML =
              head('e') +
              `<p class="lq">Encode <b class="m gold">${wd}</b>${id === 'base64' ? `: its 24 bits are ${[...wd].map(x => x.charCodeAt(0).toString(2).padStart(8, '0')).join(' ')}. Base64 reads them six at a time.` : ''}</p><div class="tape">${steps.map((q, j) => `<span class="${j === i ? 'now' : ''}"><i>${h(q.p)}</i><i class="${j >= i ? 'o' : ''}">${j < i ? h(q.c) : j === i ? '?' : '·'}</i></span>`).join('')}</div>`;
            if (!s) {
              const first = mark('code-' + id, 'e');
              el.innerHTML += `<div class="verdict good"><b>Encoded</b>${first ? '+8 XP' : ''}</div><p>${out(c.enc(wd))}</p><p class="note">${id === 'base64' ? 'Three bytes became four characters: Base64 is a third longer than the data, and it is not secret.' : 'Anyone with the card can reverse this. An encoding changes the form, not the secrecy.'}</p><div class="row"><button class="b p s" data-st="d">Now decode one</button><button class="b s" data-st="e">Another word</button></div>`;
              return bind();
            }
            if (PICK[id]) {
              const opts = CA.shuffle(
                [
                  s.c,
                  ...CA.shuffle(
                    L.filter(x => x !== s.p),
                    Math.random,
                  )
                    .slice(0, 3)
                    .map(sym),
                ],
                Math.random,
              );
              el.innerHTML += `<p>Which is <b class="m">${h(s.p)}</b>?</p><div class="row pickrow">${opts.map(o => `<button class="b sym" data-o="${h(o)}">${h(o)}</button>`).join('')}</div><p data-m aria-live="polite">${msg || ''}</p>${card()}`;
              bind();
              $$('[data-o]', el).forEach(
                b =>
                  (b.onclick = () => {
                    if (b.dataset.o === s.c) {
                      i++;
                      draw('<b class="good">Right.</b>');
                    } else {
                      b.disabled = true;
                      $('[data-m]', el).innerHTML = '<b class="bad">No.</b> Check the card.';
                    }
                  }),
              );
              return;
            }
            el.innerHTML += `<p>${id === 'base64' ? `Bits <b class="m">${s.p}</b>: which character?` : `<b class="m">${h(s.p)}</b> is…${id === 'tap' ? ' (type the knocks as dots, or the row and column as two numbers)' : ''}`}</p><div class="row"><label class="f"><span>Answer</span><input type="text" data-a autocomplete="off" spellcheck="false"></label><button class="b p s" data-g>Check</button><button class="b s" data-h>Hint</button></div><p data-m aria-live="polite">${msg || ''}</p>${card()}`;
            bind();
            const A = $('[data-a]', el);
            A.focus();
            // tap code may also be typed as row and column numbers: 1 3
            const tapNum = a => {
              const m = a.trim().match(/^([1-5])[\s,]*([1-5])$/);
              return m ? '.'.repeat(+m[1]) + ' ' + '.'.repeat(+m[2]) : a;
            };
            const same = (a, b) =>
              id === 'base64' ? a.trim() === b : id === 'tap' ? tapNum(a).trim() === b : norm(a) === norm(b);
            $('[data-g]', el).onclick = () => {
              if (same(A.value, s.c)) {
                i++;
                tries = 0;
                return draw(`<b class="good">Right.</b> ${s.note ? h(s.note) : ''}`);
              }
              tries++;
              $('[data-m]', el).innerHTML =
                tries >= 2
                  ? `<b class="bad">It is ${h(s.c)}.</b> ${s.note ? h(s.note) : ''} Type it to go on.`
                  : '<b class="bad">Not yet.</b> Look it up on the card.';
            };
            $('[data-h]', el).onclick = () =>
              ($('[data-m]', el).innerHTML = s.note ? h(s.note) : `Find ${h(s.p)} on the card below.`);
            A.onkeydown = e => e.key === 'Enter' && $('[data-g]', el).click();
          };
          draw();
        },
        d() {
          const wd = id === 'base64' ? pick(SHORT) : pick(WORDS[5]),
            code = c.enc(wd),
            want = clean(c.dec(code));
          let n = 0;
          el.innerHTML =
            head('d') +
            `<p class="lq">Decode this:</p>${out(code)}<div class="row"><label class="f"><span>Plain text</span><input type="text" data-a autocomplete="off" spellcheck="false"></label><button class="b p s" data-g>Check</button><button class="b s" data-h>Reveal a letter</button></div><p data-m aria-live="polite"></p>${card()}`;
          bind();
          const A = $('[data-a]', el);
          A.focus();
          $('[data-g]', el).onclick = () => {
            if (clean(A.value) === want) {
              const first = mark('code-' + id, 'd');
              $('[data-m]', el).innerHTML =
                `<b class="good">${want}.</b> ${first ? '+8 XP. ' : ''}${n ? `With ${n} revealed.` : 'Unaided.'} <button class="b s" data-st="d">Another</button>`;
              return bind();
            }
            $('[data-m]', el).innerHTML = '<b class="bad">Not yet.</b>';
          };
          $('[data-h]', el).onclick = () => {
            n = Math.min(want.length, n + 1);
            A.value = want.slice(0, n);
          };
          A.onkeydown = e => e.key === 'Enter' && $('[data-g]', el).click();
        },
      };
      go.e();
    },
  });
})();
