/* THE CIPHER ACADEMY: namespace and module loader.
   Everything in js/core is registered through CA.mod(fn). The functions are pure (no DOM),
   so the same source can run in the page, in a Web Worker (CA.work) and in Node (tests). */
(function (g) {
  const CA = (g.CA = { data: {}, mods: [], jobs: {} });
  // Theme and text size are applied before the first paint, so the page never flashes the wrong colours.
  CA.look = ui => {
    if (!g.document) return;
    const d = g.document.documentElement,
      t =
        ui.theme === 'auto'
          ? g.matchMedia && g.matchMedia('(prefers-color-scheme: light)').matches
            ? 'day'
            : 'night'
          : ui.theme || 'night';
    d.dataset.theme = t;
    d.dataset.size = ui.size || 'm';
    d.dataset.motion = ui.motion || '';
    const m = g.document.querySelector('meta[name=theme-color]');
    if (m) m.content = t === 'day' ? '#efe9dc' : '#080e1a';
  };
  try {
    CA.look((JSON.parse(g.localStorage.getItem('cipher-academy-v1')) || {}).ui || {});
  } catch (e) {}
  CA.mod = f => {
    CA.mods.push(f);
    f(CA);
  };

  /* Run CA.jobs[name](args, progress) in a worker assembled from the registered modules. No eval, works from file://. */
  let url = null;
  CA.work = (name, args, onProgress) => {
    let worker, stop;
    const promise = new Promise((resolve, reject) => {
      const here = () =>
        setTimeout(() => {
          try {
            resolve(CA.jobs[name](args, onProgress || (() => {})));
          } catch (x) {
            reject(x);
          }
        }, 30);
      stop = () => {
        worker && worker.terminate();
        reject(new Error('stopped'));
      };
      try {
        if (!url)
          url = URL.createObjectURL(
            new Blob(
              [
                'const CA={data:{},jobs:{}};\n' +
                  CA.mods.map(f => '(' + f + ')(CA);').join('\n') +
                  '\nonmessage=e=>{const d=e.data;Object.assign(CA.data,d.data);try{postMessage({r:CA.jobs[d.name](d.args,p=>postMessage({p}))})}catch(x){postMessage({e:x.message})}}',
              ],
              { type: 'text/javascript' },
            ),
          );
        worker = new Worker(url);
      } catch (e) {
        // no workers available: run on the page instead
        here();
        return;
      }
      worker.onmessage = e => {
        if ('p' in e.data) return onProgress && onProgress(e.data.p);
        worker.terminate();
        'e' in e.data ? reject(new Error(e.data.e)) : resolve(e.data.r);
      };
      worker.onerror = () => {
        worker.terminate();
        here();
      }; // blocked by a host policy: same fallback
      worker.postMessage({ name, args, data: { quad: CA.data.quad, words: CA.data.words } });
    });
    return { promise, stop };
  };
})(typeof window !== 'undefined' ? window : globalThis);
