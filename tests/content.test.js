// Content integrity: sections, quizzes, links, widgets, tasks, missions, cases, historical transcriptions, console snippets.
const fs = require('fs'),
  path = require('path'),
  vm = require('vm'),
  root = path.join(__dirname, '..');
const el = () =>
  new Proxy(function () {}, {
    get: (t, k) => (k === Symbol.toPrimitive ? () => '' : k === 'length' ? 0 : el()),
    apply: () => el(),
    set: () => true,
  });
const CA = require('./load.js')();
globalThis.window = globalThis;
globalThis.document = el();
globalThis.localStorage = { getItem: () => null, setItem() {} };
globalThis.addEventListener = () => {};
globalThis.location = { hash: '' };
const wn = console.warn;
console.warn = () => {};
globalThis.katex = require(root + '/vendor/katex/katex.min.js');
const html = fs.readFileSync(root + '/index.html', 'utf8');
for (const [, s] of html.matchAll(/<script (?:type="later" data-)?src="(js\/(?:app|content)\/[^"]+)"/g))
  vm.runInThisContext(fs.readFileSync(path.join(root, s), 'utf8'), { filename: s });
let ok = 0;
const bad = [];
const t = (c, m) => (c ? ok++ : bad.push(m)),
  J = JSON.stringify;
const SEC = ['concept', 'why', 'how', 'watch', 'try', 'break', 'world', 'test', 'mission', 'further'];
const ids = new Set(CA.PAGES.map(p => p[0]).concat(['home', 'exam'])),
  res = id => CA.lessonById[id] || ids.has(id) || [...CA.archive, ...CA.unsolved].some(a => a.id === id);
