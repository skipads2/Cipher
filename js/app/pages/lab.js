/* Laboratory, workbench, simulators and the programming lab. */
(function () {
  const { $, $$, md, inl, AZ, S, stat, stats, main, R, esc, words, page, done, mdone, due, app, wspec, head, meter } =
    CA.kit;
  const at = id => CA.LAB.findIndex(x => x[0] === id),
    LG = [
      ['Classical ciphers', 0, at('morse')],
      ['Encodings', at('morse'), at('freq')],
      ['Codebreaking', at('freq'), at('sha')],
      ['Modern and other', at('sha'), 999],
    ];
  /* One line that shows what an instrument does: a sample run for ciphers and codes, else its purpose. */
  const SAMPLE = 'ATTACK AT DAWN',
    DESC = {
      freq: 'Counts each letter and sets it against English. The first test for any ciphertext.',
      ngrams: 'Counts letter pairs, triples and repeats: the clues for Playfair and Vigenère.',
      identifier: 'Reads the statistics and names the likely cipher family.',
      bruteforce: 'All 25 Caesar shifts at once, best English first.',
      solver: 'Breaks a simple substitution by climbing towards English.',
      kasiski: 'Finds repeated sequences and the distances between them.',
      cribdrag: 'Slide a word you expect along the ciphertext and see what falls out.',
      pattern: 'Finds English words with the same letter pattern as an enciphered word.',
      entropy: 'How unpredictable a text or password really is, in bits.',
      autosolve: 'Paste anything. It removes encodings, guesses the cipher and breaks it.',
      enigmabreaker: 'Breaks Enigma from ciphertext alone: rotors, start and plugboard.',
      sha: 'Watch SHA-256 and MD5 change completely when one letter changes.',
      rsa: 'Make keys, encrypt and sign with numbers small enough to follow.',
      dh: 'Two parties agree a secret over an open line. Eve watches.',
      aesrounds: 'AES operation by operation: SubBytes, ShiftRows, MixColumns, AddRoundKey.',
      ecc: 'Points on an elliptic curve and how adding them works.',
      bombe: 'Turing and Welchman’s machine: a crib, a menu, and the stops.',
      numbers: 'Factor numbers and see why size makes RSA safe.',
      modinv: 'Euclid’s algorithm, step by step, to the inverse.',
    },
    preview = x => {
      if (DESC[x[0]]) return DESC[x[0]];
      const [kind, arg] = x[3].split(':');
      try {
        if (kind === 'cipher' && CA.ciphers[arg]) {
          const c = CA.enc(arg, SAMPLE);
          return `${SAMPLE} → ${(CA.ciphers[arg].out === 'digits' ? c : CA.group(c)).slice(0, 30)}`;
        }
        if (kind === 'code' && CA.codes[arg]) return `SOS → ${String(CA.codes[arg].enc('SOS')).slice(0, 34)}`;
      } catch (e) {}
      const w = CA.widgets[kind] || {},
        n =
          (typeof w.note === 'function' ? w.note(arg) : w.note) ||
          (typeof w.title === 'function' ? w.title(arg) : w.title) ||
          '';
      return String(n)
        .replace(/<[^>]+>/g, '')
        .split(/(?<=[.:])\s/)[0]
        .slice(0, 96);
    };
  R.lab = id => {
    const t = CA.LAB.find(x => x[0] === id);
    if (!t) {
      main().innerHTML =
        head(
          'Cipher laboratory',
          `${CA.LAB.length} working instruments. Everything runs on this page; nothing you type is sent anywhere.`,
        ) +
        `<label class="f w" style="max-width:420px"><span>Find an instrument</span><input id="lf" type="search" placeholder="e.g. vigenere, morse, rsa" autocomplete="off"></label>` +
        LG.map(
          ([n, a, b]) =>
            `<section class="blk"><h2>${n}</h2><div class="tools">${CA.LAB.slice(a, b)
              .map(
                x =>
                  `<a class="tool" href="#lab-${x[0]}" data-f="${esc((x[1] + ' ' + x[2] + ' ' + x[0]).toLowerCase())}"><b>${x[1]}</b><span>${esc(preview(x))}</span></a>`,
              )
              .join('')}</div></section>`,
        ).join('') +
        '<p id="lnone" hidden>No instrument matches. Try a shorter word.</p>';
      const F = $('#lf');
      F.oninput = () => {
        const q = F.value.trim().toLowerCase();
        $$('.tool').forEach(a => (a.hidden = !!q && !a.dataset.f.includes(q)));
        $$('main section.blk').forEach(s => (s.hidden = !$$('.tool:not([hidden])', s).length));
        $('#lnone').hidden = !!$$('.tool:not([hidden])').length;
      };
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
  R.solve = arg => {
    main().innerHTML =
      head(
        'Solve it for me',
        'The Academy’s solvers, run in order on whatever you paste. Then read the lesson for the cipher it found: the point is to learn why it fell.',
      ) +
      app('auto', arg || '') +
      `<div class="doc"><h2 style="margin-top:0">What it can and cannot do</h2>${md(
        '- It assumes the plaintext is **English**. It strips Morse, binary, hex, Base64 and other encodings first, up to five layers.\n- It breaks Caesar, Atbash, affine, simple and keyword substitution, Vigenère, Beaufort, Gronsfeld, autokey, rail fence, scytale, route and columnar transposition, Hill (2 × 2 and 3 × 3), Playfair, Bifid, keyed Polybius, ADFGX, ADFGVX and Nihilist.\n- Short texts are hard for any method. Below the [[information|unicity distance]] several keys give sensible English, so the verdict says *possible* rather than *solved*.\n- It will not break modern ciphers such as AES. That is the point of them: see [[i-brute]].\n- For machines, use the [[lab-enigmabreaker|Enigma breaker]] and the [[bombe]].',
      )}</div>`;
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
      ['Solve it for me', 'auto'],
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
  Object.assign(CA.kit, { feed });
})();
