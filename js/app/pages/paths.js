/* Placement test and guided paths: two ways of deciding where to start and what comes next. */
(function () {
  const { $, $$, md, inl, S, main, R, esc, done, head, meter } = CA.kit;

  /* Each path is an ordered list of lesson ids. Lessons may sit in different modules. */
  const PATHS = (CA.PATHS = [
    {
      id: 'first',
      title: 'First steps',
      blurb: 'No background needed. What a cipher is, the classic ones, and how each was broken.',
      hours: 2,
      ids: 'i-what i-codes i-keys i-sub-trans caesar substitution i-frequency frequency vigenere kasiski railfence columnar i-kerckhoffs i-brute',
    },
    {
      id: 'breaker',
      title: 'The codebreaker',
      blurb: 'Recognise a cipher from the outside, measure it, and break it by statistics and search.',
      hours: 4,
      ids: 'recognise patterns frequency digraphs ic kasiski friedman cribs ngram-scoring hill-climbing annealing playfair bifid adfgvx dictionary-attacks attack-models known-plaintext',
    },
    {
      id: 'machines',
      title: 'Machines of war',
      blurb: 'From Alberti’s disk to Enigma, the Bombe and Lorenz: how rotors were built and beaten.',
      hours: 3,
      ids: 'alberti-disk jefferson rotors enigma-overview enigma-wiring enigma-stepping enigma-plugboard enigma-reflector enigma-keyspace enigma-broken bombe lorenz purple sigaba hagelin',
    },
    {
      id: 'modern',
      title: 'What protects you today',
      blurb: 'The working cryptography of the web: AES, RSA, elliptic curves, hashes, TLS and messaging.',
      hours: 4,
      ids: 'i-symmetric block-stream aes modes gcm hard-problems rsa diffie-hellman ecc hash-functions hmac signatures password-hashing randomness certificates tls forward-secrecy messaging',
    },
    {
      id: 'maths',
      title: 'Mathematics first',
      blurb: 'Clock arithmetic to finite fields, each idea with the cipher that needs it.',
      hours: 3,
      ids: 'i-maths modular congruences gcd extended-euclid inverses primes fermat totient euler crt groups finite-fields matrices probability information entropy complexity rsa',
    },
    {
      id: 'quantum',
      title: 'The quantum question',
      blurb: 'What quantum computers can and cannot do to cryptography, and what replaces RSA.',
      hours: 2,
      ids: 'hard-problems rsa ecc qubits entanglement shor grover bb84 qkd quantum-today post-quantum lattices hash-signatures nist-pqc threats',
    },
  ].map(p => ({ ...p, ids: p.ids.split(' ') })));
  const pathOf = id => PATHS.find(p => p.id === id);
  const nextIn = p => p.ids.find(i => !done(i));
  CA.kit.pathNext = () => {
    const p = pathOf(S.s.path);
    return p && nextIn(p) ? { path: p, lesson: CA.lessonById[nextIn(p)] } : null;
  };

  R.paths = () => {
    const P = S.s.placement;
    main().innerHTML =
      head(
        'Guided paths',
        'Each path is a short course through lessons from several modules, in an order that builds. Pick one and the home page will always know your next lesson. You can switch at any time; progress is shared.',
      ) +
      `<p>${P ? `Your placement test suggested <a href="#module-${P.start}">Module ${CA.modules.find(m => m.id === P.start).n}</a>. ` : ''}<a href="#placement">${P ? 'Take the placement test again' : 'Not sure where to begin? Take the ten-minute placement test'}</a>.</p>` +
      `<h2 class="sr">Paths</h2><div class="cards">${PATHS.map(p => {
        const n = p.ids.filter(done).length,
          on = S.s.path === p.id;
        return `<div class="card ${n === p.ids.length ? 'done' : ''}">${on ? '<span class="stamp">Following</span>' : ''}<h3>${p.title}</h3><p>${p.blurb}</p><span class="k"><span>${p.ids.length} lessons · about ${p.hours} h</span><span>${n} done</span></span>${meter((n / p.ids.length) * 100)}<div class="row"><button class="b s ${on ? 'on' : 'p'}" data-p="${p.id}">${on ? 'Following' : 'Follow this path'}</button><a class="b s" href="#path-${p.id}">See the lessons</a></div></div>`;
      }).join('')}</div>`;
    $$('[data-p]').forEach(
      b =>
        (b.onclick = () => {
          S.s.path = b.dataset.p;
          S.save();
          const n = CA.kit.pathNext();
          if (n) location.hash = 'lesson-' + n.lesson.id;
          else R.paths();
        }),
    );
  };
  R.path = id => {
    const p = pathOf(id);
    if (!p) return R.paths();
    const nx = nextIn(p);
    main().innerHTML =
      `<p><a href="#paths">← All paths</a></p>` +
      head(p.title, p.blurb) +
      meter((p.ids.filter(done).length / p.ids.length) * 100) +
      `<div class="list" style="margin-top:20px">${p.ids
        .map(i => CA.lessonById[i])
        .map(
          (l, k) =>
            `<a href="#lesson-${l.id}"${l.id === nx ? ' class="now"' : ''}><i>${done(l.id) ? '✓' : k + 1}</i><span>${l.title}</span><small>Module ${l.m.n} · ${l.mins} min</small></a>`,
        )
        .join(
          '',
        )}</div><p style="margin-top:20px">${S.s.path === id ? '<b class="good">You are following this path.</b>' : `<button class="b p" id="fp">Follow this path</button>`}</p>`;
    const f = $('#fp');
    if (f)
      f.onclick = () => {
        S.s.path = id;
        S.save();
        R.path(id);
        CA.chrome();
      };
  };

  /* ---------- Placement ----------
     Two questions from the central lessons of each module, in course order. The suggestion is the first module
     with a miss; the lessons before it can be marked as known in one press. */
  const PROBE = {
    m1: ['i-sub-trans', 'i-kerckhoffs'],
    m2: ['vigenere', 'playfair'],
    m3: ['number-bases', 'base64'],
    m4: ['enigma-reflector', 'bombe'],
    m5: ['steg-vs-crypto', 'lsb-method'],
    m6: ['ic', 'kasiski'],
    m7: ['inverses', 'totient'],
    m8: ['aes', 'rsa'],
    m9: ['shor', 'post-quantum'],
  };
  R.placement = () => {
    const Q = CA.modules.flatMap(m =>
      (PROBE[m.id] || []).map(id => ({ ...CA.lessonById[id].quiz[0], m, lesson: id })).filter(q => q.q),
    );
    let i = 0;
    const got = {};
    main().innerHTML =
      head(
        'Placement test',
        `${Q.length} questions, two from each module, getting harder as you go. Answer honestly: a guess that happens to be right will only send you past lessons you need. “I don’t know” is a good answer.`,
      ) + '<div id="pl"></div>';
    const B = $('#pl'),
      next = () => {
        if (i >= Q.length) return fin();
        const q = Q[i];
        B.innerHTML = `<div class="doc"><p class="meta">Question ${i + 1} of ${Q.length} · Module ${q.m.n}: ${q.m.title}</p>${meter((i / Q.length) * 100)}</div>`;
        const d = $('.doc', B),
          el = CA.quizEl({ ...q, id: 'place.' + q.id }, undefined, ok => {
            got[q.m.id] = (got[q.m.id] || 0) + (ok ? 1 : 0);
            i++;
            skip.remove();
            const b = document.createElement('button');
            b.className = 'b p';
            b.textContent = i < Q.length ? 'Next question' : 'See the result';
            b.onclick = next;
            d.append(b);
            b.focus();
          }),
          skip = document.createElement('button');
        skip.className = 'b s';
        skip.textContent = 'I don’t know';
        skip.onclick = () => {
          got[q.m.id] = got[q.m.id] || 0;
          i++;
          next();
        };
        d.append(el, skip);
      },
      fin = () => {
        const first = CA.modules.find(m => (got[m.id] || 0) < 2) || CA.modules[CA.modules.length - 1],
          before = CA.modules.slice(0, CA.modules.indexOf(first)),
          known = before.flatMap(m => m.lessons).filter(l => !done(l.id));
        S.s.placement = { start: first.id, got, t: Date.now() };
        S.save();
        B.innerHTML = `<div class="doc"><span class="stamp">Assessed</span><h2>Start with Module ${first.n}: ${first.title}</h2><p>${before.length ? `You answered both questions correctly for ${before.length === 1 ? 'Module I' : `Modules I to ${before[before.length - 1].n}`}.` : 'Module I is the right place to begin. Nothing in it assumes any background.'}</p><div class="scroll"><table><tr><th>Module</th><th>Right</th></tr>${CA.modules.map(m => `<tr><td>${m.n}. ${m.title}</td><td>${got[m.id] || 0} of 2</td></tr>`).join('')}</table></div><div class="row" style="margin-top:18px"><a class="b p" href="#module-${first.id}">Open Module ${first.n}</a>${known.length ? `<button class="b" id="mk">Mark the ${known.length} earlier lessons as known</button>` : ''}<a class="b" href="#paths">Or choose a guided path</a></div><p class="note" id="mm" aria-live="polite"></p></div>`;
        const mk = $('#mk');
        if (mk)
          mk.onclick = () => {
            known.forEach(l => (S.s.lessons[l.id] = { ...(S.s.lessons[l.id] || {}), done: Date.now(), known: true }));
            S.save();
            S.check();
            CA.chrome();
            mk.remove();
            $('#mm').textContent =
              `${known.length} lessons marked as known. They earn no XP, and you can still open them.`;
          };
      };
    next();
  };
})();
