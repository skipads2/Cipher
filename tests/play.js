// Plays the site as a visitor would: solves every mission and escape room through the form, takes quizzes and the exam, checks that progress survives a reload.
const { chromium } = require('playwright'),
  path = require('path');
(async () => {
  const b = await chromium.launch(),
    url = 'file://' + path.join(__dirname, '..', 'index.html'),
    bad = [],
    say = [];
  const ok = (c, m) => (c ? say.push(m) : bad.push(m));
  const open = async () => {
    const c = await b.newContext({ viewport: { width: 1200, height: 900 } }),
      p = await c.newPage();
    p.on('pageerror', e => bad.push('script error ' + e.message));
    await p.goto(url);
    await p.evaluate(() => CA.loadLater());
    return p;
  };
  const go = async (p, r) => {
    await p.evaluate(r => {
      location.hash = r;
    }, r);
    await p.waitForTimeout(60);
  };
  await Promise.all([
    (async () => {
      const p = await open(),
        n = await p.evaluate(() => CA.missions.length);
      let s = 0;
      for (let i = 1; i <= n; i++) {
        await go(p, 'mission-' + i);
        const A = await p.evaluate(i => CA.missions.find(m => m.n === i).ans[0], i);
        await p.locator('main textarea, main input[type=text], main input:not([type])').first().fill('WRONG ANSWER');
        await p.getByRole('button', { name: 'Submit' }).click();
        if (await p.evaluate(() => /Solved/.test(document.querySelector('.stamp').textContent)))
          bad.push('mission ' + i + ' takes a wrong answer');
        await p.locator('main textarea, main input').first().fill(A);
        await p.getByRole('button', { name: 'Submit' }).click();
        await p.waitForTimeout(40);
        if (await p.evaluate(() => /Solved/.test(document.querySelector('.stamp').textContent))) s++;
        else bad.push('mission ' + i + ' not accepted');
      }
      ok(s === n, s + ' missions solved');
      await p.reload();
      await go(p, 'campaign');
      ok(new RegExp(n + '/' + n).test(await p.locator('#nav').innerText()), 'progress kept after reload');
    })(),
    (async () => {
      const p = await open(),
        C = await p.evaluate(() => CA.cases.map(c => ({ id: c.id, a: c.steps.map(s => s.ans[0]) })));
      for (const c of C) {
        await go(p, 'case-' + c.id);
        for (const a of c.a) {
          await p.locator('main textarea, main input').last().fill(a);
          await p.getByRole('button', { name: 'Try the lock' }).click();
          await p.waitForTimeout(60);
        }
        ok(/Closed/.test(await p.locator('.stamp').first().innerText()), 'case ' + c.id);
      }
    })(),
    (async () => {
      const p = await open();
      for (const r of ['caesar', 'enigma-rotors', 'rsa', 'nist-pqc']) {
        await go(p, 'lesson-' + r);
        await p.evaluate(() => document.querySelectorAll('details').forEach(d => (d.open = true)));
        const q = await p.locator('#qz button, #qz input').count();
        ok(q > 0, r + ' quiz has ' + q + ' controls');
        await p.locator('#qz button').first().click();
        ok((await p.locator('#qz').innerText()).length > 40, r + ' quiz answers');
      }
    })(),
    (async () => {
      const p = await open();
      const press = async r => {
        await go(p, r);
        const n = await p.locator('main button:visible').count();
        let k = 0;
        for (let i = 0; i < Math.min(n, 60); i++) {
          const x = p.locator('main button:visible').nth(i);
          if (!(await x.count())) break;
          try {
            await x.click({ timeout: 400, force: true });
            k++;
          } catch {}
          if (await p.evaluate(r => location.hash !== '#' + r, r)) await go(p, r);
        }
        say.push(r + ' ' + k + ' buttons pressed');
      };
      for (const r of [
        'daily',
        'agents',
        'attacks',
        'generator',
        'exam',
        'progress',
        'notebook',
        'quiz',
        'enigma',
        'compare',
        'code',
        'revision',
      ])
        if (await p.evaluate(r => CA.PAGES.some(x => x[0] === r) || r === 'exam', r)) await press(r);
        else say.push('no route ' + r);
    })(),
    (async () => {
      const p = await open();
      await go(p, 'exam');
      await p.click('#xs');
      for (let i = 0; i < 18; i++) {
        const a = await p.evaluate(() => {
          const q = document.querySelector('#xb .doc').innerText,
            x = CA.lessonList
              .flatMap(l => l.quiz)
              .find(x =>
                q.replace(/\W/g, '').includes(
                  CA.md(x.q)
                    .replace(/<annotation[\s\S]*?<\/annotation>|<[^>]+>|&\w+;/g, '')
                    .replace(/\W/g, ''),
                ),
              );
          return x ? (x.a ? [x.a].flat()[0] : x.o.findIndex(o => o[1])) : null;
        });
        const B = p.locator('#xb .doc');
        if ((await B.locator('input').count()) && typeof a === 'string') {
          await B.locator('input').fill(a);
          await B.locator('button').first().click();
        } else await B.locator('button').nth(0).click();
        await p.getByRole('button', { name: 'Continue' }).click();
      }
      for (let i = 0; i < 4; i++) {
        await p.fill('#xa', await p.evaluate(i => CA.examOps[i].ans[0], i));
        await p.click('#xg');
        await p.waitForTimeout(80);
      }
      ok(
        /4 of 4 intercepts/.test(await p.locator('#xb').innerText()),
        'exam: ' + (await p.locator('#xb h2').innerText()),
      );
    })(),
  ]);
  console.log(say.join('\n'));
  console.log(bad.length + ' problems');
  bad.slice(0, 40).forEach(x => console.log('  ' + x));
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
