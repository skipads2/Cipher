/* Escape-room cases. Each step is solved from evidence on the page; sol lets the tests check every lock. All people and places are invented. */
(function () {
  const hx = b => [...b].map(x => x.toString(16).padStart(2, '0')).join(''), u8 = s => [...s].map(c => c.charCodeAt(0)), g = CA.group;
  const E = (id, k, pt) => ({ ct: CA.ciphers[id].out ? CA.enc(id, pt, k) : g(CA.enc(id, pt, k)), ans: [pt], sol: [id, k] });
  const K = (id, pt) => ({ ct: CA.codes[id].enc(pt), ans: [pt], code: id });

  CA.cases.push({ id: 'night-train', title: 'The night train to Trieste', diff: 'Introductory', setting: 'A sleeping car, November 1923', xp: 200, blurb: 'The man in cabin seven boarded in Paris. In the morning his bed is untouched and the window is locked from inside.',
    intro: `You are the relief telegraphist on the night express. Snow lies on the line beyond Ljubljana, and the train has stopped.

The passenger in **cabin seven** has gone. The *conductor*, a tall man who knows all the timetables by heart, was last seen at midnight. A friendly **doctor** from cabin two brings you coffee and offers his help. He boarded in Paris, he says, and has slept all night.

On the pillow in cabin seven is a slip of paper.`,
    steps: [
      { title: 'The slip on the pillow', text: 'On the back somebody has written the number of the cabin and drawn a circle round it three times.', ...E('caesar', { shift: 7 }, 'LOOK UNDER THE LAMP IN THE DINING CAR'), ask: 'What does the slip say?', hints: ['One word stands out in the alphabet: every letter moved by the same distance.', 'The circled number is not only the cabin.', 'Caesar with shift 7.'], tools: ['cipher:caesar', 'brute'], after: 'Under the lamp in the dining car a menu has been wedged. The doctor laughs: *Who orders cheese before apples?*' },
      { title: 'The menu', text: 'Eight courses, written in an elegant hand. The kitchen says that nothing of the kind was served.', ct: 'Soup of leeks\nAsparagus in butter\nLobster, cold\nOmelette with herbs\nNougat\nCheese from the Jura\nApples\nRolls and coffee', ans: ['SALON CAR'], ask: 'Where does the menu send you?', hints: ['Nobody eats in this order. The order must serve a different purpose.', 'Read down, not across.', 'First letters.'], tools: ['nullc'], after: 'In the salon car stands a piano, closed. On the stand is an opera score: **VERDI**, *Un ballo in maschera*. A masked ball. Between the pages is a strip of paper.' },
      { title: 'The strip in the score', text: 'Letters without sense, but E, S and N are as frequent as they should be. The composer’s name on the cover is underlined, and each letter has a small number over it.', ...E('columnar', { key: 'VERDI' }, 'THE MAN IN CABIN SEVEN WAS NEVER A PASSENGER HE IS THE CONDUCTOR'), ask: 'What does the strip say?', hints: ['Normal frequencies: the letters are only in the wrong order.', 'Numbers over the letters of a word: that is how you order columns.', 'Columnar transposition with VERDI.'], tools: ['cipher:columnar', 'freq'], after: 'Two people have disappeared, and they are one and the same. The conductor had taken cabin seven for himself under a false name. The doctor goes strangely quiet.\n\nIn the conductor’s locker hangs his uniform jacket. In its pocket is a longer note.' },
      { title: 'The jacket', text: 'The letters are more evenly distributed than before. On the jacket’s collar is embroidered what he *is*. And that, says the strip, is the whole secret.', ...E('vigenere', { key: 'CONDUCTOR' }, 'THE DIAMONDS THEY TALK ABOUT ARE A STORY THE REAL CARGO IS A LIST OF SIX NAMES SEWN INTO THE MAIL SACK FOR TRIESTE ONE OF THEM IS ON THIS TRAIN'), ask: 'What is the note about?', hints: ['A flat chart: more than one alphabet. So a repeating keyword.', 'The key is his occupation. Nine letters.', 'Vigenère with CONDUCTOR.'], tools: ['cipher:vigenere', 'kasiski', 'ic'], after: 'You cut open the lining of the mail sack.' },
      { title: 'Six names', text: 'Six names, each with a number. None of these people is on the passenger list. The names are obviously false. So what matters is not *who* they are.', ct: 'Adler      2\nMoreau     2\nBecker     3\nLutz       3\nOrlov      1\nBerger     3', ans: ['DOCTOR', 'THE DOCTOR'], ask: 'Who is the traitor on the train?', hints: ['Six names, six numbers, one word with six letters.', 'The number tells you which letter of the name to take.', 'A-D-ler: D. M-O-reau: O.'], tools: ['nullc'], after: 'D, O, C, T, O, R. When you turn round, the coffee cup is standing on the table, untouched. You had not drunk any. That was a good thing.' }
    ],
    end: `The doctor is arrested in the luggage van. The conductor climbs down from the roof of the salon car, stiff with cold. He had been following the man since Paris and could trust nobody on the train: not even you, until you had solved the notes.

The one flaw in the doctor’s story was there from the start. He had *slept all night*, he said, and yet knew that the conductor had last been seen at midnight.`,
    taught: `- [[caesar]]: the key is the number that lies about openly
- [[acrostics]]: unnatural order betrays a hidden purpose
- [[columnar]]: normal letter frequencies mean transposition
- [[vigenere]]: an evened-out chart means many alphabets
- [[null-ciphers]]: names as a container` });

  const en = { rotors: ['I', 'II', 'III'], reflector: 'B', rings: 'AAA', pos: 'FOG', plugs: 'GS KR' };
  CA.cases.push({ id: 'grey-skerry', title: 'The lamp on Grey Skerry', diff: 'Intermediate', setting: 'A lighthouse in the North Sea, March 1941', xp: 300, blurb: 'The light still burns, but the keeper does not answer. And ships that obey the light are safe, while those that ignore it are not.',
    intro: `The Admiralty suspects the keeper of Grey Skerry, **Magnus Isbister**, of signalling to the enemy. You land at dusk with orders to find proof.

The door is open. There is a dog’s bowl, but no dog. The stove is still warm. The lamp is turning, as it should. The logbook lies open at today’s date.`,
    steps: [
      { title: 'The logbook', text: 'All entries are in neat English: wind, visibility, ships. Only the last is different.', ...K('morse', 'COUNT THE LAMP NOT THE WAVES'), ask: 'What did he write?', hints: ['A lighthouse keeper’s second mother tongue.', 'Short and long.', 'Morse.'], tools: ['code:morse', 'morsekey'], after: 'You sit down on the stairs and count. The lamp’s flashes are *not* all of the same length.' },
      { title: 'The lamp', text: 'You write *a* for each short flash and *b* for each long one. After every fifth there is a slightly longer pause. There are only two kinds of flash, always five together.', ct: CA.codes.bacon.enc('LOOK IN THE FOGHORN'), ans: ['LOOK IN THE FOGHORN'], code: 'bacon', ask: 'What does the lamp say?', hints: ['Two signs, groups of five: 2⁵ = 32 possibilities, enough for an alphabet.', 'Francis Bacon proposed this in 1605, with two typefaces.', 'Bacon’s cipher, a and b.'], tools: ['code:bacon', 'bits'], after: 'The foghorn is an iron trumpet the height of a man. Inside it, wrapped in oilcloth, is a card.' },
      { title: 'The card in the foghorn', text: 'Pairs of letters. There is no J, and nowhere are two equal letters in one pair. At the bottom he has written: *If you know where you are standing, you know the key.*', ...E('playfair', { key: 'GREYSKERRY' }, 'THEY COME FOR FUEL ON MOONLESS NIGHTS THEIR MACHINE IS HIDDEN IN THE CISTERN'), ask: 'What does the card say?', hints: ['Pairs, no J: Playfair.', 'Where are you standing?', 'Keyword GREYSKERRY.'], tools: ['cipher:playfair', 'ident'], after: 'In the cistern, on a ledge above the water, stands a wooden box. In it is a typewriter with lamps instead of paper. *Enigma.* Is he guilty after all?' },
      { title: 'The box in the cistern', text: 'A setting sheet is glued inside the lid: rotors **I II III**, reflector **B**, rings **AAA**, plugs **GS KR**. The starting position has been torn off. What is left: *…as you hear it when you see nothing.* Three letters.\n\nBeside it is the last message received.', ct: CA.group(CA.enigmaRun(en, 'WE KNOW THE KEEPER GIVES US FALSE DEPTHS X THREE BOATS ARE LOST X WE COME AT DAWN TO SILENCE HIM')), enigma: en, ans: ['WE KNOW THE KEEPER GIVES US FALSE DEPTHS X THREE BOATS ARE LOST X WE COME AT DAWN TO SILENCE HIM'], ask: 'What does the enemy write?', hints: ['What do you *hear* at a lighthouse when you *see* nothing?', 'The horn sounds in … Three letters, one for each window.', 'Position FOG. Enter all the settings in the simulator and paste the message.'], tools: ['enigma:full'], after: 'Isbister is not a traitor. For two years he has been selling the enemy *false* soundings, and three submarines lie on the rocks because of them. He could not tell the Admiralty, because he did not know who there was listening.\n\nIt is four in the morning. Dawn is at six.' },
      { title: 'Chalk on the boathouse door', text: 'You have to find him before they do. On the inside of the door, at the height of a man, are chalk marks: groups of strokes, never more than five.', ct: CA.codes.tap.enc('UNDER THE UPTURNED BOAT WITH THE DOG'), ans: ['UNDER THE UPTURNED BOAT WITH THE DOG'], code: 'tap', ask: 'Where is he?', hints: ['Pairs of strokes, each from 1 to 5.', 'A 5 × 5 square, first the row, then the column.', 'Tap code. (K is written as C.)'], tools: ['code:tap', 'cipher:polybius'], after: 'The dog hears you first.' }
    ],
    end: `At six a rubber boat with four men comes ashore. The Royal Navy, summoned with the lamp in *clear* Morse, is waiting for them.

You had come to find proof of his guilt. All the evidence was genuine: the signals, the machine, the enemy’s messages. Only the *conclusion* was wrong. A decipherment tells you what was written, not what it means.

Magnus Isbister received a medal that he was not permitted to show anyone. The dog’s name was Bacon.`,
    taught: `- [[morsekey]] and [[bacon]]: two signs are enough for everything
- [[playfair]]: recognised by pairs, missing J, no doubled letters
- [[enigma-keyspace]]: the setting is the secret, not the machine
- [[tap-code]]: a [[polybius]] square with the hand` });

  CA.cases.push({ id: 'herbal', title: 'The abbot’s herbal', diff: 'Intermediate', setting: 'A monastery in the Alps, December 1587', xp: 300, blurb: 'The abbot is dead, says the prior. The abbot’s book of plants says something else.',
    intro: `The bishop has sent you to Sankt Gallus on the Rock. Abbot **Anselm** died three days ago, says Prior **Ruprecht**. The coffin is already closed, *because of the smell*. It is minus ten degrees.

You are shown the abbot’s cell. A bed, a cross, and a herbal in his own hand. A novice whispers: *He said that whoever could read it should read it.*`,
    steps: [
      { title: 'The margin of the first page', text: 'A beautiful script, but no Latin. Above it is the verse *The last shall be first* (Matthew 20:16).', ...E('atbash', {}, 'SEEK THE HERB THAT CASTS NO SHADOW'), ask: 'What is written in the margin?', hints: ['Take the verse as an instruction.', 'The last letter becomes the first.', 'Atbash.'], tools: ['cipher:atbash', 'freq'], after: 'You turn the pages. Each plant is painted with great accuracy, and each has a shadow. Or not?' },
      { title: 'Eight plants', text: 'The abbot noted for each when and by what light he drew it. One of these notes cannot be true of a drawing *with* a shadow.\n\n| Plant | Note |\n| Sage | at the third hour, sun in the east |\n| Rue | at the sixth hour, sun high, shadow short |\n| Wolfsbane | by candle, shadow on the wall |\n| Fennel | at the ninth hour, shadow long |\n| Mandrake | from memory, with closed eyes |\n| Henbane | by full moon, shadow pale |\n| Lovage | at vespers, shadow to the east |\n| Vervain | at the first hour, shadow to the west |', ans: ['MANDRAKE', 'THE MANDRAKE'], ask: 'Which plant casts no shadow?', hints: ['A shadow needs light *and* an object.', 'Seven were in front of him. One was not.', 'Whoever draws from memory sees no shadow.'], tools: ['pattern'], after: 'On the page with the mandrake lies a pressed leaf. Beneath it is a line of tiny letters and a drawing of stairs, each step one higher than the last.' },
      { title: 'The stairs', text: 'The first letter stands on the ground, the second on step one, the third on step two…', ...E('trithemius', {}, 'THE PRIOR SELLS OUR LETTERS TO THE DUKE LOOK BEHIND THE STOVE IN HIS CELL'), ask: 'What do the stairs say?', hints: ['Every letter goes one step further than the one before.', 'Shift 0, 1, 2, 3 … There was an abbot who published this in 1518.', 'Trithemius.'], tools: ['cipher:trithemius'], after: 'Trithemius was an abbot too. While the prior sings vespers, you put your hand behind his stove.' },
      { title: 'Behind the stove', text: 'A letter in numbers, all with two digits. Beside it is a table that has been torn out, except for its heading: *for the hand of the* **PRIOR**.', ...E('homophonic', { key: 'PRIOR' }, 'THE ABBOT KNOWS SEND THE PHYSICIAN WITH THE CUP BEFORE THE FEAST OF SAINT LUCY'), ask: 'What did the prior write to the duke?', hints: ['Numbers from 00 to 99, no frequent ones: several signs for each letter.', 'The table is mixed with a keyword. It is in the heading.', 'Homophonic, key PRIOR.'], tools: ['cipher:homophonic', 'ident'], after: 'Saint Lucy is on 13 December. The abbot died on the 12th. Poison, then.\n\nBut why did the abbot write all this down, *before* he died?' },
      { title: 'The last page', text: 'The abbot’s last lines. The letters are flat, and a pattern repeats. You recall the plant that casts no shadow: *drawn with closed eyes*.', ...E('vigenere', { key: 'MANDRAKE' }, 'I HAVE DRUNK NOTHING THE COFFIN HOLDS STONES AND THE CUP STANDS UNDER THE ALTAR GIVE IT TO THE BISHOP AND LET THE PRIOR TASTE IT FIRST'), ask: 'What does the abbot say?', hints: ['Several alphabets with a repeating keyword.', 'The word is in the book. You have already found it.', 'Vigenère with MANDRAKE.'], tools: ['cipher:vigenere', 'kasiski', 'ic'], after: 'You go down into the crypt and lift the lid. Stones.' }
    ],
    end: `At high mass you put the cup in front of the prior. He looks at it for a long time. Then he confesses.

At the back of the church a monk with his hood pulled down is singing louder than the rest. Mandrake was a narcotic for operations. Anselm had cut himself an antidote from the real poison: an empty coffin.

*Drawn with closed eyes.* He had shown you on the second page how it would end.`,
    taught: `- [[atbash]] and [[trithemius]]: methods without a key are only as good as their obscurity
- [[homophonic]]: used in earnest from the 15th century onwards
- [[vigenere]]: Bellaso had published it 34 years earlier; hardly anyone used it
- Evidence is found not only in the text but also around it: [[metadata]]` });

  const P1 = 'WEATHER BOREAS WIND NORTH 30 TEMP MINUS 22', P2 = 'AGENT LINDQVIST HEARS EVERYTHING WE SAY OK', ks = CA.chachaXor(new Array(42).fill(0), CA.hash.sha256(u8('boreas')), Array(12).fill(7)), hexof = s => hx(u8(s).map((c, i) => c ^ ks[i]));
  CA.cases.push({ id: 'boreas', title: 'Station Boreas', diff: 'Advanced', setting: 'An Arctic weather station, January 1983', xp: 400, blurb: 'Four people, one radio, and somebody is listening. The next aeroplane comes in nine days.',
    intro: `Weather station Boreas, 82 degrees north. Officially it measures snow. You are replacing a radio operator who asked to go home and refused to say why.

There are three others: **Dr Varga**, the head; **Lindqvist**, technician, who never speaks at meals; and **Hale**, cook and medic. On your bunk your predecessor has left a strip of punched tape.`,
    steps: [
      { title: 'The punched tape', text: 'Eight positions per row. You write 1 for a hole, 0 for none.', ct: CA.codes.binary.enc('DO NOT TRUST THE CLOCK'), code: 'binary', ans: ['DO NOT TRUST THE CLOCK'], ask: 'What does the tape say?', hints: ['Groups of eight: bytes.', 'Capital letters in ASCII begin 010.', 'Use the binary converter.'], tools: ['code:binary', 'bits'], after: 'The station clock over the radio shows 14:00. Your own watch: 09:00. The clock is **five hours ahead**, and nobody has ever put it right.' },
      { title: 'The note under the clock', text: 'Taped to the back of the clock is a line of letters.', ...E('caesar', { shift: 5 }, 'THE SNOW GAUGE IS A MICROPHONE'), ask: 'What does the note say?', hints: ['What was wrong with the clock?', 'Five hours ahead: each letter is five ahead.', 'Caesar, shift 5.'], tools: ['cipher:caesar', 'brute'], after: 'You unscrew the snow gauge. Inside is a hydrophone with a cable going down through the ice. *Who* put it there?\n\nIn the radio room the teleprinter has printed two encrypted messages from tonight. The nonce counter on the device had been reset after a power cut.' },
      { title: 'Two messages, one keystream', text: `Two messages in hexadecimal, with the same nonce. The first is certainly the nightly weather report. Its form hangs on the wall, and you know tonight’s values:

~~~
${P1}
~~~

Put the two ciphertexts in the XOR bench and lay the known text over the result.`, ct: hexof(P1) + '\n\n' + hexof(P2), pad: [P1, P2], ans: [P2, 'AGENT LINDQVIST HEARS EVERYTHING WE SAY'], ask: 'What does the second message say?', hints: ['Equal keystream: $C_1\\oplus C_2=P_1\\oplus P_2$.', 'You know $P_1$ completely. Then $P_2=C_1\\oplus C_2\\oplus P_1$.', 'First and second line into the two fields; the weather report into *Guess*, at byte 0. Mind the spaces.'], tools: ['xor', 'nonce'], after: 'Lindqvist, then. Hale is not surprised. Varga is, *very much*. She asks you to open the safe to which Lindqvist has the combination.' },
      { title: 'The safe', text: 'Lindqvist does not talk, but he gives you a piece of paper: *Two digits. Divide by 3, and 2 is left. Divide by 5, and 3 is left. Divide by 7, and 4 is left.*', ct: 'x mod 3 = 2\nx mod 5 = 3\nx mod 7 = 4', ans: ['53'], ask: 'Which number opens the safe?', hints: ['List the numbers that leave 4 when divided by 7: 4, 11, 18, 25, 32, …', 'Which of those leave 3 when divided by 5? 18, 53, 88.', 'Which of these leaves 2 when divided by 3?'], tools: ['crt', 'calc'], after: 'The safe opens. Inside lies an envelope with the seal of *your own* ministry, dated before the station was built.' },
      { title: 'The envelope', text: 'Letters that never moved far: none by more than nine places. On the seal is written: *Safe, then clock.*', ...E('gronsfeld', { key: '535' }, 'LINDQVIST IS OUR MAN THE MICROPHONE LISTENS TO SUBMARINES UNDER THE ICE THE HEAD OF THE STATION MUST NEVER KNOW LEAVE IT RUNNING'), ask: 'What is in the envelope?', hints: ['A Vigenère with digits: Gronsfeld. You need a number.', 'The safe’s number, then the clock’s error, one after another.', 'Gronsfeld with 535.'], tools: ['cipher:gronsfeld', 'ic'], after: 'You read it twice. Then you hear steps: Dr Varga is standing in the doorway, with her coat already on.' }
    ],
    end: `The second message had not come *from* Lindqvist, but was *about* him. Who warned whom that he hears everything? Dr Varga did, to the other side.

You had the right plaintext and drew the wrong conclusion, as she had hoped. Your predecessor had known it too, and could trust nobody but the next radio operator.

The aeroplane comes two days early. You screw the snow gauge together again. The clock stays five hours fast.`,
    taught: `- [[ascii]] and [[number-bases]]
- [[nonces]]: a counter reset by a power cut is a two-time pad
- [[crt]]: three remainders determine a number up to 105
- [[gronsfeld]]: Vigenère with digits
- Read *who* is speaking, not only *what* is said: [[i-threat]]` });

  const log = ['08:00 door opened by Vale', '12:15 door opened by Stern', '18:40 door opened by Lund', '23:05 door opened by nobody'], H = s => hx(CA.hash.sha256(u8(s))).slice(0, 12), real = [log[0], log[1], '18:40 door opened by Vale', log[3]];
  const f = x => (187 + 64 * x) % 251, sh = [f(1), (f(2) + 90) % 251, f(3)], inv = n => Number(CA.nt.inv(CA.nt.mod(n, 251), 251)), sec = (i, j) => CA.nt.mod((sh[i - 1] * j - sh[j - 1] * i) * inv(j - i), 251);
  CA.cases.push({ id: 'meridian', title: 'The vault at Meridian', diff: 'Expert', setting: 'A data vault under Rotterdam, 2031', xp: 500, blurb: 'Three directors, one key in three parts, and a break-in that left the log in perfect order.', shares: { sh, sec },
    intro: `The Meridian vault holds the root keys of half a continent. Last night somebody was inside. Nothing is missing. That worries the insurers more than a theft.

Three directors each hold one part of the master key: **Vale**, **Stern** and **Lund**. Any two of them can open it together. Each says it was not them. You have written authority to examine everything here.

*All numbers here are toy-sized, so that you can calculate by hand. Real systems use thousands of bits.*`,
    steps: [
      { title: 'The photon link', text: 'The door’s access code came by quantum key exchange. You have both sides’ notes. Keep only the positions at which *both chose the same basis*.\n\n| Position | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 |\n| Sent bit | 0 | 1 | 1 | 0 | 0 | 1 | 0 | 1 | 1 | 0 | 1 | 1 | 0 | 1 |\n| Sender’s basis | + | × | + | + | × | × | + | × | + | × | + | × | + | + |\n| Receiver’s basis | + | × | × | + | × | + | + | × | × | × | + | + | × | + |', bb: { b: '01100101101101', a: '+x++xx+x+x+x++', r: '+xx+x++xxx++x+' }, ans: ['010001011'], ask: 'What is the sifted key? (bits)', hints: ['Compare the third and fourth rows of the table. Cross out each position where they differ.', 'Positions 3, 6, 9, 12 and 13 go.', 'What remains are the sent bits at 1, 2, 4, 5, 7, 8, 10, 11, 14.'], tools: ['bb84'], after: 'The door opens. So this link was not the problem: a listener would have caused errors, and there were none.\n\nInside, the terminal asks for a badge number.' },
      { title: 'The badge', text: 'The last badge used was encrypted with the vault’s own public key: textbook RSA, from the days when the vault was built.', ct: `n = 2773   e = 17   c = ${CA.nt.pow(1204, 17, 2773)}`, rsa: [2773, 17, 1204], ans: ['1204'], ask: 'Which badge number was used?', hints: ['2773 is small. Factor it.', '$2773=47\\times59$, so $\\varphi=46\\times58=2668$.', '$d=17^{-1}\\bmod2668=157$. Then calculate $c^{157}\\bmod2773$.'], tools: ['factor', 'euclid:ext', 'calc'], after: 'Badge 1204 belongs to a door-opening robot that has no hands. Somebody has put a copy of its badge to use.\n\nYou turn to the log.' },
      { title: 'The perfect log', text: `The log is protected: a copy of the SHA-256 value of every entry was sent to a notary *at once*. The first 12 digits are here on paper.

~~~
1  ${log[0]}
2  ${log[1]}
3  ${log[2]}
4  ${log[3]}
~~~

Notary’s copy:`, ct: real.map((r, i) => `${i + 1}  ${H(r)}`).join('\n'), log, ans: ['3', 'ENTRY 3', 'THREE', 'LINE 3'], ask: 'Which entry was altered afterwards?', hints: ['A hash can be calculated by anyone. Do it for every line.', 'Put each line without its number into the hash laboratory and compare the first digits of SHA-256.', 'One line does not match.'], tools: ['hash'], after: 'Entry 3. Somebody replaced a name there with **Lund**. The robot can’t lie; a person did, and wanted to incriminate Lund.\n\nWho? That narrows it to two.' },
      { title: 'The chat', text: 'On the terminal is a message that looks like an encryption. Is it one?', ct: CA.codes.base64.enc(CA.enc('rot13', 'THE LOG WILL SAY LUND SO KEEP CALM AND HAND IN A FALSE SHARE', {})), b64: 1, ans: ['THE LOG WILL SAY LUND SO KEEP CALM AND HAND IN A FALSE SHARE'], ask: 'What does the message say?', hints: ['Upper and lower case, digits, perhaps = at the end: an encoding, not a cipher.', 'Decode the Base64. The result is not readable yet, but looks like letters.', 'Then ROT13.'], tools: ['code:base64', 'cipher:rot13'], after: 'Two layers without any key: *obscurity*, not security.\n\nAnd it is a message to somebody who is going to hand in a **false share**.' },
      { title: 'Three shares, one of them false', text: `The master key is a number, shared 2-of-3 on a straight line modulo 251. All three hand in their shares:

| Director | Vale | Stern | Lund |
| Share | (1, ${sh[0]}) | (2, ${sh[1]}) | (3, ${sh[2]}) |

If all were genuine, *every* pair would give the same key. They do not. From the time of the set-up you have the fingerprint of the true key: the SHA-256 value of the number, written as decimal digits, begins

~~~
${H('187')}
~~~

For two shares at $i$ and $j$: $\\;s\\equiv(y_i\\,j-y_j\\,i)\\,(j-i)^{-1}\\pmod{251}$.`, ct: `Vale + Stern:  s = 2*${sh[0]} - 1*${sh[1]}\nStern + Lund:  s = 3*${sh[1]} - 2*${sh[2]}\nVale + Lund:   s = (3*${sh[0]} - 1*${sh[2]}) / 2`, ans: ['STERN', 'DIRECTOR STERN'], ask: 'Which director handed in a false share?', hints: ['Calculate the three candidates modulo 251. Division by 2 means multiplication by 126.', `The candidates are ${sec(1, 2)}, ${sec(2, 3)} and ${sec(1, 3)}. Which of them has the right fingerprint? Put each number into the hash laboratory.`, 'The right pair is *without* the liar.'], tools: ['calc', 'hash', 'shamir'], after: 'Vale and Lund together give the correct key, 187. Stern’s share is false.' }
    ],
    end: `Stern was in the vault with a copied badge. They changed one name in the log, not knowing that hash values had already gone to the notary. But the original entry read **Vale**.

So Vale was there too, at 18:40, and said nothing. And who *wrote* the message to the holder of the false share?

Two of three can open the vault. It takes only *two*. Stern provided the lie, Vale the access. Lund, against whom everything pointed, was the only one who had told the truth.

You write in your report: *The mathematics held at every point. The threshold was set wrongly for three people of whom two know each other well.*`,
    taught: `- [[bb84]]: sift by comparing bases
- [[rsa]]: a small modulus is no protection
- [[hash-functions]] and [[hash-signatures]]: tamper-evident logs
- [[base64]] and [[rot13]]: encoding is not encryption
- [[shamir]]: a false share is discovered only through a check from outside
- [[i-threat]]: collusion belongs in the threat model` });
})();
