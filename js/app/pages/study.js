/* Curriculum, modules and lessons. */
(function () {
  const {
    $,
    $$,
    md,
    inl,
    AZ,
    S,
    stat,
    stats,
    main,
    R,
    esc,
    words,
    page,
    done,
    mdone,
    due,
    app,
    wspec,
    head,
    meter,
    modCards,
  } = CA.kit;

  R.curriculum = () => {
    const tags = [...new Set(CA.lessonList.flatMap(l => l.tags))].sort();
    main().innerHTML =
      head(
        'Curriculum',
        `${CA.lessonList.length} lessons in nine modules. Start at the beginning, or filter for what you need: lessons link to their prerequisites.`,
      ) +
      '<h2 class="sr">Modules</h2>' +
      modCards() +
      `<section class="blk"><h2>Find a lesson</h2><div class="row" style="margin-bottom:14px"><label class="f"><span>Text</span><input type="search" id="lf"></label><label class="f"><span>Topic</span><select id="lt"><option value="">All topics</option>${tags.map(t => `<option>${t}</option>`).join('')}</select></label><label class="f"><span>Status</span><select id="ls"><option value="">Any</option><option value="0">Not finished</option><option value="1">Finished</option><option value="2">Bookmarked</option></select></label></div><div id="ll"></div></section>`;
    const go = () => {
      const q = $('#lf').value.toLowerCase(),
        t = $('#lt').value,
        s = $('#ls').value;
      const r = CA.lessonList.filter(
        l =>
          (!q || (l.title + ' ' + l.tags).toLowerCase().includes(q)) &&
          (!t || l.tags.includes(t)) &&
          (s === '' || (s === '2' ? S.s.marks.includes(l.id) : !!done(l.id) === (s === '1'))),
      );
      $('#ll').innerHTML = lessonList(r) || '<p>No lesson matches those filters.</p>';
    };
    ['lf', 'lt', 'ls'].forEach(i => ($('#' + i).oninput = go));
    go();
  };
  const lessonList = r =>
    r.length
      ? `<div class="list">${r.map(l => `<a href="#lesson-${l.id}"><i>${done(l.id) ? '✓' : '○'}</i><span>${l.title}</span><small>${l.m.n} · ${l.mins} min</small></a>`).join('')}</div>`
      : '';
  R.module = id => {
    const m = CA.modules.find(x => x.id === id);
    if (!m) return R.curriculum();
    main().innerHTML =
      head(`Module ${m.n}. ${m.title}`, m.intro || m.blurb) +
      meter((mdone(m) / m.lessons.length) * 100) +
      `<div style="margin-top:20px">${lessonList(m.lessons)}</div>`;
  };
  const SEC = [
    ['concept', 'The concept'],
    ['why', 'Why it exists'],
    ['how', 'How it works'],
    ['watch', 'Watch it happen'],
    ['try', 'Try it yourself'],
    ['break', 'Break it'],
    ['deep', 'In depth'],
    ['world', 'Real world'],
    ['test', 'Test yourself'],
    ['mission', 'Mission'],
    ['further', 'Further'],
  ];
  R.lesson = id => {
    const L = CA.lessonById[id];
    if (!L) return R.curriculum();
    S.s.seen[id] = Date.now();
    S.save();
    const i = CA.lessonList.indexOf(L),
      nx = CA.lessonList[i + 1],
      pv = CA.lessonList[i - 1],
      secs = SEC.filter(s => L.sec[s[0]]),
      mk = S.s.marks.includes(id);
    main().innerHTML = `<article class="doc"><header class="lh"><div><p class="meta"><a href="#module-${L.m.id}">Module ${L.m.n}: ${L.m.title}</a> · ${L.mins} min</p><h1>${L.title}</h1></div><div>${done(id) ? '<span class="stamp">Completed</span>' : ''}<button class="b s ${mk ? 'on' : ''}" id="bm" aria-pressed="${mk}">${mk ? 'Bookmarked' : 'Bookmark'}</button></div></header><nav class="rail" aria-label="Sections">${secs.map(s => `<a href="#" data-s="${s[0]}">${s[1]}</a>`).join('')}</nav>${secs.map(([k, t]) => `<section class="sec" id="s-${k}"><h2>${t}</h2>${k === 'test' ? '<div id="qz"></div>' : k === 'mission' ? '<div id="tk"></div>' : md(L.sec[k])}</section>`).join('')}<section class="sec"><h2>Your notes</h2><textarea class="nb" id="nt" rows="4" aria-label="Notes on this lesson" placeholder="Saved on this device as you type">${esc(S.s.notes[id] || '')}</textarea></section><div class="end">${pv ? `<a class="b" href="#lesson-${pv.id}">← ${pv.title}</a>` : '<span></span>'}<button class="b ${done(id) ? 'on' : 'p'}" id="dn">${done(id) ? 'Completed' : 'Mark complete, 40 XP'}</button>${nx ? `<a class="b" href="#lesson-${nx.id}">${nx.title} →</a>` : '<a class="b" href="#exam">Final examination →</a>'}</div></article>`;
    L.quiz.forEach((q, j) => $('#qz').append(quizEl(q, j)));
    if (L.task && $('#tk')) task($('#tk'), L.task);
    $$('.rail a').forEach(
      a =>
        (a.onclick = e => {
          e.preventDefault();
          $('#s-' + a.dataset.s).scrollIntoView({ behavior: 'smooth' });
        }),
    );
    const io = new IntersectionObserver(
      es =>
        es.forEach(e => {
          if (e.isIntersecting) {
            $$('.rail a').forEach(a => a.classList.toggle('on', 's-' + a.dataset.s === e.target.id));
            const o = $('.rail a.on'),
              r = $('.rail');
            if (o) r.scrollLeft = o.offsetLeft - r.clientWidth / 2 + o.clientWidth / 2;
          }
        }),
      { rootMargin: '-20% 0px -70% 0px' },
    );
    $$('.sec').forEach(s => io.observe(s));
    $('#nt').oninput = e => {
      S.s.notes[id] = e.target.value;
      S.save();
    };
    $('#bm').onclick = e => {
      const m = S.s.marks,
        x = m.indexOf(id);
      x < 0 ? m.push(id) : m.splice(x, 1);
      S.save();
      e.target.textContent = x < 0 ? 'Bookmarked' : 'Bookmark';
      e.target.classList.toggle('on', x < 0);
      e.target.setAttribute('aria-pressed', x < 0);
    };
    $('#dn').onclick = e => {
      S.lesson(id);
      e.target.textContent = 'Completed';
      e.target.className = 'b on';
    };
  };
  const quizEl = (CA.quizEl = (q, j, cb) => {
    const d = document.createElement('div');
    d.className = 'quiz';
    const r = CA.rng(q.id + (cb ? CA.fresh() : '')),
      opts = CA.shuffle(q.o, r),
      L = CA.lessonById[q.lesson];
    d.innerHTML = `<p>${j !== undefined ? j + 1 + '. ' : ''}${inl(q.q)}</p>${q.a ? `<div class="row"><label class="f"><span class="sr">Answer</span><input type="text" autocomplete="off"></label><button class="b s">Check</button></div>` : opts.map(o => `<button class="opt">${inl(o[0])}</button>`).join('')}<div class="exp" aria-live="polite"></div>`;
    let over = false;
    const fin = (ok, given) => {
      if (over) return;
      const right = q.a ? q.a[0] : q.o.find(o => o[1])[0];
      if (!d.dataset.t) {
        d.dataset.t = 1;
        S.quiz(q.id, ok, { q: q.q, given, right, lesson: q.lesson });
        cb && cb(ok);
      }
      if (ok || !q.a || cb) over = true;
      $('.exp', d).innerHTML =
        `<b>${ok ? 'Correct.' : q.a && !over ? 'Not yet. Try again.' : 'Not quite. The answer is ' + inl(right) + '.'}</b> ${over && q.e ? inl(q.e) : ''}${cb && L ? ` <a href="#lesson-${L.id}">${L.title}</a>` : ''}`;
    };
    if (q.a) {
      const go = () => {
        const v = $('input', d).value;
        if (v.trim()) fin(CA.check(v, q.a), v);
      };
      $('button', d).onclick = go;
      $('input', d).onkeydown = e => e.key === 'Enter' && go();
    } else
      $$('.opt', d).forEach(
        (b, i) =>
          (b.onclick = () => {
            if (over) return;
            const ok = !!opts[i][1];
            b.classList.add(ok ? 'y' : 'x');
            $$('.opt', d).forEach((x, k) => {
              x.disabled = true;
              if (opts[k][1]) x.classList.add('y');
            });
            fin(ok, opts[i][0]);
          }),
      );
    return d;
  });
  const task = (el, t) => {
    const key = 'task:' + t.id;
    el.innerHTML =
      md(t.text || '') +
      (t.ct ? `<div class="telegram">${esc(t.ct)}</div>` : '') +
      (t.ans
        ? `<div class="row" style="margin-top:14px"><label class="f w"><span style="color:var(--ink2)">${inl(t.ask)}</span><input type="text" autocomplete="off" style="background:#fbf6ea;color:var(--ink);border-color:#b9a981"></label><button class="b s p">Submit</button>${t.ct ? '<button class="b s" data-c>Copy ciphertext</button>' : ''}${t.hint ? '<button class="b s" data-h>Hint</button>' : ''}<button class="b s" data-r>Show answer</button></div><p data-m aria-live="polite" style="margin-top:12px"></p>`
        : '');
    if (!t.ans) return;
    const m = $('[data-m]', el),
      go = () => {
        const ok = CA.check($('input', el).value, t.ans);
        m.innerHTML = ok ? '<b>Solved.</b> ' + esc(t.ans[0]) : 'Not yet.';
        if (ok && !S.s.quiz[key]) {
          S.s.quiz[key] = { ok: true, n: 1 };
          S.xp(20, 'Field exercise');
        }
      };
    $('.b.p', el).onclick = go;
    $('input', el).onkeydown = e => e.key === 'Enter' && go();
    const c = $('[data-c]', el),
      hh = $('[data-h]', el);
    if (c) c.onclick = () => CA.copy(t.ct, c);
    if (hh) hh.onclick = () => (m.textContent = t.hint);
    $('[data-r]', el).onclick = () => {
      m.innerHTML = 'Answer: <b>' + esc(t.ans[0]) + '</b>';
      S.s.quiz[key] = S.s.quiz[key] || { n: 1, box: 0 };
      S.save();
    };
  };
})();
