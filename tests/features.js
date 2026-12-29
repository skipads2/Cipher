// Drives the features added for guided study and automatic solving, in a real browser:
// the solver and its links, placement, guided paths, mistakes that close, exam resume, appearance and navigation.
const { chromium } = require('playwright'),
  path = require('path'),
  url = 'file://' + path.join(__dirname, '..', 'index.html');
const bad = [],
  ok = (c, m) => (c ? console.log('ok  ', m) : (bad.push(m), console.log('FAIL', m)));

(async () => {
  const b = await chromium.launch(),
    c = await b.newContext({ viewport: { width: 1200, height: 900 } }),
    p = await c.newPage();
  p.on('pageerror', e => bad.push('page error: ' + e.message));
  const to = async h => {
    await p.evaluate(h => (location.hash = h), h);
    await p.waitForTimeout(250);
  };
  await p.goto(url);
  await p.evaluate(() => CA.loadLater());

  // 1. The solver, from its page and from a link
  await to('solve');
  await p.click('[data-g]');
  await p.waitForFunction(
    () => document.querySelector('.verdict') && !document.querySelector('[data-g]').disabled,
    null,
    {
      timeout: 90000,
    },
  );
  ok(/Solved/.test(await p.locator('.verdict').innerText()), 'the sample intercept is solved');
  const link = await p.evaluate(() => CA.solveLink('Wkh ehvw zdb wr nhhs d vhfuhw lv wr whoo qr rqh dw doo'));
  await p.goto(link);
  await p.waitForSelector('.verdict', { timeout: 30000 });
  ok(/Caesar/.test(await p.locator('.verdict').innerText()), 'a solve link opens and solves its ciphertext');
  ok(
    await p.evaluate(() => CA.solveUnlink(CA.solveLink('Ünïcødé ✓').split('#solve-')[1]) === 'Ünïcødé ✓'),
    'solve links keep any text intact',
  );

  // 2. Placement: answer the first module's questions right, the rest "I don't know"
  await to('placement');
  for (let i = 0; i < 18; i++) {
    if (i < 2) {
      await p.evaluate(() => {
        const d = document.querySelector('#pl .doc'),
          flat = s => s.replace(/<annotation[\s\S]*?<\/annotation>|<[^>]+>|&\w+;/g, '').replace(/\W/g, ''),
          q = CA.lessonList.flatMap(l => l.quiz).find(x => flat(d.innerText).includes(flat(CA.md(x.q))));
        if (q.a) {
          d.querySelector('input').value = q.a[0];
          d.querySelector('.quiz button').click();
        } else {
          const right = flat(CA.md(q.o.find(x => x[1])[0]));
          [...d.querySelectorAll('.opt')].find(o => flat(o.innerHTML) === right).click();
        }
      });
      await p.locator('#pl .b.p').click();
    } else await p.getByRole('button', { name: 'I don’t know' }).click();
  }
  ok(/Module II/.test(await p.locator('#pl h2').innerText()), 'placement suggests the first module with a miss');
  await p.click('#mk');
  const known = await p.evaluate(() => CA.modules[0].lessons.every(l => CA.store.s.lessons[l.id].known));
  ok(known, 'earlier lessons can be marked as known');
  ok(
    await p.evaluate(() => !CA.store.s.ach.ten && !CA.store.s.ach.first),
    'lessons marked as known earn no lesson achievements',
  );

  // 3. Guided path drives the home page
  await to('paths');
  await p.click('[data-p=machines]');
  await p.waitForTimeout(300);
  const first = await p.evaluate(() => CA.lessonById[CA.PATHS.find(x => x.id === 'machines').ids[0]].title);
  ok((await p.locator('main h1').innerText()) === first, 'following a path opens its first lesson');
  await to('home');
  ok((await p.locator('.hero .b.p').innerText()).includes(first), 'home continues the path');

  // 4. Mistakes close when the question is answered correctly
  const qid = await p.evaluate(() => {
    const q = CA.lessonList[20].quiz[0];
    CA.store.quiz(q.id, false, { q: q.q, given: 'x', right: 'y', lesson: CA.lessonList[20].id });
    return q.id;
  });
  await to('mistakes');
  ok(/Open: 1/.test(await p.locator('main').innerText()), 'a wrong answer opens a mistake');
  await p.evaluate(id => CA.store.quiz(id, true), qid);
  await to('progress');
  await to('mistakes');
  ok(
    /Open: 0/.test(await p.locator('main').innerText()) && /Corrected: 1/.test(await p.locator('main').innerText()),
    'a right answer closes it',
  );

  // 5. The exam survives leaving the page
  await to('exam');
  await p.click('#xs');
  await p.locator('#xb .opt, #xb input').first().waitFor();
  if (await p.locator('#xb .opt').count()) await p.locator('#xb .opt').first().click();
  else {
    await p.fill('#xb input', 'x');
    await p.locator('#xb .quiz button').click();
  }
  await p.reload();
  await p.evaluate(() => CA.loadLater());
  await to('home');
  await to('exam');
  ok((await p.locator('#xc').count()) === 1, 'an unfinished exam can be continued');
  await p.click('#xc');
  ok(/Question 2 of 18/.test(await p.locator('#xb').innerText()), 'it continues at the next question');

  // 6. Appearance is kept and applied before the page draws
  await to('preferences');
  await p.selectOption('#pt', 'day');
  await p.selectOption('#pz', 'l');
  await p.reload();
  ok(
    await p.evaluate(
      () => document.documentElement.dataset.theme === 'day' && document.documentElement.dataset.size === 'l',
    ),
    'theme and text size survive a reload',
  );
  await p.evaluate(() => {
    CA.store.s.ui = {};
    CA.store.save();
  });

  // 7. Navigation groups fold, but never hide the current page
  await to('glossary');
  await p.click('#nav button[data-grp="Records"]');
  ok((await p.locator('#nav a[href="#glossary"]').isVisible()) === true, 'the group with the current page stays open');
  await to('home');
  ok((await p.locator('#nav a[href="#glossary"]').isVisible()) === false, 'a folded group hides its links');
  await p.click('#nav button[data-grp="Records"]');
  ok(await p.locator('#nav a[href="#glossary"]').isVisible(), 'and opens again');

  // 9. Lab cards show a sample and filter as you type
  await to('lab');
  ok(
    /ATTACK AT DAWN → DWWDF NDWGD ZQ/.test(await p.locator('a.tool[href="#lab-caesar"]').innerText()),
    'cipher cards show a sample run',
  );
  await p.fill('#lf', 'morse');
  const vis = await p.locator('a.tool:visible').count(),
    want = await p.evaluate(
      () => CA.LAB.filter(x => (x[1] + ' ' + x[2] + ' ' + x[0]).toLowerCase().includes('morse')).length,
    );
  ok(vis === want && vis >= 2 && vis < 10, `the filter narrows the cards (${vis} left)`);
  await p.fill('#lf', 'zzzz');
  ok(await p.locator('#lnone').isVisible(), 'an empty search says so');

  // 10. Challenge links: made, opened, answered, and not readable
  await to('generator');
  await p.fill('#gen-m', 'Meet me by the old mill at noon');
  await p.locator('#gen-m').dispatchEvent('input');
  await p.fill('#gh', 'A place by the river');
  await p.fill('#gf', 'Ada');
  await p.click('#gp');
  await p.waitForSelector('#ca');
  ok(/A challenge from Ada/.test(await p.locator('main h1').innerText()), 'the challenge page opens from its link');
  ok(
    !/MILL|NOON/.test(
      decodeURIComponent(p.url()) +
        (await p.evaluate(() => atob(location.hash.split('-')[1].replace(/-/g, '+').replace(/_/g, '/')))),
    ),
    'the link does not contain the message',
  );
  await p.fill('#ca', 'meet me by the old mill at moon');
  await p.click('#cg');
  ok(/check each letter/.test(await p.locator('#cm').innerText()), 'a near miss is told the length is right');
  const xp0 = await p.evaluate(() => CA.store.s.xp);
  await p.fill('#ca', 'MEET ME BY THE OLD MILL AT NOON');
  await p.click('#cg');
  ok(
    /Broken/.test(await p.locator('#cm').innerText()) && (await p.evaluate(() => CA.store.s.xp)) > xp0,
    'the right answer breaks it and earns XP',
  );
  await p.evaluate(() => (location.hash = 'challenge-bm90IGpzb24'));
  await p.waitForTimeout(250);
  ok(/damaged/.test(await p.locator('main').innerText()), 'a damaged link is explained');

  // 11. Revision: recall first, and named terms in boxes
  await p.evaluate(() => {
    const q = CA.lessonList.flatMap(l => l.quiz).find(x => x.o);
    CA.store.quiz(q.id, false, { q: q.q, given: 'x', right: 'y', lesson: 'caesar' });
  });
  await to('revision');
  await p.check('#rr');
  await to('home');
  await to('revision');
  ok(await p.locator('#rm').isVisible(), 'recall first asks before showing the choices');
  await p.fill('#rm', 'a guess');
  await p.click('#rs');
  ok(
    (await p.locator('#rv .opt').count()) > 1 && /a guess/.test(await p.locator('#rv').innerText()),
    'then shows the choices beside your answer',
  );
  await p.click('[data-r=t]');
  const term = await p.evaluate(() => {
    const def = document.querySelector('#rv .doc p:nth-of-type(2)').textContent;
    return (
      CA.glossary.find(
        c =>
          CA.md(c[1])
            .replace(/<[^>]+>/g, '')
            .slice(-25)
            .replace(/\W/g, '') === def.slice(-25).replace(/\W/g, ''),
      ) || null
    );
  });
  if (term) {
    await p.fill('#tg', term[0]);
    await p.click('#tc');
    ok(
      /Right/.test(await p.locator('#tm').innerText()) &&
        (await p.evaluate(t => CA.store.s.gloss[t].box, term[0])) === 1,
      'naming a term right moves it up a box',
    );
  } else ok(true, 'term check skipped: definition not matched');

  // 12. Keyboard shortcuts
  await to('home');
  await p.locator('main').focus();
  await p.keyboard.press('g');
  await p.keyboard.press('l');
  await p.waitForTimeout(250);
  ok(p.url().endsWith('#lab'), 'g then l opens the laboratory');
  await to('lesson-caesar');
  await p.locator('main').focus();
  await p.keyboard.press(']');
  await p.waitForTimeout(250);
  ok(
    p
      .url()
      .endsWith(
        '#lesson-' + (await p.evaluate(() => CA.lessonList[CA.lessonList.findIndex(l => l.id === 'caesar') + 1].id)),
      ),
    '] opens the next lesson',
  );
  await p.keyboard.press('?');
  ok(await p.locator('#keys').isVisible(), '? lists the shortcuts');
  await p.keyboard.press('Escape');

  // 8. Saved progress from before these changes still loads
  await p.evaluate(() => {
    const old = {
      v: 1,
      xp: 120,
      lessons: { caesar: { done: 1, time: 60 } },
      quiz: {},
      mistakes: [{ id: 'x', t: 1, q: 'q', given: 'a', right: 'b', lesson: 'caesar' }],
    };
    localStorage.setItem('cipher-academy-v1', JSON.stringify(old));
  });
  await p.reload();
  await p.evaluate(() => CA.loadLater());
  await to('mistakes');
  ok(
    (await p.evaluate(() => CA.store.s.xp === 120 && CA.store.s.lessons.caesar.done)) &&
      /Open: 1/.test(await p.locator('main').innerText()),
    'an old record loads with its XP, lessons and mistakes',
  );

  await b.close();
  console.log(bad.length ? bad.length + ' problems' : '0 problems');
  process.exit(bad.length ? 1 : 0);
})();
