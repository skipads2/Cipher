/* Instruments for Modules VII, VIII and IX: mathematics, modern and quantum cryptography. Toy sizes throughout. */
(function () {
  const { w, h, $, $$, stat, stats, out, bars, hb, grid, AZ, svg, nt: N, hash: H, tex } = CA,
    B = BigInt,
    u8 = CA.utf8,
    hex = CA.hex;
  const big = (s, d) => {
    try {
      return B(String(s).trim());
    } catch (e) {
      throw Error('Enter a whole number.');
    }
  };
  const TOY =
    '<p class="warn">Toy numbers, for understanding only. Real keys are hundreds of digits long and need vetted libraries.</p>';

  /* ---------- VII: mathematics ---------- */
  w('clock', {
    title: 'Clock arithmetic',
    fields: [
      ['m', 'Modulus', 'range', 12, [2, 26]],
      ['a', 'a', 'int', 9, [-200, 999]],
      ['o', 'Operation', 'select', '+', ['+', '−', '×']],
      ['b', 'b', 'int', 7, [-200, 999]],
    ],
    run: v => {
      const r = v.o === '+' ? v.a + v.b : v.o === '−' ? v.a - v.b : v.a * v.b,
        m = v.m,
        x = N.mod(r, m),
        s = N.mod(v.a, m),
        p = i => [150 + 112 * Math.sin((i / m) * 6.2832), 150 - 112 * Math.cos((i / m) * 6.2832)];
      return `<div class="two"><div style="max-width:300px">${svg(
        '0 0 300 300',
        `<circle cx="150" cy="150" r="138" fill="#0a1220" stroke="#a8843f" stroke-width="4"/>${[...Array(m).keys()]
          .map(i => {
            const [X, Y] = p(i);
            return `<circle cx="${X}" cy="${Y}" r="14" fill="${i === x ? '#cfae69' : i === s ? '#2f7d66' : '#17253d'}"/><text x="${X}" y="${Y + 5}" text-anchor="middle" font-size="14" fill="${i === x ? '#111' : '#e6e3da'}" font-family="Courier Prime">${i}</text>`;
          })
          .join('')}<path d="M150 150L${p(x)
          .map((q, i) => 150 + (q - 150) * 0.8)
          .join(' ')}" stroke="#cfae69" stroke-width="4"/>`,
      )}</div><div><p style="font-size:24px">${tex(`${v.a} ${{ '+': '+', '−': '-', '×': '\\times' }[v.o]} ${v.b < 0 ? `(${v.b})` : v.b} = ${r}`)}</p><p style="font-size:24px">${tex(`${r} = ${Math.floor(r / m)} \\times ${m} + ${x}`)}</p><p style="font-size:24px" class="gold">${tex(`${r} \\equiv ${x} \\pmod{${m}}`)}</p><p class="note">Green is where a starts, gold is where you land. Full turns are thrown away.</p></div></div>`;
    },
  });
  w('congr', {
    title: 'Solve ax ≡ b (mod m)',
    fields: [
      ['a', 'a', 'int', 7, [1, 999]],
      ['b', 'b', 'int', 3, [0, 999]],
      ['m', 'm', 'int', 26, [2, 999]],
    ],
    run: v => {
      const g = N.gcd(v.a, v.m),
        s = [];
      for (let x = 0; x < v.m; x++) if (N.mod(v.a * x - v.b, v.m) === 0) s.push(x);
      return `<p>gcd(a, m) = ${g}. ${g === 1 ? 'Coprime, so there is exactly one solution.' : v.b % g ? `${g} does not divide b, so there is no solution.` : `${g} divides b, so there are ${g} solutions.`}</p>${out(s.length ? 'x = ' + s.slice(0, 40).join(', ') : 'no solution', 'big')}`;
    },
  });
  w('sieve', {
    title: 'Sieve of Eratosthenes',
    init(el) {
      el.insertAdjacentHTML('beforeend', '<div data-v></div><div data-p></div>');
      const P = [2, 3, 5, 7];
      CA.player(
        $('[data-p]', el),
        4,
        k => {
          const c = n => {
            if (n < 2) return 'e';
            for (let i = 0; i < k; i++)
              if (n === P[i]) return 'b';
              else if (n % P[i] === 0) return 'x';
            return k === 4 ? 'b' : '';
          };
          $('[data-v]', el).innerHTML =
            `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(38px,1fr));gap:3px">${[
              ...Array(100).keys(),
            ]
              .map(i => i + 1)
              .map(n => {
                const q = c(n);
                return `<span class="m" style="text-align:center;padding:6px 0;border-radius:2px;background:${q === 'b' ? 'var(--gold)' : q === 'x' || q === 'e' ? 'transparent' : 'var(--navy2)'};color:${q === 'b' ? '#111' : q === 'x' || q === 'e' ? '#4a5875' : 'inherit'}">${n}</span>`;
              })
              .join(
                '',
              )}</div><p class="note" style="margin-top:8px">${k === 0 ? 'Start with every number.' : k < 4 ? `Strike out multiples of ${P[k - 1]}.` : 'Strike out multiples of 7. Stop: 11² is more than 100, so everything left is prime. Twenty-five of them.'}</p>`;
        },
        { ms: 1400 },
      );
    },
  });
  w('primetest', {
    title: 'Is it prime?',
    fields: [['n', 'n', 'wide', '561']],
    run: v => {
      const n = big(v.n);
      if (n < 3n) return '<p class="note">Try something larger than 2.</p>';
      const p = N.isPrime(n),
        t = [2n, 3n, 5n, 7n].map(a => (a % n ? [a, N.pow(a, n - 1n, n)] : [a, 1n]));
      return `<p class="${p ? 'good' : 'bad'}" style="font-size:24px">${p ? 'Prime' : 'Composite'}</p><table><tr><th>a</th><th>aⁿ⁻¹ mod n</th><th>Fermat test</th></tr>${t.map(([a, r]) => `<tr><td>${a}</td><td class="m">${String(r).slice(0, 44)}</td><td>${r === 1n ? 'passes' : 'fails: certainly composite'}</td></tr>`).join('')}</table>${!p && n < 10n ** 13n ? `<p>${n} = ${N.factor(n).join(' × ')}</p>` : ''}<p class="note">561 = 3 × 11 × 17 passes for 2, 5 and 7 although it is composite: a Carmichael number. Miller–Rabin, used for the verdict above, is not fooled.</p>`;
    },
  });
  w('euclid', {
    title: 'Euclid’s algorithm',
    fields: a =>
      a === 'ext'
        ? [
            ['a', 'a', 'int', 26, [1, 99999]],
            ['b', 'b', 'int', 7, [1, 99999]],
          ]
        : [
            ['a', 'a', 'int', 1071, [1, 99999]],
            ['b', 'b', 'int', 462, [1, 99999]],
          ],
    run: (v, s) => {
      const a = Math.max(v.a, v.b),
        b = Math.min(v.a, v.b),
        e = N.egcd(a, b),
        R = e.rows;
      if (s.arg === 'ext')
        return `<div class="scroll"><table><tr><th>quotient</th><th>remainder r</th><th>s</th><th>t</th><th>check: r = s·a + t·b</th></tr>${R.map(r => `<tr class="${r.r === e.g ? 'hit' : ''}"><td>${r.q ?? ''}</td><td>${r.r}</td><td>${r.s}</td><td>${r.t}</td><td class="m">${r.s}·${a} + ${r.t}·${b} = ${r.r}</td></tr>`).join('')}</table></div><p>${e.g === 1 ? `So the inverse of ${b} mod ${a} is <b class="gold">${N.mod(e.y, a)}</b>: ${b} × ${N.mod(e.y, a)} = ${b * N.mod(e.y, a)} ≡ 1.` : `gcd is ${e.g}, not 1, so ${b} has no inverse mod ${a}.`}</p>`;
      let x = 0,
        y = 0,
        W = a,
        HH = b,
        sq = '',
        i = 0;
      const sc = 560 / a;
      while (HH > 0 && W > 0 && i < 60) {
        const d = Math.min(W, HH);
        sq += `<rect x="${x * sc}" y="${y * sc}" width="${d * sc}" height="${d * sc}" fill="${['#2f7d66', '#a8843f', '#3987e5', '#a3323a'][R.findIndex(r => r.r === d) % 4]}" stroke="#0f1a2c" stroke-width="1.5"/>`;
        if (W >= HH) {
          x += d;
          W -= d;
        } else {
          y += d;
          HH -= d;
        }
        i++;
      }
      return (
        svg(
          `0 0 560 ${Math.max(30, b * sc)}`,
          sq,
          'role="img" aria-label="Rectangle tiled by squares" style="max-height:300px"',
        ) +
        `<p class="note">A ${a} × ${b} rectangle, filled with the largest squares that fit. The last square’s side is the greatest common divisor.</p><div class="m">${R.slice(
          2,
        )
          .map((r, i) => `${R[i].r} = ${r.q} × ${R[i + 1].r} + ${r.r}`)
          .join('<br>')}</div><p>gcd = <b class="gold">${e.g}</b> in ${R.length - 2} steps</p>`
      );
    },
  });
  w('fermat', {
    title: 'Powers mod n',
    fields: [['n', 'n', 'range', 7, [3, 23]]],
    run: v => {
      const n = v.n,
        p = N.isPrime(n),
        R = [...Array(n - 1).keys()].map(i => i + 1),
        T = R.map(a => R.map(e => Number(N.pow(a, e, n))));
      return (
        grid(
          { title: 'Row a, column e, entry aᵉ mod n', rows: R, cols: R, cells: T },
          T.flatMap((r, i) => r.map((x, j) => (x === 1 ? [i, j, j === n - 2 ? 'b' : 'a'] : null)).filter(Boolean)),
        ) +
        `<p>${p ? `${n} is prime: the last column is all 1. That is Fermat’s little theorem.` : `${n} is not prime: the last column is not all 1.`}</p><p class="note">Rows that reach 1 only at the end belong to generators; they visit every value.</p>`
      );
    },
  });
  w('totient', {
    title: 'Euler’s totient',
    fields: [['n', 'n', 'range', 26, [2, 120]]],
    run: v => {
      const n = v.n,
        c = [...Array(n).keys()].map(i => i + 1).filter(i => N.gcd(i, n) === 1),
        f = N.factor(n),
        u = [...new Set(f)];
      return `<div style="display:flex;flex-wrap:wrap;gap:3px">${[...Array(n).keys()]
        .map(i => i + 1)
        .map(
          i =>
            `<span class="m" style="min-width:34px;text-align:center;padding:4px;border-radius:2px;background:${c.includes(i) ? 'var(--em)' : 'var(--navy2)'};color:${c.includes(i) ? '#fff' : '#66748f'}">${i}</span>`,
        )
        .join(
          '',
        )}</div><p style="font-size:22px">${tex(`\\varphi(${n}) = ${n}${u.map(p => `\\left(1-\\tfrac{1}{${p}}\\right)`).join('')} = ${c.length}`)}</p><p class="note">${n} = ${f.join(' × ')}. Green numbers share no factor with ${n}.${n === 26 ? ' These twelve are exactly the legal multipliers of the affine cipher.' : ''}</p>`;
    },
  });
  w('euler', {
    title: 'Euler’s theorem at work',
    fields: [
      ['a', 'a', 'int', 7, [2, 9999]],
      ['e', 'Exponent', 'wide', '1000003'],
      ['n', 'n', 'int', 40, [2, 9999]],
    ],
    run: v => {
      const e = big(v.e),
        f = N.phi(v.n),
        g = N.gcd(v.a, v.n);
      if (g !== 1) return `<p class="bad">gcd(a, n) = ${g}. The theorem needs a and n to share no factor.</p>`;
      return `<p class="m">φ(${v.n}) = ${f}<br>${e} mod ${f} = ${e % f}<br>${v.a}^${e} ≡ ${v.a}^${e % f} ≡ <b class="gold">${N.pow(v.a, e % f, v.n)}</b> (mod ${v.n})<br>computed directly: ${N.pow(v.a, e, v.n)}</p>`;
    },
  });
  w('crt', {
    title: 'Chinese remainder theorem',
    fields: [
      ['a', 'Remainder mod 3', 'int', 2, [0, 2]],
      ['b', 'Remainder mod 5', 'int', 3, [0, 4]],
      ['c', 'Remainder mod 7', 'int', 2, [0, 6]],
    ],
    run: v => {
      const x = Number(N.crt([B(v.a), B(v.b), B(v.c)], [3n, 5n, 7n])),
        k = [35, 21, 15],
        iv = [2, 1, 1];
      return (
        grid(
          {
            title: 'Remainders of 0 to 34 mod 5 and mod 7: every cell is used exactly once',
            rows: [0, 1, 2, 3, 4],
            cols: [0, 1, 2, 3, 4, 5, 6],
            cells: [0, 1, 2, 3, 4].map(r =>
              [0, 1, 2, 3, 4, 5, 6].map(c => [...Array(35).keys()].find(n => n % 5 === r && n % 7 === c)),
            ),
          },
          [[v.b, v.c, 'b']],
        ) +
        `<p class="m">x = ${v.a}·35·2 + ${v.b}·21·1 + ${v.c}·15·1 = ${v.a * 70 + v.b * 21 + v.c * 15}<br>mod 105: <b class="gold">x = ${x}</b></p><p class="note">Check: ${x} mod 3 = ${x % 3}, mod 5 = ${x % 5}, mod 7 = ${x % 7}.</p>`
      );
    },
  });
  w('group', {
    title: 'Group explorer',
    fields: [
      [
        'g',
        'Structure',
        'select',
        '*7',
        [
          ['+6', 'Addition mod 6'],
          ['*7', 'Multiplication mod 7, without 0'],
          ['*8', 'Multiplication mod 8, odd numbers'],
          ['*x', 'Multiplication mod 6, without 0 (not a group)'],
        ],
      ],
    ],
    run: v => {
      const m = v.g === '*x' ? 6 : +v.g[1],
        add = v.g[0] === '+',
        E = add ? [0, 1, 2, 3, 4, 5] : v.g === '*8' ? [1, 3, 5, 7] : [...Array(m - 1).keys()].map(i => i + 1),
        op = (a, b) => (add ? (a + b) % m : (a * b) % m),
        id = add ? 0 : 1,
        o = E.map(a => {
          let x = a,
            k = 1;
          while (x !== id && k < 20) {
            x = op(x, a);
            k++;
          }
          return k < 20 ? k : null;
        }),
        T = E.map(a => E.map(b => op(a, b)));
      return (
        grid(
          { rows: E, cols: E, cells: T },
          T.flatMap((r, i) =>
            r.map((x, j) => (x === id ? [i, j, 'b'] : !E.includes(x) ? [i, j, 'c'] : null)).filter(Boolean),
          ),
        ) +
        `<p>${v.g === '*x' ? '<b class="bad">Not a group.</b> Red cells fall outside the set, and 2, 3 and 4 have no inverse.' : `Closed, with identity ${id} and one gold cell in every row: every element has an inverse. A group.`}</p><table><tr><th>Element</th><th>Order</th></tr>${E.map((e, i) => `<tr><td>${e}</td><td>${o[i] ?? 'never returns to 1'}${o[i] === E.length ? ' <b class="gold">generator</b>' : ''}</td></tr>`).join('')}</table>`
      );
    },
  });
  w('field', {
    title: 'Ring or field?',
    fields: [['n', 'Integers mod', 'range', 6, [2, 13]]],
    run: v => {
      const n = v.n,
        z = [];
      for (let a = 1; a < n; a++) for (let b = a; b < n; b++) if ((a * b) % n === 0) z.push(`${a}×${b}`);
      return `<p style="font-size:22px">ℤ/${n} is ${N.isPrime(n) ? '<b class="good">a field</b>: every non-zero element has an inverse' : '<b class="gold">a ring, not a field</b>'}.</p><table><tr><th>a</th>${[...Array(n - 1).keys()].map(i => `<td>${i + 1}</td>`).join('')}</tr><tr><th>1/a</th>${[...Array(n - 1).keys()].map(i => `<td class="${N.inv(i + 1, n) ? 'gold' : 'bad'}">${N.inv(i + 1, n) ?? '×'}</td>`).join('')}</tr></table><p class="note">${z.length ? 'Zero divisors: ' + z.slice(0, 10).join(', ') + '. Two non-zero things multiplying to zero is what blocks division.' : 'No zero divisors.'}</p>`;
    },
  });
  w('gf256', {
    title: 'Arithmetic on bytes: GF(2⁸)',
    fields: [
      ['a', 'a (hex)', 'text', '57'],
      ['b', 'b (hex)', 'text', '83'],
    ],
    run: v => {
      const a = parseInt(v.a, 16) & 255,
        b = parseInt(v.b, 16) & 255;
      if (isNaN(a + b)) throw Error('Two hex digits each, please.');
      const p = x => {
          const t = [];
          for (let i = 7; i >= 0; i--) if ((x >> i) & 1) t.push(i > 1 ? `x^{${i}}` : i ? 'x' : '1');
          return t.join('+') || '0';
        },
        rows = [];
      let y = a;
      for (let i = 0; i < 8; i++) {
        rows.push([i, y, (b >> i) & 1]);
        y = CA.gf.xt(y);
      }
      const x2 = n => n.toString(16).toUpperCase().padStart(2, 0);
      return `<p>${tex(`a = ${p(a)}`)}<br>${tex(`b = ${p(b)}`)}</p><p>a + b = a XOR b = <b class="gold m">${x2(a ^ b)}</b></p><table><tr><th>i</th><th>a·xⁱ, reduced</th><th>bit i of b</th></tr>${rows.map(r => `<tr class="${r[2] ? 'hit' : ''}"><td>${r[0]}</td><td class="m">${x2(r[1])} = ${r[1].toString(2).padStart(8, 0)}</td><td>${r[2]}</td></tr>`).join('')}</table><p>XOR the green rows: a × b = <b class="gold m">${x2(CA.gf.mul(a, b))}</b>. Inverse of a: <b class="m">${x2(CA.gf.inv(a))}</b></p>`;
    },
  });
  w('matrix', {
    title: 'Matrix inverse mod 26',
    fields: [
      ['a', 'a', 'int', 3, [0, 25]],
      ['b', 'b', 'int', 3, [0, 25]],
      ['c', 'c', 'int', 2, [0, 25]],
      ['d', 'd', 'int', 5, [0, 25]],
    ],
    run: v => {
      const M = [
          [v.a, v.b],
          [v.c, v.d],
        ],
        d = CA.det(M),
        m = N.mod(d, 26),
        i = CA.matInv(M),
        T = q => `\\begin{pmatrix}${q.map(r => r.join('&')).join('\\\\')}\\end{pmatrix}`;
      return (
        `<p>${tex(`\\det = ${v.a}\\cdot${v.d} - ${v.b}\\cdot${v.c} = ${d} \\equiv ${m} \\pmod{26}`, 1)}</p>` +
        (i
          ? `<p>${tex(
              `${m}^{-1} \\equiv ${CA.modInv(m, 26)},\\quad K^{-1} = ${CA.modInv(m, 26)}\\cdot${T([
                [v.d, -v.b],
                [-v.c, v.a],
              ])} \\equiv ${T(i)}`,
              1,
            )}</p><p>${tex(`K K^{-1} \\equiv ${T(M.map(r => [0, 1].map(j => N.mod(r[0] * i[0][j] + r[1] * i[1][j], 26))))}`, 1)}</p>`
          : `<p class="bad">${m} shares a factor with 26, so there is no inverse. Such a key would destroy information.</p>`)
      );
    },
  });
  w('perm', {
    title: 'Permutation cycles',
    fields: [['p', 'Where each letter goes', 'text', 'EKMFLGDQVZNTOWYHXUSPAIBRCJ']],
    run: v => {
      const p = CA.keyed(v.p),
        s = new Set(),
        c = [];
      for (const a of AZ)
        if (!s.has(a)) {
          let x = a,
            k = '';
          while (!s.has(x)) {
            s.add(x);
            k += x;
            x = p[AZ.indexOf(x)];
          }
          c.push(k);
        }
      const l = c.map(k => k.length).reduce((a, b) => (a / N.gcd(a, b)) * b, 1);
      return (
        grid({ rows: ['', '→'], cells: [[...AZ], [...p]] }) +
        `<p class="m">${c.map(k => '(' + k + ')').join(' ')}</p>` +
        stats(
          stat('Cycles', c.length),
          stat(
            'Lengths',
            c
              .map(k => k.length)
              .sort((a, b) => b - a)
              .join(', '),
          ),
          stat('Order', l),
        ) +
        `<p class="note">Apply it ${l} times and every letter is home. This is Enigma rotor I by default.</p>`
      );
    },
  });
  w('birthday', {
    title: 'The birthday effect',
    fields: [
      ['b', 'Bits in the hash', 'range', 16, [8, 64]],
      ['n', 'Items (power of two)', 'range', 8, [1, 40]],
    ],
    run: v => {
      const S = 2 ** v.b,
        n = 2 ** v.n,
        p = 1 - Math.exp((-n * (n - 1)) / (2 * S));
      return (
        stats(
          stat('Items', n.toLocaleString('en')),
          stat(
            'Chance of some collision',
            p > 0.999 ? '> 99.9%' : (p * 100).toPrecision(3) + '%',
            p > 0.5 ? 'bad' : 'good',
          ),
          stat('50% point', '≈ 2^' + (v.b / 2 + 0.24).toFixed(1)),
        ) +
        bars(
          [...Array(21).keys()].map(i => {
            const m = 2 ** (v.b / 2 - 5 + i * 0.5);
            return (1 - Math.exp((-m * m) / 2 / S)) * 100;
          }),
          [...Array(21).keys()].map(i => (i % 4 ? '' : (v.b / 2 - 5 + i * 0.5).toFixed(0))),
          { fmt: x => x.toFixed(1) + '%', max: 100 },
        ) +
        '<p class="note">Horizontal: log₂ of the number of items. Collisions arrive at the square root of the space, so a 256-bit hash offers 128 bits of collision resistance.</p>'
      );
    },
  });
  w('entropy', {
    title: 'Entropy meter',
    fields: [
      ['t', 'Text or data', 'area', 'the rain in spain stays mainly in the plain'],
      [
        'u',
        'Measure over',
        'select',
        'c',
        [
          ['c', 'Characters'],
          ['l', 'Letters only'],
        ],
      ],
    ],
    run: v => {
      const s = v.u === 'l' ? [...CA.clean(v.t)] : [...v.t];
      if (!s.length) return '<p class="note">Type something.</p>';
      const e = CA.an.entropy(s),
        k = new Set(s).size,
        c = {};
      s.forEach(x => (c[x] = (c[x] || 0) + 1));
      const q = Object.entries(c)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 26);
      return (
        stats(
          stat('Entropy', e.toFixed(3) + ' bits/symbol', 'gold'),
          stat('Maximum for ' + k + ' symbols', Math.log2(k).toFixed(3)),
          stat('Symbols', s.length),
          stat('Total', (e * s.length).toFixed(0) + ' bits'),
        ) +
        bars(
          q.map(x => x[1]),
          q.map(x => (x[0] === ' ' ? '␣' : x[0])),
          { fmt: x => x },
        ) +
        '<p class="note">This counts single symbols only. Real English carries about 1 to 1.5 bits a letter once context is used, against 4.7 for random letters. That gap is the redundancy every codebreaker lives on.</p>'
      );
    },
  });
  w('growth', {
    title: 'How work grows',
    fields: [['n', 'Key size in bits', 'range', 32, [4, 128, 4]]],
    run: v => {
      const r = [
        ['Lookup', 1],
        ['Encrypt once (n)', v.n],
        ['Schoolbook multiply (n²)', v.n ** 2],
        ['Modular power (n³)', v.n ** 3],
        ['Birthday search (2ⁿᐟ²)', 2 ** (v.n / 2)],
        ['Brute force (2ⁿ)', 2 ** v.n],
      ];
      return (
        hb(
          r.map((x, i) => [
            x[0],
            Math.log2(x[1]) + 0.5,
            x[1] < 1e6 ? x[1].toLocaleString('en') : '10^' + Math.log10(x[1]).toFixed(0),
            i === 5,
          ]),
          { max: 129 },
        ) +
        '<p class="note">Bars are logarithmic. The defender pays the third or fourth row; the attacker the last. Security lives in that gap.</p>'
      );
    },
  });
  w('dlog', {
    title: 'The discrete logarithm looks like noise',
    fields: [
      ['p', 'Prime p', 'select', 101, [23, 47, 101, 211]],
      ['h', 'Find x with gˣ ≡', 'int', 55, [1, 210]],
    ],
    run: v => {
      const p = +v.p;
      let g = 2;
      while (N.order(g, p) !== p - 1) g++;
      const P = [];
      let x = 1;
      for (let i = 0; i < p - 1; i++) {
        P.push([i, x]);
        x = (x * g) % p;
      }
      const t = v.h % p || 1,
        s = N.bsgs(g, t, p);
      return (
        svg(
          '0 0 600 190',
          P.map(
            q =>
              `<circle cx="${10 + (q[0] / p) * 580}" cy="${182 - (q[1] / p) * 172}" r="${q[1] === t ? 7 : 3}" fill="${q[1] === t ? '#d9595f' : '#c28d24'}"/>`,
          ).join(''),
          `role="img" aria-label="Scatter of powers of g"`,
        ) +
        `<p class="note">Across: exponent x. Up: ${g}ˣ mod ${p}. Computing upward is easy; reading back across is guesswork.</p><p class="m">${g}^<b class="gold">${s.x}</b> ≡ ${t} (mod ${p}), found by baby-step giant-step: a table of ${s.table}, then ${s.giant} giant steps.</p>`
      );
    },
  });
  w('factor', {
    title: 'Factor a number',
    fields: [['n', 'n', 'wide', '1000036000099']],
    run: v => {
      const n = big(v.n);
      if (n < 4n || n > 10n ** 20n) return '<p class="note">Choose a number from 4 to 10²⁰.</p>';
      if (N.isPrime(n)) return `<p>${n} is prime.</p>`;
      const t = performance.now(),
        r = N.pollard(n);
      if (!r) return '<p class="note">Pollard’s rho gave up within its step limit.</p>';
      let sm = r.f < n / r.f ? r.f : n / r.f;
      return (
        `<p class="m" style="font-size:22px">${n} = ${r.f} × ${n / r.f}</p>` +
        stats(
          stat('Pollard rho steps', r.steps.toLocaleString('en')),
          stat('Trial division would need', '≈ ' + Number(sm).toLocaleString('en')),
          stat('Time', (performance.now() - t).toFixed(1) + ' ms'),
        )
      );
    },
  });

  /* ---------- VIII: modern ---------- */
  const st4 = (s, f) =>
    grid({ cells: [0, 1, 2, 3].map(r => [0, 1, 2, 3].map(c => s[r + 4 * c].toString(16).padStart(2, 0))) }, f);
  w('aes', {
    title: 'AES, operation by operation',
    init(el, arg) {
      el.insertAdjacentHTML(
        'beforeend',
        `<div class="row"><label class="f"><span>Block (16 characters)</span><input type="text" data-m value="Two One Nine Two" maxlength="16"></label><label class="f"><span>Key (16 characters)</span><input type="text" data-c value="Thats my Kung Fu" maxlength="16"></label></div><div data-v></div><div data-p></div>`,
      );
      const D = {
        Input: 'Sixteen bytes, filled down the columns.',
        SubBytes:
          'Every byte is replaced through the S-box: invert in GF(2⁸), then an affine twist. The only non-linear step.',
        ShiftRows: 'Row r slides left by r places, so each column now holds bytes from four different columns.',
        MixColumns: 'Each column is multiplied by a fixed matrix over GF(2⁸). One changed byte becomes four.',
        AddRoundKey: 'XOR with sixteen fresh bytes from the key schedule. The only step that involves the key.',
      };
      const p16 = s => u8(s.padEnd(16, ' ')).slice(0, 16);
      const go = () => {
        const L = [];
        CA.aes.enc(p16($('[data-m]', el).value), p16($('[data-c]', el).value), L);
        const st = arg
          ? Math.max(
              0,
              L.findIndex(x => x.op === arg),
            )
          : 0;
        CA.player(
          $('[data-p]', el),
          L.length - 1,
          i => {
            const a = L[i],
              b = L[Math.max(0, i - 1)];
            const d = a.s.map((x, k) => (x !== b.s[k] ? [k % 4, k >> 2, 'a'] : null)).filter(Boolean);
            $('[data-v]', el).innerHTML =
              `<h2 class="h4">Round ${a.r}: ${a.op}</h2><div class="row c" style="gap:22px">${i ? `<div><p class="note">Before</p>${st4(b.s)}</div><span style="font-size:30px" class="gold">→</span>` : ''}<div><p class="note">After</p>${st4(a.s, d)}</div></div><p class="note" style="min-height:3em">${D[a.op]}</p><p class="m">Ciphertext: ${hex(L[L.length - 1].s)}</p>`;
          },
          { start: st, ms: 900 },
        );
      };
      el.addEventListener('input', e => (e.target.dataset.m ?? e.target.dataset.c) !== undefined && go());
      go();
    },
  });
  w('avalanche', {
    title: 'Avalanche',
    fields: a => [
      [
        'a',
        'Primitive',
        'select',
        a || 'aes',
        [
          ['aes', 'AES-128'],
          ['sha', 'SHA-256'],
          ['des', 'DES'],
          ['vig', 'Vigenère, for contrast'],
        ],
      ],
      ['b', 'Flip input bit', 'range', 0, [0, 63]],
    ],
    run: v => {
      const m = u8('Attack at dawn!!'),
        n = [...m];
      n[v.b >> 3] ^= 128 >> (v.b & 7);
      const k = u8('sixteen byte key'),
        f = {
          aes: x => CA.aes.enc(x, k),
          sha: x => H.sha256(x),
          des: x => CA.des.run(x.slice(0, 8), k.slice(0, 8)),
          vig: x => x.map((c, i) => (c + k[i]) & 255),
        }[v.a],
        A = f(m),
        Z = f(n),
        bt = x => CA.des.bits(x),
        p = bt(A),
        q = bt(Z),
        d = p.filter((x, i) => x !== q[i]).length;
      return (
        `<div style="display:grid;grid-template-columns:repeat(32,1fr);gap:2px">${p.map((x, i) => `<i style="aspect-ratio:1;border-radius:1px;background:${x !== q[i] ? 'var(--s1)' : 'var(--navy2)'}"></i>`).join('')}</div><p class="m note">${hex(A)}<br>${hex(Z)}</p>` +
        stats(
          stat('Output bits changed', `${d} of ${p.length}`),
          stat('Share', ((d / p.length) * 100).toFixed(0) + '%', d / p.length > 0.35 ? 'good' : 'bad'),
        ) +
        '<p class="note">Gold squares flipped. A good cipher flips about half, scattered at random.</p>'
      );
    },
  });
  w('des', {
    title: 'DES: sixteen Feistel rounds',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        '<div class="row"><label class="f"><span>Block (16 hex digits)</span><input type="text" data-m value="0123456789ABCDEF"></label><label class="f"><span>Key (16 hex digits)</span><input type="text" data-c value="133457799BBCDFF1"></label></div><div data-v></div><div data-p></div>',
      );
      const hx = b => {
        let s = '';
        for (let i = 0; i < b.length; i += 4)
          s += parseInt(b.slice(i, i + 4).join(''), 2)
            .toString(16)
            .toUpperCase();
        return s;
      };
      const go = () => {
        const m = H.unhex($('[data-m]', el).value),
          k = H.unhex($('[data-c]', el).value);
        if (m.length !== 8 || k.length !== 8) {
          $('[data-v]', el).innerHTML = '<p class="bad">Both need exactly 16 hex digits.</p>';
          return;
        }
        const L = [],
          c = CA.des.run(m, k, false, L);
        CA.player($('[data-p]', el), 16, i => {
          const a = L[i];
          $('[data-v]', el).innerHTML =
            svg(
              '0 0 560 150',
              `<g font-family="Courier Prime" font-size="20" font-weight="700" text-anchor="middle"><rect x="40" y="10" width="170" height="36" rx="3" fill="#2f7d66"/><rect x="350" y="10" width="170" height="36" rx="3" fill="#a8843f"/><text x="125" y="35" fill="#fff">${hx(L[Math.max(0, i - 1)].l)}</text><text x="435" y="35" fill="#14100a">${hx(L[Math.max(0, i - 1)].r)}</text>${i ? `<path d="M350 28H300v32M260 78H125V46M435 46L125 106M125 78L435 106" stroke="#a5b0c2" fill="none" stroke-width="2"/><rect x="250" y="60" width="100" height="34" rx="3" fill="#17253d" stroke="#cfae69"/><text x="300" y="83" fill="#cfae69" font-size="18">F(R, K${i})</text><circle cx="125" cy="78" r="11" fill="#0f1a2c" stroke="#cfae69"/><text x="125" y="84" fill="#cfae69" font-size="18">⊕</text>` : ''}<rect x="40" y="108" width="170" height="36" rx="3" fill="#a8843f"/><rect x="350" y="108" width="170" height="36" rx="3" fill="#2f7d66"/><text x="125" y="133" fill="#14100a">${hx(a.l)}</text><text x="435" y="133" fill="#fff">${hx(a.r)}</text></g>`,
            ) +
            `<p class="note">${i ? `Round ${i}. The right half passes straight across. The left half is XORed with F of the right half and round key ${hx(a.k)}.` : 'After the initial permutation the block is split in two.'}</p><p class="m">Ciphertext: ${hex(c).toUpperCase()}</p>`;
        });
      };
      el.addEventListener('input', e => (e.target.dataset.m ?? e.target.dataset.c) !== undefined && go());
      go();
    },
  });
  w('ecb', {
    title: 'The picture that would not hide',
    note: 'The same emblem encrypted twice with real AES. Only the mode differs.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        `<div class="two">${['Original', 'ECB: each block alone', 'CTR: a counter in every block'].map((t, i) => `<figure style="margin:0"><canvas data-i="${i}" width="128" height="128" style="width:100%;image-rendering:pixelated"></canvas><figcaption class="note">${t}</figcaption></figure>`).join('')}</div>`,
      );
      const c = $$('canvas', el),
        g = c[0].getContext('2d');
      g.fillStyle = '#eadfc6';
      g.fillRect(0, 0, 128, 128);
      g.fillStyle = '#17253d';
      g.beginPath();
      g.arc(64, 44, 26, 0, 7);
      g.fill();
      g.fillStyle = '#eadfc6';
      g.beginPath();
      g.arc(64, 44, 12, 0, 7);
      g.fill();
      g.fillStyle = '#17253d';
      g.fillRect(56, 66, 16, 52);
      g.fillRect(72, 90, 18, 9);
      g.fillRect(72, 106, 24, 9);
      const d = g.getImageData(0, 0, 128, 128),
        px = [...Array(16384)].map((_, i) => d.data[i * 4]),
        k = u8('sixteen byte key'),
        memo = {};
      const put = (cv, a) => {
        const x = cv.getContext('2d'),
          m = x.createImageData(128, 128);
        a.forEach((v, i) => {
          m.data[i * 4] = v;
          m.data[i * 4 + 1] = v * 0.85;
          m.data[i * 4 + 2] = v * 0.6;
          m.data[i * 4 + 3] = 255;
        });
        x.putImageData(m, 0, 0);
      };
      const e = [],
        t = [];
      for (let i = 0; i < 16384; i += 16) {
        const b = px.slice(i, i + 16),
          q = b.join();
        e.push(...(memo[q] = memo[q] || CA.aes.enc(b, k)));
        const s = CA.aes.enc([...Array(12).fill(7), 0, 0, i >> 12, (i >> 4) & 255], k);
        t.push(...b.map((v, j) => v ^ s[j]));
      }
      put(c[1], e);
      put(c[2], t);
    },
  });
  w('modes', {
    title: 'What one flipped bit does',
    note: 'Encrypt three blocks, let an attacker flip one bit of the second ciphertext block, then decrypt.',
    fields: [
      [
        'm',
        'Mode',
        'select',
        'cbc',
        [
          ['ecb', 'ECB'],
          ['cbc', 'CBC'],
          ['ctr', 'CTR'],
          ['gcm', 'GCM (CTR plus a tag)'],
        ],
      ],
      ['f', 'Flip bit 0 of byte', 'range', 5, [0, 15]],
      ['on', 'Attack', 'check', true],
    ],
    run: v => {
      const k = u8('sixteen byte key'),
        iv = u8('initial vector!!'),
        P = u8('PAY MR SMITH 010 POUNDS ON FRIDAY FROM MY ACCT.').slice(0, 48),
        X = (a, b) => a.map((x, i) => x ^ b[i]),
        bl = a => [0, 16, 32].map(i => a.slice(i, i + 16)),
        E = b => CA.aes.enc(b, k),
        Dd = b => CA.aes.dec(b, k),
        ctr = i => E([...iv.slice(0, 15), i]);
      while (P.length < 48) P.push(32);
      let p = iv;
      const C = bl(P).map((b, i) => {
          const c = v.m === 'ecb' ? E(b) : v.m === 'cbc' ? E(X(b, p)) : X(b, ctr(i));
          p = c;
          return c;
        }),
        T = C.map(b => [...b]);
      if (v.on) T[1][v.f] ^= 1;
      const R = T.map((c, i) => (v.m === 'ecb' ? Dd(c) : v.m === 'cbc' ? X(Dd(c), i ? T[i - 1] : iv) : X(c, ctr(i))));
      const show = R.map((b, i) =>
        b
          .map((x, j) => {
            const o = P[i * 16 + j];
            const c = x > 31 && x < 127 ? h(String.fromCharCode(x)) : '·';
            return x === o ? c : `<b class="bad">${c}</b>`;
          })
          .join(''),
      );
      return `<div class="scroll m">Ciphertext<br>${T.map((b, i) => b.map((x, j) => (i === 1 && j === v.f && v.on ? `<b class="bad">${x.toString(16).padStart(2, 0)}</b>` : x.toString(16).padStart(2, 0))).join('')).join('<br>')}</div>${v.m === 'gcm' && v.on ? '<div class="out big bad">Tag mismatch. Message rejected; nothing is released.</div>' : `<div class="out big">${show.join('')}</div>`}<p class="note">${{ ecb: 'ECB: one block is ruined, the others are untouched. Blocks can also be reordered or replayed unnoticed.', cbc: 'CBC: the damaged block turns to noise, and the same bit flips cleanly in the next block. An attacker who knows the layout can edit it.', ctr: 'CTR: exactly one bit changes. Move the slider to 13–15 and watch the amount. Encryption without authentication is an editing tool.', gcm: 'GCM computes a tag over the ciphertext. Any change at all is detected before decryption.' }[v.m]}</p>`;
    },
  });
  w('gcm', {
    title: 'Authenticated encryption in your browser',
    note: 'This uses the browser’s own AES-256-GCM through the Web Crypto API.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        '<div class="row"><label class="f w"><span>Message</span><input type="text" data-m value="The archive moves on Tuesday"></label><label class="f w"><span>Visible header (authenticated, not hidden)</span><input type="text" data-h value="to: Bob; seq: 41"></label></div><div class="row"><button class="b p s" data-a="e">Encrypt</button><button class="b s" data-a="d">Decrypt</button><button class="b s" data-a="t">Tamper with one byte</button></div><div data-o></div>',
      );
      if (!(window.crypto && crypto.subtle)) {
        el.insertAdjacentHTML(
          'beforeend',
          '<p class="warn">Web Crypto needs a secure context (https or localhost) in this browser.</p>',
        );
        return;
      }
      let k, iv, c, hd;
      const o = $('[data-o]', el),
        S = crypto.subtle;
      el.addEventListener('click', async e => {
        const a = e.target.dataset.a;
        if (!a) return;
        if (a === 'e') {
          k = await S.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
          iv = crypto.getRandomValues(new Uint8Array(12));
          hd = new Uint8Array(u8($('[data-h]', el).value));
          c = new Uint8Array(
            await S.encrypt(
              { name: 'AES-GCM', iv, additionalData: hd },
              k,
              new Uint8Array(u8($('[data-m]', el).value)),
            ),
          );
          o.innerHTML = `<p class="note">Fresh random key and nonce ${hex(iv)}</p><div class="out">${hex(c.slice(0, -16))}<b class="gold"> ${hex(c.slice(-16))}</b></div><p class="note">The gold part is the 128-bit tag.</p>`;
        } else if (!c) o.innerHTML = '<p class="note">Encrypt first.</p>';
        else if (a === 't') {
          c[0] ^= 1;
          o.innerHTML = `<div class="out">${hex(c)}</div><p class="note">First byte altered. Now decrypt. (Changing the header text has the same effect.)</p>`;
        } else
          try {
            const p = await S.decrypt(
              { name: 'AES-GCM', iv, additionalData: new Uint8Array(u8($('[data-h]', el).value)) },
              k,
              c,
            );
            o.innerHTML = `<p class="good">Tag verified.</p>${out(CA.from8(new Uint8Array(p)))}`;
          } catch (x) {
            o.innerHTML =
              '<p class="bad">Rejected: the tag does not match. No plaintext is returned, not even part of it.</p>';
          }
      });
      $('[data-a=e]', el).click();
    },
  });
  w('chacha', {
    title: 'ChaCha20: stirring sixteen words',
    init(el) {
      el.insertAdjacentHTML('beforeend', '<div data-v></div><div data-p></div>');
      const L = [],
        k = [...Array(32).keys()];
      CA.chacha(k, [0, 0, 0, 9, 0, 0, 0, 0x4a, 0, 0, 0, 0], 1, L);
      const lab = i => (i < 4 ? 'constant' : i < 12 ? 'key' : i === 12 ? 'counter' : 'nonce');
      CA.player(
        $('[data-p]', el),
        20,
        i => {
          $('[data-v]', el).innerHTML =
            `<div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px">${L[i].map((x, j) => `<div class="m" style="background:hsl(${i ? 38 : [160, 38, 38, 215][j >> 2]} 45% ${12 + (x >>> 27)}%);padding:9px 6px;border-radius:3px;overflow:hidden">${x.toString(16).padStart(8, 0)}${i ? '' : `<br><small>${lab(j)}</small>`}</div>`).join('')}</div><p class="note" style="margin-top:8px">${i === 0 ? 'The starting block.' : `After round ${i}: ${i % 2 ? 'each column' : 'each diagonal'} went through a quarter-round of add, XOR and rotate.`}${i === 20 ? ' Finally the starting block is added back, so the stirring cannot be run in reverse.' : ''}</p>`;
        },
        { ms: 350 },
      );
    },
  });
  w('rsa', {
    title: 'RSA workshop',
    fields: [
      ['p', 'Prime p', 'int', 61, [3, 9973]],
      ['q', 'Prime q', 'int', 53, [3, 9973]],
      ['e', 'Public exponent e', 'int', 17, [3, 99999]],
      ['m', 'Message number m', 'int', 65, [0, 9e7]],
    ],
    run: v => {
      if (!N.isPrime(v.p) || !N.isPrime(v.q)) throw Error('Both p and q must be prime. Try 61, 53, 101, 113, 7919.');
      if (v.p === v.q) throw Error('p and q must differ.');
      const n = B(v.p) * B(v.q),
        f = B(v.p - 1) * B(v.q - 1),
        g = N.gcd(B(v.e), f);
      if (g !== 1n) throw Error(`e shares the factor ${g} with φ(n) = ${f}. Choose another e, such as 17 or 65537.`);
      if (B(v.m) >= n) throw Error(`The message must be smaller than n = ${n}.`);
      const d = N.inv(v.e, f),
        c = N.pow(v.m, v.e, n),
        z = N.pow(c, d, n),
        s = N.pow(v.m, d, n);
      return (
        TOY +
        `<div class="two"><div><h2 class="h4">Key generation</h2><p class="m">n = p·q = ${n}<br>φ(n) = (p−1)(q−1) = ${f}<br>d = e⁻¹ mod φ(n) = ${d}<br>check: e·d mod φ(n) = ${(B(v.e) * d) % f}</p><p><b class="good">Public:</b> (${n}, ${v.e})<br><b class="bad">Private:</b> d = ${d}</p></div><div><h2 class="h4">Encrypt and decrypt</h2><p class="m">c = mᵉ mod n = <b class="gold">${c}</b><br>m = cᵈ mod n = <b class="gold">${z}</b></p><h2 class="h4">Sign and verify</h2><p class="m">s = mᵈ mod n = ${s}<br>sᵉ mod n = ${N.pow(s, v.e, n)} ✓</p></div></div><p class="note">The attacker sees n and e. To get d they need φ(n), and to get φ(n) they must factor n. Here that takes ${N.pollard(n)?.steps ?? 'a few'} steps of Pollard’s rho.</p>`
      );
    },
  });
  w('dh', {
    title: 'Diffie–Hellman exchange',
    fields: [
      ['p', 'Public prime p', 'select', 23, [23, 101, 467, 7919]],
      ['a', 'Alice’s secret a', 'int', 6, [1, 9999]],
      ['b', 'Bob’s secret b', 'int', 15, [1, 9999]],
    ],
    run: v => {
      const p = +v.p;
      let g = 2;
      while (N.order(g, p) !== p - 1) g++;
      const A = N.pow(g, v.a, p),
        Q = N.pow(g, v.b, p),
        s = N.pow(Q, v.a, p),
        t = N.pow(A, v.b, p),
        x = N.bsgs(g, A, p);
      return (
        TOY +
        `<div class="two" style="text-align:center"><div><h2 class="h4">Alice</h2><p class="m">secret a = ${v.a}<br>sends gᵃ = <b class="gold">${A}</b><br>computes ${Q}ᵃ = <b class="good">${s}</b></p></div><div><h2 class="h4">On the wire (Eve sees this)</h2><p class="m">p = ${p}, g = ${g}<br>${A} →<br>← ${Q}</p></div><div><h2 class="h4">Bob</h2><p class="m">secret b = ${v.b}<br>sends gᵇ = <b class="gold">${Q}</b><br>computes ${A}ᵇ = <b class="good">${t}</b></p></div></div><p>Both hold <b class="good">${s}</b> and it never crossed the wire.</p><p class="note">Eve must solve ${g}ˣ ≡ ${A} (mod ${p}). At this size: x = ${x.x} after about ${x.table + x.giant} steps. At 2,048 bits nobody knows how to do it on a classical computer.</p>`
      );
    },
  });
  w('mitmdh', {
    title: 'Mallory in the middle',
    note: 'Unauthenticated Diffie–Hellman, with someone who can rewrite messages.',
    fields: [['s', 'Bob signs his value and Alice checks it', 'check', false]],
    run: v => {
      const p = 467,
        g = 2,
        P = (x, e) => N.pow(x, e, p),
        a = 153,
        b = 197,
        m = 88,
        A = P(g, a),
        Q = P(g, b),
        M = P(g, m);
      return `<table><tr><th><span class="sr">Value</span></th><th>Alice</th><th>Mallory</th><th>Bob</th></tr><tr><td>Sends</td><td class="m">${A}</td><td class="m">${M} to both</td><td class="m">${Q}</td></tr><tr><td>Receives</td><td class="m">${M}</td><td class="m">${A}, ${Q}</td><td class="m">${M}</td></tr><tr><td>Shared key</td><td class="m">${P(M, a)}</td><td class="m">${P(A, m)} and ${P(Q, m)}</td><td class="m">${P(M, b)}</td></tr></table>${v.s ? '<p class="good">Alice checks Bob’s signature on the value she received. It does not cover Mallory’s number, so she stops. This is what certificates are for.</p>' : '<p class="bad">Alice and Bob each share a key with Mallory, who decrypts, reads, re-encrypts and forwards. Neither notices.</p>'}`;
    },
  });
  w('elgamal', {
    title: 'ElGamal encryption',
    fields: [
      ['m', 'Message (1–466)', 'int', 123, [1, 466]],
      ['x', 'Bob’s private key', 'int', 127, [2, 465]],
      ['k', 'One-time random k', 'int', 213, [2, 465]],
    ],
    run: v => {
      const p = 467,
        g = 2,
        y = N.pow(g, v.x, p),
        c1 = N.pow(g, v.k, p),
        s = N.pow(y, v.k, p),
        c2 = (B(v.m) * s) % 467n,
        s2 = N.pow(c1, v.x, p);
      return (
        TOY +
        `<p class="m">Public key: y = gˣ = ${y}<br>Alice: c₁ = gᵏ = <b class="gold">${c1}</b>, mask yᵏ = ${s}, c₂ = m·yᵏ = <b class="gold">${c2}</b><br>Bob: mask c₁ˣ = ${s2}, m = c₂·mask⁻¹ = <b class="good">${(c2 * N.inv(s2, p)) % 467n}</b></p><p class="note">Change only k: the same message gives a completely different pair. Encryption is a Diffie–Hellman exchange with the message multiplied in.</p>`
      );
    },
  });
  w('ecc', {
    title: 'Adding points on a curve',
    note: 'Over the real numbers: draw the line through P and Q, find the third crossing, reflect it. Over a finite field the same formulas hop between scattered points.',
    fields: [
      [
        'v',
        'View',
        'select',
        'r',
        [
          ['r', 'Real numbers: y² = x³ − 3x + 4'],
          ['f', 'Finite field: y² = x³ + 2x + 3 mod 97'],
        ],
      ],
      ['a', 'P', 'range', 8, [0, 40]],
      ['b', 'Q', 'range', 26, [0, 40]],
    ],
    run: v => {
      if (v.v === 'r') {
        const f = x => x ** 3 - 3 * x + 4,
          X = i => -2.15 + i * 0.1,
          S = (x, y) => [300 + x * 90, 150 - y * 32],
          P = [X(v.a), Math.sqrt(Math.max(0, f(X(v.a))))],
          Q = [X(v.b), -Math.sqrt(Math.max(0, f(X(v.b))))];
        let l;
        if (Math.abs(P[0] - Q[0]) < 1e-9)
          return '<p class="note">Same x with opposite y: the line is vertical and the sum is the point at infinity, the identity. Move Q.</p>';
        l = (Q[1] - P[1]) / (Q[0] - P[0]);
        const rx = l * l - P[0] - Q[0],
          ry = P[1] + l * (rx - P[0]);
        let c = '',
          d = '';
        for (let i = 0; i <= 300; i++) {
          const x = -2.1958 + i * 0.016;
          if (f(x) >= 0) {
            c +=
              (c ? 'L' : 'M') +
              S(x, Math.sqrt(f(x)))
                .map(q => q.toFixed(1))
                .join(' ');
            d +=
              (d ? 'L' : 'M') +
              S(x, -Math.sqrt(f(x)))
                .map(q => q.toFixed(1))
                .join(' ');
          }
        }
        const dot = (p, n, co) => {
            const [x, y] = S(...p);
            return `<circle cx="${x}" cy="${y}" r="7" fill="${co}"/><text x="${x + 11}" y="${y - 8}" fill="#e6e3da" font-size="17" font-family="Barlow Condensed">${n}</text>`;
          },
          e = x => S(x, P[1] + l * (x - P[0])).join(' ');
        return (
          svg(
            '0 0 600 300',
            `<path d="M0 150H600M300 0V300" stroke="#2a3b58"/><path d="${c}${d}" fill="none" stroke="#86c7ae" stroke-width="2.5"/><path d="M${e(-4)}L${e(4)}" stroke="#a5b0c2" stroke-dasharray="5 5"/><path d="M${S(rx, ry).join(' ')}L${S(rx, -ry).join(' ')}" stroke="#d9595f" stroke-dasharray="3 5"/>${dot(P, 'P', '#c28d24')}${dot(Q, 'Q', '#c28d24')}${dot([rx, ry], '', '#5d6b84')}${dot([rx, -ry], 'P + Q', '#d9595f')}`,
          ) +
          `<p class="note">${Math.abs(rx) > 3.2 || Math.abs(ry) > 4.6 ? 'The sum lies outside the picture: ' : ''}P + Q = (${rx.toFixed(2)}, ${(-ry).toFixed(2)})</p>`
        );
      }
      const E = CA.curve(2, 3, 97),
        pts = E.points(),
        P = pts[v.a % pts.length],
        Q = pts[(v.b + 40) % pts.length],
        R = E.add(P, Q),
        d = (p, c, r) =>
          `<circle cx="${12 + Number(p[0]) * 5.9}" cy="${292 - Number(p[1]) * 2.9}" r="${r}" fill="${c}"/>`;
      return (
        svg(
          '0 0 600 300',
          pts.map(p => d(p, '#4a6f7a', 3)).join('') +
            d(P, '#c28d24', 7) +
            d(Q, '#c28d24', 7) +
            (R ? d(R, '#d9595f', 7) : ''),
        ) +
        `<p class="m">(${P}) + (${Q}) = ${R ? `(${R})` : 'O, the identity'}</p><p class="note">${pts.length} points plus the identity. Gold: P and Q. Red: the sum. No picture helps an attacker here.</p>`
      );
    },
  });
  w('ecdh', {
    title: 'Key exchange on a curve',
    fields: [
      ['a', 'Alice’s secret', 'int', 9, [1, 200]],
      ['b', 'Bob’s secret', 'int', 31, [1, 200]],
    ],
    run: v => {
      const E = CA.curve(2, 3, 97),
        G = [3n, 6n],
        A = E.mul(v.a, G),
        Q = E.mul(v.b, G),
        f = P => (P ? `(${P})` : 'O');
      let k = 1,
        T = G;
      while (A && T && String(T) !== String(A)) {
        T = E.add(T, G);
        k++;
      }
      return (
        TOY +
        `<p class="m">Curve y² = x³ + 2x + 3 mod 97, G = (3, 6)<br>A = ${v.a}·G = ${f(A)}, B = ${v.b}·G = ${f(Q)}<br>a·B = <b class="good">${f(E.mul(v.a, Q))}</b>, b·A = <b class="good">${f(E.mul(v.b, A))}</b></p><p class="note">${A ? `Eve finds a working secret by adding G to itself ${k} times. On a 256-bit curve that takes about 2¹²⁸ operations by the best known method.` : 'Alice’s secret is a multiple of the point’s order, so her public value is the identity. A real protocol rejects that.'}</p>`
      );
    },
  });
  w('sign', {
    title: 'Sign, alter, verify',
    note: 'Schnorr signatures in a small group. The signature binds the signer to every character.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        '<div class="row"><label class="f w"><span>Document</span><input type="text" data-m value="I owe Bob 100 pounds"></label></div><div class="row"><button class="b p s" data-g>Sign it</button></div><div data-o></div>',
      );
      const p = 7919n,
        q = 107n,
        g = N.pow(7, (p - 1n) / q, p),
        x = 58n,
        y = N.pow(g, x, p);
      let S = null;
      const hs = (r, m) => B('0x' + hex(H.sha256(u8(r + '|' + m))).slice(0, 12)) % q,
        d = () => {
          const m = $('[data-m]', el).value;
          if (!S) return;
          const e = hs(S.r, m),
            l = N.pow(g, S.s, p),
            r = (S.r * N.pow(y, e, p)) % p;
          $('[data-o]', el).innerHTML =
            TOY +
            `<p class="m">Public key y = ${y}. Signature (r, s) = (${S.r}, ${S.s})<br>challenge e = H(r, document) = ${e}<br>gˢ = ${l}, r·yᵉ = ${r}</p><p class="${l === r ? 'good' : 'bad'}" style="font-size:22px">${l === r ? 'Valid: this document was signed by the key’s owner.' : 'Invalid: the document has changed since it was signed.'}</p>`;
        };
      $('[data-g]', el).onclick = () => {
        const k = B(1 + (CA.fresh() % 105)),
          r = N.pow(g, k, p),
          e = hs(r, $('[data-m]', el).value);
        S = { r, s: (k + e * x) % q };
        d();
      };
      $('[data-m]', el).oninput = d;
      $('[data-g]', el).click();
    },
  });
  w('hash', {
    title: 'Hash laboratory',
    fields: a => [
      ['t', 'Input', 'area', 'The quick brown fox jumps over the lazy dog'],
      ['u', 'Compare with', 'wide', 'The quick brown fox jumps over the lazy cog'],
    ],
    run: v => {
      const A = u8(v.t),
        Z = u8(v.u),
        d = f => {
          const a = CA.des.bits(f(A)),
            b = CA.des.bits(f(Z));
          return a.filter((x, i) => x !== b[i]).length + ' of ' + a.length;
        };
      return [
        ['MD5', H.md5, 'broken'],
        ['SHA-1', H.sha1, 'broken'],
        ['SHA-256', H.sha256, 'sound'],
        ['SHA3-256', H.sha3, 'sound'],
      ]
        .map(
          ([n, f, s]) =>
            `<div><h2 class="h4">${n} <small class="${s === 'broken' ? 'bad' : 'good'}">${s === 'broken' ? 'collisions are practical: do not use for security' : 'no known practical attack'}</small></h2><p class="m note">${hex(f(A))}<br>${hex(f(Z))}</p><p class="note">Bits that differ: ${d(f)}</p></div>`,
        )
        .join('');
    },
  });
  w('sha256', {
    title: 'Inside SHA-256',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        '<label class="f w"><span>Message (first block shown)</span><input type="text" data-m value="abc"></label><div data-v></div><div data-p></div>',
      );
      const go = () => {
        const L = [];
        const d = H.sha256(u8($('[data-m]', el).value), L);
        CA.player(
          $('[data-p]', el),
          64,
          i => {
            const s = L[i].s,
              p = i ? L[i - 1].s : null;
            $('[data-v]', el).innerHTML =
              `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(112px,1fr));gap:4px">${s.map((x, j) => `<div class="m" style="background:${p && (j === 0 || j === 4) ? 'var(--em)' : 'var(--navy2)'};padding:8px;border-radius:3px"><small>${'abcdefgh'[j]}</small><br>${x.toString(16).padStart(8, 0)}</div>`).join('')}</div><p class="note" style="margin-top:8px">${i ? `Round ${i}: message word ${L[0].w[i - 1].toString(16).padStart(8, 0)} and constant ${H.K[i - 1].toString(16).padStart(8, 0)} are mixed in. Two registers are new; the other six just shift along.` : 'The starting state: fractional parts of the square roots of the first eight primes. “Nothing up my sleeve” numbers.'}</p><p class="m">Digest: ${hex(d)}</p>`;
          },
          { ms: 200 },
        );
      };
      $('[data-m]', el).oninput = go;
      go();
    },
  });
  w('collide', {
    title: 'Find a collision in a shortened hash',
    note: 'SHA-256 cut down to a few bits. Watch the square-root law at work.',
    fields: [['b', 'Bits kept', 'range', 20, [8, 32, 4]]],
    buttons: { 'Search again': s => (s.st.k = CA.fresh()) },
    run: (v, s) => {
      const m = new Map(),
        k = s.st.k || 1;
      for (let i = 0; i < 300000; i++) {
        const t = 'msg-' + (k + i).toString(36),
          d = H.sha256(u8(t)),
          n = ((d[0] * 16777216 + (d[1] << 16) + (d[2] << 8) + d[3]) / 2 ** (32 - v.b)) >>> 0;
        if (m.has(n))
          return (
            stats(
              stat('Messages hashed', i + 1),
              stat('Expected, about', Math.round(1.25 * 2 ** (v.b / 2)).toLocaleString('en')),
              stat('Possible values', (2 ** v.b).toLocaleString('en')),
            ) +
            `<p class="m">${m.get(n)} and ${t}<br>both start <b class="gold">${n.toString(16).padStart(Math.ceil(v.b / 4), 0)}</b></p>`
          );
        m.set(n, t);
      }
      return '<p class="note">No collision within the limit. Try again.</p>';
    },
  });
  w('extend', {
    title: 'Length extension',
    note: 'A server authenticates orders with SHA-256(secret ‖ message). You do not know the secret. You do have one valid tag. Synthetic example.',
    fields: [
      ['m', 'Known message', 'text', 'item=book&qty=1'],
      ['x', 'What you want to append', 'text', '&qty=500'],
    ],
    run: v => {
      const k = u8('hidden-secret-16'),
        m = u8(v.m),
        t = H.sha256([...k, ...m]),
        r = H.extend(t, k.length + m.length, u8(v.x)),
        real = H.sha256([...k, ...m, ...r.glue, ...u8(v.x)]);
      return `<p class="m note">Valid tag for the known message:<br>${hex(t)}</p><p class="m">Forged tag, computed without the secret:<br><b class="gold">${hex(r.digest)}</b></p><p class="m">What the server computes for the extended message:<br>${hex(real)}</p><p class="${hex(real) === hex(r.digest) ? 'bad' : ''}">${hex(real) === hex(r.digest) ? 'They match. The server accepts an order nobody placed.' : ''}</p><p class="note">The digest is the hash’s whole internal state, so anyone can carry on from it. HMAC’s outer hash, SHA-3’s hidden capacity and truncated SHA-512/256 all close the door.</p>`;
    },
  });
  w('hmac', {
    title: 'HMAC',
    fields: [
      ['k', 'Shared key', 'text', 'correct horse'],
      ['m', 'Message', 'wide', 'transfer 50 to account 12'],
      ['r', 'Message as received', 'wide', 'transfer 50 to account 12'],
    ],
    run: v => {
      const a = hex(H.hmac(u8(v.k), u8(v.m))),
        b = hex(H.hmac(u8(v.k), u8(v.r)));
      return `<p class="m note">inner = SHA-256((key ⊕ 3636…) ‖ message)<br>tag = SHA-256((key ⊕ 5c5c…) ‖ inner)</p><p class="m">sent: ${a}<br>recomputed: ${b}</p><p class="${a === b ? 'good' : 'bad'}">${a === b ? 'Tags match: from someone with the key, and unaltered.' : 'Tags differ: reject.'}</p>`;
    },
  });
  w('password', {
    title: 'Storing passwords',
    note: 'Three users, a leaked database, and an attacker with a dictionary. All synthetic.',
    fields: [
      [
        's',
        'Storage',
        'select',
        0,
        [
          [0, 'Plain SHA-256'],
          [1, 'Salted SHA-256'],
          [2, 'Salted and slow (PBKDF2, 600,000 rounds)'],
          [3, 'Memory-hard (Argon2id)'],
        ],
      ],
    ],
    run: v => {
      const U = [
          ['ana', 'sunshine'],
          ['ben', 'sunshine'],
          ['cleo', 'q7#Lm!vR2x'],
        ],
        r = CA.rng(5),
        s = +v.s,
        salt = U.map(() => [...Array(4)].map(() => (r() * 256) | 0)),
        rate = [1e10, 1e10, 1.5e4, 1e3][s],
        T = x =>
          x < 1e-3
            ? 'instant'
            : x < 60
              ? x.toFixed(1) + ' s'
              : x < 3600
                ? (x / 60).toFixed(0) + ' min'
                : x < 86400
                  ? (x / 3600).toFixed(0) + ' h'
                  : x < 3e7
                    ? (x / 86400).toFixed(0) + ' days'
                    : x < 3e16
                      ? (x / 3.15e7).toLocaleString('en', { maximumSignificantDigits: 2 }) + ' years'
                      : 'longer than the Sun will last';
      return (
        `<div class="scroll"><table><tr><th>User</th>${s ? '<th>Salt</th>' : ''}<th>Stored value</th></tr>${U.map((u, i) => `<tr class="${!s && i < 2 ? 'hit' : ''}"><td>${u[0]}</td>${s ? `<td class="m">${hex(salt[i])}</td>` : ''}<td class="m">${hex(H.sha256([...(s ? salt[i] : []), ...u8(u[1])])).slice(0, 26)}…${s > 1 ? ' (slow hash)' : ''}</td></tr>`).join('')}</table></div>` +
        stats(
          stat('Guesses a second on one good GPU, roughly', rate.toLocaleString('en')),
          stat('10 million common passwords' + (s ? ', per user' : ', everyone at once'), T(1e7 / rate)),
          stat('Every 8-letter lowercase', T(26 ** 8 / rate)),
        ) +
        `<p class="note">${['Ana and Ben visibly share a password, and one precomputed table cracks every user of every site.', 'The salt hides duplicates and kills precomputed tables, but each guess is still almost free.', 'Now each guess costs the attacker 600,000 times more. It costs you a fraction of a second at login.', 'Each guess also needs its own block of memory, which graphics cards cannot supply thousands of times over.'][s]} Rates are order-of-magnitude illustrations.</p>`
      );
    },
  });
  w('kdf', {
    title: 'Feel the work factor',
    note: 'Your browser’s PBKDF2, timed on this device.',
    init(el) {
      el.insertAdjacentHTML(
        'beforeend',
        '<div class="row"><label class="f"><span>Password</span><input type="text" data-m value="orchard-lantern-77"></label><button class="b p" data-g>Time it</button></div><div data-o></div>',
      );
      $('[data-g]', el).onclick = async () => {
        const o = $('[data-o]', el);
        if (!(window.crypto && crypto.subtle)) {
          o.innerHTML = '<p class="warn">Web Crypto needs a secure context.</p>';
          return;
        }
        const R = [];
        o.innerHTML = '<p class="note">Measuring…</p>';
        const k = await crypto.subtle.importKey('raw', new Uint8Array(u8($('[data-m]', el).value)), 'PBKDF2', false, [
            'deriveBits',
          ]),
          salt = crypto.getRandomValues(new Uint8Array(16));
        for (const n of [1000, 10000, 100000, 600000]) {
          const t = performance.now(),
            b = new Uint8Array(
              await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: n }, k, 256),
            );
          R.push([
            n.toLocaleString('en') + ' rounds',
            performance.now() - t,
            (performance.now() - t).toFixed(0) + ' ms',
            b,
          ]);
        }
        o.innerHTML = hb(R.map(r => r.slice(0, 3))) + `<p class="m note">Derived key: ${hex(R[3][3])}</p>`;
      };
    },
  });
  w('rng', {
    title: 'Random, or only random-looking?',
    fields: [
      [
        'g',
        'Generator',
        'select',
        'lcg',
        [
          ['lcg', 'Tiny linear congruential generator'],
          ['ok', 'Browser’s cryptographic generator'],
        ],
      ],
    ],
    buttons: { 'Draw again': () => {} },
    run: v => {
      let x = CA.fresh() % 251,
        S = [];
      for (let i = 0; i < 900; i++) {
        if (v.g === 'lcg') {
          x = (33 * x + 89) % 251;
          S.push(x / 251);
        }
      }
      if (v.g === 'ok') {
        const b = new Uint32Array(900);
        try {
          crypto.getRandomValues(b);
        } catch (e) {}
        S = [...b].map(q => q / 4294967296);
      }
      let c = '';
      for (let i = 0; i < 899; i++)
        c += `<circle cx="${S[i] * 390 + 5}" cy="${S[i + 1] * 190 + 5}" r="2" fill="#c28d24"/>`;
      return (
        svg('0 0 400 200', c, 'role="img" aria-label="Each output plotted against the next"') +
        `<p class="note">Each point is one output against the next. ${v.g === 'lcg' ? 'The points fall on lines: see one output and you know them all. A key made from this is no key.' : 'No structure. Outputs come from an operating-system pool fed by physical noise.'}</p>`
      );
    },
  });
  w('nonce', {
    title: 'One nonce, used twice',
    note: 'Two messages, one keystream. XOR the ciphertexts and the key vanishes.',
    fields: [
      ['a', 'Message one', 'wide', 'The convoy leaves at six tonight'],
      ['b', 'Message two', 'wide', 'Please send more tea and biscuit'],
      ['c', 'Your crib', 'text', 'The convoy'],
      ['p', 'at position', 'int', 0, [0, 40]],
    ],
    run: v => {
      const k = H.sha256(u8('k')),
        n = Array(12).fill(3),
        A = u8(v.a),
        Z = u8(v.b),
        L = Math.min(A.length, Z.length),
        x = CA.chachaXor(A, k, n),
        y = CA.chachaXor(Z, k, n),
        d = x.slice(0, L).map((q, i) => q ^ y[i]),
        c = u8(v.c),
        r = c.map((q, i) => (d[v.p + i] === undefined ? 32 : d[v.p + i] ^ q));
      return `<p class="m note">c₁ = ${hex(x).slice(0, 60)}…<br>c₂ = ${hex(y).slice(0, 60)}…</p><p class="m">c₁ ⊕ c₂ = p₁ ⊕ p₂ = ${hex(d).slice(0, 60)}…</p><p>If one message has “${h(v.c)}” at ${v.p}, the other has:</p>${out(r.map(q => (q > 31 && q < 127 ? String.fromCharCode(q) : '·')).join(''), 'big')}<p class="note">Readable text confirms the guess. Soviet one-time pads fell to exactly this mistake in the Venona project.</p>`;
    },
  });
  w('certs', {
    title: 'A chain of trust',
    note: 'Break each link and see what your browser would say.',
    fields: [
      ['a', 'Certificate expired', 'check', false],
      ['b', 'Name does not match the address', 'check', false],
      ['c', 'Intermediate signed by an unknown root', 'check', false],
      ['d', 'Private key stolen and certificate revoked', 'check', false],
    ],
    run: v => {
      const box = (x, t, s, bad) =>
        `<div style="background:${bad ? '#5a2a30' : 'var(--navy2)'};border-radius:4px;padding:12px 16px"><b class="${bad ? 'bad' : 'gold'}">${t}</b><p class="note">${s}</p></div>`;
      const e = v.c
        ? 'Stops: no trusted root vouches for this chain.'
        : v.a
          ? 'Stops: the certificate is out of date.'
          : v.b
            ? 'Stops: genuine certificate, wrong site.'
            : v.d
              ? 'It depends. Revocation checking is patchy, which is why certificate lifetimes keep getting shorter.'
              : 'Padlock. The key belongs to whoever controls this name. It says nothing about whether they are honest.';
      return (
        box(0, 'Root CA', v.c ? 'Not in your device’s store' : 'Self-signed, already on your device', v.c) +
        '<p style="text-align:center">signs ↓</p>' +
        box(0, 'Intermediate CA', 'Signed by the root, kept online') +
        '<p style="text-align:center">signs ↓</p>' +
        box(
          0,
          v.b ? 'other-site.example' : 'library.example',
          `Public key 9f3a…, ${v.a ? 'expired last month' : 'valid for a few weeks'}${v.d ? ', revoked' : ''}`,
          v.a || v.b || v.d,
        ) +
        `<p class="${v.a || v.b || v.c ? 'bad' : v.d ? 'gold' : 'good'}" style="font-size:20px">${e}</p>`
      );
    },
  });
  w('tls', {
    title: 'What happens when you open an https page',
    init(el) {
      const S = [
        [
          'ClientHello',
          '→',
          'Your browser sends a random number, the ciphers it supports, the site name, and a key share: an elliptic-curve value, now usually paired with a post-quantum ML-KEM key.',
          'visible',
        ],
        [
          'ServerHello',
          '←',
          'The server picks a cipher and sends its own key share. Both sides can now compute the same secret.',
          'visible',
        ],
        [
          'Key schedule',
          '•',
          'HKDF turns the shared secret into separate keys for each direction and purpose. From here on everything is encrypted.',
          'local',
        ],
        [
          'Certificate',
          '←',
          'The server sends its certificate chain, already encrypted, so an observer cannot read which certificate was used.',
          'encrypted',
        ],
        [
          'CertificateVerify',
          '←',
          'It signs a hash of the whole conversation with the certificate’s private key. Only the real owner could do this, and only for this session.',
          'encrypted',
        ],
        [
          'Finished',
          '⇄',
          'Each side sends an HMAC over the transcript. Any earlier tampering, such as a downgrade, shows up now.',
          'encrypted',
        ],
        [
          'GET /',
          '→',
          'Your request travels as AES-GCM or ChaCha20-Poly1305 records. One round trip has passed.',
          'encrypted',
        ],
        [
          '200 OK',
          '←',
          'The page comes back. The session keys are erased afterwards, so stealing the server’s key next year will not open today’s traffic.',
          'encrypted',
        ],
      ];
      el.insertAdjacentHTML('beforeend', '<div data-v></div><div data-p></div>');
      CA.player(
        $('[data-p]', el),
        8,
        i =>
          ($('[data-v]', el).innerHTML =
            `<div style="display:grid;gap:5px;min-height:330px;align-content:start"><div class="row c" style="justify-content:space-between"><b class="gold">Your browser</b><b class="gold">library.example</b></div>${S.slice(
              0,
              i,
            )
              .map(
                (s, j) =>
                  `<div style="background:${s[3] === 'encrypted' ? 'var(--em)' : s[3] === 'visible' ? '#5a2a30' : 'var(--navy2)'};padding:7px 14px;border-radius:3px;text-align:${s[1] === '→' ? 'left' : s[1] === '←' ? 'right' : 'center'};${j === i - 1 ? 'outline:2px solid var(--gold)' : ''}">${s[1] === '←' ? '← ' : ''}${s[0]}${s[1] === '→' ? ' →' : ''}</div>`,
              )
              .join(
                '',
              )}</div><p class="note" style="min-height:4.5em">${i ? S[i - 1][2] : 'Red messages can be read by anyone on the path; green ones cannot.'}</p>`),
        { ms: 2400 },
      );
    },
  });
  w('pfs', {
    title: 'Record now, steal the key later',
    fields: [
      [
        'm',
        'Key exchange',
        'select',
        0,
        [
          [0, 'Old way: secret sent under the server’s RSA key'],
          [1, 'Ephemeral Diffie–Hellman every session'],
        ],
      ],
      ['d', 'Day the server key is stolen', 'range', 5, [1, 10]],
    ],
    run: v =>
      `<div style="display:grid;grid-template-columns:repeat(10,1fr);gap:4px">${[...Array(10).keys()]
        .map(i => {
          const lost = +v.m === 0 || i + 1 >= v.d;
          return `<div style="background:${lost ? 'var(--crim)' : 'var(--em)'};border-radius:3px;padding:14px 2px;text-align:center">${i + 1}<br>${lost ? '✕' : '✓'}</div>`;
        })
        .join(
          '',
        )}</div><p class="note">Days of recorded traffic. ✕ readable or at risk, ✓ safe.</p><p>${+v.m ? 'Past sessions stay sealed: their secrets were deleted and never depended on the long-term key. From the day of the theft an active attacker can impersonate the server.' : 'Everything ever recorded opens at once. This is why TLS 1.3 removed RSA key transport.'}</p>`,
  });
  w('zk', {
    title: 'Convince me without telling me',
    note: 'Peggy knows x with y = gˣ. Each round she commits to a random value, Victor flips a coin, she answers. Without x she can prepare for one coin face but not both.',
    fields: [['h', 'Peggy really knows x', 'check', false]],
    buttons: {
      'Run 1 round': (s, v) => rnd(s, v, 1),
      'Run 10 rounds': (s, v) => rnd(s, v, 10),
      'Start over': s => (s.st.r = []),
    },
    run: (v, s) => {
      if (s.st.h !== v.h) {
        s.st.h = v.h;
        s.st.r = [];
      }
      const r = s.st.r || [],
        f = r.filter(x => !x.ok).length;
      return (
        `<div style="display:flex;gap:4px;flex-wrap:wrap;min-height:40px">${r.map(x => `<span style="background:${x.ok ? 'var(--em)' : 'var(--crim)'};padding:6px 10px;border-radius:3px">${x.c ? 'H' : 'T'} ${x.ok ? '✓' : '✕'}</span>`).join('')}</div>` +
        stats(
          stat('Rounds', r.length),
          stat('Failed', f, f ? 'bad' : 'good'),
          stat('Chance a bluffer gets this far', r.length ? '1 in ' + (2 ** r.length).toLocaleString('en') : '–'),
        ) +
        (r.length
          ? `<p class="m note">Last round: t = ${r[r.length - 1].t}, coin = ${r[r.length - 1].c}, answer s = ${r[r.length - 1].s}. Check gˢ = t·yᶜ.</p>`
          : '') +
        `<p>${f ? 'Caught. She guessed the coin wrong and could not answer.' : r.length > 9 ? 'Victor is convinced, and could have forged this whole transcript himself. That is exactly why it teaches him nothing.' : ''}</p>`
      );
    },
  });
  const rnd = (s, v, n) => {
    const p = 467n,
      q = 233n,
      g = 4n,
      x = 71n,
      y = N.pow(g, x, p),
      R = CA.rng(CA.fresh());
    s.st.r = s.st.r || [];
    for (let i = 0; i < n && s.st.r.length < 60; i++) {
      const c = R() < 0.5 ? 1n : 0n,
        k = B(1 + Math.floor(R() * 231));
      let t, z;
      if (v.h) {
        t = N.pow(g, k, p);
        z = (k + c * x) % q;
      } else {
        const gs = R() < 0.5 ? 1n : 0n;
        t = (N.pow(g, k, p) * N.pow(N.inv(y, p), gs, p)) % p;
        z = k;
      }
      s.st.r.push({ c: Number(c), t, s: z, ok: N.pow(g, z, p) === (t * N.pow(y, c, p)) % p });
    }
  };
  w('shamir', {
    title: 'Shamir’s secret sharing',
    fields: [
      ['s', 'Secret (0–250)', 'int', 142, [0, 250]],
      ['t', 'Shares needed', 'range', 3, [2, 5]],
      ['u', 'Shares you hold', 'range', 3, [1, 6]],
    ],
    run: v => {
      const { shares, coef } = CA.shamir.split(v.s, v.t, 6, 251, CA.rng(v.s * 7 + v.t)),
        h2 = shares.slice(0, v.u),
        r = CA.shamir.join(h2, 251);
      return `<table><tr><th>Holder</th>${shares.map(s => `<td>${s[0]}</td>`).join('')}</tr><tr><th>Share f(x)</th>${shares.map((s, i) => `<td class="${i < v.u ? 'gold' : ''}">${i < v.u ? s[1] : '?'}</td>`).join('')}</tr></table><p>Interpolating your ${v.u} point${v.u > 1 ? 's' : ''} at x = 0 gives <b class="${r === B(v.s) && v.u >= v.t ? 'good' : 'bad'}">${r}</b>. ${v.u >= v.t ? 'The secret.' : 'Wrong, and it reveals nothing: every value from 0 to 250 is still equally likely.'}</p><p class="note">${tex('f(x) = ' + coef.map((c, i) => (i ? `${c}x${i > 1 ? '^' + i : ''}` : c)).join('+') + '\\pmod{251}')}. Two points fix a line, three a parabola.</p>`;
    },
  });
  w('ratchet', {
    title: 'A key for every message',
    note: 'Each message key comes from a one-way chain, then the chain moves on. Steal the phone and see what opens.',
    fields: [
      ['n', 'Phone copied at message', 'range', 6, [1, 12]],
      ['d', 'Replies carry fresh Diffie–Hellman values (every 4 messages)', 'check', true],
    ],
    run: v => {
      let k = H.sha256(u8('root')),
        S = [];
      for (let i = 1; i <= 12; i++) {
        if (v.d && i > 1 && (i - 1) % 4 === 0) k = H.sha256([...k, ...u8('fresh dh ' + i)]);
        const m = H.hmac(k, [1]);
        k = H.hmac(k, [2]);
        const seg = Math.floor((i - 1) / 4),
          c = Math.floor((v.n - 1) / 4),
          lost = i >= v.n && (!v.d || seg === c);
        S.push(
          `<div style="background:${lost ? 'var(--crim)' : 'var(--em)'};padding:8px;border-radius:3px"><b>${i}</b><br><small class="m">${hex(m).slice(0, 8)}</small><br>${lost ? 'exposed' : 'safe'}</div>`,
        );
      }
      return `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(88px,1fr));gap:5px">${S.join('')}</div><p class="note">Earlier messages are safe because a hash cannot be run backwards (forward secrecy). ${v.d ? 'Later ones heal as soon as a fresh exchange arrives (post-compromise security).' : 'Without fresh exchanges, everything after the theft is lost.'}</p>`;
    },
  });
  w('login', {
    title: 'Proving who you are',
    fields: [
      [
        'm',
        'Method',
        'select',
        0,
        [
          [0, 'Password'],
          [1, 'Password and one-time code'],
          [2, 'Passkey (public-key challenge)'],
        ],
      ],
      [
        'a',
        'Attack',
        'select',
        1,
        [
          [0, 'Server database leaks'],
          [1, 'Fake login page, relaying live'],
          [2, 'Password reused from another breach'],
        ],
      ],
    ],
    run: v => {
      const R = [
          [
            ['bad', 'Offline guessing begins on the hashes.'],
            ['bad', 'You type the password into the attacker’s page.'],
            ['bad', 'They log straight in.'],
          ],
          [
            ['gold', 'Hashes can be guessed, and stored code seeds may leak too.'],
            ['bad', 'The attacker relays the code within its 30 seconds.'],
            ['good', 'The code stops them.'],
          ],
          [
            ['good', 'The server holds only public keys. Nothing to crack.'],
            ['good', 'The browser signs for the real site’s name only. The fake page gets nothing usable.'],
            ['good', 'There is no password to reuse.'],
          ],
        ][v.m][v.a],
        t = Math.floor(Date.now() / 30000),
        c =
          H.sha1 &&
          (() => {
            const m = [0, 0, 0, 0, t >>> 24, (t >>> 16) & 255, (t >>> 8) & 255, t & 255],
              d = H.hmac(u8('academy demo seed'), m, H.sha1),
              o = d[19] & 15;
            return String((((d[o] & 127) << 24) | (d[o + 1] << 16) | (d[o + 2] << 8) | d[o + 3]) % 1e6).padStart(6, 0);
          })();
      return `<p class="${R[0]}" style="font-size:22px">${R[1]}</p>${+v.m === 1 ? `<p>Code right now, from HMAC-SHA-1 of a shared seed and the time: <b class="m gold">${c}</b></p>` : +v.m === 2 ? '<p class="note">Server sends a random challenge. Your device signs challenge plus site name with a private key that never leaves it. Server checks with the public key.</p>' : ''}`;
    },
  });
  w('sizes', {
    title: 'What post-quantum costs in bytes',
    note: 'Key and message sizes from the published standards.',
    fields: [
      [
        'g',
        'Compare',
        'select',
        0,
        [
          [0, 'Key exchange: public key plus reply'],
          [1, 'Signatures: public key plus signature'],
        ],
      ],
    ],
    run: v =>
      hb(
        (+v.g
          ? [
              ['Ed25519', 32 + 64],
              ['RSA-2048', 256 + 256],
              ['ML-DSA-44', 1312 + 2420],
              ['ML-DSA-65', 1952 + 3309],
              ['FN-DSA-512 (draft)', 897 + 666],
              ['SLH-DSA-128s', 32 + 7856],
              ['SLH-DSA-128f', 32 + 17088],
            ]
          : [
              ['X25519', 64],
              ['RSA-2048', 512],
              ['ML-KEM-512', 800 + 768],
              ['ML-KEM-768', 1184 + 1088],
              ['ML-KEM-1024', 1568 + 1568],
            ]
        ).map((r, i) => [r[0], r[1], r[1].toLocaleString('en') + ' B', i > 1]),
      ) +
      '<div class="legend"><span><i style="background:var(--s1)"></i>Breakable by a large quantum computer</span><span><i style="background:var(--s3)"></i>Post-quantum</span></div>',
  });

  /* ---------- IX: quantum ---------- */
  w('qubit', {
    title: 'One qubit',
    fields: [
      ['t', 'Tilt θ (degrees)', 'range', 60, [0, 180]],
      ['p', 'Phase φ (degrees)', 'range', 40, [0, 359]],
    ],
    buttons: {
      'Measure once': (s, v) => meas(s, v, 1),
      'Measure 200 fresh copies': (s, v) => meas(s, v, 200),
      'Clear counts': s => (s.st.c = [0, 0]),
    },
    run: (v, s) => {
      const t = (v.t * Math.PI) / 180,
        p = (v.p * Math.PI) / 180,
        x = Math.sin(t) * Math.cos(p),
        y = Math.sin(t) * Math.sin(p),
        z = Math.cos(t),
        X = 150 + 100 * (y - x * 0.42),
        Y = 150 - 100 * (z - x * 0.3),
        c = s.st.c || [0, 0],
        n = c[0] + c[1];
      return (
        `<div class="two"><div style="max-width:300px">${svg('0 0 300 300', `<circle cx="150" cy="150" r="100" fill="#0a1220" stroke="#a8843f" stroke-width="2"/><ellipse cx="150" cy="150" rx="100" ry="32" fill="none" stroke="#4a5f84" stroke-dasharray="4 5"/><path d="M150 50V250" stroke="#4a5f84"/><path d="M150 150L${X} ${Y}" stroke="#cfae69" stroke-width="4"/><circle cx="${X}" cy="${Y}" r="8" fill="#cfae69"/><g fill="#e6e3da" font-family="Courier Prime" font-size="18" text-anchor="middle"><text x="150" y="40">|0⟩</text><text x="150" y="274">|1⟩</text></g>`)}</div><div><p>${tex(`|\\psi\\rangle = ${Math.cos(t / 2).toFixed(2)}\\,|0\\rangle + ${Math.sin(t / 2).toFixed(2)}\\,e^{i${v.p}^\\circ}|1\\rangle`)}</p>` +
        hb(
          [
            ['P(0)', Math.cos(t / 2) ** 2, (Math.cos(t / 2) ** 2 * 100).toFixed(1) + '%'],
            ['P(1)', Math.sin(t / 2) ** 2, (Math.sin(t / 2) ** 2 * 100).toFixed(1) + '%'],
          ],
          { max: 1 },
        ) +
        `<p style="margin-top:12px">Measured: ${c[0]} zeros, ${c[1]} ones${n ? ` (${((c[1] / n) * 100).toFixed(0)}% ones)` : ''}</p><p class="note">Each measurement gives a single bit and destroys the rest. Change φ: these odds do not move, though interference in a larger circuit would.</p></div></div>`
      );
    },
  });
  const meas = (s, v, n) => {
    s.st.c = s.st.c || [0, 0];
    const p = Math.sin((v.t * Math.PI) / 360) ** 2,
      r = CA.rng(CA.fresh());
    for (let i = 0; i < n; i++) s.st.c[r() < p ? 1 : 0]++;
  };
  w('interfere', {
    title: 'Amplitudes can cancel',
    note: 'Apply a Hadamard gate once: a fair coin. Apply it twice: certainty again. A coin tossed twice is still a coin; a qubit is not.',
    fields: [
      ['n', 'Hadamard gates', 'range', 1, [0, 4]],
      ['m', 'Peek after the first gate', 'check', false],
    ],
    run: v => {
      let a = [1, 0],
        P = null;
      for (let i = 0; i < v.n; i++) {
        if (v.m && i === 1) P = 1;
        a = [(a[0] + a[1]) / Math.SQRT2, (a[0] - a[1]) / Math.SQRT2];
      }
      const p = P ? [0.5, 0.5] : a.map(x => x * x);
      return (
        `<p>${tex(`\\text{amplitudes: } ${a.map(x => x.toFixed(2)).join(',\\; ')}`)}</p>` +
        hb(
          [
            ['P(0)', p[0], Math.round(p[0] * 100) + '%'],
            ['P(1)', p[1], Math.round(p[1] * 100) + '%'],
          ],
          { max: 1 },
        ) +
        `<p class="note">${P ? 'Looking in the middle forced a choice, and the cancellation is gone. Only 50/50 remains.' : v.n === 2 ? 'The two routes to 1 have opposite signs and cancel. Quantum algorithms arrange for wrong answers to do this.' : ''}</p>`
      );
    },
  });
  w('entangle', {
    title: 'Entangled pairs',
    note: 'Alice and Bob each hold half of many pairs and choose measuring angles. Compare how often they agree with the best any pre-agreed plan could do.',
    fields: [
      ['a', 'Alice’s angle', 'range', 0, [0, 90]],
      ['b', 'Bob’s angle', 'range', 22, [0, 90]],
    ],
    run: v => {
      const d = (Math.abs(v.a - v.b) * Math.PI) / 180,
        q = Math.cos(d) ** 2,
        r = CA.rng(v.a * 91 + v.b),
        n = 400;
      let ag = 0,
        one = 0;
      for (let i = 0; i < n; i++) {
        if (r() < q) ag++;
        if (r() < 0.5) one++;
      }
      return (
        stats(
          stat('They agree (400 simulated pairs)', ((ag / n) * 100).toFixed(0) + '%', 'gold'),
          stat('Quantum prediction', (q * 100).toFixed(1) + '%'),
          stat('Alice alone sees 1', ((one / n) * 100).toFixed(0) + '%'),
        ) +
        `<p>In the CHSH game any classical strategy wins at most <b>75%</b>. Entanglement reaches <b class="gold">cos²(22.5°) ≈ 85.4%</b>, and experiments confirm it.</p><p class="note">Alice’s own results are always a coin toss, whatever Bob does. That is why entanglement cannot carry a message by itself.</p>`
      );
    },
  });
  w('bb84', {
    title: 'BB84 key distribution',
    fields: [
      ['e', 'Eve measures every photon', 'check', false],
      ['n', 'Photons', 'range', 24, [16, 400, 8]],
    ],
    buttons: { 'Send again': s => (s.st.k = CA.fresh()) },
    run: (v, s) => {
      const R = CA.bb84(v.n, v.e, CA.rng(s.st.k || 11)),
        k = R.filter(q => q.keep),
        er = k.filter(q => q.err).length,
        sy = (b, a) => (a ? (b ? '⤡' : '⤢') : b ? '↔' : '↕'),
        T = R.slice(0, 24);
      return (
        grid(
          {
            rows: [
              'Alice’s bit',
              'basis',
              'photon',
              ...(v.e ? ['Eve’s basis'] : []),
              'Bob’s basis',
              'Bob reads',
              'kept',
            ],
            cells: [
              T.map(q => q.bit),
              T.map(q => (q.a ? '×' : '+')),
              T.map(q => sy(q.bit, q.a)),
              ...(v.e ? [T.map(q => (q.e ? '×' : '+'))] : []),
              T.map(q => (q.b ? '×' : '+')),
              T.map(q => q.m),
              T.map(q => (q.keep ? q.m : '')),
            ],
          },
          T.flatMap((q, i) => (q.keep ? [[v.e ? 6 : 5, i, q.err ? 'c' : 'a']] : [])),
        ) +
        stats(
          stat('Kept', k.length + ' of ' + v.n),
          stat('Errors', er),
          stat('Error rate', k.length ? ((er / k.length) * 100).toFixed(1) + '%' : '–', er ? 'bad' : 'good'),
        ) +
        `<p>${er ? 'Errors in the compared bits: someone was measuring. They discard the key and lose nothing but time.' : v.e ? 'No errors by luck. Send more photons: about a quarter of the kept bits should be wrong.' : 'No errors. The kept bits are a shared secret key.'}</p>`
      );
    },
  });
  w('qhack', {
    title: 'Attack the device, not the physics',
    fields: [
      [
        'a',
        'Attack',
        'select',
        0,
        [
          [0, 'Photon-number splitting'],
          [1, 'Detector blinding'],
          [2, 'Trojan-horse light'],
          [3, 'Impersonation'],
        ],
      ],
    ],
    run: v => {
      const M = [
        [
          'Real sources sometimes emit two photons. Eve keeps one, waits for the bases to be announced, and learns the bit without causing an error.',
          'Decoy states: mix in pulses of different brightness and check that all lose photons at the same rate.',
        ],
        [
          'Bright light turns Bob’s single-photon detectors into ordinary ones that click only when Eve wants. Demonstrated on commercial systems in 2010.',
          'Monitor detector currents, or use measurement-device-independent QKD, which trusts no detector.',
        ],
        [
          'Eve shines a laser into Alice’s box and reads her settings from the reflection.',
          'Isolators, filters and a power monitor.',
        ],
        [
          'Eve plays Bob to Alice and Alice to Bob. The quantum channel cannot tell who is at the other end.',
          'Authenticate the classical channel, with a pre-shared key or a post-quantum signature. QKD extends trust; it does not create it.',
        ],
      ][v.a];
      return `<p><b class="bad">Attack.</b> ${M[0]}</p><p><b class="good">Defence.</b> ${M[1]}</p>`;
    },
  });
  w('shor', {
    title: 'Shor’s idea on a small number',
    note: 'Everything here except finding the period is ordinary arithmetic. The quantum computer’s whole job is the period. This page finds it by brute force, which is exactly what does not scale.',
    fields: [
      ['n', 'n to factor', 'select', 15, [15, 21, 33, 35, 55, 77, 91]],
      ['a', 'Base a', 'int', 7, [2, 90]],
    ],
    run: v => {
      const n = +v.n,
        a = v.a % n,
        g = N.gcd(a, n);
      if (a < 2) return '<p class="note">Choose a between 2 and n − 1.</p>';
      if (g > 1) return `<p>Lucky: gcd(${a}, ${n}) = ${g} is already a factor.</p>`;
      const S = [];
      let x = 1;
      for (let i = 0; i < 40; i++) {
        S.push(x);
        x = (x * a) % n;
      }
      const r = N.order(a, n),
        hf = Number(N.pow(a, Math.floor(r / 2), n));
      return (
        bars(
          S,
          S.map((_, i) => (i % r ? '' : i)),
          { hi: i => i % r === 0, fmt: q => q, alt: 'Powers of a mod n, repeating' },
        ) +
        `<p class="m">${a}ˣ mod ${n} repeats every <b class="gold">r = ${r}</b></p>` +
        (r % 2
          ? '<p>The period is odd. Choose another a.</p>'
          : hf === n - 1
            ? `<p>${a}^(r/2) ≡ −1. Bad luck: choose another a.</p>`
            : `<p class="m">${a}^${r / 2} ≡ ${hf}<br>gcd(${hf} − 1, ${n}) = <b class="good">${N.gcd(hf - 1, n)}</b>, gcd(${hf} + 1, ${n}) = <b class="good">${N.gcd(hf + 1, n)}</b></p>`)
      );
    },
  });
  w('grover', {
    title: 'Grover’s search',
    fields: [
      ['n', 'Search space', 'select', 64, [16, 32, 64, 128]],
      ['i', 'Iterations', 'range', 0, [0, 20]],
    ],
    run: v => {
      const n = +v.n,
        t = Math.floor(n * 0.7),
        a = Array(n).fill(1 / Math.sqrt(n));
      for (let k = 0; k < v.i; k++) {
        a[t] *= -1;
        const m = a.reduce((x, y) => x + y) / n;
        for (let j = 0; j < n; j++) a[j] = 2 * m - a[j];
      }
      const W = 600 / n;
      return (
        svg(
          '0 0 600 150',
          `<path d="M0 75H600" stroke="#4a5f84"/>` +
            a
              .map(
                (x, i) =>
                  `<rect x="${i * W + 0.5}" y="${x > 0 ? 75 - x * 72 : 75}" width="${W - 1}" height="${Math.abs(x) * 72}" fill="${i === t ? '#d9595f' : '#c28d24'}"/>`,
              )
              .join(''),
        ) +
        stats(
          stat('Chance of measuring the answer', (a[t] ** 2 * 100).toFixed(1) + '%', a[t] ** 2 > 0.9 ? 'good' : ''),
          stat('Best stopping point', Math.floor((Math.PI / 4) * Math.sqrt(n))),
          stat('Classical average', n / 2),
        ) +
        '<p class="note">Bars are amplitudes, not probabilities. Keep going past the best point and the answer fades again. For AES the square root means 2¹²⁸ becomes 2⁶⁴ steps that must run one after another.</p>'
      );
    },
  });
  w('lattice', {
    title: 'Good basis, bad basis',
    note: 'The same grid of points described two ways. Round to the nearest point using each basis: the short, square-ish basis gets it right; the long, skewed one misses.',
    fields: [
      ['x', 'Target across', 'range', 310, [60, 540]],
      ['y', 'Target up', 'range', 140, [40, 260]],
      [
        'b',
        'Basis',
        'select',
        1,
        [
          [0, 'Private: short and nearly square'],
          [1, 'Public: long and skewed'],
        ],
      ],
    ],
    run: v => {
      const G = [
          [46, 10],
          [-8, 40],
        ],
        M = [
          [46 * 5 - 8 * 2, 50 + 80],
          [46 * 7 - 8 * 3, 70 + 120],
        ],
        O = [300, 150],
        b = +v.b ? M : G,
        t = [v.x - 300, v.y - 150],
        d = b[0][0] * b[1][1] - b[0][1] * b[1][0],
        c = [Math.round((t[0] * b[1][1] - t[1] * b[1][0]) / d), Math.round((b[0][0] * t[1] - b[0][1] * t[0]) / d)],
        r = [0, 1].map(i => c[0] * b[0][i] + c[1] * b[1][i]);
      let P = '',
        best = [1e9];
      for (let i = -14; i < 15; i++)
        for (let j = -14; j < 15; j++) {
          const p = [i * G[0][0] + j * G[1][0], i * G[0][1] + j * G[1][1]],
            D = Math.hypot(p[0] - t[0], p[1] - t[1]);
          if (D < best[0]) best = [D, p];
          if (Math.abs(p[0]) < 305 && Math.abs(p[1]) < 155)
            P += `<circle cx="${O[0] + p[0]}" cy="${O[1] - p[1]}" r="3" fill="#5d7ba8"/>`;
        }
      const ar = (q, c) => `<path d="M300 150L${300 + q[0]} ${150 - q[1]}" stroke="${c}" stroke-width="3"/>`;
      const ok = Math.hypot(r[0] - best[1][0], r[1] - best[1][1]) < 1;
      return (
        svg(
          '0 0 600 300',
          P +
            b.map(q => ar(q, '#c28d24')).join('') +
            `<circle cx="${300 + best[1][0]}" cy="${150 - best[1][1]}" r="10" fill="none" stroke="#86c7ae" stroke-width="3"/><path d="M${v.x - 7} ${300 - v.y - 7}l14 14m0 -14l-14 14" stroke="#d9595f" stroke-width="4"/><circle cx="${300 + r[0]}" cy="${150 - r[1]}" r="6" fill="${ok ? '#86c7ae' : '#d9595f'}"/>`,
        ) +
        `<p class="${ok ? 'good' : 'bad'}">${ok ? 'Rounding found the nearest point.' : `Rounding landed ${Math.round(Math.hypot(r[0] - t[0], r[1] - t[1]))} units away; the true nearest is ${Math.round(best[0])} away (ringed).`}</p><p class="note">In two dimensions you can see the answer. In 768 there is nothing to see, and the best algorithms known, classical or quantum, take exponential time.</p>`
      );
    },
  });
  w('lwe', {
    title: 'Learning with errors',
    fields: [['b', 'Bit to send', 'select', 1, [0, 1]]],
    buttons: { 'New keys': s => (s.st.k = CA.fresh()) },
    run: (v, s) => {
      const L = CA.lwe(CA.rng(s.st.k || 3)),
        c = L.enc(+v.b),
        d = L.dec(c);
      return `<p class="note">Public key: eight noisy equations mod 97. Without the noise, school algebra finds s. With it, nobody knows an efficient way.</p><div class="scroll m">${L.A.map((r, i) => `<div style="${c.pick[i] ? 'color:var(--gold)' : ''}">${r.map((x, j) => `${String(x).padStart(2, ' ')}·s${'₁₂₃₄'[j]}`).join(' + ')} ≈ ${L.b[i]}</div>`).join('')}</div><p>Sender adds a random subset (gold) and, for a 1, adds 48:</p><p class="m">u = (${c.u.join(', ')}), v = ${c.v}</p><p class="m">Receiver, with s = (${L.s.join(', ')}): v − u·s = <b class="gold">${d.d}</b>, which is nearer ${d.bit ? '48' : '0'} → bit <b class="good">${d.bit}</b></p>`;
    },
  });
  w('lamport', {
    title: 'Lamport’s one-time signature',
    note: 'Eight bits of a digest, two secret values per bit. To sign, reveal one of each pair. Sign twice with the same key and see what leaks.',
    fields: [
      ['a', 'First message', 'text', 'Sell'],
      ['b', 'Second message (leave blank for one-time use)', 'text', ''],
    ],
    run: v => {
      const L = CA.lamport(CA.rng(12)),
        d1 = L.digest(v.a),
        d2 = v.b ? L.digest(v.b) : null,
        sh = (i, b) => d1[i] === b || (d2 && d2[i] === b);
      const both = d1.filter((x, i) => sh(i, 0) && sh(i, 1)).length;
      return `<div class="scroll"><table class="g"><tr><th>digest bit</th>${d1.map((x, i) => `<th>${x}${d2 ? '/' + d2[i] : ''}</th>`).join('')}</tr>${[0, 1].map(b => `<tr><th>secret for ${b}</th>${d1.map((_, i) => `<td class="${sh(i, b) ? (sh(i, 1 - b) ? 'c' : 'b') : ''}" style="padding:4px">${sh(i, b) ? hex(L.sk[i][b]).slice(0, 4) : '····'}</td>`).join('')}</tr>`).join('')}</table></div><p>${d2 ? `${both} position${both === 1 ? '' : 's'} now have both secrets exposed (red). A forger can sign any digest that differs only there: ${2 ** both} digests in all.` : 'One secret of each pair is revealed. The other stays hidden behind the hash.'}</p>`;
    },
  });
  w('merkle', {
    title: 'Merkle tree',
    note: 'Eight one-time public keys, one root. To prove a leaf belongs, show only its siblings on the way up.',
    fields: [['i', 'Leaf', 'range', 3, [1, 8]]],
    run: v => {
      let L = [...Array(8).keys()].map(i => H.sha256(u8('key ' + (i + 1)))),
        T = [L];
      while (L.length > 1) {
        const n = [];
        for (let i = 0; i < L.length; i += 2) n.push(H.sha256([...L[i], ...L[i + 1]]));
        T.push((L = n));
      }
      let q = v.i - 1,
        s = '';
      const X = (l, i) => ((i + 0.5) * 600) / (8 >> l),
        Y = l => 210 - l * 62;
      T.forEach((r, l) => {
        r.forEach((x, i) => {
          if (l < 3) s += `<path d="M${X(l, i)} ${Y(l) - 14}L${X(l + 1, i >> 1)} ${Y(l + 1) + 14}" stroke="#4a5f84"/>`;
          const on = i === q,
            sib = l < 3 && i === (q ^ 1);
          s += `<rect x="${X(l, i) - 32}" y="${Y(l) - 14}" width="64" height="28" rx="3" fill="${on ? '#2f7d66' : sib ? '#c28d24' : '#17253d'}"/><text x="${X(l, i)}" y="${Y(l) + 5}" font-size="14" text-anchor="middle" fill="${sib ? '#111' : '#e6e3da'}" font-family="Courier Prime">${hex(x).slice(0, 6)}</text>`;
        });
        q >>= 1;
      });
      return (
        svg('0 0 600 232', s) +
        '<p class="note">Green: what the verifier recomputes. Gold: the three hashes supplied. A million leaves would need only twenty.</p>'
      );
    },
  });
  w('codes', {
    title: 'Errors as a lock',
    note: 'A Hamming code corrects one flipped bit in seven. Code-based cryptography adds errors on purpose and hides which code is in use.',
    init(el) {
      let d = [1, 0, 1, 1],
        w7 = CA.ham.enc(d);
      el.insertAdjacentHTML('beforeend', '<div data-v></div>');
      const dr = () => {
        const r = CA.ham.dec(w7),
          c = CA.ham.enc(d),
          n = w7.filter((x, i) => x !== c[i]).length;
        $('[data-v]', el).innerHTML =
          `<p class="note">Data bits (tap to change)</p><div class="row">${d.map((x, i) => `<button class="b s ${x ? 'on' : ''}" data-d="${i}">${x}</button>`).join('')}</div><p class="note" style="margin-top:12px">Codeword on the wire (tap to add an error)</p><div class="row">${w7.map((x, i) => `<button class="b s ${x !== c[i] ? 'p' : ''}" data-e="${i}">${x}</button>`).join('')}</div>` +
          '<div style="margin-top:12px">' +
          stats(
            stat('Syndrome', r.s),
            stat('Decoder says', r.s ? 'flip bit ' + r.s : 'no error'),
            stat('Recovered data', r.d.join(''), r.d.join() === d.join() ? 'good' : 'bad'),
          ) +
          `</div><p class="note">${n > 1 ? 'Two errors are beyond this code: it “corrects” to the wrong word. McEliece uses codes that fix dozens.' : ''}</p>`;
      };
      el.addEventListener('click', e => {
        const t = e.target.dataset;
        if (t.d) {
          d[t.d] ^= 1;
          w7 = CA.ham.enc(d);
          dr();
        } else if (t.e) {
          w7[t.e] ^= 1;
          dr();
        }
      });
      dr();
    },
  });
  w('mosca', {
    title: 'Is it already too late?',
    note: 'If data must stay secret for x years and migration takes y, you are exposed when x + y exceeds the time z until a large quantum computer. Nobody knows z.',
    fields: [
      ['x', 'Years the data must stay secret', 'range', 15, [0, 40]],
      ['y', 'Years to migrate', 'range', 6, [0, 20]],
      ['z', 'Years until a capable quantum computer (your guess)', 'range', 12, [1, 40]],
    ],
    run: v => {
      const g = v.x + v.y - v.z;
      return (
        hb(
          [
            ['Need: x + y', v.x + v.y, v.x + v.y + ' y', g > 0],
            ['Time: z', v.z, v.z + ' y'],
          ],
          { max: 60 },
        ) +
        `<p class="${g > 0 ? 'bad' : 'good'}" style="font-size:21px">${g > 0 ? `Exposed: ${g} year${g > 1 ? 's' : ''} of traffic recorded today or during migration could be opened while it still matters.` : 'Inside the margin, on your assumptions.'}</p>`
      );
    },
  });
  w('calc', {
    title: 'Modular calculator',
    note: 'Whole numbers of up to 400 digits. Everything is reduced modulo m.',
    fields: [
      ['a', 'a', 'wide', '65'],
      ['b', 'b', 'wide', '17'],
      ['m', 'm (modulus)', 'wide', '3233'],
    ],
    run: v => {
      const q = s => {
          const t = String(s).replace(/[\s,]/g, '');
          if (!/^-?\d{1,400}$/.test(t)) throw Error('Enter whole numbers.');
          return B(t);
        },
        a = q(v.a),
        b = q(v.b),
        m = q(v.m);
      if (m < 2n) throw Error('The modulus must be at least 2.');
      const M = x => ((x % m) + m) % m,
        g = N.gcd(M(a) || m, m),
        rt = n => {
          if (n < 2n) return n;
          let x = 1n << B(Math.ceil(n.toString(2).length / 3) + 1);
          for (;;) {
            const y = (2n * x + n / (x * x)) / 3n;
            if (y >= x) return x;
            x = y;
          }
        },
        c = a > 0n ? rt(a) : 0n;
      const R = [
        ['a + b', M(a + b)],
        ['a − b', M(a - b)],
        ['a × b', M(a * b)],
        ['aᵇ', b >= 0n ? N.pow(M(a), b, m) : '–'],
        ['a⁻¹', g === 1n ? N.inv(M(a), m) : `none (gcd ${g})`],
        ['gcd(a, m)', g],
        ['ordinary cube root of a', c * c * c === a ? `${c} exactly` : `about ${c}, not exact`],
      ];
      return `<div class="scroll"><table>${R.map(r => `<tr><th>${r[0]}</th><td class="m">${r[1]}</td></tr>`).join('')}</table></div>`;
    },
  });
  w('xor', {
    title: 'XOR two hex strings',
    note: 'Put two ciphertexts in to cancel a shared keystream. Then XOR the result with a guess.',
    fields: [
      ['a', 'First (hex)', 'area', '1f0b1c'],
      ['b', 'Second (hex)', 'area', '0a0a0a'],
      ['c', 'Guess (text), laid over the result', 'wide', ''],
      ['p', 'at byte', 'int', 0, [0, 300]],
    ],
    run: v => {
      const q = s => {
          const t = s.replace(/[^0-9a-f]/gi, '');
          return [...Array(t.length >> 1).keys()].map(i => parseInt(t.substr(2 * i, 2), 16));
        },
        a = q(v.a),
        b = q(v.b),
        n = Math.min(a.length, b.length) || a.length,
        d = a.slice(0, n).map((x, i) => x ^ (b[i] || 0)),
        s = x => x.map(c => (c > 31 && c < 127 ? String.fromCharCode(c) : '·')).join(''),
        g = u8(v.c || '');
      return (
        out(hex(d)) +
        `<p class="note">As text (a dot is unprintable): <span class="m">${h(s(d))}</span></p>` +
        (g.length
          ? out(s([...g].map((x, i) => (d[v.p + i] || 0) ^ x)), 'big') +
            '<p class="note">If your guess is right for one message, this is the other message at the same place.</p>'
          : '')
      );
    },
  });
})();
