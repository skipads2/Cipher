/* Games and guided walkthroughs. Games are widgets named game:<id> so they can also sit inside a lesson. */
(function () {
  const { w, h, $, $$, stat, stats, out, inl } = CA,
    AZ = [...CA.AZ],
    clean = CA.clean,
    S = () => CA.store,
    pick = (a, r = Math.random) => a[Math.floor(r() * a.length)];

  /* ---------- shared: personal bests ---------- */
  const G = () => (S().s.games = S().s.games || {});
  const record = (id, score, better = (a, b) => a > b) => {
    const g = (G()[id] = G()[id] || { plays: 0 }),
      first = g.best === undefined,
      beat = first || better(score, g.best);
    g.plays++;
    if (beat) g.best = score;
    g.last = Date.now();
    S().save();
    if (CA.onRecord) CA.onRecord(id, score);
    S().check();
    return beat && !first;
  };
  const best = id => (G()[id] || {}).best;
  CA.gameBest = best;
  const clock = (el, secs, end) => {
    const t0 = Date.now();
    let stop = false;
    const tick = () => {
      if (stop || !el.isConnected) return;
      const left = Math.max(0, secs - (Date.now() - t0) / 1000);
      el.textContent = left.toFixed(0) + ' s';
      el.classList.toggle('bad', left < 10);
      if (left <= 0) return end();
      setTimeout(tick, 200);
    };
    tick();
    return () => (stop = true);
  };

  /* ---------- 1. Cryptogram ---------- */
  const QUOTES = [
    [
      'It may well be doubted whether human ingenuity can construct an enigma of the kind which human ingenuity may not, by proper application, resolve.',
      'Edgar Allan Poe, The Gold-Bug, 1843',
    ],
    ['The enemy knows the system.', 'Claude Shannon’s maxim, 1949'],
    [
      'We can only see a short distance ahead, but we can see plenty there that needs to be done.',
      'Alan Turing, Computing Machinery and Intelligence, 1950',
    ],
    [
      'A cryptosystem should be secure even if everything about the system, except the key, is public knowledge.',
      'Kerckhoffs’s principle, 1883, in modern words',
    ],
    [
      'Anyone can invent a security system so clever that he himself cannot think of a way of breaking it.',
      'Schneier’s law, paraphrased',
    ],
    ['Three may keep a secret, if two of them are dead.', 'Benjamin Franklin, Poor Richard’s Almanack, 1735'],
    ['The quieter you become, the more you are able to hear.', 'Proverb'],
    ['Every message hides a story and every cipher has a weakness.', 'The Cipher Academy'],
    ['Attack at dawn unless the river has risen in the night.', 'An invented field order'],
    ['Patience and frequency counts will open almost any simple substitution.', 'Field manual, invented'],
    ['The best place to hide a leaf is in a forest.', 'After G. K. Chesterton'],
    ['Never send the same key twice, and never trust a cipher you invented yourself.', 'Codebreaker’s rule of thumb'],
  ];
  w('game', {
    init(el, id) {
      const g = GAMES[id];
      if (!g) return (el.textContent = 'Unknown game: ' + id);
      el.classList.add('game');
      g(el);
    },
  });
  const GAMES = {};
  GAMES.cryptogram = el => {
    const r = Math.random,
      [text, who] = pick(QUOTES, r);
    let key = CA.shuffle(AZ, r);
    while (key.some((c, i) => c === AZ[i])) key = CA.shuffle(AZ, r); // no letter stands for itself
    const enc = [...text.toUpperCase()].map(c => (AZ.includes(c) ? key[AZ.indexOf(c)] : c)).join(''),
      guess = {},
      t0 = Date.now();
    let hints = 0,
      won = false;
    const cnt = CA.an.counts(enc);
    el.innerHTML = `<header><h2 class="h4">Cryptogram</h2><span class="m" data-best>${best('cryptogram') ? 'Best: ' + fmtT(best('cryptogram')) : ''}</span></header><p class="note">A quotation in a simple substitution. Type a letter under a cipher letter and it fills in everywhere. Start with one-letter words (A or I), then THE.</p><div class="cg" data-g></div><div class="row"><button class="b s" data-h>Reveal a letter</button><button class="b s" data-n>New quotation</button><button class="b s" data-x>Give up</button></div><p data-m aria-live="polite"></p><details><summary>Cipher letter counts</summary>${CA.bars(
      cnt,
      AZ,
      { h: 90, alt: 'Cipher letter counts', fmt: v => v },
    )}<p class="note">In English, E, T, A, O, I and N make up about half of all letters.</p></details>`;
    const G = $('[data-g]', el),
      words = enc.split(' ');
    G.innerHTML = words
      .map(
        wd =>
          `<span class="cw">${[...wd]
            .map(c =>
              AZ.includes(c)
                ? `<label class="cc"><input maxlength="1" data-c="${c}" aria-label="Plain letter for ${c}" autocomplete="off"><span>${c}</span></label>`
                : `<span class="cp">${h(c)}</span>`,
            )
            .join('')}</span>`,
      )
      .join(' ');
    const ins = $$('input', G),
      check = () => {
        const used = {};
        Object.entries(guess).forEach(([c, p]) => p && (used[p] = (used[p] || 0) + 1));
        ins.forEach(i => {
          i.value = guess[i.dataset.c] || '';
          i.classList.toggle('clash', !!i.value && used[i.value] > 1);
        });
        const done = [...new Set(enc.replace(/[^A-Z]/g, ''))].every(c => guess[c] === AZ[key.indexOf(c)]);
        if (done && !won) {
          won = true;
          const secs = Math.round((Date.now() - t0) / 1000) + hints * 30,
            nb = record('cryptogram', secs, (a, b) => a < b);
          $('[data-m]', el).innerHTML =
            `<b class="good">Solved in ${fmtT(secs)}${hints ? ` (including ${hints} × 30 s for hints)` : ''}.</b> ${nb ? 'A new best. ' : ''}<br><i>${h(text)}</i> — ${h(who)}`;
          S().xp(hints ? 8 : 15, 'Cryptogram solved');
          G.classList.add('won');
        }
      };
    ins.forEach((i, k) => {
      i.oninput = () => {
        const v = clean(i.value).slice(-1);
        guess[i.dataset.c] = v;
        check();
        if (v) {
          const nx = ins.slice(k + 1).find(x => !x.value) || ins.find(x => !x.value);
          nx && nx.focus();
        }
      };
      i.onkeydown = e => {
        if (e.key === 'Backspace' && !i.value && ins[k - 1]) ins[k - 1].focus();
        if (e.key === 'ArrowRight' && ins[k + 1]) ins[k + 1].focus();
        if (e.key === 'ArrowLeft' && ins[k - 1]) ins[k - 1].focus();
      };
      i.onfocus = () => ins.forEach(x => x.parentNode.classList.toggle('same', x.dataset.c === i.dataset.c));
    });
    $('[data-h]', el).onclick = () => {
      const left = [...new Set(enc.replace(/[^A-Z]/g, ''))].filter(c => guess[c] !== AZ[key.indexOf(c)]);
      if (!left.length) return;
      // reveal the most frequent letter still wrong: the most useful hint
      const c = left.sort((a, b) => cnt[AZ.indexOf(b)] - cnt[AZ.indexOf(a)])[0];
      guess[c] = AZ[key.indexOf(c)];
      hints++;
      check();
    };
    $('[data-n]', el).onclick = () => GAMES.cryptogram(el);
    $('[data-x]', el).onclick = () => {
      AZ.forEach((p, i) => (guess[key[i]] = p));
      won = true;
      check();
      $('[data-m]', el).innerHTML = `<i>${h(text)}</i> — ${h(who)}`;
    };
  };
  const fmtT = s => (s >= 60 ? Math.floor(s / 60) + ' min ' + (s % 60) + ' s' : s + ' s');

  /* ---------- 2. Lightning round ---------- */
  GAMES.lightning = el => {
    const done = CA.lessonList.filter(l => (S().s.lessons[l.id] || {}).done),
      from = (done.length >= 5 ? done : CA.lessonList).flatMap(l => l.quiz.filter(q => q.o).map(q => ({ ...q, l }))),
      Q = CA.shuffle(from, Math.random);
    el.innerHTML = `<header><h2 class="h4">Lightning round</h2><span class="m">${best('lightning') !== undefined ? 'Best: ' + best('lightning') : ''}</span></header><p class="note">Sixty seconds. Questions come ${done.length >= 5 ? 'from the lessons you have completed' : 'from the whole course'}. Three right in a row doubles the points.</p><button class="b p" data-go>Start</button><div data-q></div>`;
    $('[data-go]', el).onclick = () => {
      let i = 0,
        sc = 0,
        run = 0,
        right = 0,
        over = false;
      const B = $('[data-q]', el),
        missed = [];
      $('[data-go]', el).remove();
      B.innerHTML = `<div class="hud"><span>Score <b data-s>0</b></span><span data-r></span><span class="m" data-t></span></div><div data-c></div>`;
      const fin = () => {
          over = true;
          const nb = record('lightning', sc);
          B.innerHTML = `<div class="verdict ${sc >= 10 ? 'good' : 'gold'}"><b>${sc} points</b>${right} right of ${i}${nb ? ' · a new best' : ''}</div>${
            missed.length
              ? `<p>Worth reading again:</p><ul>${missed
                  .slice(0, 6)
                  .map(q => `<li>${inl(q.q)} <a href="#lesson-${q.l.id}">${h(q.l.title)}</a></li>`)
                  .join('')}</ul>`
              : ''
          }<button class="b p s" data-again>Play again</button>`;
          $('[data-again]', B).onclick = () => GAMES.lightning(el);
          if (sc) S().xp(Math.min(30, sc), 'Lightning round');
        },
        ask = () => {
          if (over) return;
          const q = Q[i % Q.length],
            o = CA.shuffle(q.o, Math.random);
          $('[data-c]', B).innerHTML =
            `<p class="lq">${inl(q.q)}</p><div class="opts">${o.map((x, k) => `<button class="opt" data-k="${k}">${inl(x[0])}</button>`).join('')}</div>`;
          $$('[data-k]', B).forEach(
            b =>
              (b.onclick = () => {
                const ok = o[+b.dataset.k][1];
                i++;
                if (ok) {
                  right++;
                  run++;
                  sc += run >= 3 ? 2 : 1;
                } else {
                  run = 0;
                  missed.push(q);
                }
                $('[data-s]', B).textContent = sc;
                $('[data-r]', B).textContent = run >= 3 ? `×2 streak (${run})` : '';
                b.classList.add(ok ? 'right' : 'wrong');
                if (!ok) $$('[data-k]', B).forEach(x => o[+x.dataset.k][1] && x.classList.add('right'));
                setTimeout(ask, ok ? 250 : 900);
              }),
          );
        };
      clock($('[data-t]', B), 60, fin);
      ask();
    };
  };

  /* ---------- 3. Memory match ---------- */
  const TELL = {
    morse: ['Morse', 'Dots, dashes and slashes between words.'],
    binary: ['Binary', 'Groups of eight 0s and 1s: one byte per character.'],
    base64: ['Base64', 'Letters, digits, + and /, often ending in =.'],
    polybius: ['Polybius', 'Pairs of digits from 1 to 5 only.'],
    braille: ['Braille', 'Six-dot cells.'],
    nato: ['NATO alphabet', 'Whole code words: Alfa, Bravo, Charlie.'],
    a1z26: ['A1Z26', 'Numbers from 1 to 26.'],
    bacon: ['Bacon', 'Groups of five a’s and b’s.'],
    hex: ['Hexadecimal', 'Pairs from 0–9 and A–F.'],
    tap: ['Tap code', 'Groups of dots: row taps, then column taps.'],
    rot13: ['ROT13', 'Letters only, word lengths kept: every letter shifted 13.'],
    railfence: ['Rail fence', 'The same letters as the message, in a new order.'],
  };
  GAMES.memory = el => {
    const r = Math.random,
      ids = CA.shuffle(Object.keys(TELL), r).slice(0, 6),
      word = pick(['HELLO', 'SECRET', 'CIPHER', 'SIGNAL', 'AGENT', 'CODE'], r),
      sample = id =>
        id === 'rot13'
          ? CA.enc('rot13', word)
          : id === 'railfence'
            ? CA.enc('railfence', word, { rails: 2 })
            : id === 'polybius'
              ? CA.enc('polybius', word)
              : CA.codes[id === 'tap' ? 'tap' : id].enc(word),
      cards = CA.shuffle(
        ids.flatMap(id => [
          { id, face: TELL[id][0], kind: 'n' },
          { id, face: String(sample(id)).slice(0, 48), kind: 'c' },
        ]),
        r,
      );
    el._cards = cards; // read by tests/features.js
    let open = [],
      moves = 0,
      found = 0,
      lock = false;
    const t0 = Date.now();
    el.innerHTML = `<header><h2 class="h4">Memory match: ${word}</h2><span class="m">${best('memory') ? 'Best: ' + best('memory') + ' moves' : ''}</span></header><p class="note">Each system has written the word <b>${word}</b>. Turn two cards: match each name to its output.</p><div class="mm">${cards
      .map(
        (c, k) =>
          `<button class="mc" data-k="${k}" aria-label="Card ${k + 1}, face down"><span>${h(c.face)}</span></button>`,
      )
      .join('')}</div><p class="note" data-m aria-live="polite">Moves: 0</p>`;
    $$('.mc', el).forEach(
      b =>
        (b.onclick = () => {
          const k = +b.dataset.k;
          if (lock || b.classList.contains('up') || b.classList.contains('got')) return;
          b.classList.add('up');
          b.setAttribute('aria-label', cards[k].face);
          open.push(k);
          if (open.length < 2) return;
          moves++;
          const [a, c] = open.map(i => cards[i]);
          if (a.id === c.id && a.kind !== c.kind) {
            open.forEach(i => $$('.mc', el)[i].classList.add('got'));
            open = [];
            found++;
            $('[data-m]', el).innerHTML = `Moves: ${moves}. <b class="good">${TELL[a.id][0]}:</b> ${TELL[a.id][1]}`;
            if (found === ids.length) {
              const nb = record('memory', moves, (x, y) => x < y);
              $('[data-m]', el).innerHTML +=
                `<br><b class="good">All matched in ${moves} moves and ${fmtT(Math.round((Date.now() - t0) / 1000))}.</b>${nb ? ' A new best.' : ''} <button class="b s p" data-again>Again</button>`;
              $('[data-again]', el).onclick = () => GAMES.memory(el);
              S().xp(10, 'Memory match');
            }
          } else {
            lock = true;
            $('[data-m]', el).textContent = 'Moves: ' + moves;
            setTimeout(() => {
              open.forEach(i => {
                const x = $$('.mc', el)[i];
                x.classList.remove('up');
                x.setAttribute('aria-label', `Card ${i + 1}, face down`);
              });
              open = [];
              lock = false;
            }, 900);
          }
        }),
    );
  };

  /* ---------- 4. Morse by ear (Koch method) ---------- */
  const KOCH = 'KMRSUAPTLOWINJEFYVGQZHBCDX0123456789'.split('');
  let ac;
  const beep = (txt, wpm = 20, farns = 12, tone = 640) => {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const u = 1.2 / wpm,
      gap = 1.2 / farns,
      o = ac.createOscillator(),
      g = ac.createGain();
    o.frequency.value = tone;
    o.connect(g).connect(ac.destination);
    g.gain.value = 0;
    let t = ac.currentTime + 0.05;
    for (const ch of txt) {
      if (ch === ' ') {
        t += gap * 7;
        continue;
      }
      for (const s of CA.MORSE[ch] || '') {
        const d = s === '.' ? u : 3 * u;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.35, t + 0.004);
        g.gain.setValueAtTime(0.35, t + d - 0.004);
        g.gain.linearRampToValueAtTime(0, t + d);
        t += d + u;
      }
      t += gap * 3 - u;
    }
    o.start();
    o.stop(t + 0.05);
    return (t - ac.currentTime) * 1000;
  };
  GAMES.morse = el => {
    const st = (G().morse = G().morse || { plays: 0, level: 2 });
    el.innerHTML = `<header><h2 class="h4">Morse by ear</h2><span class="m">Level ${st.level} of ${KOCH.length}</span></header><p class="note">The Koch method: hear letters at full speed from the start, beginning with just two. Score 90% over 20 letters and a new letter is added. Turn your sound on.</p><div class="row"><label class="f n"><span>Speed (wpm)</span><select data-wpm>${[
      15, 18, 20, 25,
    ]
      .map(x => `<option${x === (st.wpm || 20) ? ' selected' : ''}>${x}</option>`)
      .join(
        '',
      )}</select></label><button class="b p" data-go>Play a letter</button><button class="b s" data-rp disabled>Hear it again</button></div><p>Letters in play: ${KOCH.slice(
      0,
      st.level,
    )
      .map(c => `<button class="b s kl" data-l="${c}" title="${CA.MORSE[c]}">${c}</button>`)
      .join(
        ' ',
      )}</p><p class="note">Press a letter above to hear it. Then type what you hear, or press the letter.</p><div class="hud"><span data-sc></span></div><p data-m aria-live="polite"></p>`;
    let cur = '',
      hist = st.hist || [];
    const wpm = () => +$('[data-wpm]', el).value,
      show = () => {
        const last = hist.slice(-20),
          acc = last.length ? Math.round((last.filter(Boolean).length / last.length) * 100) : 0;
        $('[data-sc]', el).textContent = `Last ${last.length} of 20: ${acc}% right`;
        return { last, acc };
      },
      play = () => {
        cur = pick(KOCH.slice(0, st.level));
        beep(cur, wpm(), Math.min(wpm(), 15));
        $('[data-rp]', el).disabled = false;
        $('[data-m]', el).textContent = 'Listening…';
      },
      answer = c => {
        if (!cur) return beep(c, wpm(), Math.min(wpm(), 15));
        const ok = c === cur;
        hist.push(ok);
        hist = hist.slice(-40);
        st.hist = hist;
        st.wpm = wpm();
        $('[data-m]', el).innerHTML = ok
          ? `<b class="good">${cur}</b> ${CA.MORSE[cur]}`
          : `<b class="bad">It was ${cur}</b> (${CA.MORSE[cur]}); you said ${c} (${CA.MORSE[c] || '?'})`;
        cur = '';
        const { last, acc } = show();
        if (last.length >= 20 && acc >= 90 && st.level < KOCH.length) {
          st.level++;
          hist = st.hist = [];
          record('morse', st.level);
          S().xp(10, 'New Morse letter: ' + KOCH[st.level - 1]);
          S().save();
          return setTimeout(() => GAMES.morse(el), 1200);
        }
        S().save();
        setTimeout(play, ok ? 500 : 1400);
      };
    $('[data-go]', el).onclick = play;
    $('[data-rp]', el).onclick = () => cur && beep(cur, wpm(), Math.min(wpm(), 15));
    $$('[data-l]', el).forEach(b => (b.onclick = () => answer(b.dataset.l)));
    el.tabIndex = -1;
    el.onkeydown = e => {
      const c = e.key.toUpperCase();
      if (/^[A-Z0-9]$/.test(c) && !/INPUT|SELECT/.test(e.target.tagName) && KOCH.slice(0, st.level).includes(c)) {
        e.preventDefault();
        answer(c);
      }
    };
    show();
  };
  CA.beepMorse = beep;

  /* ---------- 5. Caesar sprint ---------- */
  GAMES.sprint = el => {
    const W = [
      ...new Set(
        CA.lines
          .join(' ')
          .toUpperCase()
          .match(/[A-Z]{5,9}/g),
      ),
    ];
    el.innerHTML = `<header><h2 class="h4">Caesar sprint</h2><span class="m">${best('sprint') !== undefined ? 'Best: ' + best('sprint') : ''}</span></header><p class="note">Sixty seconds. Each word is in a different Caesar shift. Tip: find the shift of one letter, then apply it to all. The commonest letters, E, T and A, are good anchors.</p><button class="b p" data-go>Start</button><div data-b></div>`;
    $('[data-go]', el).onclick = () => {
      $('[data-go]', el).remove();
      let sc = 0,
        n = 0,
        over = false,
        cur,
        sh;
      const B = $('[data-b]', el);
      B.innerHTML = `<div class="hud"><span>Words <b data-s>0</b></span><span class="m" data-t></span></div><div class="telegram" data-c style="font-size:28px;letter-spacing:.15em"></div><div class="row"><label class="f w"><span>Plaintext</span><input data-a autocomplete="off" spellcheck="false"></label><button class="b s" data-p>Pass</button></div><p class="note" data-m aria-live="polite"></p>`;
      const A = $('[data-a]', B),
        next = () => {
          cur = pick(W);
          sh = 1 + Math.floor(Math.random() * 25);
          $('[data-c]', B).textContent = CA.enc('caesar', cur, { shift: sh });
          A.value = '';
          A.focus();
        };
      A.oninput = () => {
        if (over || clean(A.value) !== cur) return;
        sc++;
        $('[data-s]', B).textContent = sc;
        $('[data-m]', B).textContent = `${cur}: shift ${sh} (${AZ[0]}→${AZ[sh]}).`;
        next();
      };
      $('[data-p]', B).onclick = () => {
        $('[data-m]', B).textContent = `It was ${cur}, shift ${sh}.`;
        next();
      };
      clock($('[data-t]', B), 60, () => {
        over = true;
        const nb = record('sprint', sc);
        B.innerHTML =
          `<div class="verdict ${sc >= 5 ? 'good' : 'gold'}"><b>${sc} words</b>${nb ? 'A new best.' : ''}</div><p class="note">A computer tries all 25 shifts in well under a millisecond. That is the whole lesson of [[i-brute]]: a keyspace of 25 is no keyspace at all.</p><button class="b p s" data-again>Again</button>`.replace(
            '[[i-brute]]',
            '<a href="#lesson-i-brute">brute force</a>',
          );
        $('[data-again]', B).onclick = () => GAMES.sprint(el);
        if (sc) S().xp(Math.min(25, sc * 3), 'Caesar sprint');
      });
      next();
    };
  };

  /* ---------- 6. Frequency order ---------- */
  GAMES.freqorder = el => {
    const r = Math.random,
      L = CA.shuffle(
        AZ.filter(c => CA.an.EN[AZ.indexOf(c)] > 0.5),
        r,
      ).slice(0, 7),
      truth = [...L].sort((a, b) => CA.an.EN[AZ.indexOf(b)] - CA.an.EN[AZ.indexOf(a)]),
      chosen = [];
    el.innerHTML = `<header><h2 class="h4">Most common first</h2><span class="m">${best('freqorder') !== undefined ? 'Best: ' + best('freqorder') + '/21' : ''}</span></header><p class="note">Press these letters from the most common in English to the least. Every codebreaker carries this order in their head.</p><div class="row" data-l>${L.map(c => `<button class="b kl" data-c="${c}">${c}</button>`).join('')}</div><p class="m" data-o style="font-size:24px;min-height:1.5em"></p><div data-r></div>`;
    $$('[data-c]', el).forEach(
      b =>
        (b.onclick = () => {
          chosen.push(b.dataset.c);
          b.disabled = true;
          $('[data-o]', el).textContent = chosen.join(' ');
          if (chosen.length < L.length) return;
          // pairs in the right relative order, out of 21
          let p = 0;
          for (let i = 0; i < 7; i++)
            for (let j = i + 1; j < 7; j++) if (truth.indexOf(chosen[i]) < truth.indexOf(chosen[j])) p++;
          const nb = record('freqorder', p);
          $('[data-r]', el).innerHTML =
            `<div class="verdict ${p >= 18 ? 'good' : 'gold'}"><b>${p} of 21</b>pairs in the right order${nb ? ' · a new best' : ''}</div>${CA.hb(
              truth.map(c => [
                c,
                CA.an.EN[AZ.indexOf(c)],
                CA.an.EN[AZ.indexOf(c)].toFixed(1) + '%',
                chosen.indexOf(c) === truth.indexOf(c),
              ]),
            )}<p class="note">Highlighted letters were in exactly the right place. The full order begins E T A O I N S H R D L U: “etaoin shrdlu”, once the two left columns of a Linotype keyboard.</p><button class="b p s" data-again>Again</button>`;
          $('[data-again]', el).onclick = () => GAMES.freqorder(el);
          if (p >= 15) S().xp(5, 'Letter frequencies');
        }),
    );
  };

  /* ---------- 7. Timeline order ---------- */
  const year = d => {
    const m = String(d).match(/(\d{1,4})/);
    if (!m) return NaN;
    return /BC/.test(d) ? -m[1] : +m[1];
  };
  GAMES.timeline = el => {
    const T = CA.timeline.filter(e => !isNaN(year(e[0]))),
      r = Math.random;
    let set;
    for (let tries = 0; tries < 50; tries++) {
      set = CA.shuffle(T, r).slice(0, 5);
      if (new Set(set.map(e => year(e[0]))).size === 5) break;
    }
    const truth = [...set].sort((a, b) => year(a[0]) - year(b[0])),
      chosen = [];
    el.innerHTML = `<header><h2 class="h4">Which came first?</h2><span class="m">${best('timeline') !== undefined ? 'Best: ' + best('timeline') + '/10' : ''}</span></header><p class="note">Press the events from the earliest to the latest.</p><div class="ev" data-e>${set
      .map(
        (e, k) =>
          `<button class="opt" data-k="${k}">${inl(e[1].replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2').replace(/\[\[([^\]]+)\]\]/g, '$1'))}</button>`,
      )
      .join('')}</div><div data-r></div>`;
    $$('[data-k]', el).forEach(
      b =>
        (b.onclick = () => {
          chosen.push(set[+b.dataset.k]);
          b.disabled = true;
          b.insertAdjacentHTML('afterbegin', `<b class="gold">${chosen.length}.</b> `);
          if (chosen.length < 5) return;
          let p = 0;
          for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) if (year(chosen[i][0]) < year(chosen[j][0])) p++;
          const nb = record('timeline', p);
          $('[data-r]', el).innerHTML =
            `<div class="verdict ${p >= 9 ? 'good' : 'gold'}"><b>${p} of 10</b>pairs in order${nb ? ' · a new best' : ''}</div><ol class="steps">${truth
              .map(
                e =>
                  `<li class="${chosen.indexOf(e) === truth.indexOf(e) ? 'solved' : 'possible'}"><span>${inl(e[1])}</span><small>${h(e[0])}</small></li>`,
              )
              .join(
                '',
              )}</ol><p><a href="#timeline">The whole timeline</a> <button class="b p s" data-again>Again</button></p>`;
          $('[data-again]', el).onclick = () => GAMES.timeline(el);
          if (p >= 8) S().xp(5, 'History in order');
        }),
    );
  };

  /* ---------- 8. Moved or replaced? ---------- */
  const KINDS = {
    trans: [
      'Transposition',
      'The letters are only moved. Their counts are exactly those of English: E, T and A still lead, and the IC stays near 0.066.',
    ],
    mono: [
      'Simple substitution',
      'Each letter is replaced by one other. The bars are English bars under new names: still a few tall and many short, and the IC stays near 0.066.',
    ],
    poly: [
      'Polyalphabetic',
      'Each letter is replaced in several ways. The bars flatten and the IC falls towards 0.038, the value for random letters.',
    ],
  };
  GAMES.family = el => {
    let round = 0,
      sc = 0;
    const play = () => {
      if (round === 8) {
        const nb = record('family', sc);
        el.innerHTML =
          `<header><h2 class="h4">Moved or replaced?</h2></header><div class="verdict ${sc >= 7 ? 'good' : 'gold'}"><b>${sc} of 8</b>${nb ? 'A new best.' : ''}</div><p class="note">This is the first question for any ciphertext. The full method is in [[recognise]].</p><button class="b p s" data-again>Again</button>`.replace(
            '[[recognise]]',
            '<a href="#lesson-recognise">Recognising cipher families</a>',
          );
        $('[data-again]', el).onclick = () => GAMES.family(el);
        if (sc >= 6) S().xp(10, 'Cipher families');
        return;
      }
      const r = Math.random,
        kind = pick(Object.keys(KINDS), r),
        t = clean(CA.shuffle(CA.lines, r).slice(0, 3).join(' ')),
        ct =
          kind === 'trans'
            ? CA.enc(pick(['columnar', 'railfence', 'scytale'], r), t)
            : kind === 'mono'
              ? CA.enc('substitution', t, { key: CA.shuffle(AZ, r).join('') })
              : CA.enc(pick(['vigenere', 'beaufort'], r), t, {
                  key: pick(['LANTERN', 'HARBOUR', 'WINTERS', 'FALCON'], r),
                }),
        c = CA.an.counts(ct),
        ic = CA.an.ic(ct);
      el.innerHTML = `<header><h2 class="h4">Moved or replaced? <span class="m">${round + 1} of 8</span></h2><span class="m">Score ${sc}</span></header><div class="telegram" style="font-size:16px">${CA.group(ct)}</div>${CA.bars(c, AZ, { h: 90, alt: 'Letter counts' })}<div class="row">${Object.entries(
        KINDS,
      )
        .map(([k, v]) => `<button class="b" data-k="${k}">${v[0]}</button>`)
        .join('')}</div><p data-m aria-live="polite"></p>`;
      $$('[data-k]', el).forEach(
        b =>
          (b.onclick = () => {
            const ok = b.dataset.k === kind;
            sc += ok;
            round++;
            $$('[data-k]', el).forEach(x => (x.disabled = true));
            $('[data-m]', el).innerHTML =
              `${ok ? '<b class="good">Right.</b>' : `<b class="bad">It was ${KINDS[kind][0].toLowerCase()}.</b>`} IC ${ic.toFixed(3)}. ${KINDS[kind][1]} <button class="b p s" data-n>Next</button>`;
            $('[data-n]', el).onclick = play;
            $('[data-n]', el).focus();
          }),
      );
    };
    play();
  };

  // shared with widgets-play2.js
  CA.play = { GAMES, record, best, clock, pick, fmtT, steps: (...a) => steps(...a), choice: (...a) => choice(...a) };
  CA.GAMES = [
    ['cryptogram', 'Cryptogram', 'Break a famous quotation letter by letter.', 'Substitution'],
    ['lightning', 'Lightning round', 'Sixty seconds of questions from your lessons.', 'Quiz'],
    ['memory', 'Memory match', 'Match twelve signalling systems to their output.', 'Encodings'],
    ['morse', 'Morse by ear', 'Learn Morse the way operators did: by sound, at speed.', 'Listening'],
    ['sprint', 'Caesar sprint', 'How many shifted words can you read in a minute?', 'Speed'],
    ['freqorder', 'Most common first', 'Put letters in their English frequency order.', 'Statistics'],
    ['timeline', 'Which came first?', 'Order five moments from four thousand years of secrets.', 'History'],
    ['family', 'Moved or replaced?', 'Tell transposition from substitution by the bars alone.', 'Analysis'],
  ];

  /* ====================================================================================
     Guided walkthroughs: the learner makes each deduction; the page checks and explains.
     ==================================================================================== */
  const steps = (el, title, intro, S0) => {
    el.innerHTML = `<header><h2 class="h4">${title}</h2><span class="m" data-n></span></header><p class="note">${intro}</p><div data-s></div>`;
    const box = $('[data-s]', el),
      log = [];
    let i = 0;
    const go = () => {
      $('[data-n]', el).textContent = i < S0.length ? `Step ${i + 1} of ${S0.length}` : 'Done';
      const done = log.map(x => `<div class="wdone">${x}</div>`).join('');
      if (i >= S0.length) return (box.innerHTML = done);
      box.innerHTML = done + '<div class="wstep"></div>';
      S0[i]($('.wstep', box), summary => {
        log.push(summary);
        i++;
        go();
      });
    };
    go();
  };
  const choice = (el, q, opts, right, why, next, extra = '') => {
    el.innerHTML = `${extra}<p class="lq">${q}</p><div class="row">${opts.map((o, k) => `<button class="b" data-k="${k}">${h(o)}</button>`).join('')}</div><p data-m aria-live="polite"></p>`;
    $$('[data-k]', el).forEach(
      b =>
        (b.onclick = () => {
          const k = +b.dataset.k,
            ok = Array.isArray(right) ? right.includes(k) : k === right;
          $('[data-m]', el).innerHTML = ok
            ? `<b class="good">Yes.</b> ${why} <button class="b p s" data-c>Continue</button>`
            : `<b class="bad">Not quite.</b> Look again: ${typeof why === 'string' ? 'the chart above holds the answer.' : ''}`;
          const c = $('[data-c]', el);
          if (c) {
            $$('[data-k]', el).forEach(x => (x.disabled = true));
            c.onclick = () => next(k);
            c.focus();
          }
        }),
    );
  };

  /* --- Substitution, by frequency and words --- */
  w('walk', {
    init(el, kind) {
      (kind === 'vig' ? walkVig : walkSub)(el);
    },
  });
  const walkSub = el => {
    const pt = (CA.PT + ' ' + CA.lines.slice(0, 10).join(' ')).toUpperCase(),
      r = CA.rng('walk-sub'),
      key = CA.shuffle(AZ, r),
      E = c => (AZ.includes(c) ? key[AZ.indexOf(c)] : c),
      ct = [...pt].map(E).join(''),
      D = {},
      cnt = CA.an.counts(ct),
      top = AZ[cnt.indexOf(Math.max(...cnt))],
      eOpts = [
        top,
        ...CA.shuffle(
          AZ.filter(c => c !== top),
          r,
        ).slice(0, 3),
      ].sort(),
      view = () =>
        `<div class="walktext" tabindex="0" role="region" aria-label="The message so far">${h(ct)
          .split('')
          .map(c => (D[c] ? `<b class="good">${D[c].toLowerCase()}</b>` : AZ.includes(c) ? `<span>${c}</span>` : c))
          .join('')}</div>`;
    const words = ct.split(/[^A-Z]+/).filter(Boolean),
      tri = {};
    words.filter(x => x.length === 3).forEach(x => (tri[x] = (tri[x] || 0) + 1));
    const the = Object.entries(tri).sort((a, b) => b[1] - a[1])[0][0],
      ones = words.filter(x => x.length === 1),
      one = ones[0];
    steps(
      el,
      'Break a substitution with me',
      'Below is a long message in a simple substitution: every letter has been swapped for another, always the same one. Spaces were left in, as in a newspaper cryptogram. You will make each deduction; the page checks it.',
      [
        (s, next) =>
          choice(
            s,
            'Count the letters. Which cipher letter most likely stands for E?',
            eOpts,
            eOpts.indexOf(top),
            `${top} is the tallest bar, at ${((cnt[AZ.indexOf(top)] / clean(ct).length) * 100).toFixed(1)}% of the letters. E makes up about 12.7% of English, more than any other letter.`,
            () => {
              D[top] = 'E';
              next(`<b>E</b> = ${top}: the most frequent cipher letter.`);
            },
            CA.bars(cnt, AZ, { h: 100, alt: 'Cipher letter counts' }) + view(),
          ),
        (s, next) => {
          const opts = ['THE', 'AND', 'FOR', 'ARE'],
            ends = the[2] === top;
          choice(
            s,
            `The commonest three-letter word is <b class="m">${the}</b>, and it appears ${tri[the]} times${ends ? `. It ends in ${top}, which you think is E` : ''}. Which English word is it?`,
            opts,
            0,
            `THE is the most common word in English. That gives T and H as well.`,
            () => {
              D[the[0]] = 'T';
              D[the[1]] = 'H';
              D[the[2]] = 'E';
              next(`<b>THE</b> = ${the}: so T = ${the[0]} and H = ${the[1]}.`);
            },
            view(),
          );
        },
        (s, next) => {
          if (!one) return next('No one-letter words in this text.');
          const real = pt.split(/[^A-Z]+/)[words.indexOf(one)] || 'A';
          choice(
            s,
            `The cipher letter <b class="m">${one}</b> stands alone as a word, ${ones.filter(x => x === one).length} times. In English a one-letter word is almost always…`,
            ['A', 'I', 'O', 'S'],
            real === 'I' ? 1 : 0,
            `Only A and I are ordinary one-letter words. Here it is ${real}${real === 'A' ? ': I would need a capital in the middle of a sentence, and “a” is far more common' : ''}.`,
            () => {
              D[one] = real;
              next(`<b>${real}</b> = ${one}: a one-letter word.`);
            },
            view(),
          );
        },
        (s, next) => {
          // pattern step: a word whose only unknown letters make one English word
          const known = new Set(Object.keys(D)),
            cand = words.find(x => x.length >= 4 && x.length <= 7 && [...x].filter(c => !known.has(c)).length === 1);
          if (!cand) return next('Patterns: skipped.');
          const real = [...cand].map(c => AZ[key.indexOf(c)]).join(''),
            miss = [...cand].find(c => !known.has(c)),
            shown = [...cand].map(c => (D[c] ? D[c] : '_')).join('');
          s.innerHTML = `${view()}<p class="lq">The cipher word <b class="m">${cand}</b> now reads <b class="m">${shown}</b>. Type the whole English word.</p><div class="row"><label class="f"><span>Word</span><input data-w autocomplete="off"></label><button class="b p s" data-g>Check</button><button class="b s" data-x>Show me</button></div><p data-m aria-live="polite"></p>`;
          const fin = () => {
            D[miss] = AZ[key.indexOf(miss)];
            next(
              `<b>${real}</b> = ${cand}: one unknown letter, filled in from the shape of the word. That gives ${D[miss]} = ${miss}.`,
            );
          };
          $('[data-g]', s).onclick = () =>
            clean($('[data-w]', s).value) === real
              ? fin()
              : ($('[data-m]', s).innerHTML = '<b class="bad">Not that.</b> Only one blank to fill.');
          $('[data-w]', s).onkeydown = e => e.key === 'Enter' && $('[data-g]', s).click();
          $('[data-x]', s).onclick = fin;
        },
        (s, next) => {
          s.innerHTML = `${view()}<p class="lq">You now know ${Object.keys(D).length} letters, which already cover ${Math.round(
            (clean(ct)
              .split('')
              .filter(c => D[c]).length /
              clean(ct).length) *
              100,
          )}% of the text. A person carries on like this, word by word. A computer does the same thing by hill climbing: it swaps two letters of the key, keeps the swap if the text looks more like English, and repeats thousands of times.</p><button class="b p" data-g>Let the computer finish</button>`;
          $('[data-g]', s).onclick = () => {
            AZ.forEach((p, i) => (D[key[i]] = p));
            next(
              `${view()}<p><b class="good">Broken.</b> The key was ${key.join('')}. The whole method in four moves: count letters, find THE, use one-letter words, then let word shapes do the rest. Read why it works in <a href="#lesson-frequency">Frequency analysis</a>; let a machine do it in <a href="#lab-solver">the substitution solver</a>.</p>`,
            );
            S().xp(10, 'Walkthrough: substitution');
            record('walk-sub', 1);
          };
        },
      ],
    );
  };

  /* --- Vigenère: Kasiski, IC, then column by column --- */
  const walkVig = el => {
    const KEY = 'LANTERN',
      pt = clean(CA.PT + ' ' + CA.lines.slice(0, 12).join(' ')),
      ct = CA.enc('vigenere', pt, { key: KEY }),
      ks = CA.an.kasiski(ct),
      found = [];
    steps(
      el,
      'Break a Vigenère cipher with me',
      'This message is in a Vigenère cipher with an unknown keyword. Babbage and Kasiski broke it in the nineteenth century in three moves: find the key length, split the text into columns, and solve each column as a Caesar cipher.',
      [
        (s, next) => {
          const rep = ks.reps.slice(0, 6);
          const fac = ks.factors,
            F = Object.entries(fac)
              .map(([k, v]) => [+k, v])
              .filter(x => x[0] <= 16)
              .sort((a, b) => a[0] - b[0]);
          choice(
            s,
            'The same three letters often repeat because the same word met the same part of the key. The distances between repeats are multiples of the key length. Which length do most distances share?',
            ['3', '5', '7', '11'],
            2,
            'Seven. 2 and 3 score well too, but they are factors of many numbers by chance; the largest length with a tall bar is the best guess, and the next step checks it.',
            () => next('<b>Key length 7</b>, from repeated trigrams (Kasiski, 1863).'),
            `<div class="telegram" style="font-size:15px">${CA.group(ct.slice(0, 200))}…</div>${rep.length ? `<p class="note">Repeats: ${rep.map(x => `<b class="m">${x.g}</b> at distance ${x.d.join(', ')}`).join('; ')}</p>` : ''}${
              F.length
                ? CA.bars(
                    F.map(x => x[1]),
                    F.map(x => x[0]),
                    { h: 100, alt: 'How many distances each length divides', hi: i => F[i][0] === 7 },
                  )
                : ''
            }`,
          );
        },
        (s, next) => {
          const ics = [...Array(12).keys()].map(k => CA.an.periodIC(ct, k + 1));
          choice(
            s,
            'Check it another way. Cut the text into k columns and take the index of coincidence of each. When k is right, every column is a plain Caesar cipher, so its IC jumps to English, about 0.066. At which k does it first jump?',
            ['4', '6', '7', '9'],
            2,
            `At 7 the average IC is ${ics[6].toFixed(3)}, against about 0.04 elsewhere. 14 would also be high, being a multiple of 7.`,
            () => next(`<b>Confirmed</b> by the index of coincidence: ${ics[6].toFixed(3)} at k = 7 (Friedman, 1922).`),
            CA.bars(
              ics,
              ics.map((_, i) => i + 1),
              { h: 110, alt: 'Average IC by number of columns', fmt: v => v.toFixed(3), hi: i => i === 6 },
            ),
          );
        },
        (s, next) => {
          const col = CA.an.columns(ct, 7)[0],
            chi = CA.an.caesar(col).map(x => x.chi),
            bestS = chi.indexOf(Math.min(...chi));
          choice(
            s,
            `Column 1 holds every seventh letter, all shifted by the same key letter. Try all 26 shifts and measure each against English with chi-squared: lower is more English. Which key letter fits column 1?`,
            [AZ[bestS], AZ[(bestS + 4) % 26], AZ[(bestS + 13) % 26], AZ[(bestS + 19) % 26]].sort(),
            [AZ[bestS], AZ[(bestS + 4) % 26], AZ[(bestS + 13) % 26], AZ[(bestS + 19) % 26]].sort().indexOf(AZ[bestS]),
            `${AZ[bestS]}: shift ${bestS} gives chi-squared ${chi[bestS].toFixed(0)}, far below the others.`,
            () => {
              found[0] = AZ[bestS];
              next(`<b>Column 1</b>: key letter ${AZ[bestS]}.`);
            },
            CA.bars(chi, AZ, {
              h: 110,
              alt: 'Chi-squared for each shift of column 1',
              fmt: v => v.toFixed(0),
              hi: i => i === bestS,
            }),
          );
        },
        (s, next) => {
          const all = CA.an.columns(ct, 7).map(c => {
            const chi = CA.an.caesar(c).map(x => x.chi);
            return AZ[chi.indexOf(Math.min(...chi))];
          });
          s.innerHTML = `<p class="lq">The other six columns work the same way. Their best shifts:</p><div class="row">${all.map((c, i) => `<span class="stat">Column ${i + 1}<b class="gold">${c}</b></span>`).join('')}</div><button class="b p" data-g>Read the message</button>`;
          $('[data-g]', s).onclick = () => {
            next(
              `<b class="good">The keyword is ${all.join('')}.</b>${out(CA.an.segment ? CA.an.segment(CA.dec('vigenere', ct, { key: all.join('') }).slice(0, 220)) : CA.dec('vigenere', ct, { key: all.join('') }).slice(0, 220))}<p>“Le chiffre indéchiffrable” fell to arithmetic: a repeating key makes a repeating pattern. The cure is a key as long as the message that is never reused: the <a href="#lesson-otp">one-time pad</a>. Try your own text in <a href="#lab-vigsolver">the Vigenère breaker</a>.</p>`,
            );
            S().xp(10, 'Walkthrough: Vigenère');
            record('walk-vig', 1);
          };
        },
      ],
    );
  };

  /* ---------- Diffie–Hellman with paint ---------- */
  const mix = cs => cs.reduce((a, c) => a.map((v, i) => v + c[i] / cs.length), [0, 0, 0]).map(Math.round),
    rgb = c => `rgb(${c.join(',')})`,
    PAINT = {
      yellow: [240, 200, 40],
      red: [200, 40, 50],
      blue: [40, 80, 200],
      green: [40, 150, 70],
      teal: [30, 150, 160],
      orange: [235, 120, 30],
      purple: [120, 50, 160],
    };
  w('paint', {
    title: 'Diffie–Hellman with paint',
    note: 'Mixing paint is easy; unmixing it is practically impossible. Diffie–Hellman uses a mathematical operation with the same property, so two people can agree a secret colour in public.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        `<div class="row">${['Public', 'Alice’s secret', 'Bob’s secret']
          .map(
            (l, k) =>
              `<label class="f"><span>${l}</span><select data-p="${k}">${Object.keys(PAINT)
                .map(p => `<option${p === ['yellow', 'red', 'blue'][k] ? ' selected' : ''}>${p}</option>`)
                .join('')}</select></label>`,
          )
          .join('')}</div><div data-pl></div><div data-v></div>`,
      );
      const STEPS = [
        'Alice and Bob agree a public colour. Eve sees it.',
        'Each mixes in a secret colour that never leaves home.',
        'They swap the mixtures in public. Eve sees both.',
        'Each adds their own secret to the other’s mixture.',
        'Both now hold the same colour: public + Alice + Bob. Eve can only combine what she saw.',
      ];
      const draw = i => {
        const [P, A, B] = $$('[data-p]', el).map(s => PAINT[s.value]),
          pa = mix([P, A]),
          pb = mix([P, B]),
          shared = mix([P, A, B]),
          eve = mix([P, A, P, B]),
          pot = (c, l, show = true) =>
            `<div class="pot${show ? '' : ' off'}"><i style="background:${show ? rgb(c) : 'transparent'}"></i><small>${l}</small></div>`;
        $('[data-v]', el).innerHTML =
          `<p class="lq">${STEPS[i]}</p><div class="dh"><div><b>Alice</b>${pot(P, 'public', 1)}${pot(A, 'secret', i >= 1)}${pot(pa, 'public + secret', i >= 1)}${pot(pb, 'from Bob', i >= 2)}${pot(shared, 'shared', i >= 3)}</div><div class="eve"><b>Eve sees</b>${pot(P, 'public', 1)}${pot(pa, 'Alice’s mixture', i >= 2)}${pot(pb, 'Bob’s mixture', i >= 2)}${pot(eve, 'her best try', i >= 4)}</div><div><b>Bob</b>${pot(P, 'public', 1)}${pot(B, 'secret', i >= 1)}${pot(pb, 'public + secret', i >= 1)}${pot(pa, 'from Alice', i >= 2)}${pot(shared, 'shared', i >= 3)}</div></div>${
            i >= 4
              ? `<p class="note">Eve’s mix has the public colour twice, so it is a different shade. In the real thing the paint is a number: public g and p; Alice sends g<sup>a</sup> mod p, Bob sends g<sup>b</sup> mod p, and both compute g<sup>ab</sup> mod p. Unmixing is the <a href="#lesson-hard-problems">discrete logarithm problem</a>. Do it with numbers in <a href="#lab-dh">the Diffie–Hellman instrument</a>.</p>`
              : ''
          }`;
      };
      let cur = 0;
      const pl = CA.player($('[data-pl]', el), STEPS.length - 1, i => draw((cur = i)));
      el.addEventListener('change', () => draw(cur));
      draw(0);
      return pl;
    },
  });

  /* ---------- Language fingerprints ---------- */
  const LANG = {
    English: CA.an.EN,
    French: [
      7.64, 0.9, 3.26, 3.67, 14.72, 1.07, 0.87, 0.74, 7.53, 0.61, 0.07, 5.46, 2.97, 7.1, 5.8, 2.52, 1.36, 6.69, 7.95,
      7.24, 6.31, 1.84, 0.05, 0.43, 0.13, 0.33,
    ],
    German: [
      6.52, 1.89, 2.73, 5.08, 16.4, 1.66, 3.01, 4.58, 6.55, 0.27, 1.42, 3.44, 2.53, 9.78, 2.59, 0.67, 0.02, 7.0, 7.27,
      6.15, 4.17, 0.85, 1.92, 0.03, 0.04, 1.13,
    ],
    Spanish: [
      11.53, 2.22, 4.02, 5.01, 12.18, 0.69, 1.77, 0.7, 6.25, 0.49, 0.01, 4.97, 3.16, 6.71, 8.68, 2.51, 0.88, 6.87, 7.98,
      4.63, 2.93, 1.14, 0.02, 0.22, 1.01, 0.47,
    ],
    Italian: [
      11.75, 0.93, 4.5, 3.74, 11.79, 1.15, 1.64, 0.64, 10.14, 0.01, 0.01, 6.51, 2.51, 6.88, 9.83, 3.06, 0.51, 6.37,
      4.98, 5.62, 3.01, 2.1, 0.03, 0.01, 0.02, 1.18,
    ],
  };
  const SAMPLES = {
    English: 'The weather was cold and the station was empty when the last train finally arrived from the north.',
    French: 'Le temps était froid et la gare était vide quand le dernier train est enfin arrivé du nord.',
    German: 'Das Wetter war kalt und der Bahnhof war leer, als der letzte Zug endlich aus dem Norden ankam.',
    Spanish: 'El tiempo era frío y la estación estaba vacía cuando el último tren llegó por fin desde el norte.',
    Italian: 'Il tempo era freddo e la stazione era vuota quando l’ultimo treno arrivò finalmente dal nord.',
  };
  const fold = t =>
    String(t)
      .normalize('NFD')
      .replace(/ß/g, 'SS')
      .replace(/[\u0300-\u036f]/g, '');
  CA.langGuess = (t, sorted) => {
    const c = CA.an.counts(fold(t)),
      n = c.reduce((a, b) => a + b, 0) || 1,
      p = c.map(x => (x / n) * 100),
      ps = [...p].sort((a, b) => b - a);
    return Object.entries(LANG)
      .map(([l, f]) => {
        const e = sorted ? [...f].sort((a, b) => b - a) : f,
          o = sorted ? ps : p;
        return [l, e.reduce((s, x, i) => s + (o[i] - x) ** 2 / Math.max(x, 0.5), 0)];
      })
      .sort((a, b) => a[1] - b[1]);
  };
  w('langid', {
    title: 'Language fingerprints',
    note: 'Every language has its own letter frequencies. Paste text in English, French, German, Spanish or Italian and see which fingerprint it matches. Tables are approximate, after published counts, with accents folded into the plain letters.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        `<label class="f w"><span>Text</span><textarea data-t rows="3">${SAMPLES.French}</textarea></label><div class="row"><label class="f"><span>Sample</span><select data-s>${Object.keys(
          SAMPLES,
        )
          .map(k => `<option${k === 'French' ? ' selected' : ''}>${k}</option>`)
          .join(
            '',
          )}</select></label><label class="f chk"><input type="checkbox" data-x> <span>Encipher it first with a random substitution</span></label><label class="f chk"><input type="checkbox" data-o> <span>Compare sorted shapes only</span></label></div><div data-r aria-live="polite"></div>`,
      );
      const go = () => {
        let t = $('[data-t]', el).value;
        const sub = $('[data-x]', el).checked;
        if (sub) t = CA.enc('substitution', fold(t), { key: CA.shuffle(AZ, CA.rng('lang')).join('') });
        const srt = $('[data-o]', el).checked,
          g = CA.langGuess(t, srt),
          c = CA.an.counts(fold(t)),
          n = c.reduce((a, b) => a + b, 0) || 1,
          mine = c.map(x => (x / n) * 100),
          ref = LANG[g[0][0]];
        $('[data-r]', el).innerHTML =
          (n < 60 ? '<p class="note bad">Under 60 letters the counts are too noisy to trust. Paste more.</p>' : '') +
          CA.hb(
            g.map(([l, d], i) => [l, 1 / (1 + d), d.toFixed(0), i === 0]),
            {},
          ) +
          CA.bars(srt ? [...mine].sort((a, b) => b - a) : mine, srt ? mine.map((_, i) => i + 1) : AZ, {
            ref: srt ? [...ref].sort((a, b) => b - a) : ref,
            names: ['This text', g[0][0]],
            h: 120,
            alt: 'Letter frequencies against the best language',
          }) +
          `<p class="note">${
            sub && !srt
              ? 'The substitution renamed every letter, so the letter-by-letter comparison is now meaningless. Tick “Compare sorted shapes only”: the shape of the curve survives any substitution. That is why frequency analysis works.'
              : srt
                ? 'Sorted from the commonest letter down, the shape belongs to the language, whatever names the letters wear. Languages differ less in shape than in which letter is where, so this is a weaker test, but it survives encryption.'
                : 'Lower distance is a closer match. Look at E in German, A and O in Spanish and Italian, and W and K, which are rare outside English and German.'
          }</p>`;
      };
      $('[data-s]', el).onchange = e => {
        $('[data-t]', el).value = SAMPLES[e.target.value];
        go();
      };
      el.addEventListener('input', go);
      el.addEventListener('change', go);
      go();
    },
  });

  /* ---------- Build a cipher, then watch it be broken ---------- */
  const OPS = {
    caesar: ['Caesar shift', 'sub', (t, a) => CA.enc('caesar', t, { shift: +a || 3 }), '3'],
    atbash: ['Atbash', 'sub', t => CA.enc('atbash', t), ''],
    keyword: ['Keyword substitution', 'sub', (t, a) => CA.enc('keyword', t, { key: a || 'ZEBRA' }), 'ZEBRA'],
    vigenere: ['Vigenère', 'poly', (t, a) => CA.enc('vigenere', t, { key: a || 'KEY' }), 'KEY'],
    reverse: ['Reverse', 'trans', t => [...clean(t)].reverse().join(''), ''],
    rail: ['Rail fence', 'trans', (t, a) => CA.enc('railfence', t, { rails: +a || 3 }), '3'],
    columnar: ['Columnar', 'trans', (t, a) => CA.enc('columnar', t, { key: a || 'LANTERN' }), 'LANTERN'],
    swap: ['Swap neighbours', 'trans', t => clean(t).replace(/(.)(.)/g, '$2$1'), ''],
  };
  w('pipeline', {
    title: 'Build a cipher, then try to keep it',
    note: 'Chain simple steps into a cipher of your own. The panel says what the combination really amounts to; then the Academy’s solver attacks it.',
    init(el) {
      let chain = [
        ['caesar', '3'],
        ['caesar', '10'],
      ];
      el.insertAdjacentHTML(
        'beforeend',
        `<label class="f w"><span>Message</span><textarea data-t rows="2">${CA.lines.slice(0, 3).join(' ')}</textarea></label><div data-c></div><div class="row"><label class="f"><span>Add a step</span><select data-a>${Object.entries(
          OPS,
        )
          .map(([k, v]) => `<option value="${k}">${v[0]}</option>`)
          .join(
            '',
          )}</select></label><button class="b s" data-add>Add</button><button class="b p s" data-sol>Let the solver attack it</button></div><div data-o></div><div data-r aria-live="polite"></div>`,
      );
      const run = () => chain.reduce((t, [k, a]) => OPS[k][2](t, a), clean($('[data-t]', el).value)),
        insight = () => {
          const kinds = chain.map(c => OPS[c[0]][1]),
            all = k => kinds.every(x => x === k),
            vk = chain.filter(c => c[0] === 'vigenere').map(c => clean(c[1]).length || 3),
            lcm = vk.reduce((a, b) => (a * b) / gcd(a, b), 1);
          if (!chain.length) return 'No steps: the message goes out as it is.';
          if (all('sub'))
            return chain.every(c => c[0] === 'caesar')
              ? `Two or more Caesar shifts are just one Caesar shift of ${chain.reduce((s, c) => s + (+c[1] || 3), 0) % 26}. Stacking them adds nothing.`
              : 'Every step swaps letters for letters, so together they are still one simple substitution. Frequency analysis breaks it exactly as before.';
          if (all('trans'))
            return 'Every step only moves letters, so together they are still one transposition: the letter counts are plain English, and anagramming can undo it.';
          if (kinds.every(k => k !== 'trans'))
            return vk.length > 1
              ? `Vigenère keys of lengths ${vk.join(' and ')} combine into one Vigenère key of length ${lcm}. Longer, so harder, but still periodic.`
              : 'Substitutions stacked on a Vigenère are still a Vigenère with a different table: periodic, and Kasiski still finds the period.';
          return 'This mixes substitution and transposition: the combination that the best hand ciphers, such as ADFGVX and the double transposition, were built from. It is genuinely harder: tools that attack one kind are confused by the other.';
        },
        gcd = (a, b) => (b ? gcd(b, a % b) : a),
        draw = () => {
          $('[data-c]', el).innerHTML = `<ol class="chain">${chain
            .map(
              ([k, a], i) =>
                `<li><b>${OPS[k][0]}</b>${OPS[k][3] ? `<input data-i="${i}" value="${h(a)}" aria-label="${OPS[k][0]} key" spellcheck="false">` : ''}<button class="b s" data-u="${i}" aria-label="Move up">↑</button><button class="b s" data-d="${i}" aria-label="Remove">✕</button></li>`,
            )
            .join('')}</ol>`;
          const ct = run();
          $('[data-o]', el).innerHTML =
            out(CA.group(ct)) +
            stats(
              stat('Steps', chain.length),
              stat('IC', CA.an.ic(ct).toFixed(3)),
              stat('English score', CA.an.score(ct).toFixed(2)),
            ) +
            `<p class="note"><b>What this really is:</b> ${insight()}</p>`;
          $$('[data-i]', el).forEach(i => (i.oninput = () => ((chain[+i.dataset.i][1] = i.value), drawOut())));
          $$('[data-d]', el).forEach(b => (b.onclick = () => (chain.splice(+b.dataset.d, 1), draw())));
          $$('[data-u]', el).forEach(
            b =>
              (b.onclick = () => {
                const i = +b.dataset.u;
                if (i) [chain[i - 1], chain[i]] = [chain[i], chain[i - 1]];
                draw();
              }),
          );
        },
        drawOut = () => {
          const ct = run();
          $('[data-o]', el).innerHTML =
            out(CA.group(ct)) +
            stats(
              stat('Steps', chain.length),
              stat('IC', CA.an.ic(ct).toFixed(3)),
              stat('English score', CA.an.score(ct).toFixed(2)),
            ) +
            `<p class="note"><b>What this really is:</b> ${insight()}</p>`;
        };
      $('[data-add]', el).onclick = () => {
        const k = $('[data-a]', el).value;
        if (chain.length < 6) chain.push([k, OPS[k][3]]);
        draw();
      };
      $('[data-t]', el).oninput = drawOut;
      $('[data-sol]', el).onclick = () => {
        const R = $('[data-r]', el);
        R.innerHTML = '<p class="note">The solver is working…</p>';
        CA.job('auto', { text: run() }, R, (r, fin) => {
          if (!fin)
            return (R.innerHTML = `<p class="note">Trying ${h((r.log[r.log.length - 1] || {}).name || '…')}</p>`);
          const b = r.best;
          R.innerHTML =
            b && b.verdict === 'solved'
              ? `<div class="verdict good"><b>Broken</b>as ${h(b.name)}</div>${out(b.spaced)}<p class="note">Your chain was equivalent to a single ${h(b.name)}. Add a transposition and a substitution together to make it work harder.</p>`
              : `<div class="verdict gold"><b>It held</b>against ${r.log.length} automatic attacks</div><p class="note">That means this solver failed, not that the cipher is secure: a determined analyst with more text, a crib, or a smarter search might still win. That gap is why modern ciphers are trusted only after years of public attack.</p>`;
        });
      };
      draw();
    },
  });

  /* ---------- Printable cipher wheel ---------- */
  const disk = (r, inner, label) => {
    const n = 26,
      parts = [];
    parts.push(`<circle r="${r}" fill="#fff" stroke="#000" stroke-width="1.2"/>`);
    parts.push(`<circle r="${r - 34}" fill="none" stroke="#000" stroke-width=".8"/>`);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI - Math.PI / 2,
        b = ((i + 0.5) / n) * 2 * Math.PI - Math.PI / 2,
        x = Math.cos(b) * (r - 17),
        y = Math.sin(b) * (r - 17);
      parts.push(
        `<line x1="${Math.cos(a) * (r - 34)}" y1="${Math.sin(a) * (r - 34)}" x2="${Math.cos(a) * r}" y2="${Math.sin(a) * r}" stroke="#000" stroke-width=".6"/>`,
      );
      parts.push(
        `<text x="${x}" y="${y}" transform="rotate(${(b * 180) / Math.PI + 90} ${x} ${y})" text-anchor="middle" dominant-baseline="central" font-family="Courier New, monospace" font-weight="700" font-size="18">${inner ? AZ[i].toLowerCase() : AZ[i]}</text>`,
      );
    }
    parts.push(
      `<circle r="3" fill="#000"/><text y="${-r + 50}" text-anchor="middle" font-family="Georgia, serif" font-size="10">${label}</text>`,
    );
    return parts.join('');
  };
  w('craft', {
    title: 'Make a paper cipher wheel',
    note: 'Print this page, cut out both disks, put the small one on the large one and push a paper fastener through both centres. Turn the inner disk to any shift.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        `<div class="craft"><svg viewBox="-160 -160 320 320" width="300" height="300" role="img" aria-label="Outer disk, capital letters">${disk(155, false, 'CIPHERTEXT')}</svg><svg viewBox="-160 -160 320 320" width="300" height="300" role="img" aria-label="Inner disk, small letters">${disk(118, true, 'plaintext')}</svg></div><ol class="note"><li>Cut along the outer circle of each disk.</li><li>Lay the small disk on the large one and pin the centres.</li><li>To send with a shift of 3, turn the inner <b>a</b> under the outer <b>D</b>. Read each plain letter on the inside and write the capital beside it.</li><li>Your friend sets the same shift and reads the other way. The shift is your key: agree it in person.</li></ol><div class="row"><button class="b p s" data-p>Print the disks</button><a class="b s" href="#lesson-alberti-disk">Alberti’s disk, the original</a></div>`,
      );
      $('[data-p]', el).onclick = () => {
        document.body.classList.add('print-craft');
        const off = () => {
          document.body.classList.remove('print-craft');
          removeEventListener('afterprint', off);
        };
        addEventListener('afterprint', off);
        print();
      };
    },
  });
})();
