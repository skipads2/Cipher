/* Generated challenges: daily cipher, message generator, identification quiz. */
(function () {
  const { $, $$, md, inl, AZ, S, stat, stats, main, R, esc, words, page, done, mdone, due, app, wspec, head, meter } =
    CA.kit;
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
      `<div class="app"><h2 class="h4">A random intercept</h2><div class="row"><label class="f"><span>Difficulty</span><select id="gl"><option value="1">Cadet</option><option value="2">Junior</option><option value="3">Field</option><option value="4">Senior</option></select></label><label class="f"><span>Cipher</span><select id="gc"><option value="">Surprise me</option>${Object.values(
        POOL,
      )
        .flat()
        .map(i => `<option value="${i}">${CA.ciphers[i].name}</option>`)
        .join(
          '',
        )}</select></label><button class="b p" id="gg">New message</button></div></div><div id="go"></div><div class="app"><h2 class="h4">A message of your own</h2><div class="row">${CA.fields(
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
})();
