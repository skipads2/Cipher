/* Router, search dialog, study clock and start-up. */
(function () {
  const { $, $$, md, inl, AZ, S, stat, stats, main, R, esc, words, page, done, mdone, due, app, wspec, head, meter } =
    CA.kit;
  /* Heavy files (language model, KaTeX, most instruments, reference texts) are listed in index.html as
     <script type="later">. They load in order once the first page is drawn. Pages in LIGHT do not wait for them. */
  const LIGHT = /^(home|curriculum|campaign|paths|path-.+|module-.+)$/;
  let later;
  const loadLater = (CA.loadLater = () =>
    (later ??= Promise.all(
      $$('script[type=later]').map(
        tag =>
          new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = tag.dataset.src;
            s.async = false; // keeps the listed order
            s.onload = resolve;
            s.onerror = () => reject(new Error('Could not load ' + s.src.split('/').pop()));
            document.head.append(s);
          }),
      ),
    ).then(() => {
      CA.ready = true;
    })));

  const go = async () => {
    const id = location.hash.slice(1) || 'home',
      m = id.match(/^(lesson|module|lab|mission|case|file|unsolved|solve|path)-(.+)$/);
    document.body.classList.remove('nav');
    $('#menu').setAttribute('aria-expanded', 'false');
    if (!CA.ready && !LIGHT.test(id)) {
      CA.chrome();
      main().innerHTML = '<h1>One moment</h1><p class="lead">Unpacking the instruments…</p>';
      try {
        await loadLater();
      } catch (e) {
        main().innerHTML = `<h1>Part of the Academy did not load</h1><p class="lead">${esc(e.message)}. Check the connection and try again.</p><button class="b p" id="again">Try again</button>`;
        $('#again').onclick = () => location.reload();
        return;
      }
      if ((location.hash.slice(1) || 'home') !== id) return; // the visitor has moved on
    }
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
    const openS = async () => {
      I.value = '';
      sel = 0;
      D.showModal();
      I.focus();
      H.innerHTML = '<p style="padding:14px" class="note">Fetching the index…</p>';
      await loadLater().catch(() => {});
      draw();
    };
    $('#find').onclick = openS;
    I.oninput = () => {
      if (!CA.ready) return;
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
    requestAnimationFrame(() => setTimeout(() => loadLater().catch(() => {}), 60));
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && self === top)
      navigator.serviceWorker.register('sw.js').catch(() => {});
  };
})();
