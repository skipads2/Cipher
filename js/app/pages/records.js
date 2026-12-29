/* Archive, unsolved mysteries, timeline, glossary and reference pages. */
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
  R.archive = () => {
    main().innerHTML =
      head(
        'Historical archive',
        'Seventeen files. Each separates what is documented from what is argued about. Images are drawn for the Academy; links lead to the original documents and photographs.',
      ) +
      `<h2 class="sr">Files</h2><div class="cards">${CA.archive.map(a => `<a class="card" href="#file-${a.id}"><h3>${a.title}</h3><p>${a.tease}</p><span class="k"><span>${a.years}</span><span>${a.status}</span></span></a>`).join('')}</div>`;
  };
  const dossier = (a, back, name, extra = '') =>
    `<article class="doc"><header class="lh"><div><p class="meta"><a href="#${back}">${name}</a> · ${a.years}</p><h1>${a.title}</h1></div><span class="stamp">${a.status}</span></header>${a.art ? `<figure style="margin:24px 0 8px">${a.art()}<figcaption style="font-size:15px;color:var(--ink2)">${a.cap || ''}</figcaption></figure>` : ''}${md(a.body)}${a.line ? `<h2>Timeline</h2><div class="tl">${a.line.map(l => `<div><b>${l[0]}</b><p>${inl(l[1])}</p></div>`).join('')}</div>` : ''}${extra}${a.see ? `<h2>See the originals</h2>${md(a.see)}` : ''}</article>`;
  R.file = id => {
    const a = CA.archive.find(x => x.id === id);
    if (!a) return R.archive();
    main().innerHTML = dossier(a, 'archive', 'Historical archive');
  };
  R.unsolved = id => {
    const a = CA.unsolved.find(x => x.id === id);
    if (!a) {
      main().innerHTML =
        head(
          'Unsolved mysteries',
          'These are real. Many clever people have failed at them and many others have announced success too soon. Transcriptions are labelled; theories are labelled as theories.',
        ) +
        `<h2 class="sr">Mysteries</h2><div class="cards">${CA.unsolved.map(a => `<a class="card" href="#unsolved-${a.id}"><h3>${a.title}</h3><p>${a.tease}</p><span class="k"><span>${a.years}</span><span>${a.status}</span></span></a>`).join('')}</div>`;
      return;
    }
    main().innerHTML = dossier(
      a,
      'unsolved',
      'Unsolved mysteries',
      `<h2>Investigate</h2>${(a.tools || []).map(wspec).join('')}<h2>Your theory</h2><p>Write down the hypothesis, what it predicts, and what would prove it wrong.</p><textarea class="nb" rows="5" id="ut" aria-label="Your theory">${esc(S.s.unsolved[id] || '')}</textarea>`,
    );
    $('#ut').oninput = e => {
      S.s.unsolved[id] = e.target.value;
      S.save();
    };
    CA.mount(main());
    if (a.ct)
      $$('main .app').forEach(e => {
        if (!/^(book|kryptos)$/.test(e.dataset.w)) feed(e, a.ct);
      });
  };
  R.timeline = () => {
    const F = ['All', 'Making', 'Breaking', 'Machines', 'Mathematics', 'Digital'];
    main().innerHTML =
      head('Timeline', 'Four thousand years of hiding and finding.') +
      `<div class="tabs">${F.map((f, i) => `<button class="b s ${i ? '' : 'on'}" data-f="${f}">${f}</button>`).join('')}</div><div class="tl" id="tl"></div>`;
    const d = f =>
      ($('#tl').innerHTML = CA.timeline
        .filter(t => f === 'All' || t[2] === f)
        .map(t => `<div><b>${t[0]}</b><p>${inl(t[1])}</p></div>`)
        .join(''));
    $$('[data-f]').forEach(
      b =>
        (b.onclick = () => {
          $$('[data-f]').forEach(x => x.classList.toggle('on', x === b));
          d(b.dataset.f);
        }),
    );
    d('All');
  };
  R.evolution = () => {
    const N = CA.evolution,
      P = n => [20 + n[2] * 1.0, 40 + n[3] * 62],
      E = CA.evoLinks;
    main().innerHTML =
      head(
        'Evolution map',
        'How ideas descend from one another. A line means “led to”, “was combined into” or “was broken by, and replaced with”. Every box opens its lesson.',
      ) +
      `<div class="app"><div class="scroll"><svg viewBox="10 0 1096 520" style="min-width:860px" font-family="Barlow Condensed" font-size="17">${E.map(
        ([a, b]) => {
          const p = P(N.find(n => n[0] === a)),
            q = P(N.find(n => n[0] === b));
          if (p[0] === q[0])
            return `<path d="M${p[0]} ${p[1] + 24}C${p[0] - 16} ${p[1] + 40} ${p[0] - 16} ${q[1]} ${q[0]} ${q[1] + 10}" fill="none" stroke="#4a5f84" stroke-width="2"/>`;
          return `<path d="M${p[0] + 116} ${p[1] + 17}C${(p[0] + 116 + q[0]) / 2} ${p[1] + 17} ${(p[0] + 116 + q[0]) / 2} ${q[1] + 17} ${q[0]} ${q[1] + 17}" fill="none" stroke="#4a5f84" stroke-width="2"/>`;
        },
      ).join('')}${N.map(n => {
        const p = P(n);
        return `<a href="#lesson-${n[0]}"><rect x="${p[0]}" y="${p[1]}" width="116" height="34" rx="3" fill="${{ s: '#a8843f', t: '#2f7d66', m: '#a3323a', d: '#2c5a94', e: '#4a3f66' }[n[4]]}"/><text x="${p[0] + 58}" y="${p[1] + 22}" text-anchor="middle" fill="#fff">${n[1]}</text></a>`;
      }).join(
        '',
      )}${CA.evoEras.map(e => `<text x="${20 + e[1]}" y="24" fill="#cfae69" font-size="18">${e[0]}</text>`).join('')}</svg></div><div class="legend"><span><i style="background:#a8843f"></i>Substitution</span><span><i style="background:#2f7d66"></i>Transposition and fractionation</span><span><i style="background:#a3323a"></i>Machines</span><span><i style="background:#2c5a94"></i>Digital</span><span><i style="background:#4a3f66"></i>Quantum era</span></div></div>`;
  };
  R.glossary = () => {
    main().innerHTML =
      head('Glossary', `${CA.glossary.length} terms, cross-linked to the lessons that explain them.`) +
      `<label class="f" style="max-width:420px"><span>Filter</span><input type="search" id="gf"></label><div class="doc" style="margin-top:18px" id="gd"></div>`;
    const d = () => {
      const q = $('#gf').value.toLowerCase();
      $('#gd').innerHTML =
        CA.glossary
          .filter(g => !q || (g[0] + g[1]).toLowerCase().includes(q))
          .map(
            g =>
              `<p><b>${g[0]}</b>. ${inl(g[1])}${g[2] ? ` <a href="#lesson-${g[2]}">${(CA.lessonById[g[2]] || {}).title || g[2]}</a>` : ''}</p>`,
          )
          .join('') || '<p>No term matches.</p>';
    };
    $('#gf').oninput = d;
    d();
  };
  R.formulas = () => {
    main().innerHTML =
      head('Formula sheet', 'The equations worth knowing by heart, each with the sentence that makes it make sense.') +
      `<div class="doc">${CA.formulas.map(f => `<h3>${f[0]}</h3>${CA.tex(f[1], true)}<p>${inl(f[2])}</p>`).join('')}</div>`;
  };
  R.reference = () => {
    main().innerHTML =
      head('Cipher reference chart', 'What each cipher looks like from the outside, and where to push.') +
      `<div class="doc"><div class="scroll"><table style="min-width:900px"><tr><th>Cipher</th><th>Date</th><th>Family</th><th>Keys</th><th>How to recognise it</th><th>How it breaks</th></tr>${CA.cipherList
        .filter(c => CA.refs[c.id])
        .map(c => {
          const r = CA.refs[c.id];
          return `<tr><td><a href="#lesson-${r.l || c.id}">${c.name}</a></td><td>${r.y}</td><td>${c.family}</td><td>${inl(r.keys)}</td><td>${inl(r.tell)}</td><td>${inl(r.weak)}</td></tr>`;
        })
        .join('')}</table></div></div>`;
  };
  CA.w('compare', {
    title: 'Side by side',
    note: 'The same plaintext through two or three ciphers, with the measurements a codebreaker would take.',
    fields: () => {
      const o = CA.cipherList.filter(c => !c.out && c.id !== 'hill').map(c => [c.id, c.name]);
      return [
        ['t', 'Plaintext', 'area', CA.PT],
        ['a', 'First', 'select', 'caesar', o],
        ['b', 'Second', 'select', 'vigenere', o],
        ['c', 'Third', 'select', 'playfair', o],
      ];
    },
    run: v =>
      ['a', 'b', 'c']
        .map(k => {
          const id = v[k],
            c = CA.enc(id, v.t),
            n = CA.clean(c),
            f = CA.an.counts(n),
            r = CA.refs[id] || {};
          return `<div><h2 class="h4">${CA.ciphers[id].name}</h2>${stats(stat('IC', CA.an.ic(n).toFixed(4)), stat('Entropy', CA.an.entropy([...n]).toFixed(2)), stat('Length', n.length), stat('Keys', `<span style="font-size:19px">${inl(r.keys || '–')}</span>`))}${CA.bars(f, [...AZ], { h: 90, fmt: x => x })}<p class="note">${inl(r.weak || '')}</p></div>`;
        })
        .join(''),
  });
  R.compare = () => {
    main().innerHTML =
      head(
        'Compare ciphers',
        'A large keyspace, a flat histogram and real security are three different things. Here you can see them come apart.',
      ) +
      app('compare') +
      app('keyspace') +
      app('avalanche', 'vig');
  };
})();
