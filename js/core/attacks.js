/* More attacks, and the automatic solver that runs them in a sensible order.
   Pure functions, registered as jobs so that they run in a worker. English plaintext is assumed throughout. */
CA.mod(function (CA) {
  const { AZ, clean, an: A } = CA,
    mod = CA.mod26,
    code = s => [...s].map(c => c.charCodeAt(0) - 65),
    txt = a => Array.from(a, x => AZ[x]).join(''),
    range = n => [...Array(n).keys()],
    per = x => A.scoreA(x) / Math.max(1, x.length - 3),
    quiet = () => {};

  /* ---------- Is this English? ---------- */
  let common = null;
  const isWord = w => (common ??= new Set(CA.data.words.split(' '))).has(w);
  /* Share of the letters that fall inside dictionary words of four letters or more. English runs near 0.65, noise near 0.15. */
  const coverage = spaced => {
    const w = spaced.split(' '),
      n = w.reduce((s, x) => s + x.length, 0);
    return n ? w.reduce((s, x) => s + (x.length > 3 && isWord(x) ? x.length : 0), 0) / n : 0;
  };
  /* bits = size of the keyspace that was searched. Below the unicity distance (bits / 3.2 letters) many keys give
     sensible text, so a good score proves little and the verdict is held back. */
  A.judge = (text, bits = 0) => {
    const t = clean(text),
      n = t.length,
      score = A.score(t),
      spaced = A.segment(t),
      words = coverage(spaced),
      unicity = Math.ceil(bits / 3.2);
    const good = (score > -4.75 && words > 0.5) || (score > -5.05 && words > 0.62) || (n < 25 && words > 0.75),
      firm = n >= 2.5 * unicity || (n >= unicity && score > -4.45 && words > 0.62);
    const verdict = good && firm ? 'solved' : good || (score > -5.2 && words > 0.35) ? 'possible' : 'no';
    return { score, words, unicity, n, spaced, verdict };
  };

  /* ---------- Autokey: guess the primer length, then each primer letter fixes a whole chain of plaintext ---------- */
  A.autokeyKey = (t, k) => {
    const x = code(clean(t)),
      n = x.length,
      p = new Array(n);
    const run = (j, s) => {
      for (let i = j, key = s; i < n; i += k) key = p[i] = mod(x[i] - key);
    };
    const key = range(k).map(j => {
      let best = [Infinity, 0];
      for (let s = 0; s < 26; s++) {
        run(j, s);
        const c = Array(26).fill(0);
        let m = 0;
        for (let i = j; i < n; i += k, m++) c[p[i]]++;
        const v = A.chi(c, m || 1);
        if (v < best[0]) best = [v, s];
      }
      run(j, best[1]);
      return best[1];
    });
    let best = A.scoreA(p);
    for (let pass = 0, moved = true; moved && pass < 4; pass++) {
      moved = false;
      for (let j = 0; j < k; j++) {
        let keep = key[j];
        for (let s = 0; s < 26; s++) {
          run(j, s);
          const v = A.scoreA(p);
          if (v > best + 1e-6) {
            best = v;
            keep = s;
            moved = true;
          }
        }
        key[j] = keep;
        run(j, keep);
      }
    }
    return { k, key: txt(key), text: txt(p), score: per(p) };
  };
  A.autokey = (t, max = 14) => {
    const n = clean(t).length;
    return range(Math.min(max, Math.floor(n / 5)))
      .map(i => A.autokeyKey(t, i + 1))
      .sort((a, b) => b.score - (b.k * 5) / n - (a.score - (a.k * 5) / n));
  };
  CA.jobs.autokey = ({ text }) =>
    A.autokey(text)
      .slice(0, 6)
      .map((r, i) => (i ? r : { ...r, spaced: A.segment(r.text) }));

  /* ---------- Hill: each row of the inverse matrix produces its own letters, so rows can be judged one at a time ---------- */
  A.hill = (t, d) => {
    const x = code(clean(t)),
      m = Math.floor(x.length / d);
    if (m < 12) return null;
    const total = 26 ** d,
      rows = [];
    for (let v = 1; v < total; v++) {
      const r = range(d).map(i => Math.floor(v / 26 ** (d - 1 - i)) % 26);
      if (r.every(q => q % 2 === 0) || r.every(q => q % 13 === 0)) continue; // such a row is never invertible
      const c = Array(26).fill(0);
      for (let b = 0; b < m; b++) {
        let s = 0;
        for (let i = 0; i < d; i++) s += r[i] * x[b * d + i];
        c[s % 26]++;
      }
      const chi = A.chi(c, m);
      if (rows.length < 60 || chi < rows[rows.length - 1].chi) {
        rows.push({ chi, r });
        rows.sort((a, b) => a.chi - b.chi);
        if (rows.length > (d === 2 ? 60 : 36)) rows.pop();
      }
    }
    rows.forEach(q => (q.p = range(m).map(b => mod(q.r.reduce((s, v, i) => s + v * x[b * d + i], 0)))));
    let best = null;
    const out = new Array(m * d),
      tryRows = R => {
        for (let b = 0; b < m; b++) for (let i = 0; i < d; i++) out[b * d + i] = R[i].p[b];
        const s = per(out);
        if (!best || s > best.score) {
          const I = CA.matInv(R.map(q => q.r));
          if (I) best = { score: s, text: txt(out), key: I.flat().join(' '), matrix: I };
        }
      };
    for (const a of rows)
      for (const b of rows)
        if (a !== b)
          if (d === 2) tryRows([a, b]);
          else for (const c of rows) if (c !== a && c !== b) tryRows([a, b, c]);
    return best && { ...best, d };
  };
  CA.jobs.hill = ({ text }, progress = quiet) => {
    const two = A.hill(text, 2);
    if (two) progress({ ...two, note: '2 × 2 done, trying 3 × 3' });
    const three = A.hill(text, 3),
      r = [two, three].filter(Boolean).sort((a, b) => b.score - a.score)[0];
    if (!r) throw Error('Hill needs at least 24 letters.');
    return { ...r, spaced: A.segment(r.text) };
  };

  /* ---------- Bifid: find the period from digraph statistics, then anneal the square ---------- */
  const L25 = 'ABCDEFGHIKLMNOPQRSTUVWXYZ';
  A.bifidPeriods = t => {
    const x = clean(t),
      n = x.length;
    return range(14)
      .map(i => i + 2)
      .map(P => {
        const m = {},
          h = P >> 1;
        let c = 0;
        for (let b = 0; b + P <= n; b += P)
          for (let j = 0; j < h; j++) {
            // even periods line up the two halves of a plaintext pair exactly; odd ones only in part
            const g = x[b + j] + x[b + j + h + (P % 2 && 0)];
            m[g] = (m[g] || 0) + 1;
            c++;
          }
        return { P, ic: c > 1 ? (Object.values(m).reduce((s, v) => s + v * (v - 1), 0) / (c * (c - 1))) * 625 : 0 };
      })
      .sort((a, b) => b.ic - a.ic);
  };
  const bifidDecoder = (y, P) => {
    const n = y.length,
      out = new Int32Array(n),
      pos = new Int32Array(26),
      f = new Int32Array(2 * Math.max(P, 1));
    return k => {
      for (let i = 0; i < 25; i++) pos[k[i]] = i;
      for (let b = 0; b < n; b += P) {
        const m = Math.min(P, n - b);
        for (let j = 0; j < m; j++) {
          const q = pos[y[b + j]];
          f[2 * j] = (q / 5) | 0;
          f[2 * j + 1] = q % 5;
        }
        for (let j = 0; j < m; j++) out[b + j] = k[f[j] * 5 + f[m + j]];
      }
      return out;
    };
  };
  /* Simulated annealing over 5 by 5 squares, shared by any cipher that is decoded through one. */
  const annealSquare = (dec, n, r, { iters, hot = 5 }, tick) => {
    let k = CA.shuffle(code(L25), r),
      s = A.scoreA(dec(k)),
      best = { s, k: [...k] };
    for (let i = 0; i < iters; i++) {
      const T = Math.max(0.05, ((hot * n) / 100) * (1 - i / iters)),
        q = [...k],
        m = r();
      const swap = (a, b) => ([q[a], q[b]] = [q[b], q[a]]);
      if (m < 0.9) swap((r() * 25) | 0, (r() * 25) | 0);
      else {
        const a = (r() * 5) | 0,
          b = (r() * 5) | 0;
        for (let j = 0; j < 5; j++) m < 0.95 ? swap(a * 5 + j, b * 5 + j) : swap(j * 5 + a, j * 5 + b);
      }
      const v = A.scoreA(dec(q));
      if (v > s || r() < Math.exp((v - s) / T)) {
        k = q;
        s = v;
        if (s > best.s) best = { s, k: [...k] };
      }
      if (i % 20000 === 0) tick(best, i / iters);
    }
    return best;
  };
  CA.jobs.bifid = ({ text, period, seed = 11, iters = 260000, tries = 3 }, progress = quiet) => {
    const y = code(clean(text).replace(/J/g, 'I')),
      n = y.length,
      r = CA.rng(seed);
    const P = period
      ? [+period]
      : A.bifidPeriods(text)
          .slice(0, tries)
          .map(p => p.P);
    let B = null;
    for (const p of P)
      for (let run = 0; run < 2; run++) {
        const dec = bifidDecoder(y, p),
          b = annealSquare(dec, n, r, { iters }, (q, done) => {
            const s = q.s / (n - 3);
            if (!B || s >= B.score) progress({ period: p, text: txt(dec(q.k)), score: s, done });
          }),
          score = b.s / (n - 3);
        if (!B || score > B.score) B = { period: p, score, key: txt(b.k), text: txt(dec(b.k)) };
        if (B.score > -4.6) return { ...B, spaced: A.segment(B.text) };
      }
    return { ...B, spaced: A.segment(B.text) };
  };

  /* ---------- Symbols instead of letters: Polybius pairs, ADFG(V)X, Nihilist ---------- */
  /* Substitution solver for auto mode. Short texts get many more restarts, then a second look with whole words:
     quadgrams alone often leave two rare letters exchanged. */
  const monoPlus = letters => {
    const n = letters.length,
      short = n < 160,
      r = CA.jobs.mono({ text: letters, restarts: short ? 60 : 14 }, quiet);
    if (!short || n < 20) return r;
    let k = [...r.key],
      p = r.text;
    const fit = t => A.score(t) + coverage(A.segment(t)) * 1.5;
    let s = fit(p);
    for (let pass = 0, moved = true; moved && pass < 5; pass++) {
      moved = false;
      for (let a = 0; a < 25; a++)
        for (let b = a + 1; b < 26; b++) {
          if (!p.includes(AZ[a]) && !p.includes(AZ[b])) continue;
          const q = [...p].map(c => (c === AZ[a] ? AZ[b] : c === AZ[b] ? AZ[a] : c)).join(''),
            v = fit(q);
          if (v > s + 1e-6) {
            s = v;
            p = q;
            [k[a], k[b]] = [k[b], k[a]];
            moved = true;
          }
        }
    }
    return { ...r, key: k.join(''), text: p, score: A.score(p) };
  };
  /* Gives each different symbol a letter and hands the result to the substitution solver. */
  const solveSymbols = (syms, restarts) => {
    const count = new Map();
    syms.forEach(s => count.set(s, (count.get(s) || 0) + 1));
    const order = [...count.keys()].sort((a, b) => count.get(b) - count.get(a)),
      name = new Map(order.map((s, i) => [s, AZ[Math.min(i, 25)]]));
    const letters = syms.map(s => name.get(s)).join(''),
      r = restarts ? CA.jobs.mono({ text: letters, restarts }, quiet) : monoPlus(letters),
      table = {};
    order.slice(0, 26).forEach((s, i) => (table[s] = AZ[r.key.indexOf(AZ[i])]));
    return { ...r, table };
  };
  A.symbols = solveSymbols;

  const icOf = syms => {
    const m = {};
    for (const s of syms) m[s] = (m[s] || 0) + 1;
    const n = syms.length;
    return n > 1 ? Object.values(m).reduce((s, v) => s + v * (v - 1), 0) / (n * (n - 1)) : 0;
  };

  /* Undo a columnar transposition: order[i] = the column that is read out i-th */
  const uncolumn = (x, order) => {
    const w = order.length,
      n = x.length,
      full = n % w || w,
      h = Math.ceil(n / w),
      p = Array(n);
    let j = 0;
    for (const c of order) for (let i = 0; i < (c < full ? h : h - 1); i++) p[i * w + c] = x[j++];
    return p;
  };
  const permutations = function* (a, n = a.length) {
    if (n <= 1) return yield a;
    for (let i = 0; i < n; i++) {
      yield* permutations(a, n - 1);
      const j = n % 2 ? 0 : i;
      [a[n - 1], a[j]] = [a[j], a[n - 1]];
    }
  };
  /* ADFGX / ADFGVX. The right column order puts row and column marks back together, and only then does the
     sequence of pairs become as uneven as English. So search orders on the index of coincidence, then treat pairs as letters. */
  CA.jobs.adfgvx = ({ text, max = 8 }, progress = quiet) => {
    const L = /V/i.test(text) ? 'ADFGVX' : 'ADFGX',
      N = L.length,
      x = [...String(text).toUpperCase()].filter(c => L.includes(c)).map(c => L.indexOf(c)),
      n = x.length & ~1,
      found = [];
    if (n < 80) throw Error('Give it at least 80 symbols (40 letters); 200 or more is comfortable.');
    for (let w = 1; w <= max; w++) {
      const cells = new Int32Array(N * N);
      for (const o of permutations(range(w))) {
        const p = uncolumn(x, o);
        cells.fill(0);
        for (let i = 0; i < n; i += 2) cells[p[i] * N + p[i + 1]]++;
        let s = 0;
        for (const c of cells) s += c * (c - 1);
        const m = n / 2,
          ic = s / (m * (m - 1));
        if (found.length < 160 || ic > found[found.length - 1].ic) {
          found.push({ ic, o: [...o], w });
          if (found.length > 400) found.sort((a, b) => b.ic - a.ic).splice(160);
        }
      }
      found.sort((a, b) => b.ic - a.ic).splice(160);
      progress({ width: w, note: `Width ${w}: best index of coincidence ${found[0].ic.toFixed(4)}` });
    }
    // Swapping row and column marks everywhere only transposes the square, so skip orders that differ in nothing else.
    let B = null;
    const seen = new Set();
    for (const f of found) {
      if (f.ic < found[0].ic * 0.93) break;
      const p = uncolumn(x, f.o),
        syms = range(n / 2).map(i => p[2 * i] * N + p[2 * i + 1]),
        flip = syms.map(s => (s % N) * N + Math.floor(s / N)).join();
      if (seen.has(flip) || seen.has(syms.join())) continue;
      seen.add(syms.join());
      const r = solveSymbols(syms, 3);
      if (!B || r.score > B.score) {
        const rank = [];
        f.o.forEach((c, i) => (rank[c] = i + 1));
        B = { score: r.score, text: r.text, width: f.w, key: rank.join('-'), ic: f.ic, tried: seen.size };
        progress({ ...B, note: `Reading ${seen.size} likely column orders` });
      }
      if (B.score > -4.5 || seen.size > 60) break;
    }
    return { ...B, name: L, spaced: A.segment(B.text) };
  };

  /* Nihilist: ordinary addition of two-digit numbers. In each column only a few key numbers leave digits 1 to 5. */
  CA.jobs.nihilist = ({ text, max = 12 }) => {
    const c = (String(text).match(/\d+/g) || []).map(Number),
      cells = range(25).map(i => (Math.floor(i / 5) + 1) * 10 + (i % 5) + 1),
      legal = new Set(cells);
    let B = null;
    for (let k = 1; k <= Math.min(max, Math.floor(c.length / 6)); k++) {
      const options = range(k).map(j => cells.filter(q => c.every((v, i) => i % k !== j || legal.has(v - q))));
      if (options.some(o => !o.length)) continue;
      // several keys may fit a column: keep the one that makes the whole text most uneven
      const key = options.map(o => o[0]),
        ic = () => icOf(c.map((v, i) => v - key[i % k]));
      for (let pass = 0; pass < 3; pass++)
        options.forEach((o, j) => {
          let b = [-1, key[j]];
          for (const q of o) {
            key[j] = q;
            const v = ic();
            if (v > b[0]) b = [v, q];
          }
          key[j] = b[1];
        });
      const r = solveSymbols(c.map((v, i) => v - key[i % k]));
      if (!B || r.score > B.score + 0.05) B = { score: r.score, text: r.text, period: k, key: key.join(' ') };
      if (B.score > -4.5) break;
    }
    if (!B) throw Error('No additive key of that length leaves only digits 1 to 5, so this is not a Nihilist cipher.');
    return { ...B, spaced: A.segment(B.text) };
  };

  /* ---------- Enigma from ciphertext alone ----------
     1. Without plugs, a right rotor order and start still leave the output a little uneven: rank all of them by index of coincidence.
     2. Shift the right-hand ring for the most promising. 3. Climb the plugboard two letters at a time. 4. Tidy the rings. */
  CA.jobs.enigmaBreak = (
    { text, pool = ['I', 'II', 'III', 'IV', 'V'], order, reflector = 'B', plugs = 10, keep = 1500 },
    progress = quiet,
  ) => {
    const x = Int32Array.from(code(clean(text))),
      n = x.length;
    if (n < 60) throw Error('At least 60 letters are needed, and 200 or more if the plugboard is in use.');
    const W = {};
    for (const [k, [w, notch]] of Object.entries(CA.ROTORS)) {
      const f = code(w),
        b = [];
      f.forEach((v, i) => (b[v] = i));
      W[k] = { f, b, notch: range(26).map(i => notch.includes(AZ[i])) };
    }
    const U = code(CA.REFLECTORS[reflector]);
    const orders = order
      ? [order]
      : pool.flatMap(a => pool.flatMap(b => pool.map(c => [a, b, c]))).filter(o => new Set(o).size === 3);
    /* table[(l*676 + m*26 + r)*26 + letter]: the whole scrambler at rotor offsets l, m, r, plugboard left out */
    const build = ([a, b, c]) => {
      const T = new Uint8Array(17576 * 26),
        [A1, B1, C1] = [W[a], W[b], W[c]],
        go = (w, v, o) => (w[(v + o) % 26] - o + 26) % 26,
        inner = new Uint8Array(26);
      for (let l = 0; l < 26; l++)
        for (let m = 0; m < 26; m++) {
          for (let v = 0; v < 26; v++) inner[v] = go(B1.b, go(A1.b, U[go(A1.f, go(B1.f, v, m), l)], l), m);
          for (let r = 0; r < 26; r++)
            for (let v = 0, at = ((l * 26 + m) * 26 + r) * 26; v < 26; v++)
              T[at + v] = go(C1.b, inner[go(C1.f, v, r)], r);
        }
      return T;
    };
    /* offsets of the scrambler for every letter, given window positions and rings */
    const walk = (o, p, ring, idx) => {
      let [l, m, r] = p;
      const nm = W[o[1]].notch,
        nr = W[o[2]].notch;
      for (let i = 0; i < n; i++) {
        const mid = nm[m];
        if (mid) l = (l + 1) % 26;
        if (mid || nr[r]) m = (m + 1) % 26;
        r = (r + 1) % 26;
        idx[i] = ((((l - ring[0] + 26) % 26) * 26 + ((m - ring[1] + 26) % 26)) * 26 + ((r - ring[2] + 26) % 26)) * 26;
      }
      return idx;
    };
    const cnt = new Int32Array(26),
      idx = new Int32Array(n),
      out = new Int32Array(n);
    /* where the three windows go after one key press, rings at AAA: next[start] for all 17,576 starts */
    const stepper = ([, b, c]) => {
      const next = new Uint16Array(17576);
      for (let s = 0; s < 17576; s++) {
        let l = Math.floor(s / 676),
          m = Math.floor(s / 26) % 26,
          r = s % 26;
        const mid = W[b].notch[m];
        if (mid) l = (l + 1) % 26;
        if (mid || W[c].notch[r]) m = (m + 1) % 26;
        r = (r + 1) % 26;
        next[s] = (l * 26 + m) * 26 + r;
      }
      return next;
    };
    const bare = (T, ix) => {
      cnt.fill(0);
      for (let i = 0; i < n; i++) cnt[T[ix[i] + x[i]]]++;
      let s = 0;
      for (let i = 0; i < 26; i++) s += cnt[i] * (cnt[i] - 1);
      return s;
    };
    const cand = [];
    orders.forEach((o, q) => {
      const T = build(o),
        next = stepper(o),
        top = [];
      for (let s = 0; s < 17576; s++) {
        cnt.fill(0);
        for (let i = 0, q = s; i < n; i++) {
          q = next[q];
          cnt[T[q * 26 + x[i]]]++;
        }
        let v = 0;
        for (let i = 0; i < 26; i++) v += cnt[i] * (cnt[i] - 1);
        top.push([v, s]);
      }
      top.sort((a, b) => b[0] - a[0]);
      const each = order ? 3000 : 400;
      for (const [, s] of top.slice(0, each)) {
        let b = [-1];
        for (let d = 0; d < 26; d++) {
          const p = [Math.floor(s / 676), Math.floor(s / 26) % 26, ((s % 26) + d) % 26],
            v = bare(T, walk(o, p, [0, 0, d], idx));
          if (v > b[0]) b = [v, p, [0, 0, d]];
        }
        cand.push({ v: b[0], p: b[1], ring: b[2], o });
      }
      progress({ stage: 'Ranking rotor orders and start positions', done: (q + 1) / orders.length / 2 });
    });
    cand.sort((a, b) => b.v - a.v).splice(keep);

    const tables = new Map(),
      table = o => {
        const k = o.join();
        if (!tables.has(k)) {
          if (tables.size > 70) tables.clear();
          tables.set(k, build(o));
        }
        return tables.get(k);
      };
    const plugged = (T, ix, P) => {
      for (let i = 0; i < n; i++) out[i] = P[T[ix[i] + P[x[i]]]];
      return out;
    };
    const uneven = a => {
      cnt.fill(0);
      for (let i = 0; i < n; i++) cnt[a[i]]++;
      let s = 0;
      for (let i = 0; i < 26; i++) s += cnt[i] * (cnt[i] - 1);
      return s;
    };
    /* join a and b, freeing whatever they were joined to */
    const join = (P, a, b) => {
      const Q = Int32Array.from(P);
      if (Q[a] === b) {
        Q[a] = a;
        Q[b] = b;
        return Q;
      }
      for (const v of [a, b]) {
        const w = Q[v];
        Q[w] = w;
        Q[v] = v;
      }
      Q[a] = b;
      Q[b] = a;
      return Q;
    };
    const cables = P => P.reduce((s, v, i) => s + (v > i ? 1 : 0), 0);
    const climb = (T, ix, P, f) => {
      let s = f(plugged(T, ix, P));
      for (;;) {
        let b = null;
        for (let i = 0; i < 25; i++)
          for (let j = i + 1; j < 26; j++) {
            const Q = join(P, i, j);
            if (cables(Q) > plugs) continue;
            const v = f(plugged(T, ix, Q));
            if (v > s + 1e-6) {
              s = v;
              b = Q;
            }
          }
        if (!b) return { P, s };
        P = b;
      }
    };
    const none = Int32Array.from(range(26));
    let B = null;
    const show = done => progress({ stage: 'Climbing the plugboard', done, ...report(B) });
    const report = b => {
      const pairs = [];
      b.P.forEach((v, i) => v > i && pairs.push(AZ[i] + AZ[v]));
      return {
        score: b.s / (n - 3),
        text: txt(plugged(table(b.o), walk(b.o, b.p, b.ring, idx), b.P)),
        rotors: b.o,
        rings: txt(b.ring),
        pos: txt(b.p),
        plugs: pairs.join(' '),
        reflector,
      };
    };
    // group by rotor order so that each table is built once
    const first = cand
      .map((c, i) => ({ ...c, i }))
      .sort((a, b) => (a.o.join() < b.o.join() ? -1 : a.o.join() > b.o.join() ? 1 : a.i - b.i));
    const second = [];
    first.forEach((c, i) => {
      const T = table(c.o),
        ix = walk(c.o, c.p, c.ring, idx);
      const r = plugs ? climb(T, ix, none, uneven) : { P: none, s: c.v };
      second.push({ ...c, P: r.P, u: r.s, q: A.scoreA(plugged(T, ix, r.P)) });
      if (i % 100 === 0) progress({ stage: 'Climbing the plugboard', done: 0.5 + (i / first.length) * 0.4 });
    });
    const byU = [...second].sort((a, b) => b.u - a.u).slice(0, 40),
      byQ = [...second].sort((a, b) => b.q - a.q).slice(0, 40),
      byV = second.filter(c => c.i < 40);
    for (const c of new Set([...byQ, ...byU, ...byV])) {
      const T = table(c.o),
        r = climb(T, walk(c.o, c.p, c.ring, idx), c.P, A.scoreA);
      let b = { ...c, P: r.P, s: r.s };
      // tidy: right ring, then middle ring, with their windows moved to match
      for (let round = 0; round < 2; round++) {
        for (const w of [2, 1])
          for (let d = 1; d < 26; d++) {
            const p = [...b.p],
              ring = [...b.ring];
            p[w] = (p[w] + d) % 26;
            ring[w] = (ring[w] + d) % 26;
            const v = A.scoreA(plugged(T, walk(c.o, p, ring, idx), b.P));
            if (v > b.s + 1e-6) b = { ...b, p, ring, s: v };
          }
        const again = climb(T, walk(c.o, b.p, b.ring, idx), b.P, A.scoreA);
        b.P = again.P;
        b.s = again.s;
      }
      if (!B || b.s > B.s) {
        B = b;
        show(0.95);
      }
      if (B.s / (n - 3) > -4.45) break;
    }
    const r = report(B);
    return { ...r, spaced: A.segment(r.text) };
  };

  /* ---------- The automatic solver ---------- */
  const printable = s => s && [...s].filter(c => c >= ' ' && c <= '~').length / [...s].length > 0.95;
  /* One layer of encoding, if the text looks like one. Several readings may be possible: the most English wins. */
  A.peel = raw => {
    const t = String(raw).trim(),
      s = t.replace(/\s/g, ''),
      opts = [],
      add = (id, ok = printable) => {
        try {
          const p = CA.codes[id].dec(t);
          if (ok(p) && clean(p).length > 1) opts.push({ id, name: CA.codes[id].name, text: p, score: A.score(p) });
        } catch (e) {
          /* not this encoding */
        }
      };
    if (/^[.\-/|\s·•–—_]+$/.test(t)) add(/[-–—_]/.test(t) ? 'morse' : 'tap');
    else if (/^[01\s]+$/.test(t)) {
      if (s.length % 8 === 0) add('binary');
      if (s.length % 5 === 0) add('baudot');
    } else if (/^[ab\s]+$/i.test(t) && s.length % 5 === 0) add('bacon');
    else if (/^[\u2800-\u28ff\s]+$/.test(t)) add('braille');
    else if (/^(U\+[0-9a-f]{4,6}\s*)+$/i.test(t)) add('unicode');
    else if (/^[\d\s,.-]+$/.test(t)) {
      const g = t.match(/\d+/g).map(Number);
      if (g.length > 2 && g.every(v => v >= 1 && v <= 26)) add('a1z26');
      if (g.length > 2 && g.every(v => (v > 31 && v < 127) || v === 10)) add('ascii');
      if (g.length > 2 && g.every(v => /^[0-7]{2,3}$/.test(v))) add('octal');
      if (/^[1-5\s]+$/.test(t) && s.length % 2 === 0) {
        const p = CA.dec('polybius', t, { key: '' });
        opts.push({ id: 'polybius', name: 'Polybius square', text: p, score: A.score(p) });
      }
      // numbers can always be read some way, so accept only what then looks like language or a simple cipher
      return opts.filter(o => o.score > -5.2 || o.id === 'ascii').sort((a, b) => b.score - a.score)[0];
    } else if (/^[0-9a-f\s]+$/i.test(t) && s.length % 2 === 0 && s.length > 5 && /\d/.test(s)) add('hex');
    else if (
      /^[A-Za-z0-9+/_-]+={0,2}$/.test(s) &&
      s.length % 4 === 0 &&
      (/[=\d+/]/.test(s) || (/[a-z][A-Z]/.test(s) && !/\s/.test(t)))
    )
      add('base64');
    else {
      const w = t.toLowerCase().match(/[a-z-]+/g) || [];
      if (
        w.length > 1 &&
        w.filter(q =>
          /^(al[pf]h?a|bravo|charlie|delta|echo|foxtrot|golf|hotel|india|juliett?|kilo|lima|mike|november|oscar|papa|quebec|romeo|sierra|tango|uniform|victor|whiskey|x-?ray|yankee|zulu)$/.test(
            q,
          ),
        ).length >
          w.length * 0.7
      )
        add('nato');
    }
    return opts.sort((a, b) => b.score - a.score)[0];
  };

  const STEPS = {
    english: ['Read it as it stands', 0, null],
    reverse: ['Read it backwards', 1, null],
    caesar: ['Caesar: all 25 shifts', 4.7, 'caesar'],
    atbash: ['Atbash', 0, 'atbash'],
    affine: ['Affine: all 312 keys', 8.3, 'affine'],
    trithemius: ['Trithemius: a shift that grows by one', 0, 'trithemius'],
    rail: ['Rail fence: 2 to 20 rails', 4.3, 'railfence'],
    scytale: ['Scytale: 2 to 20 faces', 4.3, 'scytale'],
    route: ['Route transposition: three routes', 5.9, 'route'],
    mono: ['Simple substitution: hill climbing', 88.4, 'substitution'],
    columnar: ['Columnar transposition: widths to 12', 28.8, 'columnar'],
    vigenere: ['Vigenère: periods to 20', 0, 'vigenere'],
    beaufort: ['Beaufort: periods to 20', 0, 'beaufort'],
    autokey: ['Autokey: primers to 14 letters', 0, 'autokey'],
    dictionary: ['Vigenère with a dictionary word as key', 13.8, 'vigenere'],
    hill: ['Hill: 2 × 2 and 3 × 3 matrices', 0, 'hill'],
    playfair: ['Playfair: simulated annealing', 83.7, 'playfair'],
    bifid: ['Bifid: likely periods, then annealing', 86, 'bifid'],
    polybius: ['Polybius square with an unknown keyword', 83.7, 'polybius'],
    adfgvx: ['ADFGX / ADFGVX: column orders to 8', 100, 'adfgvx'],
    nihilist: ['Nihilist: additive periods to 12', 90, 'nihilist'],
  };
  const key = o => ({ ...o, text: o.text, spaced: undefined });
  const RUN = {
    english: t => ({ text: t, keyText: 'none needed' }),
    reverse: t => ({ text: [...t].reverse().join(''), keyText: 'none' }),
    caesar: t => {
      const b = A.caesar(t).sort((p, q) => q.score - p.score)[0];
      return { text: b.text, key: { shift: b.shift }, keyText: 'shift ' + b.shift };
    },
    atbash: t => ({ text: CA.dec('atbash', t), keyText: 'none' }),
    affine: t => {
      const b = A.affine(t)[0];
      return { text: b.text, key: { a: b.a, b: b.b }, keyText: `a = ${b.a}, b = ${b.b}` };
    },
    trithemius: t => ({ text: CA.dec('trithemius', t), keyText: 'none' }),
    rail: t => {
      const b = A.rail(t)[0];
      return b && { text: b.text, key: { rails: b.rails }, keyText: b.rails + ' rails' };
    },
    scytale: t => best(range(19), i => ({ id: 'scytale', key: { faces: i + 2 }, keyText: `${i + 2} faces` }), t),
    route: t => {
      const routes = CA.ciphers.route.keys[1].opts;
      return best(
        range(19 * routes.length),
        i => {
          const k = { cols: Math.floor(i / routes.length) + 2, route: routes[i % routes.length] };
          return { id: 'route', key: k, keyText: `${k.cols} columns; ${k.route.toLowerCase()}` };
        },
        t,
      );
    },
    mono: t => {
      const r = monoPlus(clean(t));
      return { text: CA.dec('substitution', t, { key: r.key }), key: { key: r.key }, keyText: r.key };
    },
    columnar: (t, p) => {
      const r = CA.jobs.columnar({ text: t, max: Math.min(12, clean(t).length >> 1) }, p);
      return { text: r.text, key: { key: r.letters }, keyText: `columns ${r.key}`, bits: Math.log2(fact(r.width)) + 3 };
    },
    vigenere: t => periodic(t, 'vigenere'),
    beaufort: t => periodic(t, 'beaufort'),
    autokey: t => {
      const b = A.autokey(t)[0];
      return (
        b && { text: CA.dec('autokey', t, { key: b.key }), key: { key: b.key }, keyText: b.key, bits: b.k * 4.7 + 4 }
      );
    },
    dictionary: t => {
      const b = CA.jobs.dictionary({ text: t }).top[0];
      return { text: b.text, key: { key: b.key }, keyText: b.key };
    },
    hill: t => {
      const b = [A.hill(t, 2), A.hill(t, 3)].filter(Boolean).sort((p, q) => q.score - p.score)[0];
      return b && { text: b.text, key: { key: b.key }, keyText: 'matrix ' + b.key, bits: b.d * b.d * 4.7 };
    },
    playfair: (t, p) => {
      const r = CA.jobs.playfair({ text: t, restarts: 2 }, p);
      return { text: r.text, key: { key: r.key }, keyText: 'square ' + r.key };
    },
    bifid: (t, p) => {
      const r = CA.jobs.bifid({ text: t }, p);
      return { text: r.text, key: { key: r.key, period: r.period }, keyText: `period ${r.period}, square ${r.key}` };
    },
    polybius: t => {
      const d = t.replace(/[^1-5]/g, '').match(/../g) || [],
        r = solveSymbols(d),
        sq = range(25).map(i => r.table[`${Math.floor(i / 5) + 1}${(i % 5) + 1}`] || '·');
      return { text: r.text, keyText: 'square ' + sq.join('') };
    },
    adfgvx: (t, p) => {
      const r = CA.jobs.adfgvx({ text: t }, p);
      return { text: r.text, keyText: `columns ${r.key}`, name: r.name };
    },
    nihilist: t => {
      const r = CA.jobs.nihilist({ text: t });
      return { text: r.text, keyText: 'additive key ' + r.key };
    },
  };
  const fact = n => (n < 2 ? 1 : n * fact(n - 1));
  const best = (list, make, t) => {
    const n = clean(t).length;
    let b = null;
    for (const i of list) {
      const c = make(i);
      if ((c.key.faces || c.key.cols) >= n) continue;
      c.text = CA.dec(c.id, t, c.key);
      c.score = A.score(c.text);
      if (!b || c.score > b.score) b = c;
    }
    return b;
  };
  const periodic = (t, mode) => {
    const b = A.vigenere(t, 20, mode)[0];
    return b && { text: CA.dec(mode, t, { key: b.key }), key: { key: b.key }, keyText: b.key, bits: b.k * 4.7 + 4.3 };
  };

  /* Chooses which attacks are worth running, and in what order, from the shape of the text. */
  A.plan = t => {
    const x = clean(t),
      n = x.length,
      s = String(t).replace(/\s/g, '');
    if (/^[\d\s,.-]+$/.test(t))
      return /^[1-5]+$/.test(s) && s.length % 2 === 0 ? ['polybius', 'nihilist'] : ['nihilist'];
    if (/^[ADFGVX]+$/i.test(s) && n > 30) return ['adfgvx'];
    const quick = ['english', 'reverse', 'caesar', 'atbash', 'affine', 'trithemius', 'rail', 'scytale', 'route'];
    if (n < 12) return quick;
    const ic = A.ic(x),
      chi = A.chi(A.counts(x), n) / n,
      noJ = !x.includes('J'),
      pairs = n % 2 === 0 && noJ && !(x.match(/../g) || []).some(p => p[0] === p[1]);
    const shuffled = ['columnar'],
      single = ['mono'],
      poly = ['vigenere', 'beaufort', 'autokey', ...(n < 120 ? ['dictionary'] : [])],
      blocks = [
        ...(pairs && n >= 60 ? ['playfair'] : []),
        ...(n >= 60 && (n % 2 === 0 || n % 3 === 0) ? ['hill'] : []),
        ...(noJ && n >= 100 ? ['bifid'] : []),
      ];
    const even = ic > 0.055,
      groups = even
        ? [...(chi < 0.5 ? [shuffled, single] : [single, shuffled]), ...(pairs ? [blocks] : []), poly]
        : [poly, blocks, ...(pairs ? [] : [single]), shuffled];
    return [...quick, ...(n >= 20 ? groups.flat() : poly)];
  };
  CA.jobs.auto = ({ text }, progress = quiet) => {
    const layers = [],
      log = [];
    let t = String(text || '').trim();
    for (let i = 0; i < 5; i++) {
      const p = clean(t).length > 20 && A.judge(t).verdict === 'solved' ? null : A.peel(t);
      if (!p || p.text === t) break;
      layers.push({ id: p.id, name: p.name, text: p.text });
      t = p.text;
    }
    const plan = A.plan(t);
    let win = null;
    const send = () => progress({ layers, log, plan: plan.map(p => STEPS[p][0]), best: win });
    for (const id of plan) {
      const [name, bits, lesson] = STEPS[id],
        entry = { id, name, lesson, state: 'running' };
      log.push(entry);
      send();
      let r = null;
      try {
        r = RUN[id](t, quiet);
      } catch (e) {
        entry.note = e.message;
      }
      if (r && r.text) {
        const j = A.judge(r.text, r.bits ?? bits);
        Object.assign(entry, { score: j.score, words: j.words, state: j.verdict, sample: clean(r.text).slice(0, 40) });
        const c = { ...key(r), id, name: r.name || (lesson ? CA.ciphers[lesson].name : name), lesson, ...j };
        const rank = v => ({ solved: 2, possible: 1, no: 0 })[v.verdict];
        if (!win || rank(c) > rank(win) || (rank(c) === rank(win) && c.score + c.words > win.score + win.words))
          win = c;
      } else entry.state = 'no';
      send();
      if (win && win.verdict === 'solved') break;
    }
    return { layers, log, plan: plan.map(p => STEPS[p][0]), best: win, letters: clean(t).length, input: t };
  };
});
