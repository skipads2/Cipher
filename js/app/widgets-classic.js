/* Instruments for Modules I to V: ciphers, encodings, signals, machines, steganography. */
(function () {
  const { w, h, $, $$, stat, stats, out, bars, hb, grid, AZ, svg } = CA,
    clean = CA.clean,
    ix = c => AZ.indexOf(c);
  const num = [[...AZ]];

  /* ---------- generic cipher bench ---------- */
  const keyField = k => [
    k.k,
    k.label,
    k.type === 'int' ? 'int' : k.type === 'select' ? 'select' : k.type === 'text' ? 'wide' : 'text',
    k.def,
    k.type === 'int' ? [k.min, k.max] : k.opts,
  ];
  const traceView = (T, i) => {
    const s = T.steps[i - 1],
      G = (s && s.grids) || T.grids,
      hl = s ? s.hl || [] : [];
    const seen = T.write ? T.steps.slice(0, i).map(q => q.hl[0]) : [];
    const from = Math.max(0, i - 16),
      win = T.steps.slice(from, from + 26);
    return (
      `<div class="tape">${win
        .map((q, j) => {
          const n = from + j + 1;
          return `<span class="${n === i ? 'now' : ''}"><i>${h(q.p)}</i>${q.k !== undefined ? `<i>${h(q.k)}</i>` : ''}<i class="${n > i ? 'o' : ''}">${n > i ? '·' : h(q.c)}</i></span>`;
        })
        .join(
          '',
        )}</div><p class="note" style="min-height:3em">${s ? h(s.note) : 'Press Play, or step through one letter at a time.'}</p>` +
      G.map((g, gi) =>
        grid(g, [
          ...seen.filter(q => q[0] === gi).map(q => [q[1], q[2], 'a']),
          ...hl.filter(q => q[0] === gi).map(q => q.slice(1)),
        ]),
      ).join('')
    );
  };
  w('cipher', {
    init(el, id, self) {
      const c = CA.ciphers[id];
      let mode = 'enc';
      el.innerHTML = `<header><h4>${c.name} bench</h4><div class="row c"><button class="b s on" data-m="enc">Encrypt</button><button class="b s" data-m="dec">Decrypt</button></div></header><label class="f w"><span>Message</span><textarea data-t rows="2" spellcheck="false">${h(c.sample)}</textarea></label>${c.keys.length ? `<div class="row">${CA.fields(c.keys.map(keyField), self.id)}</div>` : ''}<div class="out big" data-o aria-live="polite"></div><div class="row"><button class="b s" data-sw>Use result as input</button><button class="b s" data-cp>Copy result</button></div><div data-tr></div><div data-pl></div>`;
      const T = $('[data-t]', el),
        O = $('[data-o]', el);
      let last = '';
      const go = () => {
        const k = CA.vals(el),
          bad = c.bad && c.bad(k);
        try {
          last = bad ? '' : CA[mode](id, T.value, k);
          O.textContent = bad || last || '…';
          O.classList.toggle('bad', !!bad);
        } catch (e) {
          O.textContent = e.message;
        }
        const pl = $('[data-pl]', el),
          tr = $('[data-tr]', el);
        if (bad || !T.value.trim()) {
          pl.innerHTML = tr.innerHTML = '';
          return;
        }
        const src = mode === 'enc' ? T.value : CA.dec(id, T.value, k);
        let t;
        try {
          t = c.trace(src.slice(0, 400), k);
        } catch (e) {
          return;
        }
        if (!t.steps.length) return;
        t.steps = t.steps.slice(0, 80);
        self.pl = CA.player(
          pl,
          t.steps.length,
          i =>
            (tr.innerHTML =
              (mode === 'dec'
                ? '<p class="note">The walk-through shows how this ciphertext was made. Decrypting runs each step backwards.</p>'
                : '') + traceView(t, i)),
        );
      };
      el.addEventListener('input', go);
      $$('[data-m]', el).forEach(
        b =>
          (b.onclick = () => {
            mode = b.dataset.m;
            $$('[data-m]', el).forEach(x => x.classList.toggle('on', x === b));
            go();
          }),
      );
      $('[data-sw]', el).onclick = () => {
        T.value = last;
        mode = mode === 'enc' ? 'dec' : 'enc';
        $$('[data-m]', el).forEach(x => x.classList.toggle('on', x.dataset.m === mode));
        go();
      };
      $('[data-cp]', el).onclick = e => CA.copy(last, e.target);
      go();
    },
  });

  w('code', {
    init(el, id) {
      const c = CA.codes[id],
        ex = {
          morse: 'Station X calling',
          amorse: 'Train on time',
          baudot: 'Weather 7',
          bacon: 'Flee',
          tap: 'Hello',
          a1z26: 'Secret',
          nato: 'Unit 7 ready',
          braille: 'Read this',
          music: 'Bach',
          unicode: 'Aé€🔑',
        };
      el.innerHTML = `<h4>${c.name} converter</h4><div class="two"><label class="f w"><span>Text</span><textarea data-a rows="3" spellcheck="false">${ex[id] || 'Hello, world'}</textarea></label><label class="f w"><span>${c.name}</span><textarea data-c rows="3" spellcheck="false"></textarea></label></div><p class="note" data-e>Type in either box. There is no key: anyone who knows the convention can reverse it.</p>`;
      const a = $('[data-a]', el),
        b = $('[data-c]', el),
        e = $('[data-e]', el);
      const go = (s, d, f) => {
        try {
          d.value = f(s.value);
          e.className = 'note';
        } catch (x) {
          e.textContent = x.message;
          e.className = 'bad';
        }
      };
      a.oninput = () => go(a, b, c.enc);
      b.oninput = () => go(b, a, c.dec);
      a.oninput();
    },
  });

  /* ---------- cipher wheel ---------- */
  const wheel = (CA.wheelSVG = (inner, rot, o = {}) => {
    const n = inner.length,
      t = (r, i, c, f, s, extra = '') => {
        const a = (i / n) * 2 * Math.PI - Math.PI / 2;
        return `<text x="${(200 + r * Math.cos(a)).toFixed(1)}" y="${(200 + r * Math.sin(a)).toFixed(1)}" transform="rotate(${(i / n) * 360} ${(200 + r * Math.cos(a)).toFixed(1)} ${(200 + r * Math.sin(a)).toFixed(1)})" text-anchor="middle" dominant-baseline="central" font-size="${s}" fill="${f}" ${extra}>${c}</text>`;
      };
    const ticks = (r1, r2, c) =>
      [...Array(n)]
        .map((_, i) => {
          const a = ((i + 0.5) / n) * 2 * Math.PI;
          return `<path d="M${200 + r1 * Math.sin(a)} ${200 - r1 * Math.cos(a)}L${200 + r2 * Math.sin(a)} ${200 - r2 * Math.cos(a)}" stroke="${c}"/>`;
        })
        .join('');
    return `<g font-family="Courier Prime,monospace" font-weight="700"><circle cx="204" cy="208" r="190" fill="#0006"/><circle cx="200" cy="200" r="190" fill="#b28d49"/><circle cx="200" cy="200" r="186" fill="#d8b46a"/><circle cx="200" cy="200" r="150" fill="#b28d49"/>${ticks(150, 186, '#8c6a2e')}${[
      ...AZ,
    ]
      .slice(0, n)
      .map((c, i) => t(168, i, c, '#241a08', 22))
      .join(
        '',
      )}<g data-rot style="transform:rotate(${(rot / n) * 360}deg);transform-origin:200px 200px;transition:transform .5s"><circle cx="200" cy="200" r="147" fill="#efe3c6"/><circle cx="200" cy="200" r="112" fill="#d9c79c"/>${ticks(112, 147, '#b9a474')}${[...inner].map((c, i) => t(130, i, c, '#8d2730', 20)).join('')}<circle cx="200" cy="200" r="104" fill="#1a4a40"/><circle cx="200" cy="200" r="104" fill="none" stroke="#a8843f" stroke-width="5"/>${[...Array(12)].map((_, i) => `<path d="M200 200L${200 + 96 * Math.sin((i * Math.PI) / 6)} ${200 - 96 * Math.cos((i * Math.PI) / 6)}" stroke="#2f7d66" stroke-width="${i % 3 ? 1.5 : 5}"/>`).join('')}<path d="M200 104l9 20h-18z" fill="#cfae69"/></g><circle cx="200" cy="200" r="20" fill="#a8843f"/><circle cx="196" cy="196" r="13" fill="#e2c27c"/>${o.arrow ? '<path d="M200 4l10 -14h-20z" fill="#ee9a96"/>' : ''}</g>`;
  });
  w('wheel', {
    title: 'Cipher wheel',
    note: 'Drag the slider to turn the inner disk. Plaintext is on the brass ring, ciphertext on the parchment ring.',
    fields: a => [
      ['k', 'Shift', 'range', +a || 3, [0, 25]],
      ['t', 'Message', 'wide', 'Meet me at the library'],
    ],
    run(v, s) {
      const g = $('[data-rot]', s.out);
      const r = CA.enc('caesar', v.t, { shift: v.k });
      if (g) {
        g.style.transform = `rotate(${(-v.k / 26) * 360}deg)`;
        $('.out', s.out).textContent = r;
        return;
      }
      return `<div style="max-width:380px;margin:auto;width:100%">${svg('0 0 400 400', wheel(AZ, -v.k), 'role="img" aria-label="Cipher wheel"')}</div>${out(r, 'big')}`;
    },
  });

  w('compare3', {
    title: 'One input, three machines',
    fields: [
      ['t', 'Message', 'wide', 'The gate code is 4417'],
      ['k', 'Key (used only by encryption)', 'text', 'ORCHID'],
    ],
    run: v => {
      const b = CA.utf8(v.t),
        k = CA.hash.sha256(CA.utf8(v.k)),
        n = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
        c = CA.b64(CA.chachaXor(b, k, n));
      let wrong;
      const back = CA.unb64(c);
      const w2 = CA.chachaXor(back, CA.hash.sha256(CA.utf8('WRONG')), n);
      return `<div class="two"><div><h4>Encoding (Base64)</h4>${out(CA.b64(b))}<p class="note">Reversed by anyone, no secret needed: <b>${h(CA.from8(CA.unb64(CA.b64(b))))}</b></p></div><div><h4>Encryption (ChaCha20)</h4>${out(c)}<p class="note">With the key: <b>${h(CA.from8(CA.chachaXor(back, k, n)))}</b><br>With the wrong key: <span class="m">${h(CA.hex(w2).slice(0, 30))}…</span></p></div><div><h4>Hashing (SHA-256)</h4>${out(CA.hex(CA.hash.sha256(b)))}<p class="note">Always 64 hex digits, whatever goes in. There is no way back, even for you.</p></div></div>`;
    },
  });

  w('padlocks', {
    title: 'Two ways to share a secret',
    init(el) {
      let mode = 0;
      el.innerHTML += `<div class="row"><button class="b s on" data-m="0">Symmetric</button><button class="b s" data-m="1">Asymmetric</button></div><div data-v></div><div data-p></div>`;
      const S = [
        [
          ['Alice and Bob meet and agree one key.', 'k', 'k', '', 'open'],
          ['Alice locks the message with it.', 'k', 'k', '', 'lock'],
          ['The locked box crosses the network. Eve can copy it but not open it.', 'k', 'k', 'box', 'lock'],
          [
            'Bob opens it with the same key. The unsolved question: how did they meet in the first place?',
            'k',
            'k',
            'bob',
            'open',
          ],
        ],
        [
          ['Bob makes a key pair. The private key never leaves him.', '', 'prv', '', 'open'],
          ['He publishes the public key. Everyone gets a copy, Eve included.', 'pub', 'prv', 'pub', 'open'],
          ['Alice locks the message with Bob’s public key. Now even she cannot reopen it.', 'pub', 'prv', '', 'lock'],
          ['The box crosses the network. Eve holds the public key, which only locks.', 'pub', 'prv', 'box', 'lock'],
          ['Bob opens it with the private key. No meeting was needed.', 'pub', 'prv', 'bob', 'open'],
        ],
      ];
      const key = (x, y, c, t) =>
          `<g transform="translate(${x} ${y})"><circle r="10" fill="none" stroke="${c}" stroke-width="5"/><path d="M10 0h26m-8 0v9m-8 -9v7" stroke="${c}" stroke-width="5" fill="none"/><text y="30" x="12" text-anchor="middle" fill="#a5b0c2" font-size="15" font-family="Barlow Condensed">${t}</text></g>`,
        col = { k: ['#cfae69', 'shared key'], pub: ['#86c7ae', 'public key'], prv: ['#ee9a96', 'private key'] },
        man = (x, n) =>
          `<g transform="translate(${x} 60)"><circle r="20" fill="#eadfc6"/><path d="M-34 62q0-38 34-38t34 38z" fill="#2f7d66"/><text y="84" text-anchor="middle" fill="#e6e3da" font-size="19" font-family="Barlow Condensed">${n}</text></g>`;
      const draw = () =>
        CA.player(
          $('[data-p]', el),
          S[mode].length - 1,
          i => {
            const [t, a, b, m, l] = S[mode][i],
              bx = m === 'box' ? 280 : m === 'bob' ? 430 : m === 'pub' ? -99 : 130;
            $('[data-v]', el).innerHTML =
              svg(
                '0 0 560 190',
                `<path d="M110 125H450" stroke="#2a3b58" stroke-width="6" stroke-dasharray="4 8"/>${man(60, 'Alice')}${man(500, 'Bob')}<g transform="translate(280 40) scale(.8)"><circle r="18" fill="#5a2a30"/><path d="M-30 52q0-32 30-32t30 32z" fill="#3a1c22"/><text y="-24" text-anchor="middle" fill="#ee9a96" font-size="20" font-family="Barlow Condensed">Eve</text></g>${a ? key(30, 170, ...col[a]) : ''}${b ? key(480, 170, ...col[b]) : ''}${m === 'pub' ? key(265, 125, ...col.pub) : ''}<g style="transform:translate(${bx}px,125px);transition:transform .6s"><rect x="-24" y="-14" width="48" height="32" rx="3" fill="#a8843f"/><path d="M-12 -14v-9a12 12 0 0 1 24 0v${l === 'open' ? 2 : 9}" fill="none" stroke="#dfc286" stroke-width="5"/><circle r="4" cy="2" fill="#1c1508"/></g>`,
              ) + `<p class="note" style="min-height:3em">${t}</p>`;
          },
          { ms: 2200 },
        );
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-m]');
        if (!b) return;
        mode = +b.dataset.m;
        $$('[data-m]', el).forEach(x => x.classList.toggle('on', x === b));
        draw();
      });
      draw();
    },
  });

  w('keyspace', {
    title: 'Keyspace explorer',
    note: 'Choose a system and an attacker. The time shown is for trying every key; on average success comes halfway.',
    fields: [
      [
        'k',
        'System',
        'select',
        '88.38',
        [
          ['4.64', 'Caesar (25 keys)'],
          ['8.29', 'Affine (312)'],
          ['23.5', 'Vigenère, 5 letters (26⁵)'],
          ['47', 'Vigenère, 10 letters'],
          ['39.2', 'Hill 3×3 (about 2³⁹)'],
          ['83.7', 'Playfair (25!)'],
          ['88.38', 'Simple substitution (26!)'],
          ['67', 'Enigma M3 as used, about 2⁶⁷'],
          ['56', 'DES (2⁵⁶)'],
          ['112', '3DES, two keys (2¹¹²)'],
          ['128', 'AES-128 (2¹²⁸)'],
          ['256', 'AES-256 (2²⁵⁶)'],
        ],
      ],
      [
        's',
        'Attacker',
        'select',
        '30',
        [
          ['0', 'A clerk: 1 key a second'],
          ['20', 'A script: 1 million a second'],
          ['30', 'One GPU: 1 billion a second'],
          ['50', 'A large cluster: 10¹⁵ a second'],
          ['70', 'Every computer on Earth, generously: 10²¹ a second'],
        ],
      ],
    ],
    run: v => {
      const y = v.k - v.s - Math.log2(31557600),
        T = s => {
          const x = 2 ** s;
          return s > 60
            ? '10<sup>' + Math.round(s * 0.30103) + '</sup> seconds'
            : x < 1e-3
              ? 'under a millisecond'
              : x < 60
                ? x.toPrecision(2) + ' seconds'
                : x < 3600
                  ? (x / 60).toPrecision(2) + ' minutes'
                  : x < 86400
                    ? (x / 3600).toPrecision(2) + ' hours'
                    : x < 31557600
                      ? (x / 86400).toPrecision(2) + ' days'
                      : (x / 31557600).toLocaleString('en', { maximumSignificantDigits: 2 }) + ' years';
        };
      return (
        stats(
          stat('Key bits', (+v.k).toFixed(1)),
          stat(
            'Keys',
            v.k < 40 ? Math.round(2 ** v.k).toLocaleString('en') : '10<sup>' + Math.round(v.k * 0.30103) + '</sup>',
          ),
          stat('Full search', T(v.k - v.s)),
          stat(
            'In ages of the universe',
            y - 33.7 > 0 ? '10<sup>' + Math.round((y - 33.7) * 0.30103) + '</sup>' : 'less than one',
          ),
        ) +
        hb([
          ['Caesar', 4.64, '4.6 bits', v.k === '4.64'],
          ['DES', 56, '56', v.k === '56'],
          ['Enigma', 67, '67', v.k === '67'],
          ['Substitution', 88.4, '88.4', v.k === '88.38'],
          ['AES-128', 128, '128', v.k === '128'],
          ['AES-256', 256, '256', v.k === '256'],
        ]) +
        `<p class="note">${v.k === '88.38' ? 'Simple substitution has more keys than DES and Enigma, yet a pencil breaks it in an hour. A large keyspace is necessary but never sufficient.' : 'Each extra bit doubles the bar’s meaning: the scale here is logarithmic.'}</p>`
      );
    },
  });

  w('otp', {
    title: 'Every message is possible',
    note: 'Here is one intercepted ciphertext. Type any plaintext of the same length and you will find a pad that produces it. That is why the one-time pad cannot be broken: the ciphertext rules nothing out.',
    fields: [
      ['c', 'Intercepted ciphertext', 'text', 'QXKJRWPLMA'],
      ['p', 'Your guess at the plaintext', 'text', 'ATTACKDAWN'],
    ],
    run: v => {
      const c = clean(v.c),
        p = clean(v.p).slice(0, c.length);
      if (p.length < c.length)
        return `<p class="note">Type ${c.length - p.length} more letter${c.length - p.length > 1 ? 's' : ''} to match the length.</p>`;
      const k = CA.dec('vigenere', c, { key: p });
      return (
        `<p class="note">The pad that turns ${p} into ${c}:</p>` +
        out(k, 'big') +
        `<p class="note">Now try RETREATNOW or HAPPYLUNCH. Each has its own equally likely pad, so an attacker with unlimited computing power learns only the length.</p>`
      );
    },
  });

  w('threat', {
    title: 'Who is the adversary?',
    fields: [
      [
        'a',
        'Adversary',
        'select',
        '1',
        [
          ['0', 'A nosy flatmate'],
          ['1', 'Someone on the same café Wi-Fi'],
          ['2', 'A criminal group with your stolen laptop'],
          ['3', 'A national intelligence service'],
          ['4', 'An insider with server access'],
        ],
      ],
      [
        'd',
        'Your defence',
        'select',
        '1',
        [
          ['0', 'Base64 the message'],
          ['1', 'HTTPS'],
          ['2', 'Full-disk encryption'],
          ['3', 'End-to-end encrypted messenger'],
          ['4', 'A strong, unique password with 2FA'],
        ],
      ],
    ],
    run: v => {
      const M = [
        [
          'Fails if they know what Base64 is, which one search will tell them.',
          'Irrelevant. They read your screen, not your packets.',
          'Helps when the machine is off.',
          'Protects the network path, not an unlocked phone on the table.',
          'The right tool.',
        ],
        [
          'Fails. Encoding is not encryption.',
          'The right tool. They see which site, not what you say.',
          'Irrelevant to traffic.',
          'Also excellent for messages.',
          'Good, but does not hide traffic.',
        ],
        [
          'Fails.',
          'Irrelevant. The data is on the disk.',
          'The right tool, if the laptop was shut down and the passphrase is strong.',
          'Messages already stored locally may be exposed.',
          'Protects accounts, not files on the disk.',
        ],
        [
          'Fails.',
          'Content is protected; who, when and how much is not.',
          'Helps, but expect attacks on the endpoint while it is unlocked.',
          'Best for content. Metadata and compromised devices remain.',
          'Necessary, not sufficient. They will look for the weakest path.',
        ],
        [
          'Fails.',
          'Fails: HTTPS ends at the server they control.',
          'Protects against theft of disks, not a logged-in admin.',
          'The right tool: the server never holds the keys.',
          'Stops outsiders, not insiders.',
        ],
      ];
      const t = M[v.a][v.d],
        g = /right tool|excellent|Best for/.test(t) ? 'good' : /^Fail|Irrelevant/.test(t) ? 'bad' : 'gold';
      return `<p class="${g}" style="font-size:21px">${t}</p><p class="note">“Is it secure?” has no answer until you say against whom, with what access, and for how long.</p>`;
    },
  });

  w('tabula', {
    title: 'Tabula recta',
    fields: [
      ['p', 'Plain letter', 'text', 'H'],
      ['k', 'Key letter', 'text', 'S'],
    ],
    run: v => {
      const p = Math.max(0, ix(clean(v.p)[0] || 'A')),
        k = Math.max(0, ix(clean(v.k)[0] || 'A')),
        H = [];
      for (let i = 0; i < 26; i++) H.push([k, i, 'a'], [i, p, 'a']);
      H.push([k, p, 'b']);
      return (
        `<p>Column ${AZ[p]}, row ${AZ[k]}: <b class="gold m">${AZ[(p + k) % 26]}</b></p>` +
        grid({ cols: [...AZ], rows: [...AZ], cells: [...AZ].map((_, r) => [...AZ].map((_, c) => AZ[(r + c) % 26])) }, H)
      );
    },
  });

  /* ---------- Morse key with sound ---------- */
  const mBeep = (CA.playMorse = t => {
    const u = 0.07,
      q = [];
    CA.codes.morse
      .enc(t)
      .split(' ')
      .forEach(c => {
        if (c === '/') {
          q.push([0, u * 4]);
          return;
        }
        [...c].forEach(x => q.push([620, x === '.' ? u : 3 * u, u]));
        q.push([0, 2 * u]);
      });
    return CA.beep(q);
  });
  w('morsekey', {
    title: 'Telegraph key',
    note: 'Hold the key: short for a dot, long for a dash. Pause to finish a letter. The space bar works too when the key is focused.',
    init(el, a, self) {
      el.insertAdjacentHTML(
        'beforeend',
        `<div class="row c"><button class="b p" data-key style="min-height:74px;min-width:150px;touch-action:none;user-select:none">Key</button><button class="b s" data-cl>Clear</button></div><div class="out big" data-o>&nbsp;</div><div class="row"><label class="f w"><span>Or hear a message</span><input type="text" value="SOS" data-s></label><button class="b s" data-pl>Play</button></div>`,
      );
      const k = $('[data-key]', el),
        o = $('[data-o]', el);
      let cur = '',
        txt = '',
        t0 = 0,
        tm,
        osc;
      const show = () => (o.textContent = txt + (cur ? ' ' + cur : '') || ' ');
      const down = e => {
          if (t0 || e.repeat) return;
          e.preventDefault();
          t0 = performance.now();
          clearTimeout(tm);
          try {
            const A = CA._ac || (CA._ac = new AudioContext());
            A.resume();
            osc = A.createOscillator();
            const g = A.createGain();
            g.gain.value = 0.15;
            osc.frequency.value = 620;
            osc.connect(g).connect(A.destination);
            osc.start();
          } catch (x) {}
        },
        up = () => {
          if (!t0) return;
          cur += performance.now() - t0 < 190 ? '.' : '-';
          t0 = 0;
          try {
            osc.stop();
          } catch (x) {}
          show();
          tm = setTimeout(() => {
            txt += CA.codes.morse.dec(cur);
            cur = '';
            show();
            tm = setTimeout(() => {
              txt += ' ';
            }, 1100);
          }, 650);
        };
      k.onpointerdown = down;
      k.onpointerup = k.onpointerleave = up;
      k.onkeydown = e => {
        if (e.code === 'Space') down(e);
      };
      k.onkeyup = e => {
        if (e.code === 'Space') up();
      };
      k.onblur = up;
      $('[data-cl]', el).onclick = () => {
        txt = cur = '';
        show();
      };
      $('[data-pl]', el).onclick = () => mBeep($('[data-s]', el).value.slice(0, 60));
    },
  });

  /* ---------- Semaphore, flags, braille, pigpen ---------- */
  const semFig = (d, l) => {
    const p = (a, L) => {
      const t = (a * Math.PI) / 4;
      return [50 - L * Math.sin(t), 52 + L * Math.cos(t)];
    };
    return svg(
      '0 0 100 118',
      `<circle cx="50" cy="26" r="9" fill="#eadfc6"/><path d="M40 38h20l4 46h-28z" fill="#2f7d66"/>${d
        .map(a => {
          const [x, y] = p(a, 24),
            [X, Y] = p(a, 46);
          return `<path d="M50 48L${X} ${Y}" stroke="#eadfc6" stroke-width="4"/><g transform="translate(${X} ${Y}) rotate(${a * 45})"><path d="M0 0v-20h-15z" fill="#d8b02c" transform="translate(0 6)"/><path d="M0 0h-15v-20z" fill="#b5333c" transform="translate(0 6)"/></g>`;
        })
        .join(
          '',
        )}<text x="50" y="114" text-anchor="middle" fill="#cfae69" font-size="16" font-family="Courier Prime" font-weight="700">${l}</text>`,
      'style="width:96px;flex:none"',
    );
  };
  w('semaphore', {
    title: 'Semaphore signaller',
    note: 'Shown as the receiver sees it. A, B, C… step one arm round like a clock hand, which is why the first letters are easy to learn.',
    fields: [['t', 'Message', 'wide', 'SEND HELP']],
    run: v =>
      `<div class="tape">${[...v.t.toUpperCase()]
        .slice(0, 40)
        .map(c => (CA.SEMA[c] ? semFig(CA.SEMA[c], c) : c === ' ' ? semFig([0, 0], '·') : ''))
        .join('')}</div>`,
  });
  const FL = {
    B: ['s', '#c8303a'],
    Q: ['s', '#f2c230'],
    A: ['v', '#fff', '#2456a6'],
    H: ['v', '#fff', '#c8303a'],
    K: ['v', '#f2c230', '#2456a6'],
    O: ['d', '#f2c230', '#c8303a'],
    E: ['h', '#2456a6', '#c8303a'],
    G: ['v', '#f2c230', '#2456a6', '#f2c230', '#2456a6', '#f2c230', '#2456a6'],
    T: ['v', '#c8303a', '#fff', '#2456a6'],
    D: ['h3', '#f2c230', '#2456a6'],
    J: ['h', '#2456a6', '#fff', '#2456a6'],
    C: ['h', '#2456a6', '#fff', '#c8303a', '#fff', '#2456a6'],
    L: ['q', '#f2c230', '#222'],
    U: ['q', '#c8303a', '#fff'],
    P: ['i', '#2456a6', '#fff'],
    S: ['i', '#fff', '#2456a6'],
    W: ['i2', '#2456a6', '#fff', '#c8303a'],
    M: ['x', '#2456a6', '#fff'],
    V: ['x', '#fff', '#c8303a'],
    X: ['+', '#fff', '#2456a6'],
    R: ['+', '#c8303a', '#f2c230'],
    F: ['m', '#fff', '#c8303a'],
    I: ['c', '#f2c230', '#222'],
    N: ['ch', '#2456a6', '#fff'],
    Y: ['dg', '#f2c230', '#c8303a'],
    Z: ['tr'],
  };
  const flag = c => {
    const f = FL[c],
      [k, ...q] = f,
      W = 60,
      R = (x, y, ww, hh, c) => `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" fill="${c}"/>`;
    let b = R(0, 0, 60, 60, q[0] || '#222');
    if (k === 'v') b = q.map((c, i) => R((i * 60) / q.length, 0, 60 / q.length, 60, c)).join('');
    if (k === 'h') b = q.map((c, i) => R(0, (i * 60) / q.length, 60, 60 / q.length, c)).join('');
    if (k === 'h3') b += R(0, 15, 60, 30, q[1]);
    if (k === 'd') b += `<path d="M0 0h60v60z" fill="${q[1]}"/>`;
    if (k === 'q') b += R(k && c === 'L' ? 30 : 30, 0, 30, 30, q[1]) + R(0, 30, 30, 30, q[1]);
    if (k === 'i') b += R(20, 20, 20, 20, q[1]);
    if (k === 'i2') b += R(12, 12, 36, 36, q[1]) + R(22, 22, 16, 16, q[2]);
    if (k === 'x') b += `<path d="M0 0L60 60M60 0L0 60" stroke="${q[1]}" stroke-width="12"/>`;
    if (k === '+') b += R(23, 0, 14, 60, q[1]) + R(0, 23, 60, 14, q[1]);
    if (k === 'm') b += `<path d="M30 0L60 30L30 60L0 30z" fill="${q[1]}"/>`;
    if (k === 'c') b += `<circle cx="30" cy="30" r="16" fill="${q[1]}"/>`;
    if (k === 'ch')
      b += [...Array(16)]
        .map((_, i) => ((i + (i >> 2)) % 2 ? R((i % 4) * 15, (i >> 2) * 15, 15, 15, q[1]) : ''))
        .join('');
    if (k === 'dg')
      b += [0, 1, 2, 3, 4].map(i => `<path d="M${i * 24 - 12} 0h12L${i * 24 - 60} 60h-12z" fill="${q[1]}"/>`).join('');
    if (k === 'tr')
      b = `<path d="M0 0h60L30 30z" fill="#f2c230"/><path d="M60 0v60L30 30z" fill="#2456a6"/><path d="M0 60h60L30 30z" fill="#c8303a"/><path d="M0 0v60L30 30z" fill="#222"/>`;
    if (c === 'A' || c === 'B')
      b = `<g clip-path="polygon(0 0,100% 0,76% 50%,100% 100%,0 100%)" style="clip-path:polygon(0 0,60px 0,45px 30px,60px 60px,0 60px)">${b}</g>`;
    return svg(
      '0 0 60 82',
      b +
        `<text x="30" y="78" text-anchor="middle" fill="#cfae69" font-size="16" font-family="Courier Prime">${c}</text>`,
      'style="width:66px;flex:none"',
    );
  };
  const MEAN = {
    A: 'Diver down; keep clear at slow speed',
    B: 'Carrying dangerous goods',
    C: 'Yes (affirmative)',
    D: 'Keep clear; manoeuvring with difficulty',
    E: 'Altering course to starboard',
    F: 'Disabled; communicate with me',
    G: 'I require a pilot',
    H: 'Pilot on board',
    I: 'Altering course to port',
    J: 'On fire with dangerous cargo; keep clear',
    K: 'I wish to communicate with you',
    L: 'Stop your vessel instantly',
    M: 'My vessel is stopped',
    N: 'No (negative)',
    O: 'Man overboard',
    P: 'In harbour: about to sail, all aboard',
    Q: 'Vessel is healthy; request free pratique',
    R: 'No single-flag meaning',
    S: 'Operating astern propulsion',
    T: 'Keep clear; pair trawling',
    U: 'You are running into danger',
    V: 'I require assistance',
    W: 'I require medical assistance',
    X: 'Stop carrying out your intentions',
    Y: 'Dragging anchor',
    Z: 'I require a tug',
  };
  w('flags', {
    title: 'International Code of Signals',
    note: 'Each flag is both a letter and, flown alone, a whole message. That makes the system an alphabet and a code at once.',
    fields: [['t', 'Hoist', 'text', 'NC']],
    run: v => {
      const L = [...clean(v.t)].slice(0, 26);
      return `<div class="tape">${L.map(flag).join('')}</div>${L.length <= 4 ? `<div>${L.map(c => `<p><b class="gold">${c}</b> alone: ${MEAN[c]}.</p>`).join('')}</div>` : ''}${clean(v.t) === 'NC' ? '<p class="note">N over C together mean “I am in distress and require immediate assistance”, a meaning you could not guess from “No” and “Yes”.</p>' : ''}`;
    },
  });
  w('braille', {
    title: 'Braille cell',
    note: 'Tap the dots to build a cell, or type a word.',
    init(el, a, self) {
      let d = new Set(['1', '2']);
      el.insertAdjacentHTML(
        'beforeend',
        `<div class="row c"><div data-c style="display:grid;grid-template-columns:1fr 1fr;gap:10px;width:120px"></div><div class="out big" data-r style="font-size:40px"></div></div><label class="f w"><span>Word</span><input type="text" value="CIPHER 7" data-t></label><div class="out" data-o style="font-size:38px;line-height:1.2"></div>`,
      );
      const draw = () => {
        $('[data-c]', el).innerHTML = [1, 4, 2, 5, 3, 6]
          .map(
            n =>
              `<button class="key ${d.has('' + n) ? 'on' : ''}" data-d="${n}" aria-pressed="${d.has('' + n)}">${n}</button>`,
          )
          .join('');
        const s = [...d].sort().join(''),
          l = Object.entries(CA.BRAILLE).find(e => e[1] === s);
        $('[data-r]', el).textContent = l ? l[0] : '–';
        $('[data-o]', el).textContent = CA.codes.braille.enc($('[data-t]', el).value);
      };
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-d]');
        if (b) {
          d.has(b.dataset.d) ? d.delete(b.dataset.d) : d.add(b.dataset.d);
          draw();
        }
      });
      el.addEventListener('input', draw);
      draw();
    },
  });
  const pig = (CA.pigpen = c => {
    const i = ix(c),
      dot = (i > 8 && i < 18) || i > 21,
      k = i < 18 ? i % 9 : (i - 18) % 4;
    let p;
    if (i < 18) {
      const r = Math.floor(k / 3),
        q = k % 3;
      p = (r > 0 ? 'M4 4H32' : '') + (r < 2 ? 'M4 32H32' : '') + (q > 0 ? 'M4 4V32' : '') + (q < 2 ? 'M32 4V32' : '');
    } else p = ['M4 4L18 30L32 4', 'M4 4L32 18L4 32', 'M32 4L4 18L32 32', 'M4 32L18 6L32 32'][k];
    return svg(
      '0 0 36 36',
      `<path d="${p}" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="square"/>${dot ? '<circle cx="18" cy="18" r="3.4" fill="currentColor"/>' : ''}`,
      `style="width:34px;margin:4px;flex:none" role="img" aria-label="pigpen symbol"`,
    );
  });
  CA.pigText = t =>
    `<div style="display:flex;flex-wrap:wrap">${[...t.toUpperCase()].map(c => (AZ.includes(c) ? pig(c) : c === ' ' ? '<span style="width:22px"></span>' : '')).join('')}</div>`;
  w('pigpen', {
    title: 'Pigpen writer',
    fields: [['t', 'Message', 'wide', 'The lodge meets at dusk']],
    run: v =>
      CA.pigText(v.t) +
      `<p class="note">The key, for reference:</p><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr))">${[...AZ].map(c => `<span style="text-align:center" class="m">${pig(c)}<br>${c}</span>`).join('')}</div>`,
  });

  w('bits', {
    title: 'One byte, four spellings',
    note: 'Flip the switches. The pattern of on and off never changes meaning; only the way we write it does.',
    init(el) {
      let n = 77;
      el.insertAdjacentHTML('beforeend', '<div data-b class="row"></div><div data-r></div>');
      const d = () => {
        $('[data-b]', el).innerHTML = [7, 6, 5, 4, 3, 2, 1, 0]
          .map(
            i =>
              `<button class="b s ${(n >> i) & 1 ? 'on' : ''}" data-i="${i}" aria-pressed="${(n >> i) & 1}" style="flex:1;flex-direction:column;padding:6px 2px"><b class="m" style="font-size:22px">${(n >> i) & 1}</b><small>${1 << i}</small></button>`,
          )
          .join('');
        $('[data-r]', el).innerHTML =
          stats(
            stat('Binary', n.toString(2).padStart(8, 0)),
            stat('Octal', n.toString(8).padStart(3, 0)),
            stat('Decimal', n),
            stat('Hex', n.toString(16).toUpperCase().padStart(2, 0)),
            stat('ASCII', n > 32 && n < 127 ? h(String.fromCharCode(n)) : n === 32 ? 'space' : 'control'),
          ) +
          `<p class="note" style="margin-top:10px">${
            [7, 6, 5, 4, 3, 2, 1, 0]
              .filter(i => (n >> i) & 1)
              .map(i => 1 << i)
              .join(' + ') || 0
          } = ${n}</p>`;
      };
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-i]');
        if (b) {
          n ^= 1 << b.dataset.i;
          d();
        }
      });
      d();
    },
  });
  w('unicode', {
    title: 'Unicode inspector',
    fields: [['t', 'Text', 'wide', 'Aé€🔑 аpple']],
    run: v =>
      `<div class="scroll"><table><tr><th>Character</th><th>Code point</th><th>UTF-8 bytes</th></tr>${[...v.t]
        .slice(0, 30)
        .map(
          c =>
            `<tr><td style="font-size:22px">${h(c)}</td><td class="m">U+${c.codePointAt(0).toString(16).toUpperCase().padStart(4, 0)}</td><td class="m">${CA.utf8(
              c,
            )
              .map(b => b.toString(16).toUpperCase().padStart(2, 0))
              .join(' ')}</td></tr>`,
        )
        .join(
          '',
        )}</table></div><p class="note">The first letter of the last word is not a Latin a. It is Cyrillic U+0430: identical on screen, different in memory. Fraudulent web addresses use the same trick.</p>`,
  });
  w('b64steps', {
    title: 'Base64, bit by bit',
    fields: [['t', 'Three or fewer characters', 'text', 'Key']],
    run: v => {
      const b = CA.utf8(v.t).slice(0, 3),
        s = CA.b64(b),
        bits = b
          .map(x => x.toString(2).padStart(8, 0))
          .join('')
          .padEnd(Math.ceil((b.length * 8) / 6) * 6, 0);
      return (
        grid({ title: '8-bit bytes', cells: [b.flatMap((x, i) => [...x.toString(2).padStart(8, 0)])], split: 8 }) +
        grid({ title: 'The same bits in sixes', cells: [[...bits]], split: 6 }) +
        `<p class="m">${(bits.match(/.{6}/g) || []).map((g, i) => parseInt(g, 2) + ' → ' + s[i]).join(' &nbsp; ')}</p>` +
        out(s, 'big') +
        `<p class="note">${b.length < 3 ? 'The = signs say how many bytes were missing from the final group of three.' : 'Three bytes become four characters, so Base64 always grows data by a third.'}</p>`
      );
    },
  });
  w('music', {
    title: 'Musical cipher player',
    note: 'Thirteen pitches and two durations give 26 symbols, one per letter. A trained ear hears it as suspiciously directionless.',
    fields: [['t', 'Message', 'text', 'SECRET SONG']],
    buttons: {
      'Play the message': (s, v) => {
        const F = [261.6, 293.7, 329.6, 349.2, 392, 440, 493.9, 523.3, 587.3, 659.3, 698.5, 784, 880];
        CA.beep(
          [...clean(v.t)].slice(0, 40).map(c => [F[ix(c) % 13], ix(c) < 13 ? 0.22 : 0.44, 0.03]),
          { type: 'triangle' },
        );
      },
    },
    run: v => {
      const n = [...clean(v.t)].slice(0, 32),
        W = Math.max(320, 50 + n.length * 30);
      return `<div class="scroll">${svg(
        `0 0 ${W} 120`,
        [0, 1, 2, 3, 4].map(i => `<path d="M6 ${40 + i * 10}H${W - 6}" stroke="#a5b0c2"/>`).join('') +
          n
            .map((c, i) => {
              const p = ix(c) % 13,
                y = 90 - p * 5,
                x = 34 + i * 30;
              return (
                (p === 0 ? `<path d="M${x - 9} 90h18" stroke="#a5b0c2"/>` : '') +
                (p === 12 ? `<path d="M${x - 9} 30h18" stroke="#a5b0c2"/>` : '') +
                `<ellipse cx="${x}" cy="${y}" rx="6" ry="4.4" transform="rotate(-18 ${x} ${y})" fill="${ix(c) < 13 ? '#eadfc6' : 'none'}" stroke="#eadfc6" stroke-width="2"/><path d="M${p > 6 ? x - 5.5 : x + 5.5} ${y}v${p > 6 ? 28 : -28}" stroke="#eadfc6" stroke-width="1.6"/><text x="${x}" y="114" text-anchor="middle" fill="#cfae69" font-size="14" font-family="Courier Prime">${c}</text>`
              );
            })
            .join(''),
        `style="width:${W}px;max-width:none"`,
      )}</div>`;
    },
  });
  w('barcode', {
    title: 'EAN-13 barcode',
    note: 'A visual encoding with built-in error detection. Change a digit and the check digit no longer fits.',
    fields: [['t', 'First 12 digits', 'text', '978030640615']],
    run: v => {
      const d = v.t.replace(/\D/g, '').padEnd(12, 0).slice(0, 12),
        s = [...d].reduce((a, x, i) => a + x * (i % 2 ? 3 : 1), 0),
        c = (10 - (s % 10)) % 10,
        f = d + c,
        L = [
          '0001101',
          '0011001',
          '0010011',
          '0111101',
          '0100011',
          '0110001',
          '0101111',
          '0111011',
          '0110111',
          '0001011',
        ],
        P = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'],
        R = x => [...x].map(b => 1 - b).join('');
      let b = '101';
      for (let i = 1; i < 7; i++) b += P[f[0]][i - 1] === 'L' ? L[f[i]] : [...R(L[f[i]])].reverse().join('');
      b += '01010';
      for (let i = 7; i < 13; i++) b += R(L[f[i]]);
      b += '101';
      return `<div style="max-width:340px">${svg('0 0 115 60', `<rect width="115" height="60" fill="#f3ebd8"/>${[...b].map((x, i) => (x === '1' ? `<rect x="${10 + i}" y="6" width="1.02" height="42" fill="#111"/>` : '')).join('')}<text x="57" y="57" font-size="8" text-anchor="middle" fill="#111" font-family="Courier Prime">${f}</text>`)}</div><p class="note">Weighted sum ${s}; the check digit ${c} brings it to a multiple of 10. No key, no secrecy: just reliable reading.</p>`;
    },
  });
  w('signals', {
    title: 'Encoding or encryption?',
    note: 'Classify each system. The test: could a stranger with the public manual, and nothing else, read it?',
    init(el) {
      const Q = [
        ['Morse code', 0],
        ['Vigenère with a secret keyword', 1],
        ['Base64', 0],
        ['Braille', 0],
        ['A one-time pad', 1],
        ['Pigpen with the published key', 0],
        ['ASCII', 0],
        ['Semaphore', 0],
        ['Enigma', 1],
        ['Navajo code talk (1942)', 1],
        ['Hexadecimal', 0],
        ['Tap code', 0],
      ];
      let ok = 0,
        n = 0;
      el.insertAdjacentHTML(
        'beforeend',
        `<div data-q>${Q.map((q, i) => `<div class="row c" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:6px 0"><span>${q[0]}</span><span class="row c" data-i="${i}"><button class="b s" data-v="0">Encoding</button><button class="b s" data-v="1">Encryption</button></span></div>`).join('')}</div><p data-s class="note"></p>`,
      );
      el.addEventListener('click', e => {
        const b = e.target.closest('[data-v]');
        if (!b) return;
        const p = b.parentNode;
        if (p.dataset.z) return;
        p.dataset.z = 1;
        const g = +b.dataset.v === Q[p.dataset.i][1];
        ok += g;
        n++;
        b.classList.add(g ? 'on' : 'x');
        if (!g) b.style.background = 'var(--crim)';
        $('[data-s]', el).textContent =
          `${ok} of ${n} right.` +
          (n === 12
            ? ' The Navajo code is the interesting one: a code whose vocabulary was itself the secret, layered on a language few outsiders knew.'
            : '');
      });
    },
  });

  /* ---------- Machines ---------- */
  w('enigma', {
    init(el, arg, self) {
      const full = arg === 'full';
      const st = {
        rotors: ['I', 'II', 'III'],
        rings: 'AAA',
        pos: 'AAA',
        reflector: 'B',
        plugs: 'AV BS CG DL',
        m4: false,
      };
      let E,
        tape = [],
        sel = null,
        last = null;
      const RN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'],
        KB = ['QWERTZUIO', 'ASDFGHJK', 'PYXCVBNML'];
      el.innerHTML = `<header><h4>Enigma ${full ? 'M3 / M4 simulator' : 'machine'}</h4><button class="b s" data-r>Reset to start position</button></header>${full ? '<div class="row"><label class="f n"><span>Model</span><select data-c="m4"><option value="">M3, three rotors</option><option value="1">M4 naval, four rotors</option></select></label></div>' : ''}<div class="row" data-set></div><div data-win style="display:flex;gap:10px;justify-content:center"></div><div data-path></div><p class="note" data-n style="min-height:3em">Type on the keyboard below. A lamp shows the enciphered letter.</p><div class="two"><div class="kb" data-l aria-hidden="true"></div><div class="kb" data-k></div></div><div data-pb></div><div class="two"><label class="f w"><span>Type or paste a whole message</span><textarea data-in rows="2" spellcheck="false" placeholder="ANGRIFF IM MORGENGRAUEN"></textarea></label><div><p class="note">Tape</p><div class="out" data-o aria-live="polite"></div></div></div><div class="row"><button class="b s" data-bk>Decipher the tape: reset and feed it back in</button><button class="b s" data-cp>Copy output</button></div>`;
      const cfg = () => ({ ...st, rotors: st.m4 ? st.rotors : st.rotors.slice(-3) }),
        reset = () => {
          E = CA.enigma(cfg());
          tape = [];
          last = null;
          draw();
        };
      const opt = (a, v) => a.map(x => `<option${x === v ? ' selected' : ''}>${x}</option>`).join('');
      const setup = () => {
        const n = st.m4 ? 4 : 3,
          nm = st.m4 ? ['Fourth', 'Left', 'Middle', 'Right'] : ['Left', 'Middle', 'Right'];
        $('[data-set]', el).innerHTML =
          `<label class="f n"><span>Reflector</span><select data-c="reflector">${opt(st.m4 ? ['B thin', 'C thin'] : ['A', 'B', 'C'], st.reflector)}</select></label>` +
          [...Array(n).keys()]
            .map(
              i =>
                `<div class="row" style="gap:4px;flex:1 1 210px;flex-wrap:nowrap"><label class="f"><span>${nm[i]} rotor</span><select data-c="rotor${i}">${opt(st.m4 && !i ? ['Beta', 'Gamma'] : RN, st.rotors[i])}</select></label><label class="f n"><span>Ring</span><select data-c="ring${i}">${[...AZ].map((c, j) => `<option value="${c}"${c === st.rings[i] ? ' selected' : ''}>${c} ${j + 1}</option>`).join('')}</select></label><label class="f n"><span>Start</span><select data-c="pos${i}">${opt([...AZ], st.pos[i])}</select></label></div>`,
            )
            .join('') +
          `<label class="f w"><span>Plugboard pairs (up to 13), or click two letters below</span><input type="text" data-c="plugs" value="${h(st.plugs)}"></label>`;
      };
      const pathSVG = p => {
        const n = st.m4 ? 4 : 3,
          X = { key: 610, plug: 540, ref: 40 };
        for (let i = 0; i < n; i++) X['r' + i] = 110 + i * (360 / Math.max(1, n - 1)) * (n === 4 ? 0.97 : 0.95);
        const y = v => 14 + v * 9.2;
        const box = (x, l, w = 46) =>
          `<rect x="${x - w / 2}" y="6" width="${w}" height="248" rx="4" fill="#17253d"/><text x="${x}" y="272" text-anchor="middle" fill="#a5b0c2" font-size="14" font-family="Barlow Condensed">${l}</text>${[...Array(26)].map((_, i) => `<circle cx="${x - w / 2}" cy="${y(i)}" r="1.4" fill="#4a5f84"/><circle cx="${x + w / 2}" cy="${y(i)}" r="1.4" fill="#4a5f84"/>`).join('')}`;
        let d1 = '',
          d2 = '';
        if (p) {
          let v = p[0].v,
            x = X.key;
          d1 = `M${x} ${y(v)}`;
          const half = 23;
          let back = false;
          p.slice(1).forEach((s, k) => {
            const cx = X[s.at];
            if (s.at === 'ref') {
              d1 += `L${cx + half} ${y(v)}`;
              d2 = `M${cx + half} ${y(v)}Q${cx - 30} ${(y(v) + y(s.v)) / 2} ${cx + half} ${y(s.v)}`;
              back = true;
            } else if (!back) {
              d1 += `L${cx + half} ${y(v)}L${cx - half} ${y(s.v)}`;
            } else d2 += `L${cx - half} ${y(v)}L${cx + half} ${y(s.v)}`;
            v = s.v;
          });
          d2 += `L${X.key} ${y(v)}`;
        }
        return `<div class="scroll">${svg(
          '0 0 640 278',
          box(X.ref, 'Reflector') +
            st.rotors
              .slice(st.m4 ? 0 : -3)
              .map((r, i) => box(X['r' + i], 'Rotor ' + r))
              .join('') +
            box(X.plug, 'Plugboard') +
            (p
              ? `<path d="${d1}" fill="none" stroke="#c28d24" stroke-width="3" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" class="ep"/><path d="${d2}" fill="none" stroke="#3987e5" stroke-width="3" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" class="ep e2"/><circle cx="${X.key}" cy="${y(p[0].v)}" r="11" fill="#c28d24"/><text x="${X.key}" y="${y(p[0].v) + 5}" text-anchor="middle" font-size="15" font-weight="700" font-family="Courier Prime" fill="#111">${AZ[p[0].v]}</text><circle cx="${X.key}" cy="${y(p[p.length - 1].v)}" r="11" fill="#3987e5"/><text x="${X.key}" y="${y(p[p.length - 1].v) + 5}" text-anchor="middle" font-size="15" font-weight="700" font-family="Courier Prime" fill="#fff">${AZ[p[p.length - 1].v]}</text>`
              : ''),
          'style="min-width:520px" role="img" aria-label="Signal path through the machine"',
        )}</div><style>.ep{animation:ep .7s linear both}.e2{animation-delay:.7s}@keyframes ep{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}</style><div class="legend"><span><i style="background:var(--s1)"></i>Current going in</span><span><i style="background:var(--s2)"></i>Current coming back</span></div>`;
      };
      const draw = () => {
        const pos = E.pos(),
          pl = CA.parsePlugs(st.plugs);
        $('[data-win]', el).innerHTML = [...pos]
          .map((c, i) => {
            const j = ix(c);
            return `<div style="background:#0a1220;border:2px solid var(--brass);border-radius:6px;padding:4px 14px;text-align:center;font:18px/1.3 var(--mono)"><span style="color:#5d6b84">${AZ[(j + 25) % 26]}</span><br><b class="gold" style="font-size:26px">${c}</b><br><span style="color:#5d6b84">${AZ[(j + 1) % 26]}</span></div>`;
          })
          .join('');
        $('[data-path]', el).innerHTML = pathSVG(last && last.path);
        $('[data-l]', el).innerHTML = KB.map(
          r =>
            `<div>${[...r].map(c => `<span class="lamp ${last && last.out === c ? 'on' : ''}">${c}</span>`).join('')}</div>`,
        ).join('');
        $('[data-pb]', el).innerHTML =
          `<p class="note" style="margin-bottom:6px">Plugboard</p><div style="display:flex;flex-wrap:wrap;gap:4px">${[...AZ].map((c, i) => `<button class="b s ${pl[i] !== i ? 'on' : ''} ${sel === c ? 'p' : ''}" data-pg="${c}" style="min-width:42px;padding:4px">${c}${pl[i] !== i ? '–' + AZ[pl[i]] : ''}</button>`).join('')}</div>`;
        $('[data-o]', el).textContent = tape.length
          ? CA.group(tape.map(t => t[0]).join('')) + '\n' + CA.group(tape.map(t => t[1]).join(''))
          : ' ';
      };
      const press = c => {
        const r = E.press(c);
        last = r;
        tape.push([c, r.out]);
        CA.store.s.tools.enigma = (CA.store.s.tools.enigma || 0) + 1;
        if (CA.store.s.tools.enigma === 100) {
          CA.store.save();
          CA.store.check();
        }
        const p = r.path.map(s => AZ[s.v]);
        $('[data-n]', el).textContent =
          `Rotors stepped to ${r.pos}${r.step.mid ? ' (double step: the middle rotor carried itself and the left one)' : r.step.right ? ' (the right rotor carried the middle one)' : ''}. Signal: ${p.join(' → ')}.`;
        draw();
      };
      $('[data-k]', el).innerHTML = KB.map(
        r => `<div>${[...r].map(c => `<button class="key" data-key="${c}">${c}</button>`).join('')}</div>`,
      ).join('');
      el.addEventListener('change', e => {
        const c = e.target.dataset.c;
        if (!c) return;
        const v = e.target.value;
        if (c === 'm4') {
          st.m4 = !!v;
          st.rotors = v ? ['Beta', ...st.rotors.slice(-3)] : st.rotors.slice(-3);
          st.rings = v ? 'A' + st.rings.slice(-3) : st.rings.slice(-3);
          st.pos = v ? 'A' + st.pos.slice(-3) : st.pos.slice(-3);
          st.reflector = v ? 'B thin' : 'B';
        } else if (c === 'plugs') st.plugs = v;
        else if (c === 'reflector') st.reflector = v;
        else {
          const i = +c.slice(-1),
            k = c.slice(0, -1);
          if (k === 'rotor') {
            const j = st.rotors.indexOf(v);
            if (j >= 0 && j !== i) st.rotors[j] = st.rotors[i];
            st.rotors[i] = v;
          } else {
            const n = k === 'ring' ? 'rings' : 'pos';
            st[n] = st[n].slice(0, i) + v + st[n].slice(i + 1);
          }
        }
        setup();
        reset();
      });
      el.addEventListener('click', e => {
        const k = e.target.closest('[data-key]'),
          g = e.target.closest('[data-pg]');
        if (k) press(k.dataset.key);
        if (g) {
          const c = g.dataset.pg;
          let ps = st.plugs.toUpperCase().match(/[A-Z]{2}/g) || [];
          const had = ps.find(p => p.includes(c));
          if (had) {
            ps = ps.filter(p => p !== had);
            sel = null;
          } else if (sel && sel !== c) {
            ps.push(sel + c);
            sel = null;
          } else sel = sel ? null : c;
          st.plugs = ps.join(' ');
          setup();
          if (!sel) reset();
          else draw();
        }
      });
      $('[data-r]', el).onclick = () => {
        $('[data-in]', el).value = '';
        reset();
      };
      $('[data-in]', el).oninput = e => {
        E = CA.enigma(cfg());
        tape = [];
        last = null;
        for (const c of clean(e.target.value)) {
          last = E.press(c);
          tape.push([c, last.out]);
        }
        draw();
      };
      $('[data-bk]', el).onclick = () => {
        const t = tape.map(x => x[1]).join('');
        $('[data-in]', el).value = t;
        $('[data-in]', el).oninput({ target: $('[data-in]', el) });
        $('[data-n]', el).textContent =
          'Same settings, ciphertext in, plaintext out. The reflector makes the machine its own inverse.';
      };
      $('[data-cp]', el).onclick = e => CA.copy(tape.map(t => t[1]).join(''), e.target);
      if (full && !CA._ek) {
        CA._ek = e => {
          const m = $('main [data-w=enigma]');
          if (
            !m ||
            /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) ||
            e.ctrlKey ||
            e.metaKey ||
            e.altKey ||
            e.key.length !== 1
          )
            return;
          const c = e.key.toUpperCase(),
            b = /^[A-Z]$/.test(c) && $(`[data-key=${c}]`, m);
          if (b) b.click();
        };
        document.addEventListener('keydown', CA._ek);
      }
      setup();
      reset();
    },
  });

  w('rotor', {
    title: 'One rotor, turning',
    note: 'A single wired wheel is only a fixed substitution. Advance it one step per letter and you get 26 different alphabets in rotation.',
    fields: [
      ['r', 'Wiring', 'select', 'I', ['I', 'II', 'III', 'IV', 'V']],
      ['p', 'Position', 'range', 0, [0, 25]],
      ['t', 'Encipher a run of one letter', 'text', 'EEEEEEEEEEEE'],
    ],
    run: v => {
      const W = CA.ROTORS[v.r][0],
        at = (x, p) => AZ[(ix(W[(x + p) % 26]) - p + 52) % 26];
      return (
        grid({
          title: `Alphabet at position ${AZ[v.p]}`,
          rows: ['in', 'out'],
          cells: [[...AZ], [...AZ].map((_, i) => at(i, v.p))],
        }) +
        `<p class="note">With the rotor stepping before each letter:</p>` +
        out([...clean(v.t)].map((c, i) => at(ix(c), (v.p + i + 1) % 26)).join(''), 'big') +
        `<p class="note">After 26 letters the sequence repeats. Three rotors stretch the period to about 17,000; choosing and ordering them multiplies the starting points.</p>`
      );
    },
  });
  w('noself', {
    title: 'Sliding the crib',
    note: 'Enigma never encrypts a letter to itself. Slide a guessed phrase along the ciphertext: wherever a letter lines up with itself, the guess cannot be there.',
    fields: [
      [
        'c',
        'Ciphertext',
        'wide',
        CA.enigmaRun(
          { rotors: ['II', 'I', 'III'], reflector: 'B', rings: 'AAA', pos: 'KEB', plugs: 'AR GK OX' },
          'ANXALLEXWETTERVORHERSAGEXBISKAYA',
        ),
      ],
      ['w', 'Crib', 'text', 'WETTERVORHERSAGE'],
    ],
    run: v => {
      const s = CA.enigmaCribSlots(v.c, v.w),
        ok = s.filter(x => x.ok);
      return (
        stats(
          stat('Positions', s.length),
          stat('Ruled out', s.length - ok.length, 'bad'),
          stat('Still possible', ok.length, 'good'),
        ) +
        `<div class="scroll" style="max-height:330px"><div class="m" style="white-space:pre;line-height:1.5">${h(clean(v.c))}\n${s.map(x => `<div class="${x.ok ? 'good' : ''}" style="color:#7c889c">${' '.repeat(x.i)}${[...clean(v.w)].map((c, j) => (x.clash[j] ? `<b class="bad">${c}</b>` : c)).join('')}  ${x.ok ? '← possible' : ''}</div>`).join('')}</div></div>`
      );
    },
  });
  w('bombe', {
    title: 'Bombe',
    note: 'Give it a crib and the ciphertext beneath it. It tries all 17,576 rotor positions, and at each one looks for a plugboard that causes no contradiction.',
    init(el, a, self) {
      const def = { rotors: ['II', 'I', 'III'], reflector: 'B', rings: 'AAA', pos: 'KEB', plugs: 'AR GK OX' },
        crib = 'WETTERVORHERSAGE';
      el.insertAdjacentHTML(
        'beforeend',
        `<div class="row"><label class="f w"><span>Crib</span><input type="text" data-c value="${crib}"></label><label class="f w"><span>Ciphertext at the same place</span><input type="text" data-x value="${CA.enigmaRun(def, crib)}"></label><label class="f"><span>Rotor order</span><input type="text" data-r value="II I III"></label><label class="f n"><span>Reflector</span><select data-u><option>B</option><option>C</option></select></label></div><div data-m></div><div class="row"><button class="b p" data-go>Run the Bombe</button></div><div data-o></div>`,
      );
      const menu = () => {
        const p = clean($('[data-c]', el).value),
          c = clean($('[data-x]', el).value).slice(0, p.length),
          L = [...new Set(p + c)],
          n = L.length,
          P = Object.fromEntries(
            L.map((l, i) => [l, [180 + 130 * Math.cos((i / n) * 6.283), 150 + 120 * Math.sin((i / n) * 6.283)]]),
          );
        $('[data-m]', el).innerHTML =
          `<p class="note">The menu: each line says two letters are joined through the rotors at that crib position. Closed loops give the test its power.</p><div style="max-width:420px">${svg(
            '0 0 360 300',
            [...p]
              .map((l, i) => {
                if (!c[i]) return '';
                const [a, b] = P[l],
                  [x, y] = P[c[i]];
                return `<path d="M${a} ${b}L${x} ${y}" stroke="#4a5f84" stroke-width="2"/><text x="${a * 0.6 + x * 0.4}" y="${b * 0.6 + y * 0.4}" fill="#a5b0c2" font-size="13" font-family="Barlow Condensed">${i + 1}</text>`;
              })
              .join('') +
              L.map(
                l =>
                  `<circle cx="${P[l][0]}" cy="${P[l][1]}" r="14" fill="#a8843f"/><text x="${P[l][0]}" y="${P[l][1] + 5}" text-anchor="middle" font-size="16" font-weight="700" fill="#14100a" font-family="Courier Prime">${l}</text>`,
              ).join(''),
          )}</div>`;
      };
      el.addEventListener('input', menu);
      menu();
      $('[data-go]', el).onclick = e => {
        const o = $('[data-o]', el),
          b = e.target,
          cr = clean($('[data-c]', el).value),
          x = clean($('[data-x]', el).value).slice(0, cr.length),
          rot = $('[data-r]', el).value.toUpperCase().trim().split(/\s+/);
        if (cr.length < 6 || x.length < cr.length || rot.length !== 3 || rot.some(r => !CA.ROTORS[r])) {
          o.innerHTML =
            '<p class="bad">Needs a crib of at least six letters, ciphertext of the same length, and three rotors from I to VIII.</p>';
          return;
        }
        if ([...cr].some((q, i) => q === x[i])) {
          o.innerHTML =
            '<p class="bad">A crib letter matches the ciphertext letter under it. Enigma cannot do that, so this placement is wrong.</p>';
          return;
        }
        b.disabled = true;
        CA.job(
          'bombe',
          { cipher: x, crib: cr, rotors: rot, reflector: $('[data-u]', el).value },
          o,
          (r, fin) => {
            o.innerHTML = fin
              ? stats(stat('Stops', r.total), stat('Test letter', r.start)) +
                (r.stops.length
                  ? `<table><tr><th>Start position</th><th>Implied plugs</th></tr>${r.stops
                      .slice(0, 12)
                      .map(s => `<tr><td class="m">${s.pos}</td><td class="m">${s.plugs || 'none implied'}</td></tr>`)
                      .join('')}</table>`
                  : '<p class="note">No stops. Wrong rotor order, a wrong crib, or a rotor turned over in the middle of the crib. The real Bombes failed the same way and tried again.</p>') +
                '<p class="note">Each stop was checked by hand on a replica machine. A true stop turns the rest of the message into German.</p>'
              : `<p class="note">${r.done.toLocaleString('en')} positions tested, ${r.stops} stop${r.stops === 1 ? '' : 's'}.</p><div class="meter"><b style="width:${r.done / 175.76}%"></b></div>`;
          },
          () => (b.disabled = false),
        );
      };
    },
  });
  w('rejewski', {
    title: 'Rejewski’s cycles',
    note: 'Until 1938 operators sent the three-letter message key twice. Composing the permutations for positions 1 and 4 gives a pattern of cycle lengths that the plugboard cannot change. Try it.',
    fields: [
      ['p', 'Ground setting', 'text', 'AAA'],
      ['g', 'Plugboard', 'text', 'AV BS CG DL FU HZ'],
    ],
    run: v => {
      const pos = clean(v.p).padEnd(3, 'A').slice(0, 3),
        P = [0, 1, 2, 3, 4, 5].map(i =>
          [...AZ].map(c => {
            const e = CA.enigma({ rotors: ['I', 'II', 'III'], reflector: 'A', rings: 'AAA', pos, plugs: v.g });
            for (let j = 0; j < i; j++) e.step();
            return e.press(c).out;
          }),
        ),
        cyc = (a, b) => {
          const m = {};
          [...AZ].forEach((c, i) => (m[a[i]] = b[i]));
          const s = new Set(),
            o = [];
          for (const c of AZ)
            if (!s.has(c)) {
              let x = c,
                k = '';
              while (!s.has(x)) {
                s.add(x);
                k += x;
                x = m[x];
              }
              o.push(k);
            }
          return o.sort((a, b) => b.length - a.length);
        };
      return (
        [0, 1, 2]
          .map(i => {
            const c = cyc(P[i], P[i + 3]);
            return `<p>Positions ${i + 1} and ${i + 4}: <b class="gold">${c.map(x => x.length).join(' + ')}</b><br><span class="m note">(${c.join(') (')})</span></p>`;
          })
          .join('') +
        '<p class="note">Change the plugs: the letters inside the cycles change, the lengths do not. The lengths depend only on rotor order and position: 6 × 17,576 = 105,456 cases, few enough for the Poles to catalogue by hand.</p>'
      );
    },
  });

  w('alberti', {
    title: 'Alberti’s disk',
    fields: [
      ['key', 'Inner disk order', 'text', 'FLORENCE'],
      ['r', 'Turn', 'range', 4, [0, 25]],
      ['t', 'Message', 'wide', 'The pope returns'],
    ],
    run: v => {
      const I = CA.keyed(v.key);
      return `<div style="max-width:360px;margin:auto;width:100%">${svg('0 0 400 400', wheel(I, -v.r))}</div>${out([...v.t.toUpperCase()].map(c => (AZ.includes(c) ? I[(ix(c) + v.r) % 26] : c)).join(''), 'big')}<p class="note">Turn the disk after every few letters and the frequency table dissolves. That single idea, 1467, begins polyalphabetic cryptography.</p>`;
    },
  });
  w('jefferson', {
    title: 'Jefferson’s wheel cypher',
    note: 'Twelve lettered disks on a spindle. Line up the message in the gold row, then send any other row.',
    fields: [
      ['t', 'Message (12 letters)', 'text', 'MEETATMIDDAY'],
      ['o', 'Send the row this far below', 'range', 6, [1, 25]],
      ['k', 'Disk set', 'text', 'MONTICELLO'],
    ],
    run: v => {
      const D = CA.jefferson(v.k),
        t = clean(v.t).padEnd(12, 'X').slice(0, 12),
        R = [...Array(26).keys()].map(r => [...t].map((c, i) => D[i][(D[i].indexOf(c) + r) % 26]));
      return `<div style="max-height:330px;overflow:auto">${grid({ cells: R }, [...R[0].map((_, i) => [0, i, 'b']), ...R[v.o].map((_, i) => [v.o, i, 'a'])])}</div>${out(R[v.o].join(''), 'big')}<p class="note">The receiver lines up the green row and looks round the cylinder for the one row that makes sense. The secret is the order of the disks: 36! arrangements for Jefferson’s own set.</p>`;
    },
  });
  w('wheatstone', {
    title: 'Wheatstone’s cryptograph',
    note: 'The outer dial has 27 cells, the inner only 26. Geared hands mean the inner reading slips one place every turn.',
    fields: [
      ['t', 'Message', 'wide', 'Hold the eastern gate'],
      ['k', 'Inner alphabet keyword', 'text', 'TELEGRAPH'],
    ],
    run: v => {
      const c = CA.wheatstone(v.t, v.k);
      return (
        out(c, 'big') +
        `<p class="note">Read back: ${h(CA.wheatstone(c, v.k, true).replace(/\+/g, ' '))}. The device puts Q between doubled letters because a full turn would otherwise be ambiguous.</p>`
      );
    },
  });
  w('lorenz', {
    title: 'Lorenz SZ40/42 wheels',
    note: 'Each letter is five bits. Five chi wheels and five psi wheels each contribute one bit; XOR does the rest. The psi wheels move only when the motor wheels allow, and that hesitation was the way in.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        '<label class="f w"><span>Message</span><input type="text" data-t value="ATTACK AT FIRST LIGHT"></label><div data-v></div><div data-p></div>',
      );
      const go = () => {
        const b = CA.teleBits($('[data-t]', el).value).slice(0, 40),
          L = CA.lorenz('demo'),
          S = [];
        for (const x of b) {
          const s = JSON.parse(JSON.stringify(L.s));
          S.push({ x, s, ...L.next() });
        }
        const ds = a => a.map(v => (v ? '●' : '○'));
        CA.player(
          $('[data-p]', el),
          S.length,
          i => {
            const q = S[Math.max(0, i - 1)];
            if (!q) return;
            const z = q.x.map((v, j) => v ^ q.k[j]);
            $('[data-v]', el).innerHTML =
              grid(
                {
                  rows: ['plain ' + CA.teleText([q.x]), 'chi', 'psi', 'cipher ' + CA.teleText([z])],
                  cols: [1, 2, 3, 4, 5],
                  cells: [ds(q.x), ds(q.chi), ds(q.psi), ds(z)],
                },
                z.map((_, j) => [3, j, 'b']),
              ) +
              `<p class="note">Chi positions ${q.s.chi.join(', ')} · psi positions ${q.s.psi.join(', ')} · ${q.move ? 'psi wheels step' : '<b class="bad">psi wheels stand still</b>'}</p>` +
              out(CA.teleText(S.slice(0, i).map(q => q.x.map((v, j) => v ^ q.k[j]))), 'big');
          },
          { ms: 500 },
        );
      };
      el.addEventListener('input', e => e.target.dataset.t !== undefined && go());
      go();
    },
  });
  w('hagelin', {
    title: 'Hagelin M-209',
    note: 'Six pin wheels decide which lugs push on a drum of 27 bars. The number of bars pushed is the shift. C = (25 + shift − P) mod 26, so the same setting decrypts.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        '<div class="row"><label class="f"><span>Message</span><input type="text" data-t value="REQUEST AMMUNITION"></label><label class="f"><span>Setting</span><input type="text" data-k value="NORMANDY"></label></div><div data-v></div><div data-p></div>',
      );
      const go = () => {
        const t = clean($('[data-t]', el).value).slice(0, 40),
          H = CA.hagelin($('[data-k]', el).value),
          S = [...t].map((c, i) => ({ c, ...H.shift(i) }));
        if (!t) return;
        let o = '';
        S.forEach(s => {
          s.o = AZ[(25 + s.k - ix(s.c) + 26) % 26];
        });
        CA.player($('[data-p]', el), S.length, i => {
          const s = S[Math.max(0, i - 1)];
          $('[data-v]', el).innerHTML =
            `<p>Active wheels: ${s.act.map((a, j) => `<b class="${a ? 'gold' : ''}" style="${a ? '' : 'color:#5d6b84'}">${CA.HAG.len[j]}</b>`).join(' &nbsp;')}</p><div style="display:flex;gap:3px;flex-wrap:wrap">${H.bars
              .map(b => {
                const on = b.some(x => x && s.act[x - 1]);
                return `<span style="width:16px;height:46px;border-radius:2px;background:${on ? 'var(--gold)' : 'var(--navy2)'}" title="lugs ${b.filter(Boolean).join(' and ')}"></span>`;
              })
              .join(
                '',
              )}</div><p class="note">${s.k} bars pushed. ${s.c} (${ix(s.c)}) becomes (25 + ${s.k} − ${ix(s.c)}) mod 26 = ${ix(s.o)}, which is ${s.o}.</p>` +
            out(
              S.slice(0, i)
                .map(s => s.o)
                .join(''),
              'big',
            );
        });
      };
      el.addEventListener('input', e => (e.target.dataset.t ?? e.target.dataset.k) !== undefined && go());
      go();
    },
  });
  w('purple', {
    title: 'Purple: six and twenty',
    note: 'A model of the Type B machine’s structure with illustrative wiring. Six letters go through one stepping switch; the other twenty pass through three.',
    fields: [['t', 'Message', 'wide', 'Negotiations will continue until the hour appointed']],
    run: v => {
      const P = CA.purple('demo'),
        t = clean(v.t).slice(0, 60),
        S = [...t].map(c => ({ c, ...P.go(c) }));
      const six = new Set('AEIOUY');
      return `<div class="tape">${S.map(s => `<span><i style="${six.has(s.c) ? 'background:var(--crim);color:#fff' : ''}">${s.c}</i><i style="${six.has(s.o) ? 'background:var(--crim);color:#fff' : ''}">${s.o}</i></span>`).join('')}</div><p class="note">Red letters belong to the six and always stay within the six. In real traffic that split made the two groups’ frequencies differ, and gave Friedman’s team their first foothold.</p>`;
    },
  });
  w('sigaba', {
    title: 'SIGABA’s irregular stepping',
    note: 'A model with illustrative wiring. Compare which rotors move at each letter: Enigma is an odometer, SIGABA is driven by other rotors.',
    fields: [['t', 'Message', 'wide', 'Convoy sails tomorrow night']],
    run: v => {
      const t = clean(v.t).slice(0, 26),
        S = CA.sigaba('demo'),
        a = [...t].map(c => S.go(c)),
        E = CA.enigma({ rotors: ['I', 'II', 'III'], reflector: 'B', rings: 'AAA', pos: 'AAT', plugs: '' }),
        e = [...t].map(c => E.press(c));
      return (
        grid({
          title: 'SIGABA model: rotors that moved',
          rows: [1, 2, 3, 4, 5],
          cols: [...t],
          cells: [0, 1, 2, 3, 4].map(r => a.map(s => (s.mv.includes(r) ? '●' : '·'))),
        }) +
        grid({
          title: 'Enigma: rotors that moved',
          rows: ['L', 'M', 'R'],
          cols: [...t],
          cells: [
            e.map(s => (s.step.mid ? '●' : '·')),
            e.map(s => (s.step.mid || s.step.right ? '●' : '·')),
            e.map(() => '●'),
          ],
        }) +
        out(a.map(s => s.o).join(''), 'big')
      );
    },
  });

  /* ---------- Steganography ---------- */
  const scene = (c, W, H) => {
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#1b2f52');
    g.addColorStop(0.6, '#c98d5a');
    g.addColorStop(1, '#e6c98d');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    c.fillStyle = '#f4e3b4';
    c.beginPath();
    c.arc(W * 0.7, H * 0.5, 18, 0, 7);
    c.fill();
    const r = CA.rng(9);
    for (let k = 0; k < 3; k++) {
      c.fillStyle = ['#6d5a5c', '#3f4a55', '#1f2d35'][k];
      c.beginPath();
      c.moveTo(0, H);
      for (let x = 0; x <= W; x += 8)
        c.lineTo(x, H * (0.6 + k * 0.11) - 14 * Math.sin(x / (26 + k * 9) + k * 2) - r() * 3);
      c.lineTo(W, H);
      c.fill();
    }
    const d = c.getImageData(0, 0, W, H);
    for (let i = 0; i < d.data.length; i++) if (i % 4 < 3) d.data[i] += (r() - 0.5) * 10;
    c.putImageData(d, 0, 0);
  };
  w('lsb', {
    title: 'Hide a message in a picture',
    note: 'The message goes into the least significant bit of each colour value. Use the built-in scene or load your own picture; it never leaves this page.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        `<div class="row"><label class="f w"><span>Secret message</span><input type="text" data-m value="The painting is the map. Look at the harbour."></label><label class="f"><span>Your own picture (optional)</span><input type="file" accept="image/*" data-f></label></div><div class="two"><figure style="margin:0"><canvas data-a></canvas><figcaption class="note">Original</figcaption></figure><figure style="margin:0"><canvas data-b></canvas><figcaption class="note">With the message inside</figcaption></figure><figure style="margin:0"><canvas data-c></canvas><figcaption class="note">Lowest bit only, made visible. The hidden data starts at the top left.</figcaption></figure></div><div data-o></div>`,
      );
      const A = $('[data-a]', el),
        B = $('[data-b]', el),
        C = $('[data-c]', el);
      let img = null;
      const go = () => {
        let W = 300,
          H = 190;
        if (img) {
          const s = Math.min(1, 340 / img.width);
          W = Math.round(img.width * s);
          H = Math.round(img.height * s);
        }
        for (const c of [A, B, C]) {
          c.width = W;
          c.height = H;
        }
        const a = A.getContext('2d', { willReadFrequently: true });
        img ? a.drawImage(img, 0, 0, W, H) : scene(a, W, H);
        const d = a.getImageData(0, 0, W, H),
          m = CA.utf8($('[data-m]', el).value),
          pay = [m.length >> 8, m.length & 255, ...m].flatMap(x => [7, 6, 5, 4, 3, 2, 1, 0].map(i => (x >> i) & 1)),
          cap = Math.floor((W * H * 3) / 8) - 2;
        let ch = 0;
        if (m.length > cap) {
          $('[data-o]', el).innerHTML = '<p class="bad">Too long for this picture.</p>';
          return;
        }
        let k = 0;
        const px = i => i + Math.floor(i / 3);
        for (; k < pay.length; k++) {
          const p = px(k),
            v = (d.data[p] & 254) | pay[k];
          if (v !== d.data[p]) ch++;
          d.data[p] = v;
        }
        B.getContext('2d').putImageData(d, 0, 0);
        const e = B.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H),
          rd = n => {
            let v = 0;
            for (let i = 0; i < 8; i++) v = (v << 1) | (e.data[px(n * 8 + i)] & 1);
            return v;
          },
          n = (rd(0) << 8) | rd(1),
          msg = CA.from8([...Array(Math.min(n, cap)).keys()].map(i => rd(i + 2)));
        for (let i = 0; i < e.data.length; i++) if (i % 4 < 3) e.data[i] = e.data[i] & 1 ? 255 : 0;
        C.getContext('2d').putImageData(e, 0, 0);
        $('[data-o]', el).innerHTML =
          stats(
            stat('Capacity', cap.toLocaleString('en') + ' bytes'),
            stat('Values changed', ch),
            stat('Largest change', '1 in 255'),
          ) +
          `<p class="note" style="margin-top:10px">Read back out of the second picture:</p>` +
          out(msg);
      };
      $('[data-m]', el).oninput = go;
      $('[data-f]', el).onchange = e => {
        const f = e.target.files[0];
        if (!f) return;
        const i = new Image();
        i.onload = () => {
          img = i;
          go();
          URL.revokeObjectURL(i.src);
        };
        i.onerror = () => ($('[data-o]', el).innerHTML = '<p class="bad">That file did not open as a picture.</p>');
        i.src = URL.createObjectURL(f);
      };
      go();
    },
  });
  w('audio', {
    title: 'Hide bits in a sound',
    note: 'Each audio sample is a 16-bit number. Replacing the lowest bit changes the sound by one part in 65,536. Raise the bit and hear when it becomes noise.',
    fields: [
      ['m', 'Message', 'wide', 'Dead drop at the third bench'],
      ['b', 'Hide in bit', 'range', 0, [0, 14]],
    ],
    buttons: { 'Play original': (s, v) => play(0, v), 'Play with message': (s, v) => play(1, v) },
    run: v => {
      const { a, b, n } = mk(v),
        P = (d, c) =>
          `<path d="M${[...Array(200)].map((_, i) => `${i * 3} ${50 - (d[i] / 32768) * 44}`).join('L')}" fill="none" stroke="${c}" stroke-width="2"/>`;
      let e = 0,
        s = 0;
      for (let i = 0; i < n; i++) {
        e += (a[i] - b[i]) ** 2;
        s += a[i] ** 2;
      }
      const bits = [...Array(Math.floor(n / 8))].map((_, i) => {
        let x = 0;
        for (let j = 0; j < 8; j++) x = (x << 1) | (((b[i * 8 + j] + 65536) >> v.b) & 1);
        return x;
      });
      return (
        svg('0 0 600 100', P(a, '#3987e5') + P(b, '#c28d24')) +
        '<div class="legend"><span><i style="background:var(--s2)"></i>Original</span><span><i style="background:var(--s1)"></i>With message (drawn on top)</span></div>' +
        stats(stat('Signal to noise', e ? (10 * Math.log10(s / e)).toFixed(0) + ' dB' : 'identical')) +
        out(CA.from8(bits))
      );
    },
  });
  const mk = v => {
    const N = 16000,
      a = [...Array(N)].map((_, i) =>
        Math.round((Math.sin(i / 11) * 0.4 + Math.sin(i / 7.35) * 0.3) * 32767 * Math.min(1, (N - i) / 6000)),
      ),
      bits = CA.utf8(v.m).flatMap(x => [7, 6, 5, 4, 3, 2, 1, 0].map(i => (x >> i) & 1)),
      b = [...a];
    bits.forEach((x, i) => {
      const u = (b[i] + 65536) & 65535,
        q = (u & ~(1 << v.b)) | (x << v.b);
      b[i] = q > 32767 ? q - 65536 : q;
    });
    return { a, b, n: bits.length };
  };
  const play = (w, v) => {
    const { a, b } = mk(v),
      A = CA._ac || (CA._ac = new AudioContext());
    A.resume();
    const B = A.createBuffer(1, a.length, 16000),
      d = B.getChannelData(0),
      s = w ? b : a;
    const n = mk(v).n;
    for (let i = 0; i < d.length; i++)
      d[i] =
        ((w && i >= n
          ? (() => {
              const x = b[i % n] - a[i % n];
              return a[i] + x;
            })()
          : s[i]) /
          32768) *
        0.5;
    const q = A.createBufferSource();
    q.buffer = B;
    q.connect(A.destination);
    q.start();
  };
  w('spectro', {
    title: 'A picture inside a sound',
    note: 'Text drawn as frequency over time. Played aloud it is a warble; seen in a spectrogram it is a word. Musicians have hidden faces this way.',
    fields: [['t', 'Text', 'text', 'HELLO']],
    buttons: {
      'Play the sound': (s, v) => {
        const c = pix(v.t),
          A = CA._ac || (CA._ac = new AudioContext());
        A.resume();
        const t0 = A.currentTime + 0.05;
        for (let y = 0; y < c.h; y += 1) {
          const o = A.createOscillator(),
            g = A.createGain();
          o.frequency.value = 600 + (c.h - y) * 160;
          g.gain.value = 0;
          for (let x = 0; x < c.w; x++) g.gain.setValueAtTime(c.at(x, y) ? 0.02 : 0, t0 + x * 0.035);
          g.gain.setValueAtTime(0, t0 + c.w * 0.035);
          o.connect(g).connect(A.destination);
          o.start(t0);
          o.stop(t0 + c.w * 0.035 + 0.02);
        }
      },
    },
    run: v => {
      const c = pix(v.t);
      let r = '';
      for (let y = 0; y < c.h; y++)
        for (let x = 0; x < c.w; x++)
          if (c.at(x, y)) r += `<rect x="${x * 6}" y="${y * 8}" width="6.2" height="7" fill="#c28d24"/>`;
      return `<div class="scroll" style="background:#0a1220;padding:10px">${svg(`0 0 ${c.w * 6} ${c.h * 8}`, r)}</div><p class="note">Horizontal: time. Vertical: pitch.</p>`;
    },
  });
  const pix = t => {
    const c = document.createElement('canvas');
    t = t.slice(0, 12).toUpperCase() || ' ';
    const g = c.getContext('2d');
    g.font = 'bold 18px monospace';
    c.width = Math.ceil(g.measureText(t).width) + 4;
    c.height = 18;
    g.font = 'bold 18px monospace';
    g.fillText(t, 2, 15);
    const d = g.getImageData(0, 0, c.width, 18).data;
    return { w: c.width, h: 18, at: (x, y) => d[(y * c.width + x) * 4 + 3] > 110 };
  };
  w('video', {
    title: 'Hiding between frames',
    note: 'Eight frames of a clip. Each hides one bit in how far an object moves: an even step for 0, an odd step for 1. Real schemes nudge motion vectors the same way.',
    fields: [['c', 'Letter', 'text', 'K']],
    run: v => {
      const b = [
        ...ix(clean(v.c)[0] || 'A')
          .toString(2)
          .padStart(5, 0),
      ];
      let x = 20;
      const P = [x];
      b.forEach((q, i) => {
        x += 14 + +q;
        P.push(x);
      });
      return `<div class="tape">${P.map((p, i) => svg('0 0 110 70', `<rect width="110" height="70" fill="#1d3a5a"/><path d="M0 52h110v18H0z" fill="#3e5b3f"/><path d="M${p - 8} 48h18l-4 7h-11z" fill="#eadfc6"/><path d="M${p} 46v-18l9 16z" fill="#a3323a"/><text x="4" y="12" font-size="11" fill="#cfd6e2" font-family="Courier Prime">${i}</text>`, 'style="width:120px;flex:none"')).join('')}</div><p class="m">Steps: ${P.slice(
        1,
      )
        .map((p, i) => p - P[i])
        .join(', ')} pixels → bits ${b.join('')} → ${AZ[parseInt(b.join(''), 2)]}</p>`;
    },
  });
  w('meta', {
    title: 'What a file says about itself',
    note: 'This builds a real PNG in memory, writes text into its metadata, then parses the chunks. The picture looks the same either way. Load a PNG of your own to see what it carries.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        '<div class="row"><label class="f"><span>Author field</span><input type="text" data-m value="Meet at the north door, 21:40"></label><label class="f"><span>Inspect a PNG</span><input type="file" accept="image/png" data-f></label></div><div data-o></div>',
      );
      const crcT = [...Array(256)].map((_, n) => {
          for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
          return n >>> 0;
        }),
        crc = b => {
          let c = ~0;
          for (const x of b) c = crcT[(c ^ x) & 255] ^ (c >>> 8);
          return ~c >>> 0;
        },
        u32 = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255],
        chunk = (t, d) => {
          const b = [...CA.utf8(t), ...d];
          return [...u32(d.length), ...b, ...u32(crc(b))];
        };
      const build = m => {
        const c = document.createElement('canvas');
        c.width = c.height = 40;
        const g = c.getContext('2d');
        g.fillStyle = '#2f7d66';
        g.fillRect(0, 0, 40, 40);
        g.fillStyle = '#cfae69';
        g.beginPath();
        g.arc(20, 20, 12, 0, 7);
        g.fill();
        const b = CA.unb64(c.toDataURL('image/png').split(',')[1]);
        return [...b.slice(0, 33), ...chunk('tEXt', [...CA.utf8('Author'), 0, ...CA.utf8(m)]), ...b.slice(33)];
      };
      const show = b => {
        if (b[1] !== 80 || b[2] !== 78) return '<p class="bad">That is not a PNG file.</p>';
        let i = 8,
          r = '';
        while (i + 8 < b.length && r.length < 9000) {
          const n = b[i] * 16777216 + ((b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]),
            t = String.fromCharCode(...b.slice(i + 4, i + 8)),
            d = b.slice(i + 8, i + 8 + Math.min(n, 300));
          r += `<tr class="${/[ti]TXt|tEXt|eXIf/.test(t) ? 'hit' : ''}"><td class="m">${h(t)}</td><td>${n}</td><td class="m">${/TXt|tEXt/i.test(t) ? h(CA.from8(d).replace('\0', ' = ')) : t === 'IHDR' ? 'width, height, colour type' : t === 'IDAT' ? 'the picture itself' : ''}</td></tr>`;
          i += n + 12;
        }
        return `<table><tr><th>Chunk</th><th>Bytes</th><th>Contents</th></tr>${r}</table>`;
      };
      const go = () => {
        const b = build($('[data-m]', el).value);
        $('[data-o]', el).innerHTML =
          `<img alt="A small emblem" width="80" src="data:image/png;base64,${CA.b64(b)}">` + show(b);
      };
      $('[data-m]', el).oninput = go;
      $('[data-f]', el).onchange = async e => {
        const f = e.target.files[0];
        if (f) $('[data-o]', el).innerHTML = show(new Uint8Array(await f.slice(0, 3e6).arrayBuffer()));
      };
      go();
    },
  });
  w('whitespace', {
    title: 'Invisible ink for text files',
    fields: [
      ['m', 'Secret', 'text', 'midnight'],
      [
        'c',
        'Innocent text',
        'area',
        'Dear Tom,\nThe garden is doing well.\nWe had rain on Sunday.\nThe roses are out.\nCome and see them.\nBring the children.\nLove,\nMargaret',
      ],
    ],
    run: v => {
      const t = CA.ws.hide(v.c, v.m);
      return `<p class="note">Looks like this:</p>${out(t)}<p class="note">But every line ends in spaces (·) and tabs (→):</p><pre>${h(t).replace(/[ \t]+$/gm, s => `<b class="gold">${s.replace(/ /g, '·').replace(/\t/g, '→')}</b>`)}</pre><p class="note">Recovered: <b>${h(CA.ws.find(t))}</b></p>`;
    },
  });
  w('zerowidth', {
    title: 'Characters with no width',
    note: 'Unicode includes characters that take up no space. They survive copying and pasting into most websites, and have been used to trace leaked documents.',
    fields: [
      ['m', 'Secret', 'text', 'copy 17'],
      ['c', 'Visible sentence', 'wide', 'The board will meet on Thursday as planned.'],
      ['p', 'Or paste suspicious text here', 'wide', ''],
    ],
    run: v => {
      const t = CA.zw.hide(v.c, v.m);
      return (
        (v.p
          ? `<p>In the pasted text: <b class="gold">${h(CA.zw.find(v.p)) || 'nothing hidden'}</b> (${(v.p.match(/[\u200b-\u200f\u2060\ufeff]/g) || []).length} zero-width characters)</p>`
          : '') +
        out(t) +
        `<p class="note">It shows ${v.c.length} characters but contains ${t.length}. Decoded: <b>${h(CA.zw.find(t))}</b></p>`
      );
    },
    after(v, s) {
      if (!$('.zc', s.el)) {
        const b = document.createElement('button');
        b.className = 'b s zc';
        b.textContent = 'Copy the marked sentence';
        b.style.justifySelf = 'start';
        s.el.append(b);
        b.onclick = () => CA.copy($$('.out', s.el).pop().textContent, b);
      }
    },
  });
  w('nullc', {
    title: 'Null-cipher reader',
    note: 'Paste a text and choose which letters to keep. The sample is a message attributed to a German agent in the First World War; read the second letter of each word.',
    fields: [
      [
        't',
        'Cover text',
        'area',
        'Apparently neutral’s protest is thoroughly discounted and ignored. Isman hard hit. Blockade issue affects pretext for embargo on by-products, ejecting suets and vegetable oils.',
      ],
      [
        'm',
        'Unit',
        'select',
        'w',
        [
          ['w', 'Each word'],
          ['s', 'Each sentence'],
          ['l', 'Each line'],
        ],
      ],
      ['n', 'Take letter number', 'int', 2, [1, 12]],
      ['e', 'Every … unit', 'int', 1, [1, 9]],
    ],
    run: v => {
      const u =
          v.m === 'w'
            ? v.t.replace(/[’']/g, '').match(/[\p{L}]+/gu) || []
            : v.m === 's'
              ? v.t.split(/[.!?]+/)
              : v.t.split('\n'),
        o = u
          .filter((_, i) => i % v.e === 0)
          .map(x => (x.match(/[\p{L}]/gu) || [])[v.n - 1] || '')
          .join('')
          .toUpperCase();
      return out(o || ' ', 'big') + `<p class="note">With word breaks guessed: ${h(CA.an.segment(o))}</p>`;
    },
  });
  w('grille', {
    title: 'Cardan grille',
    note: 'A card with holes. Lay it over an innocent letter and only the message shows.',
    init(el) {
      const T = [
          'WEXHADXAXLOVELYXTRIP',
          'ANDXTHEXBOATXWASXFUL',
          'LXOFXSINGINGXCHILDRE',
          'NXALLXDAYXLONGXPLEAS',
          'EXWRITEXSOONXYOURXPA',
        ].map(s => s.replace(/X/g, ' ')),
        M = [
          [0, 3],
          [0, 18],
          [1, 2],
          [1, 6],
          [1, 10],
          [1, 11],
          [2, 7],
          [3, 10],
          [4, 9],
          [4, 10],
        ];
      let on = true;
      const S = M.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
      el.insertAdjacentHTML(
        'beforeend',
        '<div data-v></div><button class="b s" data-t style="justify-self:start">Lift the grille</button>',
      );
      const d = () => {
        $('[data-v]', el).innerHTML = `<div class="scroll"><table class="g">${T.map(
          (r, i) =>
            `<tr>${[...r]
              .map((c, j) => {
                const x = S.some(q => q[0] === i && q[1] === j);
                return `<td class="${on && x ? 'b' : ''}" style="${on && !x ? 'color:#1b2a44' : ''}">${c}</td>`;
              })
              .join('')}</tr>`,
        ).join('')}</table></div>`;
        $('[data-t]', el).textContent = on ? 'Lift the grille' : 'Lay the grille';
      };
      $('[data-t]', el).onclick = () => {
        on = !on;
        d();
      };
      d();
    },
  });
  w('homoglyph', {
    title: 'Spot the impostor',
    fields: [['t', 'Text to check', 'wide', 'Log in at pаypаl.com or ex\u0430mple.org']],
    run: v => {
      let n = 0;
      const o = [...v.t]
        .map(c => {
          const p = c.codePointAt(0);
          if (p < 128) return h(c);
          n++;
          return `<b class="bad" title="U+${p.toString(16)}">${h(c)}</b>`;
        })
        .join('');
      return `<div class="out big">${o}</div><p class="note">${n} character${n === 1 ? '' : 's'} outside plain ASCII, marked in red. Swapping look-alikes can carry a bit each, or carry you to the wrong website.</p>`;
    },
  });
  w('stegan', {
    title: 'Catching LSB hiding',
    note: 'In a natural picture, neighbouring values 2k and 2k+1 occur at different rates. Overwriting the lowest bit with random-looking data levels each pair. That levelling is the fingerprint.',
    fields: [['f', 'Share of the picture carrying data (%)', 'range', 0, [0, 100, 5]]],
    run: v => {
      const r = CA.rng(3),
        H = Array(24).fill(0);
      for (let i = 0; i < 20000; i++) {
        let x = Math.max(
          0,
          Math.min(23, Math.round(11 + 3.6 * Math.sqrt(-2 * Math.log(r() + 1e-9)) * Math.cos(6.283 * r()))),
        );
        if (r() < 0.42 && x % 2) x--;
        if (r() * 100 < v.f) x = (x & ~1) | (r() < 0.5 ? 1 : 0);
        H[x]++;
      }
      let c = 0;
      for (let k = 0; k < 24; k += 2) {
        const m = (H[k] + H[k + 1]) / 2;
        if (m > 5) c += (H[k] - m) ** 2 / m;
      }
      return (
        bars(
          H,
          H.map((_, i) => i),
          { hi: i => i % 2, fmt: x => x + ' pixels', alt: 'Histogram of pixel values' },
        ) +
        '<div class="legend"><span><i style="background:var(--s1)"></i>Even values</span><span><i style="background:var(--s3)"></i>Odd values</span></div>' +
        stats(
          stat('χ² between pairs', c.toFixed(0)),
          stat(
            'Verdict',
            c < 40 ? 'Hidden data likely' : c < 900 ? 'Suspicious' : 'Looks natural',
            c < 40 ? 'bad' : c < 900 ? 'gold' : 'good',
          ),
        ) +
        '<p class="note">Simulated histogram, for illustration.</p>'
      );
    },
  });
  w('ink', {
    title: 'Developing invisible ink',
    fields: [['r', 'Heat', 'range', 0, [0, 100]]],
    run: v => {
      const o = Math.max(0, (v.r - 35) / 50);
      return (
        svg(
          '0 0 600 210',
          `<rect width="600" height="210" fill="#efe3c6"/>${v.r > 80 ? `<ellipse cx="480" cy="170" rx="${(v.r - 78) * 4}" ry="${(v.r - 78) * 2}" fill="#6b3f16" opacity=".5"/>` : ''}<g font-family="Newsreader" font-style="italic" font-size="21" fill="#2a3550"><text x="30" y="48">Dearest Anna, the weather here is fine and the</text><text x="30" y="104">hotel most comfortable. I shall write again soon.</text><text x="30" y="160">Give my love to your mother.</text></g><g font-family="Courier Prime" font-size="18" fill="#8a4b12" opacity="${Math.min(1, o)}"><text x="44" y="76">SEVEN SHIPS IN HARBOUR</text><text x="44" y="132">COAL LOADED TONIGHT</text><text x="44" y="188">SAIL FRIDAY DAWN</text></g>`,
        ) +
        `<p class="note">${v.r < 35 ? 'An ordinary letter. Lemon juice dries clear.' : v.r < 80 ? 'The sugars and acids char before the paper does.' : 'Too hot. The paper itself is scorching.'}</p>`
      );
    },
  });
})();
