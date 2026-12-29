/* Progress, notebook, mistakes, revision and preferences. */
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
    sol,
  } = CA.kit;
  const FAM = [
    ['Monoalphabetic', ['caesar', 'rot13', 'affine', 'atbash', 'substitution', 'keyword']],
    ['Homophonic', ['homophonic', 'nomenclator']],
    ['Polyalphabetic', ['vigenere', 'autokey', 'beaufort', 'gronsfeld', 'runningkey', 'alberti', 'trithemius']],
    ['Transposition', ['railfence', 'scytale', 'columnar', 'double', 'route', 'myszkowski']],
    ['Digraphic and Hill', ['playfair', 'foursquare', 'twosquare', 'hill']],
    ['Fractionating', ['bifid', 'trifid', 'adfgvx', 'nihilist', 'fracmorse', 'chaocipher']],
    ['Machines', ['enigma-overview', 'enigma-wiring', 'enigma-broken', 'lorenz', 'purple', 'hagelin']],
    ['Modern symmetric', ['des', 'aes', 'modes', 'gcm', 'chacha20']],
    ['Public key', ['rsa', 'diffie-hellman', 'ecc', 'signatures']],
  ];
  R.progress = () => {
    const s = S.s,
      L = CA.lessonList,
      wk = {};
    L.forEach(l =>
      l.quiz.forEach(q => {
        const x = s.quiz[q.id];
        if (x)
          l.tags.forEach(t => {
            wk[t] = wk[t] || [0, 0];
            wk[t][0] += x.n;
            wk[t][1] += x.ok ? 1 : 0;
          });
      }),
    );
    const mk = {};
    s.mistakes.forEach(m => {
      const l = CA.lessonById[m.lesson];
      l && l.tags.forEach(t => (mk[t] = (mk[t] || 0) + 1));
    });
    const weak = Object.entries(mk)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5),
      mins = Math.round(Object.values(s.days).reduce((a, b) => a + b, 0)),
      days = [...Array(28).keys()].map(i => {
        const d = new Date();
        d.setDate(d.getDate() - 27 + i);
        return S.day(d);
      });
    main().innerHTML =
      head('Progress') +
      stats(
        stat('Rank', S.rank().name, 'gold'),
        stat('XP', s.xp),
        stat('Lessons', `${L.filter(l => done(l.id)).length} of ${L.length}`),
        stat('Modules', CA.modules.filter(m => mdone(m) === m.lessons.length).length + ' of 9'),
        stat('Missions', `${CA.missions.filter(sol).length} of ${CA.missions.length}`),
        stat('Accuracy', s.total ? Math.round((s.right / s.total) * 100) + '%' : '–'),
        stat('Streak', S.streak() + ' d'),
        stat('Time', mins < 60 ? mins + ' min' : (mins / 60).toFixed(1) + ' h'),
      ) +
      `<div class="app"><h2 class="h4">Minutes a day, last four weeks</h2>${CA.bars(
        days.map(d => Math.round(s.days[d] || 0)),
        days.map((d, i) => (i % 7 === 6 || !i ? d.slice(5) : '')),
        { h: 110, fmt: x => x + ' min', alt: 'Study minutes per day' },
      )}</div><div class="two"><div class="app"><h2 class="h4">Modules</h2>${CA.hb(
        CA.modules
          .map(m => [`${m.n}. ${m.title}`, mdone(m), `${mdone(m)}/${m.lessons.length}`])
          .map((r, i) => [r[0], r[1] / CA.modules[i].lessons.length, r[2]]),
        { max: 1 },
      )}</div><div class="app"><h2 class="h4">Cipher families</h2>${CA.hb(
        FAM.map(([n, l]) => {
          const k = l.filter(x => CA.lessonById[x]),
            d = k.filter(done).length;
          return [n, d / k.length, d === k.length ? 'mastered' : `${d}/${k.length}`];
        }),
        { max: 1 },
      )}</div></div><section class="blk"><h2>Weak areas</h2>${
        weak.length
          ? `<p>Most mistakes, by topic:</p><div class="app">${CA.hb(weak.map(w => [w[0], w[1]]))}</div><p>${weak
              .slice(0, 3)
              .map(w => {
                const l = L.find(x => x.tags.includes(w[0]));
                return l ? `<a href="#lesson-${l.id}">${l.title}</a>` : '';
              })
              .filter(Boolean)
              .join(' · ')} · <a href="#revision">Revise now</a></p>`
          : '<p>No mistakes logged yet. Answer some lesson questions and patterns will show here.</p>'
      }</section><section class="blk"><h2>Ranks</h2><div class="list">${S.RANKS.map((r, i) => `<a href="#progress"><i>${i <= S.rank().i ? '✓' : '○'}</i>${r[1]}<small>${r[0].toLocaleString('en')} XP</small></a>`).join('')}</div></section><section class="blk"><h2>Achievements</h2><div class="cards">${S.ACH.map(a => `<div class="card ${s.ach[a[0]] ? 'done' : 'lock'}" style="min-height:0"><h3>${a[1]}</h3><p>${a[2]}</p></div>`).join('')}</div></section>`;
  };
  R.notebook = () => {
    const s = S.s,
      n = Object.entries(s.notes).filter(x => x[1].trim() && CA.lessonById[x[0]]);
    main().innerHTML =
      head('Notebook') +
      `<div class="doc"><h2 style="margin-top:0">Journal</h2><textarea class="nb" id="jn" rows="3" placeholder="A new entry" aria-label="New journal entry"></textarea><p style="margin-top:10px"><button class="b p s" id="ja">Add entry</button></p><div id="jl"></div><h2>Bookmarks</h2>${
        s.marks
          .filter(i => CA.lessonById[i])
          .map(i => `<p><a href="#lesson-${i}">${CA.lessonById[i].title}</a></p>`)
          .join('') || '<p>Bookmark a lesson and it appears here.</p>'
      }<h2>Lesson notes</h2>${n.map(([i, t]) => `<h3><a href="#lesson-${i}">${CA.lessonById[i].title}</a></h3><p style="white-space:pre-wrap">${esc(t)}</p>`).join('') || '<p>Notes written at the foot of a lesson are gathered here.</p>'}</div>`;
    const d = () =>
      ($('#jl').innerHTML = s.journal
        .map(
          (j, i) =>
            `<blockquote style="font-style:normal"><p style="white-space:pre-wrap">${esc(j.x)}</p><small>${new Date(j.t).toLocaleString('en', { dateStyle: 'medium', timeStyle: 'short' })} · <button class="b s" data-d="${i}">Delete</button></small></blockquote>`,
        )
        .join(''));
    $('#ja').onclick = () => {
      const v = $('#jn').value.trim();
      if (v) {
        s.journal.unshift({ t: Date.now(), x: v });
        $('#jn').value = '';
        S.save();
        S.check();
        d();
      }
    };
    $('#jl').onclick = e => {
      const i = e.target.dataset.d;
      if (i !== undefined) {
        if (e.target.dataset.sure) {
          s.journal.splice(i, 1);
          S.save();
          d();
        } else {
          e.target.dataset.sure = 1;
          e.target.textContent = 'Delete for good?';
        }
      }
    };
    d();
  };
  R.mistakes = () => {
    const M = S.s.mistakes,
      open = M.filter(m => !m.fixed),
      fixed = M.filter(m => m.fixed),
      row = m =>
        `<div class="mk${m.fixed ? ' fixed' : ''}"><p style="margin:0"><b>${inl(m.q)}</b></p><p style="margin:4px 0">You said: ${inl(String(m.given))}. Answer: <b>${inl(m.right)}</b>.</p><small>${new Date(m.t).toLocaleDateString('en')}${m.fixed ? ` · answered correctly on ${new Date(m.fixed).toLocaleDateString('en')}` : ''} · <a href="#lesson-${m.lesson}">${(CA.lessonById[m.lesson] || {}).title || ''}</a></small></div>`;
    main().innerHTML =
      head(
        'Mistake log',
        'The most useful page you own. A mistake stays open until you answer the same question correctly, in revision or in its lesson.',
      ) +
      (M.length
        ? `<div class="doc"><h2 style="margin-top:0">Open: ${open.length}</h2>${open.slice(0, 80).map(row).join('') || '<p>None. Every mistake has since been put right.</p>'}${open.length ? '<p style="margin-top:20px"><a class="b p" href="#revision">Revise these now</a></p>' : ''}${fixed.length ? `<details><summary>Corrected: ${fixed.length}</summary>${fixed.slice(0, 80).map(row).join('')}</details>` : ''}</div>`
        : '<p>Nothing here yet.</p>');
  };
  R.revision = () => {
    main().innerHTML =
      head(
        'Revision',
        'Questions come back after 1, 3, 7, 16 and 35 days, sooner if you miss them. Glossary cards fill any gaps.',
      ) +
      '<div class="tabs"><button class="b s on" data-r="q">Due questions</button><button class="b s" data-r="t">Name the term</button><button class="b s" data-r="g">Glossary cards</button></div><label class="f chk"><input type="checkbox" id="rr"> <span>Recall first: answer from memory before the choices appear</span></label><div id="rv"></div>';
    const rr = $('#rr');
    rr.checked = !!(S.s.ui && S.s.ui.recall);
    rr.onchange = () => {
      (S.s.ui = S.s.ui || {}).recall = rr.checked;
      S.save();
    };
    const q = () => {
        const byId = new Map(CA.lessonList.flatMap(l => l.quiz).map(x => [x.id, x])),
          wrong = [...new Set(S.s.mistakes.filter(m => !m.fixed).map(m => m.id))].map(i => byId.get(i)).filter(Boolean),
          D = [...new Set([...wrong, ...due()])];
        if (!D.length) {
          const seen = CA.lessonList.flatMap(l => l.quiz).filter(x => S.s.quiz[x.id]);
          $('#rv').innerHTML =
            `<p>${seen.length ? 'Nothing is due. Come back tomorrow, or practise anyway:' : 'Answer questions in lessons and they will return here for review.'}</p>`;
          if (seen.length) card(seen[Math.floor(Math.random() * seen.length)]);
          return;
        }
        $('#rv').innerHTML =
          `<p>${D.length} to review${wrong.length ? `, ${wrong.length} of them open mistakes` : ''}.</p>`;
        card(D[0]);
      },
      card = x => {
        const d = document.createElement('div');
        d.className = 'doc';
        if (rr.checked && x.o) {
          // Producing an answer is far better practice than recognising one. The choices come after.
          d.innerHTML = `<p><b>${inl(x.q)}</b></p><div class="row"><label class="f w"><span>Your answer, from memory</span><input type="text" id="rm" autocomplete="off"></label><button class="b s" id="rs">Show the choices</button></div>`;
          $('#rv').append(d);
          const show = () => {
            const said = $('#rm', d).value.trim();
            d.innerHTML = said
              ? `<p class="note">From memory you said: <b>${esc(said)}</b>. Now pick the choice that matches.</p>`
              : '';
            d.append(
              CA.quizEl(x, undefined, () => {
                const b = document.createElement('button');
                b.className = 'b p';
                b.textContent = 'Next';
                b.onclick = q;
                d.append(b);
                CA.chrome();
              }),
            );
          };
          $('#rs', d).onclick = show;
          $('#rm', d).onkeydown = e => e.key === 'Enter' && show();
          $('#rm', d).focus();
          return;
        }
        d.append(
          CA.quizEl(x, undefined, () => {
            const b = document.createElement('button');
            b.className = 'b p';
            b.textContent = 'Next';
            b.onclick = q;
            d.append(b);
            CA.chrome();
          }),
        );
        $('#rv').append(d);
      },
      t = () => {
        // Glossary terms in Leitner boxes: a right answer moves a term up a box and pushes it further out.
        const G = (S.s.gloss = S.s.gloss || {}),
          now = Date.now(),
          due = CA.glossary.filter(c => G[c[0]] && G[c[0]].due <= now),
          fresh = CA.glossary.filter(c => !G[c[0]]),
          pool = due.length ? due : fresh.length ? fresh : CA.glossary,
          c = pool[Math.floor(Math.random() * pool.length)],
          known = Object.values(G).filter(x => x.box >= 3).length;
        $('#rv').innerHTML =
          `<p>${due.length} terms due, ${fresh.length} not yet seen, ${known} of ${CA.glossary.length} known well.</p><div class="doc"><p class="meta">Which term means this?</p><p style="font-size:1.15em">${inl(c[1].replace(new RegExp(c[0].replace(/[^\w ]/g, '.'), 'gi'), '…'))}</p><div class="row"><label class="f w"><span>The term</span><input type="text" id="tg" autocomplete="off"></label><button class="b p s" id="tc">Check</button><button class="b s" id="tn">I don’t know</button></div><p id="tm" aria-live="polite"></p></div>`;
        const mark = ok => {
          const e = G[c[0]] || { box: 0 };
          e.box = ok ? Math.min(5, e.box + 1) : 0;
          e.due = now + [0.02, 1, 3, 7, 16, 35][e.box] * 864e5;
          G[c[0]] = e;
          S.save();
          $('#tm').innerHTML =
            `${ok ? '<b class="good">Right.</b>' : `<b class="bad">It is “${esc(c[0])}”.</b>`} <button class="b p s" id="tx">Next term</button>`;
          $('#tc').disabled = $('#tn').disabled = true;
          $('#tx').onclick = t;
          $('#tx').focus();
        };
        const names = [
          c[0],
          c[0].replace(/\s*\(.*?\)\s*/g, ' ').trim(),
          ...((c[0].match(/\((.*?)\)/) || [])[1] || '').split(/,\s*/),
        ].filter(Boolean);
        $('#tc').onclick = () =>
          $('#tg').value.trim() &&
          mark(CA.check($('#tg').value, names) || names.some(n => CA.norm(n) === CA.norm($('#tg').value)));
        $('#tg').onkeydown = e => e.key === 'Enter' && $('#tc').onclick();
        $('#tn').onclick = () => mark(false);
        $('#tg').focus();
      },
      g = () => {
        const c = CA.glossary[Math.floor(Math.random() * CA.glossary.length)];
        $('#rv').innerHTML =
          `<div class="doc" style="min-height:240px"><h2 style="margin-top:0">${c[0]}</h2><div id="gx"><button class="b" id="gs">Show meaning</button></div></div>`;
        $('#gs').onclick = () => {
          $('#gx').innerHTML = `<p>${inl(c[1])}</p><button class="b p" id="gn">Next card</button>`;
          $('#gn').onclick = g;
        };
      };
    $$('[data-r]').forEach(
      b =>
        (b.onclick = () => {
          $$('[data-r]').forEach(x => x.classList.toggle('on', x === b));
          ({ q, t, g })[b.dataset.r]();
        }),
    );
    q();
  };
  R.preferences = () => {
    main().innerHTML =
      head(
        'Your record',
        'Progress is stored only in this browser. Copy the record to move it to another device or keep a backup.',
      ) +
      `<section class="app"><h2 class="h4">Appearance</h2><div class="row"><label class="f"><span>Colours</span><select id="pt"><option value="night">Night (navy)</option><option value="day">Daylight (paper)</option><option value="auto">Follow this device</option></select></label><label class="f"><span>Text size</span><select id="pz"><option value="s">Smaller</option><option value="m">Normal</option><option value="l">Larger</option><option value="xl">Largest</option></select></label><label class="f"><span>Motion</span><select id="pm"><option value="">Follow this device</option><option value="less">Less animation</option></select></label></div></section>${CA.noStore ? '<p class="warn">This browser is blocking storage, so progress will be lost when you close the page.</p>' : ''}<div class="app"><label class="f w"><span>Record (copy to save; paste to restore)</span><textarea id="rx" rows="7" spellcheck="false">${esc(JSON.stringify(S.s))}</textarea></label><div class="row"><button class="b p s" id="rc">Copy</button><button class="b s" id="ri">Restore from the box</button><button class="b s" id="rd">Erase all progress</button></div><p id="rm" aria-live="polite"></p></div>`;
    const ui = (S.s.ui = S.s.ui || {});
    [
      ['#pt', 'theme', 'night'],
      ['#pz', 'size', 'm'],
      ['#pm', 'motion', ''],
    ].forEach(([sel, k, d]) => {
      const el = $(sel);
      el.value = ui[k] || d;
      el.onchange = () => {
        ui[k] = el.value;
        S.save();
        CA.look(ui);
        document.documentElement.dataset.motion = ui.motion || '';
        $('#rx').value = JSON.stringify(S.s);
      };
    });
    $('#rc').onclick = e => CA.copy($('#rx').value, e.target);
    $('#ri').onclick = () => {
      try {
        S.load($('#rx').value);
        CA.chrome();
        $('#rm').textContent = 'Restored.';
      } catch (e) {
        $('#rm').textContent = 'Not restored: ' + e.message;
      }
    };
    $('#rd').onclick = e => {
      if (e.target.dataset.sure) {
        S.reset();
        CA.chrome();
        R.preferences();
        $('#rm').textContent = 'Erased.';
      } else {
        e.target.dataset.sure = 1;
        e.target.textContent = 'Press again to erase everything';
      }
    };
  };
})();
