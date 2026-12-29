/* Classical ciphers. Each entry: { id, name, family, keys:[{k,label,type,def,...}], enc, dec, trace, sample }.
   trace() returns { steps:[{p,k,c,note,hl:[[grid,row,col,cls]]}], grids:[{title,cols,rows,cells}] } and drives every animation. */
CA.mod(function (CA) {
  const AZ = (CA.AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  const mod = (CA.mod26 = (a, m = 26) => ((a % m) + m) % m);
  const clean = (CA.clean = s =>
    String(s || '')
      .normalize('NFD')
      .toUpperCase()
      .replace(/[^A-Z]/g, ''));
  const ix = c => c.charCodeAt(0) - 65,
    ch = n => AZ[mod(n)];
  const group = (CA.group = (s, n = 5) => s.replace(/\s+/g, '').replace(new RegExp('(.{' + n + '})(?=.)', 'g'), '$1 '));
  CA.rng = seed => {
    // mulberry32: small, repeatable, NOT cryptographic
    let a =
      typeof seed === 'number'
        ? seed >>> 0
        : [...String(seed)].reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  CA.shuffle = (arr, r) => {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };
  const keyed = (CA.keyed = (key, abc = AZ) =>
    [...new Set([...String(key || '').toUpperCase(), ...abc])].filter(c => abc.includes(c)).join(''));
  const inv = (CA.modInv = (a, m) => {
    a = mod(a, m);
    for (let x = 1; x < m; x++) if ((a * x) % m === 1) return x;
    return 0;
  });
  const square = (CA.square = key =>
    keyed(
      String(key || '')
        .toUpperCase()
        .replace(/J/g, 'I'),
      'ABCDEFGHIKLMNOPQRSTUVWXYZ',
    ));
  const rows = (s, w) => {
    const r = [];
    for (let i = 0; i < s.length; i += w) r.push([...s.slice(i, i + w)]);
    return r;
  };

  const C = (CA.ciphers = {});
  CA.cipherList = [];
  const add = d => {
    C[d.id] = d;
    CA.cipherList.push(d);
  };
  CA.defaults = id => Object.fromEntries(C[id].keys.map(k => [k.k, k.def]));
  CA.enc = (id, t, k = {}) => C[id].enc(t, { ...CA.defaults(id), ...k });
  CA.dec = (id, t, k = {}) => C[id].dec(t, { ...CA.defaults(id), ...k });
  const word = (k, label, def) => ({ k, label, type: 'word', def });
  const int = (k, label, def, min, max) => ({ k, label, type: 'int', def, min, max });

  // Map letters only, keeping case, spaces and punctuation. f(letterIndex, count) -> new index
  const each = (t, f) => {
    let n = 0;
    return [...String(t)]
      .map(c => {
        const u = c.toUpperCase();
        if (!AZ.includes(u) || u.length !== 1) return c;
        const o = ch(f(ix(u), n++));
        return c === u ? o : o.toLowerCase();
      })
      .join('');
  };
  const alphaGrid = (sub, title) => [
    { title: title || 'Substitution alphabet', rows: ['plain', 'cipher'], cells: [[...AZ], [...sub]] },
  ];
  const monoTrace = (t, sub, note) => ({
    grids: alphaGrid(sub),
    steps: [...clean(t)].map(p => ({
      p,
      c: sub[ix(p)],
      note: note(ix(p)),
      hl: [
        [0, 0, ix(p), 'a'],
        [0, 1, ix(p), 'b'],
      ],
    })),
  });
  const mono = (sub, t) => each(t, i => ix(sub[i])),
    unmono = (sub, t) => each(t, i => sub.indexOf(AZ[i]));

  add({
    id: 'caesar',
    name: 'Caesar',
    family: 'Monoalphabetic substitution',
    keys: [int('shift', 'Shift', 3, 0, 25)],
    sample: 'Attack at dawn',
    enc: (t, k) => each(t, i => i + +k.shift),
    dec: (t, k) => each(t, i => i - k.shift),
    trace: (t, k) =>
      monoTrace(
        t,
        [...AZ].map((_, i) => ch(i + +k.shift)).join(''),
        i => `${AZ[i]} is ${i}. (${i} + ${k.shift}) mod 26 = ${mod(i + +k.shift)}, which is ${ch(i + +k.shift)}.`,
      ),
  });
  add({
    id: 'rot13',
    name: 'ROT13',
    family: 'Monoalphabetic substitution',
    keys: [],
    sample: 'The butler did it',
    enc: t => each(t, i => i + 13),
    dec: t => each(t, i => i + 13),
    trace: t =>
      monoTrace(
        t,
        AZ.slice(13) + AZ.slice(0, 13),
        i => `${AZ[i]} moves 13 places to ${ch(i + 13)}. Another 13 brings it home, because 13 + 13 = 26.`,
      ),
  });
  add({
    id: 'atbash',
    name: 'Atbash',
    family: 'Monoalphabetic substitution',
    keys: [],
    sample: 'The scribe mirrors the alphabet',
    enc: t => each(t, i => 25 - i),
    dec: t => each(t, i => 25 - i),
    trace: t =>
      monoTrace(
        t,
        [...AZ].reverse().join(''),
        i => `${AZ[i]} is ${i} from the start; its mirror is 25 − ${i} = ${25 - i}, which is ${AZ[25 - i]}.`,
      ),
  });
  add({
    id: 'affine',
    name: 'Affine',
    family: 'Monoalphabetic substitution',
    keys: [
      { k: 'a', label: 'a (coprime to 26)', type: 'select', def: 5, opts: [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25] },
      int('b', 'b', 8, 0, 25),
    ],
    sample: 'Affine cipher',
    enc: (t, k) => each(t, i => k.a * i + +k.b),
    dec: (t, k) => each(t, i => inv(+k.a, 26) * (i - k.b)),
    trace: (t, k) =>
      monoTrace(
        t,
        [...AZ].map((_, i) => ch(k.a * i + +k.b)).join(''),
        i =>
          `${AZ[i]} is ${i}. (${k.a} × ${i} + ${k.b}) mod 26 = ${mod(k.a * i + +k.b)}, which is ${ch(k.a * i + +k.b)}.`,
      ),
  });
  add({
    id: 'keyword',
    name: 'Keyword substitution',
    family: 'Monoalphabetic substitution',
    keys: [word('key', 'Keyword', 'BLACKCHAMBER')],
    sample: 'The courier leaves tonight',
    enc: (t, k) => mono(keyed(k.key), t),
    dec: (t, k) => unmono(keyed(k.key), t),
    trace: (t, k) => monoTrace(t, keyed(k.key), i => `Find ${AZ[i]} on top and read ${keyed(k.key)[i]} beneath it.`),
  });
  add({
    id: 'substitution',
    name: 'Simple substitution',
    family: 'Monoalphabetic substitution',
    keys: [{ k: 'key', label: 'Cipher alphabet (26 letters)', type: 'word', def: 'QWERTYUIOPASDFGHJKLZXCVBNM' }],
    sample: 'Meet me by the old observatory',
    enc: (t, k) => mono(keyed(k.key), t),
    dec: (t, k) => unmono(keyed(k.key), t),
    trace: (t, k) =>
      monoTrace(t, keyed(k.key), i => `${AZ[i]} always becomes ${keyed(k.key)[i]}. The pattern of repeats survives.`),
  });

  // Homophonic: 100 two-digit codes shared out in proportion to English letter frequency
  const SHARE = [8, 2, 3, 4, 12, 2, 2, 6, 6, 1, 1, 4, 2, 6, 7, 2, 1, 6, 6, 9, 3, 1, 2, 1, 2, 1];
  const homTable = (CA.homTable = seed => {
    const codes = CA.shuffle(
      [...Array(100).keys()].map(n => String(n).padStart(2, '0')),
      CA.rng('hom' + seed),
    );
    let p = 0;
    return SHARE.map(n => codes.slice(p, (p += n)).sort());
  });
  add({
    id: 'homophonic',
    name: 'Homophonic',
    family: 'Homophonic substitution',
    keys: [word('key', 'Table key', 'SEINE')],
    sample: 'Meet the envoy at seven',
    out: 'digits',
    enc: (t, k) => {
      const T = homTable(k.key),
        n = Array(26).fill(0);
      return [...clean(t)].map(c => T[ix(c)][n[ix(c)]++ % T[ix(c)].length]).join(' ');
    },
    dec: (t, k) => {
      const T = homTable(k.key),
        m = {};
      T.forEach((a, i) => a.forEach(c => (m[c] = AZ[i])));
      return (t.match(/\d\d/g) || []).map(c => m[c]).join('');
    },
    trace: (t, k) => {
      const T = homTable(k.key),
        n = Array(26).fill(0),
        H = Math.max(...T.map(a => a.length));
      return {
        grids: [
          { title: 'Homophone table', cols: [...AZ], cells: [...Array(H)].map((_, r) => T.map(a => a[r] || '')) },
        ],
        steps: [...clean(t)].map(p => {
          const i = ix(p),
            j = n[i]++ % T[i].length;
          return {
            p,
            c: T[i][j],
            note: `${p} owns ${T[i].length} code${T[i].length > 1 ? 's' : ''}. Use number ${j + 1} this time, so repeats stay hidden.`,
            hl: [[0, j, i, 'b']],
          };
        }),
      };
    },
  });

  const NOM = (CA.NOM = {
    KING: 310,
    QUEEN: 311,
    ENGLAND: 320,
    FRANCE: 321,
    SPAIN: 322,
    ARMY: 330,
    AMBASSADOR: 340,
    LETTER: 350,
    MONEY: 360,
    POPE: 312,
    SEND: 370,
    THE: 380,
    AND: 381,
  });
  const nomSub = seed =>
    CA.shuffle(
      [...Array(50).keys()].map(n => 10 + n),
      CA.rng('nom' + seed),
    ); // 26*? two homophones for vowels
  const nomTable = seed => {
    const c = nomSub(seed);
    let p = 0;
    return [...AZ].map(l => ('AEIOTNS'.includes(l) ? [c[p++], c[p++]] : [c[p++]]));
  };
  add({
    id: 'nomenclator',
    name: 'Nomenclator',
    family: 'Homophonic substitution',
    keys: [word('key', 'Table key', 'CHARTLEY')],
    sample: 'The Queen of England will send the ambassador money',
    out: 'digits',
    enc: (t, k) => {
      const T = nomTable(k.key),
        n = {};
      let c = 0;
      const out = [];
      (
        String(t)
          .toUpperCase()
          .match(/[A-Z]+/g) || []
      ).forEach(w => {
        if (NOM[w]) return out.push(NOM[w]);
        [...w].forEach(l => {
          const a = T[ix(l)];
          n[l] = n[l] || 0;
          out.push(a[n[l]++ % a.length]);
          if (++c % 7 === 0) out.push(90 + ((c / 7) % 10));
        });
      });
      return out.join(' ');
    },
    dec: (t, k) => {
      const T = nomTable(k.key),
        m = {};
      T.forEach((a, i) => a.forEach(c => (m[c] = AZ[i])));
      Object.entries(NOM).forEach(([w, c]) => (m[c] = ' ' + w + ' '));
      return (t.match(/\d+/g) || [])
        .map(c => (+c >= 90 && +c < 100 ? '' : m[c] || '?'))
        .join('')
        .replace(/ +/g, ' ')
        .trim();
    },
    trace: (t, k) => {
      const T = nomTable(k.key),
        n = {},
        steps = [];
      let c = 0;
      const names = Object.keys(NOM);
      (
        String(t)
          .toUpperCase()
          .match(/[A-Z]+/g) || []
      ).forEach(w => {
        if (NOM[w])
          return steps.push({
            p: w,
            c: NOM[w],
            note: `${w} is in the codebook: one symbol replaces the whole word.`,
            hl: [[1, 1, names.indexOf(w), 'b']],
          });
        [...w].forEach(l => {
          const a = T[ix(l)];
          n[l] = n[l] || 0;
          const j = n[l]++ % a.length;
          steps.push({ p: l, c: a[j], note: `${l} is spelt with the cipher alphabet.`, hl: [[0, j, ix(l), 'b']] });
          if (++c % 7 === 0)
            steps.push({
              p: '·',
              c: 90 + ((c / 7) % 10),
              note: 'A null. It means nothing and is there to waste the codebreaker’s time.',
            });
        });
      });
      return {
        grids: [
          {
            title: 'Cipher alphabet (vowels and common letters have two symbols)',
            cols: [...AZ],
            cells: [0, 1].map(r => T.map(a => a[r] || '')),
          },
          { title: 'Codebook', cells: [names, names.map(x => NOM[x])] },
        ],
        steps,
      };
    },
  });

  // Polyalphabetic family
  const poly = (id, name, keys, f, g, stream, extra) =>
    add({
      id,
      name,
      family: 'Polyalphabetic substitution',
      keys,
      sample: 'Attack the east wall of the castle at dawn',
      ...extra,
      enc: (t, k) => {
        const s = stream(clean(t), k);
        return each(t, (i, n) => f(i, s[n]));
      },
      dec: (t, k) => {
        if (extra && extra.dec) return extra.dec(t, k);
        const s = stream(clean(t), k);
        return each(t, (i, n) => g(i, s[n]));
      },
      trace: (t, k) => {
        const x = clean(t),
          s = stream(x, k);
        return {
          grids: [],
          steps: [...x].map((p, n) => {
            const c = f(ix(p), s[n]);
            return {
              p,
              k: extra && extra.showNum ? s[n] : ch(s[n]),
              c: ch(c),
              note: (
                (extra && extra.note) ||
                ((a, b, r) => `${AZ[a]} (${a}) + ${ch(b)} (${b}) = ${a + b}, mod 26 = ${r}, which is ${AZ[r]}.`)
              )(ix(p), s[n], mod(c)),
            };
          }),
        };
      },
    });
  const rep = (t, k) => {
    const w = clean(k.key) || 'A';
    return [...t].map((_, i) => ix(w[i % w.length]));
  };
  poly(
    'vigenere',
    'Vigenère',
    [word('key', 'Keyword', 'LEMON')],
    (i, s) => i + s,
    (i, s) => i - s,
    rep,
  );
  poly(
    'beaufort',
    'Beaufort',
    [word('key', 'Keyword', 'FORTIFICATION')],
    (i, s) => s - i,
    (i, s) => s - i,
    rep,
    { note: (a, b, r) => `Key minus plain: ${ch(b)} (${b}) − ${AZ[a]} (${a}) mod 26 = ${r}, which is ${AZ[r]}.` },
  );
  poly(
    'gronsfeld',
    'Gronsfeld',
    [{ k: 'key', label: 'Digits', type: 'digits', def: '31415' }],
    (i, s) => i + s,
    (i, s) => i - s,
    (t, k) => {
      const d = String(k.key).replace(/\D/g, '') || '0';
      return [...t].map((_, i) => +d[i % d.length]);
    },
    { showNum: true, note: (a, b, r) => `Shift ${AZ[a]} by the digit ${b}: ${AZ[r]}.` },
  );
  poly(
    'trithemius',
    'Trithemius',
    [],
    (i, s) => i + s,
    (i, s) => i - s,
    t => [...t].map((_, i) => i % 26),
    {
      note: (a, b, r) =>
        `Row ${b} of the tabula recta. ${AZ[a]} moves ${b} place${b === 1 ? '' : 's'} to ${AZ[r]}. There is no secret key at all.`,
    },
  );
  poly(
    'runningkey',
    'Running key',
    [
      {
        k: 'key',
        label: 'Key text (at least as long as the message)',
        type: 'text',
        def: 'It was the best of times it was the worst of times it was the age of wisdom',
      },
    ],
    (i, s) => i + s,
    (i, s) => i - s,
    rep,
  );
  poly(
    'otp',
    'One-time pad',
    [{ k: 'key', label: 'Pad (random, used once)', type: 'text', def: 'XMCKLQZTPWBVHAGYREODNFUSJIKXQPLZMW' }],
    (i, s) => i + s,
    (i, s) => i - s,
    rep,
    { family: 'Perfect secrecy' },
  );
  poly(
    'autokey',
    'Autokey',
    [word('key', 'Primer', 'QUEENLY')],
    (i, s) => i + s,
    null,
    (t, k) => [...((clean(k.key) || 'A') + t)].slice(0, t.length).map(ix),
    {
      dec: (t, k) => {
        const s = [...(clean(k.key) || 'A')].map(ix);
        return each(t, (i, n) => {
          const p = mod(i - s[n]);
          s.push(p);
          return p;
        });
      },
    },
  );

  // Alberti: keyed inner disk, turned by `step` every `period` letters
  const alb = k => ({ inner: keyed(k.key), at: n => Math.floor(n / Math.max(1, +k.period)) * +k.step + +k.start });
  add({
    id: 'alberti',
    name: 'Alberti disk',
    family: 'Polyalphabetic substitution',
    keys: [
      word('key', 'Inner disk order', 'FLORENCE'),
      int('start', 'Start offset', 0, 0, 25),
      int('period', 'Turn every … letters', 4, 1, 20),
      int('step', 'Turn by', 3, 1, 25),
    ],
    sample: 'The disk turns and the alphabet changes',
    enc: (t, k) => {
      const a = alb(k);
      return each(t, (i, n) => ix(a.inner[mod(i + a.at(n))]));
    },
    dec: (t, k) => {
      const a = alb(k);
      return each(t, (i, n) => a.inner.indexOf(AZ[i]) - a.at(n));
    },
    trace: (t, k) => {
      const a = alb(k);
      return {
        grids: [{ title: 'Inner disk (movable)', cells: [[...a.inner]] }],
        steps: [...clean(t)].map((p, n) => {
          const j = mod(ix(p) + a.at(n));
          return {
            p,
            k: '+' + mod(a.at(n)),
            c: a.inner[j],
            note: `The inner disk is turned ${mod(a.at(n))} places. ${p} on the outer ring faces ${a.inner[j]}.`,
            hl: [[0, 0, j, 'b']],
          };
        }),
      };
    },
  });

  // Transpositions: everything is a permutation. perm(n,k)[i] = index of the plaintext letter that lands in place i
  const trans = (id, name, keys, perm, view, extra) =>
    add({
      id,
      name,
      family: 'Transposition',
      keys,
      sample: 'We are discovered flee at once',
      ...extra,
      perm,
      enc: (t, k) => {
        const x = clean(t);
        return perm(x.length, k)
          .map(i => x[i])
          .join('');
      },
      dec: (t, k) => {
        const x = clean(t),
          o = [];
        perm(x.length, k).forEach((i, j) => (o[i] = x[j]));
        return o.join('');
      },
      trace: (t, k) => {
        const x = clean(t),
          v = view(x, k),
          pos = {};
        v.cells.forEach((r, i) =>
          r.forEach((c, j) => {
            if (c && c.i !== undefined) pos[c.i] = [i, j];
          }),
        );
        return {
          write: true,
          grids: [{ ...v, cells: v.cells.map(r => r.map(c => (c ? (c.i !== undefined ? x[c.i] : c.t) : ''))) }],
          steps: perm(x.length, k).map((i, j) => ({
            p: x[j],
            c: x[i],
            note: `Position ${j + 1} of the ciphertext takes letter ${i + 1} of the plaintext: ${x[i]}.`,
            hl: [[0, ...pos[i], 'b']],
          })),
        };
      },
    });
  const railRow = (i, r) => {
    if (r < 2) return 0;
    const p = 2 * (r - 1),
      m = i % p;
    return m < r ? m : p - m;
  };
  const range = n => [...Array(n).keys()];
  trans(
    'railfence',
    'Rail fence',
    [int('rails', 'Rails', 3, 2, 12)],
    (n, k) => range(n).sort((a, b) => railRow(a, +k.rails) - railRow(b, +k.rails) || a - b),
    (x, k) => ({
      title: 'The fence',
      cells: range(+k.rails).map(r => range(x.length).map(i => (railRow(i, +k.rails) === r ? { i } : null))),
    }),
  );
  trans(
    'scytale',
    'Scytale',
    [int('faces', 'Letters around the rod', 4, 2, 12)],
    (n, k) => {
      const w = Math.ceil(n / k.faces);
      return range(n).sort((a, b) => (a % w) - (b % w) || a - b);
    },
    (x, k) => {
      const w = Math.ceil(x.length / k.faces);
      return {
        title: 'Write along the rod (rows), unwrap the strip (columns)',
        cells: range(+k.faces).map(r => range(w).map(c => (r * w + c < x.length ? { i: r * w + c } : null))),
      };
    },
  );
  const order = (CA.colOrder = key => {
    const w = clean(key) || 'A';
    return range(w.length).sort((a, b) => ix(w[a]) - ix(w[b]) || a - b);
  });
  const colPerm = (CA.colPerm = (n, key) => {
    const o = order(key),
      w = o.length,
      r = [];
    o.forEach(c => {
      for (let i = c; i < n; i += w) r.push(i);
    });
    return r;
  });
  const colView = (x, key) => {
    const w = clean(key) || 'A',
      o = order(key),
      rank = [];
    o.forEach((c, i) => (rank[c] = i + 1));
    return {
      title: 'Write in rows, read columns in key order',
      cols: [...w].map((l, i) => l + rank[i]),
      cells: range(Math.ceil(x.length / w.length)).map(r =>
        range(w.length).map(c => (r * w.length + c < x.length ? { i: r * w.length + c } : null)),
      ),
    };
  };
  trans(
    'columnar',
    'Columnar transposition',
    [word('key', 'Keyword', 'ZEBRAS')],
    (n, k) => colPerm(n, k.key),
    (x, k) => colView(x, k.key),
  );
  trans(
    'double',
    'Double transposition',
    [word('key', 'First keyword', 'ZEBRAS'), word('key2', 'Second keyword', 'STRIPE')],
    (n, k) => {
      const a = colPerm(n, k.key);
      return colPerm(n, k.key2).map(i => a[i]);
    },
    (x, k) => ({
      ...colView(x, k.key),
      title: 'First grid. Its column readout is written into a second grid and read out again',
    }),
  );
  const mysz = (n, k) => {
    const w = clean(k.key) || 'A',
      r = [];
    [...new Set([...w].sort())].forEach(l => {
      const cs = range(w.length).filter(c => w[c] === l);
      for (let row = 0; row * w.length < n; row++)
        cs.forEach(c => {
          const i = row * w.length + c;
          if (i < n) r.push(i);
        });
    });
    return r;
  };
  trans('myszkowski', 'Myszkowski', [word('key', 'Keyword with repeated letters', 'TOMATO')], mysz, (x, k) => {
    const w = clean(k.key) || 'A',
      u = [...new Set([...w].sort())];
    return {
      ...colView(x, k.key),
      title: 'Columns with the same letter are read together, row by row',
      cols: [...w].map(l => l + (u.indexOf(l) + 1)),
    };
  });
  const routes = {
    'Spiral in from top right, clockwise': (R, W) => spiral(R, W),
    'Down and up the columns': (R, W) => {
      const o = [];
      for (let c = 0; c < W; c++) for (let r = 0; r < R; r++) o.push([c % 2 ? R - 1 - r : r, c]);
      return o;
    },
    'Diagonals from top left': (R, W) => {
      const o = [];
      for (let d = 0; d < R + W - 1; d++) for (let r = 0; r < R; r++) if (d - r >= 0 && d - r < W) o.push([r, d - r]);
      return o;
    },
  };
  function spiral(R, W) {
    const o = [];
    let t = 0,
      b = R - 1,
      l = 0,
      r = W - 1;
    while (t <= b && l <= r) {
      for (let i = t; i <= b; i++) o.push([i, r]);
      r--;
      for (let i = r; i >= l && b >= t; i--) o.push([b, i]);
      b--;
      if (l <= r) for (let i = b; i >= t; i--) o.push([i, l]);
      l++;
      if (t <= b) for (let i = l; i <= r; i++) o.push([t, i]);
      t++;
    }
    return o;
  }
  trans(
    'route',
    'Route transposition',
    [
      int('cols', 'Columns', 6, 2, 12),
      { k: 'route', label: 'Route', type: 'select', def: Object.keys(routes)[0], opts: Object.keys(routes) },
    ],
    (n, k) =>
      routes[k.route](Math.ceil(n / k.cols), +k.cols)
        .map(([r, c]) => r * k.cols + c)
        .filter(i => i < n),
    (x, k) => ({
      title: 'Write in rows, then follow the route',
      cells: range(Math.ceil(x.length / k.cols)).map(r =>
        range(+k.cols).map(c => (r * k.cols + c < x.length ? { i: r * k.cols + c } : null)),
      ),
    }),
  );

  // Polybius square and its descendants
  const pos5 = (sq, c) => {
    const i = sq.indexOf(c === 'J' ? 'I' : c);
    return [Math.floor(i / 5), i % 5];
  };
  const g5 = (sq, title) => ({ title, cols: [1, 2, 3, 4, 5], rows: [1, 2, 3, 4, 5], cells: rows(sq, 5) });
  add({
    id: 'polybius',
    name: 'Polybius square',
    family: 'Fractionation',
    keys: [word('key', 'Square keyword (blank for plain)', '')],
    sample: 'Signal by torches',
    out: 'digits',
    enc: (t, k) =>
      [...clean(t)]
        .map(c =>
          pos5(square(k.key), c)
            .map(x => x + 1)
            .join(''),
        )
        .join(' '),
    dec: (t, k) =>
      (t.replace(/[^1-5]/g, '').match(/../g) || []).map(d => square(k.key)[(d[0] - 1) * 5 + (d[1] - 1)]).join(''),
    trace: (t, k) => {
      const s = square(k.key);
      return {
        grids: [g5(s, 'Square (I and J share a cell)')],
        steps: [...clean(t)].map(p => {
          const [r, c] = pos5(s, p);
          return {
            p,
            c: `${r + 1}${c + 1}`,
            note: `${p} sits in row ${r + 1}, column ${c + 1}.`,
            hl: [[0, r, c, 'b']],
          };
        }),
      };
    },
  });
  const pfPairs = (CA.pfPairs = t => {
    const x = clean(t).replace(/J/g, 'I'),
      o = [];
    for (let i = 0; i < x.length;) {
      const a = x[i],
        b = x[i + 1];
      if (b === undefined) {
        o.push(a + (a === 'X' ? 'Q' : 'X'));
        i++;
      } else if (a === b) {
        o.push(a + (a === 'X' ? 'Q' : 'X'));
        i++;
      } else {
        o.push(a + b);
        i += 2;
      }
    }
    return o;
  });
  const pf = (s, pair, d) => {
    const [r1, c1] = pos5(s, pair[0]),
      [r2, c2] = pos5(s, pair[1]),
      at = (r, c) => s[mod(r, 5) * 5 + mod(c, 5)];
    return r1 === r2
      ? at(r1, c1 + d) + at(r2, c2 + d)
      : c1 === c2
        ? at(r1 + d, c1) + at(r2 + d, c2)
        : at(r1, c2) + at(r2, c1);
  };
  CA.pfDec = (s, t) => {
    let o = '';
    for (let i = 0; i + 1 < t.length; i += 2) o += pf(s, t[i] + t[i + 1], -1);
    return o;
  };
  add({
    id: 'playfair',
    name: 'Playfair',
    family: 'Digraphic substitution',
    keys: [word('key', 'Keyword', 'PLAYFAIR EXAMPLE')],
    sample: 'Hide the gold in the tree stump',
    enc: (t, k) =>
      pfPairs(t)
        .map(p => pf(square(k.key), p, 1))
        .join(''),
    dec: (t, k) => CA.pfDec(square(k.key), clean(t).replace(/J/g, 'I')),
    trace: (t, k) => {
      const s = square(k.key);
      return {
        grids: [{ title: 'Playfair square', cells: rows(s, 5) }],
        steps: pfPairs(t).map(p => {
          const c = pf(s, p, 1),
            a = pos5(s, p[0]),
            b = pos5(s, p[1]);
          return {
            p,
            c,
            note:
              a[0] === b[0]
                ? `${p}: same row, so each letter moves one place right.`
                : a[1] === b[1]
                  ? `${p}: same column, so each letter moves one place down.`
                  : `${p}: opposite corners of a rectangle, so swap to the other corners in the same rows.`,
            hl: [
              [0, ...a, 'a'],
              [0, ...b, 'a'],
              [0, ...pos5(s, c[0]), 'b'],
              [0, ...pos5(s, c[1]), 'b'],
            ],
          };
        }),
      };
    },
  });
  const PL = 'ABCDEFGHIKLMNOPQRSTUVWXYZ';
  const evenPairs = t => {
    let x = clean(t).replace(/J/g, 'I');
    if (x.length % 2) x += 'X';
    return x.match(/../g) || [];
  };
  const four = (k, p, d) => {
    const A = square(k.key),
      B = square(k.key2);
    [A, B];
    if (d > 0) {
      const [r1, c1] = pos5(PL, p[0]),
        [r2, c2] = pos5(PL, p[1]);
      return A[r1 * 5 + c2] + B[r2 * 5 + c1];
    }
    const [r1, c1] = pos5(A, p[0]),
      [r2, c2] = pos5(B, p[1]);
    return PL[r1 * 5 + c2] + PL[r2 * 5 + c1];
  };
  add({
    id: 'foursquare',
    name: 'Four-square',
    family: 'Digraphic substitution',
    keys: [word('key', 'Top-right keyword', 'EXAMPLE'), word('key2', 'Bottom-left keyword', 'KEYWORD')],
    sample: 'Help me Obi Wan Kenobi',
    enc: (t, k) =>
      evenPairs(t)
        .map(p => four(k, p, 1))
        .join(''),
    dec: (t, k) =>
      evenPairs(t)
        .map(p => four(k, p, -1))
        .join(''),
    trace: (t, k) => {
      const A = square(k.key),
        B = square(k.key2),
        cells = rows(PL, 5)
          .map((r, i) => [...r, ...rows(A, 5)[i]])
          .concat(rows(B, 5).map((r, i) => [...r, ...rows(PL, 5)[i]]));
      return {
        grids: [{ title: 'Four squares: plain, cipher, cipher, plain', cells, split: 5 }],
        steps: evenPairs(t).map(p => {
          const [r1, c1] = pos5(PL, p[0]),
            [r2, c2] = pos5(PL, p[1]);
          return {
            p,
            c: four(k, p, 1),
            note: `${p[0]} in the top-left square and ${p[1]} in the bottom-right square fix two corners. Read the other two.`,
            hl: [
              [0, r1, c1, 'a'],
              [0, 5 + r2, 5 + c2, 'a'],
              [0, r1, 5 + c2, 'b'],
              [0, 5 + r2, c1, 'b'],
            ],
          };
        }),
      };
    },
  });
  const two = (k, p) => {
    const A = square(k.key),
      B = square(k.key2),
      [r1, c1] = pos5(A, p[0]),
      [r2, c2] = pos5(B, p[1]);
    return c1 === c2 ? p : A[r1 * 5 + c2] + B[r2 * 5 + c1];
  };
  add({
    id: 'twosquare',
    name: 'Two-square',
    family: 'Digraphic substitution',
    keys: [word('key', 'Top keyword', 'EXAMPLE'), word('key2', 'Bottom keyword', 'KEYWORD')],
    sample: 'Help me Obi Wan Kenobi',
    enc: (t, k) =>
      evenPairs(t)
        .map(p => two(k, p))
        .join(''),
    dec: (t, k) =>
      evenPairs(t)
        .map(p => two(k, p))
        .join(''),
    trace: (t, k) => {
      const A = square(k.key),
        B = square(k.key2);
      return {
        grids: [{ title: 'Two squares, one above the other', cells: [...rows(A, 5), ...rows(B, 5)] }],
        steps: evenPairs(t).map(p => {
          const c = two(k, p),
            [r1, c1] = pos5(A, p[0]),
            [r2, c2] = pos5(B, p[1]);
          return {
            p,
            c,
            note:
              c1 === c2
                ? `${p}: same column, so the pair is left unchanged. This “transparency” is the cipher’s famous leak.`
                : `${p}: take the other two corners of the rectangle.`,
            hl: [
              [0, r1, c1, 'a'],
              [0, 5 + r2, c2, 'a'],
              [0, r1, c2, 'b'],
              [0, 5 + r2, c1, 'b'],
            ],
          };
        }),
      };
    },
  });

  // Hill cipher, 2x2 or 3x3
  const hillM = key => {
    const n = String(key).match(/-?\d+/g) || [];
    const v = n.length ? n.map(Number) : [...clean(key)].map(ix);
    const s = v.length >= 9 ? 3 : 2;
    return rows0(v.slice(0, s * s), s);
  };
  const rows0 = (v, w) => {
    const r = [];
    for (let i = 0; i < v.length; i += w) r.push(v.slice(i, i + w));
    return r;
  };
  CA.det = M =>
    M.length === 2
      ? M[0][0] * M[1][1] - M[0][1] * M[1][0]
      : M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) -
        M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) +
        M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
  const matInv = (CA.matInv = (M, m = 26) => {
    const d = inv(mod(CA.det(M), m), m);
    if (!d) return null;
    if (M.length === 2)
      return [
        [M[1][1], -M[0][1]],
        [-M[1][0], M[0][0]],
      ].map(r => r.map(x => mod(x * d, m)));
    const c = (r, k) => {
      const s = M.filter((_, i) => i !== r).map(q => q.filter((_, j) => j !== k));
      return ((r + k) % 2 ? -1 : 1) * CA.det(s);
    };
    return [0, 1, 2].map(i => [0, 1, 2].map(j => mod(c(j, i) * d, m)));
  });
  CA.matVec = (M, v, m = 26) =>
    M.map(r =>
      mod(
        r.reduce((s, x, i) => s + x * v[i], 0),
        m,
      ),
    );
  const hill = (M, t) => {
    let x = clean(t);
    while (x.length % M.length) x += 'X';
    return rows(x, M.length)
      .map(b => CA.matVec(M, b.map(ix)).map(ch).join(''))
      .join('');
  };
  add({
    id: 'hill',
    name: 'Hill',
    family: 'Polygraphic substitution',
    keys: [{ k: 'key', label: 'Matrix: 4 or 9 letters, or numbers', type: 'text', def: 'GYBNQKURP' }],
    sample: 'Act now',
    bad: k => {
      const M = hillM(k.key);
      return M.length ** 2 > M.flat().length || !matInv(M)
        ? 'This matrix has no inverse mod 26 (its determinant shares a factor with 26), so the message could never be decrypted.'
        : '';
    },
    hillM,
    enc: (t, k) => hill(hillM(k.key), t),
    dec: (t, k) => {
      const I = matInv(hillM(k.key));
      return I ? hill(I, t) : 'Matrix not invertible mod 26';
    },
    trace: (t, k) => {
      const M = hillM(k.key);
      let x = clean(t);
      while (x.length % M.length) x += 'X';
      return {
        grids: [
          { title: 'Key matrix', cells: M },
          { title: 'Inverse mod 26', cells: matInv(M) || [['none']] },
        ],
        steps: rows(x, M.length).map(b => {
          const v = b.map(ix),
            r = CA.matVec(M, v);
          return {
            p: b.join(''),
            c: r.map(ch).join(''),
            note: `Block (${v.join(', ')}) times the matrix gives (${r.join(', ')}) mod 26. First row: ${M[0].map((m, i) => `${m}×${v[i]}`).join(' + ')} = ${M[0].reduce((s, m, i) => s + m * v[i], 0)} ≡ ${r[0]}.`,
          };
        }),
      };
    },
  });

  // Bifid and trifid
  const bif = (t, k, d) => {
    const s = square(k.key),
      x = clean(t).replace(/J/g, 'I'),
      P = Math.max(1, +k.period || x.length);
    let o = '';
    for (let i = 0; i < x.length; i += P) {
      const b = [...x.slice(i, i + P)].map(c => pos5(s, c)),
        n = b.length;
      const f = d > 0 ? [...b.map(p => p[0]), ...b.map(p => p[1])] : b.flat();
      for (let j = 0; j < n; j++) o += d > 0 ? s[f[2 * j] * 5 + f[2 * j + 1]] : s[f[j] * 5 + f[n + j]];
    }
    return o;
  };
  add({
    id: 'bifid',
    name: 'Bifid',
    family: 'Fractionation',
    keys: [{ ...word('key', 'Square keyword', 'BGWKZQPNDSIOAXEFCLUMTHYVR') }, int('period', 'Period', 10, 2, 30)],
    sample: 'Flee at once',
    enc: (t, k) => bif(t, k, 1),
    dec: (t, k) => bif(t, k, -1),
    trace: (t, k) => {
      const s = square(k.key),
        x = clean(t).replace(/J/g, 'I'),
        c = bif(t, k, 1),
        P = +k.period;
      return {
        grids: [
          g5(s, 'Square'),
          {
            title: 'First block: coordinates written vertically, read horizontally',
            rows: ['letter', 'row', 'col'],
            cells: [
              [...x.slice(0, P)],
              [...x.slice(0, P)].map(l => pos5(s, l)[0] + 1),
              [...x.slice(0, P)].map(l => pos5(s, l)[1] + 1),
            ],
          },
        ],
        steps: [...c].map((l, i) => {
          const [a, b] = pos5(s, l);
          return {
            p: x[i],
            c: l,
            note: `The regrouped pair (${a + 1}, ${b + 1}) looks up ${l}. Its two digits came from different plaintext letters.`,
            hl: [
              [0, a, b, 'b'],
              [0, ...pos5(s, x[i]), 'a'],
            ],
          };
        }),
      };
    },
  });
  const tri = (t, k, d) => {
    const s = keyed(k.key, AZ + '+'),
      x = clean(t),
      P = Math.max(1, +k.period || 5),
      co = c => {
        const i = s.indexOf(c);
        return [Math.floor(i / 9), Math.floor(i / 3) % 3, i % 3];
      };
    let o = '';
    const y =
      d > 0
        ? x
        : String(t)
            .toUpperCase()
            .replace(/[^A-Z+]/g, '');
    for (let i = 0; i < y.length; i += P) {
      const b = [...y.slice(i, i + P)].map(co),
        n = b.length,
        f = d > 0 ? [0, 1, 2].flatMap(r => b.map(p => p[r])) : b.flat();
      for (let j = 0; j < n; j++)
        o += d > 0 ? s[f[3 * j] * 9 + f[3 * j + 1] * 3 + f[3 * j + 2]] : s[f[j] * 9 + f[n + j] * 3 + f[2 * n + j]];
    }
    return o;
  };
  add({
    id: 'trifid',
    name: 'Trifid',
    family: 'Fractionation',
    keys: [word('key', 'Cube keyword', 'FELIXMARIEDELASTELLE'), int('period', 'Period', 5, 2, 30)],
    sample: 'Aide-toi, le ciel t’aidera',
    enc: (t, k) => tri(t, k, 1),
    dec: (t, k) => tri(t, k, -1),
    trace: (t, k) => {
      const s = keyed(k.key, AZ + '+'),
        x = clean(t),
        c = tri(t, k, 1),
        co = l => {
          const i = s.indexOf(l);
          return [Math.floor(i / 9), Math.floor(i / 3) % 3, i % 3];
        };
      return {
        grids: [
          {
            title: 'Three layers of a 3×3×3 cube, side by side',
            cells: [0, 1, 2].map(r => [0, 1, 2].flatMap(L => [...s.slice(L * 9 + r * 3, L * 9 + r * 3 + 3)])),
            split: 3,
          },
        ],
        steps: [...c].map((l, i) => {
          const [L, r, q] = co(l),
            [a, b, d] = co(x[i]);
          return {
            p: x[i],
            c: l,
            note: `Regrouped triple (${L + 1}, ${r + 1}, ${q + 1}) looks up ${l}. Each digit may come from a different letter.`,
            hl: [
              [0, r, L * 3 + q, 'b'],
              [0, b, a * 3 + d, 'a'],
            ],
          };
        }),
      };
    },
  });

  // ADFGX / ADFGVX: fractionate, then transpose
  const adf = (id, L, abc, def) => {
    const N = L.length,
      sq = k => keyed(id === 'adfgx' ? String(k.key).toUpperCase().replace(/J/g, 'I') : k.key, abc),
      prep = t =>
        String(t)
          .toUpperCase()
          .normalize('NFD')
          .replace(id === 'adfgx' ? /J/g : /\0/g, 'I')
          .split('')
          .filter(c => abc.includes(c));
    add({
      id,
      name: id.toUpperCase(),
      family: 'Fractionation',
      keys: [
        word('key', 'Square keyword', def),
        word('key2', 'Transposition keyword', id === 'adfgx' ? 'CARGO' : 'PRIVACY'),
      ],
      sample: id === 'adfgx' ? 'Attack at once' : 'Attack at 1200AM',
      enc: (t, k) => {
        const s = sq(k),
          x = prep(t)
            .map(c => {
              const i = s.indexOf(c);
              return L[Math.floor(i / N)] + L[i % N];
            })
            .join('');
        return colPerm(x.length, k.key2)
          .map(i => x[i])
          .join('');
      },
      dec: (t, k) => {
        const s = sq(k),
          x = String(t)
            .toUpperCase()
            .split('')
            .filter(c => L.includes(c)),
          o = [];
        colPerm(x.length, k.key2).forEach((i, j) => (o[i] = x[j]));
        return (o.join('').match(/../g) || []).map(p => s[L.indexOf(p[0]) * N + L.indexOf(p[1])]).join('');
      },
      trace: (t, k) => {
        const s = sq(k),
          P = prep(t),
          x = P.map(c => {
            const i = s.indexOf(c);
            return L[Math.floor(i / N)] + L[i % N];
          }),
          f = x.join(''),
          w = clean(k.key2).length || 1,
          o = order(k.key2),
          rank = [];
        o.forEach((c, i) => (rank[c] = i + 1));
        return {
          grids: [
            { title: 'Square', cols: [...L], rows: [...L], cells: rows(s, N) },
            {
              title: 'Stage two: the pairs go into a keyed grid and leave by columns',
              cols: [...clean(k.key2)].map((l, i) => l + rank[i]),
              cells: rows(f, w),
            },
          ],
          steps: P.map((p, i) => ({
            p,
            c: x[i],
            note: `Stage one: ${p} becomes the pair ${x[i]}. Stage two will tear this pair apart.`,
            hl: [
              [0, L.indexOf(x[i][0]), L.indexOf(x[i][1]), 'b'],
              [1, Math.floor((2 * i) / w), (2 * i) % w, 'a'],
              [1, Math.floor((2 * i + 1) / w), (2 * i + 1) % w, 'a'],
            ],
          })),
        };
      },
    });
  };
  adf('adfgx', 'ADFGX', 'ABCDEFGHIKLMNOPQRSTUVWXYZ', 'BTALPDHOZKQFVSNGICUXMREWY');
  adf('adfgvx', 'ADFGVX', AZ + '0123456789', 'NACHTBOMMENWERPER');

  const nih = c => (r => r[0] * 10 + r[1] + 11)(c);
  add({
    id: 'nihilist',
    name: 'Nihilist',
    family: 'Fractionation',
    keys: [word('key', 'Square keyword', 'ZEBRAS'), word('key2', 'Additive keyword', 'RUSSIAN')],
    sample: 'Dynamite Winter Palace',
    out: 'digits',
    enc: (t, k) => {
      const s = square(k.key),
        w = clean(k.key2) || 'A';
      return [...clean(t)].map((c, i) => nih(pos5(s, c)) + nih(pos5(s, w[i % w.length]))).join(' ');
    },
    dec: (t, k) => {
      const s = square(k.key),
        w = clean(k.key2) || 'A';
      return (t.match(/\d+/g) || [])
        .map((n, i) => {
          const v = n - nih(pos5(s, w[i % w.length]));
          return s[(Math.floor(v / 10) - 1) * 5 + (v % 10) - 1] || '?';
        })
        .join('');
    },
    trace: (t, k) => {
      const s = square(k.key),
        w = clean(k.key2) || 'A';
      return {
        grids: [g5(s, 'Square')],
        steps: [...clean(t)].map((p, i) => {
          const a = nih(pos5(s, p)),
            q = w[i % w.length],
            b = nih(pos5(s, q));
          return {
            p,
            k: q,
            c: String(a + b),
            note: `${p} is ${a}, key ${q} is ${b}. Ordinary addition: ${a} + ${b} = ${a + b}.`,
            hl: [
              [0, ...pos5(s, p), 'a'],
              [0, ...pos5(s, q), 'b'],
            ],
          };
        }),
      };
    },
  });

  const M = (CA.MORSE = {
    A: '.-',
    B: '-...',
    C: '-.-.',
    D: '-..',
    E: '.',
    F: '..-.',
    G: '--.',
    H: '....',
    I: '..',
    J: '.---',
    K: '-.-',
    L: '.-..',
    M: '--',
    N: '-.',
    O: '---',
    P: '.--.',
    Q: '--.-',
    R: '.-.',
    S: '...',
    T: '-',
    U: '..-',
    V: '...-',
    W: '.--',
    X: '-..-',
    Y: '-.--',
    Z: '--..',
    0: '-----',
    1: '.----',
    2: '..---',
    3: '...--',
    4: '....-',
    5: '.....',
    6: '-....',
    7: '--...',
    8: '---..',
    9: '----.',
    '.': '.-.-.-',
    ',': '--..--',
    '?': '..--..',
    '/': '-..-.',
    '=': '-...-',
    '+': '.-.-.',
    '-': '-....-',
    '@': '.--.-.',
    ':': '---...',
    "'": '.----.',
    '"': '.-..-.',
  });
  const FM = [];
  for (const a of '.-x') for (const b of '.-x') for (const c of '.-x') if (a + b + c !== 'xxx') FM.push(a + b + c);
  const fmStream = t => {
    let s = (
      String(t)
        .toUpperCase()
        .match(/[A-Z]+/g) || []
    )
      .map(w => [...w].map(c => M[c]).join('x'))
      .join('xx');
    while (s.length % 3) s += 'x';
    return s;
  };
  add({
    id: 'fracmorse',
    name: 'Fractionated Morse',
    family: 'Fractionation',
    keys: [word('key', 'Keyword', 'ROUNDTABLE')],
    sample: 'Come at once',
    enc: (t, k) => (fmStream(t).match(/.../g) || []).map(g => keyed(k.key)[FM.indexOf(g)] || '').join(''),
    dec: (t, k) => {
      const R = Object.fromEntries(Object.entries(M).map(([a, b]) => [b, a])),
        s = [...clean(t)].map(c => FM[keyed(k.key).indexOf(c)]).join('');
      return s
        .replace(/x+$/, '')
        .split('xx')
        .map(w =>
          w
            .split('x')
            .map(m => R[m] || (m ? '?' : ''))
            .join(''),
        )
        .join(' ');
    },
    trace: (t, k) => {
      const A = keyed(k.key);
      return {
        grids: [
          {
            title: 'Keyed table of Morse triples (x is a gap)',
            cells: [[...A], ...[0, 1, 2].map(r => FM.map(g => g[r]))],
          },
        ],
        steps: (fmStream(t).match(/.../g) || []).map(g => ({
          p: g,
          c: A[FM.indexOf(g)],
          note: `The Morse stream is cut into threes, ignoring letter boundaries. “${g}” is ${A[FM.indexOf(g)]}.`,
          hl: [[0, 0, FM.indexOf(g), 'b']],
        })),
      };
    },
  });

  const chao = (t, k, d) => {
    let L = keyed(k.key),
      R = keyed(k.key2);
    const out = [];
    for (const c of clean(t)) {
      const i = (d > 0 ? R : L).indexOf(c),
        o = (d > 0 ? L : R)[i];
      out.push([c, o, L, R, i]);
      L = L.slice(i) + L.slice(0, i);
      L = L[0] + L.slice(2, 14) + L[1] + L.slice(14);
      R = R.slice(i + 1) + R.slice(0, i + 1);
      R = R.slice(0, 2) + R.slice(3, 14) + R[2] + R.slice(14);
    }
    return out;
  };
  add({
    id: 'chaocipher',
    name: 'Chaocipher',
    family: 'Dynamic substitution',
    keys: [
      word('key', 'Left (cipher) alphabet', 'HXUCZVAMDSLKPEFJRIGTWOBNYQ'),
      word('key2', 'Right (plain) alphabet', 'PTLNBQDEOYSFAVZKGJRIHWXUMC'),
    ],
    sample: 'Well done is better than well said',
    enc: (t, k) =>
      chao(t, k, 1)
        .map(x => x[1])
        .join(''),
    dec: (t, k) =>
      chao(t, k, -1)
        .map(x => x[1])
        .join(''),
    trace: (t, k) => {
      const a = chao(t, k, 1);
      return {
        live: true,
        grids: [],
        steps: a.map(([p, c, L, R, i]) => ({
          p,
          c,
          note: `Find ${p} on the right disk, read ${c} on the left. Then both alphabets are permuted before the next letter.`,
          grids: [{ title: 'Alphabets at this instant', rows: ['left', 'right'], cells: [[...L], [...R]] }],
          hl: [
            [0, 1, i, 'a'],
            [0, 0, i, 'b'],
          ],
        })),
      };
    },
  });

  // Book cipher: numbers point at words of a key text
  CA.bookEnc = (t, book, seed) => {
    const w =
        book
          .toUpperCase()
          .replace(/[’']/g, '')
          .match(/[A-Z]+/g) || [],
      r = CA.rng(seed || 1),
      by = {};
    w.forEach((x, i) => (by[x[0]] = by[x[0]] || []).push(i + 1));
    return [...clean(t)].map(c => (by[c] ? by[c][Math.floor(r() * by[c].length)] : '?')).join(' ');
  };
  CA.bookDec = (t, book) => {
    const w =
      book
        .toUpperCase()
        .replace(/[’']/g, '')
        .match(/[A-Z]+/g) || [];
    return (String(t).match(/\d+/g) || []).map(n => (w[n - 1] ? w[n - 1][0] : '?')).join('');
  };
});
