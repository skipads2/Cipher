/* More games, guided exercises and explainers. Uses the helpers that widgets-play.js shares as CA.play. */
(function () {
  const { w, h, $, $$, stat, stats, out, inl } = CA,
    AZ = [...CA.AZ],
    clean = CA.clean,
    S = () => CA.store,
    P = CA.play,
    { GAMES, record, best, clock, pick } = P,
    ix = c => AZ.indexOf(c),
    m26 = x => ((x % 26) + 26) % 26,
    gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a)),
    lesson = (id, t) => `<a href="#lesson-${id}">${t}</a>`;

  const head = (el, title, id, unit = '') =>
    `<header><h2 class="h4">${title}</h2><span class="m">${best(id) !== undefined ? 'Best: ' + best(id) + unit : ''}</span></header>`;

  /* ---------- 1. Spot the flaw ---------- */
  const FLAWS = [
    [
      'A website stores passwords as plain SHA-256 hashes, without salt.',
      [
        'Nothing: SHA-256 is unbroken',
        'Identical passwords give identical hashes, and fast hashes can be guessed billions of times a second',
        'SHA-256 is reversible',
      ],
      1,
      'Use a slow, salted password hash such as Argon2, scrypt or bcrypt.',
      'password-hashing',
    ],
    [
      'An app encrypts photos with AES in ECB mode.',
      [
        'ECB encrypts equal blocks to equal ciphertext, so patterns show through',
        'AES is too weak for photos',
        'ECB needs a longer key',
      ],
      0,
      'Use an authenticated mode such as GCM.',
      'modes',
    ],
    [
      'Two messages are encrypted with AES-GCM using the same key and the same nonce.',
      [
        'Only speed suffers',
        'The keystream repeats: XOR of the ciphertexts gives XOR of the plaintexts, and forgeries become possible',
        'The tag gets longer',
      ],
      1,
      'A nonce must never repeat under one key.',
      'nonces',
    ],
    [
      'A message is encrypted with AES-CBC and no MAC, and the server reports “bad padding” errors.',
      [
        'Padding errors are harmless',
        'A padding-oracle attack can decrypt the message byte by byte',
        'CBC cannot be decrypted at all',
      ],
      1,
      'Authenticate ciphertexts (encrypt-then-MAC, or an AEAD mode) and never reveal why decryption failed.',
      'chosen-ciphertext',
    ],
    [
      'A company invents its own cipher and keeps the design secret “for extra security”.',
      [
        'Secrecy of the design is good practice',
        'Security must rest on the key alone; a secret design gets no public scrutiny and leaks eventually',
        'It is fine if the key is long',
      ],
      1,
      'Kerckhoffs: assume the enemy knows the system.',
      'i-kerckhoffs',
    ],
    [
      'A one-time pad page is used twice to save paper.',
      [
        'It is still perfectly secure',
        'Subtracting the two ciphertexts cancels the key, leaving two plaintexts mixed together',
        'Only the second message is exposed',
      ],
      1,
      'This is how Venona read Soviet traffic.',
      'otp',
    ],
    [
      'An RSA key of 512 bits protects a bank’s website.',
      [
        '512 bits is plenty',
        '512-bit RSA moduli have been factored publicly since 1999; at least 2048 bits are expected',
        'RSA keys never need changing',
      ],
      1,
      'Key sizes must follow the state of factoring.',
      'rsa',
    ],
    [
      'Session keys are made with Math.random().',
      [
        'Any random function will do',
        'It is not a cryptographic generator: its output can be predicted',
        'It is too slow',
      ],
      1,
      'Use crypto.getRandomValues or the system’s secure generator.',
      'randomness',
    ],
    [
      'A login page compares the typed password with the stored one character by character and stops at the first mismatch.',
      [
        'That is efficient and safe',
        'The time taken leaks how many characters were right',
        'It only matters for long passwords',
      ],
      1,
      'Compare in constant time.',
      'timing-attacks',
    ],
    [
      'A messaging app uses the same long-term key for every session and never changes it.',
      [
        'That keeps things simple and safe',
        'If the key ever leaks, every past message can be decrypted: there is no forward secrecy',
        'The messages get longer',
      ],
      1,
      'Use fresh ephemeral keys for each session.',
      'forward-secrecy',
    ],
    [
      'A file is protected by a 4-digit PIN turned directly into an AES key.',
      [
        'AES-256 makes it safe',
        'There are only 10,000 PINs: trying them all takes moments, whatever the cipher',
        'PINs cannot be used with AES',
      ],
      1,
      'The weakest part of the key decides the keyspace.',
      'i-brute',
    ],
    [
      'Messages are encrypted but not authenticated, and an attacker flips bits in transit.',
      [
        'Encryption prevents tampering',
        'Without a MAC, changes go unnoticed; with a stream cipher, flipping a ciphertext bit flips the same plaintext bit',
        'The message just fails to decrypt',
      ],
      1,
      'Encryption is not integrity. Add a MAC or use an AEAD.',
      'hmac',
    ],
  ];
  GAMES.flaw = el => {
    const Q = CA.shuffle(FLAWS, Math.random).slice(0, 6);
    let i = 0,
      sc = 0;
    const ask = () => {
      if (i === Q.length) {
        const nb = record('flaw', sc);
        el.innerHTML =
          head(el, 'Spot the flaw', 'flaw', '/6') +
          `<div class="verdict ${sc >= 5 ? 'good' : 'gold'}"><b>${sc} of 6</b>${nb ? 'A new best.' : ''}</div><p class="note">Almost every real break of modern cryptography is one of these: the algorithm was fine, the use of it was not.</p><button class="b p s" data-again>Again</button>`;
        $('[data-again]', el).onclick = () => GAMES.flaw(el);
        if (sc >= 4) CA.stamp('Audit passed');
        S().xp(sc * 3, 'Spot the flaw');
        return;
      }
      const [q, opts, right, fix, les] = Q[i],
        o = CA.shuffle(
          opts.map((t, k) => [t, k === right]),
          Math.random,
        );
      el.innerHTML = `<header><h2 class="h4">Spot the flaw <span class="m">${i + 1} of ${Q.length}</span></h2><span class="m">Score ${sc}</span></header><p class="lq">${h(q)}</p><p class="note">What is wrong?</p>${o.map((x, k) => `<button class="opt" data-k="${k}">${h(x[0])}</button>`).join('')}<p data-m aria-live="polite"></p>`;
      $$('[data-k]', el).forEach(
        b =>
          (b.onclick = () => {
            const ok = o[+b.dataset.k][1];
            sc += ok;
            $$('[data-k]', el).forEach(x => ((x.disabled = true), o[+x.dataset.k][1] && x.classList.add('right')));
            if (!ok) b.classList.add('wrong');
            $('[data-m]', el).innerHTML =
              `${ok ? '<b class="good">Right.</b>' : '<b class="bad">No.</b>'} ${h(fix)} ${lesson(les, 'Read more')}. <button class="b p s" data-n>Next</button>`;
            i++;
            $('[data-n]', el).onclick = ask;
            $('[data-n]', el).focus();
          }),
      );
    };
    ask();
  };

  /* ---------- 2. Which password is stronger? ---------- */
  const PW = [
    ['password1', 4, 'In every leaked-password list. Guessed instantly.'],
    ['Summer2024!', 12, 'A word, a year and a symbol: the first pattern a cracker tries.'],
    ['P@ssw0rd', 6, 'Swapping letters for symbols fools nobody: crackers apply those swaps automatically.'],
    ['Tr0ub4dor&3', 28, 'A word with substitutions: about 28 bits, as the famous comic estimated.'],
    [
      'correct horse battery staple',
      44,
      'Four random words from a list of 2,048: 4 × 11 = 44 bits, and easy to remember.',
    ],
    ['kX9#vQ2m', 52, 'Eight truly random characters from 94: about 52 bits.'],
    ['qmzhwtrbkcvx', 56, 'Twelve random lowercase letters: 12 × 4.7 ≈ 56 bits. Length beats symbols.'],
    ['ilovemydog', 10, 'A phrase people really use: near the top of any dictionary attack.'],
    ['7 random diceware words', 90, 'Seven words from a 7,776-word list: about 90 bits. Out of reach.'],
    ['123456', 1, 'The most common password on earth.'],
  ];
  GAMES.passwords = el => {
    let set;
    do set = CA.shuffle(PW, Math.random).slice(0, 4);
    while (new Set(set.map(x => x[1])).size < 4);
    const chosen = [],
      truth = [...set].sort((a, b) => a[1] - b[1]);
    el.innerHTML =
      head(el, 'Weakest first', 'passwords', '/6') +
      `<p class="note">Press these passwords from the weakest to the strongest, as a cracker with a dictionary and a fast computer would see them.</p>${set.map((p, k) => `<button class="opt m" data-k="${k}">${h(p[0])}</button>`).join('')}<div data-r></div>`;
    $$('[data-k]', el).forEach(
      b =>
        (b.onclick = () => {
          chosen.push(set[+b.dataset.k]);
          b.disabled = true;
          b.insertAdjacentHTML('afterbegin', `<b class="gold">${chosen.length}.</b> `);
          if (chosen.length < 4) return;
          let p = 0;
          for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) if (chosen[i][1] < chosen[j][1]) p++;
          const nb = record('passwords', p);
          $('[data-r]', el).innerHTML =
            `<div class="verdict ${p === 6 ? 'good' : 'gold'}"><b>${p} of 6</b>pairs in order${nb ? ' · a new best' : ''}</div>${CA.hb(truth.map(x => [h(x[0]), x[1], '≈' + x[1] + ' bits']))}<ul>${truth.map(x => `<li><b class="m">${h(x[0])}</b>: ${h(x[2])}</li>`).join('')}</ul><p class="note">Each bit doubles the work. At ten billion guesses a second, 40 bits fall in under two minutes and 80 bits take millions of years. More in ${lesson('password-hashing', 'Password hashing')} and ${lesson('entropy', 'Entropy')}.</p><button class="b p s" data-again>Again</button>`;
          $('[data-again]', el).onclick = () => GAMES.passwords(el);
          if (p >= 5) S().xp(5, 'Password strength');
        }),
    );
  };

  /* ---------- 3. Flip the bits ---------- */
  GAMES.bits = el => {
    el.innerHTML =
      head(el, 'Flip the bits', 'bits', ' letters') +
      `<p class="note">Sixty seconds. Set the eight bits to the ASCII code of the letter shown. A is 65 = 01000001; each next letter adds one.</p><button class="b p" data-go>Start</button><div data-b></div>`;
    $('[data-go]', el).onclick = () => {
      $('[data-go]', el).remove();
      let sc = 0,
        over = false,
        tgt;
      const B = $('[data-b]', el),
        v = Array(8).fill(0);
      B.innerHTML = `<div class="hud"><span>Letters <b data-s>0</b></span><span class="m" data-t></span></div><p class="lq">Make <b class="gold m" data-l style="font-size:32px"></b> <span class="note" data-c></span></p><div class="bitrow">${v.map((_, i) => `<button class="bit" data-i="${i}" aria-pressed="false"><b>0</b><small>${2 ** (7 - i)}</small></button>`).join('')}</div><p class="m" data-v></p>`;
      const next = () => {
          tgt = pick(AZ);
          $('[data-l]', B).textContent = tgt;
          $('[data-c]', B).textContent = `(code ${tgt.charCodeAt(0)})`;
        },
        show = () => {
          const n = v.reduce((a, b, i) => a + b * 2 ** (7 - i), 0);
          $$('.bit', B).forEach((b, i) => {
            b.querySelector('b').textContent = v[i];
            b.setAttribute('aria-pressed', !!v[i]);
            b.classList.toggle('on', !!v[i]);
          });
          $('[data-v]', B).textContent =
            `${v.join('')} = ${n}${n >= 32 && n < 127 ? ' = “' + String.fromCharCode(n) + '”' : ''}`;
          if (!over && n === tgt.charCodeAt(0)) {
            sc++;
            $('[data-s]', B).textContent = sc;
            next();
          }
        };
      $$('.bit', B).forEach(b => (b.onclick = () => ((v[+b.dataset.i] ^= 1), show())));
      clock($('[data-t]', B), 60, () => {
        over = true;
        const nb = record('bits', sc);
        B.innerHTML = `<div class="verdict ${sc >= 6 ? 'good' : 'gold'}"><b>${sc} letters</b>${nb ? 'A new best.' : ''}</div><p class="note">Every letter you read on a screen is stored like this. Encoding is not encryption: anyone can reverse it. See ${lesson('ascii', 'ASCII')} and ${lesson('number-bases', 'Number bases')}.</p><button class="b p s" data-again>Again</button>`;
        $('[data-again]', B).onclick = () => GAMES.bits(el);
        if (sc) S().xp(Math.min(20, sc * 2), 'Flip the bits');
      });
      next();
      show();
    };
  };

  /* ---------- 4. Clock arithmetic race ---------- */
  GAMES.clock = el => {
    el.innerHTML =
      head(el, 'Clock arithmetic race', 'clock') +
      `<p class="note">Sixty seconds of modular arithmetic: the answer is the remainder after dividing by n, from 0 to n − 1. Like a clock, 9 + 5 on a 12-hour face is 2.</p><button class="b p" data-go>Start</button><div data-b></div>`;
    $('[data-go]', el).onclick = () => {
      $('[data-go]', el).remove();
      let sc = 0,
        ans,
        over = false;
      const B = $('[data-b]', el);
      B.innerHTML = `<div class="hud"><span>Right <b data-s>0</b></span><span class="m" data-t></span></div><p class="lq m" data-q style="font-size:28px"></p><div class="row"><label class="f n"><span>Answer</span><input data-a type="number" inputmode="numeric"></label></div><p class="note" data-m aria-live="polite"></p>`;
      const A = $('[data-a]', B),
        next = () => {
          const n = pick([5, 7, 9, 10, 11, 12, 13, 26]),
            a = Math.floor(Math.random() * 30) + 2,
            b = Math.floor(Math.random() * 20) + 2,
            op = pick(['+', '−', '×']);
          ans = op === '+' ? (a + b) % n : op === '−' ? (((a - b) % n) + n) % n : (a * b) % n;
          $('[data-q]', B).textContent = `${a} ${op} ${b} mod ${n}`;
          A.value = '';
          A.focus();
        };
      A.oninput = () => {
        if (!over && A.value !== '' && +A.value === ans) {
          sc++;
          $('[data-s]', B).textContent = sc;
          $('[data-m]', B).textContent = `${$('[data-q]', B).textContent} = ${ans}`;
          next();
        }
      };
      clock($('[data-t]', B), 60, () => {
        over = true;
        const nb = record('clock', sc);
        B.innerHTML = `<div class="verdict ${sc >= 8 ? 'good' : 'gold'}"><b>${sc} right</b>${nb ? 'A new best.' : ''}</div><p class="note">Caesar is addition mod 26, affine adds multiplication, and RSA is exponentiation mod n. See ${lesson('modular', 'Modular arithmetic')}.</p><button class="b p s" data-again>Again</button>`;
        $('[data-again]', B).onclick = () => GAMES.clock(el);
        if (sc) S().xp(Math.min(20, sc * 2), 'Clock arithmetic');
      });
      next();
    };
  };

  /* ---------- 5. Encipher by hand ---------- */
  GAMES.byhand = el => {
    let round = 0,
      sc = 0;
    const t0 = Date.now(),
      W = [
        ...new Set(
          CA.lines
            .join(' ')
            .toUpperCase()
            .match(/\b[A-Z]{4,6}\b/g),
        ),
      ],
      K = ['CAT', 'SEA', 'KEY', 'BOX', 'RUN', 'MAP', 'OAK'];
    const play = () => {
      if (round === 5) {
        const secs = Math.round((Date.now() - t0) / 1000),
          nb = sc === 5 && record('byhand', secs, (a, b) => a < b);
        el.innerHTML = `<header><h2 class="h4">Encipher by hand</h2></header><div class="verdict ${sc === 5 ? 'good' : 'gold'}"><b>${sc} of 5</b>in ${P.fmtT(secs)}${nb ? ' · a new best' : ''}</div><p class="note">This is what a clerk did for every message, all day. Mistakes were common, and a single slip could give the codebreakers a way in.</p><button class="b p s" data-again>Again</button>`;
        $('[data-again]', el).onclick = () => GAMES.byhand(el);
        S().xp(sc * 2, 'Enciphered by hand');
        return;
      }
      const wd = pick(W),
        key = pick(K),
        ct = CA.enc('vigenere', wd, { key }),
        rows = [...new Set(key)]
          .map(k => `<tr><th>${k}</th>${AZ.map((_, i) => `<td>${AZ[(i + ix(k)) % 26]}</td>`).join('')}</tr>`)
          .join('');
      el.innerHTML = `<header><h2 class="h4">Encipher by hand <span class="m">${round + 1} of 5</span></h2></header><p class="lq">Encipher <b class="m gold">${wd}</b> with the Vigenère key <b class="m gold">${key}</b>.</p><p class="note">Write the key under the word, repeating it: ${[...wd].map((c, i) => `${c}/${key[i % key.length]}`).join(' ')}. Each letter moves forward by its key letter (A = 0, B = 1 …). The rows of the table below do it for you: find the plain letter in the top row and read down to the key letter’s row.</p><div class="scroll"><table class="g"><tr><th><span class="sr">Key letter</span></th>${AZ.map(c => `<th>${c}</th>`).join('')}</tr>${rows}</table></div><div class="row"><label class="f"><span>Ciphertext</span><input data-a autocomplete="off" spellcheck="false"></label><button class="b p s" data-g>Check</button></div><p data-m aria-live="polite"></p>`;
      const A = $('[data-a]', el);
      A.focus();
      $('[data-g]', el).onclick = () => {
        const ok = clean(A.value) === ct;
        sc += ok;
        round++;
        $('[data-m]', el).innerHTML =
          `${ok ? '<b class="good">Correct.</b>' : `<b class="bad">It is ${ct}.</b>`} <button class="b p s" data-n>Next</button>`;
        $('[data-n]', el).onclick = play;
        $('[data-n]', el).focus();
      };
      A.onkeydown = e => e.key === 'Enter' && $('[data-g]', el).click();
    };
    play();
  };

  /* ---------- 6. Key-length detective ---------- */
  GAMES.keylen = el => {
    let round = 0,
      sc = 0;
    const KEYS = ['SUN', 'MOON', 'RIVER', 'GARDEN', 'LANTERN', 'HARBOURS', 'WATCHMAN'];
    const play = () => {
      if (round === 5) {
        const nb = record('keylen', sc);
        el.innerHTML = `<header><h2 class="h4">Key-length detective</h2></header><div class="verdict ${sc >= 4 ? 'good' : 'gold'}"><b>${sc} of 5</b>${nb ? 'A new best.' : ''}</div><p class="note">Once the length is known, a Vigenère is just several Caesar ciphers. ${lesson('key-length', 'Finding the key length')}.</p><button class="b p s" data-again>Again</button>`;
        $('[data-again]', el).onclick = () => GAMES.keylen(el);
        S().xp(sc * 2, 'Key lengths');
        return;
      }
      const key = pick(KEYS),
        pt = clean(CA.shuffle(CA.lines, Math.random).slice(0, 8).join(' ')).slice(0, 320),
        ct = CA.enc('vigenere', pt, { key }),
        ks = CA.an.kasiski(ct),
        reps = ks.reps.filter(r => r.g.length >= 3).slice(0, 6);
      el.innerHTML = `<header><h2 class="h4">Key-length detective <span class="m">${round + 1} of 5</span></h2><span class="m">Score ${sc}</span></header><div class="telegram" style="font-size:15px">${CA.group(ct.slice(0, 160))}…</div><p class="note">Repeated trigrams and the distances between their appearances:</p><ul class="m">${reps.map(r => `<li>${r.g}: ${r.d.join(', ')}</li>`).join('') || '<li>none found</li>'}</ul><p class="lq">How long is the key?</p><div class="row">${[3, 4, 5, 6, 7, 8].map(n => `<button class="b" data-k="${n}">${n}</button>`).join('')}</div><p data-m aria-live="polite"></p>`;
      $$('[data-k]', el).forEach(
        b =>
          (b.onclick = () => {
            const ok = +b.dataset.k === key.length;
            sc += ok;
            round++;
            $$('[data-k]', el).forEach(x => (x.disabled = true));
            const ics = [...Array(10).keys()].map(k => CA.an.periodIC(ct, k + 1));
            $('[data-m]', el).innerHTML =
              `${ok ? '<b class="good">Right.</b>' : `<b class="bad">It was ${key.length}.</b>`} The key was ${key}. The index of coincidence confirms it: columns of the right length read like English.${CA.bars(
                ics,
                ics.map((_, i) => i + 1),
                { h: 80, fmt: v => v.toFixed(3), hi: i => i + 1 === key.length, alt: 'IC by key length' },
              )}<button class="b p s" data-n>Next</button>`;
            $('[data-n]', el).onclick = play;
          }),
      );
    };
    play();
  };

  /* ---------- 7. Pigpen reader ---------- */
  GAMES.pigpen = el => {
    let round = 0,
      sc = 0;
    const t0 = Date.now(),
      W = [
        ...new Set(
          CA.lines
            .join(' ')
            .toUpperCase()
            .match(/\b[A-Z]{4,7}\b/g),
        ),
      ];
    const key = `<details><summary>The pigpen key</summary><div class="pkey">${AZ.map(c => `<span>${CA.pigpen(c)}<b>${c}</b></span>`).join('')}</div><p class="note">A–I sit in a noughts-and-crosses grid, J–R in the same grid with dots, S–V in an X, W–Z in a dotted X. Each letter is drawn as the shape of its cell.</p></details>`;
    const play = () => {
      if (round === 5) {
        const secs = Math.round((Date.now() - t0) / 1000),
          nb = sc === 5 && record('pigpen', secs, (a, b) => a < b);
        el.innerHTML = `<header><h2 class="h4">Pigpen reader</h2></header><div class="verdict ${sc === 5 ? 'good' : 'gold'}"><b>${sc} of 5</b>in ${P.fmtT(secs)}${nb ? ' · a new best' : ''}</div><p class="note">Pigpen looks secret but is only a substitution with drawn symbols: frequency analysis reads it as easily as letters. ${lesson('pigpen', 'Pigpen')}.</p><button class="b p s" data-again>Again</button>`;
        $('[data-again]', el).onclick = () => GAMES.pigpen(el);
        S().xp(sc * 2, 'Pigpen');
        return;
      }
      const wd = pick(W);
      el.innerHTML = `<header><h2 class="h4">Pigpen reader <span class="m">${round + 1} of 5</span></h2><span class="m">${best('pigpen') ? 'Best: ' + P.fmtT(best('pigpen')) : ''}</span></header><div class="pigword" role="img" aria-label="A word in pigpen">${CA.pigText(wd)}</div>${key}<div class="row"><label class="f"><span>The word</span><input data-a autocomplete="off" spellcheck="false"></label><button class="b p s" data-g>Check</button><button class="b s" data-x>Skip</button></div><p data-m aria-live="polite"></p>`;
      const A = $('[data-a]', el),
        fin = ok => {
          sc += ok;
          round++;
          $('[data-m]', el).innerHTML =
            `${ok ? '<b class="good">Correct.</b>' : `<b class="bad">It was ${wd}.</b>`} <button class="b p s" data-n>Next</button>`;
          $('[data-n]', el).onclick = play;
          $('[data-n]', el).focus();
        };
      A.focus();
      $('[data-g]', el).onclick = () =>
        clean(A.value) === wd
          ? fin(1)
          : ($('[data-m]', el).innerHTML = '<b class="bad">Not yet.</b> Check each symbol against the key.');
      A.onkeydown = e => e.key === 'Enter' && $('[data-g]', el).click();
      $('[data-x]', el).onclick = () => fin(0);
    };
    play();
  };

  /* game of the day bonus, called by record() in widgets-play.js */
  CA.onRecord = id => {
    const st = S().s;
    if (id !== (CA.gameOfDay && CA.gameOfDay()) || st.gotd === S().day()) return;
    st.gotd = S().day();
    st.gotds = (st.gotds || 0) + 1;
    S().xp(15, 'Game of the day');
    CA.toast && CA.toast('Game of the day: +15 XP');
  };

  CA.GAMES.push(
    ['flaw', 'Spot the flaw', 'Six real-world mistakes in using cryptography. What went wrong?', 'Modern'],
    ['passwords', 'Weakest first', 'Rank passwords as a cracker sees them.', 'Security'],
    ['bits', 'Flip the bits', 'Set eight bits to spell letters in ASCII.', 'Encoding'],
    ['clock', 'Clock arithmetic race', 'Sixty seconds of mod n sums: the arithmetic of ciphers.', 'Mathematics'],
    ['byhand', 'Encipher by hand', 'Work a Vigenère the way a cipher clerk did.', 'Hand ciphers'],
    ['keylen', 'Key-length detective', 'Read the repeats and name the Vigenère key length.', 'Analysis'],
    ['pigpen', 'Pigpen reader', 'Read words in the Freemasons’ cipher.', 'Symbols'],
  );

  /* ====================== guided exercises ====================== */
  const field = (s, q, want, why, next, extra = '', hint = '') => {
    s.innerHTML = `${extra}<p class="lq">${q}</p><div class="row"><label class="f"><span>Your answer</span><input data-v autocomplete="off" spellcheck="false"></label><button class="b p s" data-g>Check</button>${hint ? '<button class="b s" data-h>Show me</button>' : ''}</div><p data-m aria-live="polite"></p>`;
    const V = $('[data-v]', s),
      ok = () => {
        $('[data-m]', s).innerHTML = `<b class="good">Yes.</b> ${why} <button class="b p s" data-c>Continue</button>`;
        $('[data-c]', s).onclick = next;
        $('[data-c]', s).focus();
      };
    V.focus();
    $('[data-g]', s).onclick = () =>
      String(V.value).trim().toUpperCase().replace(/\s+/g, '') === String(want).toUpperCase()
        ? ok()
        : ($('[data-m]', s).innerHTML =
            `<b class="bad">Not quite.</b> ${hint ? 'Try again, or press “Show me”.' : 'Try again.'}`);
    V.onkeydown = e => e.key === 'Enter' && $('[data-g]', s).click();
    if (hint)
      $('[data-h]', s).onclick = () => {
        $('[data-m]', s).innerHTML = hint + ' <button class="b p s" data-c>Continue</button>';
        V.value = want;
        $('[data-c]', s).onclick = next;
      };
  };
  const pw = (b, e, m) => {
    let r = 1n;
    b = BigInt(b) % BigInt(m);
    e = BigInt(e);
    m = BigInt(m);
    while (e > 0n) {
      if (e & 1n) r = (r * b) % m;
      b = (b * b) % m;
      e >>= 1n;
    }
    return Number(r);
  };
  const inv = (a, m) => {
    for (let x = 1; x < m; x++) if ((a * x) % m === 1) return x;
    return 0;
  };
  w('guide', {
    init(el, kind) {
      ({ rsa: guideRSA, playfair: guidePF, affine: guideAffine })[kind](el);
    },
  });
  const guideRSA = el => {
    const p = 61,
      q = 53,
      n = p * q,
      f = (p - 1) * (q - 1),
      e = 17,
      d = inv(e, f),
      m = 65,
      c = pw(m, e, n);
    P.steps(
      el,
      'Make an RSA key by hand',
      `Real keys use primes hundreds of digits long. These are small enough to check on a calculator: <b>p = ${p}</b> and <b>q = ${q}</b>.`,
      [
        (s, next) =>
          field(
            s,
            `Multiply them: n = p × q. What is n?`,
            n,
            `n = ${n}. It is public, and its security rests on nobody being able to split it back into ${p} × ${q}.`,
            () => next(`<b>n = ${n}</b>, the public modulus.`),
            '',
            `${p} × ${q} = ${n}.`,
          ),
        (s, next) =>
          field(
            s,
            `Now φ(n) = (p − 1)(q − 1). What is it?`,
            f,
            `φ(n) = 60 × 52 = ${f}. It counts the numbers below n with no factor in common with it. Only someone who knows p and q can work it out.`,
            () => next(`<b>φ(n) = ${f}</b>, kept secret.`),
            '',
            `(${p} − 1) × (${q} − 1) = 60 × 52 = ${f}.`,
          ),
        (s, next) =>
          P.choice(
            s,
            `Choose the public exponent e. It must share no factor with ${f}. Which works?`,
            ['12', '15', '17', '26'],
            2,
            `17 is prime and does not divide ${f}. 12, 15 and 26 each share a factor (2, 3 or 5, 2 and 13) with it.`,
            () => next(`<b>e = ${e}</b>: the public key is (n, e) = (${n}, ${e}).`),
          ),
        (s, next) =>
          field(
            s,
            `The private exponent d is the inverse of e modulo φ(n): e × d leaves remainder 1 when divided by ${f}. What is d?`,
            d,
            `${e} × ${d} = ${e * d} = ${Math.floor((e * d) / f)} × ${f} + 1. The extended Euclidean algorithm finds this quickly even for huge numbers.`,
            () => next(`<b>d = ${d}</b>: the private key.`),
            '',
            `Try multiples of ${f} plus 1 until one divides by ${e}: ${f} × ${Math.floor((e * d) / f)} + 1 = ${e * d} = ${e} × ${d}. See ${lesson('extended-euclid', 'the extended Euclidean algorithm')}.`,
          ),
        (s, next) => {
          s.innerHTML = `<p class="lq">Encrypt the message m = ${m} (the letter A in ASCII) with the public key: c = m<sup>e</sup> mod n = ${m}<sup>${e}</sup> mod ${n}.</p><p>Nobody multiplies 65 by itself 17 times. Square and multiply instead: square repeatedly, reducing mod n each time, and multiply the squares the exponent needs (17 = 16 + 1).</p><ol class="m">${[1, 2, 4, 8, 16].map(k => `<li>${m}<sup>${k}</sup> mod ${n} = ${pw(m, k, n)}</li>`).join('')}</ol><p>${m}<sup>17</sup> = ${m}<sup>16</sup> × ${m}<sup>1</sup> → ${pw(m, 16, n)} × ${m} mod ${n} = <b class="gold">${c}</b></p><button class="b p" data-g>Decrypt it with d</button>`;
          $('[data-g]', s).onclick = () =>
            next(
              `<b>c = ${c}</b>. Decrypting: ${c}<sup>${d}</sup> mod ${n} = <b class="good">${pw(c, d, n)}</b>, the original message. That works because e × d ≡ 1 (mod φ(n)). Anyone can lock with (${n}, ${e}); only the holder of ${d} can unlock. ${lesson('rsa', 'More on RSA')}, and ${lesson('shor', 'why quantum computers threaten it')}.`,
            );
          P.record('guide-rsa', 1);
        },
      ],
    );
  };
  const guidePF = el => {
    const key = 'LANTERN',
      sq = CA.square(key),
      pairs = CA.pfPairs('Meet me at the old mill').slice(0, 5),
      pos = c => {
        const i = sq.indexOf(c);
        return [Math.floor(i / 5), i % 5];
      },
      grid = hl => CA.grid({ cells: [...Array(5).keys()].map(r => [...sq.slice(r * 5, r * 5 + 5)]) }, hl),
      rule = pr => {
        const [a, b] = [pos(pr[0]), pos(pr[1])];
        return a[0] === b[0] ? 0 : a[1] === b[1] ? 1 : 2;
      },
      RULES = [
        'Same row: take the letter to the right of each (wrapping round).',
        'Same column: take the letter below each (wrapping round).',
        'Rectangle: take the letter in the same row but the other letter’s column.',
      ];
    const S0 = [
      (s, next) => {
        s.innerHTML = `<p class="lq">The keyword <b class="m">${key}</b>, without repeats, fills the square first; the rest of the alphabet follows, I and J sharing a cell.</p>${grid([])}<p>The message <b>MEET ME AT THE OLD MILL</b> is split into pairs. A doubled letter in a pair is split with an X: <b class="m">${CA.pfPairs('Meet me at the old mill').join(' ')}</b></p><button class="b p s" data-g>Start enciphering</button>`;
        $('[data-g]', s).onclick = () =>
          next(`Square from <b>${key}</b>; pairs ${CA.pfPairs('Meet me at the old mill').join(' ')}.`);
      },
      ...pairs.flatMap(pr => {
        const [a, b] = [pos(pr[0]), pos(pr[1])],
          hl = [
            [a[0], a[1], 'a'],
            [b[0], b[1], 'a'],
          ],
          r = rule(pr),
          ctp = CA.enc('playfair', pr, { key });
        return [
          (s, next) =>
            P.choice(
              s,
              `Pair <b class="m">${pr}</b>. Which rule applies?`,
              ['Same row', 'Same column', 'Rectangle'],
              r,
              RULES[r],
              () => next(`${pr}: ${['same row', 'same column', 'rectangle'][r]}.`),
              grid(hl),
            ),
          (s, next) =>
            field(
              s,
              `Apply it. What does <b class="m">${pr}</b> become?`,
              ctp,
              `${pr} → ${ctp}.`,
              () => next(`<b>${pr} → ${ctp}</b>`),
              grid(hl),
              RULES[r] + ` ${pr} → ${ctp}.`,
            ),
        ];
      }),
      (s, next) => {
        const all = CA.enc('playfair', 'Meet me at the old mill', { key });
        s.innerHTML = `<p class="lq">The rest goes the same way. The whole message: <b class="m gold">${CA.group(all, 2)}</b></p><button class="b p s" data-g>Finish</button>`;
        $('[data-g]', s).onclick = () => {
          P.record('guide-playfair', 1);
          next(
            `Done. Because Playfair works on pairs, single-letter frequency analysis fails, but pair frequencies still leak: see ${lesson('playfair', 'how Playfair was broken')}.`,
          );
        };
      },
    ];
    P.steps(
      el,
      'Encipher Playfair by hand',
      'Playfair, used by the British in the Boer War and the First World War, enciphers two letters at a time with three rules.',
      S0,
    );
  };
  const guideAffine = el => {
    const a = 5,
      b = 8;
    P.steps(
      el,
      'Break an affine cipher from two letters',
      'An affine cipher sends each letter x to a·x + b (mod 26). Know two plaintext letters and their ciphertext, and you can solve for the key, just as with two equations in school.',
      [
        (s, next) =>
          field(
            s,
            `You know that E (4) became ${AZ[m26(a * 4 + b)]} (${m26(a * 4 + b)}) and T (19) became ${AZ[m26(a * 19 + b)]} (${m26(a * 19 + b)}). Subtract the equations: (19 − 4)·a ≡ ${m26(a * 19 + b)} − ${m26(a * 4 + b)} (mod 26). What is the right-hand side, mod 26?`,
            m26(a * 19 + b - (a * 4 + b)),
            `15·a ≡ ${m26(15 * a)} (mod 26).`,
            () => next(`15·a ≡ ${m26(15 * a)} (mod 26).`),
            '',
            `${m26(a * 19 + b)} − ${m26(a * 4 + b)} = ${m26(a * 19 + b) - m26(a * 4 + b)}, which is ${m26(15 * a)} mod 26.`,
          ),
        (s, next) =>
          field(
            s,
            `To get a, multiply by the inverse of 15 mod 26, which is 7 (15 × 7 = 105 = 4 × 26 + 1). What is a = 7 × ${m26(15 * a)} mod 26?`,
            a,
            `a = ${a}.`,
            () => next(`<b>a = ${a}</b>.`),
            '',
            `7 × ${m26(15 * a)} = ${7 * m26(15 * a)} = ${a} mod 26.`,
          ),
        (s, next) =>
          field(
            s,
            `Put a back into E: ${a} × 4 + b ≡ ${m26(a * 4 + b)}. What is b?`,
            b,
            `b = ${b}.`,
            () => next(`<b>b = ${b}</b>. The key is (a, b) = (${a}, ${b}).`),
            '',
            `20 + b ≡ ${m26(a * 4 + b)}, so b = ${m26(a * 4 + b) - 20} mod 26 = ${b}.`,
          ),
        (s, next) => {
          const ct = CA.enc('affine', 'Known plaintext breaks the affine cipher', { a, b });
          s.innerHTML = `<p class="lq">Now decrypt anything: ${out(ct)}</p><button class="b p s" data-g>Decrypt</button>`;
          $('[data-g]', s).onclick = () => {
            P.record('guide-affine', 1);
            next(
              `${out(CA.dec('affine', ct, { a, b }))}<p>Two letters were enough. That is why a ${lesson('known-plaintext', 'known-plaintext attack')} is so dangerous to any cipher with a small, linear key. Hill ciphers fall the same way, with matrices.</p>`,
            );
          };
        },
      ],
    );
  };

  /* ====================== explainers ====================== */
  /* Digraph map */
  w('digraphmap', {
    title: 'Digraph map',
    note: 'Every pair of neighbouring letters, as a 26 × 26 grid: row is the first letter, column the second. English lights up a few bright cells (TH, HE, IN, ER, AN). A substitution moves the bright cells but keeps the pattern; a polyalphabetic cipher smears it flat.',
    fields: [
      ['t', 'Text', 'area', ''],
      [
        'm',
        'Show',
        'select',
        'plain',
        [
          ['plain', 'This text'],
          ['sub', 'After a substitution'],
          ['vig', 'After a Vigenère'],
        ],
      ],
    ],
    init(el) {
      $('textarea', el).value = CA.PT;
    },
    run: v => {
      let t = clean(v.t);
      if (v.m === 'sub') t = CA.enc('substitution', t, { key: CA.shuffle(AZ, CA.rng('dg')).join('') });
      if (v.m === 'vig') t = CA.enc('vigenere', t, { key: 'LANTERN' });
      const g = Array.from({ length: 26 }, () => Array(26).fill(0));
      for (let i = 0; i + 1 < t.length; i++) g[ix(t[i])][ix(t[i + 1])]++;
      const mx = Math.max(1, ...g.flat()),
        top = g
          .flatMap((r, i) => r.map((n, j) => [AZ[i] + AZ[j], n]))
          .sort((a, b) => b[1] - a[1])
          .slice(0, 8);
      return `<div class="dgm" role="img" aria-label="Digraph counts; the commonest are ${top.map(x => x[0]).join(', ')}"><span></span>${AZ.map(c => `<b>${c}</b>`).join('')}${g.map((r, i) => `<b>${AZ[i]}</b>${r.map((n, j) => `<i style="opacity:${n ? 0.12 + 0.88 * (n / mx) : 0.04}" title="${AZ[i]}${AZ[j]}: ${n}"></i>`).join('')}`).join('')}</div><p class="note">Commonest pairs: ${top.map(x => `<b class="m">${x[0]}</b> ${x[1]}`).join(', ')}.</p>`;
    },
  });

  /* IC explained */
  w('icx', {
    title: 'The index of coincidence, worked out',
    note: 'Pick two letters at random from a text. The IC is the chance that they are the same letter. In English that is about 0.066; in random letters it is 1/26, about 0.038.',
    fields: [['t', 'Text', 'area', '']],
    init(el) {
      $('textarea', el).value = 'Attack the eastern gate at dawn';
    },
    run: v => {
      const t = clean(v.t),
        N = t.length,
        c = CA.an.counts(t),
        rows = c.map((n, i) => [AZ[i], n, n * (n - 1)]).filter(r => r[1]),
        sum = rows.reduce((a, r) => a + r[2], 0),
        ic = N > 1 ? sum / (N * (N - 1)) : 0;
      if (N < 2) return '<p class="note">Type at least two letters.</p>';
      return `<div class="scroll"><table class="g"><tr><th>Letter</th>${rows.map(r => `<th>${r[0]}</th>`).join('')}</tr><tr><th>Count n</th>${rows.map(r => `<td>${r[1]}</td>`).join('')}</tr><tr><th>n(n−1)</th>${rows.map(r => `<td>${r[2]}</td>`).join('')}</tr></table></div><p>There are ${N} letters, so ${N} × ${N - 1} = ${N * (N - 1)} ordered ways to pick two different positions. Of those, ${sum} pick the same letter twice (the bottom row, added up).</p><p class="lq">IC = ${sum} ÷ ${N * (N - 1)} = <b class="gold">${ic.toFixed(4)}</b></p>${CA.hb(
        [
          ['This text', ic, ic.toFixed(3), true],
          ['English', 0.066, '0.066'],
          ['Random', 0.0385, '0.038'],
        ],
      )}<p class="note">${N < 60 ? 'With fewer than about 60 letters the IC jumps around a lot. ' : ''}Substitution and transposition leave the IC unchanged, because they only rename or move letters. Polyalphabetic ciphers push it towards random, which is how ${lesson('friedman', 'Friedman’s test')} estimates the key length.</p>`;
    },
  });

  /* Keyword alphabet builder */
  w('kwalpha', {
    title: 'How a keyword alphabet is built',
    note: 'Write the keyword, strike out letters already used, then add the rest of the alphabet in order.',
    fields: [['k', 'Keyword', 'text', 'KANGAROO']],
    run: (v, self) => {
      const k = clean(v.k),
        seq = [...k, ...AZ];
      self.st.seq = seq;
      setTimeout(() => {
        const box = $('[data-kw]', self.el),
          used = new Set();
        if (!box) return;
        CA.player($('[data-pl]', self.el), seq.length, i => {
          used.clear();
          box.innerHTML = seq
            .slice(0, i)
            .map((c, j) => {
              const dup = used.has(c);
              used.add(c);
              return `<span class="${dup ? 'dup' : j < k.length ? 'kw' : ''}">${c}</span>`;
            })
            .join('');
          const alpha = [...new Set(seq.slice(0, i))].join('');
          $('[data-ka]', self.el).innerHTML =
            `<tr><th>Plain</th>${AZ.map(c => `<td>${c}</td>`).join('')}</tr><tr><th>Cipher</th>${AZ.map((_, j) => `<td>${alpha[j] || ''}</td>`).join('')}</tr>`;
        });
      });
      return `<div data-pl></div><div class="kwseq m" data-kw></div><div class="scroll"><table class="g" data-ka></table></div><p class="note">Struck letters were already used. Notice that the end of the alphabet often maps to itself (here: ${[...AZ].filter((c, j) => CA.keyed(k)[j] === c).join(', ') || 'none'}): a weakness of keyword alphabets.</p>`;
    },
  });

  /* Mapping lines */
  w('mapping', {
    title: 'See the substitution',
    note: 'Each line joins a plain letter to the letter that replaces it. Caesar’s lines are parallel; Atbash’s cross in the middle; an affine cipher’s fan out. A random substitution is a tangle.',
    fields: [
      [
        'c',
        'Cipher',
        'select',
        'affine',
        [
          ['caesar', 'Caesar'],
          ['atbash', 'Atbash'],
          ['affine', 'Affine'],
          ['keyword', 'Keyword'],
          ['substitution', 'Random'],
        ],
      ],
      ['a', 'Shift, or a for affine', 'int', 5, [0, 25]],
      ['b', 'b for affine', 'int', 8, [0, 25]],
      ['k', 'Keyword', 'text', 'ZEBRA'],
    ],
    run: v => {
      const f = c =>
          v.c === 'caesar'
            ? CA.enc('caesar', c, { shift: v.a })
            : v.c === 'atbash'
              ? CA.enc('atbash', c)
              : v.c === 'affine'
                ? gcd(v.a, 26) === 1
                  ? CA.enc('affine', c, { a: v.a, b: v.b })
                  : null
                : v.c === 'keyword'
                  ? CA.enc('keyword', c, { key: v.k || 'ZEBRA' })
                  : CA.enc('substitution', c, { key: CA.shuffle(AZ, CA.rng('map')).join('') }),
        map = AZ.map(f);
      if (map.some(x => x === null))
        return `<p class="bad">a = ${v.a} shares a factor with 26, so two letters would map to the same one and decryption would be impossible. Choose a from 1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23 or 25.</p>`;
      const x = i => 14 + i * 22;
      return `<svg viewBox="0 0 586 150" class="mapsvg" role="img" aria-label="Lines from each plain letter to its cipher letter">${AZ.map((c, i) => `<text x="${x(i)}" y="16" text-anchor="middle">${c.toLowerCase()}</text><line x1="${x(i)}" y1="24" x2="${x(ix(map[i]))}" y2="128" stroke-opacity=".8"/>`).join('')}${AZ.map((c, i) => `<text x="${x(i)}" y="146" text-anchor="middle" class="cl">${c}</text>`).join('')}</svg><p class="note">Top: plaintext. Bottom: ciphertext. ${v.c === 'affine' ? `x → ${v.a}x + ${v.b} (mod 26).` : ''}${map.filter((c, i) => c === AZ[i]).length ? ` ${map.filter((c, i) => c === AZ[i]).length} letters map to themselves.` : ''}</p>`;
    },
  });

  /* Tap code with sound */
  const TAP = 'ABCDEFGHIJLMNOPQRSTUVWXYZ';
  let ac;
  const knock = (t0, ctx) => {
    const b = ctx.createBuffer(1, ctx.sampleRate * 0.03, ctx.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 180);
    const s = ctx.createBufferSource();
    s.buffer = b;
    s.connect(ctx.destination);
    s.start(t0);
  };
  w('tapper', {
    title: 'Tap code, out loud',
    note: 'Prisoners of war tapped through walls with a 5 × 5 grid (C stands in for K). Each letter is two groups of knocks: the row, then the column. Listen, or tap your own message on the pad.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        `<div class="row"><label class="f w"><span>Message</span><input data-t value="hello" spellcheck="false"></label><button class="b p s" data-p>Knock it</button></div><div class="tapgrid">${[...TAP].map(c => `<span data-c="${c}">${c}</span>`).join('')}</div><p class="m" data-o></p><h3 class="h4">Tap it yourself</h3><p class="note">Press the pad (or the space bar on it) once per knock. Leave a short pause between the two numbers, and a longer one between letters.</p><button class="b tappad" data-pad>Knock here</button><p class="m" data-r aria-live="polite"></p>`,
      );
      $('[data-p]', el).onclick = () => {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        const t = clean($('[data-t]', el).value).replace(/K/g, 'C').slice(0, 30);
        let at = ac.currentTime + 0.1;
        const seq = [];
        for (const ch of t) {
          const i = TAP.indexOf(ch),
            r = Math.floor(i / 5) + 1,
            c = (i % 5) + 1;
          seq.push([ch, at, r, c]);
          for (let k = 0; k < r; k++) knock(at + k * 0.18, ac);
          at += r * 0.18 + 0.45;
          for (let k = 0; k < c; k++) knock(at + k * 0.18, ac);
          at += c * 0.18 + 0.9;
        }
        $('[data-o]', el).textContent = [...t]
          .map(ch => {
            const i = TAP.indexOf(ch);
            return '•'.repeat(Math.floor(i / 5) + 1) + ' ' + '•'.repeat((i % 5) + 1);
          })
          .join('   ');
        seq.forEach(([ch, t0]) =>
          setTimeout(
            () => {
              $$('[data-c]', el).forEach(x => x.classList.toggle('on', x.dataset.c === ch));
            },
            (t0 - ac.currentTime) * 1000,
          ),
        );
      };
      let taps = [],
        nums = [],
        timer,
        txt = '';
      const flush = () => {
        if (taps.length) nums.push(taps.length);
        taps = [];
        if (nums.length === 2) {
          const [r, c] = nums;
          txt += r <= 5 && c <= 5 ? TAP[(r - 1) * 5 + c - 1] : '?';
          nums = [];
        }
        $('[data-r]', el).textContent = (txt || '…') + (nums.length ? `  (row ${nums[0]}, now the column)` : '');
      };
      $('[data-pad]', el).onclick = () => {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        knock(ac.currentTime, ac);
        taps.push(Date.now());
        clearTimeout(timer);
        timer = setTimeout(flush, 650);
      };
    },
  });

  /* Frequency overlay: break Caesar by sliding */
  w('overlay', {
    title: 'Slide English over the ciphertext',
    note: 'The bars are the ciphertext’s letter counts; the outline is English. Slide English along until the shapes line up. The best fit is the shift, and chi-squared measures the fit as a single number.',
    init(el) {
      const ct = CA.enc('caesar', CA.PT, { shift: 11 });
      el.insertAdjacentHTML(
        'beforeend',
        `<label class="f w"><span>Ciphertext (any Caesar)</span><textarea data-t rows="3">${ct}</textarea></label><label class="f w"><span>Shift English by <b class="m gold" data-sv>0</b></span><input type="range" min="0" max="25" value="0" data-s></label><div data-o aria-live="polite"></div>`,
      );
      const go = () => {
        const t = $('[data-t]', el).value,
          s = +$('[data-s]', el).value,
          c = CA.an.counts(t),
          n = c.reduce((a, b) => a + b, 0) || 1,
          pct = c.map(x => (x / n) * 100),
          ref = AZ.map((_, i) => CA.an.EN[m26(i - s)]),
          chi = CA.an.chi(
            AZ.map((_, i) => c[m26(i + s)]),
            n,
          ),
          all = AZ.map((_, k) =>
            CA.an.chi(
              AZ.map((_, i) => c[m26(i + k)]),
              n,
            ),
          ),
          bestK = all.indexOf(Math.min(...all));
        $('[data-sv]', el).textContent = s;
        $('[data-o]', el).innerHTML =
          CA.bars(pct, AZ, {
            ref,
            names: ['Ciphertext', `English shifted by ${s}`],
            h: 120,
            alt: 'Ciphertext against shifted English',
          }) +
          stats(
            stat('Chi-squared', chi.toFixed(0), s === bestK ? 'good' : ''),
            stat('Best possible', all[bestK].toFixed(0)),
          ) +
          (s === bestK
            ? `<p><b class="good">Lined up: the shift is ${s}.</b></p>${out(CA.dec('caesar', t, { shift: s }).slice(0, 200))}`
            : '<p class="note">Look for E, the tallest English bar, landing on the tallest cipher bar, with the low run J, K and the Q to Z tail matching too.</p>');
      };
      el.addEventListener('input', go);
      go();
    },
  });

  /* Known-plaintext key finder for Vigenère */
  w('kpa', {
    title: 'Known plaintext: find a Vigenère key from a guessed word',
    note: 'Subtract a word you think is in the message from the ciphertext at each position. Where you guessed right, out comes a piece of the key, and keys repeat.',
    init(el) {
      const ct = CA.enc(
        'vigenere',
        'Weather report for the north sector: heavy rain, no movement expected before dawn',
        { key: 'ORCHARD' },
      );
      el.insertAdjacentHTML(
        'beforeend',
        `<div class="row"><label class="f w"><span>Ciphertext</span><textarea data-t rows="2">${ct}</textarea></label><label class="f"><span>Guessed word (crib)</span><input data-c value="WEATHER" spellcheck="false"></label></div><div data-o></div>`,
      );
      const go = () => {
        const t = clean($('[data-t]', el).value),
          c = clean($('[data-c]', el).value);
        if (c.length < 3 || t.length < c.length)
          return ($('[data-o]', el).innerHTML = '<p class="note">Give a crib of three letters or more.</p>');
        const rows = [];
        for (let i = 0; i + c.length <= t.length && i < 80; i++) {
          const k = [...c].map((x, j) => AZ[m26(ix(t[i + j]) - ix(x))]).join(''),
            per = [...Array(Math.floor(c.length / 2)).keys()]
              .map(p => p + 1)
              .find(p => k.slice(p) === k.slice(0, k.length - p)),
            sc = CA.an.score(k);
          rows.push([i, k, per, sc]);
        }
        rows.sort((a, b) => (b[2] ? 1 : 0) - (a[2] ? 1 : 0) || b[3] - a[3]);
        $('[data-o]', el).innerHTML =
          `<div class="scroll"><table class="g"><tr><th>Position</th><th>Key fragment</th><th>Clue</th></tr>${rows
            .slice(0, 8)
            .map(
              (r, j) =>
                `<tr><td>${r[0]}</td><td class="${j === 0 ? 'b' : ''}">${r[1]}</td><td>${r[2] ? `repeats every ${r[2]}: key length ${r[2]}?` : r[3] > -4.6 ? 'reads like a word' : ''}</td></tr>`,
            )
            .join(
              '',
            )}</table></div><p class="note">The top line is the most promising. A fragment that reads as a word, or that repeats, is a key showing through. With WEATHER at position 0, the fragment is ORCHARD: the key itself. This is how the ${lesson('cribs', 'crib')} broke Enigma, and why messages that start the same way are dangerous.</p>`;
      };
      el.addEventListener('input', go);
      go();
    },
  });

  // English sample text, for judging fragments too short for the quadgram score
  let CORP;
  const corpus = () => (CORP = CORP || clean(CA.lines.join(' ') + ' ' + CA.PT));
  /* Two-time pad: crib dragging */
  w('twotime', {
    title: 'The two-time pad',
    note: 'A one-time pad used twice. Subtracting the two ciphertexts removes the key and leaves the two messages tangled together. Drag a likely word along: where it fits one message, the other message shows through.',
    init(el) {
      const r = CA.rng('twotime'),
        P1 = clean('MEET THE COURIER AT THE NORTH GATE AT NINE'),
        P2 = clean('THE PACKAGE IS HIDDEN UNDER THE OLD BRIDGE'),
        n = Math.min(P1.length, P2.length),
        K = [...Array(n)].map(() => Math.floor(r() * 26)),
        C1 = [...P1.slice(0, n)].map((c, i) => AZ[(ix(c) + K[i]) % 26]).join(''),
        C2 = [...P2.slice(0, n)].map((c, i) => AZ[(ix(c) + K[i]) % 26]).join(''),
        D = [...C1].map((c, i) => m26(ix(c) - ix(C2[i])));
      el.insertAdjacentHTML(
        'beforeend',
        `${out('C1 ' + C1 + '\nC2 ' + C2)}<p class="note">C1 − C2, letter by letter, equals P1 − P2: the key has gone.</p><div class="row"><label class="f"><span>Crib</span><input data-c value="THE" spellcheck="false"></label><label class="f w"><span>Position <b class="m gold" data-pv>0</b></span><input type="range" min="0" max="${n - 3}" value="0" data-p></label></div><div data-o aria-live="polite"></div><p class="note">Try THE at every position: a few spots give English letters in the other message. Then guess longer words around them. This is how the Venona project read Soviet messages when pad pages were reused. See ${lesson('otp', 'the one-time pad')}.</p>`,
      );
      const go = () => {
        const c = clean($('[data-c]', el).value),
          p = Math.min(+$('[data-p]', el).value, n - c.length);
        $('[data-pv]', el).textContent = p;
        if (!c) return;
        const as1 = [...c].map((x, j) => AZ[m26(ix(x) - D[p + j])]).join(''),
          as2 = [...c].map((x, j) => AZ[m26(ix(x) + D[p + j])]).join(''),
          line = (lab, frag) => `${lab} ${'·'.repeat(p)}${frag}${'·'.repeat(Math.max(0, n - p - frag.length))}`,
          eng = f => (f.length >= 4 && CA.an.score(f) > -4.6) || corpus().includes(f),
          hit = eng(as1) || eng(as2);
        $('[data-o]', el).innerHTML =
          out(`If message 1 has ${c} here:\n${line('P2', as1)}\nIf message 2 has ${c} here:\n${line('P1', as2)}`) +
          `<p class="note">${hit ? '<b class="good">That looks like English.</b> You may have found a real word, or a false alarm: guess a longer word around it to be sure.' : 'Not English. Move on.'}</p>`;
      };
      el.addEventListener('input', go);
      go();
    },
  });
})();
