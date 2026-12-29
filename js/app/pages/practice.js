/* Hands-on practice: every cipher and code as a do-it-yourself exercise (widgets in widgets-diy.js). */
(function () {
  const { $, S, main, R, head, app } = CA.kit;
  const CODES = [
    'morse',
    'amorse',
    'nato',
    'a1z26',
    'tap',
    'bacon',
    'braille',
    'binary',
    'octal',
    'hex',
    'ascii',
    'unicode',
    'base64',
    'baudot',
    'music',
  ];
  const FAMS = [
    ['Monoalphabetic substitution', 'One cipher alphabet for the whole message.'],
    ['Homophonic substitution', 'Several symbols for each common letter, to flatten the counts.'],
    ['Polyalphabetic substitution', 'The alphabet changes from letter to letter.'],
    ['Perfect secrecy', 'A truly random key as long as the message.'],
    ['Transposition', 'The letters stay the same and only move.'],
    ['Digraphic substitution', 'Letters enciphered two at a time.'],
    ['Polygraphic substitution', 'Blocks of letters at once, with matrices.'],
    ['Fractionation', 'Letters split into pieces, which are mixed and rejoined.'],
    ['Dynamic substitution', 'The alphabets themselves change after every letter.'],
  ];
  const ticks = r => ['e', 'd', 'b'].map(k => `<i class="${r[k] ? 'y' : ''}" aria-hidden="true"></i>`).join('');
  const D = () => S.s.diy || {};
  CA.practiceCount = () => {
    const d = D(),
      all = [...CA.cipherList.map(c => [c.id, 3]), ...CODES.map(c => ['code-' + c, 2])];
    return [all.filter(([k, n]) => d[k] && Object.keys(d[k]).length >= n).length, all.length];
  };
  R.practice = id => {
    if (id && CA.ciphers[id]) {
      const c = CA.ciphers[id];
      main().innerHTML =
        `<p><a href="#practice">← Hands-on practice</a></p>` +
        head(c.name, `${c.family}. Encipher one, decipher one, then break one.`) +
        app('diy', id) +
        `<p class="note">The theory: <a href="#lesson-${CA.diyLesson(id)}">the ${c.name} lesson</a>. The machine: <a href="#lab-${id}">the ${c.name} instrument</a>.</p>`;
      return;
    }
    if (id && id.startsWith('code-') && CA.codes[id.slice(5)]) {
      const k = id.slice(5),
        c = CA.codes[k];
      main().innerHTML =
        `<p><a href="#practice">← Hands-on practice</a></p>` +
        head(c.name, 'Encode a word with the reference card, then decode one.') +
        app('diycode', k) +
        `<p class="note">The theory: <a href="#lesson-${CA.diyLesson(k)}">the lesson</a>.</p>`;
      return;
    }
    const d = D(),
      [n, all] = CA.practiceCount(),
      next = CA.cipherList.find(c => !d[c.id]) || CA.cipherList[0];
    main().innerHTML =
      head(
        'Hands-on practice',
        'Learn each cipher by doing it: encipher a word step by step with every move checked, decipher one, then break one. Each code works the same way, with a reference card.',
      ) +
      `<div class="row"><a class="b p" href="#practice-${next.id}">Next: ${next.name}</a><span class="note">${n} of ${all} complete</span></div><div class="meter wide" role="img" aria-label="${n} of ${all} complete"><i style="width:${(100 * n) / all}%"></i></div>` +
      FAMS.map(([f, why]) => {
        const L = CA.cipherList.filter(c => c.family === f);
        return L.length
          ? `<section class="blk"><h2>${f}</h2><p class="note">${why}</p><div class="tools">${L.map(c => `<a class="tool" href="#practice-${c.id}"><b>${c.name}</b><span class="ticks" title="Enciphered, deciphered, broken">${ticks(d[c.id] || {})}</span></a>`).join('')}</div></section>`
          : '';
      }).join('') +
      `<section class="blk"><h2>Codes and encodings</h2><p class="note">No key: just a table. Learning to read them fast is a skill.</p><div class="tools">${CODES.filter(
        k => CA.codes[k],
      )
        .map(
          k =>
            `<a class="tool" href="#practice-code-${k}"><b>${CA.codes[k].name}</b><span class="ticks" title="Encoded, decoded">${ticks(d['code-' + k] || {}).replace(/<i[^>]*><\/i>$/, '')}</span></a>`,
        )
        .join('')}</div></section>`;
  };
})();
