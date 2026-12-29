/* Rotor and wheel machines. Enigma, Bombe-style search, Lorenz SZ, Hagelin M-209, Purple and SIGABA models, Jefferson, Wheatstone. */
CA.mod(function (CA) {
  const AZ = CA.AZ,
    code = s => [...s].map(c => c.charCodeAt(0) - 65),
    m = (x, n = 26) => ((x % n) + n) % n;
  const R = (CA.ROTORS = {
    I: ['EKMFLGDQVZNTOWYHXUSPAIBRCJ', 'Q'],
    II: ['AJDKSIRUXBLHWTMCQGZNPYFVOE', 'E'],
    III: ['BDFHJLCPRTXVZNYEIWGAKMUSQO', 'V'],
    IV: ['ESOVPZJAYQUIRHXLNFTGKDCMWB', 'J'],
    V: ['VZBRGITYUPSDNHLXAWMJQOFECK', 'Z'],
    VI: ['JPGVOUMFYQBENHZRDKASXLICTW', 'ZM'],
    VII: ['NZJHGRCXMYSWBOUFAIVLPEKQDT', 'ZM'],
    VIII: ['FKQHTLXOCBJSPDZRAMEWNIUYGV', 'ZM'],
    Beta: ['LEYJVCNIXWPBQMDRTAKZGFUHOS', ''],
    Gamma: ['FSOKANUERHMBTIYCWLQPZXVGJD', ''],
  });
  const U = (CA.REFLECTORS = {
    A: 'EJMZALYXVBWFCRQUONTSPIKHGD',
    B: 'YRUHQSLDPXNGOKMIEBFZCWVJAT',
    C: 'FVPJIAOYEDRZXWGCTKUQSBNMHL',
    'B thin': 'ENKQAUYWJICOPBLMDXZVFTHRGS',
    'C thin': 'RDOBJNTKVEHMLFCWZAXGYIPSUQ',
  });
  const W = {};
  for (const k in R) {
    const f = code(R[k][0]),
      b = [];
    f.forEach((x, i) => (b[x] = i));
    W[k] = { f, b, n: code(R[k][1]) };
  }
  const plugs = (CA.parsePlugs = s => {
    const p = [...Array(26).keys()],
      used = new Set();
    for (const q of String(s || '')
      .toUpperCase()
      .match(/[A-Z]{2}/g) || []) {
      const [a, b] = code(q);
      if (a === b || used.has(a) || used.has(b)) continue;
      used.add(a);
      used.add(b);
      p[a] = b;
      p[b] = a;
    }
    return p;
  });
  // cfg: { rotors:['I','II','III'] left to right (4 for M4), rings:'AAA' or [0..], pos:'AAA', reflector:'B', plugs:'AB CD' }
  CA.enigma = cfg => {
    const rot = cfg.rotors.map(r => W[r]),
      n = rot.length,
      ring = typeof cfg.rings === 'string' ? code(cfg.rings) : [...cfg.rings],
      pos = code(cfg.pos),
      u = code(U[cfg.reflector]),
      pl = plugs(cfg.plugs);
    const step = () => {
      const [a, b, c] = [n - 3, n - 2, n - 1],
        mid = rot[b].n.includes(pos[b]),
        right = rot[c].n.includes(pos[c]);
      if (mid) pos[a] = (pos[a] + 1) % 26;
      if (mid || right) pos[b] = (pos[b] + 1) % 26;
      pos[c] = (pos[c] + 1) % 26;
      return { mid, right };
    };
    const thru = (r, i, x, back) => {
      const o = pos[i] - ring[i];
      return m((back ? r.b : r.f)[m(x + o)] - o);
    };
    const path = x => {
      const s = [{ at: 'key', v: x }];
      x = pl[x];
      s.push({ at: 'plug', v: x });
      for (let i = n - 1; i >= 0; i--) {
        x = thru(rot[i], i, x);
        s.push({ at: 'r' + i, v: x, dir: 'in' });
      }
      x = u[x];
      s.push({ at: 'ref', v: x });
      for (let i = 0; i < n; i++) {
        x = thru(rot[i], i, x, true);
        s.push({ at: 'r' + i, v: x, dir: 'out' });
      }
      x = pl[x];
      s.push({ at: 'plug', v: x, dir: 'out' });
      return s;
    };
    return {
      press: c => {
        const st = step(),
          p = path(c.charCodeAt(0) - 65);
        return { out: AZ[p[p.length - 1].v], path: p, pos: pos.map(x => AZ[x]).join(''), step: st };
      },
      step,
      path,
      pos: () => pos.map(x => AZ[x]).join(''),
      run(t) {
        return [...CA.clean(t)].map(c => this.press(c).out).join('');
      },
    };
  };
  CA.enigmaRun = (cfg, t) => CA.enigma(cfg).run(t);
  // Double-stepping aware plain scrambler (no plugboard) as a permutation at a given window
  const scr = (cfg, pos) => {
    const e = CA.enigma({ ...cfg, plugs: '', pos });
    return [...Array(26).keys()].map(x => {
      const p = e.path(x);
      return p[p.length - 1].v;
    });
  };
  CA.enigmaCribSlots = (c, crib) => {
    c = CA.clean(c);
    crib = CA.clean(crib);
    const o = [];
    for (let i = 0; i + crib.length <= c.length; i++) {
      const clash = [...crib].map((p, j) => p === c[i + j]);
      o.push({ i, ok: !clash.includes(true), clash });
    }
    return o;
  };
  // Bombe-style menu test: assume a plugboard partner for one letter and follow every consequence
  CA.jobs.bombe = ({ cipher, crib, rotors, reflector }, progress) => {
    const c = code(CA.clean(cipher)),
      p = code(CA.clean(crib)),
      n = p.length,
      cfg = { rotors, reflector, rings: 'AAA' };
    const adj = [...Array(26)].map(() => []);
    p.forEach((x, i) => {
      adj[x].push([c[i], i]);
      adj[c[i]].push([x, i]);
    });
    const start = adj.map((a, i) => [a.length, i]).sort((a, b) => b[0] - a[0])[0][1],
      stops = [],
      cache = new Map(),
      get = s => {
        if (!cache.has(s)) cache.set(s, scr(cfg, s));
        return cache.get(s);
      };
    for (let L = 0; L < 26; L++) {
      for (let M = 0; M < 26; M++)
        for (let r = 0; r < 26; r++) {
          const S = p.map((_, i) => get(AZ[L] + AZ[M] + AZ[(r + i + 1) % 26]));
          for (let h = 0; h < 26; h++) {
            const st = Array(26).fill(-1),
              q = [start];
            st[start] = h;
            let ok = st[h] === -1 || h === start;
            if (h !== start) {
              st[h] = start;
              q.push(h);
            }
            while (ok && q.length) {
              const a = q.pop();
              for (const [b, i] of adj[a]) {
                const v = S[i][st[a]];
                if (st[b] === -1) {
                  if (st[v] !== -1 && st[v] !== b) {
                    ok = false;
                    break;
                  }
                  st[b] = v;
                  q.push(b);
                  if (st[v] === -1) {
                    st[v] = b;
                    q.push(v);
                  }
                } else if (st[b] !== v) {
                  ok = false;
                  break;
                }
              }
            }
            if (ok) {
              const pairs = [];
              st.forEach((v, i) => {
                if (v > i) pairs.push(AZ[i] + AZ[v]);
              });
              stops.push({ pos: AZ[L] + AZ[M] + AZ[r], plugs: pairs.join(' '), used: st.filter(v => v >= 0).length });
            }
          }
        }
      cache.clear();
      progress({ done: (L + 1) * 676, stops: stops.length });
    }
    return { stops: stops.slice(0, 60), total: stops.length, start: AZ[start] };
  };

  // Lorenz SZ40/42: five chi wheels, five psi wheels, two motor wheels. XOR on ITA2.
  const LEN = (CA.SZ = { chi: [41, 31, 29, 26, 23], psi: [43, 47, 51, 53, 59], mu: [61, 37] });
  CA.lorenz = (seed, start = 0) => {
    const r = CA.rng('sz' + seed),
      pins = n =>
        Array.from({ length: n }, (_, i) => (i && r() < 0.5 ? 1 : 0)).map((x, i, a) =>
          i % 7 === 3 ? 1 - a[i - 1] : x,
        ),
      w = {
        chi: LEN.chi.map(pins),
        psi: LEN.psi.map(pins),
        mu: LEN.mu.map(n => pins(n).map(x => (r() < 0.35 ? 1 : x))),
      },
      s = { chi: LEN.chi.map(n => start % n), psi: LEN.psi.map(n => start % n), mu: LEN.mu.map(n => start % n) };
    return {
      w,
      s,
      next() {
        const chi = w.chi.map((p, i) => p[s.chi[i]]),
          psi = w.psi.map((p, i) => p[s.psi[i]]),
          k = chi.map((x, i) => x ^ psi[i]);
        const move = w.mu[1][s.mu[1]];
        const m1 = w.mu[0][s.mu[0]];
        s.chi = s.chi.map((x, i) => (x + 1) % LEN.chi[i]);
        if (move) s.psi = s.psi.map((x, i) => (x + 1) % LEN.psi[i]);
        if (m1) s.mu[1] = (s.mu[1] + 1) % 37;
        s.mu[0] = (s.mu[0] + 1) % 61;
        return { k, chi, psi, move };
      },
    };
  };
  const ITA = CA.ITA2,
    IR = Object.fromEntries(Object.entries(ITA).map(([a, b]) => [b, a]));
  const TP = { FIGS: '5', LTRS: '8', ' ': '9', '\r': '3', '\n': '4', NUL: '/' },
    TB = Object.fromEntries(Object.entries(TP).map(([a, b]) => [b, a])); // Bletchley's own notation
  CA.teleBits = t =>
    [...t.toUpperCase().replace(/ /g, '9')].filter(c => ITA[TB[c] || c]).map(c => [...ITA[TB[c] || c]].map(Number));
  CA.teleText = b =>
    b
      .map(x => {
        const c = IR[x.join('')];
        return TP[c] || c;
      })
      .join('');
  CA.lorenzRun = (t, seed, start) => {
    const L = CA.lorenz(seed, start);
    return CA.teleText(
      CA.teleBits(t).map(b => {
        const k = L.next().k;
        return b.map((x, i) => x ^ k[i]);
      }),
    );
  };

  // Hagelin M-209 / C-38: six pin wheels, a cage of 27 bars with lugs. c = (25 + shift - p) mod 26, reciprocal
  CA.HAG = { len: [26, 25, 23, 21, 19, 17] };
  CA.hagelin = seed => {
    const r = CA.rng('m209' + seed),
      pins = CA.HAG.len.map(n => Array.from({ length: n }, () => (r() < 0.5 ? 1 : 0))),
      bars = Array.from({ length: 27 }, () => {
        const a = 1 + ((r() * 6) | 0);
        let b = r() < 0.3 ? 1 + ((r() * 6) | 0) : 0;
        return [a, b === a ? 0 : b];
      });
    let i = 0;
    return {
      pins,
      bars,
      shift(n = i++) {
        const act = pins.map((p, j) => p[n % p.length]);
        return { act, k: bars.filter(b => b.some(x => x && act[x - 1])).length };
      },
    };
  };
  CA.hagelinRun = (t, seed) => {
    const h = CA.hagelin(seed);
    return code(CA.clean(t))
      .map(p => AZ[m(25 + h.shift().k - p)])
      .join('');
  };

  // Purple-style machine: 6 letters through one 25-step switch, 20 through three. Wiring here is illustrative, not historical.
  CA.purple = (seed, start = 0) => {
    const r = CA.rng('pur' + seed),
      six = [...'AEIOUY'],
      twenty = [...AZ].filter(c => !six.includes(c)),
      T = n => Array.from({ length: 25 }, () => CA.shuffle([...Array(n).keys()], r)),
      S = T(6),
      Tw = [T(20), T(20), T(20)];
    let s = start % 25,
      p = [0, 0, 0];
    const step = () => {
      const a = s;
      s = (s + 1) % 25;
      if (a === 23 && p[1] === 24) p[2] = (p[2] + 1) % 25;
      else if (a === 24) p[1] = (p[1] + 1) % 25;
      else p[0] = (p[0] + 1) % 25;
    };
    return {
      six,
      twenty,
      go(c, back) {
        let o;
        if (six.includes(c)) {
          const x = six.indexOf(c);
          o = six[back ? S[s].indexOf(x) : S[s][x]];
        } else {
          let x = twenty.indexOf(c);
          if (!back) for (let i = 0; i < 3; i++) x = Tw[i][p[i]][x];
          else for (let i = 2; i >= 0; i--) x = Tw[i][p[i]].indexOf(x);
          o = twenty[x];
        }
        const at = [s, ...p];
        step();
        return { o, at };
      },
    };
  };
  CA.purpleRun = (t, seed, back) => {
    const P = CA.purple(seed);
    return [...CA.clean(t)].map(c => P.go(c, back).o).join('');
  };

  // SIGABA-style: five cipher rotors stepped irregularly by a bank of control rotors. Illustrative wiring.
  CA.sigaba = seed => {
    const r = CA.rng('sig' + seed),
      mk = () => CA.shuffle([...Array(26).keys()], r),
      C = Array.from({ length: 5 }, mk),
      K = Array.from({ length: 5 }, mk),
      idx = CA.shuffle([0, 0, 1, 1, 1, 2, 2, 3, 3, 4], r),
      pos = [0, 0, 0, 0, 0],
      kp = [0, 0, 0, 0, 0];
    const th = (w, p, x, b) => (b ? m(w.indexOf(m(x + p)) - p) : m(w[m(x + p)] - p));
    return {
      pos,
      go(c, back) {
        let x = c.charCodeAt(0) - 65;
        const seq = back ? [4, 3, 2, 1, 0] : [0, 1, 2, 3, 4];
        for (const i of seq) x = th(C[i], pos[i], x, back);
        const live = [5, 6, 7, 8].map(q => K.reduce((v, w, i) => th(w, kp[i], v), q));
        const mv = [...new Set(live.map(v => idx[Math.floor((v * 10) / 26)]))];
        const before = [...pos];
        mv.forEach(i => (pos[i] = (pos[i] + 1) % 26));
        kp[2] = (kp[2] + 1) % 26;
        if (kp[2] === 0) {
          kp[3] = (kp[3] + 1) % 26;
          if (kp[3] === 0) kp[1] = (kp[1] + 1) % 26;
        }
        return { o: AZ[x], mv, before };
      },
    };
  };
  CA.sigabaRun = (t, seed, back) => {
    const s = CA.sigaba(seed);
    return [...CA.clean(t)].map(c => s.go(c, back).o).join('');
  };

  CA.jefferson = (seed, n = 12) => {
    const r = CA.rng('jef' + seed);
    return Array.from({ length: n }, () => CA.shuffle([...AZ], r).join(''));
  };
  CA.jeffRun = (t, seed, off) => {
    const d = CA.jefferson(seed);
    return [...CA.clean(t)]
      .map((c, i) => {
        const w = d[i % d.length];
        return w[m(w.indexOf(c) + off)];
      })
      .join('');
  };
  // Wheatstone cryptograph: 27 outer cells (blank +), 26 inner cells, hands geared together. Both hands advance the same
  // number of cells, so a doubled letter (a full turn of 27) would look like a step of 1: operators broke doubles up with Q.
  CA.wheatstone = (t, key, back) => {
    const O = '+' + AZ,
      I = CA.keyed(key);
    let o = 0,
      i = 0,
      x = String(t)
        .toUpperCase()
        .replace(/[^A-Z ]/g, '')
        .replace(/ +/g, '+');
    if (!back) x = x.replace(/(.)(?=\1)/g, '$1Q');
    return [...x]
      .map(c => {
        const d = back ? m(I.indexOf(c) - i) || 26 : m(O.indexOf(c) - o, 27) || 27;
        o = m(o + d, 27);
        i = m(i + d);
        return back ? O[o] : I[i];
      })
      .join('');
  };
});
