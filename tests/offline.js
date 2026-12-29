// Serves the folder, installs the service worker, stops the server, and checks that the site still works.
const { chromium } = require('playwright'),
  http = require('http'),
  fs = require('fs'),
  path = require('path'),
  root = path.join(__dirname, '..'),
  T = {
    html: 'text/html',
    js: 'text/javascript',
    css: 'text/css',
    svg: 'image/svg+xml',
    woff2: 'font/woff2',
    webmanifest: 'application/manifest+json',
  };
(async () => {
  const s = http
    .createServer((q, r) => {
      let f = decodeURIComponent(q.url.split('?')[0]);
      if (f === '/') f = '/index.html';
      const p = path.join(root, f);
      if (!p.startsWith(root) || !fs.existsSync(p)) return r.writeHead(404).end();
      r.writeHead(200, { 'content-type': T[p.split('.').pop()] || 'text/plain' }).end(fs.readFileSync(p));
    })
    .listen(0);
  await new Promise(r => s.once('listening', r));
  const u = 'http://localhost:' + s.address().port + '/',
    b = await chromium.launch(),
    c = await b.newContext(),
    p = await c.newPage();
  await p.goto(u);
  await p.evaluate(() => navigator.serviceWorker.ready);
  await p.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 });
  s.closeAllConnections();
  s.close();
  await p.reload();
  await p.goto(u + '#lesson-rsa');
  await p.waitForTimeout(400);
  const h = await p.locator('main h1').innerText(),
    f = await p.evaluate(() => document.fonts.check('16px Newsreader'));
  console.log(h, f);
  await b.close();
  const ok = h === 'RSA' && f;
  console.log(ok ? 'offline works' : 'offline FAILS');
  process.exit(ok ? 0 : 1);
})();
