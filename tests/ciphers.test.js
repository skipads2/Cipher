const CA = require('./load.js')(),
  test = require('node:test'),
  eq = require('node:assert').strictEqual;
const V = [
  // published vectors
  ['caesar', 'ATTACK', { shift: 3 }, 'DWWDFN'],
  ['affine', 'AFFINECIPHER', { a: 5, b: 8 }, 'IHHWVCSWFRCP'],
  ['vigenere', 'ATTACKATDAWN', { key: 'LEMON' }, 'LXFOPVEFRNHR'],
  ['autokey', 'ATTACKATDAWN', { key: 'QUEENLY' }, 'QNXEPVYTWTWP'],
  ['railfence', 'WEAREDISCOVEREDFLEEATONCE', { rails: 3 }, 'WECRLTEERDSOEEFEAOCAIVDEN'],
  ['columnar', 'WEAREDISCOVEREDFLEEATONCE', { key: 'ZEBRAS' }, 'EVLNACDTESEAROFODEECWIREE'],
  ['myszkowski', 'WEAREDISCOVEREDFLEEATONCE', { key: 'TOMATO' }, 'ROFOACDTEDSEEEACWEIVRLENE'],
  ['playfair', 'HIDETHEGOLDINTHETREESTUMP', { key: 'PLAYFAIREXAMPLE' }, 'BMODZBXDNABEKUDMUIXMMOUVIF'],
  ['hill', 'ACT', { key: 'GYBNQKURP' }, 'POH'],
  ['bifid', 'FLEEATONCE', { period: 10 }, 'UAEOLWRINS'],
  ['trifid', 'AIDETOILECIELTAIDERA', { period: 5 }, 'FMJFVOISSUFTFPUFEQQC'],
  ['adfgx', 'ATTACKATONCE', {}, 'FAXDFADDDGDGFFFAFAXAFAFX'],
  [
    'nihilist',
    'DYNAMITEWINTERPALACE',
    { key: 'ZEBRAS', key2: 'RUSSIAN' },
    '37 106 62 36 67 47 86 26 104 53 62 77 27 55 57 66 55 36 54 27',
  ],
  ['fracmorse', 'COME AT ONCE', {}, 'CBIILTMHVVFL'],
  ['chaocipher', 'WELLDONEISBETTERTHANWELLSAID', {}, 'OAHQHCNYNXTSZJRRHJBYHQKSOUJY'],
];
for (const [id, p, k, c] of V) test('vector ' + id, () => eq(CA.enc(id, p, k), c));
const P = 'DEFENDTHEEASTWALLOFTHECASTLEATMIDNIGHTWITHALLYOURMENQ';
for (const c of CA.cipherList)
  test('round trip + trace ' + c.id, () => {
    for (const n of [1, 2, 7, 23, 52]) {
      const p = P.slice(0, n),
        e = CA.enc(c.id, p),
        d = CA.clean(CA.dec(c.id, e));
      if (/playfair|square|hill/.test(c.id))
        eq(CA.clean(d).replace(/[XQ]/g, '').startsWith(p.replace(/[XQ]/g, '')), true, d);
      else eq(d, p);
    }
    const t = c.trace(c.sample, CA.defaults(c.id));
    eq(t.steps.length > 0, true);
    if (!/adfg|playfair/.test(c.id))
      eq(
        t.steps
          .map(s => s.c)
          .join('')
          .replace(/ /g, '')
          .toUpperCase(),
        CA.enc(c.id, c.sample)
          .replace(/[^\w+]/g, '')
          .toUpperCase(),
      );
  });
