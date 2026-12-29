/* Instruments built on real historical ciphertexts. Every solved text here is checked by decryption in tests/content.test.js. */
(function () {
  const { w, stats, stat, hb } = CA,
    esc = CA.h,
    $ = CA.$,
    $$ = CA.$$,
    AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    KA = 'KRYPTOSABCDEFGHIJLMNQUVWXZ';
  const T = (CA.texts = {
    K1: 'EMUFPHZLRFAXYUSDJKZLDKRNSHGNFIVJYQTQUXQBQVYUVLLTREVJYQTMKYRDMFD',
    K2: 'VFPJUDEEHZWETZYVGWHKKQETGFQJNCEGGWHKKDQMCPFQZDQMMIAGPFXHQRLGTIMVMZJANQLVKQEDAGDVFRPJUNGEUNAQZGZLECGYUXUEENJTBJLBQCRTBJDFHRRYIZETKZEMVDUFKSJHKFWHKUWQLSZFTIHHDDDUVHDWKBFUFPWNTDFIYCUQZEREEVLDKFEZMOQQJLTTUGSYQPFEUNLAVIDXFLGGTEZFKZBSFDQVGOGIPUFXHHDRKFFHQNTGPUAECNUVPDJMQCLQUMUNEDFQELZZVRRGKFFVOEEXBDMVPNFQXEZLGREDNQFMPNZGLFLPMRJQYALMGNUVPDXVKPDQUMEBEDMHDAFMJGZNUPLGESWJLLAETG',
    K3: 'ENDYAHROHNLSRHEOCPTEOIBIDYSHNAIACHTNREYULDSLLSLLNOHSNOSMRWXMNETPRNGATIHNRARPESLNNELEBLPIIACAEWMTWNDITEENRAHCTENEUDRETNHAEOETFOLSEDTIWENHAEIOYTEYQHEENCTAYCREIFTBRSPAMHHEWENATAMATEGYEERLBTEEFOASFIOTUETUAEOTOARMAEERTNRTIBSEDDNIAAHTTMSTEWPIEROAGRIEWFEBAECTDDHILCEIHSITEGOEAOSDDRYDLORITRKLMLEHAGTDHARDPNEOHMGFMFEUHEECDMRIPFEIMEHNLSSTTRTVDOHW',
    K4: 'OBKRUOXOGHULBSOLIFBBWFLRVQQPRNGKSSOTWTQSJQSSEKZZWATJKLUDIAWINFBNYPVTTMZFPKWGDKZXTJCDIGKUHUAUEKCAR',
    Z340: [
      'HER>pl^VPk|1LTG2d',
      'Np+B(#O%DWY.<*Kf)',
      'By:cM+UZGW()L#zHJ',
      'Spp7^l8*V3pO++RK2',
      '_9M+ztjd|5FP+&4k/',
      'p8R^FlO-*dCkF>2D(',
      '#5+Kq%;2UcXGV.zL|',
      '(G2Jfj#O+_NYz+@L9',
      'd<M+b+ZR2FBcyA64K',
      '-zlUV+^J+Op7<FBy-',
      'U+R/5tE|DYBpbTMKO',
      '2<clRJ|*5T4M.+&BF',
      'z69Sy#+N|5FBc(;8R',
      'lGFN^f524b.cV4t++',
      'yBX1*:49CE>VUZ5-+',
      '|c.3zBK(Op^.fMqG2',
      'RcT+L16C<+FlWB|)L',
      '++)WCzWcPOSHT/()p',
      '|FkdW<7tB_YOB*-Cc',
      '>MDHNpkSzZO8A|K;+',
    ],
    Z340P:
      'IHOPEYOUAREHAVINGLOTSOFFUNINTRYINGTOCATCHMETHATWASNTMEONTHETVSHOWWHICHBRINGSUPAPOINTABOUTMEIAMNOTAFRAIDOFTHEGASCHAMBERBECAUSEITWILLSENDMETOPARADICEALLTHESOONER',
    DOI: 'When in the Course of human events it becomes necessary for one people to dissolve the political bands which have connected them with another and to assume among the powers of the earth the separate and equal station to which the Laws of Nature and of Nature’s God entitle them a decent respect to the opinions of mankind requires that they should declare the causes which impel them to the separation. We hold these truths to be self-evident that all men are created equal that they are endowed by their Creator with certain unalienable Rights that among these are Life Liberty and the pursuit of Happiness. That to secure these rights Governments are instituted among Men deriving their just powers from the consent of the governed',
    B2: '115 73 24 807 37 52 49 17 31 62 647 22 7 15',
  });
  const kv = (CA.kryptosVig = (c, k) =>
    [...c].map((x, i) => KA[(KA.indexOf(x) - KA.indexOf(k[i % k.length]) + 26) % 26]).join(''));
  const k3 = (CA.kryptosK3 = (c, m) => {
    const n = c.length;
    let s = '';
    for (let i = 0; i < n; i++) s += c[(m * (i + 1) - 1) % (n + 1)] || '·';
    return s;
  });
  w('kryptos', {
    title: 'Kryptos: three solved sections and one that is not',
    note: 'The letters are those on the sculpture (question marks left out). Sections 1 to 3 really decrypt here.',
    fields: [
      [
        's',
        'Section',
        'select',
        'K1',
        [
          ['K1', 'K1, solved'],
          ['K2', 'K2, solved'],
          ['K3', 'K3, solved'],
          ['K4', 'K4, method unknown'],
        ],
      ],
      ['k', 'Keyword (K1, K2, K4)', 'text', 'PALIMPSEST'],
      ['m', 'Step (K3)', 'int', 192, [2, 335]],
    ],
    run: (v, s) => {
      const c = T[v.s],
        k = CA.clean(v.k) || 'A';
      if (s.st.p !== v.s) {
        s.st.p = v.s;
        const d = { K1: 'PALIMPSEST', K2: 'ABSCISSA' }[v.s];
        if (d && k !== d) {
          $('[data-k=k]', s.el).value = d;
          return (
            CA.out(c, 'ct') +
            CA.out(kv(c, d)) +
            '<p class="note">The keyword known for this section has been filled in.</p>'
          );
        }
      }
      if (v.s === 'K3')
        return (
          CA.out(c, 'ct') +
          CA.out(k3(c, +v.m)) +
          `<p class="note">K3 only moves letters. Reading every 192nd letter, round and round, restores it. Try another step, then 192. The passage paraphrases Howard Carter’s account of opening Tutankhamun’s tomb.</p>`
        );
      const p = kv(c, k);
      if (v.s !== 'K4')
        return (
          CA.out(c, 'ct') +
          CA.out(p) +
          `<p class="note">Vigenère, but with an alphabet that begins KRYPTOS. ${v.s === 'K1' ? 'IQLUSION is spelled that way on the sculpture.' : 'After the sculptor’s correction in 2006, the ending should read X LAYER TWO.'}</p>`
        );
      const cr = [
          [21, 'EASTNORTHEAST'],
          [63, 'BERLINCLOCK'],
        ],
        ks = al =>
          cr.map(([o, t]) => [...t].map((x, i) => al[(al.indexOf(c[o + i]) - al.indexOf(x) + 26) % 26]).join('')),
        test = (al, L) => {
          const m = {};
          for (const [o, t] of cr)
            for (let i = 0; i < t.length; i++) {
              const r = (o + i) % L,
                q = al[(al.indexOf(c[o + i]) - al.indexOf(t[i]) + 26) % 26];
              if (m[r] && m[r] !== q) return false;
              m[r] = q;
            }
          return true;
        },
        ok = al => [...Array(26).keys()].map(i => i + 1).filter(L => test(al, L));
      return (
        CA.out(c, 'ct') +
        CA.out(p) +
        `<h2 class="h4">What the sculptor’s clues imply</h2><p>Letters 22 to 34 read EASTNORTHEAST and 64 to 74 read BERLINCLOCK. If K4 were an ordinary Vigenère, the key at those places would be:</p><div class="scroll"><table><tr><th>Alphabet</th><th>Under EASTNORTHEAST</th><th>Under BERLINCLOCK</th><th>Repeating key lengths up to 26 that fit</th></tr>${[
          ['A to Z', AZ],
          ['KRYPTOS…', KA],
        ]
          .map(
            ([n, a]) =>
              `<tr><td>${n}</td>${ks(a)
                .map(x => `<td class="m">${x}</td>`)
                .join('')}<td>${ok(a).join(', ') || 'none'}</td></tr>`,
          )
          .join(
            '',
          )}</table></div><p class="note">No word appears in either row. So K4 is not a simple repeating key of a length listed as impossible. That is a result, and you can check it.</p>`
      );
    },
  });
  w('z340', {
    title: 'Z340: the reading order that opened it',
    note: 'The 2020 solution: write the first nine lines as a grid and read by going one down and two right each time, wrapping at the edges.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        '<div data-g></div><div class="out ct" data-c></div><div class="out" data-p></div><div data-pl></div><p class="note">After reordering, each symbol stands for one letter, with several symbols per letter: a homophonic cipher like Z408. Spelling mistakes such as PARADICE are the writer’s. A few symbols do not fit, which is normal for something enciphered by hand. The remaining eleven lines use the same idea with variations.</p>',
      );
      const R = T.Z340.slice(0, 9),
        P = T.Z340P,
        N = P.length;
      CA.player(
        $('[data-pl]', el),
        153,
        n => {
          const at = i => [i % 9, (i * 2) % 17],
            hl = [];
          for (let i = 0; i < Math.min(n, 153); i++) hl.push([...at(i), i === n - 1 ? 'a' : 'b']);
          $('[data-g]', el).innerHTML = CA.grid({ cells: R.map(r => [...r]) }, hl);
          let c = '';
          for (let i = 0; i < Math.min(n, 153); i++) {
            const [r, q] = at(i);
            c += R[r][q];
          }
          $('[data-c]', el).textContent = c || 'Press Play.';
          $('[data-p]', el).textContent = P.slice(0, n);
        },
        { ms: 220 },
      );
    },
  });
  w('book', {
    title: 'A book cipher and its key',
    note: 'Each number is a word in the key text; take its first letter. This is the opening of the Declaration of Independence.',
    fields: [
      ['n', 'Numbers', 'area', T.B2],
      ['b', 'Key text', 'area', T.DOI],
    ],
    run: v => {
      const W =
          v.b
            .toUpperCase()
            .replace(/[’']/g, '')
            .match(/[A-Z]+/g) || [],
        N = (v.n.match(/\d+/g) || []).slice(0, 400);
      return (
        CA.out(N.map(n => (W[n - 1] ? W[n - 1][0] : '·')).join('')) +
        stats(
          stat('Words in the key', W.length),
          stat('Numbers', N.length),
          stat('Beyond the key', N.filter(n => n > W.length).length),
        ) +
        `<div class="scroll"><table><tr>${N.slice(0, 16)
          .map(n => `<th>${n}</th>`)
          .join('')}</tr><tr>${N.slice(0, 16)
          .map(n => `<td>${esc(W[n - 1] ? W[n - 1].toLowerCase() : '·')}</td>`)
          .join(
            '',
          )}</tr></table></div><p class="note">The dots are words further on than this excerpt. Written out in full, the first line of the second Beale paper begins <i>I have deposited</i>. Paste any other text as the key to test a theory.</p>`
      );
    },
  });
  const glyph = (CA.dora = (a, r, x, y, s, col = 'currentColor') => {
    let p = '';
    for (let i = 0; i < a; i++) {
      const t = (i - (a - 1) / 2) * 9;
      p += `<path d="M${t - 5} 5a5 6 0 1 1 10 0" fill="none" stroke="${col}" stroke-width="1.8" stroke-linecap="round"/>`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${r * 45}) scale(${s})">${p}</g>`;
  });
  w('dorabella', {
    title: 'Transcribe the Dorabella symbols',
    note: 'Every symbol is one, two or three arcs turned in one of eight directions: 24 in all. Look at a facsimile and click what you see. The tool counts, and tests your transcription.',
    init(el, a, self) {
      const L = 'ABCDEFGHIJKLMNOPQRSTUVWX',
        st = [];
      el.insertAdjacentHTML(
        'beforeend',
        `<div class="row" data-k24>${[1, 2, 3].map(n => [...Array(8).keys()].map(r => `<button class="b s" style="padding:2px;width:44px" data-s="${(n - 1) * 8 + r}" aria-label="${n} arcs, direction ${r + 1}"><svg viewBox="-20 -20 40 40" width="36" height="36">${glyph(n, r, 0, 0, 1)}</svg></button>`).join('')).join('')}</div><div class="row"><button class="b s" data-u>Undo</button><button class="b s" data-cl>Clear</button></div><div data-line style="min-height:52px;display:flex;flex-wrap:wrap"></div><div data-r></div>`,
      );
      const d = () => {
        $('[data-line]', el).innerHTML = st
          .map(
            s =>
              `<svg viewBox="-20 -20 40 40" width="34" height="34" aria-hidden="true">${glyph((s >> 3) + 1, s & 7, 0, 0, 1)}</svg>`,
          )
          .join('');
        const t = st.map(s => L[s]).join(''),
          n = [0, 1, 2].map(i => st.filter(s => s >> 3 === i).length);
        $('[data-r]', el).innerHTML =
          CA.out(t || 'Letters A to X will appear here, one for each different symbol.') +
          hb(
            [
              ['One arc', n[0], `${n[0]} (published count 29)`],
              ['Two arcs', n[1], `${n[1]} (33)`],
              ['Three arcs', n[2], `${n[2]} (25)`],
            ],
            { max: Math.max(33, ...n) },
          ) +
          stats(
            stat('Symbols', `${st.length} of 87`),
            stat('Different', new Set(st).size),
            stat('IC', st.length > 1 ? CA.an.ic(t).toFixed(4) : '–'),
          );
      };
      el.addEventListener('click', e => {
        const b = e.target.closest('button');
        if (!b) return;
        if (b.dataset.s) st.push(+b.dataset.s);
        else if ('u' in b.dataset) st.pop();
        else if ('cl' in b.dataset) st.length = 0;
        else return;
        d();
      });
      d();
    },
  });
  w('wordiness', {
    title: 'How predictable is the next letter?',
    note: 'Conditional entropy: how many bits of surprise the next letter carries once you know this one. Transcribed Voynich text is unusually low; ordinary European languages lie near 3.2 to 3.5 on long samples.',
    fields: [
      [
        't',
        'Text',
        'area',
        'fachys ykal ar ataiin shol shory cthres y kor sholdy sory ckhar or y kair chtaiin shar ase cthar cthar dan',
      ],
    ],
    run: v => {
      const m = t => {
          t = t
            .toLowerCase()
            .replace(/[^a-z ]/g, '')
            .replace(/ +/g, ' ');
          const u = {},
            b = {};
          let n = 0;
          for (let i = 0; i < t.length - 1; i++) {
            u[t[i]] = (u[t[i]] || 0) + 1;
            const g = t[i] + t[i + 1];
            b[g] = (b[g] || 0) + 1;
            n++;
          }
          let h = 0;
          for (const g in b) h -= (b[g] / n) * Math.log2(b[g] / u[g[0]]);
          return h;
        },
        n = v.t.length,
        e = CA.PT.repeat(3).slice(0, n);
      if (n < 20) return '<p>Enter at least 20 characters.</p>';
      return (
        hb([
          ['Your text', m(v.t), m(v.t).toFixed(2) + ' bits'],
          ['English, same length', m(e), m(e).toFixed(2) + ' bits'],
        ]) +
        '<p class="note">Short samples come out too low for every language, so compare only equal lengths. One line proves nothing; the effect in the manuscript is measured over some 35,000 words.</p>'
      );
    },
  });
})();
