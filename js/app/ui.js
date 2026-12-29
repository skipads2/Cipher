/* Markup renderer, small UI kit and the widget registry. */
(function () {
  const h = (CA.h = s =>
    String(s ?? '').replace(
      /[&<>"']/g,
      c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    ));
  CA.$ = (q, r = document) => r.querySelector(q);
  CA.$$ = (q, r = document) => [...r.querySelectorAll(q)];
  CA.tex = (t, d) => {
    try {
      return katex.renderToString(t, { displayMode: !!d, throwOnError: false, output: 'html' });
    } catch (e) {
      return h(t);
    }
  };
  CA.toast = t => {
    const b = CA.$('#toast');
    if (!b) return;
    const d = document.createElement('div');
    d.textContent = t;
    b.append(d);
    setTimeout(() => d.remove(), 3600);
  };
  CA.copy = async (t, b) => {
    let ok = true;
    try {
      await navigator.clipboard.writeText(t);
    } catch (e) {
      ok = false;
    }
    if (b) {
      const o = b.textContent;
      b.textContent = ok ? 'Copied' : 'Select and copy by hand';
      setTimeout(() => (b.textContent = o), 1500);
    }
  };

  /* Lesson markup: **bold** *em* ‹code› $math$ [[lesson-id|text]] {{widget:arg}}, ### heads, - lists, | tables, > asides, >! warnings, ~~~ code, $$ display */
  const inl = (CA.inl = s => {
    const keep = [],
      k = x => '\u0001' + (keep.push(x) - 1) + '\u0002';
    s = s
      .replace(/\$([^$]+)\$/g, (_, t) => k(CA.tex(t)))
      .replace(/‹([^›]*)›/g, (_, t) => k('<code>' + h(t) + '</code>'));
    s = h(s)
      .replace(/\[\[([\w-]+)(?:\|([^\]]+))?\]\]/g, (_, id, t) => {
        const L = CA.lessonById && CA.lessonById[id];
        return `<a href="#${L ? 'lesson-' + id : CA.link(id)}">${t || (L ? L.title : CA.linkName(id))}</a>`;
      })
      .replace(/\[([^\]]+)\]\((https:[^)\s]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
      .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    return s.replace(/\u0001(\d+)\u0002/g, (_, i) => keep[i]);
  });
  const find = id =>
    [
      ['archive', 'file-'],
      ['unsolved', 'unsolved-'],
    ].flatMap(([k, p]) => (CA[k] || []).filter(a => a.id === id).map(a => [p + id, a.title]))[0];
  CA.link = id => {
    const f = find(id);
    return f ? f[0] : id;
  };
  CA.linkName = id => {
    const f = find(id),
      p = (CA.PAGES || []).find(p => p[0] === id);
    return f ? f[1] : p ? p[1] : id;
  };
  CA.md = src => {
    const L = src.trim().split('\n'),
      o = [];
    let i = 0;
    while (i < L.length) {
      let l = L[i];
      if (!l.trim()) {
        i++;
        continue;
      }
      let m;
      if (l.startsWith('~~~')) {
        const b = [];
        i++;
        while (i < L.length && !L[i].startsWith('~~~')) b.push(L[i++]);
        i++;
        o.push('<pre tabindex="0"><code>' + h(b.join('\n')) + '</code></pre>');
        continue;
      }
      if (l.startsWith('$$')) {
        let t = l.slice(2);
        while (!t.trim().endsWith('$$')) t += '\n' + L[++i];
        i++;
        o.push(CA.tex(t.trim().slice(0, -2), true));
        continue;
      }
      if ((m = l.match(/^\{\{([\w-]+)(?::([^}]*))?\}\}$/))) {
        o.push(`<div class="app" data-w="${m[1]}" data-a="${h(m[2] || '')}"></div>`);
        i++;
        continue;
      }
      if (l.startsWith('### ')) {
        o.push('<h3>' + inl(l.slice(4)) + '</h3>');
        i++;
        continue;
      }
      if (l.startsWith('>')) {
        const w = l.startsWith('>!');
        const b = [];
        while (i < L.length && L[i].startsWith('>')) b.push(L[i++].replace(/^>!? ?/, ''));
        o.push(`<blockquote${w ? ' class="w"' : ''}><p>${inl(b.join(' '))}</p></blockquote>`);
        continue;
      }
      if (/^- /.test(l) || /^\d+\. /.test(l)) {
        const ol = !/^- /.test(l),
          b = [];
        while (i < L.length && (/^- /.test(L[i]) || /^\d+\. /.test(L[i])))
          b.push('<li>' + inl(L[i++].replace(/^(- |\d+\. )/, '')) + '</li>');
        o.push(ol ? `<ol>${b.join('')}</ol>` : `<ul>${b.join('')}</ul>`);
        continue;
      }
      if (l.startsWith('|')) {
        const b = [];
        while (i < L.length && L[i].startsWith('|'))
          b.push(
            L[i++]
              .slice(1)
              .replace(/\|\s*$/, '')
              .split('|')
              .map(c => inl(c.trim())),
          );
        o.push(
          '<div class="scroll"><table><tr>' +
            b[0].map(c => `<th>${c}</th>`).join('') +
            '</tr>' +
            b
              .slice(1)
              .map(r => '<tr>' + r.map(c => `<td>${c}</td>`).join('') + '</tr>')
              .join('') +
            '</table></div>',
        );
        continue;
      }
      const b = [];
      while (i < L.length && L[i].trim() && !/^(~~~|\$\$|\{\{|### |>|- |\d+\. |\|)/.test(L[i])) b.push(L[i++]);
      if (!b.length) b.push(L[i++]);
      o.push('<p>' + inl(b.join(' ')) + '</p>');
    }
    return o.join('\n');
  };

  /* Widgets. CA.w(name, {title, note, fields, run, buttons, init}) */
  const W = (CA.widgets = {});
  let uid = 0;
  CA.w = (n, d) => (W[n] = d);
  const field = (f, id) => {
    const [k, label, type, def, opt] = f;
    const wide = type === 'area' || type === 'wide' ? ' w' : type === 'int' ? ' n' : '';
    const inp =
      type === 'select'
        ? `<select id="${id}" data-k="${k}">${opt
            .map(o => {
              const [v, t] = Array.isArray(o) ? o : [o, o];
              return `<option value="${h(v)}"${String(v) === String(def) ? ' selected' : ''}>${h(t)}</option>`;
            })
            .join('')}</select>`
        : type === 'area'
          ? `<textarea id="${id}" data-k="${k}" spellcheck="false" rows="3">${h(def)}</textarea>`
          : type === 'range'
            ? `<input type="range" id="${id}" data-k="${k}" min="${opt[0]}" max="${opt[1]}" step="${opt[2] || 1}" value="${def}">`
            : type === 'check'
              ? `<input type="checkbox" id="${id}" data-k="${k}"${def ? ' checked' : ''}>`
              : type === 'int'
                ? `<input type="number" inputmode="numeric" id="${id}" data-k="${k}" value="${def}"${opt ? ` min="${opt[0]}" max="${opt[1]}"` : ''}>`
                : `<input type="text" id="${id}" data-k="${k}" value="${h(def)}" spellcheck="false" autocomplete="off">`;
    return `<label class="f${wide}" for="${id}"><span>${label}${type === 'range' ? ` <b class="m gold" data-v="${k}">${def}</b>` : ''}</span>${inp}</label>`;
  };
  CA.fields = (F, pre) => F.map(f => field(f, pre + '-' + f[0])).join('');
  CA.vals = root =>
    Object.fromEntries(
      CA.$$('[data-k]', root).map(e => [
        e.dataset.k,
        e.type === 'checkbox'
          ? e.checked
          : e.type === 'number' || e.type === 'range'
            ? e.value === ''
              ? 0
              : Math.min(e.max === '' ? Infinity : +e.max, Math.max(e.min === '' ? -Infinity : +e.min, +e.value))
            : e.value,
      ]),
    );
  CA.mount = root =>
    CA.$$('[data-w]', root).forEach(el => {
      if (el.dataset.on) return;
      el.dataset.on = 1;
      const d = W[el.dataset.w];
      if (!d) {
        el.textContent = 'Missing instrument: ' + el.dataset.w;
        return;
      }
      const id = 'w' + ++uid,
        arg = el.dataset.a;
      try {
        const ttl = typeof d.title === 'function' ? d.title(arg) : d.title,
          note = typeof d.note === 'function' ? d.note(arg) : d.note,
          F = typeof d.fields === 'function' ? d.fields(arg) : d.fields;
        el.innerHTML =
          (ttl ? `<h2 class="h4">${ttl}</h2>` : '') +
          (note ? `<p class="note">${inl(note)}</p>` : '') +
          (F ? `<div class="row">${CA.fields(F, id)}</div>` : '') +
          (d.buttons
            ? `<div class="row">${Object.keys(d.buttons)
                .map((b, i) => `<button class="b s${i ? '' : ' p'}" data-b="${h(b)}">${h(b)}</button>`)
                .join('')}</div>`
            : '') +
          (d.run ? '<div data-out aria-live="polite" style="display:grid;gap:12px"></div>' : '');
        const self = {
          el,
          id,
          arg,
          st: {},
          out: CA.$('[data-out]', el),
          draw() {
            const v = CA.vals(el);
            CA.$$('[data-v]', el).forEach(b => (b.textContent = v[b.dataset.v]));
            if (d.run) {
              let r;
              try {
                r = d.run(v, self);
              } catch (e) {
                r = `<p class="bad">${h(e.message)}</p>`;
              }
              if (typeof r === 'string') {
                self.out.innerHTML = r;
                if (d.after) d.after(v, self);
              }
            }
          },
        };
        if (d.init) d.init(el, arg, self);
        if (d.run) {
          el.addEventListener('input', e => {
            if (e.target.dataset.k) self.draw();
          });
          self.draw();
        }
        if (d.buttons)
          CA.$$('[data-b]', el).forEach(
            b =>
              (b.onclick = () => {
                d.buttons[b.dataset.b](self, CA.vals(el));
                self.draw();
              }),
          );
      } catch (e) {
        console.error(el.dataset.w, e);
        el.innerHTML = `<p class="bad">This instrument failed to start: ${h(e.message)}</p>`;
      }
    });

  /* Kit */
  CA.stat = (l, v, c = '') => `<div class="stat">${l}<b class="${c}">${v}</b></div>`;
  CA.stats = (...a) => `<div class="stats">${a.join('')}</div>`;
  CA.out = (t, c = '') => `<div class="out ${c}">${h(t)}</div>`;
  CA.bars = (vals, labels, o = {}) => {
    const mx = o.max || Math.max(...vals, ...(o.ref || [0]), 1e-9),
      f = o.fmt || (v => +v.toFixed(2));
    return `<div class="bars" style="height:${o.h || 130}px" role="img" aria-label="${h(o.alt || 'bar chart')}">${vals.map((v, i) => `<div class="${o.ref ? 'r' : ''} ${o.hi && o.hi(i) ? 'hi' : ''}" data-t="${h((labels[i] ?? i) + ': ' + f(v) + (o.ref ? ' / ' + f(o.ref[i]) : ''))}">${o.ref ? `<span class="p"><u style="height:${(v / mx) * 100}%"></u><u style="height:${(o.ref[i] / mx) * 100}%"></u></span>` : `<u style="height:${(v / mx) * 86}%"></u>`}${o.nolab ? '' : `<small>${h(labels[i] ?? '')}</small>`}</div>`).join('')}</div>${o.ref ? `<div class="legend"><span><i style="background:var(--s1)"></i>${o.names[0]}</span><span><i style="background:var(--s2)"></i>${o.names[1]}</span></div>` : ''}`;
  };
  CA.hb = (rows, o = {}) => {
    const mx = o.max || Math.max(...rows.map(r => r[1]), 1e-9);
    return `<div class="hb">${rows.map(r => `<div class="${r[3] ? 'hi' : ''}"><span>${r[0]}</span><i><b style="width:${Math.max(0.5, (r[1] / mx) * 100)}%"></b></i><span class="m">${r[2] ?? r[1]}</span></div>`).join('')}</div>`;
  };
  CA.grid = (g, hl = []) =>
    `<div class="scroll">${g.title ? `<p class="note" style="margin-bottom:6px">${h(g.title)}</p>` : ''}<table class="g">${g.cols ? `<tr>${g.rows ? '<th><span class="sr">Row</span></th>' : ''}${g.cols.map(c => `<th>${h(c)}</th>`).join('')}</tr>` : ''}${g.cells
      .map(
        (r, i) =>
          `<tr>${g.rows ? `<th>${h(g.rows[i])}</th>` : ''}${r
            .map((c, j) => {
              const x = hl
                .filter(q => q[0] === i && q[1] === j)
                .map(q => q[2])
                .pop();
              return `<td class="${x || ''}${c === '' ? ' e' : ''}${g.split && j && j % g.split === 0 ? ' sp' : ''}">${h(c)}</td>`;
            })
            .join('')}</tr>`,
      )
      .join('')}</table></div>`;
  /* Step player: draw(i) called with 0..n */
  CA.player = (el, n, draw, o = {}) => {
    let i = o.start ?? 0,
      t;
    el.innerHTML = `<div class="play"><button class="b s" data-x="0" aria-label="Back to start">⏮</button><button class="b s" data-x="-1" aria-label="Previous step">◀</button><button class="b s p" data-x="p">Play</button><button class="b s" data-x="1" aria-label="Next step">▶</button><input type="range" min="0" max="${n}" value="${i}" aria-label="Step"><output></output></div>`;
    const p = CA.$('[data-x=p]', el),
      r = CA.$('input', el),
      show = () => {
        r.value = i;
        CA.$('output', el).textContent = `${i} / ${n}`;
        draw(i);
      },
      stop = () => {
        clearInterval(t);
        t = null;
        p.textContent = 'Play';
      };
    el.onclick = e => {
      const b = e.target.closest('[data-x]');
      if (!b) return;
      const x = b.dataset.x;
      if (x === 'p') {
        if (t) return stop();
        if (i >= n) i = 0;
        p.textContent = 'Pause';
        t = setInterval(() => {
          if (!el.isConnected) return stop();
          if (i >= n) return stop();
          i++;
          show();
        }, o.ms || 700);
      } else {
        stop();
        i = x === '0' ? 0 : Math.max(0, Math.min(n, i + +x));
        show();
      }
    };
    r.oninput = e => {
      e.stopPropagation();
      stop();
      i = +r.value;
      show();
    };
    show();
    return {
      stop,
      set: v => {
        i = v;
        show();
      },
    };
  };
  CA.svg = (vb, body, a = '') => `<svg viewBox="${vb}" ${a}>${body}</svg>`;
  CA.hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join('');
  CA.fresh = () => {
    try {
      return crypto.getRandomValues(new Uint32Array(1))[0];
    } catch (e) {
      return Date.now() >>> 0;
    }
  };
  CA.job = (name, args, box, show, done) => {
    const go = CA.work(name, args, p => {
      if (box.isConnected) show(p, false);
    });
    go.promise
      .then(r => box.isConnected && (show(r, true), done && done(r)))
      .catch(e => {
        if (e.message !== 'stopped' && box.isConnected) box.innerHTML = `<p class="bad">${h(e.message)}</p>`;
        done && done(null);
      });
    return go;
  };
  CA.beep = (seq, o = {}) => {
    const A = CA._ac || (CA._ac = new (window.AudioContext || window.webkitAudioContext)());
    A.resume();
    let t = A.currentTime + 0.05;
    for (const [f, d, gap] of seq) {
      if (f) {
        const g = A.createGain(),
          s = A.createOscillator();
        s.frequency.value = f;
        s.type = o.type || 'sine';
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(0.2, t + 0.008);
        g.gain.setValueAtTime(0.2, t + d - 0.008);
        g.gain.linearRampToValueAtTime(0, t + d);
        s.connect(g).connect(A.destination);
        s.start(t);
        s.stop(t + d);
      }
      t += d + (gap || 0);
    }
    return t - A.currentTime;
  };

  /* Brass cipher wheel, used on the home page and by the wheel instruments */
  CA.wheelSVG = (inner, rot, o = {}) => {
    const n = inner.length,
      t = (r, i, c, f, s, extra = '') => {
        const a = (i / n) * 2 * Math.PI - Math.PI / 2;
        return `<text x="${(200 + r * Math.cos(a)).toFixed(1)}" y="${(200 + r * Math.sin(a)).toFixed(1)}" transform="rotate(${(i / n) * 360} ${(200 + r * Math.cos(a)).toFixed(1)} ${(200 + r * Math.sin(a)).toFixed(1)})" text-anchor="middle" dominant-baseline="central" font-size="${s}" fill="${f}" ${extra}>${c}</text>`;
      };
    const ticks = (r1, r2, c) =>
      [...Array(n)]
        .map((_, i) => {
          const a = ((i + 0.5) / n) * 2 * Math.PI;
          return `<path d="M${200 + r1 * Math.sin(a)} ${200 - r1 * Math.cos(a)}L${200 + r2 * Math.sin(a)} ${200 - r2 * Math.cos(a)}" stroke="${c}"/>`;
        })
        .join('');
    return `<g font-family="Courier Prime,monospace" font-weight="700"><circle cx="204" cy="208" r="190" fill="#0006"/><circle cx="200" cy="200" r="190" fill="#b28d49"/><circle cx="200" cy="200" r="186" fill="#d8b46a"/><circle cx="200" cy="200" r="150" fill="#b28d49"/>${ticks(150, 186, '#8c6a2e')}${[
      ...CA.AZ,
    ]
      .slice(0, n)
      .map((c, i) => t(168, i, c, '#241a08', 22))
      .join(
        '',
      )}<g data-rot style="transform:rotate(${(rot / n) * 360}deg);transform-origin:200px 200px;transition:transform .5s"><circle cx="200" cy="200" r="147" fill="#efe3c6"/><circle cx="200" cy="200" r="112" fill="#d9c79c"/>${ticks(112, 147, '#b9a474')}${[...inner].map((c, i) => t(130, i, c, '#8d2730', 20)).join('')}<circle cx="200" cy="200" r="104" fill="#1a4a40"/><circle cx="200" cy="200" r="104" fill="none" stroke="#a8843f" stroke-width="5"/>${[...Array(12)].map((_, i) => `<path d="M200 200L${200 + 96 * Math.sin((i * Math.PI) / 6)} ${200 - 96 * Math.cos((i * Math.PI) / 6)}" stroke="#2f7d66" stroke-width="${i % 3 ? 1.5 : 5}"/>`).join('')}<path d="M200 104l9 20h-18z" fill="#cfae69"/></g><circle cx="200" cy="200" r="20" fill="#a8843f"/><circle cx="196" cy="196" r="13" fill="#e2c27c"/>${o.arrow ? '<path d="M200 4l10 -14h-20z" fill="#ee9a96"/>' : ''}</g>`;
  };
})();
