/* Encodings and signalling systems: public conventions, no secrets. CA.codes[id] = {name, enc, dec, secret} */
CA.mod(function (CA) {
  const AZ = CA.AZ,
    E = (CA.codes = {});
  const rev = m => Object.fromEntries(Object.entries(m).map(([a, b]) => [b, a]));
  const utf8 = s =>
    typeof TextEncoder !== 'undefined'
      ? [...new TextEncoder().encode(s)]
      : [...unescape(encodeURIComponent(s))].map(c => c.charCodeAt(0));
  const from8 = b =>
    typeof TextDecoder !== 'undefined'
      ? new TextDecoder().decode(new Uint8Array(b))
      : decodeURIComponent(escape(String.fromCharCode(...b)));
  CA.utf8 = utf8;
  CA.from8 = from8;
  const MR = rev(CA.MORSE);
  E.morse = {
    name: 'International Morse',
    enc: t =>
      t
        .toUpperCase()
        .trim()
        .split(/\s+/)
        .map(w =>
          [...w]
            .map(c => CA.MORSE[c] || '')
            .filter(Boolean)
            .join(' '),
        )
        .join(' / '),
    dec: t =>
      t
        .replace(/[·•∙]/g, '.')
        .replace(/[–—−_]/g, '-')
        .trim()
        .split(/\s*[\/|]\s*|\s{3,}/)
        .map(w =>
          w
            .split(/\s+/)
            .map(c => (c ? MR[c] || '□' : ''))
            .join(''),
        )
        .join(' '),
  };
  // American (railroad) Morse. A space inside a character is a short internal gap (written ˽); L is a long dash (written ⸺), 0 a longer one (⸻)
  CA.AMORSE = {
    A: '.-',
    B: '-...',
    C: '..˽.',
    D: '-..',
    E: '.',
    F: '.-.',
    G: '--.',
    H: '....',
    I: '..',
    J: '-.-.',
    K: '-.-',
    L: '⸺',
    M: '--',
    N: '-.',
    O: '.˽.',
    P: '.....',
    Q: '..-.',
    R: '.˽..',
    S: '...',
    T: '-',
    U: '..-',
    V: '...-',
    W: '.--',
    X: '.-..',
    Y: '..˽..',
    Z: '...˽.',
    0: '⸻',
    1: '.--.',
    2: '..-..',
    3: '...-.',
    4: '....-',
    5: '---',
    6: '......',
    7: '--..',
    8: '-....',
    9: '-..-',
  };
  const AR = rev(CA.AMORSE);
  E.amorse = {
    name: 'American Morse',
    enc: t =>
      t
        .toUpperCase()
        .trim()
        .split(/\s+/)
        .map(w =>
          [...w]
            .map(c => CA.AMORSE[c] || '')
            .filter(Boolean)
            .join(' '),
        )
        .join(' / '),
    dec: t =>
      t
        .trim()
        .split(/\s*\/\s*/)
        .map(w =>
          w
            .split(/\s+/)
            .map(c => AR[c] || '□')
            .join(''),
        )
        .join(' '),
  };
  const radix = (id, name, b, w) =>
    (E[id] = {
      name,
      enc: t =>
        utf8(t)
          .map(x => x.toString(b).toUpperCase().padStart(w, '0'))
          .join(' '),
      dec: t => {
        let g = t
          .trim()
          .split(/[\s,]+/)
          .filter(Boolean);
        if (g.length === 1 && g[0].length > w) g = g[0].match(new RegExp('.{1,' + w + '}', 'g'));
        const n = g.map(x => parseInt(x.replace(/^0x/i, ''), b));
        if (n.some(x => isNaN(x) || x > 255)) throw Error('Not valid ' + name.toLowerCase() + ' bytes');
        return from8(n);
      },
    });
  radix('binary', 'Binary', 2, 8);
  radix('octal', 'Octal', 8, 3);
  radix('hex', 'Hexadecimal', 16, 2);
  E.ascii = {
    name: 'ASCII (decimal)',
    enc: t => utf8(t).join(' '),
    dec: t => {
      const n = (t.match(/\d+/g) || []).map(Number);
      if (n.some(x => x > 255)) throw Error('Codes above 255 are not single bytes');
      return from8(n);
    },
  };
  const B64 = AZ + AZ.toLowerCase() + '0123456789+/';
  CA.b64 = b => {
    let o = '';
    for (let i = 0; i < b.length; i += 3) {
      const n = (b[i] << 16) | ((b[i + 1] || 0) << 8) | (b[i + 2] || 0);
      o +=
        B64[n >> 18] +
        B64[(n >> 12) & 63] +
        (i + 1 < b.length ? B64[(n >> 6) & 63] : '=') +
        (i + 2 < b.length ? B64[n & 63] : '=');
    }
    return o;
  };
  CA.unb64 = s => {
    s = s
      .replace(/-/g, '+')
      .replace(/_/g, '/')
      .replace(/[^A-Za-z0-9+/]/g, '');
    const o = [];
    for (let i = 0; i < s.length; i += 4) {
      const c = [0, 1, 2, 3].map(j => (i + j < s.length ? B64.indexOf(s[i + j]) : -1)),
        n = c.reduce((a, x) => a * 64 + Math.max(0, x), 0);
      o.push((n >> 16) & 255);
      if (c[2] >= 0) o.push((n >> 8) & 255);
      if (c[3] >= 0) o.push(n & 255);
    }
    return o;
  };
  E.base64 = { name: 'Base64', enc: t => CA.b64(utf8(t)), dec: t => from8(CA.unb64(t)) };
  E.unicode = {
    name: 'Unicode code points',
    enc: t => [...t].map(c => 'U+' + c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')).join(' '),
    dec: t => (t.match(/[0-9a-f]{4,6}/gi) || []).map(h => String.fromCodePoint(parseInt(h, 16))).join(''),
  };
  E.a1z26 = {
    name: 'A1Z26',
    enc: t => [...CA.clean(t)].map(c => AZ.indexOf(c) + 1).join(' '),
    dec: t => (t.match(/\d+/g) || []).map(n => AZ[n - 1] || '□').join(''),
  };
  // ITA2 (Baudot-Murray): strings are bits 1..5
  const LT = {
    A: '11000',
    B: '10011',
    C: '01110',
    D: '10010',
    E: '10000',
    F: '10110',
    G: '01011',
    H: '00101',
    I: '01100',
    J: '11010',
    K: '11110',
    L: '01001',
    M: '00111',
    N: '00110',
    O: '00011',
    P: '01101',
    Q: '11101',
    R: '01010',
    S: '10100',
    T: '00001',
    U: '11100',
    V: '01111',
    W: '11001',
    X: '10111',
    Y: '10101',
    Z: '10001',
    ' ': '00100',
    '\r': '00010',
    '\n': '01000',
    FIGS: '11011',
    LTRS: '11111',
    NUL: '00000',
  };
  const FG = {
    '-': 'A',
    '?': 'B',
    ':': 'C',
    3: 'E',
    8: 'I',
    '(': 'K',
    ')': 'L',
    '.': 'M',
    ',': 'N',
    9: 'O',
    0: 'P',
    1: 'Q',
    4: 'R',
    "'": 'S',
    5: 'T',
    7: 'U',
    '=': 'V',
    2: 'W',
    '/': 'X',
    6: 'Y',
    '+': 'Z',
  };
  CA.ITA2 = LT;
  const LR = rev(LT),
    FR = rev(FG);
  E.baudot = {
    name: 'Baudot-Murray (ITA2)',
    enc: t => {
      let f = false;
      const o = [];
      for (const c of t.toUpperCase()) {
        if (FG[c]) {
          if (!f) {
            o.push(LT.FIGS);
            f = true;
          }
          o.push(LT[FG[c]]);
        } else if (LT[c]) {
          if (f && c !== ' ') {
            o.push(LT.LTRS);
            f = false;
          }
          o.push(LT[c]);
        }
      }
      return o.join(' ');
    },
    dec: t => {
      let f = false,
        o = '';
      (t.replace(/[^01]/g, '').match(/.{5}/g) || []).forEach(b => {
        const c = LR[b];
        if (c === 'FIGS') f = true;
        else if (c === 'LTRS') f = false;
        else if (c === 'NUL') o += '∅';
        else o += f && c >= 'A' ? FR[c] || '□' : c;
      });
      return o;
    },
  };
  const bac = c => AZ.indexOf(c).toString(2).padStart(5, '0').replace(/0/g, 'a').replace(/1/g, 'b');
  E.bacon = {
    name: 'Bacon’s biliteral',
    enc: t => [...CA.clean(t)].map(bac).join(' '),
    dec: t =>
      (t.toLowerCase().replace(/[^ab]/g, '').match(/.{5}/g) || [])
        .map(g => AZ[parseInt(g.replace(/a/g, 0).replace(/b/g, 1), 2)] || '□')
        .join(''),
  };
  E.tap = {
    name: 'Tap code',
    enc: t =>
      [...CA.clean(t).replace(/K/g, 'C')]
        .map(c => {
          const i = 'ABCDEFGHIJLMNOPQRSTUVWXYZ'.indexOf(c);
          return '.'.repeat(Math.floor(i / 5) + 1) + ' ' + '.'.repeat((i % 5) + 1);
        })
        .join('  '),
    dec: t => {
      const n = (t.match(/\.+/g) || []).map(x => x.length);
      let o = '';
      for (let i = 0; i + 1 < n.length; i += 2) o += 'ABCDEFGHIJLMNOPQRSTUVWXYZ'[(n[i] - 1) * 5 + n[i + 1] - 1] || '□';
      return o;
    },
  };
  CA.NATO =
    'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(
      ' ',
    );
  CA.NATOD = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Niner'];
  E.nato = {
    name: 'NATO alphabet',
    enc: t =>
      [...t.toUpperCase()]
        .map(c => (AZ.includes(c) ? CA.NATO[AZ.indexOf(c)] : /\d/.test(c) ? CA.NATOD[c] : c === ' ' ? '·' : ''))
        .filter(Boolean)
        .join(' '),
    dec: t =>
      t
        .split(/\s+/)
        .map(w =>
          w === '·'
            ? ' '
            : CA.NATO.findIndex(n => n.toLowerCase() === w.toLowerCase()) >= 0
              ? w[0].toUpperCase()
              : Math.max(
                    -1,
                    CA.NATOD.findIndex(n => n.toLowerCase() === w.toLowerCase()),
                  ) >= 0
                ? CA.NATOD.findIndex(n => n.toLowerCase() === w.toLowerCase())
                : '',
        )
        .join(''),
  };
  CA.BRAILLE = {
    A: '1',
    B: '12',
    C: '14',
    D: '145',
    E: '15',
    F: '124',
    G: '1245',
    H: '125',
    I: '24',
    J: '245',
    K: '13',
    L: '123',
    M: '134',
    N: '1345',
    O: '135',
    P: '1234',
    Q: '12345',
    R: '1235',
    S: '234',
    T: '2345',
    U: '136',
    V: '1236',
    W: '2456',
    X: '1346',
    Y: '13456',
    Z: '1356',
    '#': '3456',
    ',': '2',
    '.': '256',
    '?': '236',
  };
  const bch = d => String.fromCharCode(0x2800 + [...d].reduce((s, x) => s + (1 << (x - 1)), 0)),
    BR = rev(Object.fromEntries(Object.entries(CA.BRAILLE).map(([a, b]) => [a, bch(b)])));
  E.braille = {
    name: 'Braille (uncontracted)',
    enc: t => {
      let n = false;
      return [...t.toUpperCase()]
        .map(c => {
          if (/\d/.test(c)) {
            const s = (n ? '' : bch('3456')) + bch(CA.BRAILLE['JABCDEFGHI'[c]]);
            n = true;
            return s;
          }
          n = false;
          return CA.BRAILLE[c] ? bch(CA.BRAILLE[c]) : ' ';
        })
        .join('');
    },
    dec: t => {
      let n = false;
      return [...t]
        .map(c => {
          const l = BR[c];
          if (l === '#') {
            n = true;
            return '';
          }
          if (!l) {
            n = false;
            return ' ';
          }
          if (n && 'ABCDEFGHIJ'.includes(l)) return 'ABCDEFGHIJ'.indexOf(l) === 9 ? 0 : 'ABCDEFGHIJ'.indexOf(l) + 1;
          return l;
        })
        .join('');
    },
  };
  // Semaphore: two arm directions, 0=down then clockwise from the VIEWER's side in 45 degree steps
  CA.SEMA = {
    A: [0, 1],
    B: [0, 2],
    C: [0, 3],
    D: [0, 4],
    E: [0, 5],
    F: [0, 6],
    G: [0, 7],
    H: [1, 2],
    I: [1, 3],
    K: [1, 4],
    L: [1, 5],
    M: [1, 6],
    N: [1, 7],
    O: [2, 3],
    P: [2, 4],
    Q: [2, 5],
    R: [2, 6],
    S: [2, 7],
    T: [3, 4],
    U: [3, 5],
    Y: [3, 6],
    J: [4, 6],
    V: [4, 7],
    W: [5, 6],
    X: [5, 7],
    Z: [6, 7],
  };
  // Music: a toy historical scheme, letters to pitch and duration
  CA.NOTES = ['C4', 'D4', 'E4', 'F4', 'G4', 'A4', 'B4', 'C5', 'D5', 'E5', 'F5', 'G5', 'A5'];
  E.music = {
    name: 'Musical cipher (13 pitches, 2 durations)',
    enc: t =>
      [...CA.clean(t)]
        .map(c => {
          const i = AZ.indexOf(c);
          return CA.NOTES[i % 13] + (i < 13 ? 'q' : 'h');
        })
        .join(' '),
    dec: t =>
      (t.match(/[A-G][45][qh]/g) || [])
        .map(n => AZ[CA.NOTES.indexOf(n.slice(0, 2)) + (n[2] === 'h' ? 13 : 0)])
        .join(''),
  };
  // Zero-width and whitespace steganography
  CA.zw = {
    hide: (cover, m) => {
      const b = utf8(m)
        .map(x => x.toString(2).padStart(8, '0'))
        .join('')
        .replace(/0/g, '\u200b')
        .replace(/1/g, '\u200c');
      const i = Math.max(1, cover.indexOf(' '));
      return cover.slice(0, i) + b + cover.slice(i);
    },
    find: t => {
      const b = (t.match(/[\u200b\u200c]/g) || []).map(c => (c === '\u200b' ? 0 : 1)).join('');
      return from8((b.match(/.{8}/g) || []).map(x => parseInt(x, 2)));
    },
  };
  CA.ws = {
    hide: (cover, m) => {
      const bits = utf8(m).map(x => x.toString(2).padStart(8, '0'));
      const L = cover.replace(/[ \t]+$/gm, '').split('\n');
      while (L.length < bits.length) L.push('');
      return L.map((l, i) => l + (bits[i] || '').replace(/0/g, ' ').replace(/1/g, '\t')).join('\n');
    },
    find: t =>
      from8(
        t
          .split('\n')
          .map(l => (l.match(/[ \t]+$/) || [''])[0])
          .filter(s => s.length === 8)
          .map(s => parseInt(s.replace(/ /g, 0).replace(/\t/g, 1), 2)),
      ),
  };
});
