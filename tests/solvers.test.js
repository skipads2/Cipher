const CA = require('./load.js')(),
  test = require('node:test'),
  A = require('node:assert'),
  eq = A.strictEqual,
  an = CA.an,
  no = () => {};
const L = CA.clean(
  'It was the custom of the station to send the weather report before dawn, and the clerk who copied it out always began with the same dull words. Nobody thought this dangerous. Yet a patient listener across the water had noticed the habit, and from that small regularity she recovered the whole of the key for the day.',
);
const T = (n, f) =>
  test(n, () => {
    const t = Date.now();
    f();
    console.log(n, Date.now() - t, 'ms');
  });
T('caesar', () => eq(an.caesar(CA.enc('caesar', L, { shift: 9 })).sort((a, b) => b.score - a.score)[0].text, L));
T('affine', () => eq(an.affine(CA.enc('affine', L))[0].text, L));
T('vigenere', () => {
  const r = an.vigenere(CA.enc('vigenere', L, { key: 'BLETCHLEY' }));
  eq(r[0].key, 'BLETCHLEY');
});
T('beaufort', () => eq(an.vigenere(CA.enc('beaufort', L, { key: 'STATION' }), 14, 'beaufort')[0].key, 'STATION'));
for (const m of ['hill', 'anneal', 'genetic'])
  T('mono ' + m, () => {
    const r = CA.jobs.mono({ text: CA.enc('substitution', L), method: m }, no);
    console.log(r.spaced.slice(0, 60));
    A.ok([...r.text].filter((c, i) => c === L[i]).length > L.length * 0.95, r.text);
  });
T('columnar', () => eq(CA.jobs.columnar({ text: CA.enc('columnar', L, { key: 'BRIDGEND' }) }, no).text, L));
T('playfair', () => {
  const r = CA.jobs.playfair({ text: CA.enc('playfair', L) }, no);
  console.log(r.spaced.slice(0, 80), r.score);
  A.ok(r.score > -4.6);
});
T('friedman/kasiski', () => {
  const c = CA.enc('vigenere', L, { key: 'CIPHER' });
  console.log(an.friedman(c), an.kasiski(c).factors);
});
const id = (c, k, s) => an.identify(CA.enc(c, s || L, k)).list[0].name;
T('identify', () => {
  const r = {
    caesar: id('caesar'),
    columnar: id('columnar'),
    sub: id('substitution'),
    vig: id('vigenere'),
    pf: id('playfair'),
    otp: id('runningkey', { key: L.slice(40) + L }),
    adf: id('adfgvx'),
    hom: id('homophonic'),
  };
  console.log(r);
  A.match(r.caesar, /Caesar/);
  A.match(r.columnar, /Transp/);
  A.match(r.sub, /Mono/);
  A.match(r.vig, /Vig/);
  A.match(r.pf, /Playfair/);
});
