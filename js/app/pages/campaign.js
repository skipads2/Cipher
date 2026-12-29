/* Campaign missions and escape-room cases. */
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
    feed,
  } = CA.kit;
  const LV = [
      '',
      'Cadet',
      'Junior Cryptanalyst',
      'Field Cryptanalyst',
      'Senior Cryptanalyst',
      'Cryptographic Researcher',
    ],
    sol = m => (S.s.missions[m.n] || {}).solved,
    open = l => l === 1 || CA.missions.filter(m => m.lvl === l - 1 && sol(m)).length >= 3;
  R.campaign = () => {
    main().innerHTML =
      head(
        'Training campaign',
        `${CA.missions.length} missions in five levels. Solve three at one level to open the next. The story runs from 1911 to the present: read the debriefs.`,
      ) +
      [1, 2, 3, 4, 5]
        .map(l => {
          const M = CA.missions.filter(m => m.lvl === l),
            o = open(l);
          return `<section class="blk"><h2>Level ${l}: ${LV[l]}</h2>${o ? '' : '<p>Solve three missions at the level before to open these. You can still read the briefings.</p>'}<div class="cards">${M.map(m => `<a class="card ${sol(m) ? 'done' : o ? '' : 'lock'}" href="#mission-${m.n}">${sol(m) ? '<span class="stamp">Solved</span>' : ''}<h3>${m.title}</h3><p>${m.tease}</p><span class="k"><span>Mission ${m.n}</span><span>${m.xp} XP</span></span></a>`).join('')}</div></section>`;
        })
        .join('');
  };
  R.mission = n => {
    const m = CA.missions.find(x => x.n == n);
    if (!m) return R.campaign();
    const st = (S.s.missions[m.n] = S.s.missions[m.n] || { hints: 0, tries: 0 }),
      i = CA.missions.indexOf(m),
      nx = CA.missions[i + 1];
    const art = m.art ? m.art() : `<div class="telegram scan">${esc(m.ct)}</div>`;
    main().innerHTML = `<article class="doc"><header class="lh"><div><p class="meta"><a href="#campaign">Campaign</a> · Level ${m.lvl}, ${LV[m.lvl]} · Mission ${m.n} · ${m.xp} XP</p><h1>${m.title}</h1></div><span class="stamp">${sol(m) ? 'Solved' : 'Classified'}</span></header>${md(m.brief)}<h2>The intercept</h2>${art}<p style="margin-top:12px"${m.art ? ' hidden' : ''}><button class="b s" id="cp">Copy intercept</button></p><h2>${inl(m.ask || 'What does it say?')}</h2><div class="row"><label class="f w"><span class="sr">Answer</span><textarea id="an" class="nb" rows="2">${esc(st.draft || '')}</textarea></label><button class="b p" id="go">Submit</button><button class="b" id="hi">Hint ${st.hints} of ${m.hints.length}</button></div><div id="ms" aria-live="polite" style="margin-top:12px"></div><ol id="hl" class="hints"></ol><h2>Workspace</h2><div class="tabs">${m.tools.map((t, j) => `<button class="b s ${j ? '' : 'on'}" data-j="${j}">${toolName(t)}</button>`).join('')}</div><div id="ws"></div><div id="db"></div></article>`;
    const hl = () => {
        $('#hl').innerHTML = m.hints
          .slice(0, st.hints)
          .map(x => `<li>${inl(x)}</li>`)
          .join('');
        $('#hi').textContent = st.hints < m.hints.length ? `Hint (${m.hints.length - st.hints} left)` : 'No more hints';
        $('#hi').disabled = st.hints >= m.hints.length;
      },
      deb = () => {
        $('#db').innerHTML =
          `<h2>Debrief</h2><blockquote><p>${esc(m.shown || m.ans[0])}</p></blockquote>${md(m.debrief)}${nx ? `<p><a class="b p" href="#mission-${nx.n}">Next: ${nx.title}</a></p>` : '<p><a class="b p" href="#exam">Sit the final examination</a></p>'}`;
      },
      ws = j => {
        $('#ws').innerHTML = wspec(m.tools[j]);
        CA.mount($('#ws'));
        if (m.ct) feed($('#ws .app'), m.ct);
      };
    $$('[data-j]').forEach(
      b =>
        (b.onclick = () => {
          $$('[data-j]').forEach(x => x.classList.toggle('on', x === b));
          ws(+b.dataset.j);
        }),
    );
    $('#an').oninput = e => {
      st.draft = e.target.value;
      S.save();
    };
    $('#hi').onclick = () => {
      st.hints++;
      S.save();
      hl();
    };
    $('#cp').onclick = e => CA.copy(m.ct || '', e.target);
    $('#go').onclick = () => {
      const v = $('#an').value;
      if (!v.trim()) return;
      if (CA.check(v, m.ans)) {
        $('#ms').innerHTML = '<b>Confirmed.</b> The answer stands.';
        if (!st.solved) {
          st.solved = Date.now();
          S.s.total++;
          S.s.right++;
          S.xp(Math.max(Math.round(m.xp * 0.4), m.xp - st.hints * Math.round(m.xp * 0.12)), m.title);
          $('.lh .stamp').textContent = 'Solved';
        }
        deb();
        $('#db').scrollIntoView({ behavior: 'smooth' });
      } else {
        st.tries++;
        S.s.total++;
        S.save();
        $('#ms').innerHTML =
          `That is not it.${st.tries > 2 && st.hints < m.hints.length ? ' A hint costs a little XP and saves a lot of time.' : ''}`;
      }
    };
    hl();
    ws(0);
    if (st.solved) deb();
  };
  const toolName = t => {
    const l = CA.LAB.find(x => x[3] === t);
    return l
      ? l[1]
      : {
          ident: 'Identify',
          bombe: 'Bombe',
          enigma: 'Enigma',
          'enigma:full': 'Enigma',
          noself: 'Crib slider',
          clock: 'Clock arithmetic',
          nullc: 'Null-cipher reader',
          matrix: 'Matrix inverse',
          score: 'English score',
          shor: 'Period finder',
          shamir: 'Secret sharing',
          extend: 'Length extension',
          nonce: 'Two-time pad',
          euler: 'Euler',
          congr: 'Congruence solver',
          whitespace: 'Whitespace',
          pigpen: 'Pigpen',
          book: 'Book cipher',
          crt: 'Remainders',
          bits: 'Bits',
        }[t] || (x => (typeof x === 'function' ? x(t.split(':')[1]) : x || t))(CA.widgets[t.split(':')[0]].title);
  };

  R.escape = () => {
    main().innerHTML =
      head(
        'Cryptographic escape room',
        'Each case is a chain of locked documents. The answer to one is evidence for the next. Everything you need has been taught in the curriculum, and every case can be solved from what is on the page.',
      ) +
      `<h2 class="sr">Cases</h2><div class="cards">${CA.cases
        .map(c => {
          const s = S.s.escape[c.id] || { step: 0 };
          return `<a class="card ${s.done ? 'done' : ''}" href="#case-${c.id}">${s.done ? '<span class="stamp">Closed</span>' : ''}<h3>${c.title}</h3><p>${c.blurb}</p><span class="k"><span>${c.diff}</span><span>${s.done ? 'Closed' : `${s.step} of ${c.steps.length} opened`}</span></span></a>`;
        })
        .join('')}</div>`;
  };
  R.case = id => {
    const c = CA.cases.find(x => x.id === id);
    if (!c) return R.escape();
    const s = (S.s.escape[id] = S.s.escape[id] || { step: 0, hints: 0 });
    const draw = foc => {
      main().innerHTML = `<article class="doc"><header class="lh"><div><p class="meta"><a href="#escape">Escape room</a> · ${c.diff} · ${c.setting}</p><h1>${c.title}</h1></div><span class="stamp">${s.done ? 'Closed' : 'Open'}</span></header>${md(c.intro)}${c.steps.map((p, i) => (i > s.step ? '' : `<section class="sec" id="st${i}"><h2>${i + 1}. ${p.title}</h2>${md(p.text)}${p.art ? p.art() : p.ct ? `<div class="telegram ${i === s.step && !s.done ? 'scan' : ''}">${esc(p.ct)}</div>` : ''}${i < s.step || s.done ? `<blockquote><p>${esc(p.shown || p.ans[0])}</p></blockquote>${md(p.after)}` : `<div class="row" style="margin-top:14px"><label class="f w"><span style="color:var(--ink2)">${inl(p.ask)}</span><textarea class="nb" id="ea" rows="2"></textarea></label><button class="b p" id="eg">Try the lock</button><button class="b" id="eh">Hint</button>${p.ct ? '<button class="b" id="ec">Copy</button>' : ''}</div><ol id="el"></ol><p id="em" aria-live="polite"></p><div class="tabs">${p.tools.map((t, j) => `<button class="b s" data-j="${j}">${toolName(t)}</button>`).join('')}</div><div id="ws"></div>`}</section>`)).join('')}${s.done ? `<section class="sec"><h2>Case closed</h2>${md(c.end)}<h3>What the case used</h3>${md(c.taught)}<p><button class="b" id="er">Play again</button></p></section>` : `<p style="margin-top:30px;color:var(--ink2)">${c.steps.length - s.step - 1} sealed document${c.steps.length - s.step === 2 ? '' : 's'} remain.</p>`}</article>`;
      CA.mount(main());
      const er = $('#er');
      if (er)
        er.onclick = () => {
          S.s.escape[id] = { step: 0, hints: 0 };
          S.save();
          R.case(id);
          scrollTo(0, 0);
        };
      if (foc) (s.done ? $$('.sec').pop() : $('#st' + s.step)).scrollIntoView({ behavior: 'smooth' });
      if (s.done) return;
      const p = c.steps[s.step];
      let hn = 0;
      $$('[data-j]').forEach(
        b =>
          (b.onclick = () => {
            $$('[data-j]').forEach(x => x.classList.toggle('on', x === b));
            $('#ws').innerHTML = wspec(p.tools[+b.dataset.j]);
            CA.mount($('#ws'));
            if (p.ct) feed($('#ws .app'), p.ct);
          }),
      );
      $('#eh').onclick = () => {
        if (hn < p.hints.length) {
          $('#el').insertAdjacentHTML('beforeend', `<li>${inl(p.hints[hn++])}</li>`);
          s.hints++;
          S.save();
        }
        if (hn >= p.hints.length) $('#eh').disabled = true;
      };
      if ($('#ec')) $('#ec').onclick = e => CA.copy(p.ct, e.target);
      $('#eg').onclick = () => {
        if (CA.check($('#ea').value, p.ans)) {
          s.step++;
          if (s.step >= c.steps.length) {
            s.done = Date.now();
            s.step = c.steps.length;
            S.save();
            S.xp(Math.max(60, c.xp - s.hints * 8), c.title);
          } else {
            S.save();
            S.xp(15, 'Lock opened');
          }
          draw(true);
        } else $('#em').textContent = 'The lock holds.';
      };
    };
    draw();
  };
  Object.assign(CA.kit, { sol, toolName });
})();
