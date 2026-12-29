// Opens every page in Chromium at two widths. Reports script errors, missing instruments, raw markup and sideways overflow. Needs Playwright.
const { chromium } = require('playwright'),
  path = require('path');
(async () => {
  const b = await chromium.launch(),
    url = 'file://' + path.join(__dirname, '..', 'index.html'),
    only = process.argv[2] && new RegExp(process.argv[2]);
  const run = async (width, part, parts) => {
    const p = await b.newPage({ viewport: { width, height: 900 } }),
      er = [],
      bad = [];
    p.on('pageerror', e => er.push(e.message));
    p.on('console', m => m.type() === 'error' && !/ERR_FILE/.test(m.text()) && er.push(m.text()));
    await p.goto(url);
    await p.evaluate(() => CA.loadLater());
    let routes = await p.evaluate(() => [
      'home',
      'exam',
      ...CA.PAGES.map(x => x[0]),
      ...CA.modules.map(m => 'module-' + m.id),
      ...CA.lessonList.map(l => 'lesson-' + l.id),
      ...CA.LAB.map(l => 'lab-' + l[0]),
      ...CA.missions.map(m => 'mission-' + m.n),
      ...CA.cases.map(c => 'case-' + c.id),
      ...CA.archive.map(a => 'file-' + a.id),
      ...CA.unsolved.map(a => 'unsolved-' + a.id),
      ...CA.PATHS.map(p => 'path-' + p.id),
      ...CA.GAMES.map(g => 'games-' + g[0]),
      'games-walk-sub',
      'games-walk-vig',
      'games-build',
      'games-craft',
      'practice',
      ...CA.cipherList.map(c => 'practice-' + c.id),
      ...Object.keys(CA.codes).map(c => 'practice-code-' + c),
      ...[
        'rsa',
        'playfair',
        'affine',
        'overlay',
        'digraphs',
        'ic',
        'alphabet',
        'mapping',
        'crib',
        'twotime',
        'tap',
      ].map(k => 'games-' + k),
    ]);
    if (only) routes = routes.filter(r => only.test(r));
    routes = routes.filter((_, i) => i % parts === part);
    for (const r of routes) {
      const n = er.length;
      await p.evaluate(r => {
        location.hash = r;
      }, r);
      await p.waitForTimeout(45);
      const q = await p.evaluate(() => {
        const m = document.querySelector('main'),
          T = m.innerText,
          W = innerWidth,
          o = [];
        if (document.documentElement.scrollWidth > W)
          o.push('page overflows by ' + (document.documentElement.scrollWidth - W));
        for (const e of m.querySelectorAll('*')) {
          const b = e.getBoundingClientRect();
          if (
            b.width &&
            b.right > W + 1 &&
            !(() => {
              for (let q = e.parentElement; q; q = q.parentElement)
                if (/auto|scroll/.test(getComputedStyle(q).overflowX) && q.getBoundingClientRect().right <= W + 1)
                  return 1;
            })() &&
            !e.closest('.scroll,pre,.katex-display,svg,.sr,nav,.tabs')
          ) {
            o.push(
              'wide <' +
                e.tagName +
                ' ' +
                (e.className.baseVal ?? e.className) +
                '> ' +
                (e.closest('[data-w]') || { dataset: { w: '' } }).dataset.w,
            );
            break;
          }
        }
        const raw = T.match(/.{0,20}(\[\[|\]\]|\{\{|\}\}|\*\*|undefined| => \(|\bNaN\b|\[object).{0,20}/);
        if (raw) {
          const s = [...m.querySelectorAll('pre,textarea')].map(x => x.textContent).join();
          if (!s.includes(raw[0].trim())) o.push('raw: ' + raw[0]);
        }
        if (/Missing instrument|failed to (start|open)/.test(T)) o.push('instrument failure');
        m.querySelectorAll('.app .bad').forEach(
          x => /error|must|invalid/i.test(x.textContent) && o.push('bad: ' + x.textContent.slice(0, 80)),
        );
        m.querySelectorAll('.katex-error').forEach(x => o.push('tex: ' + x.textContent.slice(0, 60)));
        if (T.length < 60) o.push('almost empty');
        if (m.querySelectorAll('h1').length !== 1) o.push('h1 count');
        m.querySelectorAll('a[href^="#"]').forEach(a => {
          const h = a.getAttribute('href').slice(1);
          if (!window.__ok)
            window.__ok = new Set([
              'home',
              'exam',
              ...CA.PAGES.map(x => x[0]),
              ...CA.lessonList.map(l => 'lesson-' + l.id),
              ...CA.modules.map(m => 'module-' + m.id),
              ...CA.LAB.map(l => 'lab-' + l[0]),
              ...CA.missions.map(m => 'mission-' + m.n),
              ...CA.cases.map(c => 'case-' + c.id),
              ...CA.archive.map(a => 'file-' + a.id),
              ...CA.unsolved.map(a => 'unsolved-' + a.id),
              ...CA.PATHS.map(p => 'path-' + p.id),
              ...CA.GAMES.map(g => 'games-' + g[0]),
              'games-walk-sub',
              'games-walk-vig',
              'games-build',
              'games-craft',
              'practice',
              ...CA.cipherList.map(c => 'practice-' + c.id),
              ...Object.keys(CA.codes).map(c => 'practice-code-' + c),
              ...[
                'rsa',
                'playfair',
                'affine',
                'overlay',
                'digraphs',
                'ic',
                'alphabet',
                'mapping',
                'crib',
                'twotime',
                'tap',
              ].map(k => 'games-' + k),
            ]);
          if (h && !window.__ok.has(h)) o.push('dead link #' + h);
        });
        return [...new Set(o)];
      });
      if (q.length || er.length > n) bad.push(`${width} ${r}: ${[...q, ...er.slice(n)].join(' | ')}`);
    }
    await p.close();
    return [routes.length, bad];
  };
  const R = await Promise.all(
      [
        [1280, 0, 2],
        [1280, 1, 2],
        [390, 0, 2],
        [390, 1, 2],
      ].map(a => run(...a)),
    ),
    bad = R.flatMap(r => r[1]);
  console.log(R.reduce((s, r) => s + r[0], 0) + ' page views, ' + bad.length + ' with problems');
  bad.forEach(x => console.log('  ' + x));
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
