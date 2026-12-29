/* Final examination. */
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
    toolName,
  } = CA.kit;
  R.exam = () => {
    const X = S.s.exam;
    main().innerHTML =
      head(
        'Final examination',
        'Eighteen questions drawn from all nine modules, then Operation Lantern: four linked intercepts against the same adversary. Pass with 70% of the questions and all four intercepts.',
      ) +
      (X
        ? `<p>Last result: <b class="${X.pass ? 'good' : 'bad'}">${X.score}% and ${X.ops} of 4 intercepts. ${X.pass ? 'Passed.' : 'Not yet.'}</b></p>`
        : '') +
      (S.s.examRun
        ? `<p>An examination is in progress: ${S.s.examRun.i < 18 ? `question ${S.s.examRun.i + 1} of 18` : `intercept ${S.s.examRun.op + 1} of 4`}.</p><div class="row"><button class="b p" id="xc">Continue where you stopped</button><button class="b" id="xs">Start again</button></div>`
        : '<button class="b p" id="xs">Begin</button>') +
      '<div id="xb"></div>';
    const byId = new Map(CA.lessonList.flatMap(l => l.quiz).map(x => [x.id, x]));
    const begin = run => {
      $$('#xs,#xc').forEach(b => (b.hidden = true));
      $$('main > p').forEach(p => /in progress/.test(p.textContent) && p.remove());
      run =
        run ||
        (S.s.examRun = {
          q: CA.modules.flatMap(m =>
            CA.shuffle(
              m.lessons.flatMap(l => l.quiz),
              CA.rng(CA.fresh()),
            )
              .slice(0, 2)
              .map(x => x.id),
          ),
          i: 0,
          ok: 0,
          op: 0,
          opsOk: 0,
        });
      S.save();
      const Q = run.q.map(id => byId.get(id)).filter(Boolean),
        keep = () => {
          Object.assign(run, { i, ok, op, opsOk });
          S.save();
        };
      let { i, ok, op, opsOk } = run;
      const B = $('#xb'),
        next = () => {
          if (i >= Q.length) return ops();
          B.innerHTML = `<div class="doc"><p>Question ${i + 1} of ${Q.length}</p></div>`;
          $('.doc', B).append(
            CA.quizEl(Q[i], undefined, r => {
              ok += r;
              i++;
              keep();
              const b = document.createElement('button');
              b.className = 'b p';
              b.textContent = 'Continue';
              b.onclick = next;
              $('.doc', B).append(b);
            }),
          );
        },
        OP = CA.examOps,
        ops = () => {
          if (op >= OP.length) return fin();
          const o = OP[op];
          B.innerHTML = `<div class="doc"><h2 style="margin-top:0">Operation Lantern, intercept ${op + 1} of 4</h2>${md(o.text)}<div class="telegram">${esc(o.ct)}</div><div class="row" style="margin-top:14px"><label class="f w"><span style="color:var(--ink2)">${o.ask}</span><textarea class="nb" id="xa" rows="2"></textarea></label><button class="b p" id="xg">Submit</button><button class="b" id="xk">Give up on this one</button></div><p id="xm"></p><div class="tabs">${o.tools.map((t, j) => `<button class="b s" data-j="${j}">${toolName(t)}</button>`).join('')}</div><div id="ws"></div></div>`;
          let got = 0;
          $('#xg').onclick = () => {
            if (CA.check($('#xa').value, o.ans)) {
              got = 1;
              opsOk++;
              op++;
              keep();
              ops();
            } else $('#xm').textContent = 'No.';
          };
          $('#xk').onclick = () => {
            $('#xm').innerHTML = `It read: <b>${esc(o.ans[0])}</b> <button class="b s" id="xn">Continue</button>`;
            $('#xn').onclick = () => {
              op++;
              keep();
              ops();
            };
          };
          $$('[data-j]', B).forEach(
            b =>
              (b.onclick = () => {
                $$('[data-j]', B).forEach(x => x.classList.toggle('on', x === b));
                $('#ws').innerHTML = wspec(o.tools[+b.dataset.j]);
                CA.mount($('#ws'));
                feed($('#ws .app'), o.ct);
              }),
          );
          B.scrollIntoView();
        };
      const fin = () => {
        const sc = Math.round((ok / Q.length) * 100),
          pass = sc >= 70 && opsOk === 4,
          was = S.s.exam && S.s.exam.pass;
        S.s.exam = { score: sc, ops: opsOk, pass: pass || was, t: Date.now() };
        delete S.s.examRun;
        S.save();
        if (pass && !was) S.xp(600, 'Final examination');
        else S.check();
        B.innerHTML = `<div class="doc"><span class="stamp">${pass ? 'Commissioned' : 'Returned for training'}</span><h2>${sc}% on the questions, ${opsOk} of 4 intercepts</h2>${md(pass ? CA.examEnd : 'The questions you missed are in your [[mistakes|mistake log]]. Work through them in [[revision]] and sit again whenever you like.')}<p><button class="b" id="xr">Sit it again</button></p></div>`;
        $('#xr').onclick = R.exam;
      };
      i < Q.length ? next() : ops();
    };
    $('#xs').onclick = () => begin();
    if ($('#xc')) $('#xc').onclick = () => begin(S.s.examRun);
  };
})();
