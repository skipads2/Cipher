const CA = require('./load.js')(),
  test = require('node:test'),
  A = require('node:assert'),
  eq = A.strictEqual;
const base = { rotors: ['I', 'II', 'III'], rings: 'AAA', pos: 'AAA', reflector: 'B', plugs: '' };
test('Enigma AAAAA', () => eq(CA.enigmaRun(base, 'AAAAA'), 'BDZGO'));
test('Enigma ring BBB', () => eq(CA.enigmaRun({ ...base, rings: 'BBB' }, 'AAAAA'), 'EWTYX'));
test('Enigma double step', () => {
  const e = CA.enigma({ ...base, pos: 'ADU' }),
    s = [];
  for (let i = 0; i < 4; i++) s.push(e.press('A').pos);
  eq(s.join(), 'ADV,AEW,BFX,BFY');
});
test('Enigma Barbarossa message 1941', () =>
  eq(
    CA.enigmaRun(
      {
        rotors: ['II', 'IV', 'V'],
        reflector: 'B',
        rings: [1, 20, 11],
        plugs: 'AV BS CG DL FU HZ IN KM OW RX',
        pos: 'BLA',
      },
      'EDPUDNRGYSZRCXNUYTPOMRMBOFKTBZREZKMLXLVEFGUEYSIOZVEQMIKUBPMMYLKLTTDEISMDICAGYKUACTCDOMOHWXMUUIAUBSTSLRNBZSZWNRFXWFYSSXJZVIJHIDISHPRKLKAYUPADTXQSPINQMATLPIFSVKDASCTACDPBOPVHJK',
    ).slice(0, 40),
    'AUFKLXABTEILUNGXVONXKURTINOWAXKURTINOWAX',
  ));
test('M4 with thin B + Beta A equals M3 B', () =>
  eq(
    CA.enigmaRun(
      { ...base, rotors: ['Beta', 'I', 'II', 'III'], rings: 'AAAA', pos: 'AAAA', reflector: 'B thin' },
      'HELLOWORLD',
    ),
    CA.enigmaRun(base, 'HELLOWORLD'),
  ));
test('Bombe finds the setting', () => {
  const cfg = { rotors: ['II', 'I', 'III'], reflector: 'B', rings: 'AAA', pos: 'KEB', plugs: 'AR GK OX' },
    crib = 'WETTERVORHERSAGE',
    c = CA.enigmaRun(cfg, crib),
    t = Date.now(),
    r = CA.jobs.bombe({ cipher: c, crib, rotors: cfg.rotors, reflector: 'B' }, () => {});
  console.log('stops', r.total, r.stops.slice(0, 3), Date.now() - t, 'ms');
  A.ok(r.stops.some(s => s.pos === 'KEB'));
});
const P = 'THEQUICKBROWNFOXJUMPSOVERTHELAZYDOGANDKEEPSRUNNINGFORMILES';
test('Lorenz', () => eq(CA.lorenzRun(CA.lorenzRun('SPRUCHNUMMER 12'.replace(/\d/g, ''), 'k'), 'k'), 'SPRUCHNUMMER9'));
test('Hagelin', () => eq(CA.hagelinRun(CA.hagelinRun(P, 'k'), 'k'), P));
test('Purple', () => eq(CA.purpleRun(CA.purpleRun(P, 'k'), 'k', true), P));
test('Sigaba', () => eq(CA.sigabaRun(CA.sigabaRun(P, 'k'), 'k', true), P));
test('Jefferson', () => eq(CA.jeffRun(CA.jeffRun(P, 'k', 6), 'k', -6), P));
test('Wheatstone', () =>
  eq(CA.wheatstone(CA.wheatstone('ATTACK THE EASTERN WALL', 'CRYPT'), 'CRYPT', true), 'ATQTACK+THE+EASTERN+WALQL'));
for (const k in CA.codes)
  test('code ' + k, () => {
    const p = /morse|baudot/.test(k)
      ? 'SEND 12 MEN'
      : /bacon|tap|a1z26|music/.test(k)
        ? 'SENDTENMEN'
        : k === 'braille'
          ? 'SEND 12 MEN'
          : k === 'nato'
            ? 'SEND 12'
            : 'Send £5 → é';
    eq(CA.codes[k].dec(CA.codes[k].enc(p)), p);
  });
test('b64', () => eq(CA.codes.base64.enc('Many hands'), Buffer.from('Many hands').toString('base64')));
test('steg text', () => {
  eq(CA.zw.find(CA.zw.hide('Lovely weather today', 'dawn')), 'dawn');
  eq(CA.ws.find(CA.ws.hide('a\nb', 'dawn')), 'dawn');
});
