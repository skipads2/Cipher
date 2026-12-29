/* Shared helpers for pages: the page list, the instrument list, small HTML builders and the navigation. */
(function () {
  const { h, $, $$, md, inl, AZ, store: S, stat, stats } = CA,
    main = () => $('main');
  const R = (CA.routes = {}),
    esc = h,
    words = s => s.split(' ');
  CA.PAGES = [
    ['curriculum', 'Curriculum', 'modules lessons course'],
    ['paths', 'Guided paths', 'course route beginner order'],
    ['placement', 'Placement test', 'level start where begin'],
    ['campaign', 'Training campaign', 'missions levels cadet'],
    ['escape', 'Escape room', 'cases puzzles story'],
    ['daily', 'Daily cipher', 'challenge today'],
    ['games', 'Games room', 'play puzzles fun cryptogram morse quiz memory'],
    ['practice', 'Hands-on practice', 'do it yourself encipher decipher break by hand exercises every cipher code'],
    ['lab', 'Cipher laboratory', 'tools encoder decoder'],
    ['solve', 'Solve it for me', 'automatic solver crack decode unknown'],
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
    ['autosolve', 'Solve it for me', 'automatic solver unknown cipher crack decode', 'auto', 'recognise'],
    ['autokeysolver', 'Autokey breaker', '', 'breaker:autokey', 'autokey'],
    ['hillsolver', 'Hill breaker', 'matrix', 'breaker:hill', 'hill'],
    ['bifidsolver', 'Bifid breaker', '', 'breaker:bifid', 'bifid'],
    ['adfgvxsolver', 'ADFGVX breaker', 'adfgx', 'breaker:adfgvx', 'adfgvx'],
    ['nihilistsolver', 'Nihilist breaker', '', 'breaker:nihilist', 'nihilist'],
    ['enigmabreaker', 'Enigma breaker', 'ciphertext only rotor', 'enigmabreak', 'enigma-broken'],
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
    ['Study', ['curriculum', 'paths', 'campaign', 'escape', 'daily', 'practice', 'games']],
    ['Instruments', ['solve', 'lab', 'workbench', 'enigma', 'attacks', 'agents', 'console', 'generator', 'identify']],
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
        (a === 'paths' && (c.startsWith('path-') || c === 'placement')) ||
        (a === 'games' && c.startsWith('games-')) ||
        (a === 'practice' && c.startsWith('practice-')) ||
        (a === 'campaign' && c.startsWith('mission-')) ||
        (a === 'escape' && c.startsWith('case-')) ||
        (a === 'archive' && c.startsWith('file-')) ||
        (a === 'unsolved' && c.startsWith('unsolved-')) ||
        (a === 'lab' && c.startsWith('lab-'));
    const n = {
      curriculum: `${CA.lessonList.filter(l => done(l.id)).length}/${CA.lessonList.length}`,
      campaign: `${CA.missions.filter(m => (S.s.missions[m.n] || {}).solved).length}/${CA.missions.length}`,
      revision: due().length || '',
      mistakes: S.s.mistakes.filter(m => !m.fixed).length || '',
    };
    const ca = $('#nav a:focus') && document.activeElement.getAttribute('href');
    $('#nav').innerHTML =
      `<a class="n" href="#home"${c === 'home' ? ' aria-current="page"' : ''}>Headquarters</a>` +
      GROUP.map(([g, l], gi) => {
        // a group folds away when its heading is pressed, but never while it holds the current page
        const shut = (S.s.ui.fold || []).includes(g) && !l.some(act);
        return `<button class="g" aria-expanded="${!shut}" aria-controls="ng${gi}" data-grp="${g}">${g}</button><div id="ng${gi}"${shut ? ' hidden' : ''}>${l.map(i => `<a class="n" href="#${i}"${act(i) ? ' aria-current="page"' : ''}>${page(i)[1]}<span>${n[i] ?? ''}</span></a>`).join('')}</div>`;
      }).join('');
    $('#nav').onclick = e => {
      const b = e.target.closest('button.g');
      if (!b) return;
      const f = (S.s.ui.fold = S.s.ui.fold || []),
        g = b.dataset.grp,
        x = f.indexOf(g);
      x < 0 ? f.push(g) : f.splice(x, 1);
      S.save();
      CA.chrome();
      $(`#nav button[data-grp="${g}"]`).focus();
    };
    if (ca) {
      const e = $(`#nav a[href="${ca}"]`);
      e && e.focus();
    }
    const r = S.rank();
    $('#rank').innerHTML = `${r.name} · ${S.s.xp} XP<i><b style="width:${r.pct}%"></b></i>`;
  };

  CA.kit = {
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
    GROUP,
  };
})();