const text = (s, w) => {
  for (const [, id] of s.replace(/~~~[\s\S]*?~~~/g, '').matchAll(/\[\[([\w-]+)/g))
    t(res(id), `${w}: broken link [[${id}]]`);
  for (const [, x] of s.matchAll(/^\{\{([\w-]+)[^}]*\}\}$/gm)) t(CA.widgets[x], `${w}: no widget ${x}`);
  t(!/^.+\{\{\w+[^}]*\}\}|\{\{\w+[^}]*\}\}.+$/m.test(s), `${w}: widget not alone on a line`);
  for (const l of s.split('\n'))
    if (l.startsWith('|')) t(!/\[\[[\w-]+\|/.test(l), `${w}: pipe inside table link: ${l}`);
  let rows = null;
  for (const l of [...s.split('\n'), '']) {
    if (l.startsWith('|')) {
      const n = l
        .slice(1)
        .replace(/\|\s*$/, '')
        .split('|').length;
      if (rows == null) rows = n;
      else t(n === rows, `${w}: table width ${n} vs ${rows}: ${l}`);
    } else rows = null;
  }
  const m = s.replace(/~~~[\s\S]*?~~~/g, '');
  for (const [, d] of m.matchAll(/\$\$([\s\S]+?)\$\$/g)) tex(d, w);
  for (const [, d] of m.replace(/\$\$[\s\S]+?\$\$/g, '').matchAll(/\$([^$]+)\$/g)) tex(d, w);
  t((m.replace(/\$\$/g, '').match(/\$/g) || []).length % 2 === 0, w + ': odd $');
  t((s.match(/‹/g) || []).length === (s.match(/›/g) || []).length, w + ': unbalanced code marks');
};
const tex = (d, w) => {
  try {
    katex.renderToString(d, { throwOnError: true });
    ok++;
  } catch (e) {
    bad.push(`${w}: TeX ${e.message.slice(0, 100)}`);
  }
};
const seen = new Set();
for (const L of CA.lessonList) {
  t(!seen.has(L.id), 'duplicate ' + L.id);
  seen.add(L.id);
  for (const s of SEC) t(L.sec[s] && L.sec[s].length > 5, `${L.id}: section ${s} missing`);
  for (const s of Object.keys(L.sec)) t(s === 'deep' || SEC.includes(s), `${L.id}: odd section ${s}`);
  text(Object.values(L.sec).join('\n\n'), L.id);
  t(L.quiz.length >= 2, L.id + ': few questions');
  for (const q of L.quiz)
    t((q.a || (q.o.filter(o => o[1]).length === 1 && q.o.length > 1)) && q.e, `${L.id}: quiz ${q.q}`);
  t(L.task && L.task.ans && L.task.ans.every(Boolean), L.id + ': no task');
  if (L.task && L.task.ans) t(CA.check(L.task.ans[0], L.task.ans), L.id + ': task answer rejected');
}
t(CA.modules.length === 9, 'modules');
const K = s => (Array.isArray(s) ? CA.dec(s[0], s.ct, s[1]) : 0);
const tools = (T, w) => T.forEach(x => t(CA.widgets[x.split(':')[0]], `${w}: tool ${x}`));
const solve = (o, w) => {
  t(o.hints.length >= 3 || o.hints.length >= 2, w + ' hints');
  tools(o.tools, w);
  if (o.sol) {
    let p = CA.dec(o.sol[0], o.ct, o.sol[1]);
    if (o.sol2) p = CA.dec(o.sol2[0], p, o.sol2[1]);
    if (o.sol[0] === 'playfair') p = p.replace(/X(?=.)/g, m => m);
    t(
      CA.check(p, o.ans) ||
        (o.sol[0] === 'playfair' &&
          CA.check(
            p.replace(/X/g, ''),
            o.ans.map(a => a.replace(/X/g, '')),
          )),
      `${w}: ${p} <> ${o.ans[0]}`,
    );
  }
  if (o.code)
    t(
      CA.check(CA.codes[o.code].dec(o.ct), o.ans.concat(o.ans[0].replace(/K/g, 'C'), o.ans[0].replace(/V/g, 'U'))),
      `${w}: code ${CA.codes[o.code].dec(o.ct)}`,
    );
  t(CA.check(o.ans[0], o.ans), w + ' answer');
};
CA.missions.forEach(m => {
  const w = 'mission ' + m.n;
  solve(m, w);
  text([m.brief, m.debrief, ...m.hints].join('\n\n'), w);
  t(!/undefined|NaN/.test(m.ct + m.brief), w + ' undefined');
});
t(CA.missions.length >= 30, 'missions');
for (const l of [1, 2, 3, 4, 5]) t(CA.missions.filter(m => m.lvl === l).length >= 5, 'level ' + l);
const mi = s => CA.missions.find(m => m.title === s),
  N = CA.nt;
{
  let m = mi('Twelve machines from Berlin');
  t(/^WEATHERREPORTFORTHESTRAITS/.test(CA.enigmaRun(m.enigma, CA.clean(m.ct))), 'enigma mission');
  const r = CA.jobs.bombe(
    {
      cipher: CA.clean(m.ct).slice(0, 22),
      crib: 'WEATHERREPORTFORTHESTRAITS'.slice(0, 22),
      rotors: m.enigma.rotors,
      reflector: 'B',
    },
    () => {},
  );
  t(J(r).includes('LAW'), 'bombe finds LAW: ' + J(r).slice(0, 200));
  m = mi('The random number that was not');
  const [q, r2, h1, s1, h2, s2] = m.ct.match(/= \d+/g).map(x => +x.slice(2)),
    k = N.mod((h1 - h2) * Number(N.inv(N.mod(s1 - s2, q), q)), q);
  t(k === 31 && N.mod((s1 * k - h1) * Number(N.inv(r2, q)), q) === 58, 'ecdsa mission');
  m = mi('Whose public key?');
  t(String(N.pow(N.pow(2, 228, 467), 57, 467)) === m.ans[0], 'dh');
  m = mi('The kingfisher wakes');
  t(Number(N.pow(+m.ct.match(/c = (\d+)/)[1], 8743, 10403)) === 1986, 'rsa mission');
  m = mi('Two of three');
  const [y1, y3] = [219, 122];
  t(
    m.ct.includes('(1, 219)') && m.ct.includes('(3, 122)') && N.mod(y1 - N.mod((y3 - y1) * 126, 251), 251) === 142,
    'shamir mission',
  );
  m = mi('The penguin on the floppy');
  const b = m.ct.split('\n').map(l => l.split('  ')[1]);
  t(b[0] === b[2] && b[2] === b[3] && b[1] === b[4] && b[0] !== b[1], 'ecb mission');
  t(102 ** 3 === 1061208, 'cube');
  m = mi('Three birthday cards');
  const v = m.ct.match(/= (\d+)/g).map(x => BigInt(x.slice(2)));
  t(N.crt([v[1], v[3], v[5]], [v[0], v[2], v[4]]) === 1061208n, 'hastad crt');
  m = mi('What are we looking at?');
  const C = CA.clean(m.ct),
    av = L => [...Array(L).keys()].reduce((a, i) => a + CA.an.ic([...C].filter((_, j) => j % L === i).join('')), 0) / L;
  t(
    [1, 2, 3, 4, 5, 6, 7].every(L => av(8) > av(L) + 0.008),
    'mission period 8 stands out: ' + [1, 2, 3, 4, 5, 6, 7, 8].map(L => av(L).toFixed(3)),
  );
}
CA.cases.forEach(c => {
  text([c.intro, c.end, c.taught].join('\n\n'), c.id);
  c.steps.forEach((s, i) => {
    const w = `${c.id} step ${i + 1}`;
    solve(s, w);
    text([s.text, s.after, ...s.hints].join('\n\n'), w);
    t(!/undefined|NaN/.test((s.ct || '') + s.text), w);
    if (s.enigma) t(CA.check(CA.enigmaRun(s.enigma, CA.clean(s.ct)), s.ans), w + ' enigma');
    if (s.bb)
      t(
        [...s.bb.b].filter((_, j) => s.bb.a[j] === s.bb.r[j]).join('') === s.ans[0],
        w + ' sift ' + [...s.bb.b].filter((_, j) => s.bb.a[j] === s.bb.r[j]).join(''),
      );
    if (s.b64) t(CA.check(CA.dec('rot13', CA.codes.base64.dec(s.ct), {}), s.ans), w);
    if (s.rsa) t(N.pow(+s.ct.match(/c = (\d+)/)[1], 157, 2773) === 1204n, w);
    if (s.pad) {
      const h = s.ct.split('\n\n').map(x => Buffer.from(x, 'hex'));
      t(h[0].map((x, j) => x ^ h[1][j] ^ s.pad[0].charCodeAt(j)).toString() === s.pad[1], w);
    }
  });
});
{
  const { sh, sec } = CA.cases.find(c => c.id === 'meridian').shares;
  t(sec(1, 3) === 187 && sec(1, 2) !== 187 && sec(2, 3) !== 187, 'false share');
}
CA.examOps.forEach((o, i) => {
  tools(o.tools, 'exam');
  text(o.text, 'exam');
  if (i < 3)
    t(
      CA.check(
        CA.dec(['keyword', 'vigenere', 'columnar'][i], o.ct, { key: ['CRIMSON', 'SEXTANT', 'KESTREL'][i] }),
        o.ans,
      ),
      'exam op ' + i,
    );
});
text(CA.examEnd, 'examEnd');
t(N.pow(2790, 2753, 3233) === 65n, 'exam rsa');
CA.archive.forEach(a => {
  text(a.body + '\n\n' + a.see + '\n' + a.line.map(l => l[1]).join('\n'), a.id);
  const s = a.art();
  t(/^<svg[\s\S]*<\/svg>$/.test(s) && !/undefined|NaN/.test(s), a.id + ' art');
});
t(CA.archive.length === 17, 'archive count');
CA.unsolved.forEach(a => {
  text(a.body + '\n\n' + a.see, a.id);
  tools(a.tools, a.id);
});
CA.glossary.forEach(g => {
  t(g.length === 3 && CA.lessonById[g[2]], 'glossary ' + g[0] + ' ' + g[2]);
  text(g[1], 'glossary');
});
CA.formulas.forEach(f => {
  tex(f[1], f[0]);
  text(f[2], f[0]);
});
CA.timeline.forEach(x => text(x[1], 'timeline ' + x[0]));
CA.cipherList.forEach(c => {
  const r = CA.refs[c.id];
  t(r && r.y && r.keys && r.tell && r.weak, 'ref ' + c.id);
  t(CA.lessonById[(r && r.l) || c.id], 'ref lesson ' + c.id);
});
CA.LAB.forEach(l => t(CA.widgets[l[3].split(':')[0]], 'lab ' + l[0]));
const ev = new Set(CA.evolution.map(e => e[0]));
CA.evolution.forEach(e => t(CA.lessonById[e[0]], 'evolution ' + e[0]));
CA.evoLinks.forEach(l => t(ev.has(l[0]) && ev.has(l[1]), 'evolink ' + l));
t(new Set(CA.evolution.map(e => e[2] + ',' + e[3])).size === CA.evolution.length, 'evolution overlap');
{
  const T = CA.texts;
  t(CA.kryptosVig(T.K1, 'PALIMPSEST').startsWith('BETWEENSUBTLESHADING'), 'K1');
  t(
    CA.kryptosVig(T.K2, 'ABSCISSA').startsWith('ITWASTOTALLYINVISIBLE') &&
      CA.kryptosVig(T.K2, 'ABSCISSA').endsWith('LAYERTWO'),
    'K2',
  );
  t(/^SLOWLYDESPARATLY.*ANYTHINGQ$/.test(CA.kryptosK3(T.K3, 192)), 'K3');
  t(T.K4.length === 97, 'K4 length');
  t(T.Z340.join('').length === 340, 'Z340 length');
  const m = {};
  let off = 0;
  for (let i = 0; i < 153; i++) {
    const s = T.Z340[i % 9][(i * 2) % 17];
    (m[s] = m[s] || {})[T.Z340P[i]] = (m[s][T.Z340P[i]] || 0) + 1;
  }
  for (const s in m) {
    const v = Object.values(m[s]).sort((a, b) => b - a);
    off += v.slice(1).reduce((a, b) => a + b, 0);
  }
  t(off <= 5, 'Z340 consistent, misfits ' + off);
  t(CA.bookDec('115 73 24', T.DOI) === 'IHA', 'Beale 2 ' + CA.bookDec('115 73 24', T.DOI));
  t(CA.unsolved.find(u => /pigeon/.test(u.id)).ct.split(' ').length === 27, 'pigeon groups');
}
// console snippets in lessons
{
  const src = [];
  for (const L of CA.lessonList)
    for (const [, c] of Object.values(L.sec)
      .join('\n')
      .matchAll(/~~~\n([\s\S]*?)~~~/g))
      if (/print\(/.test(c)) src.push([L.id, c]);
  for (const [id, c] of src) {
    const o = [];
    try {
      new Function('CA', 'print', c)(CA, (...a) => o.push(a.join(' ')));
      t(o.length && !/undefined|NaN/.test(o.join()), `${id}: snippet output ${o.slice(0, 3)}`);
    } catch (e) {
      bad.push(`${id}: snippet ${e.message}`);
    }
  }
  console.log(src.length + ' console snippets run');
}
console.log(
  `${CA.lessonList.length} lessons (${CA.lessonList.filter(l => l.sec.deep).length} with an in-depth section), ${CA.missions.length} missions, ${CA.cases.length} cases, ${CA.glossary.length} glossary terms`,
);
console.log(`${ok} checks passed, ${bad.length} failed`);
bad.slice(0, 80).forEach(b => console.log('  ✗ ' + b));
process.exit(bad.length ? 1 : 0);
