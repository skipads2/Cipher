const CA = require('./load.js')(),
  test = require('node:test'),
  A = require('node:assert'),
  eq = A.strictEqual,
  c = require('node:crypto'),
  N = CA.nt,
  H = CA.hash,
  hx = b => Buffer.from(b).toString('hex');
const R = CA.rng(4),
  rb = n => Array.from({ length: n }, () => (R() * 256) | 0);
test('hashes vs node', () => {
  for (const n of [0, 1, 55, 56, 64, 119, 135, 136, 200]) {
    const m = rb(n),
      g = a => c.createHash(a).update(Buffer.from(m)).digest('hex');
    eq(hx(H.sha256(m)), g('sha256'));
    eq(hx(H.sha1(m)), g('sha1'));
    eq(hx(H.md5(m)), g('md5'));
    eq(hx(H.sha3(m)), g('sha3-256'));
    const k = rb(n);
    eq(hx(H.hmac(k, m)), c.createHmac('sha256', Buffer.from(k)).update(Buffer.from(m)).digest('hex'));
  }
});
test('pbkdf2', () =>
  eq(hx(H.pbkdf2(CA.utf8('pw'), CA.utf8('salt'), 20)), c.pbkdf2Sync('pw', 'salt', 20, 32, 'sha256').toString('hex')));
test('length extension', () => {
  const k = CA.utf8('secret-key!'),
    m = CA.utf8('amount=10'),
    t = H.sha256([...k, ...m]),
    s = CA.utf8('&amount=9999'),
    x = H.extend(t, k.length + m.length, s);
  eq(hx(x.digest), hx(H.sha256([...k, ...m, ...x.glue, ...s])));
});
test('AES', () => {
  for (const n of [16, 24, 32]) {
    const k = rb(n),
      p = rb(16),
      e = c.createCipheriv(`aes-${n * 8}-ecb`, Buffer.from(k), null);
    e.setAutoPadding(false);
    const ct = CA.aes.enc(p, k);
    eq(hx(ct), e.update(Buffer.from(p)).toString('hex'));
    eq(hx(CA.aes.dec(ct, k)), hx(p));
  }
});
test('DES', () => {
  const D = CA.des;
  eq(hx(D.run(H.unhex('0123456789ABCDEF'), H.unhex('133457799BBCDFF1'))), '85e813540f0ab405');
  for (let i = 0; i < 40; i++) {
    const k = rb(8),
      p = rb(8),
      e = c.createCipheriv('des-ede3-ecb', Buffer.from([...k, ...k, ...k]), null);
    e.setAutoPadding(false);
    const ct = D.run(p, k);
    eq(hx(ct), e.update(Buffer.from(p)).toString('hex'));
    eq(hx(D.run(ct, k, true)), hx(p));
  }
});
test('ChaCha20', () => {
  const k = rb(32),
    n = rb(12),
    p = rb(150),
    iv = Buffer.from([1, 0, 0, 0, ...n]);
  eq(
    hx(CA.chachaXor(p, k, n, 1)),
    c.createCipheriv('chacha20', Buffer.from(k), iv).update(Buffer.from(p)).toString('hex'),
  );
});
test('number theory', () => {
  eq(N.inv(17, 3120), 2753n);
  eq(N.phi(3233), 3120n);
  eq(N.crt([2n, 3n, 2n], [3n, 5n, 7n]), 23n);
  eq(N.bsgs(5, 8, 23).x, 6n);
  eq(N.isPrime(561), false);
  eq(N.isPrime(2n ** 127n - 1n), true);
  eq(8051n % N.pollard(8051).f, 0n);
  const e = N.egcd(240, 46);
  eq(e.g, 2);
  eq(240 * e.x + 46 * e.y, 2);
});
test('curve', () => {
  const E = CA.curve(2, 2, 17),
    G = [5n, 1n];
  eq(E.points().length + 1, 19);
  eq(E.mul(19, G), null);
  eq(String(E.mul(9, G)), '7,6');
});
test('shamir', () => {
  const s = CA.shamir.split(1234, 3, 5, 7919, R);
  eq(CA.shamir.join([s.shares[4], s.shares[0], s.shares[2]], 7919), 1234n);
});
test('lwe', () => {
  for (let i = 0; i < 300; i++) {
    const L = CA.lwe(R),
      b = i % 2;
    eq(L.dec(L.enc(b)).bit, b);
  }
});
test('hamming', () => {
  for (let v = 0; v < 16; v++)
    for (let e = 0; e < 7; e++) {
      const d = [v >> 3, (v >> 2) & 1, (v >> 1) & 1, v & 1],
        w = CA.ham.enc(d);
      eq(CA.ham.syn(w), 0);
      w[e] ^= 1;
      eq(CA.ham.dec(w).d.join(), d.join());
    }
});
test('bb84', () => {
  const a = CA.bb84(4000, false, R).filter(q => q.err).length,
    x = CA.bb84(4000, true, R).filter(q => q.keep),
    b = x.filter(q => q.err).length / x.length;
  eq(a, 0);
  A.ok(b > 0.2 && b < 0.3);
});
test('differential attack', () => {
  const r = [1, 2, 3, 4, 5].map(s => CA.jobs.differential({ seed: s, pairs: 5000 }));
  console.log(
    'diff',
    r.map(x => x.best === x.truth),
  );
  A.ok(r.filter(x => x.best === x.truth).length >= 4);
});
test('linear attack', () => {
  const r = [1, 2, 3, 4, 5].map(s => CA.jobs.linear({ seed: s, texts: 30000 }));
  console.log(
    'lin',
    r.map(x => x.best === x.truth),
  );
  A.ok(r.filter(x => x.best === x.truth).length >= 4);
});
test('mitm', () => {
  const r = CA.jobs.mitm({ k1: 1234, k2: 3210 });
  console.log(r.cand, r.ok);
  A.ok(r.ok.some(x => x[0] === 1234 && x[1] === 3210));
});
