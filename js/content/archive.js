/* Historical archive: seventeen files. Plates are drawn for this site; none is a facsimile. */
(function () {
  const A = (id, title, tease, years, status, art, cap, body, line, see) => CA.archive.push({ id, title, tease, years, status, art, cap, body, line, see });
  const G = '#cfae69', E = '#86c7ae', C = '#ee9a96', P = '#f3ebd8', D = '#a5b0c2';
  const plate = (H, b, alt) => `<svg viewBox="0 0 640 ${H}" role="img" aria-label="${alt}" style="width:100%;height:auto;display:block;background:#0f1a2c;border-radius:4px" font-family="Barlow Condensed" font-size="17" fill="${P}">${b}</svg>`;
  const tx = (x, y, s, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" fill="${o.c || P}"${o.s ? ` font-size="${o.s}"` : ''}${o.m ? ' font-family="Courier Prime"' : ''}>${s}</text>`;
  const box = (x, y, w, h, s, c = '#2a3b58') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#17253d" stroke="${c}" stroke-width="1.5"/>` + s.split('/').map((l, i, q) => tx(x + w / 2, y + h / 2 + 6 + (i - (q.length - 1) / 2) * 19, l)).join('');
  const ar = (x1, y1, x2, y2, c = G) => { const a = Math.atan2(y2 - y1, x2 - x1), q = (d) => `${x2 - 9 * Math.cos(a + d)} ${y2 - 9 * Math.sin(a + d)}`; return `<path d="M${x1} ${y1}L${x2} ${y2}M${q(.45)}L${x2} ${y2}L${q(-.45)}" fill="none" stroke="${c}" stroke-width="2"/>`; };

  A('mary', 'Mary, Queen of Scots', 'A queen’s life hung on a cipher that her keeper could already read.', '1586', 'Solved', () => plate(250, box(14, 40, 120, 54, 'Mary at/Chartley') + ar(136, 67, 176, 67) + `<g transform="translate(180 32)"><path d="M12 0h66q12 35 0 70h-66q-12-35 0-70z" fill="#6b4a22" stroke="${G}" stroke-width="2"/><path d="M8 18h74M8 52h74" stroke="${D}" stroke-width="4"/><circle cx="45" cy="35" r="8" fill="#2a1a0a" stroke="${G}"/></g>` + tx(225, 124, 'letter in the bung', { c: D }) + ar(274, 67, 314, 67) + box(318, 40, 120, 54, 'Gifford,/double agent') + ar(440, 67, 480, 67) + box(484, 40, 142, 54, 'Babington’s circle') + ar(378, 96, 378, 146, C) + box(300, 150, 156, 56, 'Phelippes opens,/copies, deciphers', C) + ar(458, 178, 494, 178, C) + box(498, 150, 128, 56, 'Walsingham', C) + tx(20, 170, 'What Mary believed: a private line.', { a: 'start', c: E }) + tx(20, 194, 'What it was: a trap, built to be used.', { a: 'start', c: C }), 'Route of the letters: from Mary through a beer barrel to a double agent and Walsingham'), 'The route of the letters in the summer of 1586.',
    `### The situation
Mary Stuart had been a prisoner in England for 18 years. To many Catholics she was the rightful queen in place of Elizabeth I. As long as she lived, there would be plots.

### The people
- **Mary**, 43, cut off from all correspondence since 1585
- **Francis Walsingham**, Elizabeth’s principal secretary and head of her intelligence service
- **Thomas Phelippes**, his decipherer, a master also of forging handwriting
- **Gilbert Gifford**, courier and double agent
- **Anthony Babington**, 24, leader of the conspirators

### The system
A [[nomenclator]]: symbols for 23 letters (J, V and W were not separate), about three dozen for words and phrases, four nulls that meant nothing and one that doubled the next letter. More than a [[substitution|simple substitution]], but not by much: each letter had only *one* symbol.

### Why it was used, and why it failed
The letters travelled in a watertight pouch in the bung of a beer barrel. Mary thought the *route* secret and the *cipher* strong. Both assumptions were false. Walsingham had set up the route himself. Phelippes needed frequencies and context, and nulls barely delayed him.

In July 1586 Babington wrote of *the dispatch of the usurping competitor*. On 17 July Mary answered. That was her death sentence. Phelippes is said to have drawn a gallows on his copy.

**The forged postscript.** Walsingham wanted the names of the six assassins. Phelippes added a request for them in *Mary’s own cipher*. Whoever breaks a cipher can also *write* in it: secrecy and authenticity fell together.

### Consequences
Babington and thirteen others were executed in September 1586, Mary on 8 February 1587 at Fotheringhay. In 1588 the Armada sailed.

### What is disputed
Whether Mary expressly approved of the *murder*, or only of her liberation, is still argued about. The original letters are lost; copies and translations by the prosecution survive. That the postscript was forged is documented: Phelippes’s draft exists.

### 2023: fifty more letters
George Lasry, Norbert Biermann and Satoshi Tomokiyo deciphered 57 letters in the French national library that had been catalogued as Italian. They were from Mary, 1578 to 1584, using a much better homophonic nomenclator. A computer’s [[hill-climbing|hill climbing]] found the way in.

### The lesson
A weak cipher is worse than none, because it makes you speak freely. And encryption without [[hmac|authentication]] invites forgery.`,
    [['1568', 'Mary flees to England and is detained.'], ['December 1585', 'Moved to Chartley. Gifford opens the “secret” route.'], ['6 July 1586', 'Babington’s letter with the plan.'], ['17 July 1586', 'Mary’s answer.'], ['August 1586', 'Arrests.'], ['8 February 1587', 'Execution.'], ['February 2023', '57 lost letters published in *Cryptologia*.']],
    '- [The National Archives: Mary’s ciphers and the Babington plot](https://www.nationalarchives.gov.uk/)\n- [Wikipedia: Babington Plot, with a picture of the forged postscript](https://en.wikipedia.org/wiki/Babington_Plot)');

  A('zimmermann', 'The Zimmermann telegram', 'A few hundred numbers that helped to bring the United States into a world war.', '1917', 'Solved', () => plate(270, `<rect x="40" y="18" width="560" height="234" fill="#e9dcb8"/><path d="M40 58h560" stroke="#665843"/>` + tx(320, 45, 'TELEGRAM · via Galveston · 19 January 1917', { c: '#2a2217', s: 19 }) + ['130  13042  13401  8501  115  3528  416', '17214  6491  11310  18147  18222  21560', '…  67893  14218  36477  5870  17553', '67893  5870  5454  16102  15217  22801  …', '…  97556  3569  3670        BERNSTORFF'].map((l, i) => tx(320, 88 + i * 30, l, { c: '#2a2217', s: 20, m: 1 })).join('') + `<path d="M150 184h152M402 184h72" stroke="#a3323a" stroke-width="2.5"/>` + tx(150, 236, '67893 Mexico', { c: '#a3323a' }) + tx(320, 236, '36477 Texas', { c: '#a3323a' }) + tx(490, 236, '97556 Zimmermann', { c: '#a3323a' }), 'Excerpt of the code groups of the telegram'), 'Excerpt from the version sent from Washington to Mexico. Redrawn; groups after the published telegram form.',
    `### The situation
Germany was about to resume unrestricted submarine warfare on 1 February 1917 and expected that the USA would then enter the war. Foreign Secretary Arthur Zimmermann had a plan to keep it busy: an alliance with Mexico.

### The people
- **Arthur Zimmermann**, State Secretary for Foreign Affairs
- **Nigel de Grey** and **William Montgomery**, cryptanalysts in Room 40 of the British Admiralty
- **Admiral William “Blinker” Hall**, their chief, a master of deception
- **President Woodrow Wilson**

### The system
A diplomatic *code*: a book with a number for each word or syllable. The message to Washington was in code **7500** (also written 0075), with two parts. From there it went to Mexico in the older code **13040**, because Mexico did not have the new book.

The reconstructed end of the passage on territory shows how a code spells a word it lacks:

| Group | Meaning |
| 36477 | Texas |
| 5870 | , |
| 17553 | New |
| 67893 | Mexico |
| 5870 | , |
| 5454 · 16102 · 15217 · 22801 | AR · IZ · ON · A |

### How it was read
The British had cut the German sea cables on the first day of the war. Germany was allowed to use the *American* diplomatic cable for peace negotiations. It passed through Britain. Room 40 read American traffic too.

On 17 January de Grey and Montgomery could make out a part. Code 7500 was only partly solved. The Mexican version in the older code, obtained from the telegraph office in Mexico City, supplied the rest: the same text in two systems, a [[cribs|crib]] of the best kind.

### The hard part: using it
Hall could not say *we read your code*, nor *we read American cables*. The copy bought in Mexico solved both problems: it looked as if there had been a leak there. The US were able to obtain their own copy from Western Union, and de Grey deciphered it in the American embassy.

### Consequences
On 1 March the text was in the newspapers. Many thought it a forgery, until Zimmermann himself said on 3 March: *I cannot deny it. It is true.* On 6 April Congress declared war.

Historians warn against exaggeration: submarine warfare was the main reason. The telegram removed doubts, especially in the south-west.

### The lesson
- Never send the same text in two systems.
- Keeping an intelligence success secret is as difficult as achieving it.
- Do not send your secrets over your opponent’s wires.`,
    [['5 August 1914', 'Britain cuts the German cables.'], ['16 January 1917', 'Telegram to Washington.'], ['19 January', 'Forwarded to Mexico in the old code.'], ['24 February', 'Handed to the US ambassador.'], ['1 March', 'In the American press.'], ['3 March', 'Zimmermann confirms it.'], ['6 April', 'The USA declares war.']],
    '- [US National Archives: the telegram and its decode](https://www.archives.gov/education/lessons/zimmermann)\n- [Wikipedia: Zimmermann telegram](https://en.wikipedia.org/wiki/Zimmermann_telegram)');

  A('enigma-file', 'Breaking Enigma', 'Three breaks over eight years. None of them was the work of one person.', '1932–1945', 'Solved', () => plate(250, ['Plugs', 'III', 'II', 'I', 'Refl.'].map((t, i) => `<rect x="${150 + i * 92}" y="40" width="${i === 0 || i === 4 ? 50 : 58}" height="150" rx="6" fill="${i === 4 ? '#4c2730' : i ? '#4d3c1f' : '#17253d'}" stroke="${G}"/>` + tx(150 + i * 92 + (i === 0 || i === 4 ? 25 : 29), 212, t)).join('') + `<path d="M60 70H175L262 96L354 62L446 120L530 96L540 150L446 156L354 134L262 168L175 146H60" fill="none" stroke="${E}" stroke-width="3" stroke-linejoin="round"/>` + tx(40, 76, 'A', { s: 24 }) + tx(40, 152, 'Q', { s: 24, c: G }) + tx(320, 238, 'In, through three rotors, back by another path. Never to the same letter.', { c: D }), 'Path of the current through plugboard, three rotors and the reflector'), 'One key press. The next goes another way, because the right-hand rotor has moved.',
    `### The situation
Germany’s armed forces took up Enigma from 1926. Radio directed tanks, aircraft and submarines, and anyone could receive radio.

### The system
See the lessons [[enigma-overview]] to [[enigma-keyspace]]. Three rotors out of five, 10 cables on the plugboard: about $1.6\\times10^{20}$ settings, new every day.

### First break: Poland, December 1932
**Marian Rejewski** used group theory and documents that the French service had bought from Hans-Thilo Schmidt. The way in was a *procedural error*: the message key was sent twice. Details in [[rejewski|his file]].

### Second break: Bletchley Park, 1940
Poland handed everything over in July 1939. When the Germans dropped the doubled key on 1 May 1940, Alan **Turing’s** and Gordon **Welchman’s** method was ready: a guessed text (*crib*), a menu and the [[bombe]]. It uses an inherent defect: no letter ever becomes itself.

### Third break: the naval Enigma
Better key procedure, a choice of eight rotors, from February 1942 *four* in the machine. For ten months the U-boat traffic was dark. The remedy came from captured material: on 30 October 1942 Lieutenant Anthony **Fasson**, Able Seaman Colin **Grazier** and canteen assistant Tommy **Brown** took documents from the sinking *U-559*. Fasson and Grazier drowned. In December the traffic was readable again.

### Why it was so difficult
The keyspace excluded trying. But *mistakes* returned daily: weather reports with a fixed form, *nothing to report*, lazy settings such as AAA, the same message in a weaker cipher.

### Consequences
Official historian Harry Hinsley estimated that Ultra shortened the war by *not less than two years, and probably by four*. Others are more careful, and nobody can repeat the experiment.

### Myths
- *Turing broke Enigma alone.* The Poles were first. Bletchley had nearly 9,000 staff at the end.
- *Coventry was sacrificed to protect Ultra.* The documents do not support it: the target was not clearly recognised in time.
- *Enigma was poor.* Used without mistakes, it would have been extremely difficult to break in those days.

### The lesson
The machine was strong, its *operation* was not. Procedures are a part of the cipher.`,
    [['1918', 'Scherbius’s patent.'], ['December 1932', 'Rejewski finds the wiring.'], ['26 July 1939', 'Meeting in the Kabaty woods near Pyry.'], ['March 1940', 'First bombe, *Victory*.'], ['9 May 1941', '*U-110* is captured with its Enigma.'], ['1 February 1942', 'Four-rotor Enigma: blackout.'], ['13 December 1942', 'Shark is broken again.'], ['1974', 'F. W. Winterbotham’s book makes Ultra public.']],
    '- [Bletchley Park Trust](https://bletchleypark.org.uk/)\n- [Wikipedia: Cryptanalysis of the Enigma](https://en.wikipedia.org/wiki/Cryptanalysis_of_the_Enigma)\n- Try the machine: [[enigma|the Enigma simulator]]');

  A('bletchley', 'Bletchley Park', 'A country house where codebreaking became an industry.', '1939–1945', 'Documented', () => plate(262, box(14, 40, 130, 54, 'Y stations/intercept Morse') + ar(146, 67, 176, 67) + box(180, 40, 130, 54, 'Hut 6/army, air: break') + ar(312, 67, 342, 67) + box(346, 40, 130, 54, 'Hut 3/translate, assess') + ar(478, 67, 508, 67) + box(512, 40, 114, 54, 'Commanders') + ar(80, 96, 180, 160) + box(180, 136, 130, 54, 'Hut 8/navy: break') + ar(312, 163, 342, 163) + box(346, 136, 130, 54, 'Hut 4/translate, assess') + ar(478, 163, 560, 98) + box(14, 200, 296, 44, 'Bombes: settings for Huts 6 and 8', G) + ar(244, 198, 244, 192) + tx(346, 226, 'From the ether to the admiral, often in hours.', { a: 'start', c: D }), 'Flow of messages from intercept stations through the huts to commanders'), 'Hut numbers became names for departments and stayed so when they moved into brick blocks.',
    `### The situation
In August 1939 the Government Code and Cypher School moved into a Victorian mansion 80 km from London, camouflaged as *Captain Ridley’s shooting party*. It lay on the railway line between Oxford and Cambridge.

### The people
Early on, linguists and classicists; soon mathematicians, chess players and winners of a crossword competition in the *Daily Telegraph*. By January 1945 there were almost 9,000, about **three quarters of them women**: they operated the bombes and Colossus, indexed, translated and broke ciphers.

- **Alan Turing**, Hut 8, the naval Enigma
- **Gordon Welchman**, Hut 6: diagonal board, and organisation as a production line
- **Joan Clarke**, deputy head of Hut 8, employed at first as a *linguist*, since the pay scale had no grade for a female cryptanalyst
- **Dilly Knox**, with **Mavis Lever** and **Margaret Rock**: Italian and Abwehr Enigma
- **Bill Tutte**, **Max Newman**, **Tommy Flowers**: Lorenz and Colossus

### The system
The real innovation was the *process*. Interception, breaking, translation, assessment and distribution were separate and worked in three shifts. An index of millions of cards linked names, units and places. An individual message was rarely exciting; the index made it so.

### How the secret was kept
Nobody knew more than was necessary. Commanders received *Ultra* only through special liaison units. Before a convoy was attacked, an aircraft had to “discover” it.

### Consequences
Convoys were steered round U-boats, Rommel’s supplies sunk. Before D-Day, Bletchley could confirm that the Germans believed in the invented landing at Calais.

In October 1941 Turing, Welchman, Alexander and Milner-Barry wrote straight to Churchill that they lacked typists. His note: ***Action this day.** Make sure they have all they want.*

Silence lasted until the mid-1970s. Many never told their husbands, wives or parents.

### The lesson
Genius opens a door. Organisation, thoroughness and thousands of careful people keep it open.`,
    [['15 August 1939', 'The move begins.'], ['1940', 'First regular Enigma decrypts of the Luftwaffe.'], ['21 October 1941', 'The letter to Churchill.'], ['February 1944', 'Colossus at work.'], ['1945–46', 'Most machines are dismantled.'], ['1993', 'Opens as a museum.']],
    '- [Bletchley Park Trust: photographs, roll of honour](https://bletchleypark.org.uk/)\n- [The National Museum of Computing: rebuilt bombe and Colossus](https://www.tnmoc.org/)');

  A('turing', 'Alan Turing’s work', 'Mathematician, codebreaker, founder of computer science, and convicted by the country he had helped to save.', '1912–1954', 'Documented', () => plate(230, [...Array(13).keys()].map(i => `<rect x="${34 + i * 44}" y="40" width="44" height="48" fill="${i === 6 ? '#2f7d66' : '#17253d'}" stroke="${G}"/>` + tx(56 + i * 44, 72, '1011010110100'[i], { s: 24, m: 1 })).join('') + `<path d="M320 122l-14-24h28z" fill="${G}"/>` + box(236, 124, 168, 54, 'state q3: if 1, write 0,/move right, go to q5', G) + tx(320, 210, 'Tape, head, rules. Enough for every calculation that is possible at all.', { c: D }), 'A Turing machine with tape, head and a rule'), 'The machine of 1936: an idea on paper from which every computer descends in theory.',
    `### Before the war
In 1936, aged 24, Turing asked what *calculating* means. His answer was an imaginary machine with a tape and a table of rules. He showed that *one* such machine can imitate all others, and that there are questions which none can decide. The programmable computer is the first result made real.

### At Bletchley Park
- **The bombe** (1939 to 1940): test a guessed text by logical contradiction and not by trying each setting on its own. See [[bombe]].
- **The naval Enigma**: he worked on it, he said, *because no one else was doing anything about it and I could have it to myself*. In December 1939 he worked out the indicator system in one night.
- **Banburismus**: measuring evidence from chance repeats. Unit: the *ban*. It is Bayesian statistics, years ahead of publication.
- **Turingery** (1942): a hand method for the wheels of the [[lorenz|Lorenz machine]].
- **Delilah** (1943 to 1945): a portable speech encryption device, built with Donald Bayley.

He chained his mug to the radiator and cycled in a gas mask in the hay-fever season. In 1941 he was briefly engaged to Joan Clarke; he told her that he was homosexual, and they stayed friends.

### After the war
A design for a stored-program computer (ACE), one of the first chess programs, *Computing Machinery and Intelligence* (1950) with the test that carries his name, and a theory of how stripes and spots form in nature.

### Persecution
In 1952 he was convicted of *gross indecency* because of a relationship with a man, and chose hormone treatment over prison. He lost his security clearance.

On 7 June 1954 he died of cyanide poisoning, aged 41. The inquest’s verdict was suicide. Some, among them his mother and the philosopher Jack Copeland, consider an accident possible. It cannot be decided any more.

In 2009 the British government apologised, in 2013 he was pardoned by the Queen, and in 2017 the *Turing law* pardoned others convicted of the same. He has been on the 50-pound note since 2021.

### The lesson
Abstract questions have practical consequences, sometimes within three years. And a society does not know which of the people it excludes it is going to need.`,
    [['23 June 1912', 'Born in London.'], ['1936', '*On Computable Numbers*.'], ['4 September 1939', 'Reports to Bletchley Park.'], ['1945', 'OBE; the reason stays secret.'], ['1950', 'The Turing test.'], ['1952', 'Conviction.'], ['7 June 1954', 'Death.']],
    '- [The Turing Digital Archive, King’s College, Cambridge](https://turingarchive.kings.cam.ac.uk/)\n- Andrew Hodges, *Alan Turing: The Enigma* (1983), the standard biography');

  A('rejewski', 'Marian Rejewski and the Polish break', 'A 27-year-old mathematician worked out the wiring of a machine he had never seen.', '1932–1939', 'Solved', () => { const ring = (x, y, r, s, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${c}" stroke-width="1.5"/>` + [...s].map((l, i) => { const t = i / s.length * 6.283 - 1.57; return `<circle cx="${x + r * Math.cos(t)}" cy="${y + r * Math.sin(t)}" r="11" fill="#17253d" stroke="${c}"/>` + tx(x + r * Math.cos(t), y + r * Math.sin(t) + 6, l); }).join(''); return plate(260, ring(110, 116, 80, 'DVPFKXGZYO', G) + ring(300, 116, 80, 'EIJMUNQLHT', G) + ring(434, 70, 30, 'BC', E) + ring(434, 170, 30, 'RW', E) + ring(560, 70, 16, 'A', C) + ring(560, 170, 16, 'S', C) + tx(320, 242, 'Cycle lengths 10, 10, 2, 2, 1, 1. The plugboard changes the letters, never the lengths.', { c: D }), 'Letters arranged in cycles of lengths 10, 10, 2, 2, 1 and 1'); }, 'The structure of one day’s traffic, after Rejewski’s own published example: letters fall into cycles, always in pairs of equal length.',
    `### The situation
Poland lay between Germany and the Soviet Union and had restored its statehood only in 1918. In 1928 German messages changed: a machine. In January 1929 the Cipher Bureau held a secret cryptology course for mathematics students in Poznań. Three were chosen: **Marian Rejewski**, **Jerzy Różycki** and **Henryk Zygalski**.

### What he had
- Intercepted messages
- A commercial Enigma with *different* wiring
- From December 1932: a manual and expired key lists for two months, sold to the French by **Hans-Thilo Schmidt** and passed on by Captain Gustave Bertrand

### The gap
Each operator chose three letters as a message key and sent them *twice*: ABCABC, encrypted with the day’s setting. The first and the fourth letter therefore stood for the same plaintext letter.

Let $A$ and $D$ be the machine’s permutations at positions 1 and 4. From some 80 messages a day the product $AD$ could be read off *completely*.

### The mathematics
$AD$ breaks up into cycles, always *in pairs of equal length*. The plugboard $S$ enters as $S^{-1}(\\dots)S$: a **conjugation**. It exchanges letters and leaves cycle lengths unchanged. So he could *separate* rotors and plugboard, and split an impossible search into two small ones. See [[permutations]].

One unknown remained: how were the keys connected to the first wheel? On the commercial machine in keyboard order, QWERTZ. That gave nonsense. Rejewski guessed: *in alphabetical order*. It was correct. The equations delivered the wiring.

In London, Dilly Knox had despaired over the same question. At the meeting of 1939 it was his first. When he heard the answer, he was furious, and then sang *Nous avons le QWERTZU* in the taxi.

### Machines and perforated sheets
Cyclometer and a catalogue of 105,456 entries (1936), *Zygalski sheets* and the *bomba* (1938). On 15 December 1938 the Germans brought in rotors IV and V. The effort grew tenfold and exceeded Poland’s means. In July 1939 the Poles gave everything to Britain and France, a rebuilt Enigma for each included.

### Afterwards
The three fled through Romania to France. Różycki drowned in 1942 on a passenger ship. Rejewski reached Britain in 1943, where he was given work on hand ciphers, and *not* on Enigma: Bletchley kept its secret even from him. He returned to Poland and worked as a book-keeper. Public recognition came in the 1970s.

### The lesson
Pure mathematics broke a machine. And without Poland’s gift, Welchman wrote, *Ultra would never have got off the ground*.`,
    [['January 1929', 'Course in Poznań.'], ['December 1932', 'The wiring is found.'], ['January 1933', 'First messages are read.'], ['15 September 1938', 'New key procedure: the catalogue is useless.'], ['25–26 July 1939', 'Meeting at Pyry.'], ['1980', 'Rejewski dies in Warsaw.'], ['2000', 'Highest Polish honours for all three, posthumously.']],
    '- [Wikipedia: Marian Rejewski](https://en.wikipedia.org/wiki/Marian_Rejewski)\n- M. Rejewski, *How Polish Mathematicians Deciphered the Enigma*, Annals of the History of Computing 3 (1981)\n- Try the cycles yourself in the lesson [[permutations]]');

  A('lorenz-story', 'The Lorenz cipher', 'Hitler’s own link to his generals, reconstructed from a single lazy repetition.', '1941–1945', 'Solved', () => { const W = [43, 47, 51, 53, 59, 37, 61, 41, 31, 29, 26, 23]; return plate(240, W.map((n, i) => { const x = 36 + i * 50 + (i > 4 ? 8 : 0) + (i > 6 ? 8 : 0), c = i < 5 ? G : i < 7 ? C : E; return `<rect x="${x - 17}" y="50" width="34" height="110" rx="5" fill="#17253d" stroke="${c}" stroke-width="2"/>` + [0, 1, 2, 3, 4, 5].map(k => `<path d="M${x - 11} ${64 + k * 17}h${(k * 7 + i * 3) % 5 > 2 ? 22 : 8}" stroke="${c}" stroke-width="3"/>`).join('') + tx(x, 184, n, { s: 20 }); }).join('') + tx(136, 36, 'ψ wheels (irregular)', { c: G }) + tx(320, 36, 'μ', { c: C, s: 20 }) + tx(500, 36, 'χ wheels (regular)', { c: E }) + tx(320, 220, 'Number of pins on each wheel. All are coprime, so the pattern is astronomically long.', { c: D }), 'Twelve wheels with 43, 47, 51, 53, 59, 37, 61, 41, 31, 29, 26 and 23 pins'); }, 'The twelve wheels of the SZ40/42 and their pins.',
    `### The situation
From 1941 the German army command linked its headquarters by radio teleprinter. Not Morse, not Enigma: long reports straight from the typewriter, encrypted by the **Lorenz SZ40**. Bletchley called the system *Tunny*.

### The system
Each letter consists of five bits. The machine makes a stream of key letters and adds them with XOR: $C=P\\oplus\\chi\\oplus\\psi$. The five χ wheels move at every letter, the five ψ wheels only sometimes, controlled by two *motor* wheels. See [[lorenz]].

### The mistake of 30 August 1941
An operator sent a message of nearly 4,000 characters from Athens to Vienna. It arrived garbled. *Please repeat.* Against orders he used the **same setting**, and this time abbreviated: *SPRUCHNR* rather than *SPRUCHNUMMER*.

Two almost equal texts with the same key. Colonel **John Tiltman** eliminated the key by XOR, and in ten days worked out both messages by hand, and with them **almost 4,000 letters of pure key**.

### Bill Tutte
The key was given to a 24-year-old chemistry graduate who had moved into mathematics. He wrote one bit row in columns of 41 and saw repeats. From that he deduced the first wheel, and with colleagues the whole machine: twelve wheels, pins and movement. *Without ever having seen one.* It is regarded as one of the greatest intellectual achievements of the war.

### Colossus
Tutte’s statistical method needed millions of comparisons for each message. **Max Newman** wanted it done by machine. **Tommy Flowers** of the Post Office proposed 1,600 valves. People said that so many could never work reliably. He built it all the same, partly with his own money. *Colossus* ran at Bletchley from early 1944, at 5,000 characters a second. *Colossus 2*, with 2,400 valves, was ready on 1 June 1944.

### Consequences
Before D-Day, Hitler’s and Rundstedt’s assessments could be read. After the war most Colossi were destroyed. Flowers could not get a bank loan for a similar machine, since nobody believed it would work, and he was not permitted to say that he had already built ten.

### The lesson
One reused keystream was enough ([[nonces]]). The same mistake opens wireless networks to this day.`,
    [['June 1941', 'First Tunny signals.'], ['30 August 1941', 'The repeated message.'], ['January 1942', 'Structure worked out.'], ['February 1944', 'Colossus.'], ['May 1945', 'The first captured machine is examined: it matches the reconstruction.'], ['2000', 'The *General Report on Tunny* is released.']],
    '- [The National Museum of Computing: working Colossus rebuild](https://www.tnmoc.org/)\n- [Wikipedia: Cryptanalysis of the Lorenz cipher](https://en.wikipedia.org/wiki/Cryptanalysis_of_the_Lorenz_cipher)');

  A('navajo', 'The Navajo code talkers', 'A language as a weapon, from a people whose children had been punished for speaking it.', '1942–1945', 'Never broken in use', () => plate(250, [['besh-lo', 'iron fish', 'submarine'], ['chay-da-gahi', 'tortoise', 'tank'], ['da-he-tih-hi', 'hummingbird', 'fighter plane'], ['ne-he-mah', 'our mother', 'America'], ['wol-la-chee', 'ant', 'letter A']].map((r, i) => { const y = 66 + i * 36; return tx(40, y, r[0], { a: 'start', c: G, s: 20 }) + ar(206, y - 6, 246, y - 6, D) + tx(262, y, r[1], { a: 'start', s: 20 }) + ar(400, y - 6, 440, y - 6, D) + tx(456, y, r[2], { a: 'start', c: E, s: 20 }); }).join('') + tx(40, 32, 'Spoken', { a: 'start', c: D }) + tx(262, 32, 'Literally', { a: 'start', c: D }) + tx(456, 32, 'Meaning', { a: 'start', c: D }) + tx(40, 238, 'Spelling as in the US Navy’s declassified dictionary.', { a: 'start', c: D, s: 15 }), 'Five code words with literal sense and meaning'), 'Two layers: a language hardly anyone outside knew, and in it a code that not even other Navajo understood.',
    `### The situation
In the Pacific, encryption by machine took up to hours. In battle, minutes counted. Japan had soldiers with excellent English who listened in.

### The people
**Philip Johnston**, a missionary’s son who had grown up among the Navajo, suggested the idea in February 1942. The **first 29** recruits worked out the code themselves, among them Chester Nez, Carl Gorman and John Brown Jr. In the end about 400 served.

They were not the first: *Choctaw* soldiers had done the same in France in 1918, and in the Second World War Comanche (Normandy), Meskwaki, Hopi and others served.

### The system
1. **Navajo**: a tonal language with a very complex verb, at that time scarcely written, and understood by perhaps 30 outsiders.
2. **Code words**: around 211 at first, over 600 at the end. A tortoise is a tank; a submarine is an iron fish.
3. **Alphabet** for names: the English word for a Navajo word gives its first letter. *Wol-la-chee* (ant) = A. Soon there were several words for frequent letters: a [[homophonic]] system.

Nothing was ever written down. All was learnt by heart.

### Why it was never broken
A test: three lines in *20 seconds*; the machine took *30 minutes*. A captured Navajo soldier who was not a code talker, Joe Kieyoomia, was tortured and could make no sense of the messages.

It was not mathematically unbreakable: with much material, frequencies would have shown up. For tactical use over hours, that did not matter. This is a central lesson on [[i-threat|threat models]].

### Consequences
On Iwo Jima six code talkers sent over 800 messages in the first two days without error. Signals officer Major Howard Connor: *Were it not for the Navajos, the Marines would never have taken Iwo Jima.*

### The other half of the story
Many had been punished at boarding school for speaking their language. After the war they returned to states where they could not vote (Arizona and New Mexico until 1948). They had to keep silent until 1968. In 2001 the first 29 received the Congressional Gold Medal; four of the five then living attended. The last of them, Chester Nez, died in 2014.

### The lesson
Security is measured against the opponent and the time available, and human knowledge can beat a machine. Obscurity of the language was, strictly, a breach of [[i-kerckhoffs|Kerckhoffs’s principle]]; the *code* inside it was the key.`,
    [['1918', 'Choctaw soldiers use their language by telephone.'], ['May 1942', 'The first 29 begin training.'], ['August 1942', 'Guadalcanal.'], ['February 1945', 'Iwo Jima.'], ['1968', 'Declassified.'], ['2001', 'Congressional Gold Medal.']],
    '- [US Naval History and Heritage Command: the declassified dictionary](https://www.history.navy.mil/)\n- [Wikipedia: Code talker](https://en.wikipedia.org/wiki/Code_talker)');

  A('purple-story', 'Purple', 'An unknown machine, rebuilt from telephone parts without anyone having seen the original.', '1939–1945', 'Solved', () => plate(240, tx(70, 60, 'AEIOUY', { m: 1, s: 20, c: G }) + tx(70, 84, '6 letters') + ar(120, 60, 176, 60) + box(180, 36, 150, 52, 'one switch/25 positions', G) + ar(332, 60, 546, 60) + tx(78, 150, 'B C D F …', { m: 1, s: 20, c: E }) + tx(78, 174, '20 letters') + ar(136, 150, 176, 150, E) + [0, 1, 2].map(i => box(180 + i * 122, 124, 104, 52, `switch ${i + 1}/25 positions`, E) + (i < 2 ? ar(286 + i * 122, 150, 300 + i * 122, 150, E) : '')).join('') + ar(530, 150, 556, 150, E) + tx(588, 66, 'output', { a: 'middle' }) + tx(592, 156, 'output') + tx(320, 218, 'The seam: vowels-type sixes and twenties never mix. That gave the machine away.', { c: C }), 'Six letters go through one switch, twenty letters through three'), 'The split into six and twenty letters. (With a plugboard in front, the six could be any six letters.)',
    `### The situation
Japan’s foreign ministry brought in a new machine for its most important embassies early in 1939: *Type B*. In Washington it was named **Purple**, after the colour of the folders for its predecessors *Orange* and *Red*.

### The people
- **William Friedman**, head of the army’s Signal Intelligence Service
- **Frank Rowlett**, leader of the group
- **Genevieve Grotjahn**, mathematician, who saw the decisive pattern
- **Leo Rosen**, electrical engineer from MIT

### The system
Rather than rotors: **stepping switches** from telephone exchanges. The alphabet was divided: 6 letters (the *sixes*) went through one switch, 20 (the *twenties*) through three. See [[purple]].

### How it was broken
Red had had the same division. So the *sixes* were soon solved. The *twenties* resisted for 18 months. The team had cribs: diplomatic notes often quoted texts whose wording the State Department already had, and some messages were also sent in Red.

On 20 September 1940 Grotjahn laid her work sheets on the table and pointed to cyclical repetitions that nobody had noticed. Rowlett’s group understood at once: *stepping switches in series*. Leo Rosen had had the idea that telephone selectors might be behind it. Within a week the first complete solutions were in hand, and a home-made copy of the machine followed. When in 1945 parts of an original were found in Berlin, they were the very same type of switch.

### Consequences: Magic
- **Pearl Harbor.** On 7 December 1941 Washington had decrypted the break-off of negotiations before the Japanese ambassador had finished typing it. But it did not mention Pearl Harbor. Diplomats had not been told, and naval ciphers were another matter. Claims that Roosevelt knew of the attack are rejected by the great majority of historians.
- **Berlin.** Ambassador *Ōshima Hiroshi* reported in detail his conversations with Hitler and an inspection tour of the Atlantic Wall. General Marshall called him *our main basis of information regarding Hitler’s intentions in Europe*.

After the collapse in late 1940 Friedman suffered a breakdown and was in hospital for months.

### The lesson
Keep the structure of an old system in a new one, and the attacker keeps their foothold. And: intelligence is not the same as understanding.`,
    [['1931–38', 'Type A (*Red*) in use and broken.'], ['February 1939', 'Type B (*Purple*) appears.'], ['20 September 1940', 'Grotjahn’s discovery.'], ['27 September 1940', 'First complete decrypts.'], ['7 December 1941', 'Attack on Pearl Harbor.'], ['1945', 'Fragments of a machine are found in Berlin.']],
    '- [US National Cryptologic Museum](https://www.nsa.gov/museum/)\n- [Wikipedia: Type B Cipher Machine](https://en.wikipedia.org/wiki/Type_B_Cipher_Machine)\n- The simulator in the lesson uses *illustrative* wiring.');

  A('venona', 'Venona', 'A perfect cipher defeated because somebody printed some of its pages twice.', '1943–1980', 'Partly solved', () => plate(230, ['Trade message', 'Pad page 41', 'KGB message', 'Pad page 41'].map((t, i) => { const y = 30 + i * 38 + (i > 1 ? 16 : 0); return tx(30, y + 18, t, { a: 'start', c: i % 2 ? C : P }) + [...Array(8).keys()].map(k => `<rect x="${172 + k * 55}" y="${y}" width="50" height="26" fill="${i % 2 ? '#4c2730' : '#17253d'}" stroke="${i % 2 ? C : '#2a3b58'}"/>` + tx(197 + k * 55, y + 19, i % 2 ? String(10301 + k * 7919 % 80000).padStart(5, '0') : String((i ? 27183 : 31415) + k * 6151 % 60000), { m: 1, s: 16 })).join(''); }).join('') + tx(320, 218, 'Two messages, one page of key. Subtract them, and the key is gone.', { c: G }), 'Two messages encrypted with the same page of a one-time pad'), 'Illustration with invented numbers: the duplicated page is the whole story.',
    `### The situation
Soviet missions sent their secret telegrams with a codebook and a **one-time pad**. Correctly used, that is [[otp|provably unbreakable]].

### The mistake
Under the pressure of the German advance, early in 1942, Moscow printed around 35,000 pages *twice* and bound them in different pads. Two messages with the same page are a *depth of two*.

### The people
- **Gene Grabeel**, a former schoolteacher, began on 1 February 1943 at Arlington Hall
- **Richard Hallock** found the repeated pages in October 1943 in trade messages
- **Meredith Gardner**, linguist, reconstructed the codebook and in December 1946 read the first names of nuclear physicists
- **Robert Lamphere** of the FBI linked cover names with people

### How it was read
1. Find two messages with the same key. Hallock compared openings of 10,000 messages with the aid of punched cards.
2. Subtract: the key drops out, and the difference of two *code numbers* is left.
3. Rebuild the codebook word by word from context.

That took years for each message. Of hundreds of thousands, about 3,000 were read in part, some only by a few words. Work ended in 1980 after 37 years.

### Consequences
Venona pointed to Klaus **Fuchs**, Donald **Maclean**, and Julius **Rosenberg**. The evidence was never mentioned in court, because the source was secret. Part of the public therefore believed in a miscarriage of justice for decades. The messages were published in 1995.

**Assessed with care:** that Julius Rosenberg spied is now accepted by most historians. Ethel Rosenberg’s role was small according to the documents, and her execution in 1953 is widely seen as unjust. The identity behind several cover names remains disputed.

The Soviets knew early: an interpreter at Arlington Hall, William **Weisband**, was an agent, and Kim **Philby** was officially briefed. They changed their procedures. Old recordings could not be called back.

### The lesson
Perfect secrecy lasts exactly as long as the key is used *once*. And: whoever stores, can wait ([[threats]]).`,
    [['early 1942', 'Duplicate pages are printed.'], ['1 February 1943', 'The project begins.'], ['October 1943', 'First repeats.'], ['20 December 1946', 'Names of atomic scientists.'], ['1950', 'Fuchs confesses.'], ['1 October 1980', 'The end.'], ['July 1995', 'Publication.']],
    '- [NSA: Venona documents](https://www.nsa.gov/)\n- [Wikipedia: Venona project](https://en.wikipedia.org/wiki/Venona_project)');

  A('voynich', 'The Voynich manuscript', 'A medieval book in a script nobody can read, full of plants nobody recognises.', 'c. 1404–1438', 'Unsolved', () => { const pen = (y, n, s) => { const r = CA.rng(s); let o = ''; for (let i = 0; i < n; i++) { const x = 300 + i * 13.5; if (r() < .17) continue; const k = Math.floor(r() * 5); o += [`M${x} ${y}q4 -10 8 0t-6 2`, `M${x} ${y}v-20q9 -8 6 6M${x + 6} ${y}v-20`, `M${x} ${y - 6}q6 -6 8 0t-8 6q9 6 8 14`, `M${x} ${y - 8}q8 0 6 8q-7 2 -6 -4`, `M${x} ${y}l3 -8l3 8l3 -8`][k]; } return `<path d="${o}" fill="none" stroke="#5a3d20" stroke-width="1.7"/>`; }; return plate(280, `<rect x="30" y="12" width="580" height="256" fill="#e4d5ac"/><g fill="none" stroke="#5a3d20" stroke-width="2"><path d="M150 240q-8 -70 4 -150"/><path d="M152 150q-60 -10 -80 -50q50 -10 80 50q50 -20 78 -64q-60 0 -78 64" fill="#6d8a4a"/><path d="M152 200q-46 0 -66 -30q44 -8 66 30q44 -8 60 -40q-46 0 -60 40" fill="#6d8a4a"/><path d="M150 240q-30 14 -60 4M150 240q30 14 56 2M150 240v22" stroke-width="5" stroke="#7c4a28"/></g>${[0, 1, 2, 3, 4, 5].map(i => { const t = i * 1.047; return `<ellipse cx="${154 + 20 * Math.cos(t)}" cy="${72 + 20 * Math.sin(t)}" rx="12" ry="9" transform="rotate(${i * 60} ${154 + 20 * Math.cos(t)} ${72 + 20 * Math.sin(t)})" fill="#47699a" stroke="#5a3d20"/>`; }).join('')}<circle cx="154" cy="72" r="9" fill="#b98b3a"/>` + [0, 1, 2, 3, 4, 5, 6].map(i => pen(52 + i * 32, 21, i + 5)).join(''), 'Imagined page with an invented plant and pseudo-writing'); }, 'Not a page of the manuscript: a drawing for the Academy with invented signs. The original is one click away, below.',
    `### What it is
About 240 surviving pages of vellum, 23 × 16 cm, with plants, astronomical diagrams, bathing women in green pools, and some 38,000 words in an unknown script. It is in Yale’s Beinecke Library as MS 408.

### What is certain
- **Age**: radiocarbon dating of the vellum in 2009 gives 1404 to 1438. The ink matches the period.
- **Known history**: owned in Prague in the 17th century by the alchemist Georg Baresch and then by Jan Marek Marci, who sent it to Athanasius Kircher in Rome in 1665 or 1666. Wilfrid Voynich bought it in 1912.
- **Statistics**: word frequencies follow Zipf’s law. But words are oddly regular, the next letter is *too* predictable, and the same word often appears two or three times in succession.
- **Two “dialects”**, A and B, discovered by Prescott Currier in the 1970s, and several scribes’ hands.

### Theories
| Theory | For | Against |
| Cipher | Period had ciphers | Letters are too predictable for any known method of the time |
| Unknown or invented language | Structure of words | No decipherment holds for longer passages |
| Meaningless | Odd repeats, tables could generate it | Much effort; topic-dependent vocabulary |
| Verbose cipher | Statistics can be reproduced | Not a decipherment |

In November 2025 Michael Greshko published in *Cryptologia* the **Naibbe cipher**: with dice and playing cards, medieval means, it turns Latin or Italian into text with many of the same statistics. He says explicitly that it is *not* a solution. It shows only that a cipher remains possible.

### Unproven announcements
Shorthand Latin (2017), Hebrew by AI (2018), *proto-Romance* (2019), Old Turkish: each made headlines, none convinced the specialists. The usual fault: so many liberties in reading that any text can be made to come out.

### The lesson
How do you recognise a solution? It must turn *whole new pages* into sense, by *fixed* rules, and in *other* people’s hands.

Carry on in the unsolved section: [[mysteries-voynich|experiment with a transcription]].`,
    [['1404–1438', 'The vellum is made.'], ['1665/66', 'Marci’s letter to Kircher.'], ['1912', 'Bought by Voynich.'], ['1950s–60s', 'William and Elizebeth Friedman’s study groups.'], ['1969', 'Given to Yale.'], ['2009', 'Radiocarbon dating.'], ['November 2025', 'Naibbe cipher.']],
    '- [Yale: complete digital facsimile](https://collections.library.yale.edu/catalog/2002046)\n- [Bruce Schneier on the Naibbe cipher](https://www.schneier.com/blog/archives/2025/12/substitution-cipher-based-on-the-voynich-manuscript.html)');

  A('beale', 'The Beale ciphers', 'Three sheets of numbers, a treasure in Virginia, and probably a very good story.', '1885', 'One of three solved', () => plate(240, [[60, 'No. 1', 'The place', C, '71 194 38 1701|89 76 11 83|1629 48 …'], [246, 'No. 2', 'The contents', E, '115 73 24 807|37 52 49 17|31 62 647 …'], [432, 'No. 3', 'The heirs', C, '317 8 92 73|112 89 67 318|28 96 …']].map(([x, a, b, c, n]) => `<g transform="rotate(${x === 246 ? 0 : x < 200 ? -3 : 3} ${x + 74} 110)"><rect x="${x}" y="24" width="150" height="170" fill="#e9dcb8" stroke="${c}" stroke-width="3"/>` + tx(x + 75, 50, a, { c: '#2a2217', s: 20 }) + n.split('|').map((l, i) => tx(x + 75, 84 + i * 26, l, { c: '#2a2217', m: 1, s: 16 })).join('') + tx(x + 75, 178, b, { c: '#665843' }) + '</g>').join('') + tx(320, 226, 'Green edge: solved with the Declaration of Independence. Red: unsolved.', { c: D }), 'Three sheets of numbers, of which the second is solved'), 'The openings of the three sheets, after the pamphlet of 1885.',
    `### The story
A pamphlet appeared in Lynchburg, Virginia, in 1885: *The Beale Papers*, price 50 cents. According to it, one Thomas J. Beale buried gold, silver and jewels in Bedford County from 1819 to 1821, and left an innkeeper, Robert Morriss, a box with three sheets of numbers. He never returned.

### The system
A [[runningkey|book cipher]]: each number stands for a word in a text, and that word’s first letter is meant. The anonymous author found that **No. 2** used the **Declaration of Independence**:

> I have deposited in the county of Bedford, about four miles from Buford’s, in an excavation or vault, six feet below the surface of the ground…

It lists 2,921 pounds of gold and 5,100 of silver. No. 1 is supposed to name the place, No. 3 the heirs.

### Reasons for doubt
- No Thomas J. Beale can be clearly traced in the documents.
- The letters “of 1822” use words such as *stampede* that are not attested in print until later.
- Statistics of style show close similarities between “Beale’s” letters and the author’s own text (Joe Nickell, 1982).
- **The alphabet in No. 1**: decode the first sheet with the *Declaration*, and in one place there appears ‹ABFDEFGHIIJKLMMNOHPP›, almost an alphabet. In 1980 James Gillogly calculated how improbable that is by accident. It fits somebody who picked numbers at random going down the list, without a message.
- No. 3 is too short for the names and addresses of 30 people and their heirs.

### Reasons for caution
The deciphering of No. 2 contains real copying errors, such as a counterfeiter need not have made. And a missing document proves nothing.

**Assessment:** most cryptologists consider it a hoax. This is *probable*, not proved. In the meantime people have dug, trespassed and lost fortunes.

### The lesson
A cipher can be *real* and the message still untrue. Encryption says nothing about truth.`,
    [['1819–21', 'Supposed burial.'], ['1822', 'Supposed handing over of the box.'], ['1885', 'The pamphlet.'], ['1970', 'Carl Hammer’s computer analysis.'], ['1980', 'Gillogly’s *A Dissenting Opinion*.']],
    '- [Wikipedia: Beale ciphers, with all three texts](https://en.wikipedia.org/wiki/Beale_ciphers)\n- Try the key: [[mysteries-beale|investigate the Beale papers]]');

  A('zodiac', 'The Zodiac ciphers', 'Four messages from a murderer. The hardest was solved after 51 years by three volunteers.', '1969–2020', 'Two of four solved', () => { const R = CA.texts.Z340.slice(0, 9), at = [...Array(12).keys()].map(i => [i % 9, i * 2 % 17]); return plate(300, R.map((r, y) => [...r].map((c, x) => { const k = at.findIndex(p => p[0] === y && p[1] === x); return `<rect x="${64 + x * 30}" y="${14 + y * 27}" width="28" height="25" fill="${k >= 0 ? '#2f7d66' : '#17253d'}"/>` + tx(78 + x * 30, 32 + y * 27, CA.h(c), { m: 1, s: 17 }); }).join('')).join('') + `<path d="M${at.slice(0, 9).map(([r, c]) => `${78 + c * 30} ${26 + r * 27}`).join('L')}" fill="none" stroke="${G}" stroke-width="2"/>` + tx(320, 286, 'One down, two right: I HOPE YOU…', { c: G }), 'The first nine lines of the 340-character cipher with the diagonal reading path'); }, 'The first nine lines in a keyboard transcription of the symbols, with the reading path.',
    `### The situation
In 1968 and 1969 a man murdered at least five people in northern California. He named himself *Zodiac* and sent newspapers letters and ciphers. The victims were Betty Lou Jensen, David Faraday, Darlene Ferrin, Cecelia Shepard and Paul Stine. Michael Mageau and Bryan Hartnell survived. The case is unsolved.

### The four messages
| Name | Date | Status |
| **Z408** | 31 July 1969 | Solved within a week by the teachers Donald and Bettye **Harden** |
| **Z340** | 8 November 1969 | Solved on 5 December 2020 |
| **Z13** | 20 April 1970 | *My name is…*, 13 symbols: no verified solution |
| **Z32** | 26 June 1970 | with a map: no verified solution |

### Z408
A [[homophonic]] substitution with 54 symbols for 26 letters. Bettye Harden guessed that he would begin with *I* and that *kill* would occur.

### Z340: why it took 51 years
It looked the same, but was not. Before the symbols came a **transposition**: read diagonally, one down and two across. Programs for homophonic ciphers therefore found nothing.

**David Oranchak** (USA), **Sam Blake** (Australia) and **Jarl Van Eycke** (Belgium) generated about 650,000 reading orders and let Van Eycke’s program *AZdecrypt* solve each. One result contained fragments: *TRYING TO CATCH ME* and *THE GAS CHAMBER*. With these as fixed points they found the scheme: three sections, with small deviations and mistakes. The FBI confirmed the solution.

The text gives no name. It contradicts a caller on a television programme and shows the same obsession with “slaves in paradise” as Z408.

### Still open
Z13 and Z32 are so short that *very many* solutions fit: they lie below the [[information|unicity distance]]. Anyone who “finds” a suspect’s name in it has proved nothing at all. We name no suspects here.

### The lesson
Two weak methods in succession can be far stronger than either. And: statistical signals (a repeated pattern at distance 19) had pointed the way before anyone understood it.`,
    [['20 December 1968', 'First murders at Lake Herman Road.'], ['31 July 1969', 'Z408 in three parts to three newspapers.'], ['8 August 1969', 'The Hardens’ solution is published.'], ['8 November 1969', 'Z340.'], ['1970', 'Z13 and Z32.'], ['5 December 2020', 'Z340 solved.']],
    '- [Wikipedia: Zodiac Killer, with pictures of the ciphers](https://en.wikipedia.org/wiki/Zodiac_Killer)\n- Oranchak, Blake, Van Eycke, *The Solution of the Zodiac Killer’s 340-Character Cipher* (2024), arXiv\n- [[mysteries-zodiac|Follow the reading order step by step]]');

  A('kryptos', 'Kryptos', 'A copper screen in the courtyard of the CIA. Three parts are solved; for the fourth, the text has been found but not the way.', '1990–', 'Three of four solved', () => { const t = CA.texts.K1 + CA.texts.K2, L = 9, n = 34; return plate(280, `<rect y="236" width="640" height="44" fill="#1c2a22"/><path d="M40 30Q180 86 320 34T600 30V232Q460 176 320 228T40 232Z" fill="#5b7d6b" stroke="${G}" stroke-width="2"/>` + [...Array(L).keys()].map(r => [...t.slice(r * n, r * n + n)].map((c, i) => { const x = 58 + i * 16, u = i / (n - 1), top = 30 + 20 * Math.sin(u * 6.28), h = 190; return tx(x, top + 26 + r * (h / L) * .94, c, { m: 1, s: 15, c: '#0b1a14' }); }).join('')).join('') + tx(320, 266, 'Cut-out letters, copper, 1990', { c: D }), 'Wavy copper screen with cut-out letters'); }, 'Drawn after the shape of the sculpture. The letters are the real beginning of sections K1 and K2.',
    `### What it is
A sculpture by **Jim Sanborn**, unveiled on 3 November 1990 at CIA headquarters in Langley. About 865 letters on one side, a Vigenère table with an alphabet that begins KRYPTOS on the other. **Ed Scheidt**, former head of the CIA’s cryptographic centre, advised him.

### The solved parts
| | Method | Key | Beginning |
| K1 | Vigenère with KRYPTOS alphabet | PALIMPSEST | *Between subtle shading and the absence of light…* |
| K2 | the same | ABSCISSA | *It was totally invisible. How’s that possible?* |
| K3 | Transposition | – | *Slowly, desparatly slowly…* after Howard Carter |

David Stein of the CIA solved them with pencil and paper in 1998, after some 400 lunch hours. A small NSA team had been quicker, in 1992, and kept quiet. The first public solution came from Jim **Gillogly** in 1999.

### K4
97 letters. Sanborn released clues: BERLIN (2010), CLOCK (2014), NORTHEAST and EAST (2020).

**September 2025.** The journalists **Jarett Kobek** and **Richard Byrne** found the plaintext, on scraps of paper in Sanborn’s papers in the Smithsonian’s Archives of American Art. *This was a find in an archive and not cryptanalysis.* The Smithsonian has closed the papers until 2075. The two do not intend to publish the text. In November 2025 Sanborn’s own K4 material was auctioned for 962,500 dollars to an anonymous buyer.

**As of December 2026:** the plaintext is known to a few people and not public. *How* the text was encrypted, nobody has shown publicly. A claim published by an author on their own in 2026 is unverified. A **K5** also exists, and is said to be related to K4.

### Why K4 resists
97 letters with an unknown method lie close to or below what can be determined uniquely. Sanborn has said that he deliberately *masked* the English before encryption.

### The lesson
The weakest link was a box in an archive. And a known plaintext is not yet an understood *system*.`,
    [['3 November 1990', 'Unveiling.'], ['1992', 'NSA team solves K1 to K3, internally.'], ['1998', 'David Stein.'], ['16 June 1999', 'Gillogly’s public solution.'], ['2006', 'Sanborn corrects the end of K2.'], ['2010–2020', 'Four clues for K4.'], ['September 2025', 'Plaintext found in an archive.'], ['November 2025', 'Auction.']],
    '- [CIA: the sculpture, with photographs](https://www.cia.gov/legacy/headquarters/kryptos-sculpture/)\n- [Scientific American: how the plaintext was found](https://www.scientificamerican.com/article/a-solution-to-the-cias-kryptos-code-is-found-after-35-years/)\n- [[mysteries-kryptos|Decrypt K1 to K3 and test ideas on K4]]');

  A('dorabella', 'The Dorabella cipher', 'A composer’s note to a young friend: 87 squiggles, and she never found out what they said.', '1897', 'Unsolved', () => plate(230, [1, 2, 3].map(n => tx(52, 52 + (n - 1) * 60, n + (n > 1 ? ' arcs' : ' arc'), { c: D }) + [...Array(8).keys()].map(r => CA.dora(n, r, 126 + r * 62, 46 + (n - 1) * 60, 1.3, P)).join('')).join('') + tx(320, 212, 'Three sizes × eight directions = 24 symbols. The note uses about 20 of them.', { c: G }), 'Table of the 24 possible symbols'), 'All possible signs of the system. This is the *alphabet*, not a copy of the note.',
    `### The situation
On 14 July 1897 the composer **Edward Elgar**, then little known, sent a note to **Dora Penny**, 23, a vicar’s daughter. It carried three lines of curved signs. She asked him about it later. He said: *I thought that you, of all people, would guess it.* She published it in 1937, after his death, in her memoirs. She is *Dorabella*, the tenth of the *Enigma Variations*.

### What is certain
- 87 symbols in three rows, of one, two or three arcs in eight directions.
- After one symbol in the third row there is a small dot whose meaning is unclear.
- Elgar loved puzzles. In 1896 he solved a *Nihilist* cipher that a magazine had declared unsolvable.
- The number of different signs and their distribution fit a simple substitution of English *about right*. Yet no substitution gives a sensible text.

### Theories
| Idea | Problem |
| Simple substitution | Programs find no convincing English at all |
| Private language or abbreviations | Fits anything, so proves nothing |
| Music | Interesting; no reading is generally accepted |
| A joke without content | Cannot be refuted |

Even the transcription is not settled: a study of 2025 compares five competing readings, which differ in several signs.

### Why it is so difficult
87 characters would suffice for a *pure* English substitution (unicity distance about 28). If misspellings, nicknames and dropped vowels are added, the limit rises and soon exceeds 87.

### The lesson
If a method allows many liberties, a “solution” is a mirror. Ask of every proposal: *how many equally good ones would the same freedoms allow?*`,
    [['14 July 1897', 'The note.'], ['1899', 'First performance of the *Enigma Variations*.'], ['1934', 'Elgar dies.'], ['1937', 'Dora Powell, née Penny, publishes the note.'], ['2007', 'The Elgar Society’s competition: no convincing entry.'], ['2025', 'Comparison of five transcriptions.']],
    '- [Wikipedia: Dorabella Cipher, with a facsimile](https://en.wikipedia.org/wiki/Dorabella_Cipher)\n- [arXiv 2509.17950: a comparison of transcriptions](https://arxiv.org/abs/2509.17950)\n- [[mysteries-dorabella|Transcribe the signs yourself]]');

  A('great-cipher', 'The Great Cipher of Louis XIV', 'So good that after its makers’ deaths France itself could not read its own archives.', 'c. 1626–1893', 'Solved', () => plate(220, [['124', 'les'], ['22', 'en'], ['125', 'ne'], ['46', 'mi'], ['345', 's']].map(([n, s], i) => box(40 + i * 114, 40, 92, 54, n, G) + ar(86 + i * 114, 98, 86 + i * 114, 128) + tx(86 + i * 114, 158, s, { s: 28, c: E })).join('') + tx(320, 200, 'les ennemis: the enemies. The word with which Bazeries opened the cipher.', { c: D }), 'The numbers 124 22 125 46 345 stand for les en ne mi s'), 'The first word. The numbers stand for syllables, which nobody had expected.',
    `### The situation
Cardinal Richelieu took **Antoine Rossignol** into service in 1626, after he had deciphered a Huguenot letter within an hour and so decided the siege of Réalmont. He and his son **Bonaventure** served Louis XIII and Louis XIV. *Rossignol* became a French word for a picklock.

### The system
A nomenclator of a new kind: about **587 numbers**, mostly for *syllables*, not letters. Others stood for single letters or words, and there were traps: one number meant *delete the previous group*.

Frequency analysis of letters misses the target when the units are syllables. The frequencies are spread over hundreds of numbers.

### Forgotten
After the death of the last Rossignol the key was lost. The state letters of the Sun King lay unreadable in the archives for nearly two centuries.

### Bazeries, 1893
**Étienne Bazeries**, an army officer, was given letters of 1691 about the campaign in Piedmont. He worked on them for three years.

First guess: letter pairs. Wrong; months lost. Then: *syllables*. In reports about war, *les ennemis* must occur often. The sequence **124-22-125-46-345** occurred again and again. *les-en-ne-mi-s.* With these five numbers the rest began to unravel.

### The Man in the Iron Mask
A letter ordered that General **Vivien de Bulonde**, who had fled in Italy, be imprisoned at Pignerol and permitted on the battlements by day *with a 330 309*. Those numbers occur only there. Bazeries read *mask*, and believed he had solved the most famous riddle of France.

**That is disputed, and probably false.** *330 309* is a guess without a second piece of evidence, and Bulonde seems to have been alive after the prisoner’s death in 1703. Most historians favour one Eustache Dauger.

### The lesson
A right decipherment can carry a wrong conclusion. Where a group occurs only once, the decipherer *interprets*, and must say so.`,
    [['1626', 'Rossignol enters service.'], ['1682', 'Antoine Rossignol dies.'], ['1691', 'The letters about Piedmont.'], ['1893', 'Bazeries solves the cipher.'], ['1893', 'His Iron Mask theory appears in print.']],
    '- [Wikipedia: Great Cipher](https://en.wikipedia.org/wiki/Great_Cipher)\n- David Kahn, *The Codebreakers* (1967), chapter 5');

  A('diplomatic', 'Diplomats and black chambers', 'For three centuries it was routine: the letter goes to the post, the post goes to the cabinet, and it leaves two hours later, sealed.', '1500–1929', 'Documented', () => plate(230, [['7:00', 'Post bags/arrive'], ['7:10', 'Seals/softened'], ['8:00', 'Copied by/dictation'], ['9:30', 'Resealed/and returned'], ['later', 'Decipherers/set to work']].map(([t, s], i) => box(18 + i * 124, 66, 106, 60, s, i === 4 ? C : G) + tx(71 + i * 124, 52, t, { c: D, s: 19 }) + (i < 4 ? ar(126 + i * 124, 96, 140 + i * 124, 96) : '')).join('') + tx(320, 168, 'Vienna in the 18th century: about 100 letters a day.', { s: 20 }) + tx(320, 196, 'The recipients noticed nothing, or knew it and wrote accordingly.', { c: D }), 'Daily routine of the Vienna black chamber'), 'A morning in the *Geheime Kabinettskanzlei*, after contemporary descriptions.',
    `### The situation
From the Renaissance, states maintained permanent ambassadors. These wrote home, and every government wanted to read along. Thus arose the first professional codebreakers.

### Stations
**Venice, 1506.** **Giovanni Soro** becomes cipher secretary of the Council of Ten. The Pope sent him ciphers his own people could not read. In Venice there was a school, with examinations, and the death penalty for treason.

**France, 1589.** The mathematician **François Viète** reads Spanish dispatches for Henri IV. Philip II complained to the Pope that this could only be black magic. The Pope’s own people had been reading them for years, and he laughed.

**England.** **John Wallis**, mathematician, deciphers for Parliament from 1643, then for the king. The *Deciphering Branch* stayed in one family, the **Willes**, from 1716 to 1844.

**Vienna.** Under **Baron Ignaz von Koch** the best organised black chamber of the 18th century: staff worked one week and had the next one free.

**USA, 1919.** **Herbert Yardley’s** *American Black Chamber* reads Japanese telegrams during the Washington Naval Conference of 1921. The US negotiators knew exactly how far Japan would go: *10 to 6*. In 1929 Secretary of State Henry **Stimson** withdrew funding. His later explanation is famous: *Gentlemen do not read each other’s mail.* Unemployed, Yardley published everything in 1931. It became a bestseller, especially in Japan, which improved its ciphers.

### The systems
Nearly always [[nomenclator|nomenclators]], growing from a few dozen to thousands of entries. Vigenère was known from 1553, but clerks found it too slow and error-prone. For 300 years ease of use triumphed over security.

### Why so many were broken
- Keys were used for years, even decades.
- Ambassadors enclosed foreign notes *word for word*: [[known-plaintext|known plaintext]].
- Bribery was cheaper than mathematics.

### The end, and no end
The public uproar in 1844 about opened letters of the Italian exile **Mazzini** closed the British office. It returned in 1914 as Room 40. The matter is the same today; only the post bags are glass fibres.

### The lesson
Those who can read others’ letters assume that theirs are safe. This has never been true for any length of time.`,
    [['1506', 'Soro in Venice.'], ['1589', 'Viète reads Spanish letters.'], ['1643', 'Wallis begins.'], ['1716', 'The Willes family.'], ['1844', 'The Mazzini affair.'], ['1921', 'Washington Naval Conference.'], ['1929', 'Yardley’s office is closed.']],
    '- [Wikipedia: Black Chamber](https://en.wikipedia.org/wiki/Black_Chamber) and [Cabinet noir](https://en.wikipedia.org/wiki/Cabinet_noir)\n- Herbert O. Yardley, *The American Black Chamber* (1931)');
})();
