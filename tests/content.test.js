// Content integrity: every widget, link, section, quiz and task in the lessons.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(root + '/index.html', 'utf8');
const scripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m => m[1]).filter(s => /js\/(app|content)\//.test(s));
module.exports = { scripts, root };
