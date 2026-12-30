CA.module({ n: 'III', id: 'm3', title: 'Morse, signals and other encodings', blurb: 'Ways of carrying a message rather than hiding it, and how to tell the two apart.', intro: 'Most systems here are not encryption at all. They were built to be understood by anyone with the public table. Each lesson says which kind of system it is.' }, String.raw`
=== signals-or-secrets | Signal, encoding or secret? | 8 | encoding
@concept
Representing a message and protecting a message are different jobs. This module covers four kinds of system:

| Kind | Purpose | Examples | Secret? |
| Signalling | Reach further than a voice | Semaphore, flags, Morse | No |
| Encoding | Fit a machine or a sense | ASCII, Braille, Base64, Baudot | No |
| Obscure alphabet | Look mysterious | Pigpen | Barely |
| Steganographic code | Hide the message’s existence | Bacon | Only if unnoticed |
@why
Every channel accepts only certain shapes. A telegraph wire carries on and off. A flagpole carries colours. A fingertip reads bumps. An encoding is the adapter between language and channel.
@how
The test is a single question: **could a stranger with the published manual, and nothing else, read it?** If yes, there is no secret and it is not encryption. Formally, an encoding is a function $c = f(p)$ with $f$ public. Encryption is $c = E_k(p)$ with $k$ private.
@watch
{{signals}}
@try
Send the same word through several channels. Notice that nothing here asks you for a key.
{{code:morse}}
{{diycode:a1z26}}
@break
You do not break an encoding, you *recognise* it. Look at the alphabet in use:

- only two symbols, in groups of 5: Bacon or Baudot; groups of 8: bytes
- only 0–9 and A–F in pairs: hexadecimal
- mixed case, digits, + and /, ending in =: Base64
- dots, dashes and gaps of different lengths: Morse
- numbers from 1 to 26: A1Z26
@world
Encodings and ciphers are stacked. A wartime radio message was enciphered on Enigma (secret), sent in Morse (public), and written down in letters by a listener. Your web traffic is text (UTF-8), encrypted (AES), and sent as light pulses (an encoding again).
@test
? A message is sent in semaphore across a valley. Who can read it?
+ Anyone who can see it and knows the published alphabet
- Only the intended receiver
- Nobody without the key
! Signalling gives distance, not secrecy.
? Enigma ciphertext sent in Morse is secret because of…
+ The Enigma settings
- The Morse
- Both equally
! Morse adds no protection.
@mission
Which encoding is it? Decide, then decode with the matching tool.
%% hex | KNOW THE CHANNEL | Pairs of 0–9 and A–F.
@further
- The mirror image of this module is steganography, where nobody should realise that there is a message: [[steg-vs-crypto]].

=== morsekey | International Morse code | 11 | encoding,signals
@concept
Letters as short and long pulses. E, the commonest letter, is a single dot; rare letters are long. It is an **encoding**, not encryption.
@why
Samuel Morse’s telegraph (1837 to 1844) could only turn a current on and off. With his partner Alfred Vail he needed an alphabet made of time. Vail is said to have estimated letter frequencies by counting the type in a printer’s cases.
@how
Everything is measured in one unit, the dot:

| Element | Length |
| Dot | 1 |
| Dash | 3 |
| Gap inside a letter | 1 |
| Gap between letters | 3 |
| Gap between words | 7 |

CODE is ‹-.-. --- -.. .›. Speed is measured with the word PARIS, exactly 50 units: 20 words per minute gives a dot of 60 milliseconds. **Encode** by table; **decode** by following a binary tree: from the root, dot goes left to E, dash right to T.
@watch
{{code:morse}}
@try
Hold the key for dots and dashes. Experts never count: each letter becomes a rhythm.
{{morsekey}}
Receiving is the harder half. Learn it by ear, at full speed, two letters at a time:
{{game:morse}}
{{diycode:morse}}
@break
Because Morse is public, listeners identify *people* instead. Each operator’s timing, their **fist**, is as personal as handwriting. In the Second World War, British “Y” stations tracked German units by recognising their operators even when the text could not be read. This is traffic analysis.
@world
SOS (‹...---...›) was adopted in 1906 because it is unmistakable. It does not stand for *save our souls*. In 1966 the American prisoner Jeremiah Denton, forced to appear on television, blinked T-O-R-T-U-R-E in Morse.
@test
? How long is a dash?
+ Three dots
- Two dots
- Five dots
! One dot is the basic unit.
? Why is E a single dot?
+ It is the commonest English letter
- It comes early in the alphabet
- It sounds short
! Short codes for common symbols: data compression a century before the theory.
? Is Morse encryption?
- Yes, if sent fast
+ No, the table is public
! No key exists.
@mission
Copied at the Halifax listening post.
%% morse | SHIP SIGHTED NORTH OF THE ICE | Three dots are S.
@further
- Giving short codes to common symbols leads to Huffman coding and [[entropy]].
- Break Morse into thirds and it becomes a real cipher: [[fracmorse]].

=== american-morse | American Morse code | 7 | encoding,signals
@concept
The original code of the American railroads. It has a complication the international version removed: some letters contain *internal* pauses, and L is an extra-long dash.
@why
It suited the clicking sounder, which marks starts and stops, and it was faster than its successor. But over undersea cables and between countries the internal spaces blurred. Friedrich Gerke’s cleaner 1848 revision became the international standard in 1865.
@how
Some letters differ:

| Letter | American | International |
| C | ‹..  .› | ‹-.-.› |
| O | ‹.  .› | ‹---› |
| R | ‹.  ..› | ‹.-.› |
| L | long dash | ‹.-..› |
| F | ‹.-.› | ‹..-.› |

‹.-.› is therefore F to an American railroad operator and R to a ship. SOS would sound different too.
@watch
Our tool writes the internal pause as ˽.
{{code:amorse}}
@try
Encode CORRECT in both versions and count the units each takes.
{{code:morse}}
{{diycode:amorse}}
@break
Confusion between two similar codes is a failure mode in its own right. A message is ambiguous when the receiver assumes the wrong table. Every encoding needs an agreed *label*, which is why web pages declare a character set.
@world
American operators used it on landlines into the 1960s. When the United States joined the International Radiotelegraph Convention in 1912, ships had to use International Morse, so many operators became fluent in both.
@test
? What makes American Morse harder on long cables?
+ Letters with internal pauses blur together
- It has more letters
- It is encrypted
! Pauses inside letters are confused with pauses between them.
? In American Morse, dot-dash-dot is…
= F
! In International Morse it is R.
@mission
A railroad telegram, 1889. A ˽ is a pause inside a letter.
%% amorse | COAL TRAIN LATE | Use the American Morse tool on Decode.
@further
- Telegraph operators abbreviated heavily. 73 still means *best regards* among radio amateurs, and 30 ended a news story.

=== semaphore | Semaphore | 7 | signals,encoding
@concept
Two arms, each in one of eight positions, spell the alphabet. A signaller with flags can be read a couple of kilometres away through a telescope.
@why
Claude Chappe’s mechanical semaphore towers crossed France from 1794 and carried news from Lille to Paris, about 200 km, in minutes when a rider took a day or more. The hand-held version came later, for ships.
@how
Two distinguishable arms in 8 positions give $\binom{8}{2}=28$ pairs, just enough for 26 letters and two controls. The letters are taught in circles: A to G use one arm stepping round while the other hangs down.
@watch
{{semaphore}}
@try
Stand up and send your initials. If you mirror the pictures by mistake, your receiver will read different letters.
@break
Everyone in sight can read it. Chappe’s network therefore sent *code numbers* from a secret book of some 8,400 phrases: encoding on the outside, code inside. In 1834 the Blanc brothers, bankers in Bordeaux, bribed an operator to insert harmless-looking errors that carried stock-market news from Paris. They were caught in 1836 and could not be convicted, as there was no law against it. It has been called the first network attack.
@world
The peace symbol combines the semaphore letters N and D, for nuclear disarmament. Gerald Holtom drew it in 1958. The Beatles’ *Help!* cover shows arms in semaphore-like poses that spell NUJV: the photographer preferred the shapes to the spelling.
@test
? Two arms and eight positions give how many different pairs?
= 28
! 8 × 7 / 2.
? The Blanc brothers’ telegraph fraud is an early example of…
+ Hiding a message inside another channel
- Breaking a cipher
- Frequency analysis
! A covert channel, made from deliberate errors.
@mission
Eight positions and *three* distinguishable arms, all in different positions with the order unimportant: how many signals?
%% answer | 56 | Number of signals
@further
- The French word *télégraphe* was coined for Chappe’s system, not the electric one.

=== flags | Flag signalling | 7 | signals,codes
@concept
The International Code of Signals gives each letter a coloured flag. Flown alone, a flag is a complete message; in groups, it is a code; spelled out, an alphabet.
@why
Ships of all nations need to say *I have a diver down* without a common language. A code of meanings translates itself.
@how
Some single flags:

| Flag | Meaning |
| A | I have a diver down; keep clear at slow speed |
| B | I am carrying dangerous goods |
| O | Man overboard |
| Q | My vessel is healthy; I request free pratique |
| N over C | I am in distress |

Colours were chosen for contrast at sea: red, blue, yellow, black and white, and no two flags that differ only in shades.
@watch
{{flags}}
@try
Spell your name, then try NC.
@break
Public by design. Navies wanted *secret* flag signals, so they changed the meanings with a private book. Nelson’s signal at Trafalgar, “England expects that every man will do his duty”, used Popham’s 1803 code. He wanted *confides*, but his signal lieutenant suggested *expects*, because it was in the book and *confides* had to be spelled.
@world
When a signal book is captured, everything changes. In August 1914 the German cruiser *Magdeburg* ran aground off Estonia. The Russians recovered its naval codebook and passed a copy to Britain, where it started Room 40’s success.
@test
? A flag that means “I have a diver down” is functioning as a…
+ Code
- Cipher
- Transposition
! A symbol for a whole meaning.
? Why did Nelson’s signal say “expects”?
+ It was a single group in the codebook
- It was ruder
- The flag for C was lost
! Codes shape what is easy to say.
@mission
A signalman writes down four flags by their spoken names, top to bottom: Lima, India, November, Kilo. What was hoisted?
%% answer | LINK | The hoisted word
@further
- The same letters by voice: [[nato]].

=== braille | Braille | 8 | encoding
@concept
Letters as patterns of raised dots in a 2 × 3 cell, read by touch. It is a six-bit binary code, in use a century before computers.
@why
A French army captain, Charles Barbier, devised *night writing* with twelve dots so that soldiers could read without a lamp. It was too tall for one fingertip. Louis Braille, blind since childhood, reworked it in 1824 at the age of fifteen.
@how
Six dots, each raised or flat, give $2^6 = 64$ patterns. Dots are numbered 1, 2, 3 down the left and 4, 5, 6 down the right.

- A to J use only the top four dots.
- K to T repeat A to J and add dot 3.
- U, V, X, Y, Z add dots 3 and 6.
- W is out of order: French did not use it then.

A number sign makes A to J into 1 to 0.
@watch
{{braille}}
@try
{{code:braille}}
{{diycode:braille}}
@break
Not secret, but unfamiliar to most sighted readers, so puzzle setters like it. **Recognise it** by the 2 × 3 cells. The regular structure means that learning ten letters gives you nearly all of them.
@world
Grade 2 Braille contracts common words and endings, a kind of compression. Computer Braille uses eight dots, exactly one byte. Unicode holds all 256 patterns, starting at U+2800.
@test
? How many patterns can six dots make, including blank?
= 64
! Two to the sixth.
? How is K formed from A?
+ Add dot 3
- Add dot 6
- Mirror it
! The second row of letters adds dot 3 to the first.
@mission
Embossed on the edge of a ticket.
%% braille | READ WITH YOUR FINGERS | Use the Braille tool on Decode.
@further
- An encoding for touch suggests others. Tactile paving, coin edges and keyboard bumps on F and J are signals too.

=== number-bases | Binary, octal and hexadecimal | 11 | encoding,computing
@concept
Three ways to write the same number. Binary uses 2 digits, octal 8, hexadecimal 16. They are **representations**: changing base changes nothing about the value.
@why
Computers store on and off, so binary is their native spelling. Humans cannot read long rows of 0s and 1s, so we group them: three bits make an octal digit, four a hex digit.
@how
Place value works as in decimal, with a different base:

$$1001101_2 = 64+8+4+1 = 77 = 115_8 = \text{4D}_{16}$$

To go from binary to hex, cut from the right in fours: ‹0100 1101› is 4 and 13, and 13 is written D. For octal, cut in threes: ‹01 001 101› is 1, 1, 5. To convert decimal to binary, halve repeatedly and read the remainders upwards: 77 → 1, 38 → 0, 19 → 1, 9 → 1, 4 → 0, 2 → 0, 1 → 1.
@watch
{{bits}}
@try
{{code:binary}}
{{code:hex}}
{{code:octal}}
{{diycode:binary}}
{{diycode:hex}}
@break
**Recognise** binary by two symbols in groups of 7 or 8, octal by digits 0 to 7 in groups of three, hex by 0–9A–F in pairs. ASCII letters betray themselves: capitals are 41 to 5A in hex and 101 to 132 in octal, and in binary they all start ‹010›.
@world
Leibniz described binary arithmetic in 1703 and was delighted to find the pattern in the hexagrams of the *I Ching*. Web colours are three hex bytes: ‹#cfae69› is this site’s brass. A SHA-256 hash is 64 hex digits because $256/4=64$.
@test
? What is 1010 in decimal?
= 10
! 8 + 2.
? What is hex FF in decimal?
= 255
! 15 × 16 + 15.
? Writing a secret in binary makes it…
+ No more secret than before
- Unbreakable
- A one-time pad
! Only the spelling has changed.
@mission
Eight bits to a letter.
%% binary | TWO SYMBOLS ARE ENOUGH | Each group beginning 010 is a capital letter.
@further
- The most useful operation on bits, XOR, is one half of the [[otp]] and nearly all of [[chacha20]].

=== ascii | ASCII | 7 | encoding,computing
@concept
A numbered list of 128 characters. A is 65, a is 97, the digit 0 is 48. It is how computers agreed on what a letter is.
@why
In the early 1960s each manufacturer had its own code and machines could not exchange text. The American Standard Code for Information Interchange, 1963, gave them one table of seven bits.
@how
The layout is cunning:

| Range | Content |
| 0 to 31 | Control codes: 10 is new line, 7 rings a bell |
| 48 to 57 | Digits; the low four bits *are* the digit |
| 65 to 90 | A to Z |
| 97 to 122 | a to z |

Capital and small letters differ by exactly 32, one bit: A is ‹1000001›, a is ‹1100001›. Changing case means flipping one switch.
@watch
{{bits}}
@try
{{code:ascii}}
{{game:bits}}
{{diycode:ascii}}
@break
Known layout is a gift to attackers. English text in ASCII has a top bit of 0 in every byte and mostly begins ‹011›. When two texts are encrypted with one keystream, a space (32) against a letter flips that letter’s case, and shows where the spaces are. See [[nonces]].
@world
Code 127, *delete*, has all seven bits set because on paper tape you deleted a mistake by punching out every hole. Ctrl+G still rings the bell in some terminals.
@test
? What is the ASCII code of B?
= 66
! A is 65.
? How do upper and lower case differ?
+ By one bit, value 32
- By 26
- They have no pattern
! 97 − 65 = 32.
@mission
%% ascii | THE BELL IS NUMBER SEVEN | Subtract 64 from each number to get a letter’s position; 32 is a space.
@further
- 128 characters are not enough for the world: [[unicode]].

=== unicode | Unicode and UTF-8 | 9 | encoding,computing
@concept
One number for every character in every writing system: more than 150,000 so far. **UTF-8** is the most common way to turn those numbers into bytes.
@why
After ASCII came hundreds of incompatible extensions. A letter written in one country turned to nonsense in another, an effect the Japanese call *mojibake*. Unicode began in 1991 to end it.
@how
Unicode assigns a *code point*, such as U+00E9 for é. UTF-8 packs it into one to four bytes:

| Code point | Bytes |
| up to 7F | ‹0xxxxxxx› |
| up to 7FF | ‹110xxxxx 10xxxxxx› |
| up to FFFF | ‹1110xxxx 10xxxxxx 10xxxxxx› |
| up to 10FFFF | ‹11110xxx› and three more |

é is E9, binary ‹11101001›, so it needs two bytes: ‹11000011 10101001›, C3 A9. ASCII is valid UTF-8 already, which is why it won. Ken Thompson and Rob Pike designed it one evening in 1992 on a placemat in a New Jersey diner.
@watch
{{unicode}}
@try
{{code:unicode}}
{{diycode:unicode}}
@break
Characters that look the same can have different numbers: Latin *a* is U+0061 and Cyrillic *а* is U+0430. Fake web addresses exploit this.
{{homoglyph}}
Invisible characters can also hide data: see [[text-steg]].
@world
If you see Ã© in place of é, the bytes C3 A9 were read as two separate old-style characters. You have just performed a small cryptanalysis: recognising the wrong table.
@test
? How many bytes does UTF-8 use for the letter A?
= 1
! All ASCII characters take one byte.
? Two addresses look identical but lead to different sites. A likely cause is…
+ Look-alike characters from different scripts
- A broken cable
- Base64
! These are homoglyphs.
@mission
%% unicode | EVERY SCRIPT HAS A NUMBER | U+0045 is E.
@further
- Emoji are often sequences: a family is several people joined with an invisible character, U+200D.

=== base64 | Base64 | 8 | encoding,computing
@concept
A way to write any bytes with 64 safe characters: A–Z, a–z, 0–9, + and /. It is an **encoding**, and the one most often mistaken for encryption.
@why
Email was built for 7-bit text. Pictures sent through it arrived mangled. Base64 rewrites arbitrary data in characters every system passes on untouched.
@how
Three bytes are 24 bits, which is also four groups of six. Six bits count from 0 to 63.

CODE begins C O D = ‹01000011 01001111 01000100›, regrouped ‹010000 110100 111101 000100› = 16, 52, 61, 4 = Q 0 9 E. The leftover E becomes RQ and is padded with ==. Result: ‹Q09ERQ==›.

The output is a third larger: 4 characters for every 3 bytes.
@watch
{{b64steps}}
@try
{{code:base64}}
{{diycode:base64}}
@break
**Recognise it:** mixed case with digits, length a multiple of 4, often ending = or ==. Text starting ‹eyJ› is a JSON object, and ‹iVBOR› a PNG picture. **Reverse it** with any tool. There is no key.
@world
Images inside web pages, email attachments and login tokens all use it. Web tokens (JWTs) are Base64 and *signed*, not encrypted: anyone who sees one can read the claims inside.
@test
? Why does Base64 output end in = or ==?
+ To pad the last group when the bytes do not divide by three
- To mark the key
- To show it is encrypted
! One or two = signs for two or one leftover bytes.
? How much bigger does Base64 make data?
- Twice
+ About a third
- It shrinks it
! 4 characters for 3 bytes.
@mission
“Encrypted” configuration file.
%% base64 | TOP SECRET IS NOT A KEY | Look at the ending.
@further
- URL-safe Base64 uses - and _ in place of + and /.

=== baudot | Baudot and the teleprinter | 9 | encoding,signals,machines
@concept
A five-bit code for telegraph machines. All letters take the same length, so a machine can read them without a human ear.
@why
Émile Baudot patented it in 1874. Morse’s unequal lengths suit skilled operators; equal lengths suit wheels and magnets. Donald Murray reworked it for keyboards around 1901, giving common letters the fewest holes to reduce wear.
@how
Five bits give only 32 patterns, too few for letters and figures. So two are **shifts**: after LTRS, codes mean letters; after FIGS, the same codes mean digits and signs. ‹00011› is O or 9, depending on the last shift.

CODE in this standard (ITA2, holes 1 to 5 from left to right) is ‹01110 00011 10010 10000›. It is an encoding, not encryption, but it opened a door: once text is bits, a machine can add a key to it.
@watch
{{code:baudot}}
@try
Encode text with digits and find the shift codes.
{{diycode:baudot}}
@break
A lost shift character turns the rest of a line into figures: WERE becomes 2343. The structure helped codebreakers too. In German traffic operators sent shifts twice to be safe, and that doubling gave Bletchley’s Testery regular patterns inside [[lorenz]] messages.
@world
Gilbert Vernam’s 1917 machine added a paper-tape key to Baudot code bit by bit. That is the first XOR cipher, the direct ancestor of modern stream ciphers. The word *baud*, a signalling rate, honours Baudot.
@test
? How do 32 patterns cover more than 32 characters?
+ Shift codes switch between letters and figures
- Some letters are left out
- They use six bits
! LTRS and FIGS.
? What does combining Baudot code with a key tape by XOR give?
+ The Vernam cipher
- Base64
- Morse
! The first automated on-line encryption.
@mission
Punched tape recovered from a bin.
%% baudot | HOLES IN PAPER TAPE | Use the Baudot tool on Decode.
@further
- Five streams of bits were the raw material of [[lorenz]], and Colossus read them at 5,000 characters a second.

=== bacon | Bacon’s cipher | 9 | steganography,encoding
@concept
Any message can carry any other. Each secret letter becomes five symbols of two kinds, A and B, and those are hidden as two slightly different styles of ordinary writing.
@why
Francis Bacon devised it in his youth and published it in 1605 and 1623. He wanted *omnia per omnia*, anything by means of anything: a cipher that arouses no suspicion.
@how
Number the letters from 0 and write in binary with a = 0, b = 1. C is 2 → ‹aaaba›. (Bacon’s own version had 24 letters, with I/J and U/V shared.) Hiding CODE needs 20 cover letters:

~~~
secret   C     O     D     E
pattern  aaaba abbba aaabb aabaa
cover    WHErE IshaL LWEhi DEtHE     (capital = a, small = b)
~~~

$2^5 = 32 \ge 26$, so five suffice. The *encoding* is public. The *concealment* is steganographic.
@watch
{{code:bacon}}
@try
Write a sentence and mark the letters by hand: upright for a, leaning for b. Ask a friend to find anything strange.
{{diycode:bacon}}
@break
**Recognise it:** any text with exactly two variants: two fonts, two spacings, long and short words, coins heads and tails. Count in fives. If all groups are below 26, you have found it.
@world
Ignatius Donnelly and Elizabeth Wells Gallup claimed that Bacon had hidden his authorship in Shakespeare’s First Folio using this cipher. William and Elizebeth Friedman, who first met working on that very theory at Riverbank Laboratories, demolished it in *The Shakespearean Ciphers Examined* (1957). In a 1918 photograph of a cipher class, they arranged officers facing the camera or away to spell, almost, KNOWLEDGE IS POWER.
@test
? How many cover letters does a 6-letter secret need?
= 30
! Five each.
? Bacon’s system is best described as…
+ A binary encoding used for concealment
- A polyalphabetic cipher
- A hash
! It hides that a message exists.
@mission
%% bacon | KNOWLEDGE IS POWER | Read a as 0 and b as 1, A = 00000.
@further
- Digital images do the same with the last bit of each colour: [[lsb-method]].

=== pigpen | Pigpen cipher | 6 | substitution,encoding
@concept
Letters replaced by the shapes of the compartments they sit in: noughts-and-crosses grids and Xs, with and without dots. It is a fixed substitution, so once the grid is known it is only an alphabet in fancy dress.
@why
Freemasons used it in the 18th century for records and gravestones. The purpose was belonging as much as secrecy.
@how
Nine letters go in one grid, nine in a second with dots, four in an X, four in a dotted X. Draw the walls around a letter’s cell, and add the dot if its grid has one. The rule is a drawing, so nothing has to be memorised.
@watch
{{pigpen}}
@try
Rearrange the letters in the grids and you have a keyed version, a true monoalphabetic cipher with 26! keys.
{{game:pigpen}}
@break
**Recognise it** on sight: right angles, open boxes and dots. With the standard grid you read it at once; with a rearranged grid, treat each shape as a symbol and solve as [[substitution]].
@world
A gravestone in Trinity Churchyard, New York, from 1794 carries a pigpen inscription: *Remember death*. The Confederate and Union armies are both said to have had soldiers who used it. In 1730 the pirate Olivier Levasseur supposedly threw a pigpen-like cryptogram to the crowd from the scaffold; the story is unproven.
@test
? Pigpen with the usual grid is as strong as…
+ Atbash: no key at all
- Vigenère
- A one-time pad
! The table is published.
? Why are unusual symbols not a real defence?
+ Frequency analysis does not care what symbols look like
- They are hard to print
- They repeat
! Label them anything you like and count.
@mission
A gravestone has worn away until only the order of the cells can be made out, counting through the grids from A = 1: 13, 1, 19, 15, 14.
%% answer | MASON | The word
@further
- Conan Doyle’s Dancing Men are a similar disguise, with flags marking the ends of words.

=== tap-code | Tap code | 7 | encoding,signals
@concept
Letters as two sets of knocks: row, then column, in a 5 × 5 square. Prisoners can use it through a wall.
@why
Morse needs long and short sounds, and a knock on a wall has no length. A count of knocks does.
@how
~~~
    1 2 3 4 5
1   A B C D E
2   F G H I J
3   L M N O P
4   Q R S T U
5   V W X Y Z
~~~

C stands in for K. H is ‹.. ...›, row 2, column 3. On average a letter takes about 5 to 6 knocks; common letters near the top left are cheaper. It is an encoding: any guard who learns the square can listen.
@watch
{{code:tap}}
@try
Tap your name on the table. Then look for the letter that costs ten knocks.
{{tapper}}
{{diycode:tap}}
@break
**Recognise it:** pairs of counts, each from 1 to 5. As with [[polybius]], a rearranged square makes it a substitution cipher and no more.
@world
American prisoners in North Vietnam used it from June 1965, taught by Captain Carlyle Harris, who remembered it from a coffee-break conversation in survival training. They tapped, swept and coughed it. *GBU* meant *God bless you*, and closed each night.
@test
? What replaces K in this square?
= C
! C and K share a cell.
? Why not use Morse through a wall?
+ Taps cannot be long or short
- Guards know Morse
- Morse has no numbers
! A tap has no duration.
@mission
Heard through the wall of cell 9.
%% tap | YOU ARE NOT ALONE | Count row, then column.
@further
- Russian prisoners used the same idea under the Tsars, with a 6 × 6 square for Cyrillic, and it grew into the [[nihilist]] cipher.

=== polybius | Polybius square | 8 | encoding,substitution
@concept
A grid that turns each letter into two small numbers: its row and its column. By itself it is an encoding. It became the foundation of a whole family of ciphers.
@why
Polybius, the Greek historian, described it about 150 BC for signalling with torches: one to five torches on the left for the row, one to five on the right for the column. Ten torches could send any message at all.
@how
~~~
    1 2 3 4 5
1   A B C D E
2   F G H I K
3   L M N O P
4   Q R S T U
5   V W X Y Z
~~~

HELP → 23 15 31 35. Algebraically, letter $n$ (from 0) becomes $(\lfloor n/5\rfloor+1,\; n \bmod 5+1)$. Decoding: $n = 5(r-1)+(c-1)$. Fill the square from a keyword and it becomes a substitution cipher.
@watch
{{cipher:polybius}}
@try
Encode with an empty key, then with a keyword. Only the second has a secret.
{{diy:polybius}}
@break
**Recognise it:** digits 1 to 5 only, in pairs. Each pair is one letter, so count pairs and solve as [[substitution]]. The IC of the *pairs* is near 0.066.
@world
Its value is that it **splits** a letter. Halves can be moved apart ([[bifid]], [[adfgvx]]), added to numbers ([[nihilist]]) or knocked on walls ([[tap-code]]). A letter that has been cut in half and separated has no frequency of its own.
@test
? Encode the letter M.
= 32
! Row 3, column 2.
? What does the square make possible that a simple alphabet does not?
+ Splitting a letter into parts that can be moved separately
- Hiding the message length
- Encrypting without a key
! This is fractionation.
@mission
Torches on the hill, reported as numbers.
%% polybius | LIGHT TEN TORCHES | 31 is L, 24 is I.
@further
- Ten torches, two groups of five: a parallel digital channel, 2,000 years before the telegraph.

=== nato | NATO phonetic alphabet | 6 | encoding,signals
@concept
Alfa, Bravo, Charlie: a word for each letter, chosen so that no two sound alike on a bad line. It is an error-resisting **encoding** for speech.
@why
B, C, D, E, G, P, T and V all sound the same over static. A wrong letter in an aircraft’s call sign or a map reference can kill.
@how
Linguists at the University of Montreal, led by Jean-Paul Vinay, tested candidates on speakers of English, French and Spanish around 1951. The final list came into force in 1956. *Alfa* and *Juliett* are misspelled on purpose, so that other languages pronounce them correctly.

It trades length for reliability: one letter costs about a second in place of a fifth. This is **redundancy**, the same trade that error-correcting codes make mathematically.
@watch
{{code:nato}}
@try
Read your postcode or number plate aloud with it.
{{diycode:nato}}
@break
There is nothing secret here. **Recognise it** by the initials: the first letters spell the message. Puzzle setters bury the words in stories: “Charlie took Oscar’s kilo of…”.
@world
Earlier alphabets began *Able, Baker*; the first atomic tests at Bikini in 1946 were named after them. Digits are changed too: 9 is *niner*, so as not to be mistaken for the German *nein*.
@test
? Why is Alfa spelled with an f?
+ So that speakers of all languages say it correctly
- To save a letter
- By mistake
! Not every language reads ph as f.
? What does the alphabet protect against?
+ Mishearing
- Eavesdropping
- Tampering
! Noise, not enemies.
@mission
%% nato | HOLD YOUR POSITION | Take the initials.
@further
- Redundancy as mathematics: [[code-based]] cryptography is built on it.

=== radio | Military radio conventions | 9 | signals,codes
@concept
Radio procedure is a set of habits that make a message short, clear and hard to exploit: call signs, set phrases, authentication and silence.
@why
Radio reaches your enemy as easily as your friend. Even when the text is unreadable, *that* you transmitted, from where, how long and to whom is visible. Studying it is **traffic analysis**.
@how
Common procedure words:

| Word | Meaning |
| Over | I have finished; please reply |
| Out | I have finished; no reply expected |
| Roger | I received all of your last message |
| Wilco | I will comply |
| Say again | Repeat (never *repeat*, which in artillery means fire again) |

*Over and out* is therefore a contradiction. For security, units change call signs and frequencies daily, ask **challenge and reply** questions from a printed table, and send dummy traffic so that a real operation causes no visible burst.
@watch
{{threat}}
@try
Send a message with each protection off in turn. Radio crews face the same four adversaries.
{{agents}}
@break
Patterns speak. Before D-Day, the Allies simulated a whole army group in Kent with radio traffic alone (Operation Quicksilver). The reverse also happened: a strict radio silence can itself announce that something is about to begin. Japan’s fleet before Pearl Harbor kept silent while operators ashore imitated its usual chatter.
@world
Numbers stations, shortwave broadcasts of spoken digits, are heard to this day. The receiver needs only a cheap radio, so nothing shows who is listening. Several spy trials have confirmed that at least some are one-time-pad messages for agents.
@test
? “Over and out” is wrong because…
+ Over asks for a reply and out says there will be none
- It is too long
- Out means danger
! They contradict each other.
? What can an enemy learn from encrypted radio without decrypting?
+ Who talks to whom, when, where and how much
- Nothing
- The key
! That is traffic analysis, today called metadata.
@mission
A challenge table: *add 3 to each digit, dropping tens*. You are challenged with 4 8 1. What do you answer?
%% answer | 714 | The reply
@further
- Metadata still speaks today, which is why messaging apps differ in what they collect: [[messaging]].

=== music | Music as a code | 7 | encoding,steganography
@concept
Notes can stand for letters. Composers have done it for signatures and jokes; spies are said to have done it for secrets.
@why
German note names include B (B flat), H (B natural) and S (E flat), so B–A–C–H is a melody. Bach used it in *The Art of Fugue*.
@how
Our system maps the alphabet to 13 pitches and 2 durations: $13\times2=26$. A to M are one length, N to Z the other. That is a fixed public table, an encoding, unless you scramble it with a key.

Shostakovich signed his works D–S–C–H (D, E flat, C, B). Elgar’s *Enigma Variations* of 1899 hides, by his own account, an unheard larger theme. Nobody has identified it to general satisfaction.
@watch
{{music}}
@try
{{code:music}}
{{diycode:music}}
@break
Real melodies move mostly by small steps, repeat phrases and return home. Letters do not. A tune made of text jumps about, and a trained ear or a histogram of intervals finds it quickly. Giovanni Porta and others printed musical ciphers in the 16th to 18th centuries, and they sound terrible.
@world
A story about Mata Hari hiding secrets in sheet music is often told, on thin evidence. Better documented: Michael Haydn is credited with a musical cipher, and in modern times software has hidden data in MIDI note volumes.
@test
? How many symbols do 13 pitches and 2 durations give?
= 26
! Exactly one per letter.
? What gives a musical cipher away?
+ Its melody does not behave like music
- It is too quiet
- It uses sharps
! The cover must imitate normal music’s statistics.
@mission
Read the German note names: B, A, C, H. Whose signature is it (surname)?
%% answer | BACH | The composer
@further
- A related case with no agreed answer, also by Elgar: [[dorabella]].

=== visual-codes | Symbols and visual codes | 8 | encoding
@concept
Barcodes, QR codes, road signs and hobo marks: messages for the eye or the camera. They are encodings, and some of the best contain mathematics that repairs damage.
@why
A checkout must read a crumpled packet in a fraction of a second, from any angle, and must know when it has misread.
@how
An EAN-13 barcode has a **check digit**. Multiply the first twelve digits alternately by 1 and 3, add, and choose the last digit to make the total a multiple of 10:

$$\sum_{i=1}^{12} w_i d_i + d_{13} \equiv 0 \pmod{10}, \quad w = 1,3,1,3,\dots$$

A single wrong digit always breaks it, because 3 has an inverse mod 10. QR codes go further: Reed–Solomon codes over a finite field can restore up to 30% of the symbol.
@watch
{{barcode}}
@try
Check a real product. Then swap two neighbouring digits that differ by 5: the check fails to notice, as $3\cdot5-5=10$.
@break
A QR code is unreadable to people, which makes it a good lure. A sticker with a different code over a parking meter’s sends payment to a thief. The encoding offers no authenticity at all.
@world
The first product scanned commercially was a pack of Wrigley’s gum in Ohio in June 1974. The QR code was invented at Denso Wave in 1994 to track car parts; its three corner squares have a black-to-white ratio, 1:1:3:1:1, that is rare in print.
@test
? What does a check digit provide?
+ Detection of accidental errors
- Encryption
- Protection against forgery
! Anyone can compute a correct check digit.
? Why use the multiplier 3 and not 2?
+ 3 has an inverse mod 10, so no digit error is missed
- It is quicker
- 2 is not prime
! With 2, digits 0 and 5 would give the same product.
@mission
The first twelve digits are 400638133393. Find the check digit.
%% answer | 1 | The thirteenth digit
@further
- Error correction becomes a source of *secrecy* in [[code-based]]. Finite fields: [[finite-fields]].
`);
