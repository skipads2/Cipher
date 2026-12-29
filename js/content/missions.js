/* Training campaign: 40 original missions in five levels. The HALCYON network, its agents and all messages are invented.
   sol = [cipher id, keys] lets the tests solve each mission from its own published key. */
(function () {
  const hx = b => [...b].map(x => x.toString(16).padStart(2, '0')).join(''), M = CA.missions, g = s => CA.group(s), add = o => M.push({ n: M.length + 1, xp: [0, 40, 70, 110, 160, 220][o.lvl], ...o });
  const E = (lvl, title, tease, id, k, pt, brief, hints, tools, debrief, o = {}) => { const c = CA.enc(id, pt, k); add({ lvl, title, tease, brief, ct: CA.ciphers[id].out || o.raw ? c : g(c), ans: [pt], hints, tools, debrief, sol: [id, k], ...o }); };
  const C = (lvl, title, tease, id, pt, brief, hints, tools, debrief, o = {}) => add({ lvl, title, tease, brief, ct: CA.codes[id].enc(pt), ans: [pt], hints, tools, debrief, code: id, ...o });
  const Q = (lvl, title, tease, brief, ct, ans, ask, hints, tools, debrief, o = {}) => add({ lvl, title, tease, brief, ct, ans, ask, hints, tools, debrief, ...o });

  /* ---------- Level 1 ---------- */
  E(1, 'The notice board', 'Trieste, 1911. A card in a shipping office that nobody understands.', 'caesar', { shift: 3 }, 'HALCYON MEETS WHERE THE FISHERMEN DRY THEIR NETS', `**File 1911/03. Trieste.** Between offers for coal and lemons hangs a card without a sender. The port police copied it because the same card hung there last month, *with different letters*.

You are the new clerk in the cipher office. Your superior, Inspector Adler, puts it on your desk and says: *It’s old. As old as Rome.*`, ['Caesar did not mix his alphabet. He *moved* it.', 'All letters move by the same number of places. There are only 25 possibilities.', 'The shift is 3. Go three places *back* in the alphabet.'], ['cipher:caesar', 'brute', 'freq'], `The word that nobody recognised is a name: **HALCYON**, the kingfisher that calms the sea. It will follow you for a century.

**Method.** A [[caesar]] shift has 25 keys. A cipher you can try out completely in a minute protects against nobody.`);
  C(1, 'Lights on the breakwater', 'A lantern that blinks when no ship is due.', 'morse', 'THREE BOATS TONIGHT NO LIGHTS', `**File 1911/07. Trieste.** Where the fishermen dry their nets, a lookout sees a lantern. Short, long, short. The harbour master swears no ship is expected.

The lookout wrote down everything he saw.`, ['Two signs and a pause: this is not a cipher but an encoding.', 'A single short flash is E, a single long one is T.', 'Use the Morse converter.'], ['code:morse', 'morsekey'], `Three boats, no lights. The police waited in the right place, and the smugglers had been warned: they came an hour earlier.

**Method.** [[morsekey|Morse]] is public. It provides *transmission*, not secrecy.`);
  E(1, 'The mirror diary', 'A notebook in which the last page is the first.', 'atbash', {}, 'THE OLD MAN KEEPS THE KEY INSIDE THE CLOCK', `**File 1912/02. Vienna.** One of the arrested men had a pocket diary. On its first page he had written: *In my book A comes last.*

On the last page is one line.`, ['Take the sentence on the first page literally.', 'If A comes last, what comes first?', 'A↔Z, B↔Y, C↔X. Encrypting and decrypting are the same thing.'], ['cipher:atbash', 'freq'], `In the clock of a café owner in the Josefstadt there really was a key, to a post-office box.

**Method.** [[atbash]] has no key at all. Whoever knows the trick can read everything. That contradicts [[i-kerckhoffs|Kerckhoffs’s principle]].`);
  Q(1, 'Knocking on pipe five', 'Two prisoners who have never seen each other are talking.', `**File 1912/05. Vienna, Landesgericht.** The café owner is in custody, his accomplice two cells away. The warder hears knocking on the heating pipe. He noted the number of knocks and the pauses.`, CA.codes.tap.enc('SAY NOTHING ABOUT ODESSA'), ['SAY NOTHING ABOUT ODESSA'], 'What did they say?', ['The knocks come in pairs, and never more than five in a row.', '5 × 5 = 25: a square of letters. First the row, then the column.', 'C and K share a place. Use the tap-code converter.'], ['code:tap', 'cipher:polybius'], `ODESSA had not been mentioned by anyone before. By warning each other, they gave it to us.

**Method.** The [[tap-code]] is a [[polybius]] square. Prisoners used it from tsarist Russia to Hanoi.`, { code: 'tap' });
  Q(1, 'A most polite letter', 'The aunt’s letter is dull. It is supposed to be.', `**File 1913/11. Odessa.** The censor finds the letter harmless. Adler finds it *too* harmless: *Nobody has an aunt like that.*

> Still no rain here. Everyone is well. Nikolai has a new sled. Dinner was late on Sunday. Granny sends kisses. Our neighbour practises the violin. Lemons are dear this winter. Do write soon.`, 'Still no rain here. Everyone is well. Nikolai has a new sled. Dinner was late on Sunday. Granny sends kisses. Our neighbour practises the violin. Lemons are dear this winter. Do write soon.', ['SEND GOLD'], 'What is the hidden instruction? (Two words.)', ['The letters are all there. You only have to choose.', 'Look at where things *begin*.', 'Take the first letter of every sentence: S, E, N…'], ['nullc'], `SEND GOLD. The gold went to Odessa in a crate of lemons, and you were waiting for the crate.

**Method.** A [[null-ciphers|null cipher]] hides a message within an innocent one. Unnatural prose is what gives it away.`);
  C(1, 'The gardener’s bill', 'Eighteen roses, five tulips…', 'a1z26', 'RED HOUSE BY THE CANAL', `**File 1914/01. Odessa.** A gardener’s bill, but no garden has these quantities. No number is higher than 26.`, ['No number is higher than 26. What else has 26 members?', 'A = 1, B = 2.', 'The first number is 18: R.'], ['code:a1z26'], `The red house was empty. On the wall hung a railway timetable with pencil marks.

**Method.** [[i-encoding|Encoding]] once more. A number for each letter looks mysterious and contains no secret.`);
  E(1, 'The railway timetable', 'All the right letters, not in the right order.', 'railfence', { rails: 3 }, 'THE COURIER CARRIES THE LIST IN THE LINING OF HIS COAT', `**File 1914/03. Odessa.** On the back of the timetable is one line. Under it somebody has drawn a zigzag with *three* turning points at the top and bottom, like a line of track over hills.

A count shows: many E, T and I, no peculiar ones. *Perfectly normal letters*, says Adler.`, ['Normal frequencies mean that the letters were moved, not replaced.', 'The zigzag is the instruction: write down and up, read across.', 'Three rails.'], ['cipher:railfence', 'freq'], `The coat was at the tailor’s. The list in its lining held eleven names, and beside each a number. It is July 1914; within weeks nobody is interested in smugglers any more.

**Method.** [[railfence|Rail fence]] is a transposition. Keep the test: *normal letter frequencies → transposition.*`);
  E(1, 'Before the telephone rings', 'One card, one shift, no clue.', 'caesar', { shift: 19 }, 'BURN THE LIST AND TRUST NOBODY IN THE OFFICE', `**File 1914/08. Vienna.** Adler is transferred to the front. On his desk lies a card for you. No note, no number.`, ['It begins as it did on your first day.', 'You do not need the shift. You need 25 attempts, or a frequency count.', 'The most frequent letters are probably E, T, N or O. Try the brute-force tool.'], ['brute', 'cipher:caesar', 'freq'], `*Trust nobody in the office.* You burn the list, but first you copy it in your own cipher. You are promoted.

**Method.** The key is unknown, but its *space* is small: [[i-brute]].`);

  /* ---------- Level 2 ---------- */
  E(2, 'The quartermaster’s alphabet', 'Zürich, 1916. Longer messages, no more shifting.', 'keyword', { key: 'KINGFISHER' }, 'THE SHIPMENT OF COPPER WILL CROSS THE LAKE BEFORE SUNRISE AND THE CUSTOMS OFFICER ON THE NORTHERN SHORE HAS BEEN PAID TO LOOK THE OTHER WAY UNTIL THE LAST CRATE IS UNLOADED', `**File 1916/02. Zürich.** In neutral Switzerland everyone trades with everyone. HALCYON supplies copper, to both sides. The intercept is long enough for a count.

One letter stands far above the rest. And at the end of the alphabet the letters seem scarcely to have moved.`, ['Assign the most frequent letter to E, and look for a frequent group of three: THE.', 'The end of the alphabet has hardly moved: that speaks for a keyword at the beginning.', 'The keyword is an English bird. HALCYON is the Greek name for it.'], ['freq', 'cipher:keyword', 'solver:mono'], `The kingfisher again. They like their name too much. *Vanity is a weakness in a key*, you write in the margin.

**Method.** [[keyword|Keyword substitution]] falls to [[frequency]] like any other simple substitution, and the keyword even gives itself away afterwards.`);
  E(2, 'The widow’s correspondence', 'A full mixed alphabet. No keyword this time.', 'substitution', { key: 'QMZXNVBLAKSJDHFGPWOEIRUTYC' }, 'MY DEAREST FRIEND THE DOCTOR SAYS THAT THE PATIENT WILL NOT LIVE THROUGH THE WINTER AND THAT WE SHOULD PREPARE THE HOUSE FOR THE FUNERAL TELL THE BROTHERS TO COME BY SEPARATE TRAINS AND TO CARRY NOTHING THAT BEARS THE NAME OF THE FAMILY WHEN THE BELL RINGS TWICE THE DOOR WILL BE OPEN', `**File 1917/01. Zürich.** Madame Rezek receives long letters from *a friend*. The alphabet is thoroughly mixed; there is no keyword to guess. But the letter has over 200 characters.`, ['Begin with THE. Which three-letter group is most frequent?', 'THAT has the form 1-2-3-1. If you know T and H, it will show itself.', 'If you get stuck: the substitution solver needs only seconds for 200 letters. Then look at *which* words you would have found first.'], ['freq', 'ngrams', 'pattern', 'solver:mono', 'cipher:substitution'], `*The patient* is the old monarchy, *the house* a meeting place. HALCYON does business with revolutions too.

**Method.** 26! keys, solved in seconds: the size of the keyspace is no protection if you can feel your way. See [[hill-climbing]].`);
  Q(2, 'Marks on the freemason’s bench', 'Angles, dots, boxes.', `**File 1917/04. Zürich.** Carved into the bench opposite the Rezek house. The caretaker thinks they are stonemasons’ marks.`, 'pigpen', ['ROOM NINE'], 'What do the marks say?', ['Each mark is a part of a drawing.', 'Draw a noughts-and-crosses grid and an X. Write the alphabet in, then again with dots.', 'The Pigpen tool shows the entire key. Match the shapes.'], ['pigpen'], `Room nine in the hotel over the road. The guest had left by the back stairs, and had left behind a parcel wrapped in ribbon.

**Method.** [[pigpen]] looks exotic and is still a simple substitution. Unfamiliar symbols do not make it harder.`, { art: () => `<div class="telegram" style="font-size:0">${CA.pigText('ROOM NINE')}</div>` });
  E(2, 'Ribbon', 'A strip of silk with letters across it.', 'scytale', { faces: 6 }, 'THE CIPHER CLERK IN BERNE HAS AGREED TO SELL THE CODE BOOK', `**File 1917/05. Zürich.** A silk ribbon was tied around the parcel, with letters along it. Beside it lay a pencil. *Six-sided*, notes the constable, who is a thorough man.`, ['Why does somebody note that the pencil has six sides?', 'Wind the ribbon around the pencil.', 'Scytale with 6 faces.'], ['cipher:scytale', 'freq'], `The code clerk in Berne was replaced that same week, and the code with him.

**Method.** The [[scytale]] is a transposition with a tiny keyspace: the diameter of a stick.`);
  E(2, 'Columns of seven', 'The keyword is on the hotel bill.', 'columnar', { key: 'ALPENRO' }, 'THE CODE BOOK HAS BEEN PHOTOGRAPHED PAGE BY PAGE AND THE ORIGINAL IS BACK IN THE SAFE', `**File 1917/06. Zürich.** HALCYON was faster: the clerk had already delivered. This telegram went to Rotterdam. Letters: quite normal in frequency.

In the wastebasket of room nine lay the bill of the **Hotel ALPENRO**se, torn off after the seventh letter.`, ['Normal frequencies: transposition.', 'Something with seven columns. You have a word of seven letters.', 'Columnar transposition with the key ALPENRO.'], ['cipher:columnar', 'freq', 'jobtool:columnar'], `Therefore the *new* code is compromised too. You send Berne one word: *Again.*

**Method.** [[columnar|Columnar transposition]]. Without the key, too, it would have been possible: 7! = 5,040 orders.`);
  E(2, 'Two letters are enough', 'A mathematician writes for HALCYON.', 'affine', { a: 7, b: 11 }, 'EVERY LETTER IS MULTIPLIED AND THEN MOVED SO THE PATTERN SEEMS TO DISAPPEAR BUT IT DOES NOT', `**File 1919/02. Göttingen.** The war is over and HALCYON hires scientists. An intercepted note boasts: *I use arithmetic, $y=ax+b$ modulo 26. There are 312 keys. Let them try.*

You have a suspicion: **E** becomes **N**, and **T** becomes **O**.`, ['E is 4, N is 13. T is 19, O is 14. Write two equations.', 'Subtract: $15a\\equiv1\\pmod{26}$.', '$15^{-1}\\equiv7$, so $a=7$. Then $b\\equiv13-28\\equiv11$.'], ['cipher:affine', 'congr', 'freq'], `Two letters were enough. The mathematician learned a lesson, and will come back with better mathematics.

**Method.** [[affine]]: a [[congruences|congruence]] with two unknowns needs two equations.`);
  E(2, 'The signal towers', 'Pairs of digits, none greater than 5.', 'polybius', { key: 'TOWER' }, 'MERCHANT FLEET SAILS AT NOON ESCORT TURNS BACK AT THE CAPE THE CAPTAIN OF THE THIRD SHIP IS ONE OF OURS HE WILL LAG BEHIND IN THE FOG', `**File 1920/09. Ragusa.** Two watchtowers exchange flag signals at dusk. The observer counts: always two numbers, one to five each. *The square starts with the word for the building*, says a bribed guard.`, ['5 × 5: a square with 25 fields.', 'The building is a tower.', 'Polybius square with keyword TOWER.'], ['cipher:polybius', 'freq'], `The third ship “lagged” in the fog, and found itself among three police cutters.

**Method.** The [[polybius]] square with a keyword is still a simple substitution: replace each pair by a letter, and frequency analysis works.`);
  Q(2, 'What are we looking at?', 'You are not asked to read it, only to understand it.', `**File 1921/03. Vienna.** Your successor on the night shift has put the note beside it: *English, probably. Tried simple substitution for two hours. No result.*

Do not solve it. Determine the **length of the key**. Look at the repeats and at the index of coincidence.`, g(CA.enc('vigenere', 'THE AGENT AND THE BANKER HAVE MET IN THE GARDEN AND THE BANKER HAS TOLD THE AGENT THAT THE MONEY FOR THE PRINTING PRESS WILL ARRIVE WITH THE NEXT TRAIN FROM THE NORTH THE AGENT AND THE BANKER WILL MEET IN THE GARDEN AGAIN WHEN THE MONEY FOR THE PRESS HAS ARRIVED', { key: 'SALZBURG' })), ['8', 'EIGHT'], 'How long is the key?', ['The letter chart is flatter than English. So more than one alphabet.', 'Look for repeated groups and measure the distances. Find a common factor.', 'Test each key length by the average IC of its columns: at the correct length it jumps to about 0.067. (Multiples also fit: take the smallest.)'], ['kasiski', 'ic', 'freq', 'ident'], `Eight. The night shift had looked for one alphabet; there were eight.

**Method.** *Identifying comes before solving.* [[kasiski]] and [[key-length]] tell you what you have in front of you.`);

  /* ---------- Level 3 ---------- */
  E(3, 'The banker in the garden', 'Now read it: a new message, the same people.', 'vigenere', { key: 'SCHNITZLER' }, 'THE PRINTING PRESS STANDS IN THE CELLAR OF THE THEATRE AND RUNS ONLY DURING THE PERFORMANCE BECAUSE THE MUSIC COVERS THE NOISE THE PAPER COMES FROM THE MILL AT THE RIVER AND THE PLATES WERE CUT BY THE SAME MAN WHO MADE THE LAST SERIES IF THE POLICE ASK ABOUT THE LIGHT IN THE CELLAR SAY THAT THE CARPENTER IS REPAIRING THE STAGE', `**File 1921/05. Vienna.** Counterfeit banknotes flood the city. The banker writes longer than before. You know the family of the cipher but neither the length nor the key.`, ['First the length: repeats and column IC.', 'The length is 10. Now each tenth letter is a Caesar cipher. Look for the shift in each column.', 'The key is a Viennese playwright of the time. It starts with SCH.'], ['ic', 'kasiski', 'freq:vig', 'cipher:vigenere', 'jobtool:vigenere'], `The press ran during Act Two. The orchestra was not told why the police sat in the front row.

**Method.** [[vigenere]] = [[key-length|key length]] + *n* Caesar ciphers. What was for 300 years *le chiffre indéchiffrable* takes an afternoon.`);
  E(3, 'The duty officer’s greeting', 'Every message begins with the same politeness.', 'vigenere', { key: 'MERIDIAN' }, 'TO THE DIRECTOR OF THE NORTHERN BRANCH SEND THE SURVEYOR TO TALLINN AT ONCE', `**File 1924/02. Riga.** Too short for statistics: 62 letters. But all the captured older messages begin *TO THE DIRECTOR OF*.

Creatures of habit are a gift.`, ['Assume that this message begins just so.', 'Crib dragging: subtract the known text from the ciphertext at position 0.', 'The result is the key, repeating: MERIDIAN…'], ['crib', 'cipher:vigenere'], `*The surveyor* travels to Tallinn, and you too.

**Method.** A [[cribs|crib]] replaces length. At Bletchley Park this principle is going to decide everything.`);
  E(3, 'The message is the key', 'It looks like Vigenère, but there is no period.', 'autokey', { key: 'FJORD' }, 'THE SURVEYOR HAS MEASURED THE HARBOUR AND THE DEPTH OF THE CHANNEL HIS MAP SHOWS A SECOND ENTRANCE', `**File 1924/06. Tallinn.** The IC is low, but *no* key length raises it. The surveyor’s room held a Norwegian phrase book, with one word of five letters underlined: the word for a narrow arm of the sea.`, ['No period: the key does not repeat. What could extend it?', 'The message itself. That is an autokey cipher; you need only the starter word.', 'The starter word is FJORD.'], ['ic', 'cipher:autokey'], `A second entrance, not shown on any chart. Somebody wants to reach the harbour unseen.

**Method.** The [[autokey]] is Vigenère’s *true* invention and is stronger than the cipher that bears his name. A guessable starter word ruins it nevertheless.`);
  E(3, 'Pairs', 'No J, an even number, never two equal letters in a pair.', 'playfair', { key: 'LIGHTHOUSE' }, 'THE SUBMARINE CABLE COMES ASHORE BELOW THE OLD LIGHTHOUSE CUT IT ON THE NIGHT OF THE NEW MOON AND WAIT FOR OUR SIGNAL', `**File 1927/01. Helsinki.** The surveyor’s last telegram. Observe it carefully before beginning: which letter is missing? What strikes you if you split it into pairs?

He lodged with the widow of a **lighthouse** keeper and wrote his address in the front of every notebook.`, ['25 letters and pairs: Playfair.', 'Which word could he always remember?', 'Keyword LIGHTHOUSE.'], ['ident', 'cipher:playfair', 'jobtool:playfair'], `The cable was guarded. No one came: a warning had arrived first. *There is a leak in our own office*, you write. Adler had written the same in 1914.

**Method.** [[playfair]] encrypts pairs. 26 letters become some 600 pairs, and frequency analysis needs far longer texts.`);
  E(3, 'Belt and braces', 'Two methods, one after another.', 'columnar', { key: 'COPENHAGEN' }, CA.enc('caesar', 'THE LEAK SITS IN THE REGISTRY HE COPIES THE FILES AT NIGHT AND BRINGS THEM BACK BEFORE THE CLEANERS COME', { shift: 6 }), `**File 1929/10. Copenhagen.** From a well-meaning informant, who writes: *I have encrypted twice for safety. First like the Roman, by six. Then in columns, under the name of the city in which I am sitting.*

A security-minded friend can be a trial.`, ['Take off the last layer first.', 'Columnar transposition with COPENHAGEN. The result is not yet readable, but note its letter frequencies.', 'Then Caesar with shift 6. Copy the intermediate result.'], ['cipher:columnar', 'cipher:caesar', 'freq'], `The registry. For fifteen years someone had been copying your files.

**Method.** Layers of substitution and transposition are the right *idea*: [[i-sub-trans|confusion and diffusion]]. But two weak layers with known keys remain weak.`, { ans: ['THE LEAK SITS IN THE REGISTRY HE COPIES THE FILES AT NIGHT AND BRINGS THEM BACK BEFORE THE CLEANERS COME'], sol2: ['caesar', { shift: 6 }] });
  E(3, 'Minus instead of plus', 'The same machine for encryption and decryption.', 'beaufort', { key: 'ADMIRALTY' }, 'THE REGISTRAR RECEIVES HIS ORDERS THROUGH THE SHIPPING FORECAST ON THE WIRELESS EVERY SECOND THURSDAY LISTEN FOR THE WORDS VARIABLE LATER GOOD', `**File 1930/03. London.** The registrar’s superior is an ex-naval officer. The IC says: polyalphabetic, period 9. But Vigenère with the expected key **ADMIRALTY** gives nonsense.`, ['The key is right. The *direction* is not.', 'In the Royal Navy they used $C = K - P$.', 'Beaufort with the key ADMIRALTY.'], ['cipher:beaufort', 'cipher:vigenere', 'ic'], `*Variable, later good.* A million people hear the shipping forecast, and one of them receives orders.

**Method.** The [[beaufort]] cipher is its own inverse. Who tests only one variant misses the solution right next to it.`);
  Q(3, 'The same page twice', 'Two clerks tore off the same sheet.', `**File 1933/06. London.** HALCYON now uses one-time pads: unbreakable. On this day, though, two messages carry the *same page number*. You suspect that the first starts with **THE REGISTRAR**.

For every position: $C_1-C_2=P_1-P_2$. The key falls out. If you know part of one, you have the same part of the other.`, `Page 118:  ${g(CA.enc('vigenere', 'THE REGISTRAR HAS BEEN ARRESTED', { key: 'QZKVMXWPLRTJCBDFGHYNSAOUEKM' }))}\nPage 118:  ${g(CA.enc('vigenere', 'BURN EVERYTHING BEFORE SUNSET', { key: 'QZKVMXWPLRTJCBDFGHYNSAOUEKM' }))}`, ['BURN EVERYTHING', 'BURN EVERYTHING BEFORE SUNSET', 'BURN EVERYTHIN'], 'How does the *second* message begin? (12 letters or more.)', ['Work out the key for the first 12 letters: ciphertext 1 minus THEREGISTRAR…', 'Put ciphertext 1 into the crib tool with the crib THEREGISTRAR at position 0. The result is a piece of the pad.', 'Use this piece as the key for a Vigenère decryption of ciphertext 2: BURNEVERYTH…, and the rest can be guessed.'], ['crib', 'cipher:vigenere'], `They burned nearly everything. A stove door had jammed; behind it you found half a notebook with a drawing: wheels with 26 contacts.

**Method.** The [[otp|one-time pad]] is perfect *once*. The [[venona|Venona]] project lived on such duplicates.`, { check: 'otp' });
  E(3, 'Two squares and a number', 'Numbers between 22 and 110.', 'nihilist', { key: 'NOTEBOOK', key2: 'WHEEL' }, 'THE MACHINE HAS THREE WHEELS AND TURNS ONE STEP WITH EVERY LETTER WE HAVE ORDERED TWELVE FROM BERLIN', `**File 1934/02. Warsaw.** From the rescued half of the notebook: numbers, and on the inside cover *Square: NOTEBOOK. Add: WHEEL.* It cannot always be this difficult.`, ['A square with a keyword turns letters into two-digit numbers.', 'Then a second word, also as numbers, is added repeatedly.', 'Nihilist with square NOTEBOOK and additive key WHEEL.'], ['cipher:nihilist', 'ident'], `Twelve machines from Berlin. A colleague in Warsaw goes pale when you say it, and closes the door.

**Method.** The [[nihilist]] cipher is Polybius plus Vigenère. Because it adds *without* carry between columns, the size of the numbers gives away the key.`);

  /* ---------- Level 4 ---------- */
  Q(4, 'Twelve machines from Berlin', 'You have the wheels, the plugs and one phrase. Three letters are missing.', `**File 1934/09. Warsaw.** HALCYON uses commercial surplus with a military plugboard. From a bribed mechanic: rotors **II, I, III**, reflector **B**, rings **AAA**. The plugs change, and the starting position too.

But every message begins with **WEATHERREPORTFORTHESTRAITS**.

Let the [[bombe]] find the starting position.`, CA.group(CA.enigmaRun({ rotors: ['II', 'I', 'III'], reflector: 'B', rings: 'AAA', pos: 'LAW', plugs: 'AR GK OX' }, 'WEATHERREPORTFORTHESTRAITSXCALMXHANDOVERATMIDNIGHT')), ['LAW'], 'What are the three window letters at the start?', ['Copy the first 20 or so letters of the ciphertext into the Bombe, the same number of letters of the crib above it.', 'Set the rotor order II I III and reflector B, then run it.', 'Among the stops, one gives readable text. It is an ordinary English word.'], ['bombe', 'enigma:full'], `LAW. Someone in a smuggling ring has a sense of humour, and no sense of security: a real word as a setting. The operators at Bletchley called such lazy keys *cillies*.

Set the simulator to the rotors, rings, position LAW and plugs AR GK OX and read on: *calm, handover at midnight*.

**Method.** The [[bombe]] does not test plugs. It tests *contradictions*.`, { enigma: { rotors: ['II', 'I', 'III'], reflector: 'B', rings: 'AAA', pos: 'LAW', plugs: 'AR GK OX' } });
  E(4, 'Six letters that carry far', 'A D F G V X: chosen because they are never confused in Morse.', 'adfgvx', { key: 'STRAITS', key2: 'MIDNIGHT' }, 'HANDOVER AT BUOY 17 AT 2340 BRING 40 CASES AND THE NEW CODE BOOK', `**File 1935/01. Istanbul.** The next message is not from the machine. Only six different letters. An old signaller recognises them at once: *I heard that in 1918, before Amiens.*

From the last message you know where and when. Someone turned both into keys: the *straits* and *midnight*.`, ['ADFGVX: a 6 × 6 square, then a columnar transposition.', 'The square is mixed with the first word, the columns with the second.', 'Square STRAITS, transposition MIDNIGHT. Note that digits occur.'], ['cipher:adfgvx', 'ident'], `Buoy 17, 23:40. Forty cases of machine parts. You are holding the code book in your hands, and it is empty: a decoy.

**Method.** [[adfgvx]] splits letters into halves and scatters those. That is fractionation, the forerunner of [[aes-steps|modern diffusion]].`);
  Q(4, 'The matrix', 'The mathematician from Göttingen is back.', `**File 1936/04. Prague.** *This time it is linear algebra*, reads his note. *I encrypt pairs with a 2 × 2 matrix modulo 26. There are over 150,000.*

You know that his message begins with **HELP**. So H E → 7, 4 and L P → 11, 15.

Ciphertext begins: **HIAT**. So 7, 8 and 0, 19. From $C=K\\cdot P$ it follows that $K=C\\cdot P^{-1}$.

Find the matrix and read the rest.`, g(CA.enc('hill', 'HELP ME THEY HAVE MY DAUGHTER THE ENGINEER WANTS TO LEAVE HALCYON', { key: '3 3 2 5' })), ['HELP ME THEY HAVE MY DAUGHTER THE ENGINEER WANTS TO LEAVE HALCYON'], 'What does he write?', ['$P=\\begin{pmatrix}7&11\\\\4&15\\end{pmatrix}$ (pairs as columns). Its determinant is $105-44=61\\equiv9$.', '$P^{-1}\\equiv3\\begin{pmatrix}15&-11\\\\-4&7\\end{pmatrix}\\equiv\\begin{pmatrix}19&19\\\\14&21\\end{pmatrix}$. Now calculate $K=\\begin{pmatrix}7&0\\\\8&19\\end{pmatrix}P^{-1}$.', '$K=\\begin{pmatrix}3&3\\\\2&5\\end{pmatrix}$. Enter *3 3 2 5* in the Hill tool.'], ['matrix', 'cipher:hill'], `He had chosen his cipher deliberately so that *you* could break it, and nobody at HALCYON could. A cry for help in the form of a boast.

**Method.** [[hill]] is linear. $n$ known pairs give the key: [[known-plaintext]].`, { sol: ['hill', { key: '3 3 2 5' }] });
  E(4, 'A period of seven', 'The engineer’s own system.', 'bifid', { key: 'DAUGHTER', period: 7 }, 'SHE IS HELD IN A VILLA ABOVE THE LAKE THE GUARDS CHANGE AT SIX THE DOG IS OLD AND SLEEPS BY THE KITCHEN DOOR', `**File 1936/05. Prague.** Now he can write more freely. *Each letter is cut into two and the halves are sorted anew, seven letters at a time. Key: the one I am doing it for.*`, ['Cut in two and re-sorted: fractionation with a period.', 'Bifid, period 7.', 'The keyword is DAUGHTER.'], ['cipher:bifid', 'ident'], `The dog slept. The girl is safe, and the engineer changes sides. He brings with him the plans of a machine nobody has heard about yet: it has *twelve* wheels.

**Method.** [[bifid]] combines the [[polybius|square]] with transposition. The period limits the mixing, and also the errors.`);
  E(4, 'A hundred numbers', 'Every number between 00 and 99, and none too often.', 'homophonic', { key: 'LAKE' }, 'THE TWELVE WHEELED MACHINE IS FOR THE HIGHEST OFFICES ONLY IT DOES NOT PRINT LETTERS BUT HOLES IN PAPER TAPE EVERY LETTER IS FIVE HOLES AND THE MACHINE ADDS A SECOND LETTER TO EVERY ONE', `**File 1938/11. Geneva.** The engineer wrote down what he knew about the twelve-wheel machine, using numbers from a table. Its keyword: *where she was held*. The frequencies are nearly flat.`, ['Flat frequencies with two-digit numbers: homophonic substitution. Frequent letters have several numbers.', 'The table was made with a keyword. Where was the girl held?', 'Above the LAKE. Key: LAKE.'], ['cipher:homophonic', 'ident'], `Five holes and a second letter added to them: that is a [[lorenz|teleprinter cipher machine]]. In 1938 no one in your office believes it.

**Method.** [[homophonic|Homophones]] hide single letters. Pairs and repeated words remain, and a computer finds them.`);
  Q(4, 'Ten seconds of laziness', '1941. The same key, the same text, almost.', `**File 1941/08. A listening station in Kent.** Two teleprinter messages with the same setting. The operator had to repeat, and abbreviated the second time.

Both are given as bytes (one per letter) in hexadecimal, so that you can use the XOR bench. The first starts with **MESSAGE NUMBER**, the second probably with **MESSAGE NR**. The XOR of both is zero as long as the texts agree.

Read the **end** of the first message by sliding.`, (() => { const k = CA.chachaXor ? CA.chachaXor(new Uint8Array(80), CA.hash.sha256([...'tunny'].map(c => c.charCodeAt(0))), Array(12).fill(1)) : [], e = s => hx([...s].map((c, i) => c.charCodeAt(0) ^ k[i])); return e('MESSAGE NUMBER ONE TWO THREE THE BRIDGE IS MINED') + '\n\n' + e('MESSAGE NR ONE TWO THREE THE BRIDGE IS MINED STOP'); })(), ['THE BRIDGE IS MINED', 'BRIDGE IS MINED', 'IS MINED', 'MINED'], 'What is reported? (the last words)', ['XOR both messages. The first 9 bytes are zero: up to there they agree.', 'From byte 9 the second is 4 letters ahead. Guess for the first *NUMBER ONE TWO* at byte 8: the second shows *NR ONE TWO THR*.', 'So the second always tells you 4 letters more. Append them to your guess for the first and continue: *NUMBER ONE TWO THREE THE BRI…*'], ['xor', 'lorenz'], `At every step the second message gave you four letters in advance. In 1941 John Tiltman did just this with 4,000 characters, in ten days, by hand.

**Method.** *Depth*: see [[lorenz-story]] and [[nonces]].`, { check: 'depth' });
  E(4, 'Twice through the columns', 'The field cipher of the resistance.', 'double', { key: 'NIGHTINGALE', key2: 'BERKELEY' }, 'THE BRIDGE FALLS AT DAWN ALL GROUPS WITHDRAW TO THE FOREST THE ENGINEER HAS KEPT HIS WORD', `**File 1944/06. A farm in the Jura.** The last agent radio of the war. She uses double transposition with two words from a song: *A **NIGHTINGALE** sang in **BERKELEY** Square*.

All over Europe agents had to remember a poem as their key. If someone was caught, the poem was lost with them.`, ['Normal letter frequencies, but no single transposition gives sense.', 'Two transpositions, two keywords.', 'First key NIGHTINGALE, second BERKELEY.'], ['cipher:double', 'freq'], `The bridge fell at dawn. The engineer was still in the control room.

HALCYON was considered finished. In 1945 the file was closed.

**Method.** [[double|Double transposition]] was among the best hand ciphers. Leo Marks of the British SOE replaced poem keys with ones printed on silk, because poems can be guessed.`);
  E(4, 'Flat as a lake', 'Every letter equally frequent, no period. Patience.', 'chaocipher', { key: 'HXUCZVAMDSLKPEFJRIGTWOBNYQ', key2: 'PTLNBQDEOYSFAVZKGJRIHWXUMC' }, 'WELL DONE IS BETTER THAN WELL SAID', `**File 1953/02. New York.** In the engineer’s effects lies a cigar box with two discs. *Chaocipher* is on the lid. Beside it both alphabets, in their starting positions, and one line.

Left (cipher): ‹HXUCZVAMDSLKPEFJRIGTWOBNYQ›
Right (plain): ‹PTLNBQDEOYSFAVZKGJRIHWXUMC›`, ['The alphabets change after *each* letter.', 'You need no analysis, only the correct machine. Both alphabets are given.', 'Enter the two alphabets in the Chaocipher tool and decrypt.'], ['cipher:chaocipher', 'ident'], `A sentence of Benjamin Franklin’s. It is the test message John Byrne actually used for his *Chaocipher*. The real invention was kept secret for 90 years and disclosed in 2010.

**Method.** [[chaocipher]]: the state changes with every letter. This idea returns in every modern stream cipher.`);

  /* ---------- Level 5 ---------- */
  Q(5, 'The kingfisher wakes', '1986. A mailbox computer, and a modulus that is too small.', `**File 1986/04. Hamburg.** After forty years the name reappears, in a bulletin-board system. This time with a public key:

$$n=10403,\\quad e=7,\\quad c=${CA.nt.pow(1986, 7, 10403)}$$

The number is a door code. *RSA is unbreakable*, says the user. With *this* modulus?`, `n = 10403   e = 7   c = ${CA.nt.pow(1986, 7, 10403)}`, ['1986'], 'Which number was encrypted?', ['10403 is near $102^2=10404$. That is a gift.', '$10403=102^2-1^2=(102-1)(102+1)$.', '$p=101,\\ q=103,\\ \\varphi=10200$. Find $d$ with $7d\\equiv1\\pmod{10200}$, then $c^d\\bmod n$.', '$d=8743$.'], ['factor', 'euclid:ext', 'calc'], `Primes next to each other: Fermat’s factoring method finds them at the first step. HALCYON is back, and has a grandson who programs.

**Method.** [[rsa]] needs large *and* independently chosen primes.`, { fix: 1 });
  Q(5, 'Three birthday cards', 'One message, three recipients, e = 3.', `**File 1991/12. Prague.** The grandson sends the *same* number to three partners. Each has a modulus of their own, all have $e=3$, no padding:

| n | c |
| 377 | ${CA.nt.pow(102, 3, 377)} |
| 391 | ${CA.nt.pow(102, 3, 391)} |
| 589 | ${CA.nt.pow(102, 3, 589)} |

By the [[crt|Chinese remainder theorem]] these are the remainders of *one* number: $m^3=1{,}061{,}208$. (The product of the moduli is 86,822,723, so nothing was cut off.)`, `n1 = 377   c1 = ${CA.nt.pow(102, 3, 377)}\nn2 = 391   c2 = ${CA.nt.pow(102, 3, 391)}\nn3 = 589   c3 = ${CA.nt.pow(102, 3, 589)}`, ['102'], 'What is m?', ['$m^3$ is known as an *ordinary* whole number. No modulus is involved any more.', 'Which operation undoes cubing?', 'The modular calculator shows the ordinary cube root of 1061208.'], ['calc', 'crt'], `102: a locker number at the main railway station. In it lay floppy disks.

**Method.** Håstad’s attack. The remedy is random padding (OAEP), so that the same message is never encrypted twice in the same way.`, { fix: 1 });
  Q(5, 'The penguin on the floppy', 'You cannot decrypt a single block, and still see everything.', `**File 1996/03. Prague.** An encrypted customer file, 16-byte blocks, no key. Each line is one record: *name block*, then *department block*.

Which mode was used, in three letters? And consider: which customers work in the same department?`, (() => { const k = [...'halcyon-1996-key'].map(c => c.charCodeAt(0)), b = s => hx(CA.aes.enc([...s.padEnd(16)].map(c => c.charCodeAt(0)), k)); return ['Adamec', 'Benes', 'Cerny', 'Dvorak', 'Fiala'].map((n, i) => b(n) + '  ' + b(['Finance', 'Transport', 'Finance', 'Finance', 'Transport'][i])).join('\n'); })(), ['ECB'], 'Which mode?', ['Look at the second column. What strikes you?', 'Equal plaintext blocks give equal ciphertext blocks.', 'Electronic codebook.'], ['ecb', 'modes'], `Records 1, 3 and 4 share a department, and so do 2 and 5. Not one bit was decrypted, and yet you have an organisation chart.

**Method.** [[modes|ECB]] encrypts *content*, but not *equality*.`, { check: 'ecb' });
  Q(5, 'The random number that was not', 'Two signatures. One lazy programmer.', `**File 2003/07. Tallinn.** HALCYON’s online shop signs orders. Two signatures have the *same* value $r$:

$$q=107,\\quad r=42,\\quad h_1=15,\\ s_1=${(() => { const q = 107, k = 31, d = 58, r = 42; return ((15 + d * r) * Number(CA.nt.inv(k, q))) % q; })()},\\quad h_2=88,\\ s_2=${(() => { const q = 107, k = 31, d = 58, r = 42; return ((88 + d * r) * Number(CA.nt.inv(k, q))) % q; })()}$$

with $s=k^{-1}(h+dr)\\bmod q$. Calculate first $k$, then the private key $d$.`, (() => { const q = 107, k = 31, d = 58, r = 42, s = h => ((h + d * r) * Number(CA.nt.inv(k, q))) % q; return `q = 107   r = 42\nh1 = 15   s1 = ${s(15)}\nh2 = 88   s2 = ${s(88)}`; })(), ['58'], 'What is the private key d?', ['Equal $r$ means equal $k$. Subtract both equations: $s_1-s_2\\equiv k^{-1}(h_1-h_2)$.', '$k\\equiv(h_1-h_2)(s_1-s_2)^{-1}\\pmod{107}$. The calculator gives you the inverse. You should get 31.', '$d\\equiv(s_1k-h_1)\\,r^{-1}\\pmod{107}$.'], ['calc', 'nonce'], `With the private key you can sign as HALCYON. A judge permits you to *listen* only. You keep to it.

**Method.** The same slip opened the PlayStation 3 in 2010: [[signatures]].`, { check: 'ecdsa' });
  Q(5, 'Two of three', 'The master key was divided among three siblings.', `**File 2009/09. Trieste.** The grandson has died. His key was split by [[shamir|Shamir’s method]], 2 of 3, modulo 251. The three siblings do not speak to each other. You have two shares:

$$(1,\\,${(142 + 77) % 251}),\\qquad(3,\\,${(142 + 77 * 3) % 251})$$

The secret is $f(0)$ of a straight line $f(x)=a_0+a_1x$.`, `modulus 251\nshare 1: (1, ${(142 + 77) % 251})\nshare 3: (3, ${(142 + 77 * 3) % 251})`, ['142'], 'What is the secret?', ['Slope: $a_1=(y_3-y_1)\\cdot2^{-1}\\bmod251$. The inverse of 2 is 126.', '$a_0=y_1-a_1$.', '$a_1=77$.'], ['calc', 'shamir'], `142 was not a password, it was a page number in a ledger that has lain in an archive since 1911. *Your* archive. The registrar’s registry.

**Method.** One share would have revealed *nothing*: every value of $f(0)$ would have stayed equally possible.`, { check: 'shamir' });
  Q(5, 'The voucher', 'You do not know the secret, and still produce a valid signature.', `**File 2014/05. London.** You are commissioned by a payment service to test *its own* interface (authorised, in writing, on a copy). It calculates ‹SHA-256(secret ‖ request)›.

You have one valid signature, and can append something without knowing the secret. Which two-word property of SHA-256 makes it possible? And what is the correct construction called?`, 'request = item=book&qty=1\ntag     = SHA-256(secret || request)\nforged  = SHA-256 continued from tag over "&qty=500"', ['HMAC'], 'Which construction should they use? (Four letters.)', ['The property is *length extension*: the hash value *is* the internal state.', 'The remedy hashes twice, with the key inside and outside.', 'H M A C.'], ['extend', 'hmac'], `The service repaired it in an afternoon. Your report found something else as well: a customer by the name of **ALCEDO**. That is the scientific name for the kingfisher.

**Method.** [[sha2|Length extension]] and [[hmac]]. Tests like this belong only on systems whose owner has given permission.`);
  Q(5, 'Whose public key?', 'Diffie–Hellman with small numbers and a discrete logarithm.', `**File 2019/02. Lisbon.** ALCEDO negotiates keys on an old industrial controller, with $p=467,\\ g=2$. You have a warrant and a recording:

$$A=2^a\\equiv${CA.nt.pow(2, 228, 467)},\\qquad B=2^b\\equiv${CA.nt.pow(2, 57, 467)}\\pmod{467}$$

$p$ is so small that you can find $a$ or $b$ by trying. What is the shared key $g^{ab}$?`, `p = 467   g = 2\nA = ${CA.nt.pow(2, 228, 467)}\nB = ${CA.nt.pow(2, 57, 467)}`, [String(CA.nt.pow(2, 228 * 57, 467))], 'What is the shared secret?', ['Find $b$ with $2^b\\equiv B$. The modular calculator computes powers; the exponent is below 60.', '$b=57$.', 'The key is $A^{57}\\bmod467$.'], ['calc', 'dh'], `In the encrypted channel ALCEDO says only one sentence: *Record everything. In fifteen years we shall read it.*

**Method.** The [[diffie-hellman]] exchange is as strong as its group. 9 bits are a toy. And: *harvest now, decrypt later* is a strategy that both sides know.`, { check: 'dh' });
  Q(5, 'Fifteen years', 'The last file. It concerns your own archive.', `**File 2026/12. Vienna.** The ministry asks: the HALCYON files have to stay secret for another **25** years. The changeover to post-quantum methods is going to take **6** years. The advisers’ estimate for a machine that breaks RSA-2048 is **15** years.

By how many years is [[threats|Mosca’s inequality]] violated? And which NIST standard for key exchange do you recommend?`, 'x = 25   y = 6   z = 15', ['16 ML-KEM', '16 MLKEM', '16 FIPS 203', '16', 'ML-KEM 16', '16 YEARS'], 'By how many years is x + y greater than z?', ['$x+y=31$.', '$31-15$.', '16. And the standard is ML-KEM (FIPS 203).'], ['mosca', 'sizes'], `Sixteen years too late, even if you begin today. You recommend ML-KEM together with X25519, and that the file of 1911 be read once more *before* it is encrypted.

On page 142 of the ledger, in Adler’s handwriting, is a card with a shift of three. *Welcome to the office. A.* He had founded HALCYON himself: to see who would find him.

**You have completed the campaign.** Next: the [[escape|escape room]] and the [[exam|final examination]].`);
})();
