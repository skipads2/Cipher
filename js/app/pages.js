/* Pages and router. Every route is a plain hash name, so links can be bookmarked and shared. */
(function () {
  const { h, $, $$, md, inl, AZ, store: S, stat, stats } = CA,
    main = () => $('main');
  const R = (CA.routes = {}),
    esc = h,
    words = s => s.split(' ');
  CA.PAGES = [
    ['curriculum', 'Curriculum', 'modules lessons course'],
    ['campaign', 'Training campaign', 'missions levels cadet'],
    ['escape', 'Escape room', 'cases puzzles story'],
    ['daily', 'Daily cipher', 'challenge today'],
    ['lab', 'Cipher laboratory', 'tools encoder decoder'],
    ['workbench', 'Cryptanalysis workbench', 'paste ciphertext analyse solve'],
    ['enigma', 'Enigma simulator', 'rotor plugboard machine'],
    ['attacks', 'Attack simulator', 'timing power fault toy'],
    ['agents', 'Secure exchange simulator', 'alice bob eve message'],
    ['console', 'Programming lab', 'javascript code'],
    ['generator', 'Message generator', 'random secret'],
    ['identify', 'Identification quiz', 'which cipher'],
    ['archive', 'Historical archive', 'history enigma zimmermann'],
    ['unsolved', 'Unsolved mysteries', 'voynich kryptos zodiac'],
    ['timeline', 'Timeline', 'history dates'],
    ['evolution', 'Evolution map', 'family tree'],
    ['glossary', 'Glossary', 'terms definitions'],
    ['formulas', 'Formula sheet', 'equations'],
    ['reference', 'Cipher reference chart', 'table comparison'],
    ['compare', 'Compare ciphers', 'strength'],
    ['progress', 'Progress', 'dashboard xp achievements'],
    ['notebook', 'Notebook', 'notes bookmarks'],
    ['mistakes', 'Mistake log', 'wrong answers'],
    ['revision', 'Revision', 'spaced repetition cards'],
    ['exam', 'Final examination', 'test operation'],
    ['preferences', 'Your record', 'export import reset'],
  ];
  CA.LAB = [
    ['caesar', 'Caesar', 'caesar shift', 'cipher:caesar'],
    ['rot13', 'ROT13', 'rot', 'cipher:rot13'],
    ['affine', 'Affine', 'ax+b', 'cipher:affine'],
    ['atbash', 'Atbash', 'mirror', 'cipher:atbash'],
    ['keyword', 'Keyword substitution', '', 'cipher:keyword'],
    ['substitution', 'Simple substitution', '', 'cipher:substitution'],
    ['homophonic', 'Homophonic', '', 'cipher:homophonic'],
    ['nomenclator', 'Nomenclator', '', 'cipher:nomenclator'],
    ['vigenere', 'Vigenère', 'vigenere', 'cipher:vigenere'],
    ['autokey', 'Autokey', '', 'cipher:autokey'],
    ['beaufort', 'Beaufort', '', 'cipher:beaufort'],
    ['gronsfeld', 'Gronsfeld', '', 'cipher:gronsfeld'],
    ['runningkey', 'Running key', '', 'cipher:runningkey'],
    ['trithemius', 'Trithemius', '', 'cipher:trithemius'],
    ['alberti', 'Alberti disk', '', 'cipher:alberti'],
    ['otp', 'One-time pad', '', 'cipher:otp'],
    ['railfence', 'Rail fence', '', 'cipher:railfence'],
    ['scytale', 'Scytale', '', 'cipher:scytale'],
    ['columnar', 'Columnar transposition', '', 'cipher:columnar'],
    ['double', 'Double transposition', '', 'cipher:double'],
    ['route', 'Route transposition', '', 'cipher:route'],
    ['myszkowski', 'Myszkowski', '', 'cipher:myszkowski'],
    ['playfair', 'Playfair', '', 'cipher:playfair'],
    ['foursquare', 'Four-square', '', 'cipher:foursquare'],
    ['twosquare', 'Two-square', '', 'cipher:twosquare'],
    ['hill', 'Hill', 'matrix', 'cipher:hill'],
    ['bifid', 'Bifid', '', 'cipher:bifid'],
    ['trifid', 'Trifid', '', 'cipher:trifid'],
    ['adfgx', 'ADFGX', '', 'cipher:adfgx'],
    ['adfgvx', 'ADFGVX', '', 'cipher:adfgvx'],
    ['nihilist', 'Nihilist', '', 'cipher:nihilist'],
    ['fracmorse', 'Fractionated Morse', '', 'cipher:fracmorse'],
    ['chaocipher', 'Chaocipher', '', 'cipher:chaocipher'],
    ['polybius', 'Polybius square', '', 'cipher:polybius'],
    ['morse', 'International Morse', 'dots dashes', 'code:morse', 'morsekey'],
    ['amorse', 'American Morse', '', 'code:amorse', 'american-morse'],
    ['binary', 'Binary', 'bits', 'code:binary', 'number-bases'],
    ['ascii', 'ASCII', '', 'code:ascii', 'ascii'],
    ['hex', 'Hexadecimal', '', 'code:hex', 'number-bases'],
    ['octal', 'Octal', '', 'code:octal', 'number-bases'],
    ['base64', 'Base64', '', 'code:base64', 'base64'],
    ['unicode', 'Unicode', '', 'code:unicode', 'unicode'],
    ['baudot', 'Baudot-Murray', '', 'code:baudot', 'baudot'],
    ['bacon', 'Bacon', '', 'code:bacon', 'bacon'],
    ['tap', 'Tap code', '', 'code:tap', 'tap-code'],
    ['nato', 'NATO alphabet', '', 'code:nato', 'nato'],
    ['braille', 'Braille', '', 'code:braille', 'braille'],
    ['a1z26', 'A1Z26', 'numbers letters', 'code:a1z26', 'i-encoding'],
    ['freq', 'Frequency analyser', 'letters', 'freq', 'frequency'],
    ['ngrams', 'N-gram counter', 'digraph', 'ngrams', 'digraphs'],
    ['identifier', 'Cipher identifier', 'recognise', 'ident', 'recognise'],
    ['bruteforce', 'Caesar brute force', '', 'brute', 'i-brute'],
    ['solver', 'Substitution solver', 'hill climb anneal genetic', 'solver', 'hill-climbing'],
    ['keylength', 'Vigenère key-length estimator', 'kasiski friedman ic', 'ic', 'friedman'],
    ['kasiski', 'Kasiski examiner', '', 'kasiski', 'kasiski'],
    ['vigsolver', 'Vigenère breaker', '', 'jobtool:vigenere', 'vigenere'],
    ['colsolver', 'Columnar breaker', '', 'jobtool:columnar', 'columnar'],
    ['pfsolver', 'Playfair breaker', '', 'jobtool:playfair', 'playfair'],
    ['dictionary', 'Dictionary attack', '', 'jobtool:dictionary', 'dictionary-attacks'],
    ['cribdrag', 'Crib dragger', '', 'crib', 'cribs'],
    ['pattern', 'Word-pattern search', '', 'pattern', 'digraphs'],
    ['entropy', 'Entropy calculator', '', 'entropy', 'entropy'],
    ['sha', 'Hash demonstrator', 'sha md5', 'hash', 'hash-functions'],
    ['rsa', 'RSA calculator', '', 'rsa', 'rsa'],
    ['dh', 'Diffie–Hellman', '', 'dh', 'diffie-hellman'],
    ['aesgcm', 'AES-GCM', 'web crypto', 'gcm', 'gcm'],
    ['aesrounds', 'AES round viewer', '', 'aes', 'aes'],
    ['ecc', 'Elliptic curve plotter', '', 'ecc', 'ecc'],
    ['keyspace', 'Keyspace explorer', '', 'keyspace', 'i-brute'],
    ['steg', 'Picture steganography', 'lsb', 'lsb', 'image-steg'],
    ['textsteg', 'Zero-width steganography', '', 'zerowidth', 'text-steg'],
    ['bombe', 'Bombe', '', 'bombe', 'bombe'],
    ['numbers', 'Factoring tool', '', 'factor', 'hard-problems'],
    ['modinv', 'Modular inverse', 'extended euclid', 'euclid:ext', 'extended-euclid'],
    ['modular-calculator', 'Modular calculator', 'power inverse gcd', 'calc'],
    ['xor', 'XOR bench', 'xor hex keystream two-time pad', 'xor'],
  ];
  const GROUP = [
    ['Study', ['curriculum', 'campaign', 'escape', 'daily']],
    ['Instruments', ['lab', 'workbench', 'enigma', 'attacks', 'agents', 'console', 'generator', 'identify']],
    ['Records', ['archive', 'unsolved', 'timeline', 'evolution', 'glossary', 'formulas', 'reference', 'compare']],
    ['Your desk', ['progress', 'notebook', 'mistakes', 'revision', 'exam', 'preferences']],
  ];
  const page = id => CA.PAGES.find(p => p[0] === id),
    done = id => (S.s.lessons[id] || {}).done,
    mdone = m => m.lessons.filter(l => done(l.id)).length;
  const due = () => {
    const n = Date.now();
    return CA.lessonList.flatMap(l => l.quiz).filter(q => (S.s.quiz[q.id] || {}).due < n);
  };
  const app = (w, a = '') => `<div class="app" data-w="${w}" data-a="${esc(a)}"></div>`,
    wspec = s => {
      const i = s.indexOf(':');
      return i < 0 ? app(s) : app(s.slice(0, i), s.slice(i + 1));
    };
  const head = (t, p) => `<h1>${t}</h1>${p ? `<p class="lead">${inl(p)}</p>` : ''}`,
    meter = p =>
      `<div class="meter" role="progressbar" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100" aria-label="Progress"><b style="width:${p}%"></b></div>`;

  CA.chrome = () => {
    const c = location.hash.slice(1) || 'home',
      act = a =>
        c === a ||
        (a === 'curriculum' && /^(lesson|module)-/.test(c)) ||
        (a === 'campaign' && c.startsWith('mission-')) ||
        (a === 'escape' && c.startsWith('case-')) ||
        (a === 'archive' && c.startsWith('file-')) ||
        (a === 'unsolved' && c.startsWith('unsolved-')) ||
        (a === 'lab' && c.startsWith('lab-'));
    const n = {
      curriculum: `${CA.lessonList.filter(l => done(l.id)).length}/${CA.lessonList.length}`,
      campaign: `${CA.missions.filter(m => (S.s.missions[m.n] || {}).solved).length}/${CA.missions.length}`,
      revision: due().length || '',
      mistakes: S.s.mistakes.length || '',
    };
    const ca = $('#nav a:focus') && document.activeElement.getAttribute('href');
    $('#nav').innerHTML =
      `<a class="n" href="#home"${c === 'home' ? ' aria-current="page"' : ''}>Headquarters</a>` +
      GROUP.map(
        ([g, l]) =>
          `<h4>${g}</h4>${l.map(i => `<a class="n" href="#${i}"${act(i) ? ' aria-current="page"' : ''}>${page(i)[1]}<span>${n[i] ?? ''}</span></a>`).join('')}`,
      ).join('');
    if (ca) {
      const e = $(`#nav a[href="${ca}"]`);
      e && e.focus();
    }
    const r = S.rank();
    $('#rank').innerHTML = `${r.name} · ${S.s.xp} XP<i><b style="width:${r.pct}%"></b></i>`;
  };

  /* ---------- Headquarters ---------- */
  R.home = () => {
    const L = CA.lessonList,
      next = L.find(l => !done(l.id)) || L[0],
      last = Object.entries(S.s.seen).sort((a, b) => b[1] - a[1])[0],
      cont = last && CA.lessonById[last[0]] && !done(last[0]) ? CA.lessonById[last[0]] : next,
      st = S.streak(),
      dd = S.s.daily[S.day()];
    main().innerHTML = `<div class="hero"><div class="t"><h1>The Cipher Academy</h1><p>Every message hides a story. Every cipher has a weakness.</p><div class="row"><a class="b p" href="#lesson-${cont.id}">${S.s.xp ? 'Continue: ' + cont.title : 'Begin training'}</a><a class="b" href="#campaign">Take a mission</a></div></div><div style="padding:10px 0"><svg viewBox="-30 -30 460 460" class="wheel" role="img" aria-label="Brass cipher wheel. Drag to turn it."><g id="hw">${CA.wheelSVG(AZ, 0)}</g></svg></div></div><div class="telegram scan" style="margin:-1px calc(-1*clamp(16px,3.6vw,52px)) 0;padding:18px clamp(24px,4vw,56px)"><span id="ht"></span></div>
    <section class="blk"><div class="two"><div><h2>Today</h2><div class="list"><a href="#daily"><i>${dd ? '✓' : '○'}</i>Daily cipher<small>${dd ? 'solved' : '30 XP'}</small></a><a href="#revision"><i>${due().length ? '○' : '✓'}</i>Revision<small>${due().length} due</small></a><a href="#lesson-${next.id}"><i>○</i>${next.title}<small>${next.mins} min</small></a><a href="#mission-${(CA.missions.find(m => !(S.s.missions[m.n] || {}).solved) || CA.missions[0]).n}"><i>○</i>Next mission<small>campaign</small></a></div></div><div><h2>Your record</h2>${stats(stat('Rank', S.rank().name), stat('Streak', st + (st === 1 ? ' day' : ' days')), stat('Accuracy', S.s.total ? Math.round((S.s.right / S.s.total) * 100) + '%' : '–'))}<p style="margin-top:16px">${S.rank().next ? `${S.rank().next[0] - S.s.xp} XP to ${S.rank().next[1]}.` : 'The highest rank.'} <a href="#progress">Full record</a></p></div></div></section>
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
    let rot = 7,
      drag = null;
    const T = 'EVERY MESSAGE HIDES A STORY. EVERY CIPHER HAS A WEAKNESS.',
      ct = CA.enc('caesar', T, { shift: 7 }),
      g = $('#hw [data-rot]');
    const show = () => {
      const k = CA.mod26(Math.round(rot));
      g.style.transform = `rotate(${(-rot / 26) * 360}deg)`;
      $('#ht').textContent = CA.dec('caesar', ct, { shift: k === 7 ? 0 : CA.mod26(k - 7) }) + (k === 0 ? '' : '');
    };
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

  R.curriculum = () => {
    const tags = [...new Set(CA.lessonList.flatMap(l => l.tags))].sort();
    main().innerHTML =
      head(
        'Curriculum',
        `${CA.lessonList.length} lessons in nine modules. Start at the beginning, or filter for what you need: lessons link to their prerequisites.`,
      ) +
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

  /* ---------- Lesson ---------- */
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

  /* ---------- Laboratory ---------- */
  const LG = [
    ['Classical ciphers', 0, 34],
    ['Encodings', 34, 48],
    ['Codebreaking', 48, 62],
    ['Modern and other', 62, 99],
  ];
  R.lab = id => {
    const t = CA.LAB.find(x => x[0] === id);
    if (!t) {
      main().innerHTML =
        head(
          'Cipher laboratory',
          `${CA.LAB.length} working instruments. Everything runs on this page; nothing you type is sent anywhere.`,
        ) +
        LG.map(
          ([n, a, b]) =>
            `<section class="blk"><h2>${n}</h2><div style="display:flex;flex-wrap:wrap;gap:8px">${CA.LAB.slice(a, b)
              .map(x => `<a class="b s" href="#lab-${x[0]}">${x[1]}</a>`)
              .join('')}</div></section>`,
        ).join('');
      return;
    }
    const L = CA.lessonById[t[4] || t[0]] || CA.lessonById[t[0] + '-cipher'],
      c = CA.ciphers[t[0]],
      ref = CA.refs[t[0]];
    main().innerHTML = `<p><a href="#lab">← All instruments</a></p><h1>${t[1]}</h1>${wspec(t[3])}${
      L
        ? `<div class="doc"><h2 style="margin-top:0">What this does</h2>${md(L.sec.concept || '')}<h2>How it works</h2>${md(
            (L.sec.how || '')
              .split('\n')
              .filter(l => !/^\{\{/.test(l))
              .join('\n'),
          )}${ref ? `<h2>Weakness</h2><p>${inl(ref.weak)}</p>` : ''}<p><a class="b" href="#lesson-${L.id}">Open the full lesson: ${L.title}</a></p></div>`
        : ''
    }`;
    if (c) $('main .app').scrollIntoView({ block: 'nearest' });
  };
  R.enigma = () => {
    main().innerHTML =
      head(
        'Enigma simulator',
        'A faithful electrical model of the army and navy machines: rotors I to VIII, ring settings, double stepping, plugboard. Checked against a real 1941 message. Your keyboard works too.',
      ) +
      app('enigma', 'full') +
      `<div class="doc"><h2 style="margin-top:0">Try this</h2>${md('1. Set rotors **II, IV, V**, reflector **B**, rings **B, U, L**, start **B, L, A**, and plugs ‹AV BS CG DL FU HZ IN KM OW RX›.\n2. Paste ‹EDPUDNRGYSZRCXNUYTPOMRMBOFKTBZREZKMLXLVEFGUEYSIO› into the message box.\n3. Read the tape: *Aufklärungsabteilung von Kurtinowa*, a reconnaissance unit reporting from the Russian front on 7 July 1941.\n\nWhy does the same setting both encrypt and decrypt? How does the current find its way through? Start with [[enigma-overview]], then see how it was beaten in [[enigma-broken]] and [[bombe]].')}</div>`;
  };
  R.workbench = () => {
    const s0 = S.s.tools.wb || CA.samples.vig;
    main().innerHTML =
      head(
        'Cryptanalysis workbench',
        'Paste a ciphertext once and run every instrument on it. Work down the page: identify, measure, attack.',
      ) +
      `<div class="app"><label class="f w"><span>Ciphertext</span><textarea id="wt" rows="5" spellcheck="false">${esc(s0)}</textarea></label><div class="row"><button class="b s" data-l="sub">Load a substitution</button><button class="b s" data-l="vig">a Vigenère</button><button class="b s" data-l="col">a transposition</button><button class="b s" data-l="pf">a Playfair</button><button class="b s" id="wc">Letters only, in fives</button></div><div id="wi"></div></div><div class="tabs" id="wb"></div><div id="wo"></div>`;
    const T = [
      ['Identify', 'ident'],
      ['Frequencies', 'freq'],
      ['N-grams', 'ngrams'],
      ['Period (IC)', 'ic'],
      ['Kasiski', 'kasiski'],
      ['Crib drag', 'crib'],
      ['Caesar', 'brute'],
      ['Substitution', 'solver'],
      ['Vigenère', 'jobtool:vigenere'],
      ['Columnar', 'jobtool:columnar'],
      ['Playfair', 'jobtool:playfair'],
      ['Dictionary', 'jobtool:dictionary'],
      ['Entropy', 'entropy'],
      ['English score', 'score'],
    ];
    let cur = 0,
      tm;
    $('#wb').innerHTML = T.map((t, i) => `<button class="b s" data-i="${i}">${t[0]}</button>`).join('');
    const run = () => {
      const t = $('#wt').value;
      S.s.tools.wb = t.slice(0, 20000);
      S.save();
      const r = CA.an.identify(t),
        n = CA.clean(t).length;
      $('#wi').innerHTML = stats(
        stat('Letters', n),
        stat('IC', CA.an.ic(t).toFixed(4)),
        stat('Best guess', r.list[0] ? r.list[0].name : 'too short', 'gold'),
      );
      $$('#wb .b').forEach((b, i) => b.classList.toggle('on', i === cur));
      $('#wo').innerHTML = wspec(T[cur][1]);
      CA.mount($('#wo'));
      feed($('#wo .app'), t);
    };
    $('#wb').onclick = e => {
      const b = e.target.closest('[data-i]');
      if (b) {
        cur = +b.dataset.i;
        run();
      }
    };
    $('#wt').oninput = () => {
      clearTimeout(tm);
      tm = setTimeout(run, 350);
    };
    $$('[data-l]').forEach(
      b =>
        (b.onclick = () => {
          $('#wt').value = CA.samples[b.dataset.l];
          run();
        }),
    );
    $('#wc').onclick = () => {
      $('#wt').value = CA.group(CA.clean($('#wt').value));
      run();
    };
    run();
  };
  const feed = (CA.feed = (el, t) => {
    if (!el) return;
    const f = $('[data-k=t]', el) || $('textarea[data-t]', el) || $('textarea[data-c]', el) || $('[data-k=c]', el);
    if (!f) return;
    const b = $('[data-m=dec]', el);
    if (b) b.click();
    f.value = t;
    f.dispatchEvent(new Event('input', { bubbles: true }));
  });
  R.attacks = () => {
    main().innerHTML =
      head(
        'Attack simulator',
        'Eight attacks on toy systems built for the purpose. Each shows a mistake that real designs have made and the fix that followed. Nothing here touches a real target.',
      ) +
      ['timing', 'power', 'fault', 'mitm', 'extend', 'nonce', 'differential', 'linear', 'mitmdh']
        .map(w => app(w))
        .join('');
  };
  CA.w('agents', {
    title: 'Send one message safely',
    note: 'Agent Wren in Lisbon must tell Agent Moss in Oslo where to meet. Choose the protections, then the adversary’s move.',
    fields: [
      ['m', 'Message', 'wide', 'Meet at the lighthouse, Thursday 9 pm'],
      ['e', 'Encrypt', 'check', true],
      ['a', 'Authenticate each message (MAC)', 'check', false],
      ['s', 'Number the messages', 'check', false],
      ['k', 'Verify who is at the other end', 'check', false],
      [
        'x',
        'Adversary',
        'select',
        'read',
        [
          ['read', 'Listens'],
          ['edit', 'Alters the message in transit'],
          ['replay', 'Records it and sends it again next week'],
          ['fake', 'Pretends to be Moss from the start'],
        ],
      ],
    ],
    run: v => {
      const k = CA.hash.sha256(CA.utf8('session')),
        n = Array(12).fill(5),
        p = CA.utf8(v.m),
        c = v.e ? CA.chachaXor(p, k, n) : p,
        t = CA.hash.hmac(k, c).slice(0, 8);
      let bad,
        good,
        got = v.m;
      if (v.x === 'read') {
        v.e
          ? (good = 'The adversary records bytes and learns only when the message was sent and how long it is.')
          : (bad = 'The adversary reads every word.');
      }
      if (v.x === 'edit') {
        const d = [...c];
        const i = v.m.search(/\d/);
        if (i >= 0) d[i] ^= 57 ^ 54;
        else d[0] ^= 1;
        got = CA.from8(v.e ? CA.chachaXor(d, k, n) : d);
        v.a
          ? (good = 'The tag does not match. Moss discards the message.')
          : (bad = `Moss reads: “${got}”. ${v.e ? 'Encryption alone did not help: flipping a ciphertext bit flips the same plaintext bit.' : ''}`);
      }
      if (v.x === 'replay')
        v.a && v.s
          ? (good = 'The number has been used already. Moss ignores it.')
          : (bad = v.s
              ? 'The number is there, but without a MAC the adversary simply changes it.'
              : 'A week later the same valid message arrives. Moss goes back to the lighthouse.');
      if (v.x === 'fake')
        v.k
          ? (good = 'The impostor cannot sign with Moss’s key. Wren stops before sending anything.')
          : (bad = 'Wren sets up a perfectly encrypted channel with the adversary.');
      return `<p class="note">On the wire:</p><div class="out">${h(v.e ? CA.hex(c) : v.m)}${v.a ? `<b class="gold"> ${CA.hex(t)}</b>` : ''}${v.s ? ' #1' : ''}</div><p class="${bad ? 'bad' : 'good'}" style="font-size:21px">${h(bad || good)}</p>${v.e && v.a && v.s && v.k ? '<p class="note">All four together are, in outline, what TLS and secure messengers give you: confidentiality, integrity, freshness and authentication.</p>' : '<p class="note">Try each adversary in turn. No single protection stops all four.</p>'}`;
    },
  });
  R.agents = () => {
    main().innerHTML =
      head(
        'Secure exchange simulator',
        'Encryption is one of four separate protections. Take each away and watch what goes wrong.',
      ) +
      app('agents') +
      app('padlocks') +
      app('ratchet') +
      app('login');
  };
  R.console = () => {
    const EX = {
      'Caesar from scratch':
        'const text = "WKLV LV D VHFUHW";\nfor (let k = 0; k < 26; k++) {\n  const p = [...text].map(c => {\n    if (c < "A" || c > "Z") return c;\n    return String.fromCharCode((c.charCodeAt(0) - 65 - k + 26) % 26 + 65);\n  }).join("");\n  print(k, p);\n}',
      'Index of coincidence':
        'const c = CA.enc("vigenere", "THIS MESSAGE WAS WRITTEN SO THAT YOU WOULD HAVE ENOUGH LETTERS TO MEASURE AND THE LONGER IT RUNS THE CLEARER THE PERIOD BECOMES", {key: "MOTH"});\nfor (let k = 1; k <= 10; k++) {\n  const ic = CA.an.periodIC(c, k);\n  print(k, ic.toFixed(4), "#".repeat(ic * 600));\n}',
      'Your own hill climber':
        '// Break a substitution with 25 lines of code\nconst secret = CA.enc("substitution", "THE ART OF WRITING IN CIPHER IS OLD BUT THE ART OF READING WHAT WAS NEVER MEANT FOR YOU IS OLDER STILL AND EVERY AGE HAS HAD ITS MASTERS", {key: "QUARTZ"});\nconst x = CA.clean(secret), r = CA.rng(7);\nlet key = [...CA.AZ], best = -99;\nconst dec = k => [...x].map(c => k[c.charCodeAt(0) - 65]).join("");\nfor (let round = 0; round < 12; round++) {\n  let k = CA.shuffle(CA.AZ, r), s = CA.an.score(dec(k));\n  for (let i = 0; i < 4000; i++) {\n    const n = [...k], a = r() * 26 | 0, b = r() * 26 | 0;\n    [n[a], n[b]] = [n[b], n[a]];\n    const t = CA.an.score(dec(n));\n    if (t > s) { k = n; s = t; }\n  }\n  if (s > best) { best = s; key = k; print(round, s.toFixed(3), dec(k).slice(0, 50)); }\n}\nprint(CA.an.segment(dec(key)));',
      'RSA with BigInt':
        'const p = 1000003n, q = 1000033n, n = p * q, e = 65537n;\nconst d = CA.nt.inv(e, (p - 1n) * (q - 1n));\nconst m = 123456789n;\nconst c = CA.nt.pow(m, e, n);\nprint("cipher", c);\nprint("plain ", CA.nt.pow(c, d, n));\nprint("attack", CA.nt.pollard(n));',
      'Enigma key search':
        '// Rotor order and plugs known, start position unknown\nconst cfg = {rotors:["II","I","III"], reflector:"B", rings:"AAA", plugs:"AR GK", pos:"KEB"};\nconst c = CA.enigmaRun(cfg, "WETTERBERICHTFUERDIENACHT");\nlet hits = 0;\nfor (const a of CA.AZ) for (const b of CA.AZ) for (const d of CA.AZ) {\n  const t = CA.enigmaRun({...cfg, pos: a + b + d}, c.slice(0, 6));\n  if (t === "WETTER") print(a + b + d, CA.enigmaRun({...cfg, pos: a + b + d}, c)), hits++;\n}\nprint(hits, "hit(s) in 17576 positions");',
    };
    main().innerHTML =
      head(
        'Programming lab',
        'Write JavaScript against the Academy’s own library. Your code runs in a separate worker with no access to the page and is stopped after 20 seconds.',
      ) +
      `<div class="app"><div class="row"><label class="f"><span>Start from</span><select id="cx">${Object.keys(EX)
        .map(k => `<option>${k}</option>`)
        .join(
          '',
        )}</select></label><button class="b p" id="cr">Run</button><button class="b" id="cs" disabled>Stop</button></div><label class="f w"><span>Code. Use print(…) for output</span><textarea id="cc" rows="16" spellcheck="false" style="font-size:15px;tab-size:2"></textarea></label><div class="out" id="co" style="min-height:140px;max-height:420px;overflow:auto" aria-live="polite"></div></div><div class="doc"><h2 style="margin-top:0">What you can call</h2>${md('| Call | Does |\n| ‹CA.enc(id, text, key)›, ‹CA.dec(…)› | Any classical cipher: ‹"vigenere", …, {key:"LEMON"}› |\n| ‹CA.codes.morse.enc(t)› | Encodings: morse, binary, hex, base64, baudot, bacon… |\n| ‹CA.an.ic›, ‹.periodIC›, ‹.kasiski›, ‹.score›, ‹.segment›, ‹.identify› | Analysis |\n| ‹CA.jobs.mono({text, method}, p => {})› | Full substitution solver |\n| ‹CA.nt.pow›, ‹.inv›, ‹.gcd›, ‹.crt›, ‹.isPrime›, ‹.pollard›, ‹.bsgs› | Number theory on BigInt |\n| ‹CA.enigma(cfg)›, ‹CA.enigmaRun(cfg, text)› | Enigma |\n| ‹CA.hash.sha256(bytes)›, ‹CA.aes.enc(block, key)›, ‹CA.utf8›, ‹CA.b64› | Modern primitives |\n| ‹CA.rng(seed)›, ‹CA.shuffle(array, rng)› | Repeatable randomness |\n\nCipher names: ' + CA.cipherList.map(c => '‹' + c.id + '›').join(', '))}</div>`;
    const cc = $('#cc'),
      co = $('#co');
    cc.value = S.s.tools.code || EX[Object.keys(EX)[0]];
    $('#cx').onchange = e => (cc.value = EX[e.target.value]);
    cc.oninput = () => {
      S.s.tools.code = cc.value;
      S.save();
    };
    cc.onkeydown = e => {
      if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('#cr').click();
    };
    let w, tm;
    const end = m => {
      clearTimeout(tm);
      w && w.terminate();
      w = null;
      $('#cr').disabled = false;
      $('#cs').disabled = true;
      if (m) co.textContent += m;
    };
    $('#cr').onclick = () => {
      co.textContent = '';
      const src =
        'const CA={data:{},jobs:{}};let __n=0,__b=[];const __f=()=>{if(__b.length)postMessage(__b.join("\\n")+"\\n");__b=[]};const print=(...a)=>{if(++__n>3000)throw Error("Stopped: more than 3000 lines");__b.push(a.map(x=>typeof x==="string"?x:JSON.stringify(x,(k,v)=>typeof v==="bigint"?String(v)+"n":v)).join(" "));if(__b.length>20)__f()};onmessage=e=>{Object.assign(CA.data,e.data);try{__user()}catch(x){__b.push("Error: "+x.message)}__f();postMessage(0)};\n' +
        CA.mods.map(f => '(' + f + ')(CA);').join('\n') +
        '\nfunction __user(){\n' +
        cc.value +
        '\n}';
      try {
        w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' })));
      } catch (e) {
        co.textContent = 'This browser does not allow workers here: ' + e.message;
        return;
      }
      $('#cr').disabled = true;
      $('#cs').disabled = false;
      w.onmessage = e => {
        if (e.data === 0) end(co.textContent ? '' : '(finished with no output)');
        else {
          co.textContent += e.data;
          co.scrollTop = co.scrollHeight;
        }
      };
      w.onerror = e => {
        e.preventDefault();
        end('Syntax error: ' + e.message);
      };
      w.postMessage({ quad: CA.data.quad, words: CA.data.words });
      tm = setTimeout(() => end('\n(stopped after 20 seconds)'), 20000);
    };
    $('#cs').onclick = () => end('\n(stopped)');
  };

  /* ---------- Generated challenges ---------- */
  const POOL = {
      1: ['caesar', 'atbash', 'rot13', 'railfence'],
      2: ['affine', 'keyword', 'columnar', 'polybius', 'scytale'],
      3: ['vigenere', 'beaufort', 'gronsfeld', 'substitution', 'route'],
      4: ['playfair', 'bifid', 'adfgvx', 'autokey', 'myszkowski'],
    },
    KEYW = words('HARBOUR LANTERN WINTER CIPHER RAVEN ORCHARD COMPASS THUNDER SILVER MARBLE FALCON GRANITE');
  const keyFor = (id, r) => {
    const w = KEYW[Math.floor(r() * KEYW.length)],
      w2 = KEYW[Math.floor(r() * KEYW.length)],
      n = (a, b) => a + Math.floor(r() * (b - a + 1));
    return (
      {
        caesar: { shift: n(1, 25) },
        affine: { a: [3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25][n(0, 10)], b: n(1, 25) },
        railfence: { rails: n(2, 5) },
        scytale: { faces: n(3, 6) },
        gronsfeld: { key: String(n(1000, 99999)) },
        substitution: { key: CA.shuffle(AZ, r).join('') },
        route: { cols: n(5, 8) },
        polybius: { key: '' },
        bifid: { key: w, period: n(5, 9) },
        adfgvx: { key: w, key2: w2 },
      }[id] || (CA.ciphers[id].keys.length ? { key: w } : {})
    );
  };
  const KNOWN = { playfair: 1, bifid: 1, adfgvx: 1, autokey: 1, substitution: 0, myszkowski: 1, keyword: 0 };
  const makeChallenge = (CA.makeChallenge = (seed, lvl, id) => {
    const r = CA.rng(seed);
    id = id || POOL[lvl][Math.floor(r() * POOL[lvl].length)];
    const k = keyFor(id, r),
      n = lvl > 2 || id === 'keyword' || id === 'affine' ? 3 : 1,
      L = CA.shuffle(CA.lines, r).slice(0, n),
      t = CA.clean(L.join(' '));
    return {
      id,
      k,
      text: L.join(' '),
      plain: t,
      ct: CA.ciphers[id].out === 'digits' ? CA.enc(id, t, k) : CA.group(CA.enc(id, t, k)),
      key: CA.ciphers[id].keys.map(q => `${q.label}: ${k[q.k] ?? q.def}`).join('; ') || 'no key',
      give: KNOWN[id],
    };
  });
  const chalUI = (el, c, o) => {
    const ks = c.give;
    el.innerHTML = `<div class="telegram scan">${esc(c.ct)}</div>${o.show || ks ? `<p style="margin:12px 0">${o.show || ks ? `<b>${CA.ciphers[c.id].name}</b>` : ''}${ks ? `. ${esc(c.key)}` : ''}</p>` : ''}<div class="app"><label class="f w"><span>Plaintext (spaces do not matter)</span><textarea data-ans rows="2"></textarea></label><div class="row"><button class="b p s" data-go>Submit</button><button class="b s" data-h>Hint</button><button class="b s" data-cp>Copy ciphertext</button><button class="b s" data-wb>Open in workbench</button><button class="b s" data-rv>Reveal</button></div><p data-m aria-live="polite"></p></div>${app('cipher', c.id)}`;
    const m = $('[data-m]', el);
    let hn = 0;
    if (!(o.show || ks)) $$('.app', el)[1].remove();
    $('[data-go]', el).onclick = () => {
      if (CA.check($('[data-ans]', el).value, [c.plain])) {
        m.className = 'good';
        m.innerHTML = `Solved. ${CA.ciphers[c.id].name}, ${esc(c.key)}.<br>${esc(c.text)}`;
        o.ok && o.ok(hn);
        o.ok = null;
      } else {
        m.className = 'bad';
        m.textContent = 'Not yet. Check for a slip, or take a hint.';
      }
    };
    $('[data-h]', el).onclick = () => {
      m.className = '';
      m.textContent = [
        `It is a ${CA.ciphers[c.id].family.toLowerCase()} cipher.`,
        `Specifically, ${CA.ciphers[c.id].name}.`,
        `The message begins “${c.plain.slice(0, 8)}”.`,
        c.key,
      ][Math.min(hn++, 3)];
    };
    $('[data-cp]', el).onclick = e => CA.copy(c.ct, e.target);
    $('[data-wb]', el).onclick = () => {
      S.s.tools.wb = c.ct;
      S.save();
      location.hash = 'workbench';
    };
    $('[data-rv]', el).onclick = () => {
      m.className = '';
      m.innerHTML = `${esc(c.text)}<br>${CA.ciphers[c.id].name}, ${esc(c.key)}.`;
      o.ok = null;
    };
  };
  R.daily = () => {
    const d = S.day(),
      wd = new Date().getDay(),
      lvl = [3, 1, 1, 2, 2, 3, 4][wd];
    main().innerHTML =
      head('Daily cipher', 'One intercept a day, the same for everyone. Easy on Monday, hard by Saturday.') +
      `<p>${new Date().toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' })}. ${S.s.daily[d] ? '<b class="good">Already solved today.</b>' : ''} You have solved ${Object.keys(S.s.daily).length}.</p><div id="dc"></div>`;
    chalUI($('#dc'), makeChallenge('daily' + d, lvl), {
      ok: hn => {
        if (!S.s.daily[d]) {
          S.s.daily[d] = 1;
          S.xp(Math.max(10, 30 - hn * 5) + lvl * 5, 'Daily cipher');
        }
      },
    });
  };
  R.generator = () => {
    main().innerHTML =
      head(
        'Message generator',
        'Make a challenge for yourself, or encipher a message for a friend and send them the result.',
      ) +
      `<div class="app"><h4>A random intercept</h4><div class="row"><label class="f"><span>Difficulty</span><select id="gl"><option value="1">Cadet</option><option value="2">Junior</option><option value="3">Field</option><option value="4">Senior</option></select></label><label class="f"><span>Cipher</span><select id="gc"><option value="">Surprise me</option>${Object.values(
        POOL,
      )
        .flat()
        .map(i => `<option value="${i}">${CA.ciphers[i].name}</option>`)
        .join(
          '',
        )}</select></label><button class="b p" id="gg">New message</button></div></div><div id="go"></div><div class="app"><h4>A message of your own</h4><div class="row">${CA.fields(
        [
          ['m', 'Message', 'area', 'The key is under the third flowerpot'],
          ['c', 'Cipher', 'select', 'vigenere', CA.cipherList.map(c => [c.id, c.name])],
          ['k', 'Keyword', 'text', 'GARDEN'],
        ],
        'gen',
      )}</div><div class="telegram" id="gt"></div><button class="b s" id="gy" style="justify-self:start">Copy message for a friend</button></div>`;
    const n = () =>
        chalUI($('#go'), makeChallenge(CA.fresh(), +$('#gl').value, $('#gc').value || null), {
          ok: hn => S.xp(Math.max(4, 12 - 2 * hn), 'Intercept solved'),
        }),
      mine = () => {
        const v = CA.vals($('#gt').parentNode),
          c = CA.ciphers[v.c],
          k = {};
        const num = [...CA.clean(v.k || 'A')].reduce((a, x) => a + x.charCodeAt(0) - 64, 0);
        c.keys.forEach(q => {
          if (q.type === 'word' || q.type === 'text') {
            if (q.k === 'key' && v.k && c.id !== 'hill' && c.id !== 'chaocipher') k.key = v.k;
          }
        });
        if (c.id === 'caesar') k.shift = (num % 25) + 1;
        $('#gt').textContent =
          CA.enc(v.c, v.m, k) +
          '\n\n' +
          c.name +
          (c.keys.length ? '. ' + c.keys.map(q => q.label + ': ' + (k[q.k] ?? q.def)).join('; ') : '');
      };
    $('#gg').onclick = () => {
      n();
      CA.mount($('#go'));
    };
    $('#gt').parentNode.oninput = mine;
    $('#gy').onclick = e => CA.copy($('#gt').textContent, e.target);
    mine();
    n();
  };
  R.identify = () => {
    let sc = 0,
      n = 0;
    const T = [
        'caesar',
        'substitution',
        'vigenere',
        'columnar',
        'playfair',
        'adfgvx',
        'homophonic',
        'polybius',
        'bifid',
        'autokey',
        'nihilist',
      ],
      E = ['morse', 'base64', 'hex', 'bacon', 'binary', 'baudot'];
    const next = () => {
      const r = CA.rng(CA.fresh()),
        all = [...T, ...E],
        id = all[Math.floor(r() * all.length)],
        txt = CA.shuffle(CA.lines, r).slice(0, 4).join(' '),
        k = CA.ciphers[id] && keyFor(id, r),
        ct = E.includes(id)
          ? CA.codes[id].enc(txt.slice(0, 40))
          : CA.ciphers[id].out === 'digits'
            ? CA.enc(id, txt, k).slice(0, 260)
            : CA.group(CA.enc(id, CA.clean(txt), k)),
        nm = i => (E.includes(i) ? CA.codes[i].name : CA.ciphers[i].name),
        op = CA.shuffle(
          [
            id,
            ...CA.shuffle(
              all.filter(x => x !== id),
              r,
            ).slice(0, 3),
          ],
          r,
        ),
        why = CA.an.identify(ct).list[0];
      $('#iq').innerHTML =
        `<div class="telegram">${esc(ct)}</div><div class="quiz" style="margin-top:16px"><p>What produced this?</p>${op.map(o => `<button class="opt" data-o="${o}">${nm(o)}</button>`).join('')}<div class="exp"></div></div><button class="b p" id="nx">Next</button>`;
      $$('.opt').forEach(
        b =>
          (b.onclick = () => {
            const ok = b.dataset.o === id;
            n++;
            sc += ok;
            S.s.total++;
            if (ok) {
              S.s.right++;
              S.xp(5, 'Identified');
            } else S.save();
            $$('.opt').forEach(x => {
              x.disabled = true;
              if (x.dataset.o === id) x.classList.add('y');
            });
            if (!ok) b.classList.add('x');
            const ref = CA.refs[id];
            $('.exp').innerHTML = `<b>${nm(id)}.</b> ${ref ? inl(ref.tell) : why ? esc(why.why) : ''}`;
            $('#is').textContent = `${sc} of ${n}`;
          }),
      );
      $('#nx').onclick = next;
    };
    main().innerHTML =
      head(
        'Identification quiz',
        'Half of codebreaking is knowing what you are looking at. Look for alphabet size, group length, evenness, missing letters.',
      ) +
      `<p>Score: <b id="is">0 of 0</b> · <a href="#lesson-recognise">How to recognise a cipher</a></p><div id="iq"></div>`;
    next();
  };

  /* ---------- Campaign ---------- */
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

  /* ---------- Escape room ---------- */
  R.escape = () => {
    main().innerHTML =
      head(
        'Cryptographic escape room',
        'Each case is a chain of locked documents. The answer to one is evidence for the next. Everything you need has been taught in the curriculum, and every case can be solved from what is on the page.',
      ) +
      `<div class="cards">${CA.cases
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

  /* ---------- Records ---------- */
  R.archive = () => {
    main().innerHTML =
      head(
        'Historical archive',
        'Seventeen files. Each separates what is documented from what is argued about. Images are drawn for the Academy; links lead to the original documents and photographs.',
      ) +
      `<div class="cards">${CA.archive.map(a => `<a class="card" href="#file-${a.id}"><h3>${a.title}</h3><p>${a.tease}</p><span class="k"><span>${a.years}</span><span>${a.status}</span></span></a>`).join('')}</div>`;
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
        `<div class="cards">${CA.unsolved.map(a => `<a class="card" href="#unsolved-${a.id}"><h3>${a.title}</h3><p>${a.tease}</p><span class="k"><span>${a.years}</span><span>${a.status}</span></span></a>`).join('')}</div>`;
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
          return `<div><h4>${CA.ciphers[id].name}</h4>${stats(stat('IC', CA.an.ic(n).toFixed(4)), stat('Entropy', CA.an.entropy([...n]).toFixed(2)), stat('Length', n.length), stat('Keys', `<span style="font-size:19px">${inl(r.keys || '–')}</span>`))}${CA.bars(f, [...AZ], { h: 90, fmt: x => x })}<p class="note">${inl(r.weak || '')}</p></div>`;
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

  /* ---------- Desk ---------- */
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
      `<div class="app"><h4>Minutes a day, last four weeks</h4>${CA.bars(
        days.map(d => Math.round(s.days[d] || 0)),
        days.map((d, i) => (i % 7 === 6 || !i ? d.slice(5) : '')),
        { h: 110, fmt: x => x + ' min', alt: 'Study minutes per day' },
      )}</div><div class="two"><div class="app"><h4>Modules</h4>${CA.hb(
        CA.modules
          .map(m => [`${m.n}. ${m.title}`, mdone(m), `${mdone(m)}/${m.lessons.length}`])
          .map((r, i) => [r[0], r[1] / CA.modules[i].lessons.length, r[2]]),
        { max: 1 },
      )}</div><div class="app"><h4>Cipher families</h4>${CA.hb(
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
    const M = S.s.mistakes;
    main().innerHTML =
      head('Mistake log', 'The most useful page you own. Each entry returns in revision until you get it right.') +
      (M.length
        ? `<div class="doc">${M.slice(0, 80)
            .map(
              m =>
                `<div style="border-bottom:1px solid #cdbf9c;padding:12px 0"><p style="margin:0"><b>${inl(m.q)}</b></p><p style="margin:4px 0">You said: ${inl(String(m.given))}. Answer: <b>${inl(m.right)}</b>.</p><small>${new Date(m.t).toLocaleDateString('en')} · <a href="#lesson-${m.lesson}">${(CA.lessonById[m.lesson] || {}).title || ''}</a></small></div>`,
            )
            .join('')}<p style="margin-top:20px"><a class="b p" href="#revision">Revise these</a></p></div>`
        : '<p>Nothing here yet.</p>');
  };
  R.revision = () => {
    main().innerHTML =
      head(
        'Revision',
        'Questions come back after 1, 3, 7, 16 and 35 days, sooner if you miss them. Glossary cards fill any gaps.',
      ) +
      '<div class="tabs"><button class="b s on" data-r="q">Due questions</button><button class="b s" data-r="g">Glossary cards</button></div><div id="rv"></div>';
    const q = () => {
        const D = due();
        if (!D.length) {
          const seen = CA.lessonList.flatMap(l => l.quiz).filter(x => S.s.quiz[x.id]);
          $('#rv').innerHTML =
            `<p>${seen.length ? 'Nothing is due. Come back tomorrow, or practise anyway:' : 'Answer questions in lessons and they will return here for review.'}</p>`;
          if (seen.length) card(seen[Math.floor(Math.random() * seen.length)]);
          return;
        }
        $('#rv').innerHTML = `<p>${D.length} due.</p>`;
        card(D[0]);
      },
      card = x => {
        const d = document.createElement('div');
        d.className = 'doc';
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
          b.dataset.r === 'q' ? q() : g();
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
      `${CA.noStore ? '<p class="warn">This browser is blocking storage, so progress will be lost when you close the page.</p>' : ''}<div class="app"><label class="f w"><span>Record (copy to save; paste to restore)</span><textarea id="rx" rows="7" spellcheck="false">${esc(JSON.stringify(S.s))}</textarea></label><div class="row"><button class="b p s" id="rc">Copy</button><button class="b s" id="ri">Restore from the box</button><button class="b s" id="rd">Erase all progress</button></div><p id="rm" aria-live="polite"></p></div>`;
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

  /* ---------- Examination ---------- */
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
      '<button class="b p" id="xs">Begin</button><div id="xb"></div>';
    $('#xs').onclick = () => {
      $('#xs').hidden = true;
      const Q = CA.modules.flatMap(m =>
        CA.shuffle(
          m.lessons.flatMap(l => l.quiz),
          CA.rng(CA.fresh()),
        ).slice(0, 2),
      );
      let i = 0,
        ok = 0,
        op = 0;
      const B = $('#xb'),
        next = () => {
          if (i >= Q.length) return ops();
          B.innerHTML = `<div class="doc"><p>Question ${i + 1} of ${Q.length}</p></div>`;
          $('.doc', B).append(
            CA.quizEl(Q[i], undefined, r => {
              ok += r;
              i++;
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
              ops();
            } else $('#xm').textContent = 'No.';
          };
          $('#xk').onclick = () => {
            $('#xm').innerHTML = `It read: <b>${esc(o.ans[0])}</b> <button class="b s" id="xn">Continue</button>`;
            $('#xn').onclick = () => {
              op++;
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
      let opsOk = 0;
      const fin = () => {
        const sc = Math.round((ok / Q.length) * 100),
          pass = sc >= 70 && opsOk === 4,
          was = S.s.exam && S.s.exam.pass;
        S.s.exam = { score: sc, ops: opsOk, pass: pass || was, t: Date.now() };
        S.save();
        if (pass && !was) S.xp(600, 'Final examination');
        else S.check();
        B.innerHTML = `<div class="doc"><span class="stamp">${pass ? 'Commissioned' : 'Returned for training'}</span><h2>${sc}% on the questions, ${opsOk} of 4 intercepts</h2>${md(pass ? CA.examEnd : 'The questions you missed are in your [[mistakes|mistake log]]. Work through them in [[revision]] and sit again whenever you like.')}<p><button class="b" id="xr">Sit it again</button></p></div>`;
        $('#xr').onclick = R.exam;
      };
      next();
    };
  };

  /* ---------- Shell ---------- */
  const go = () => {
    const id = location.hash.slice(1) || 'home',
      m = id.match(/^(lesson|module|lab|mission|case|file|unsolved)-(.+)$/);
    document.body.classList.remove('nav');
    $('#menu').setAttribute('aria-expanded', 'false');
    const f = m ? R[m[1]] : R[id] || R.home;
    try {
      f(m && m[2]);
    } catch (e) {
      console.error(e);
      main().innerHTML = `<h1>This page failed to open</h1><p class="bad">${esc(e.message)}</p>`;
    }
    CA.mount(main());
    CA.chrome();
    const t = $('main h1');
    document.title = id === 'home' || !t ? 'The Cipher Academy' : t.textContent + ' · The Cipher Academy';
    scrollTo(0, 0);
    if (CA.booted) main().focus({ preventScroll: true });
    CA.booted = true;
  };
  CA.start = () => {
    window.addEventListener('hashchange', go);
    $('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', document.body.classList.toggle('nav'));
    document.addEventListener('click', e => {
      if (document.body.classList.contains('nav') && !e.target.closest('#side,#menu'))
        document.body.classList.remove('nav');
    });
    const D = $('#dlg'),
      I = $('#q'),
      H = $('#hits');
    let sel = 0,
      res = [];
    const draw = () => {
      res = CA.search(I.value);
      sel = Math.min(sel, Math.max(0, res.length - 1));
      H.innerHTML = I.value.trim()
        ? res
            .map((r, i) => `<a href="#${r.u}" class="${i === sel ? 'on' : ''}">${esc(r.t)}<small>${r.k}</small></a>`)
            .join('') ||
          '<p style="padding:14px">Nothing found. Try a cipher, a person or an idea: “nonce”, “Rejewski”, “entropy”.</p>'
        : '<p style="padding:14px" class="note">Search lessons, instruments, history and terms.</p>';
    };
    const openS = () => {
      I.value = '';
      sel = 0;
      draw();
      D.showModal();
      I.focus();
    };
    $('#find').onclick = openS;
    I.oninput = () => {
      sel = 0;
      draw();
    };
    I.onkeydown = e => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + res.length) % (res.length || 1);
        draw();
        const o = $('.on', H);
        o && o.scrollIntoView({ block: 'nearest' });
      } else if (e.key === 'Enter' && res[sel]) {
        location.hash = res[sel].u;
        D.close();
      }
    };
    H.onclick = e => {
      if (e.target.closest('a')) D.close();
    };
    D.onclick = e => {
      if (e.target === D) D.close();
    };
    document.addEventListener('keydown', e => {
      if (
        (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) ||
        (e.key === 'k' && (e.ctrlKey || e.metaKey))
      ) {
        e.preventDefault();
        if (!D.open) openS();
      }
    });
    let act = Date.now();
    ['pointerdown', 'keydown', 'scroll'].forEach(x => addEventListener(x, () => (act = Date.now()), { passive: true }));
    setInterval(() => {
      if (document.visibilityState === 'visible' && Date.now() - act < 120000) {
        S.touch(0.5);
        const m = location.hash.match(/^#lesson-(.+)/);
        if (m && CA.lessonById[m[1]]) {
          const l = (S.s.lessons[m[1]] = S.s.lessons[m[1]] || { time: 0 });
          l.time = (l.time || 0) + 0.5;
        }
        S.save();
      }
    }, 30000);
    go();
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && self === top)
      navigator.serviceWorker.register('sw.js').catch(() => {});
  };
})();
