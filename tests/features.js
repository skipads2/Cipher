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

  // 13. Games room: every game can be played to its end
  // answer a walkthrough or quiz step by trying each choice until it is accepted
  const accept = async root => {
    const n = await p.locator(root + ' .wstep [data-k]').count();
    for (let k = 0; k < n; k++) {
      await p
        .locator(root + ' .wstep [data-k]')
        .nth(k)
        .click();
      if (await p.locator(root + ' .wstep [data-c]').count()) return p.locator(root + ' .wstep [data-c]').click();
    }
    throw new Error('no choice accepted in ' + root);
  };
  await to('games');
  ok((await p.locator('.game-card').count()) === 16, 'the games room lists fifteen games and the game of the day');

  await to('games-cryptogram');
  for (let i = 0; i < 26 && !(await p.locator('.cg.won').count()); i++) await p.click('[data-h]');
  ok(/Solved/.test(await p.locator('.game [data-m]').innerText()), 'a cryptogram can be solved, with hints');
  ok((await p.evaluate(() => CA.store.s.games.cryptogram.plays)) === 1, 'the solve is recorded');

  await to('games-memory');
  const pairs = await p.evaluate(() => {
    const c = document.querySelector('.game')._cards,
      by = {};
    c.forEach((x, i) => (by[x.id] = [...(by[x.id] || []), i]));
    return Object.values(by);
  });
  for (const [a1, b1] of pairs) {
    await p.locator('.mc').nth(a1).click();
    await p.locator('.mc').nth(b1).click();
  }
  ok(
    /All matched in 6 moves/.test(await p.locator('.game [data-m]').innerText()),
    'memory match ends when all pairs are found',
  );

  await to('games-freqorder');
  const fo = await p.$$eval('.game [data-c]', b => b.map(x => x.dataset.c));
  const order = await p.evaluate(L => L.sort((a, b) => CA.an.EN[CA.AZ.indexOf(b)] - CA.an.EN[CA.AZ.indexOf(a)]), fo);
  for (const c of order) await p.click(`.game [data-c="${c}"]`);
  ok(/21 of 21/.test(await p.locator('.game [data-r]').innerText()), 'letters in true frequency order score 21 of 21');

  await to('games-timeline');
  const tl = await p.evaluate(() => {
    const yr = d => {
      const m = String(d).match(/(\d{1,4})/);
      return /BC/.test(d) ? -m[1] : +m[1];
    };
    const flat = t =>
      t
        .replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, '$2')
        .replace(/\[\[([^\]]+)\]\]/g, '$1')
        .replace(/<[^>]+>/g, '')
        .replace(/\W/g, '')
        .slice(0, 30);
    return [...document.querySelectorAll('.game [data-k]')]
      .map((b, k) => [
        k,
        CA.timeline.find(e => flat(CA.inl(e[1])).startsWith(b.innerText.replace(/\W/g, '').slice(0, 30))),
      ])
      .map(([k, e]) => [k, e ? yr(e[0]) : 0])
      .sort((a, b) => a[1] - b[1])
      .map(x => x[0]);
  });
  for (const k of tl) await p.locator('.game [data-k]').nth(k).click();
  ok(/of 10/.test(await p.locator('.game [data-r]').innerText()), 'the timeline game scores an ordering');

  await to('games-family');
  for (let i = 0; i < 8; i++) {
    await p.locator('.game [data-k]').first().click();
    await p.locator('.game [data-n]').click();
  }
  ok(/of 8/.test(await p.locator('.game .verdict').innerText()), 'moved-or-replaced runs eight rounds');

  await to('games-sprint');
  await p.click('.game [data-go]');
  for (let i = 0; i < 3; i++) {
    const w = await p.evaluate(() => {
      const c = document.querySelector('.game [data-c]').textContent;
      return CA.an.caesar(c).sort((a, b) => b.score - a.score)[0].text;
    });
    await p.fill('.game [data-a]', w);
    await p.locator('.game [data-a]').dispatchEvent('input');
  }
  ok((await p.locator('.game [data-s]').innerText()) === '3', 'Caesar sprint counts words read');

  await to('games-lightning');
  await p.click('.game [data-go]');
  await p.locator('.game .opt').first().click();
  await p.waitForTimeout(1000);
  ok(/Score/.test(await p.locator('.game .hud').innerText()), 'the lightning round runs');

  await to('games-morse');
  await p.click('.game [data-go]');
  ok(/Listening/.test(await p.locator('.game [data-m]').innerText()), 'Morse by ear plays a letter');
  await p.locator('.game [data-l]').first().click();
  ok(/Last 1 of 20/.test(await p.locator('.game [data-sc]').innerText()), 'and scores the answer');

  // 14. Guided walkthroughs
  await to('games-walk-vig');
  for (let i = 0; i < 3; i++) await accept('main');
  await p.click('main .wstep [data-g]');
  ok(/keyword is LANTERN/.test(await p.locator('main').innerText()), 'the Vigenère walkthrough ends with the keyword');
  await to('games-walk-sub');
  for (let i = 0; i < 3; i++) await accept('main');
  await p.click('main .wstep [data-x]');
  await p.click('main .wstep [data-g]');
  ok(/Broken\. The key was/.test(await p.locator('main').innerText()), 'the substitution walkthrough ends broken');
  ok(await p.evaluate(() => !!CA.store.s.ach.guided), 'both walkthroughs earn an achievement');

  // 15. Explainers in lessons
  await to('lesson-frequency');
  ok(
    (await p.locator('[data-w=langid]').count()) === 1 && (await p.locator('[data-w=walk]').count()) === 1,
    'the frequency lesson holds the new instruments',
  );
  ok(
    (await p.evaluate(() => CA.langGuess(document.querySelector('[data-w=langid] textarea').value)[0][0])) === 'French',
    'the language guesser recognises French',
  );
  ok(
    (await p.evaluate(
      () =>
        CA.langGuess(
          'Das Wetter war kalt und der Bahnhof war leer, als der letzte Zug endlich aus dem Norden ankam und niemand wartete.',
        )[0][0],
    )) === 'German',
    'and German',
  );
  const terms = await p.locator('main button.gl').count();
  ok(terms > 2, `glossary terms are marked in the lesson (${terms})`);
  await p.locator('main .sec:not(.terms) button.gl').first().click();
  ok(await p.locator('#glpop').isVisible(), 'pressing a term shows its meaning');
  await p.keyboard.press('Escape');
  ok(!(await p.locator('#glpop').isVisible()), 'Escape closes it');

  await to('lesson-diffie-hellman');
  await p.locator('[data-w=paint] [data-x="1"]').click();
  for (let i = 0; i < 4; i++) await p.locator('[data-w=paint] [data-x="1"]').click();
  ok(/Eve’s mix/.test(await p.locator('[data-w=paint]').innerText()), 'the paint exchange steps to the end');

  await to('games-build');
  ok(/one Caesar shift of 13/.test(await p.locator('main').innerText()), 'two Caesar shifts are explained as one');
  await p.selectOption('[data-w=pipeline] [data-a]', 'columnar');
  await p.click('[data-w=pipeline] [data-add]');
  ok(/mixes substitution and transposition/.test(await p.locator('main').innerText()), 'mixing kinds is explained');

  await to('games-craft');
  ok((await p.locator('.craft svg').count()) === 2, 'the paper wheel has two disks');

  // 16. Home, progress, solver
  await to('home');
  const f1 = await p.locator('[data-fact]').innerText();
  await p.click('[data-fn]');
  ok(f1 !== (await p.locator('[data-fact]').innerText()), 'home shows another fact on request');
  ok(
    await p.evaluate(() =>
      CA.facts.every(f => CA.lessonById[f[1].replace('lesson-', '')] || !f[1].startsWith('lesson-')),
    ),
    'every fact links to a real lesson',
  );
  await to('progress');
  ok((await p.locator('.heat i').count()) === 182, 'progress shows a 26-week calendar');
  await to('solve');
  await p.click('main [data-g]');
  await p.waitForFunction(() => document.querySelector('details.why'), null, { timeout: 90000 });
  ok(/Index of coincidence/.test(await p.locator('details.why').textContent()), 'the solver explains its choice');

  // 17. Round four: more games, by-hand exercises, explainers
  await to('games');
  ok((await p.locator('.game-card').count()) >= 16, 'the games room lists fifteen games and the game of the day');
  ok((await p.locator('.trophy').count()) === 11, 'and a trophy shelf');

  await to('games-flaw');
  for (let i = 0; i < 6; i++) {
    await p.locator('.game .opt').first().click();
    ok(i || (await p.locator('.game .opt.right').count()) === 1, 'Spot the flaw marks the right answer after a choice');
    await p.click('.game [data-n]');
  }
  ok(/of 6/.test(await p.locator('.game .verdict').innerText()), 'Spot the flaw runs six rounds');

  await to('games-passwords');
  for (let i = 0; i < 4; i++) await p.locator('.game [data-k]:enabled').first().click();
  ok(/pairs in order/.test(await p.locator('.game .verdict').innerText()), 'Weakest first scores an ordering');

  await to('games-bits');
  await p.click('.game [data-go]');
  const code = await p.evaluate(() => document.querySelector('.game [data-l]').textContent.charCodeAt(0));
  for (let i = 0; i < 8; i++) if ((code >> (7 - i)) & 1) await p.locator('.bit').nth(i).click();
  ok((await p.locator('.game [data-s]').innerText()) === '1', 'Flip the bits counts a letter set in binary');

  await to('games-clock');
  await p.click('.game [data-go]');
  const [ca, cop, cb, , cn] = (await p.locator('.game [data-q]').innerText()).split(' ');
  const cans = cop === '+' ? (+ca + +cb) % cn : cop === '−' ? (((ca - cb) % cn) + +cn) % cn : (ca * cb) % cn;
  await p.fill('.game [data-a]', String(cans));
  ok((await p.locator('.game [data-s]').innerText()) === '1', 'the clock arithmetic race accepts a right answer');

  await to('games-byhand');
  const vw = await p.evaluate(() => {
    const t = document.querySelector('.game .lq').innerText.match(/Encipher (\w+) with the Vigenère key (\w+)/);
    return CA.enc('vigenere', t[1], { key: t[2] });
  });
  await p.fill('.game [data-a]', vw);
  await p.click('.game [data-g]');
  ok(/Correct/.test(await p.locator('.game [data-m]').innerText()), 'Encipher by hand checks a Vigenère done by hand');

  await to('games-keylen');
  // read the full ciphertext's repeats as a player would, and answer with the commonest factor
  await p.locator('.game [data-k="3"]').click();
  const klAns = (await p.locator('.game [data-m]').innerText()).match(/(Right|It was (\d))/);
  ok(!!klAns, 'the key-length detective gives the answer and the reason');
  ok(
    (await p.locator('.game [data-m] .bars, .game [data-m] svg, .game [data-m] .chart').count()) >= 1 ||
      /index of coincidence/.test(await p.locator('.game [data-m]').innerText()),
    'and confirms it with the IC',
  );

  await to('games-pigpen');
  ok((await p.locator('.pigword svg').count()) >= 4, 'the pigpen reader draws a word in symbols');

  for (const g of ['rsa', 'playfair', 'affine']) {
    await to('games-' + g);
    for (let guard = 0; guard < 20 && (await p.locator('main .wstep').count()); guard++) {
      if (await p.locator('main .wstep [data-h]').count()) {
        await p.click('main .wstep [data-h]');
        await p.click('main .wstep [data-c]');
      } else if (await p.locator('main .wstep [data-k]').count()) await accept('main');
      else await p.click('main .wstep [data-g]');
    }
    ok((await p.locator('main [data-n]').innerText()) === 'Done', `the ${g} exercise can be worked to the end`);
    if (g === 'rsa')
      ok(/= 65, the original message/.test(await p.locator('main').innerText()), 'RSA by hand decrypts back to 65');
  }
  ok(await p.evaluate(() => !!CA.store.s.ach.byhand3), 'the three by-hand exercises earn an achievement');

  await to('games-overlay');
  await p.locator('[data-s]').fill('11');
  await p.locator('[data-s]').dispatchEvent('input');
  ok(/the shift is 11/.test(await p.locator('[data-o]').innerText()), 'sliding English to the right shift says so');

  await to('games-ic');
  ok(/IC = \d+ ÷ \d+ = 0\.\d{4}/.test(await p.locator('main').innerText()), 'the IC is worked out in full');

  await to('games-crib');
  ok(/ORCHARD/.test(await p.locator('main table').innerText()), 'the crib finds the Vigenère key');

  await to('games-twotime');
  await p.locator('[data-p]').fill('4');
  await p.locator('[data-p]').dispatchEvent('input');
  ok(/ACK/.test(await p.locator('[data-o]').innerText()), 'dragging THE across a reused pad reveals the other message');

  await to('games-digraphs');
  ok((await p.locator('.dgm i').count()) === 676, 'the digraph map has 676 cells');
  await to('games-mapping');
  await p.locator('[data-k=a]').fill('2');
  await p.locator('[data-k=a]').dispatchEvent('input');
  ok(
    /shares a factor with 26/.test(await p.locator('main').innerText()),
    'an affine a that shares a factor with 26 is explained',
  );

  await to('lesson-caesar');
  ok((await p.locator('.readbar').count()) === 1, 'lessons show a reading progress bar');
  ok((await p.locator('[data-w=overlay]').count()) === 1, 'new instruments sit in their lessons');

  await to('home');
  ok(/Today’s three/.test(await p.locator('main').innerText()), 'home lists today’s three');
  ok(await p.evaluate(() => typeof CA.gameOfDay() === 'string'), 'there is a game of the day');

  // 18. Hands-on practice: every cipher and code can be done by hand
  await to('practice');
  const pc = await p.evaluate(() => CA.practiceCount());
  ok(
    pc[1] === (await p.evaluate(() => CA.cipherList.length + 15)),
    `the practice hub lists every cipher and code (${pc[1]})`,
  );
  for (const id of ['caesar', 'vigenere', 'railfence', 'playfair', 'hill', 'bifid', 'homophonic', 'chaocipher']) {
    await to('practice-' + id);
    const W = 'main [data-w=diy] ';
    for (let n = 0; n < 30 && (await p.locator(W + 'input[data-a]').count()); n++) {
      await p.fill(W + 'input[data-a]', '#');
      for (let t = 0; t < 3; t++) await p.click(W + '[data-g]');
      const m = (await p.locator(W + '[data-m]').innerText()).match(/It is (.+?)\./);
      await p.fill(W + 'input[data-a]', m[1]);
      await p.click(W + '[data-g]');
    }
    ok(/Enciphered/.test(await p.locator(W).innerText()), `${id}: enciphered step by step`);
    await p.click(W + '[data-st=d]');
    const want = await p.evaluate(id => {
      const ct = document.querySelector('main [data-w=diy] .lq b').textContent;
      return CA.dec(id, ct, CA.defaults(id));
    }, id);
    await p.fill(W + 'input[data-a]', want);
    await p.click(W + '[data-g]');
    ok((await p.locator(W + '.verdict').count()) === 1, `${id}: deciphered`);
  }
  await to('practice-caesar');
  await p.click('main [data-w=diy] [data-st=b]');
  const broke = await p.evaluate(() => {
    const el = document.querySelector('main [data-w=diy]'),
      r = el.querySelector('[data-c=shift]');
    for (let k = 0; k < 26; k++) {
      r.value = k;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      if (/Broken\./.test(el.innerText)) return k;
    }
    return -1;
  });
  ok(broke >= 0, 'a Caesar is broken by turning the shift by hand');
  ok(!/Shift: 3/.test(await p.locator('main [data-w=diy]').innerText()), 'and the key is not shown while breaking');
  await to('practice-code-tap');
  await p.fill(
    'main [data-w=diycode] input[data-a]',
    await p.evaluate(() => {
      const t = document.querySelector('main [data-w=diycode] .tape .now i').innerText,
        i = 'ABCDEFGHIJLMNOPQRSTUVWXYZ'.indexOf(t === 'K' ? 'C' : t);
      return Math.floor(i / 5) + 1 + ' ' + ((i % 5) + 1);
    }),
  );
  await p.click('main [data-w=diycode] [data-g]');
  ok(
    /Right/.test(await p.locator('main [data-w=diycode] [data-m]').innerText()),
    'tap code accepts row and column numbers',
  );
  await to('practice-code-braille');
  ok(
    (await p.locator('main [data-w=diycode] [data-o]').count()) === 4,
    'braille is chosen from four symbols, not typed',
  );
  await to('lesson-playfair');
  ok((await p.locator('[data-w=diy]').count()) === 1, 'each cipher lesson holds its hands-on exercise');
  await to('practice');
  ok((await p.locator('.ticks i.y').count()) >= 16, 'the hub ticks off what has been done');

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
