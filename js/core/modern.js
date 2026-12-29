/* Number theory and modern primitives, written for reading, not for protecting anything real. */
CA.mod(function (CA) {
  const N = (CA.nt = {}),
    B = BigInt;
  N.mod = (a, m) => ((a % m) + m) % m;
  N.pow = (b, e, m) => {
    b = N.mod(B(b), B(m));
    e = B(e);
    m = B(m);
    let r = 1n % m;
    while (e > 0n) {
      if (e & 1n) r = (r * b) % m;
      b = (b * b) % m;
      e >>= 1n;
    }
    return r;
  };
  N.gcd = (a, b) => {
    while (b) [a, b] = [b, a % b];
    return a < 0 ? -a : a;
  };
  N.egcd = (a, b) => {
    const rows = [],
      z = typeof a === 'bigint' ? 0n : 0,
      o = typeof a === 'bigint' ? 1n : 1;
    let [r0, r1, s0, s1, t0, t1] = [a, b, o, z, z, o];
    rows.push({ q: null, r: r0, s: s0, t: t0 }, { q: null, r: r1, s: s1, t: t1 });
    while (r1) {
      const q = typeof a === 'bigint' ? r0 / r1 : Math.floor(r0 / r1);
      [r0, r1] = [r1, r0 - q * r1];
      [s0, s1] = [s1, s0 - q * s1];
      [t0, t1] = [t1, t0 - q * t1];
      rows.push({ q, r: r1, s: s1, t: t1 });
    }
    return { g: r0, x: s0, y: t0, rows };
  };
  N.inv = (a, m) => {
    const e = N.egcd(N.mod(B(a), B(m)), B(m));
    return e.g === 1n ? N.mod(e.x, B(m)) : null;
  };
  N.factor = n => {
    n = B(n);
    const f = [];
    for (let p = 2n; p * p <= n && p < 2000000n; p += p === 2n ? 1n : 2n)
      while (n % p === 0n) {
        f.push(p);
        n /= p;
      }
    if (n > 1n) f.push(n);
    return f;
  };
  N.phi = n => {
    let r = B(n);
    for (const p of new Set(N.factor(n))) r = (r / p) * (p - 1n);
    return r;
  };
  N.isPrime = n => {
    n = B(n);
    if (n < 2n) return false;
    for (const p of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) {
      if (n === p) return true;
      if (n % p === 0n) return false;
    }
    let d = n - 1n,
      s = 0;
    while (!(d & 1n)) {
      d >>= 1n;
      s++;
    }
    for (const a of [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n]) {
      let x = N.pow(a, d, n);
      if (x === 1n || x === n - 1n) continue;
      let c = true;
      for (let i = 1; i < s && c; i++) {
        x = (x * x) % n;
        if (x === n - 1n) c = false;
      }
      if (c) return false;
    }
    return true;
  };
  N.crt = (rs, ms) => {
    const M = ms.reduce((a, b) => a * b, 1n);
    let x = 0n;
    rs.forEach((r, i) => {
      const m = M / ms[i],
        v = N.inv(m, ms[i]);
      x += r * m * v;
    });
    return N.mod(x, M);
  };
  N.order = (g, p) => {
    let x = B(g) % B(p),
      k = 1;
    while (x !== 1n && k < 1e6) {
      x = (x * B(g)) % B(p);
      k++;
    }
    return k;
  };
  N.pollard = n => {
    n = B(n);
    if (n % 2n === 0n) return { f: 2n, steps: 0 };
    for (let c = 1n; c < 20n; c++) {
      let x = 2n,
        y = 2n,
        d = 1n,
        i = 0;
      const f = v => (v * v + c) % n;
      while (d === 1n && i < 400000) {
        x = f(x);
        y = f(f(y));
        d = N.gcd(x > y ? x - y : y - x, n);
        i++;
      }
      if (d !== n && d !== 1n) return { f: d, steps: i };
    }
    return null;
  };
  N.bsgs = (g, h, p) => {
    g = B(g);
    h = B(h);
    p = B(p);
    let m = 1n;
    while (m * m < p) m++;
    const T = new Map();
    let x = 1n;
    for (let j = 0n; j < m; j++) {
      if (!T.has(x)) T.set(x, j);
      x = (x * g) % p;
    }
    const f = N.inv(N.pow(g, m, p), p);
    let y = h;
    for (let i = 0n; i < m; i++) {
      if (T.has(y)) return { x: i * m + T.get(y), table: Number(m), giant: Number(i) };
      y = (y * f) % p;
    }
    return null;
  };
  N.randPrime = (bits, r) => {
    for (;;) {
      let n = 1n;
      for (let i = 1; i < bits; i++) n = (n << 1n) | (r() < 0.5 ? 1n : 0n);
      n |= 1n;
      if (N.isPrime(n)) return n;
    }
  };

  // GF(2^8) with the AES polynomial
  const G = (CA.gf = {});
  G.xt = a => ((a << 1) ^ (a & 128 ? 0x11b : 0)) & 255;
  G.mul = (a, b) => {
    let r = 0;
    while (b) {
      if (b & 1) r ^= a;
      a = G.xt(a);
      b >>= 1;
    }
    return r;
  };
  G.inv = a => {
    if (!a) return 0;
    let r = 1;
    for (let i = 0; i < 254; i++) r = G.mul(r, a);
    return r;
  };
  // AES, S-box computed from its definition
  const AES = (CA.aes = {}),
    S = (AES.S = []),
    IS = (AES.IS = []);
  for (let i = 0; i < 256; i++) {
    const b = G.inv(i);
    let s = 0x63 ^ b;
    for (let k = 1; k < 5; k++) s ^= ((b << k) | (b >> (8 - k))) & 255;
    S[i] = s;
    IS[s] = i;
  }
  const x4 = (a, b) => a.map((v, i) => v ^ b[i]);
  AES.expand = key => {
    const nk = key.length / 4,
      nr = nk + 6,
      w = [];
    for (let i = 0; i < nk; i++) w.push(key.slice(4 * i, 4 * i + 4));
    let rc = 1;
    for (let i = nk; i < 4 * (nr + 1); i++) {
      let t = [...w[i - 1]];
      if (i % nk === 0) {
        t = [t[1], t[2], t[3], t[0]].map(v => S[v]);
        t[0] ^= rc;
        rc = G.xt(rc);
      } else if (nk > 6 && i % nk === 4) t = t.map(v => S[v]);
      w.push(x4(w[i - nk], t));
    }
    const r = [];
    for (let i = 0; i <= nr; i++) r.push(w.slice(4 * i, 4 * i + 4).flat());
    return r;
  };
  const SR = (AES.SR = [0, 5, 10, 15, 4, 9, 14, 3, 8, 13, 2, 7, 12, 1, 6, 11]);
  const mixc = (s, c) => {
    const o = [];
    for (let k = 0; k < 16; k += 4)
      for (let r = 0; r < 4; r++) o.push([0, 1, 2, 3].reduce((a, j) => a ^ G.mul(s[k + j], c[(j - r + 4) % 4]), 0));
    return o;
  };
  AES.sub = s => s.map(v => S[v]);
  AES.shift = s => SR.map(i => s[i]);
  AES.mix = s => mixc(s, [2, 3, 1, 1]);
  AES.enc = (pt, key, log) => {
    const rk = AES.expand(key),
      n = rk.length - 1,
      L = (op, r, s) => log && log.push({ op, r, s: [...s] });
    let s = [...pt];
    L('Input', 0, s);
    s = x4(s, rk[0]);
    L('AddRoundKey', 0, s);
    for (let r = 1; r <= n; r++) {
      s = AES.sub(s);
      L('SubBytes', r, s);
      s = AES.shift(s);
      L('ShiftRows', r, s);
      if (r < n) {
        s = AES.mix(s);
        L('MixColumns', r, s);
      }
      s = x4(s, rk[r]);
      L('AddRoundKey', r, s);
    }
    return s;
  };
  AES.dec = (ct, key) => {
    const rk = AES.expand(key),
      n = rk.length - 1;
    let s = x4(ct, rk[n]);
    for (let r = n - 1; r >= 0; r--) {
      const t = [];
      SR.forEach((i, j) => (t[i] = s[j]));
      s = x4(
        t.map(v => IS[v]),
        rk[r],
      );
      if (r) s = mixc(s, [14, 11, 13, 9]);
    }
    return s;
  };

  // DES
  const D = (CA.des = {}),
    IP = [],
    FP = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) IP.push((r < 4 ? 58 + 2 * r : 57 + 2 * (r - 4)) - 8 * c);
  IP.forEach((v, i) => (FP[v - 1] = i + 1));
  const Ex = [];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) Ex.push(((4 * i + j - 1 + 32) % 32) + 1);
  const Pp = [
    16, 7, 20, 21, 29, 12, 28, 17, 1, 15, 23, 26, 5, 18, 31, 10, 2, 8, 24, 14, 32, 27, 3, 9, 19, 13, 30, 6, 22, 11, 4,
    25,
  ];
  const PC1 = [
      57, 49, 41, 33, 25, 17, 9, 1, 58, 50, 42, 34, 26, 18, 10, 2, 59, 51, 43, 35, 27, 19, 11, 3, 60, 52, 44, 36, 63,
      55, 47, 39, 31, 23, 15, 7, 62, 54, 46, 38, 30, 22, 14, 6, 61, 53, 45, 37, 29, 21, 13, 5, 28, 20, 12, 4,
    ],
    PC2 = [
      14, 17, 11, 24, 1, 5, 3, 28, 15, 6, 21, 10, 23, 19, 12, 4, 26, 8, 16, 7, 27, 20, 13, 2, 41, 52, 31, 37, 47, 55,
      30, 40, 51, 45, 33, 48, 44, 49, 39, 56, 34, 53, 46, 42, 50, 36, 29, 32,
    ];
  const SB = (D.S = [
    'E4D12FB83A6C59070F74E2D1A6CB953841E8D62BFC973A50FC8249175B3EA06D',
    'F18E6B34972DC05A3D47F28EC01A69B50E7BA4D158C6932FD8A13F42B67C05E9',
    'A09E63F51DC7B428D709346A285ECBF1D6498F30B12C5AE71AD069874FE3B52C',
    '7DE3069A1285BC4FD8B56F03472C1AE9A690CB7DF13E52843F06A1D8945BC72E',
    '2C417AB6853FD0E9EB2C47D150FA3986421BAD78F9C5630EB8C71E2D6F09A453',
    'C1AF92680D34E75BAF427C9561DE0B389EF528C3704A1DB6432C95FABE17608D',
    '4B2EF08D3C975A61D0B7491AE35C2F8614BDC37EAF6805926BD814A7950FE23C',
    'D2846FB1A93E50C71FD8A374C56B0E927B419CE206ADF35821E74A8DFC90356B',
  ].map(s => [...s].map(c => parseInt(c, 16))));
  const bits = (D.bits = b => b.flatMap(x => [...Array(8)].map((_, i) => (x >> (7 - i)) & 1))),
    bytes = b => {
      const o = [];
      for (let i = 0; i < b.length; i += 8) o.push(parseInt(b.slice(i, i + 8).join(''), 2));
      return o;
    },
    perm = (b, p) => p.map(i => b[i - 1]);
  D.keys = key => {
    let k = perm(bits(key), PC1),
      c = k.slice(0, 28),
      d = k.slice(28);
    return [1, 1, 2, 2, 2, 2, 2, 2, 1, 2, 2, 2, 2, 2, 2, 1].map(s => {
      c = [...c.slice(s), ...c.slice(0, s)];
      d = [...d.slice(s), ...d.slice(0, s)];
      return perm([...c, ...d], PC2);
    });
  };
  D.f = (r, k) => {
    const x = perm(r, Ex).map((b, i) => b ^ k[i]),
      o = [];
    for (let i = 0; i < 8; i++) {
      const g = x.slice(6 * i, 6 * i + 6),
        v = SB[i][(g[0] * 2 + g[5]) * 16 + g[1] * 8 + g[2] * 4 + g[3] * 2 + g[4]];
      o.push((v >> 3) & 1, (v >> 2) & 1, (v >> 1) & 1, v & 1);
    }
    return perm(o, Pp);
  };
  D.run = (block, key, dec, log) => {
    const ks = D.keys(key);
    if (dec) ks.reverse();
    let b = perm(bits(block), IP),
      l = b.slice(0, 32),
      r = b.slice(32);
    log && log.push({ l, r });
    for (const k of ks) {
      const f = D.f(r, k);
      [l, r] = [r, l.map((v, i) => v ^ f[i])];
      log && log.push({ l, r, k });
    }
    return bytes(perm([...r, ...l], FP));
  };

  // Hashes
  const H = (CA.hash = {}),
    rl = (x, n) => ((x << n) | (x >>> (32 - n))) >>> 0,
    rr = (x, n) => ((x >>> n) | (x << (32 - n))) >>> 0,
    hex = (H.hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join(''));
  H.unhex = s => (s.replace(/[^0-9a-f]/gi, '').match(/../g) || []).map(x => parseInt(x, 16));
  const pad = (m, le) => {
    const p = [...m, 128];
    while (p.length % 64 !== 56) p.push(0);
    const L = m.length * 8,
      w = [(L / 4294967296) | 0, L >>> 0].flatMap(v => [v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]);
    return p.concat(le ? w.reverse() : w);
  };
  const be = (b, i) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0,
    wb = w => w.flatMap(v => [v >>> 24, (v >>> 16) & 255, (v >>> 8) & 255, v & 255]);
  const primes = [];
  for (let n = 2; primes.length < 64; n++) if (primes.every(p => n % p)) primes.push(n);
  const frac = (p, e) => {
    let x = p ** e;
    return Math.floor((x - Math.floor(x)) * 4294967296) >>> 0;
  };
  const K2 = (H.K = primes.map(p => frac(p, 1 / 3)));
  H.IV = primes.slice(0, 8).map(p => frac(p, 0.5));
  H.sha256 = (m, log, iv, plen) => {
    const p = plen === undefined ? pad(m) : m;
    let h = [...(iv || H.IV)];
    for (let o = 0; o < p.length; o += 64) {
      const w = [];
      for (let i = 0; i < 16; i++) w[i] = be(p, o + 4 * i);
      for (let i = 16; i < 64; i++) {
        const a = w[i - 15],
          b = w[i - 2];
        w[i] = (w[i - 16] + (rr(a, 7) ^ rr(a, 18) ^ (a >>> 3)) + w[i - 7] + (rr(b, 17) ^ rr(b, 19) ^ (b >>> 10))) >>> 0;
      }
      let [a, b, c, d, e, f, g, q] = h;
      if (log) log.push({ i: -1, s: [...h], w });
      for (let i = 0; i < 64; i++) {
        const t1 = (q + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K2[i] + w[i]) >>> 0,
          t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) >>> 0;
        q = g;
        g = f;
        f = e;
        e = (d + t1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (t1 + t2) >>> 0;
        if (log) log.push({ i, s: [a, b, c, d, e, f, g, q] });
      }
      h = [a, b, c, d, e, f, g, q].map((v, i) => (v + h[i]) >>> 0);
    }
    return wb(h);
  };
  H.pad = pad;
  H.sha1 = m => {
    const p = pad(m);
    let h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476, 0xc3d2e1f0];
    for (let o = 0; o < p.length; o += 64) {
      const w = [];
      for (let i = 0; i < 80; i++)
        w[i] = i < 16 ? be(p, o + 4 * i) : rl(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
      let [a, b, c, d, e] = h;
      for (let i = 0; i < 80; i++) {
        const [f, k] =
          i < 20
            ? [(b & c) | (~b & d), 0x5a827999]
            : i < 40
              ? [b ^ c ^ d, 0x6ed9eba1]
              : i < 60
                ? [(b & c) | (b & d) | (c & d), 0x8f1bbcdc]
                : [b ^ c ^ d, 0xca62c1d6];
        const t = (rl(a, 5) + (f >>> 0) + e + k + w[i]) >>> 0;
        e = d;
        d = c;
        c = rl(b, 30);
        b = a;
        a = t;
      }
      h = [a, b, c, d, e].map((v, i) => (v + h[i]) >>> 0);
    }
    return wb(h);
  };
  H.md5 = m => {
    const p = pad(m, true),
      s = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
    let h = [0x67452301, 0xefcdab89, 0x98badcfe, 0x10325476];
    for (let o = 0; o < p.length; o += 64) {
      let [a, b, c, d] = h;
      for (let i = 0; i < 64; i++) {
        const r = i >> 4,
          [f, g] =
            r === 0
              ? [(b & c) | (~b & d), i]
              : r === 1
                ? [(d & b) | (~d & c), (5 * i + 1) % 16]
                : r === 2
                  ? [b ^ c ^ d, (3 * i + 5) % 16]
                  : [c ^ (b | ~d), (7 * i) % 16];
        const q = o + 4 * g,
          w = (p[q] | (p[q + 1] << 8) | (p[q + 2] << 16) | (p[q + 3] << 24)) >>> 0,
          k = Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0;
        const t = (a + (f >>> 0) + k + w) >>> 0;
        a = d;
        d = c;
        c = b;
        b = (b + rl(t, s[r * 4 + (i % 4)])) >>> 0;
      }
      h = [h[0] + a, h[1] + b, h[2] + c, h[3] + d].map(v => v >>> 0);
    }
    return h.flatMap(v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, v >>> 24]);
  };
  // Keccak-f[1600] on BigInt lanes
  const M64 = (1n << 64n) - 1n,
    r64 = (x, n) => (n ? ((x << B(n)) | (x >> B(64 - n))) & M64 : x),
    RC = [],
    RO = Array(25).fill(0);
  {
    let l = 1;
    for (let i = 0; i < 24; i++) {
      let c = 0n;
      for (let j = 0; j < 7; j++) {
        if (l & 1) c ^= 1n << B((1 << j) - 1);
        l = (l << 1) ^ (l & 128 ? 0x171 : 0);
      }
      RC.push(c);
    }
    let x = 1,
      y = 0;
    for (let t = 0; t < 24; t++) {
      RO[x + 5 * y] = (((t + 1) * (t + 2)) / 2) % 64;
      [x, y] = [y, (2 * x + 3 * y) % 5];
    }
  }
  const kf = A => {
    for (let n = 0; n < 24; n++) {
      const C = [0, 1, 2, 3, 4].map(x => A[x] ^ A[x + 5] ^ A[x + 10] ^ A[x + 15] ^ A[x + 20]);
      for (let x = 0; x < 5; x++) {
        const d = C[(x + 4) % 5] ^ r64(C[(x + 1) % 5], 1);
        for (let y = 0; y < 25; y += 5) A[x + y] ^= d;
      }
      const b = [];
      for (let x = 0; x < 5; x++)
        for (let y = 0; y < 5; y++) b[y + 5 * ((2 * x + 3 * y) % 5)] = r64(A[x + 5 * y], RO[x + 5 * y]);
      for (let y = 0; y < 25; y += 5)
        for (let x = 0; x < 5; x++) A[x + y] = b[x + y] ^ (~b[((x + 1) % 5) + y] & M64 & b[((x + 2) % 5) + y]);
      A[0] ^= RC[n];
    }
  };
  const sponge = (m, rate, sfx, out) => {
    const A = Array(25).fill(0n),
      p = [...m, sfx];
    while (p.length % rate) p.push(0);
    p[p.length - 1] |= 128;
    for (let o = 0; o < p.length; o += rate) {
      for (let i = 0; i < rate; i++) A[i >> 3] ^= B(p[o + i]) << B(8 * (i % 8));
      kf(A);
    }
    const r = [];
    while (r.length < out) {
      for (let i = 0; i < rate && r.length < out; i++) r.push(Number((A[i >> 3] >> B(8 * (i % 8))) & 255n));
      kf(A);
    }
    return r;
  };
  H.sha3 = m => sponge(m, 136, 6, 32);
  H.shake128 = (m, n) => sponge(m, 168, 31, n);
  H.hmac = (k, m, f = H.sha256) => {
    if (k.length > 64) k = f(k);
    const p = [...k, ...Array(64 - k.length).fill(0)];
    return f([...p.map(x => x ^ 0x5c), ...f([...p.map(x => x ^ 0x36), ...m])]);
  };
  H.pbkdf2 = (pw, salt, it, len = 32) => {
    const o = [];
    for (let b = 1; o.length < len; b++) {
      let u = H.hmac(pw, [...salt, b >>> 24, (b >>> 16) & 255, (b >>> 8) & 255, b & 255]),
        t = [...u];
      for (let i = 1; i < it; i++) {
        u = H.hmac(pw, u);
        t = t.map((v, j) => v ^ u[j]);
      }
      o.push(...t);
    }
    return o.slice(0, len);
  };
  // Length extension: continue SHA-256 from a known digest
  H.extend = (digest, origLen, suffix) => {
    const glue = pad(Array(origLen).fill(0)).slice(origLen),
      h = [];
    for (let i = 0; i < 32; i += 4) h.push(be(digest, i));
    const total = origLen + glue.length + suffix.length,
      tail = pad(Array(total).fill(0)).slice(total);
    return { glue, digest: H.sha256([...suffix, ...tail], null, h, true) };
  };

  CA.chacha = (key, nonce, counter = 0, log) => {
    const L = (b, i) => (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0,
      s = [0x61707865, 0x3320646e, 0x79622d32, 0x6b206574];
    for (let i = 0; i < 32; i += 4) s.push(L(key, i));
    s.push(counter);
    for (let i = 0; i < 12; i += 4) s.push(L(nonce, i));
    const x = [...s],
      q = (a, b, c, d) => {
        x[a] = (x[a] + x[b]) >>> 0;
        x[d] = rl(x[d] ^ x[a], 16);
        x[c] = (x[c] + x[d]) >>> 0;
        x[b] = rl(x[b] ^ x[c], 12);
        x[a] = (x[a] + x[b]) >>> 0;
        x[d] = rl(x[d] ^ x[a], 8);
        x[c] = (x[c] + x[d]) >>> 0;
        x[b] = rl(x[b] ^ x[c], 7);
      };
    log && log.push([...x]);
    for (let i = 0; i < 10; i++) {
      q(0, 4, 8, 12);
      q(1, 5, 9, 13);
      q(2, 6, 10, 14);
      q(3, 7, 11, 15);
      log && log.push([...x]);
      q(0, 5, 10, 15);
      q(1, 6, 11, 12);
      q(2, 7, 8, 13);
      q(3, 4, 9, 14);
      log && log.push([...x]);
    }
    return x.map((v, i) => (v + s[i]) >>> 0).flatMap(v => [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, v >>> 24]);
  };
  CA.chachaXor = (m, key, nonce, c = 1) =>
    m.map((b, i) => {
      if (i % 64 === 0) CA._ks = CA.chacha(key, nonce, c + i / 64);
      return b ^ CA._ks[i % 64];
    });

  // Elliptic curves y² = x³ + ax + b over F_p
  CA.curve = (a, b, p) => {
    a = B(a);
    b = B(b);
    p = B(p);
    const M = x => N.mod(x, p),
      add = (P, Q) => {
        if (!P) return Q;
        if (!Q) return P;
        let l;
        if (P[0] === Q[0]) {
          if (M(P[1] + Q[1]) === 0n) return null;
          l = M((3n * P[0] * P[0] + a) * N.inv(2n * P[1], p));
        } else l = M((Q[1] - P[1]) * N.inv(Q[0] - P[0], p));
        const x = M(l * l - P[0] - Q[0]);
        return [x, M(l * (P[0] - x) - P[1])];
      };
    return {
      a,
      b,
      p,
      add,
      mul: (k, P) => {
        k = B(k);
        let R = null;
        while (k > 0n) {
          if (k & 1n) R = add(R, P);
          P = add(P, P);
          k >>= 1n;
        }
        return R;
      },
      points: () => {
        const o = [];
        for (let x = 0n; x < p; x++)
          for (let y = 0n; y < p; y++) if (M(y * y - x * x * x - a * x - b) === 0n) o.push([x, y]);
        return o;
      },
      on: P => !P || M(P[1] * P[1] - P[0] ** 3n - a * P[0] - b) === 0n,
    };
  };
  CA.P256 = { p: 2n ** 256n - 2n ** 224n + 2n ** 192n + 2n ** 96n - 1n };

  // Shamir secret sharing over F_p
  CA.shamir = {
    split: (s, t, n, p, r) => {
      p = B(p);
      const c = [B(s), ...Array.from({ length: t - 1 }, () => B(1 + Math.floor(r() * (Number(p) - 1))))];
      return {
        coef: c,
        shares: Array.from({ length: n }, (_, i) => [
          B(i + 1),
          c.reduce((a, k, j) => N.mod(a + k * B(i + 1) ** B(j), p), 0n),
        ]),
      };
    },
    join: (sh, p) => {
      p = B(p);
      return sh.reduce((s, [xi, yi], i) => {
        let n = 1n,
          d = 1n;
        sh.forEach(([xj], j) => {
          if (i !== j) {
            n = N.mod(n * -xj, p);
            d = N.mod(d * (xi - xj), p);
          }
        });
        return N.mod(s + yi * n * N.inv(d, p), p);
      }, 0n);
    },
  };

  // Learning with errors, one bit, toy size
  CA.lwe = (r, n = 4, m = 8, q = 97) => {
    const R = () => Math.floor(r() * q),
      s = Array.from({ length: n }, R),
      A = Array.from({ length: m }, () => Array.from({ length: n }, R)),
      e = A.map(() => Math.floor(r() * 3) - 1),
      b = A.map((a, i) => N.mod(a.reduce((t, x, j) => t + x * s[j], 0) + e[i], q));
    return {
      s,
      A,
      e,
      b,
      q,
      enc: bit => {
        const pick = A.map(() => (r() < 0.5 ? 1 : 0)),
          u = s.map((_, j) =>
            N.mod(
              A.reduce((t, a, i) => t + pick[i] * a[j], 0),
              q,
            ),
          ),
          v = N.mod(b.reduce((t, x, i) => t + pick[i] * x, 0) + bit * Math.floor(q / 2), q);
        return { pick, u, v };
      },
      dec: ({ u, v }) => {
        const d = N.mod(v - u.reduce((t, x, j) => t + x * s[j], 0), q);
        return { d, bit: d > q / 4 && d < (3 * q) / 4 ? 1 : 0 };
      },
    };
  };
  // Hamming(7,4)
  CA.ham = {
    enc: d => {
      const [a, b, c, e] = d;
      return [a ^ b ^ e, a ^ c ^ e, a, b ^ c ^ e, b, c, e];
    },
    syn: w => (w[0] ^ w[2] ^ w[4] ^ w[6]) + 2 * (w[1] ^ w[2] ^ w[5] ^ w[6]) + 4 * (w[3] ^ w[4] ^ w[5] ^ w[6]),
    dec: w => {
      const s = CA.ham.syn(w),
        c = [...w];
      if (s) c[s - 1] ^= 1;
      return { s, d: [c[2], c[4], c[5], c[6]] };
    },
  };
  // Lamport one-time signature on a short digest
  CA.lamport = (r, bits = 8) => {
    const rb = () => Array.from({ length: 4 }, () => (r() * 256) | 0),
      h = x => H.sha256(x).slice(0, 4),
      sk = Array.from({ length: bits }, () => [rb(), rb()]);
    return {
      sk,
      pk: sk.map(p => p.map(h)),
      h,
      digest: m => bitsOf(H.sha256(CA.utf8(m)), bits),
      sign: d => d.map((b, i) => sk[i][b]),
    };
  };
  const bitsOf = (b, n) => bits(b).slice(0, n);
  CA.bb84 = (n, eve, r) =>
    Array.from({ length: n }, () => {
      const f = () => (r() < 0.5 ? 1 : 0),
        bit = f(),
        a = f(),
        b = f();
      let sb = bit,
        sa = a,
        e = null;
      if (eve) {
        e = f();
        sb = e === a ? bit : f();
        sa = e;
      }
      const m = b === sa ? sb : f();
      return { bit, a, b, e, eb: eve ? sb : null, m, keep: a === b, err: a === b && m !== bit };
    });

  // A 16-bit teaching SPN (after Heys): four rounds, 4-bit S-boxes. Used for differential and linear cryptanalysis.
  const P = (CA.spn = {
    S: [14, 4, 13, 1, 2, 15, 11, 8, 3, 10, 6, 12, 5, 9, 0, 7],
    P: [0, 4, 8, 12, 1, 5, 9, 13, 2, 6, 10, 14, 3, 7, 11, 15],
  });
  P.IS = [];
  P.S.forEach((v, i) => (P.IS[v] = i));
  P.sub = (x, T = P.S) => (T[x >> 12] << 12) | (T[(x >> 8) & 15] << 8) | (T[(x >> 4) & 15] << 4) | T[x & 15];
  P.per = x => {
    let o = 0;
    for (let i = 0; i < 16; i++) if ((x >> (15 - i)) & 1) o |= 1 << (15 - P.P[i]);
    return o;
  };
  P.keys = r => Array.from({ length: 5 }, () => (r() * 65536) | 0);
  P.enc = (x, k) => {
    for (let i = 0; i < 3; i++) x = P.per(P.sub(x ^ k[i]));
    return P.sub(x ^ k[3]) ^ k[4];
  };
  P.ddt = () => {
    const T = [...Array(16)].map(() => Array(16).fill(0));
    for (let a = 0; a < 16; a++) for (let x = 0; x < 16; x++) T[a][P.S[x] ^ P.S[x ^ a]]++;
    return T;
  };
  const par = x => {
    x ^= x >> 8;
    x ^= x >> 4;
    x ^= x >> 2;
    x ^= x >> 1;
    return x & 1;
  };
  P.lat = () =>
    [...Array(16)].map((_, a) =>
      [...Array(16)].map((_, b) => {
        let c = 0;
        for (let x = 0; x < 16; x++) if (par(x & a) === par(P.S[x] & b)) c++;
        return c - 8;
      }),
    );
  CA.jobs.differential = ({ seed, pairs }) => {
    const r = CA.rng(seed),
      k = P.keys(r),
      C = Array(256).fill(0);
    let used = 0;
    for (let i = 0; i < pairs; i++) {
      const x = (r() * 65536) | 0,
        c = P.enc(x, k),
        d = P.enc(x ^ 0x0b00, k);
      if ((c ^ d) & 0xf0f0) continue;
      used++;
      for (let g = 0; g < 256; g++) {
        const a = g >> 4,
          b = g & 15,
          u = P.IS[((c >> 8) & 15) ^ a] ^ P.IS[((d >> 8) & 15) ^ a],
          v = P.IS[(c & 15) ^ b] ^ P.IS[(d & 15) ^ b];
        if (u === 6 && v === 6) C[g]++;
      }
    }
    const best = C.indexOf(Math.max(...C));
    return { counts: C, best, truth: (((k[4] >> 8) & 15) << 4) | (k[4] & 15), used, pairs };
  };
  CA.jobs.linear = ({ seed, texts }) => {
    const r = CA.rng(seed),
      k = P.keys(r),
      C = Array(256).fill(0);
    for (let i = 0; i < texts; i++) {
      const x = (r() * 65536) | 0,
        c = P.enc(x, k),
        pp = par(x & 0x0b00);
      for (let g = 0; g < 256; g++) {
        const u = P.IS[((c >> 8) & 15) ^ (g >> 4)],
          v = P.IS[(c & 15) ^ (g & 15)];
        if ((pp ^ par(u & 5) ^ par(v & 5)) === 0) C[g]++;
      }
    }
    const b = C.map(x => Math.abs(x - texts / 2) / texts),
      best = b.indexOf(Math.max(...b));
    return { counts: b, best, truth: (((k[4] >> 8) & 15) << 4) | (k[4] & 15), texts };
  };
  // Meet in the middle on double encryption with a 2^12-key toy cipher
  CA.toyBlock = (x, k) => {
    for (let i = 0; i < 4; i++) {
      x = P.per(P.sub(x ^ ((k * 0x9e37 + i * 0x1f35) & 65535)));
    }
    return x ^ ((k * 0x6a5d) & 65535);
  };
  CA.toyInv = (() => {
    const ip = [];
    P.P.forEach((v, i) => (ip[v] = i));
    const iper = y => {
      let o = 0;
      for (let i = 0; i < 16; i++) if ((y >> (15 - i)) & 1) o |= 1 << (15 - ip[i]);
      return o;
    };
    return (y, k) => {
      y ^= (k * 0x6a5d) & 65535;
      for (let i = 3; i >= 0; i--) y = P.sub(iper(y), P.IS) ^ ((k * 0x9e37 + i * 0x1f35) & 65535);
      return y;
    };
  })();
  CA.jobs.mitm = ({ k1, k2 }) => {
    const pts = [0x1234, 0xbeef, 0x0f0f],
      cts = pts.map(p => CA.toyBlock(CA.toyBlock(p, k1), k2)),
      T = new Map();
    let ops = 0;
    for (let k = 0; k < 4096; k++) {
      const m = CA.toyBlock(pts[0], k);
      ops++;
      T.has(m) ? T.get(m).push(k) : T.set(m, [k]);
    }
    const cand = [];
    for (let k = 0; k < 4096; k++) {
      ops++;
      for (const a of T.get(CA.toyInv(cts[0], k)) || []) cand.push([a, k]);
    }
    const ok = cand.filter(([a, b]) => pts.every((p, i) => CA.toyBlock(CA.toyBlock(p, a), b) === cts[i]));
    return { cts, cand: cand.length, ok, ops };
  };
});
