/* Headquarters: the landing page. */
(function () {
  const { $, $$, md, inl, AZ, S, stat, stats, main, R, esc, words, page, done, mdone, due, app, wspec, head, meter } =
    CA.kit;
  R.home = () => {
    const L = CA.lessonList,
      pn = CA.kit.pathNext && CA.kit.pathNext(),
      pl = S.s.placement && CA.modules.find(m => m.id === S.s.placement.start),
      next = (pn && pn.lesson) || (pl && pl.lessons.find(l => !done(l.id))) || L.find(l => !done(l.id)) || L[0],
      last = Object.entries(S.s.seen).sort((a, b) => b[1] - a[1])[0],
      cont = !pn && last && CA.lessonById[last[0]] && !done(last[0]) ? CA.lessonById[last[0]] : next,
      st = S.streak(),
      dd = S.s.daily[S.day()];
    main().innerHTML = `<div class="hero"><div class="t"><h1>The Cipher Academy</h1><p>Every message hides a story. Every cipher has a weakness.</p><div class="row"><a class="b p" href="#lesson-${cont.id}">${S.s.xp ? 'Continue: ' + cont.title : 'Begin training'}</a>${S.s.xp || S.s.placement || S.s.path ? '<a class="b" href="#campaign">Take a mission</a>' : '<a class="b" href="#placement">Where should I start?</a>'}</div></div><div style="padding:10px 0"><svg viewBox="-30 -30 460 460" class="wheel" role="img" aria-label="Brass cipher wheel. Drag to turn it."><g id="hw">${CA.wheelSVG(AZ, 0)}</g></svg></div></div><div class="telegram scan" style="margin:-1px calc(-1*clamp(16px,3.6vw,52px)) 0;padding:18px clamp(24px,4vw,56px)"><span id="ht"></span></div>
    <section class="blk"><div class="two"><div><h2>Today</h2><div class="list"><a href="#daily"><i>${dd ? '✓' : '○'}</i>Daily cipher<small>${dd ? 'solved' : '30 XP'}</small></a><a href="#revision"><i>${due().length ? '○' : '✓'}</i>Revision<small>${due().length} due</small></a><a href="#lesson-${next.id}"><i>○</i>${next.title}<small>${pn ? pn.path.title : next.mins + ' min'}</small></a>${pn || S.s.path ? '' : '<a href="#paths"><i>○</i>Choose a guided path<small>6 paths</small></a>'}<a href="#mission-${(CA.missions.find(m => !(S.s.missions[m.n] || {}).solved) || CA.missions[0]).n}"><i>○</i>Next mission<small>campaign</small></a></div></div><div><h2>Your record</h2>${stats(stat('Rank', S.rank().name), stat('Streak', st + (st === 1 ? ' day' : ' days')), stat('Accuracy', S.s.total ? Math.round((S.s.right / S.s.total) * 100) + '%' : '–'))}<p style="margin-top:16px">${S.rank().next ? `${S.rank().next[0] - S.s.xp} XP to ${S.rank().next[1]}.` : 'The highest rank.'} <a href="#progress">Full record</a></p></div></div></section>
    ${CA.kit.homeExtras ? CA.kit.homeExtras() : ''}
    <section class="blk"><h2>Nine modules</h2>${modCards()}</section>
    <section class="blk"><h2>Or follow your curiosity</h2><div class="cards">${[
      [
        'lesson-vigenere',
        'How the unbreakable cipher broke',
        'Three centuries of confidence in Vigenère, ended by a repeated word.',
      ],
      ['enigma', 'Sit down at an Enigma', 'Set the rotors, press a key and follow the current.'],
      ['unsolved', 'Try what nobody has solved', 'Kryptos, Voynich, Dorabella and others, with instruments attached.'],
      ['escape', 'Open a case file', 'Puzzles in sequence. Each one you solve unlocks more of the story.'],
    ]
      .map(c => `<a class="card" href="#${c[0]}"><h3>${c[1]}</h3><p>${c[2]}</p></a>`)
      .join('')}</div></section>`;
    CA.kit.homeBind && CA.kit.homeBind();
    let rot = 7,
      drag = null;
    const T = 'EVERY MESSAGE HIDES A STORY. EVERY CIPHER HAS A WEAKNESS.',
      ct = CA.enc('caesar', T, { shift: 7 }),
      g = $('#hw [data-rot]');
    const dec = k => CA.dec('caesar', ct, { shift: k });
    const upd = () => {
      const k = CA.mod26(Math.round(rot));
      g.style.transform = `rotate(${(-rot / 26) * 360}deg)`;
      $('#ht').textContent = dec(k);
    };
    const an = !matchMedia('(prefers-reduced-motion:reduce)').matches;
    rot = an ? 0 : 7;
    g.style.transition = 'none';
    upd();
    if (an) {
      let i = 0;
      const t = setInterval(() => {
        if (drag || !g.isConnected || ++i > 70) return clearInterval(t);
        rot = 7 * (1 - Math.pow(1 - i / 70, 3));
        upd();
      }, 30);
    }
    const sv = $('.wheel'),
      ang = e => {
        const b = sv.getBoundingClientRect();
        return (Math.atan2(e.clientY - b.top - b.height / 2, e.clientX - b.left - b.width / 2) / 6.28319) * 26;
      };
    sv.onpointerdown = e => {
      drag = [ang(e), rot];
      sv.setPointerCapture(e.pointerId);
    };
    sv.onpointermove = e => {
      if (drag) {
        rot = drag[1] - (ang(e) - drag[0]);
        upd();
      }
    };
    sv.onpointerup = () => {
      if (drag) {
        rot = Math.round(rot);
        drag = null;
        upd();
      }
    };
  };
  const modCards = () =>
    `<div class="cards">${CA.modules
      .map(m => {
        const d = mdone(m),
          n = m.lessons.length;
        return `<a class="card ${d === n ? 'done' : ''}" href="#module-${m.id}">${d === n ? '<span class="stamp">Filed</span>' : ''}<h3>${m.n}. ${m.title}</h3><p>${m.blurb}</p><span class="k"><span>${d} of ${n} lessons</span></span>${meter((d / n) * 100)}</a>`;
      })
      .join('')}</div>`;

  CA.kit.modCards = modCards;
})();
