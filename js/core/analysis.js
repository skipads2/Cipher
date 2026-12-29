/* Cryptanalysis: statistics, scoring, solvers. Jobs registered in CA.jobs run in a worker. */
CA.mod(function (CA) {
  const AZ = CA.AZ,
    clean = CA.clean,
    A = (CA.an = {}),
    code = s => [...s].map(c => c.charCodeAt(0) - 65),
    txt = a => a.map(x => AZ[x]).join('');
  A.EN = [
    8.17, 1.49, 2.78, 4.25, 12.7, 2.23, 2.02, 6.09, 6.97, 0.15, 0.77, 4.03, 2.41, 6.75, 7.51, 1.93, 0.1, 5.99, 6.33,
    9.06, 2.76, 0.98, 2.36, 0.15, 1.97, 0.07,
  ];
  A.counts = t => {
    const c = Array(26).fill(0);
    for (const x of code(clean(t))) c[x]++;
    return c;
  };
  A.ic = t => {
    const c = A.counts(t),
      n = c.reduce((a, b) => a + b, 0);
    return n < 2 ? 0 : c.reduce((s, x) => s + x * (x - 1), 0) / (n * (n - 1));
  };
  A.chi = (c, n) =>
    c.reduce((s, x, i) => {
      const e = (A.EN[i] / 100) * n;
      return s + (x - e) ** 2 / e;
    }, 0);
  A.entropy = syms => {
    const m = {};
    for (const s of syms) m[s] = (m[s] || 0) + 1;
    const n = syms.length;
    return n ? Object.values(m).reduce((h, c) => h - (c / n) * Math.log2(c / n), 0) + 0 : 0;
  };
  A.ngrams = (t, n) => {
    const x = clean(t),
      m = {};
    for (let i = 0; i + n <= x.length; i++) {
      const g = x.slice(i, i + n);
      m[g] = (m[g] || 0) + 1;
    }
    return Object.entries(m).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  };
  A.columns = (t, k) => {
    const x = clean(t),
      o = Array(k).fill('');
    for (let i = 0; i < x.length; i++) o[i % k] += x[i];
    return o;
  };
  A.periodIC = (t, k) => {
    const c = A.columns(t, k).filter(s => s.length > 1);
    return c.length ? c.reduce((s, x) => s + A.ic(x), 0) / c.length : 0;
  };
  A.friedman = t => {
    const n = clean(t).length,
      I = A.ic(t);
    const d = (n - 1) * I - 0.0385 * n + 0.0667;
    return d > 0 ? (0.0282 * n) / d : Infinity;
  };
  A.kasiski = t => {
    const x = clean(t),
      seen = {},
      out = [];
    for (let i = 0; i + 3 <= x.length; i++) {
      const g = x.slice(i, i + 3);
      (seen[g] = seen[g] || []).push(i);
    }
    for (const [g, p] of Object.entries(seen))
      if (p.length > 1) {
        const d = p.slice(1).map((v, i) => v - p[i]);
        out.push({ g, p, d });
      }
    const f = {};
    out.forEach(o =>
      o.d.forEach(d => {
        for (let k = 2; k <= 24; k++) if (d % k === 0) f[k] = (f[k] || 0) + 1;
      }),
    );
    return {
      reps: out.sort((a, b) => b.p.length - a.p.length),
      factors: f,
      total: out.reduce((s, o) => s + o.d.length, 0),
    };
  };
  // Quadgram log10 score
  let Q = null;
  const quad = () => {
    if (!Q) {
      Q = new Float32Array(456976);
      const s = CA.data.quad;
      for (let i = 0; i < Q.length; i++) {
        let k = s.charCodeAt(i);
        if (k > 92) k--;
        Q[i] = -(k - 35) / 10;
      }
    }
    return Q;
  };
  const scoreA = (A.scoreA = a => {
    const q = quad();
    let h = a[0] * 676 + a[1] * 26 + a[2],
      s = 0;
    for (let i = 3; i < a.length; i++) {
      h = (h * 26 + a[i]) % 456976;
      s += q[h];
    }
    return s;
  });
  A.score = t => {
    const a = code(clean(t));
    return a.length < 4 ? -9 : scoreA(a) / (a.length - 3);
  }; // per quadgram; English is about -4.2, random about -6.5
  // Word segmentation (Viterbi over rank-based word cost)
  let W = null;
  const words = () => {
    if (!W) {
      W = new Map();
      CA.data.words.split(' ').forEach((w, i) => W.set(w, Math.log10(i + 2) + 1));
    }
    return W;
  };
  A.segment = t => {
    const x = clean(t),
      m = words(),
      n = x.length,
      best = Array(n + 1).fill(Infinity),
      back = [];
    best[0] = 0;
    for (let i = 0; i < n; i++)
      for (let l = 1; l <= 16 && i + l <= n; l++) {
        const w = x.slice(i, i + l),
          c = best[i] + (m.has(w) ? m.get(w) : 3 + l * 2.2);
        if (c < best[i + l]) {
          best[i + l] = c;
          back[i + l] = i;
        }
      }
    const o = [];
    for (let i = n; i > 0; i = back[i]) o.unshift(x.slice(back[i], i));
    return o.join(' ');
  };
  A.pattern = w => {
    const m = {};
    let n = 0;
    return [...w].map(c => (m[c] = m[c] || String.fromCharCode(65 + n++))).join('');
  };
  A.matchPattern = p => CA.data.words.split(' ').filter(w => w.length === p.length && A.pattern(w) === A.pattern(p));

  A.caesar = t =>
    [...Array(26).keys()].map(s => {
      const p = CA.dec('caesar', t, { shift: s }),
        c = A.counts(p);
      return { shift: s, text: p, chi: A.chi(c, c.reduce((a, b) => a + b, 0) || 1), score: A.score(p) };
    });
  A.affine = t => {
    const o = [];
    for (const a of [1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25])
      for (let b = 0; b < 26; b++) {
        const p = CA.dec('affine', t, { a, b });
        o.push({ a, b, text: p, score: A.score(p) });
      }
    return o.sort((x, y) => y.score - x.score);
  };
  A.rail = t => {
    const n = clean(t).length,
      o = [];
    for (let r = 2; r <= Math.min(20, n - 1); r++) {
      const p = CA.dec('railfence', t, { rails: r });
      o.push({ rails: r, text: p, score: A.score(p) });
    }
    return o.sort((a, b) => b.score - a.score);
  };
  // Vigenère / Beaufort with known period: chi-squared per column, then quadgram refinement
  A.vigKey = (t, k, mode = 'vigenere') => {
    const x = code(clean(t));
    const key = A.columns(t, k).map(col => {
      const c = A.counts(col);
      let b = [Infinity, 0];
      for (let s = 0; s < 26; s++) {
        const r = AZ.split('').map((_, i) => (mode === 'beaufort' ? c[(s - i + 26) % 26] : c[(i + s) % 26]));
        const v = A.chi(r, col.length || 1);
        if (v < b[0]) b = [v, s];
      }
      return b[1];
    });
    const dec = K => x.map((c, i) => (mode === 'beaufort' ? (K[i % k] - c + 26) % 26 : (c - K[i % k] + 26) % 26));
    let best = scoreA(dec(key));
    for (let pass = 0, ch = true; ch && pass < 4; pass++) {
      ch = false;
      for (let i = 0; i < k; i++) {
        const o = key[i];
        let bs = o;
        for (let s = 0; s < 26; s++) {
          key[i] = s;
          const v = scoreA(dec(key));
          if (v > best + 1e-6) {
            best = v;
            bs = s;
            ch = true;
          }
        }
        key[i] = bs;
      }
    }
    const p = txt(dec(key));
    return { key: txt(key), text: p, score: A.score(p), k };
  };
  A.vigenere = (t, max = 20, mode) => {
    const n = clean(t).length,
      r = [];
    for (let k = 1; k <= Math.min(max, Math.floor(n / 4)); k++) r.push(A.vigKey(t, k, mode));
    r.forEach(x => (x.adj = x.score - (x.k * 5) / n));
    r.sort((a, b) => b.adj - a.adj);
    const b = r[0];
    for (let d = 1; b && d < b.k; d++)
      if (b.k % d === 0 && b.key === b.key.slice(0, d).repeat(b.k / d)) {
        b.key = b.key.slice(0, d);
        b.k = d;
      }
    return r;
  };
  A.crib = (t, crib, mode = 'vigenere') => {
    const x = code(clean(t)),
      c = code(clean(crib)),
      o = [];
    for (let i = 0; i + c.length <= x.length; i++) {
      const k = c.map((p, j) => (mode === 'beaufort' ? (x[i + j] + p) % 26 : (x[i + j] - p + 26) % 26));
      o.push({ i, key: txt(k), score: c.length > 3 ? A.score(txt(k)) : 0 });
    }
    return o;
  };

  // Monoalphabetic solver: hill climbing, simulated annealing or a genetic algorithm on quadgram fitness
  const freqKey = x => {
    const c = Array(26).fill(0);
    x.forEach(v => c[v]++);
    const o = [...c.keys()].sort((a, b) => c[b] - c[a]),
      e = code('ETAOINSHRDLCUMWFGYPBVKJXQZ'),
      k = [];
    o.forEach((s, i) => (k[s] = e[i]));
    return k;
  }; // k[cipher]=plain
  const keyOut = k => {
    const o = Array(26);
    k.forEach((p, c) => (o[p] = AZ[c]));
    return o.join('');
  };
  CA.jobs.mono = ({ text, method = 'hill', restarts = 12, seed = 1, iters = 3000 }, progress) => {
    const x = code(clean(text)),
      r = CA.rng(seed);
    let B = { s: -Infinity },
      evals = 0;
    const hist = [];
    const ev = k => {
        evals++;
        return scoreA(x.map(c => k[c]));
      },
      report = extra =>
        progress({
          text: txt(x.map(c => B.k[c])),
          key: keyOut(B.k),
          score: B.s / Math.max(1, x.length - 3),
          evals,
          hist: hist.slice(-400),
          ...extra,
        });
    if (method === 'genetic') {
      const N = 60;
      let pop = [
        freqKey(x),
        ...Array.from({ length: N - 1 }, () => {
          const k = [...freqKey(x)];
          for (let i = 0; i < 6; i++) {
            const a = (r() * 26) | 0,
              b = (r() * 26) | 0;
            [k[a], k[b]] = [k[b], k[a]];
          }
          return k;
        }),
      ].map(k => ({ k, s: ev(k) }));
      for (let g = 0; g < 160; g++) {
        pop.sort((a, b) => b.s - a.s);
        if (pop[0].s > B.s) B = { ...pop[0] };
        hist.push(B.s / x.length);
        if (g % 8 === 0) report({ gen: g });
        const next = pop.slice(0, 8);
        while (next.length < N) {
          const pick = () => pop[Math.min((r() * 30) | 0, (r() * 30) | 0)].k,
            a = pick(),
            b = pick(),
            child = Array(26).fill(-1),
            used = new Set();
          for (let i = 0; i < 26; i++)
            if (r() < 0.5) {
              child[i] = a[i];
              used.add(a[i]);
            }
          const rest = b.filter(v => !used.has(v));
          for (let i = 0; i < 26; i++) if (child[i] < 0) child[i] = rest.shift();
          for (let m = (r() * 3) | 0; m > 0; m--) {
            const i = (r() * 26) | 0,
              j = (r() * 26) | 0;
            [child[i], child[j]] = [child[j], child[i]];
          }
          next.push({ k: child, s: ev(child) });
        }
        pop = next;
      }
    } else
      for (let run = 0; run < restarts; run++) {
        let k = freqKey(x);
        if (run) k = CA.shuffle(k, r);
        let s = ev(k);
        if (s > B.s) B = { k: [...k], s };
        if (method === 'anneal') {
          const n = iters * 3;
          for (let i = 0; i < n; i++) {
            const T = ((0.22 * x.length) / 10) * (1 - i / n) + 0.02,
              a = (r() * 26) | 0,
              b = (r() * 26) | 0;
            [k[a], k[b]] = [k[b], k[a]];
            const v = ev(k);
            if (v > s || r() < Math.exp((v - s) / T)) {
              s = v;
              if (s > B.s) B = { k: [...k], s };
            } else [k[a], k[b]] = [k[b], k[a]];
            if (i % 60 === 0) hist.push(s / x.length);
            if (i % 1500 === 0) report({ run, T });
          }
          if (run >= 2) break;
        } else {
          let go = true;
          while (go) {
            go = false;
            for (let a = 0; a < 25; a++)
              for (let b = a + 1; b < 26; b++) {
                [k[a], k[b]] = [k[b], k[a]];
                const v = ev(k);
                if (v > s + 1e-6) {
                  s = v;
                  go = true;
                } else [k[a], k[b]] = [k[b], k[a]];
              }
            hist.push(s / x.length);
            if (s > B.s) B = { k: [...k], s };
          }
          report({ run });
        }
      }
    return {
      text: txt(x.map(c => B.k[c])),
      key: keyOut(B.k),
      score: B.s / Math.max(1, x.length - 3),
      evals,
      hist,
      spaced: A.segment(txt(x.map(c => B.k[c]))),
    };
  };
  CA.jobs.columnar = ({ text, max = 10, seed = 3 }, progress) => {
    const x = code(clean(text)),
      n = x.length,
      r = CA.rng(seed);
    let B = { s: -Infinity };
    const dec = o => {
      const w = o.length,
        full = n % w || w,
        h = Math.ceil(n / w),
        p = Array(n);
      let j = 0;
      for (const c of o) {
        const l = c < full ? h : h - 1;
        for (let i = 0; i < l; i++) p[i * w + c] = x[j++];
      }
      return p;
    };
    for (let w = 2; w <= max; w++) {
      const runs = w < 5 ? 4 : 24;
      for (let R = 0; R < runs; R++) {
        let o = CA.shuffle([...Array(w).keys()], r),
          s = scoreA(dec(o)),
          go = true;
        while (go) {
          go = false;
          const cand = [];
          for (let i = 0; i < w; i++)
            for (let j = 0; j < w; j++)
              if (i !== j) {
                const a = [...o];
                a.splice(j, 0, a.splice(i, 1)[0]);
                cand.push(a);
                const b = [...o];
                [b[i], b[j]] = [b[j], b[i]];
                cand.push(b);
              }
          for (let k = 1; k < w; k++) cand.push([...o.slice(k), ...o.slice(0, k)]);
          for (const a of cand) {
            const v = scoreA(dec(a));
            if (v > s + 1e-6) {
              s = v;
              o = a;
              go = true;
            }
          }
        }
        if (s > B.s + 1e-6) B = { s, o, w };
      }
      progress({ width: w, text: txt(dec(B.o)), score: B.s / (n - 3) });
    }
    const rank = [];
    B.o.forEach((c, i) => (rank[c] = i + 1));
    const t = txt(dec(B.o));
    return {
      text: t,
      width: B.w,
      key: rank.join('-'),
      letters: rank.map(v => AZ[v - 1]).join(''),
      score: B.s / (n - 3),
      spaced: A.segment(t),
    };
  };
  CA.jobs.playfair = ({ text, seed = 5, restarts = 4, iters = 800000, T0 }, progress) => {
    const x = clean(text).replace(/J/g, 'I'),
      n = x.length & ~1,
      r = CA.rng(seed),
      L = 'ABCDEFGHIKLMNOPQRSTUVWXYZ',
      y = [...x.slice(0, n)].map(c => c.charCodeAt(0) - 65);
    const out = new Int32Array(n),
      pos = new Int32Array(26);
    const dec = k => {
      for (let i = 0; i < 25; i++) pos[k[i]] = i;
      for (let i = 0; i < n; i += 2) {
        const a = pos[y[i]],
          b = pos[y[i + 1]],
          r1 = (a / 5) | 0,
          c1 = a % 5,
          r2 = (b / 5) | 0,
          c2 = b % 5;
        if (r1 === r2) {
          out[i] = k[r1 * 5 + ((c1 + 4) % 5)];
          out[i + 1] = k[r2 * 5 + ((c2 + 4) % 5)];
        } else if (c1 === c2) {
          out[i] = k[((r1 + 4) % 5) * 5 + c1];
          out[i + 1] = k[((r2 + 4) % 5) * 5 + c2];
        } else {
          out[i] = k[r1 * 5 + c2];
          out[i + 1] = k[r2 * 5 + c1];
        }
      }
      return out;
    };
    let B = { s: -Infinity };
    for (let R = 0; R < restarts; R++) {
      let k = CA.shuffle(code(L), r),
        s = scoreA(dec(k));
      for (let i = 0; i < iters; i++) {
        const T = Math.max(0.05, (((T0 || 5) * n) / 100) * (1 - i / iters));
        const q = [...k],
          m = r();
        if (m < 0.85) {
          const a = (r() * 25) | 0,
            b = (r() * 25) | 0;
          [q[a], q[b]] = [q[b], q[a]];
        } else if (m < 0.9) {
          const a = ((r() * 5) | 0) * 5,
            b = ((r() * 5) | 0) * 5;
          for (let j = 0; j < 5; j++) [q[a + j], q[b + j]] = [q[b + j], q[a + j]];
        } else if (m < 0.95) {
          const a = (r() * 5) | 0,
            b = (r() * 5) | 0;
          for (let j = 0; j < 25; j += 5) [q[a + j], q[b + j]] = [q[b + j], q[a + j]];
        } else q.reverse();
        const v = scoreA(dec(q));
        if (v > s || r() < Math.exp((v - s) / T)) {
          k = q;
          s = v;
          if (s > B.s) B = { s, k: [...k] };
        }
        if (i % 20000 === 0) progress({ text: txt([...dec(B.k || k)]), score: B.s / (n - 3), run: R, i, iters });
      }
      if (B.s / (n - 3) > -4.55) break;
    }
    const t = txt([...dec(B.k)]);
    return { text: t, key: txt(B.k), score: B.s / (n - 3), spaced: A.segment(t) };
  };
  CA.jobs.vigenere = ({ text, max, mode }) =>
    A.vigenere(text, max, mode)
      .slice(0, 6)
      .map((r, i) => (i ? r : { ...r, spaced: A.segment(r.text) }));
  CA.jobs.dictionary = ({ text, cipher }) => {
    const o = [];
    for (const w of CA.data.words.split(' ')) {
      if (w.length < 3) continue;
      const p = CA.dec(cipher || 'vigenere', text, { key: w });
      o.push({ key: w, text: p, score: A.score(p) });
    }
    o.sort((a, b) => b.score - a.score);
    return { tried: o.length, top: o.slice(0, 5) };
  };

  // Cipher identification: an explainable set of rules
  A.identify = raw => {
    const t = String(raw).trim(),
      L = clean(t),
      n = L.length,
      out = [],
      say = (name, p, why, tool) => out.push({ name, p, why, tool });
    const syms = t.replace(/\s/g, '');
    if (!syms) return { list: [], stats: {} };
    if (/^[.\-\/|\s·•–—_]+$/.test(t)) {
      say(/[-–—_]/.test(t) ? 'Morse code' : 'Tap code', 99, 'Only dots, dashes and separators.', 'encoding');
      return { list: out, stats: {} };
    }
    if (/^[01\s]+$/.test(t))
      say(
        'Binary or Baudot',
        97,
        syms.length % 8 === 0
          ? 'Only 0 and 1, and the length divides by 8: probably bytes.'
          : syms.length % 5 === 0
            ? 'Only 0 and 1 in fives: Baudot or Bacon.'
            : 'Only two symbols.',
        'encoding',
      );
    else if (/^[ab\s]+$/i.test(t) && syms.length > 9)
      say('Baconian cipher', 96, 'Only two letters, in groups of five.', 'encoding');
    else if (/^[1-5\s]+$/.test(t)) say('Polybius square', 94, 'Only digits 1 to 5.', 'polybius');
    else if (/^[\d\s,.\-]+$/.test(t)) {
      const g = t.match(/\d+/g).map(Number),
        mx = Math.max(...g);
      if (g.length > 3 && mx <= 26 && Math.min(...g) > 0) say('A1Z26', 85, 'Numbers between 1 and 26.', 'encoding');
      if (g.length > 3 && g.every(x => x > 31 && x < 127))
        say('ASCII codes', 80, 'Every number is a printable ASCII code.', 'encoding');
      if (g.length > 3 && g.every(x => x >= 22 && x <= 110))
        say('Nihilist cipher', 60, 'Two- and three-digit sums from 22 to 110.', 'nihilist');
      if (g.every(x => x < 100))
        say('Homophonic substitution', 50, 'Two-digit groups, many different values.', 'homophonic');
      if (mx > 110) say('Book cipher or nomenclator', 60, 'A wide spread of numbers of varying length.', 'book');
    } else if (/^[0-9a-f\s]+$/i.test(t) && /\d/.test(t) && syms.length % 2 === 0)
      say('Hexadecimal', 92, 'Only 0–9 and A–F, an even count.', 'encoding');
    else if (
      /^[A-Za-z0-9+/_-]+={0,2}$/.test(syms) &&
      !/\s/.test(t) &&
      (/=$/.test(t) || (/[a-z]/.test(t) && /[A-Z]/.test(t) && /\d/.test(t))) &&
      syms.length % 4 === 0
    )
      say(
        'Base64',
        93,
        'Mixed case and digits, no spaces, length divisible by 4' + (/=$/.test(t) ? ', with = padding.' : '.'),
        'encoding',
      );
    if (/^[ADFGVX\s]+$/i.test(t) && n > 9) {
      say(/v/i.test(t) ? 'ADFGVX' : 'ADFGX', 97, 'Only the letters A D F G V X.', 'adfgvx');
      return { list: out, stats: { n } };
    }
    const st = {
      n,
      ic: A.ic(L),
      chi: n ? A.chi(A.counts(L), n) / n : 0,
      score: A.score(L),
      even: n % 2 === 0,
      noJ: !L.includes('J'),
      dbl: (L.match(/../g) || []).filter(p => p[0] === p[1]).length,
    };
    if (n >= 12 && !out.length) {
      const best = Math.max(...A.caesar(L).map(r => r.score)),
        ks = [];
      for (let k = 2; k <= Math.min(16, (n / 6) | 0); k++) ks.push([k, A.periodIC(L, k)]);
      const pk = ks.filter(k => k[1] > 0.058).sort((a, b) => a[0] - b[0])[0];
      st.period = pk && pk[0];
      const small = n < 80 ? ' The sample is short, so treat this as a hint.' : '';
      if (st.score > -4.9) say('Plaintext', 97, 'The letter sequences already read like English.');
      else if (best > -4.75) say('Caesar shift', 98, 'One of the 25 shifts gives English-like text.', 'caesar');
      else if (st.chi < 0.35 && st.ic > 0.055)
        say(
          'Transposition',
          90,
          `Letter frequencies match English (χ² per letter ${st.chi.toFixed(2)}), but the order is scrambled.` + small,
          'columnar',
        );
      else if (st.ic > 0.058) {
        say(
          'Monoalphabetic substitution',
          88,
          `The index of coincidence is ${st.ic.toFixed(4)}, as uneven as English, but the wrong letters are common.` +
            small,
          'substitution',
        );
        say('Affine or Atbash', 40, 'Special cases of the same family; both are quick to test.', 'affine');
      } else {
        if (pk)
          say(
            'Vigenère or another periodic cipher',
            86,
            `Overall IC is flat (${st.ic.toFixed(4)}), but splitting into ${pk[0]} columns raises it to ${pk[1].toFixed(4)}.` +
              small,
            'vigenere',
          );
        if (st.even && st.noJ && !st.dbl && n > 30)
          say('Playfair', n >= 80 ? 92 : 82, 'Even length, no J, and no pair of identical letters.', 'playfair');
        else if (st.even && st.noJ && st.ic > 0.042)
          say('Bifid, Two-square or Four-square', 45, 'No J and a middling IC suggest a 5×5 square.', 'bifid');
        if (st.ic < 0.045)
          say(
            'Autokey, running key, rotor machine or modern cipher',
            pk ? 25 : 65,
            `The IC of ${st.ic.toFixed(4)} is close to random (0.0385) with no obvious period.` + small,
            'autokey',
          );
        else if (!pk)
          say(
            'Digraphic or fractionating cipher',
            50,
            `An IC of ${st.ic.toFixed(4)} is between random and English.`,
            'playfair',
          );
      }
    }
    return { list: out.sort((a, b) => b.p - a.p), stats: st };
  };
});
