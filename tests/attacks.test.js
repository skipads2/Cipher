// The automatic solver and the newer attacks. Each case is enciphered here, then solved blind.
const CA = require('./load.js')(),
  test = require('node:test'),
  A = require('node:assert');
const PT =
  'The first duty of a codebreaker is patience. Most messages are dull, most guesses are wrong, and the pattern that matters is usually hidden in the traffic that nobody else could be bothered to read. When the pattern appears it seems obvious, and the long weeks before it are quickly forgotten by everyone except the person who sat through them.';
const SHORT = 'Meet the courier under the station clock at nine and bring the second notebook with you';
const same = (a, b) => CA.clean(a).replace(/J/g, 'I').slice(0, 40) === CA.clean(b).replace(/J/g, 'I').slice(0, 40);
const solve = (name, ct, pt, want = 'solved') =>
  test(name, () => {
    const r = CA.jobs.auto({ text: ct }).best;
    A.ok(r, 'no answer');
    A.strictEqual(r.verdict, want, `${name}: ${r.verdict} ${r.name} ${r.spaced.slice(0, 60)}`);
    if (want === 'solved') A.ok(same(r.text, pt), `${name}: ${r.spaced.slice(0, 60)}`);
  });
for (const [id, k] of [
  ['caesar', { shift: 9 }],
  ['affine', { a: 7, b: 3 }],
  ['railfence', { rails: 4 }],
  ['scytale', { faces: 5 }],
  ['substitution', {}],
  ['columnar', { key: 'GARDENS' }],
  ['vigenere', { key: 'RAVEN' }],
  ['beaufort', { key: 'STATION' }],
  ['autokey', { key: 'QUEENLY' }],
  ['hill', { key: 'GYBNQKURP' }],
  ['bifid', { key: 'LANTERN', period: 7 }],
  ['polybius', { key: 'ZEBRAS' }],
  ['adfgvx', {}],
  ['nihilist', {}],
])
  solve(id, CA.enc(id, ['hill', 'bifid'].includes(id) ? CA.clean(PT) : PT, k), PT);
for (const id of ['caesar', 'vigenere', 'columnar', 'hill', 'autokey'])
  solve(id + ' (short)', CA.enc(id, SHORT, id === 'hill' ? { key: '3 3 2 5' } : {}), SHORT);
solve('morse', CA.codes.morse.enc(SHORT), SHORT);
solve('base64 over Vigenère', CA.codes.base64.enc(CA.enc('vigenere', PT, { key: 'MOON' })), PT);
test('noise is not called solved', () => {
  const r = CA.rng(4),
    noise = Array.from({ length: 200 }, () => CA.AZ[(r() * 26) | 0]).join('');
  A.notStrictEqual(CA.jobs.auto({ text: noise }).best.verdict, 'solved');
});
test('judge holds back below the unicity distance', () => {
  A.strictEqual(CA.an.judge('ATTACKATDAWN', 88).verdict, 'possible');
  A.strictEqual(CA.an.judge(PT, 88).verdict, 'solved');
});
test('enigma from ciphertext alone, six plugs', () => {
  const pt = CA.clean(PT).slice(0, 300),
    ct = CA.enigmaRun(
      { rotors: ['II', 'V', 'III'], rings: 'ADL', pos: 'QEW', reflector: 'B', plugs: 'AT BX CV DG EN HR' },
      pt,
    ),
    r = CA.jobs.enigmaBreak({ text: ct, order: ['II', 'V', 'III'] });
  A.ok([...r.text].filter((c, i) => c === pt[i]).length > pt.length * 0.95, r.text);
});
