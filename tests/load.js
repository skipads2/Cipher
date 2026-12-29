// Loads the browser files into Node so the pure modules can be tested without a DOM.
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
module.exports = (...extra) => {
  const root = path.join(__dirname, '..');
  const core = [
    'js/boot.js',
    'js/data/language.js',
    ...['ciphers', 'encodings', 'analysis', 'machines', 'modern', 'attacks']
      .map(f => `js/core/${f}.js`)
      .filter(f => fs.existsSync(path.join(root, f))),
  ];
  for (const f of [...core, ...extra])
    vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
  return globalThis.CA;
};
