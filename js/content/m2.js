CA.module({ n: 'II', id: 'm2', title: 'Ancient and classical ciphers', blurb: 'Thirty-two systems, from Caesar’s shift to the Chaocipher: how each works, and how each was beaten.', intro: 'Each lesson runs the cipher forwards, backwards and into the ground. Every worked example was produced by the same code you will use, so you can check each step with the instrument.' }, String.raw`
=== caesar | Caesar cipher | 9 | substitution,monoalphabetic
@concept
Shift every letter the same number of places down the alphabet and wrap round at the end. With a shift of 3, A becomes D and Z becomes C.
@why
Suetonius reports that Julius Caesar used a shift of three for confidential letters, around 58 to 50 BC. Few of his enemies could read Latin at all, let alone displaced Latin. Against that adversary it was adequate, which is the point of a [[i-threat|threat model]].
@how
With A = 0 to Z = 25 and shift $k$:

$$c \equiv p + k \pmod{26} \qquad p \equiv c - k \pmod{26}$$

**Encrypt** HELLO, $k=3$: H(7)+3 = 10 K, E(4)+3 = 7 H, L(11)+3 = 14 O, L → O, O(14)+3 = 17 R. Result KHOOR.

**Decrypt** by subtracting: K(10)−3 = 7 H, and so on.

There are 26 shifts, one of which does nothing. Two shifts one after the other are just one bigger shift, so enciphering twice gains nothing.
@watch
{{wheel}}
@try
{{cipher:caesar}}
{{diy:caesar}}
@break
**Recognise it:** an English-shaped histogram slid sideways, with the word lengths intact if spaces remain. **Break it:** try all 25, or find the tallest bar and assume it is E. If H is commonest, the shift is probably 3.
{{brute}}
{{overlay}}
@world
In 2006 the Sicilian Mafia boss Bernardo Provenzano was caught with notes in a shifted number alphabet (A = 4, B = 5…), and investigators read them easily. Augustus used a shift of one and, says Suetonius, wrote AA for the last letter rather than wrapping.
@test
? Encipher X with a shift of 5.
= C
! X is 23; 28 mod 26 is 2, which is C.
? Enciphering with shift 4 and then shift 9 is the same as…
+ One shift of 13
- A shift of 36 with no equivalent
- An unbreakable double cipher
! 4 + 9 = 13. Shifts form a group, so doubling adds no strength.
? The commonest letter in a long shifted message is J. The likely shift is…
- 1
+ 5
- 9
! E is 4 and J is 9, so the shift is 5.
@mission
Found in a legionary’s boot at a site on the Rhine (or so the forger claimed).
%% caesar shift=11 | CROSS THE RIVER BEFORE DAWN AND BURN THE BRIDGE | Look for the three-letter word that appears twice.
@further
- A shift of 13 is its own inverse: [[rot13]].
- Change the shift with every letter and you have [[trithemius]], then [[vigenere]].

=== rot13 | ROT13 | 6 | substitution,monoalphabetic
@concept
A Caesar cipher with the shift fixed at 13, half the alphabet. Applying it twice brings you back, so one button both hides and reveals.
@why
It appeared in Usenet joke groups around 1982 to stop readers seeing a punchline or an offensive joke by accident. The aim is not secrecy, only a moment’s deliberate effort.
@how
$$c \equiv p + 13, \qquad p \equiv c + 13 \pmod{26}$$

since $13+13=26\equiv0$. A function that undoes itself is an **involution**. HELLO → URYYB → HELLO.

| A B C D E F G H I J K L M |
| N O P Q R S T U V W X Y Z |

Swap each letter with the one above or below it, in both directions.
@watch
{{wheel:13}}
@try
{{cipher:rot13}}
{{diy:rot13}}
@break
There is no key, so there is nothing to find. **Recognise it** by common ROT13 words: GUR is THE, NAQ is AND, LBH is YOU.
@world
In 2001 Adobe’s eBook protection was criticised after Dmitry Sklyarov showed that some vendors’ schemes for PDF books were astonishingly weak, one of them reportedly ROT13. “ROT13 encryption” has been an insult ever since. Windows long stored its record of launched programs in ROT13.
@test
? What is ROT13 of ROT13 of a message?
+ The message
- ROT26, a stronger cipher
- Gibberish
! Two shifts of 13 make 26, a full turn.
? For which alphabet size would a half-shift not be its own inverse?
+ An odd one, such as 27
- Any even one
- 10
! 27 has no exact half.
@mission
A spoiler, politely hidden.
%% rot13 | THE DETECTIVE WAS THE THIEF ALL ALONG | GUR is THE.
@further
- ROT47 does the same for 94 printable ASCII characters; ROT5 for digits.
- Enigma is an involution too, and that convenience was its downfall: [[enigma-reflector]].

=== affine | Affine cipher | 10 | substitution,monoalphabetic,mathematics
@concept
Multiply, then shift. It is the Caesar cipher with a stretching step in front, so neighbouring letters no longer stay neighbours.
@why
It is a teaching cipher more than a historical one. It shows what happens when you try to strengthen a shift with more arithmetic, and introduces the inverse, which every public-key system needs.
@how
$$c \equiv ap + b \pmod{26}, \qquad p \equiv a^{-1}(c - b) \pmod{26}$$

$a$ must share no factor with 26. If $a=2$, both A(0) and N(13) land on the same letter and no receiver could tell them apart. The twelve legal values are 1, 3, 5, 7, 9, 11, 15, 17, 19, 21, 23, 25, so there are $12\times26=312$ keys.

**Encrypt** HELP with $a=5,b=8$: H is 7, $35+8=43\equiv17$, R. E: $20+8=28\equiv2$, C. L: $55+8=63\equiv11$, L. P: $75+8=83\equiv5$, F. Result RCLF.

**Decrypt**: the inverse of 5 is 21, because $5\times21=105=4\times26+1$. R: $21(17-8)=189\equiv7$, H.
@watch
{{euclid:ext}}
@try
{{cipher:affine}}
{{diy:affine}}
@break
**Recognise it:** it looks like any simple substitution. **Break it:** 312 keys is nothing for a machine. By hand, guess two letters. If E(4)→R(17) and T(19)→K(10):

$$4a+b\equiv17,\quad 19a+b\equiv10 \;\Rightarrow\; 15a\equiv-7\equiv19 \;\Rightarrow\; a\equiv19\cdot7\equiv3$$

since $15^{-1}=7$. Then $b = 17-12 = 5$. Two letters, whole key.
{{mapping}}
{{guide:affine}}
@world
The same formula, with bytes and a matrix in place of numbers, is the last part of AES’s S-box. There it is harmless because a *non-linear* step comes first. Alone, linear means solvable.
@test
? Why is a = 13 not allowed?
+ 13 shares a factor with 26, so letters collide
- 13 is prime
- It is too large
! Every even letter would map to b. Information is destroyed.
? How many letter pairs does a known-plaintext attack need?
- 26
+ 2
- 12
! Two unknowns, two equations (choosing letters whose difference is invertible).
? What is the inverse of 7 mod 26?
= 15
! 7 × 15 = 105 = 4 × 26 + 1.
@mission
Known: $a = 7$, $b = 3$. Undo it.
%% affine a=7 b=3 | MULTIPLY THEN SHIFT THEN HOPE | The inverse of 7 is 15.
@further
- Replace numbers with vectors and $a$ with a matrix: [[hill]].
- Atbash is affine with $a=25$, $b=25$: [[atbash]].

=== substitution | Simple monoalphabetic substitution | 12 | substitution,monoalphabetic,frequency
@concept
Scramble the whole alphabet. A may become Q, B may become X, in any order at all. Each plaintext letter has one fixed replacement.
@why
A shift can be guessed in 25 tries. A free scramble has $26!$ possibilities, so for about a thousand years it was believed to be safe.
@how
The key is a permutation $\pi$ of the alphabet: $c = \pi(p)$, $p = \pi^{-1}(c)$. The number of keys:

$$26! = 403{,}291{,}461{,}126{,}605{,}635{,}584{,}000{,}000 \approx 2^{88}$$

At a million million a second, trying them all takes about 13 million years. **Encrypt** by looking down from the plain row to the cipher row, **decrypt** by looking up. To decrypt quickly, write out the inverse table first.
@watch
{{freq:sub}}
@try
Give a scrambled alphabet, or a word to build one from.
{{cipher:substitution}}
{{diy:substitution}}
@break
**Recognise it:** IC near 0.066 and a jagged histogram with wrong letters on top. **Break it by hand:**

1. Tallest bars: E, T, A, O.
2. Commonest triple: THE. That gives H as well.
3. Doubled letters: LL, EE, SS, OO.
4. Pattern words: a word shaped 1-2-3-1 is often THAT.
5. A letter that follows nearly everything but rarely follows vowels is likely a consonant.

**By machine:** start with any key, swap two letters, keep the swap if the text looks more like English, repeat. That is [[hill-climbing]].
{{solver:hill}}
It fails on short texts. Below about 28 letters, more than one key gives sensible English, and no amount of cleverness can choose.
@world
Newspaper cryptoquotes are this cipher. So is the one in Poe’s *The Gold-Bug* (1843), which made cryptanalysis popular with the public. Pigpen and the Dancing Men only change the costumes.
@test
? Why does a keyspace of 2^88 not protect it?
+ Letter statistics survive, so the key can be found piece by piece
- 2^88 is easy to search
- Most keys are duplicates
! Every correct guess helps the next one. Attackers never search the whole space.
? A ciphertext word has the pattern 1-2-3-1. A strong guess is…
+ THAT
- THEN
- WITH
! First and last letters match.
? About how many letters are needed before a solution is unique?
- 5
+ 28
- 500
! The unicity distance for English simple substitution.
@mission
No keyword, no hints from the key. Use the solver, or your eyes.
%% substitution key=QWERTYUIOPASDFGHJKLZXCVBNM | THE LETTERS ARE WEARING MASKS BUT THEY STILL WALK THE WAY THEY ALWAYS DID AND THAT IS HOW YOU KNOW THEM | The key itself is in front of you as you type.
@further
- Defences that were tried: [[homophonic]] symbols, [[nomenclator]] codes, and many alphabets: [[vigenere]].

=== atbash | Atbash | 6 | substitution,monoalphabetic
@concept
Write the alphabet backwards beneath itself. A becomes Z, B becomes Y. The name says how: in Hebrew, *aleph* swaps with *tav* and *beth* with *shin*.
@why
It is found in the Hebrew Bible. In Jeremiah 25:26 and 51:41, *Sheshach* is Atbash for *Babel*, Babylon. Scholars debate whether this was secrecy, wordplay or scribal art.
@how
$$c \equiv 25 - p \pmod{26}$$

and since $25-(25-p)=p$, it undoes itself. WIZARD → DRAZIW, which is the word written backwards: one of a few English words with that property. There is no key at all.
@watch
{{cipher:atbash}}
@try
Find words that become other words. HOB → SLY. LOW → OLD. GIRL → TRIO.
{{diy:atbash}}
@break
**Recognise it:** tall bars at V (for E), G (for T), Z (for A), and rarities at A, J, Q. **Break it:** apply it. A cipher without a key is only an encoding that people hope is unfamiliar.
@world
Hugh Schonfield applied Atbash to *Baphomet*, the idol the Templars were accused of worshipping, and got *Sophia*, wisdom. It is a neat result and not evidence: with enough words and enough ciphers, some match is certain.
@test
? The Atbash of C is…
= X
! C is third from the start, X third from the end.
? Atbash is an affine cipher with a and b equal to…
+ 25 and 25
- 1 and 25
- 13 and 0
! 25p + 25 ≡ −p − 1 ≡ 25 − p mod 26.
@mission
A scribe’s marginal note.
%% atbash | THE MIRROR KEEPS NO SECRETS | G is T, S is H, V is E.
@further
- *Albam* swaps the two halves of the alphabet: it is Hebrew’s ROT11.

=== keyword | Keyword substitution | 8 | substitution,monoalphabetic
@concept
A scrambled alphabet you can remember. Write a keyword without repeated letters, then the remaining letters in order.
@why
Nobody can memorise 26 random letters, and a written key can be found. A keyword gives a respectable scramble with nothing on paper.
@how
Keyword MONARCHY:

~~~
plain   A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
cipher  M O N A R C H Y B D E F G I J K L P Q S T U V W X Z
~~~

**Encrypt** SECRET: S→Q, E→R, C→N, R→P, E→R, T→S gives QRNPRS. **Decrypt** by reading from the bottom row up.

The weakness is visible. Towards the end the alphabet falls back into order, and Z always stays Z unless the keyword uses it.
@watch
{{cipher:keyword}}
@try
Compare the keywords ZEBRA and AARDVARK. Which moves more letters? Pick keywords with late letters to disturb the tail.
{{kwalpha}}
{{diy:keyword}}
@break
Solve as a [[substitution]]. Then exploit the structure: recover a few letters, and the ordered run at the end lets you fill in the rest. Guess part of the keyword and you may see all of it. A dictionary attack simply tries every word:
{{jobtool:dictionary}}
@world
The keyword idea powers serious systems too: the squares of [[playfair]], [[bifid]] and [[adfgvx]] are filled in the same way. It is also the direct ancestor of the modern password, with the same flaw: people choose words.
@test
? What is the main weakness of building an alphabet from a keyword?
+ The unused letters remain in alphabetical order
- It has only 25 keys
- It changes the word lengths
! Recovering a few letters lets you deduce the run around them.
? With keyword MONARCHY, plaintext E becomes…
= R
! Fifth letter of MONARCHYBDEFG…
@mission
A keyword was used. Try the dictionary attack, or solve it by hand.
%% keyword key=SPHINX | ASK ME A RIDDLE AND I WILL ANSWER WITH ANOTHER RIDDLE | A guardian with a famous question.
@further
- A stronger variant writes the keyword over a grid and reads the columns, which destroys the ordered tail.

=== homophonic | Homophonic substitution | 11 | substitution,homophonic,frequency
@concept
Give common letters several disguises. If E has twelve different symbols and you choose among them at random, no symbol is unusually common.
@why
Frequency analysis had made simple substitution useless. The first known remedy is a cipher prepared at Mantua in 1401 for letters with Simeone de Crema, which gave each vowel several symbols. Somebody there already knew how letters are counted.
@how
Allocate two-digit numbers in proportion to frequency: about 13 for E, 9 for T, 8 for A, and one each for J, Q, X, Z. For letter $\ell$ with $h_\ell$ homophones, each symbol appears about

$$f(\text{symbol}) = \frac{f(\ell)}{h_\ell} \approx 1\%$$

**Encrypt** each letter by picking any of its symbols. EVERETT might be ‹10 41 23 20 28 01 08›: four different numbers for the three Es and none repeated. **Decrypt** with one table lookup per number; there is never any ambiguity.
@watch
{{cipher:homophonic}}
@try
Encipher EEEEEEEE and count how many different numbers you get. Then encipher a paragraph and look for a peak.
{{diy:homophonic}}
@break
**Recognise it:** more than 26 symbols, almost flat. **Break it** by contacts instead of counts. Homophones for the same letter keep the same *neighbours*: Q’s one symbol is always followed by one of a few symbols, and those must all be U. Repeated sequences appear when the clerk picks the same symbol out of habit. A hill climber that assigns letters to symbols works well with a few hundred characters.
@world
The Zodiac’s 408-symbol message of 1969 used homophones. Donald and Bettye Harden, a teacher and spouse, solved it within days of publication by guessing it would begin with I and contain KILL. See [[zodiac]].
@test
? What does homophonic substitution flatten?
+ Single-symbol frequencies
- Digraph and contact patterns
- The length of the message
! Contacts survive, and they are how it is broken.
? Q usually gets only one homophone because…
+ It is rare
- It is always followed by U
- It has no number
! Symbols are shared out in proportion to frequency.
@mission
The table comes from the word below. Use the instrument above, with key NIGHTJAR.
%% homophonic key=NIGHTJAR | MANY FACES ONE VOICE | Set the key first, then switch to Decrypt.
@further
- The [[great-cipher|Great Cipher of Louis XIV]] used syllables, not letters, and lasted two centuries.
- Verbose homophonic systems are a live hypothesis for the [[voynich]] manuscript’s statistics.

=== nomenclator | Nomenclators | 10 | substitution,homophonic,codes
@concept
Half code, half cipher: an alphabet of symbols (often with homophones) together with a list of whole words, names and syllables. It ran European diplomacy from the 14th century to the 19th.
@why
Names are the most dangerous words. A codebreaker who knows a letter concerns the King of Spain hunts for KING and SPAIN. Turning them into single numbers removes the target.
@how
Our small example has thirteen code words. SEND THE KING GOLD becomes

~~~
370   380   310    38 49 12 36
SEND  THE   KING   G  O  L  D
~~~

Good nomenclators added **nulls** (meaningless symbols), signs meaning *delete the previous group*, and separate symbols for common syllables. The largest had 50,000 entries.
@watch
{{cipher:nomenclator}}
@try
Write a message using none of the listed names, then the same with them. Which looks easier to attack?
{{diy:nomenclator}}
@break
**Recognise it:** mostly low numbers with occasional outsiders. **Break it** in layers: solve the alphabet by homophonic methods, then infer the code words from context. “310 of 322 is dead” is not hard to complete. Clerks made it easier by enciphering only the sensitive words and leaving the rest in clear.
@world
Mary, Queen of Scots, used a nomenclator with 23 letter symbols and about 36 word symbols. In 2023 George Lasry, Norbert Biermann and Satoshi Tomokiyo deciphered 57 previously unidentified letters of hers in the French national library: roughly 50,000 words of new history. See [[mary]].
@test
? Why give KING its own symbol?
+ To remove a predictable word that breakers would look for
- To make the message longer
- Because K is rare
! Probable words are the codebreaker’s best entry.
? A null is…
+ A meaningless symbol inserted to confuse
- The number zero in all ciphers
- A lost letter
! It breaks up statistics and repeated patterns.
@mission
The key is CHARTLEY, the house where Mary was held. Use the instrument.
%% nomenclator key=CHARTLEY | SEND MONEY TO THE AMBASSADOR | 370 is SEND and 360 is MONEY.
@further
- One-part nomenclators listed words and numbers in the same order. Rossignol’s two-part design shuffled one side: [[great-cipher]].

=== vigenere | Vigenère cipher | 14 | polyalphabetic
@concept
Use a different Caesar shift for each letter, cycling through the letters of a keyword. It was called *le chiffre indéchiffrable*, the indecipherable cipher, for about three hundred years.
@why
A single alphabet cannot hide E. Many alphabets can. Giovan Battista Bellaso published the keyword version in 1553. Blaise de Vigenère described something stronger in 1586, and in the 19th century his name was stuck to Bellaso’s cipher.
@how
Write the key repeatedly under the message and add:

$$c_i \equiv p_i + k_{i \bmod n} \pmod{26}, \qquad p_i \equiv c_i - k_{i \bmod n}$$

~~~
plain   A T T A C K A T D A W N
key     L E M O N L E M O N L E
cipher  L X F O P V E F R N H R
~~~

T appears three times and becomes X, F and F. **Decrypt** by subtracting: L − L = A, X − E = T. In the *tabula recta*, find the key letter’s row, look along it for the ciphertext letter, and read the column heading.
@watch
{{tabula}}
@try
Try a key of one letter (Caesar again), then a key as long as the message.
{{cipher:vigenere}}
{{game:byhand}}
{{diy:vigenere}}
@break
**Recognise it:** letters only, IC between 0.038 and 0.050, flat histogram. **Break it** in two moves.

*First, the key length.* A repeated plaintext fragment that meets the same key letters repeats in ciphertext. The distances between repeats are multiples of the key length.
{{kasiski}}
*Second, the letters.* Split the text into $n$ columns. Each is a Caesar cipher; solve each by frequency.
{{jobtool:vigenere}}
It fails when the message is short compared with the key: about 20 letters per key letter is comfortable, five is a struggle.
@world
The Confederacy used it with a brass disk in the American Civil War, relying largely on three key phrases: *Manchester Bluff*, *Complete Victory* and, near the end, *Come Retribution*. The Union read the traffic routinely. Charles Babbage had found the general attack by the 1850s without publishing; Friedrich Kasiski published it in 1863.
@test
? With key LEMON, the 7th plaintext letter uses which key letter?
= E
! Positions 1 to 5 are L E M O N, 6 is L, 7 is E.
? Repeats in a ciphertext are 15, 30 and 45 letters apart. The key length probably divides…
+ 15
- 7
- 26
! The common factor is 15, so 3, 5 or 15.
? Using a key as long as the message, random and never reused, turns Vigenère into…
+ A one-time pad
- A Beaufort cipher
- An autokey cipher
! No repetition, no attack.
@mission
A Civil War style dispatch, long enough to attack.
%% vigenere key=BLUFF | THE RAILWAY BRIDGE WILL BE DESTROYED TONIGHT AND THE TROOPS WILL CROSS THE RIVER BY BOAT BEFORE THE ENEMY LEARNS THAT THE BRIDGE IS GONE HOLD THE FORD UNTIL THE LAST WAGON HAS CROSSED | Look for the repeated groups that stand for THE and BRIDGE.
@further
- Improvements: [[autokey]], [[runningkey]]. Variants: [[beaufort]], [[gronsfeld]].
- The limit of the idea: [[otp]].

=== autokey | Autokey cipher | 10 | polyalphabetic
@concept
Start with a short keyword, then let the message itself be the rest of the key. The key never repeats because the message does not.
@why
Vigenère knew that the weakness of a repeated key is the repetition. This, from his 1586 *Traicté des Chiffres*, is the cipher he actually deserves credit for.
@how
~~~
plain   A T T A C K A T D A W N
key     L E M O N A T T A C K A
cipher  L X F O P K T M D C G N
~~~

$$c_i \equiv p_i + k_i \;(i < n), \qquad c_i \equiv p_i + p_{i-n} \;(i \ge n)$$

**Decrypt** progressively: use LEMON to recover ATTAC, append those letters to the key, use them to recover the next five, and so on. One mistake spoils every $n$th letter after it.
@watch
{{cipher:autokey}}
@try
Encipher a long message with key A. What does each letter become? (The sum of itself and the one before.)
{{diy:autokey}}
@break
**Recognise it:** flat like Vigenère, but the Kasiski and IC tests find *no* period. **Break it** by using the fact that the key is English. Guess that THE occurs. Subtract it at each position; where the result looks like English, you have found a piece of plaintext $n$ letters earlier. That piece is itself key for another place, and the solution chains outwards.
{{crib}}
@world
It was barely used in its own time, because one garbled letter wrecked a message. The idea returned in modern form: in cipher block chaining each block is mixed with the previous *ciphertext* block. See [[modes]].
@test
? Why does the Kasiski examination fail on autokey?
+ The key does not repeat with a fixed period
- The ciphertext is too short
- It uses numbers
! There is no cycle to find.
? With keyword LEMON, plaintext letter 8 is enciphered using…
+ Plaintext letter 3
- Key letter 3
- Ciphertext letter 7
! After the 5-letter primer, the key is the plaintext shifted by 5.
@mission
The primer is QUEEN. Work five letters at a time or use the tool.
%% autokey key=QUEEN | THE MESSAGE IS ITS OWN KEY | T comes from subtracting Q.
@further
- Ciphertext autokey, where ciphertext becomes the key, is worse: the enemy already holds the ciphertext.

=== beaufort | Beaufort cipher | 8 | polyalphabetic
@concept
Vigenère turned round: subtract the *plaintext from the key* instead of adding. The happy result is that encryption and decryption are the same operation.
@why
One procedure means half the training and fewer mistakes. It is named after Admiral Sir Francis Beaufort, of the wind scale, and was published on a card in 1857.
@how
$$c \equiv k - p \pmod{26}, \qquad p \equiv k - c \pmod{26}$$

~~~
plain   A T T A C K
key     L E M O N L
cipher  L L T O L B
~~~

Check the second letter: E(4) − T(19) = −15 ≡ 11, L. Reverse it: E(4) − L(11) = −7 ≡ 19, T. In the table: go down the plaintext column to the key letter, then read the row label.
@watch
{{cipher:beaufort}}
@try
Encipher a message, paste the result back in as plaintext with the same key, and encipher again.
{{diy:beaufort}}
@break
**Recognise it:** statistically identical to Vigenère. **Break it:** find the period in the same way. Each column is now a *reversed* Caesar alphabet, $c = k - p$. Apply Atbash to the whole ciphertext and it turns into ordinary Vigenère with a changed key.
@world
The Hagelin M-209, carried by American troops in the Second World War, is a Beaufort cipher with a mechanical key generator, which is why the same machine enciphers and deciphers. See [[hagelin]].
@test
? Beaufort’s practical advantage is that…
+ The same operation enciphers and deciphers
- It has a longer key
- It hides the period
! It is reciprocal.
? Key K (10), plaintext D (3). The ciphertext letter is…
= H
! 10 − 3 = 7, H.
@mission
Key ANCHOR.
%% beaufort key=ANCHOR | THE WIND IS RISING FROM THE WEST | Key minus ciphertext gives plaintext.
@further
- “Variant Beaufort”, $c = p - k$, is simply Vigenère decryption used to encrypt.

=== gronsfeld | Gronsfeld cipher | 7 | polyalphabetic
@concept
Vigenère with digits for a key: each digit is a shift from 0 to 9.
@why
Numbers are easy to remember, to disguise and to send. Gaspar Schott described it in 1665 and credited a Count Gronsfeld. No table is needed: you can count along the alphabet on your fingers.
@how
~~~
plain   A T T A C K
key     3 1 4 3 1 4
cipher  D U X D D O
~~~

$c_i \equiv p_i + d_{i \bmod n}$ with $0 \le d \le 9$. Decrypt by counting back. A key of $n$ digits has $10^n$ values where Vigenère has $26^n$.
@watch
{{cipher:gronsfeld}}
@try
Use the key 0000. Then 1111. What do you recognise?
{{diy:gronsfeld}}
@break
**Recognise it:** like Vigenère. **Break it** more easily: each letter can come from only ten plaintext letters. Test a probable word: ciphertext D can hide only D, C, B, A, Z, Y, X, W, V, U. Write the ten options under each letter and read across for words.
{{jobtool:vigenere}}
@world
It was popular in 19th-century Europe with travellers and conspirators. Jules Verne built the plot of *La Jangada* (*Eight Hundred Leagues on the Amazon*, 1881) round a Gronsfeld cryptogram, and a reader solved it before the last instalment appeared.
@test
? How many keys has a 4-digit Gronsfeld?
+ 10,000
- 456,976
- 40
! Ten to the fourth. Vigenère with 4 letters has 26 to the fourth, 456,976.
? Which plaintext letter can NOT produce a ciphertext J?
+ Q
- J
- A
! J minus 0 to 9 gives J back to A.
@mission
The key is a year: 1665.
%% gronsfeld key=1665 | COUNT YOUR LETTERS ON YOUR FINGERS | Count back 1, 6, 6, 5 and repeat.
@further
- A long random number string in place of the key makes this a one-time pad in digits, which is how numbers-station messages work.

=== runningkey | Running-key cipher | 9 | polyalphabetic
@concept
Vigenère with a key as long as the message, taken from a book. Both sides own the same edition and agree a page and line.
@why
No repetition, so no Kasiski. And the key can be “stored” in an innocent novel on a shelf.
@how
~~~
plain   A T T A C K
key     I T W A S T      (It was the best of times…)
cipher  I M P A U D
~~~

$c_i \equiv p_i + b_i$, where $b$ is the book. Decrypt by subtracting the same passage.
@watch
{{cipher:runningkey}}
@try
Use the opening of a book you know. Then see how much damage a misprint or a different edition does.
{{diy:runningkey}}
@break
**Recognise it:** no period, IC near 0.038 but with slight excesses. Two English texts added together are not random: E + E gives I, so I is over-represented, and so are other sums of common letters. **Break it:** drag a probable word along. Where it is right, the *key* also reads as English, and each side extends the other.
{{crib}}
The redundancy of English is about 75%, so two layers of it cannot both hide.
@world
Running keys served agents who could carry a novel but not a codebook. The Venona break in the 1940s reached a similar situation by a different road: two messages under the same pad subtract to $P_1 - P_2$, which is attacked in just this way.
@test
? A running key has no period. Why is it still breakable?
+ The key is English, so it is predictable
- Books are always short
- The enemy can count the pages
! Both the message and the key carry language statistics.
? What must a key be, besides long, to be unbreakable?
+ Random and used once
- Taken from a rare book
- Written in Latin
! Then nothing in it can be predicted.
@mission
The key is the opening of a famous novel by Dickens: *It was the best of times, it was the worst of times.*
%% runningkey key=ITWASTHEBESTOFTIMESITWASTHEWORSTOFTIMES | BOOKS CAN HIDE MORE THAN STORIES | First letter: subtract I.
@further
- [[otp]] replaces the book with true randomness and becomes perfect.

=== alberti | Alberti cipher | 9 | polyalphabetic,machines
@concept
Two disks, one inside the other. Encipher a few letters, turn the inner disk, encipher a few more. This is the birth of polyalphabetic encryption.
@why
Leon Battista Alberti, the Florentine architect, was asked by a papal secretary about ciphers. In about 1467 he replied with *De Cifris*, which contains the West’s earliest frequency analysis *and* the invention meant to defeat it.
@how
The inner alphabet is scrambled, not in order. With the disk at offset $s_j$ during block $j$:

$$c = \pi\big((p + s_j) \bmod 26\big), \qquad p = \pi^{-1}(c) - s_j$$

Our version turns the disk by a fixed step after a fixed number of letters. Alberti’s own instructions were better: turn whenever you like and signal the turn with a capital letter in the ciphertext, or let digits in the plaintext trigger it. **Decrypt** by setting the same start and turning at the same moments.
@watch
{{alberti}}
@try
{{cipher:alberti}}
{{diy:alberti}}
@break
**Recognise it:** a period equal to 26 blocks at most; within a block it is a simple substitution. **Break it:** gather letters enciphered at the same disk position. Short blocks starve you of statistics, but all positions share *one* scrambled alphabet slid along itself, and once a few positions are aligned, their counts can be added together.
@world
Every rotor machine is an Alberti disk with wires. The Union’s cipher disk in the American Civil War and the US Army Signal Corps disk of 1914 are his too, usually with less careful instructions.
@test
? What did Alberti do that no known Western author had done before?
+ Change the cipher alphabet in the middle of a message
- Use a secret key
- Write a letter in code
! That is polyalphabetic substitution.
? Turning the disk after every letter makes it most like…
+ A rotor
- A rail fence
- A codebook
! One step per letter is exactly how a rotor behaves.
@mission
Disk keyword FLORENCE, start 0, turn 3 places after every 4 letters: the default setting of the instrument above.
%% alberti key=FLORENCE start=0 period=4 step=3 | TURN THE DISK AND THE WORLD CHANGES | Switch the tool to Decrypt and paste.
@further
- Alberti also wrote the first modern treatise on painting, with the geometry of perspective.
- The hardware has its own lesson: [[alberti-disk]].

=== trithemius | Trithemius cipher | 7 | polyalphabetic
@concept
A shift that grows by one with each letter: 0, 1, 2, 3… It is the simplest machine-like cipher possible.
@why
The abbot Johannes Trithemius gave the *tabula recta*, a square of 26 shifted alphabets, in his *Polygraphia*, printed in 1518: the first printed book on cryptology. He wanted a different alphabet for every letter with nothing to memorise.
@how
$$c_i \equiv p_i + i \pmod{26}$$

~~~
plain   A T T A C K
shift   0 1 2 3 4 5
cipher  A U V D G P
~~~

Decrypt by subtracting 0, 1, 2… There is no key, so knowing the method is knowing everything.
@watch
{{cipher:trithemius}}
@try
Encipher AAAAAAAA. You have made the alphabet. That regularity is the flaw.
{{diy:trithemius}}
@break
**Recognise it:** double letters in the plaintext become *consecutive* letters: LL gives a pair like XY. **Break it:** subtract the position number. If the start is unknown, there are only 26 to try.
@world
His earlier *Steganographia* looked like a book of angel-summoning and was banned by the Church from 1609 to 1900. The first two parts were known to be about hidden writing. In the 1990s Thomas Ernst and Jim Reeds separately showed that the third, supposedly pure magic, was enciphered too.
@test
? Why is the Trithemius cipher weak although it uses 26 alphabets?
+ There is no key: the sequence is always the same
- It repeats letters
- It only works in Latin
! Kerckhoffs’s principle in one example.
? BOOK enciphered from shift 0 gives…
= BPQN
! B+0, O+1, O+2, K+3.
@mission
Shifts 0, 1, 2, 3…
%% trithemius | THE ABBOT SPOKE WITH ANGELS | The first letter is unchanged.
@further
- Add a keyword to choose the shifts and you get [[vigenere]]: one small idea away, and it took 35 more years.

=== otp | One-time pad | 11 | polyalphabetic,information theory
@concept
A Vigenère whose key is truly random, as long as the message, and never used again. It cannot be broken: not “has not been”, *cannot*.
@why
Gilbert Vernam of AT&T automated tape-based encryption in 1917, and Joseph Mauborgne of the US Army saw that the key tape must be random and never repeat. A banker, Frank Miller, had described the same system for telegrams in 1882. It was forgotten until 2011.
@how
$c_i \equiv p_i + k_i \pmod{26}$ or, for bits, $c = p \oplus k$. Suppose you intercept EQNVZ. The pad could be XMCKL, giving HELLO. It could equally be some other five letters giving LATER, or MONEY, or any five-letter word. All pads are equally likely, so all messages are too:

$$\Pr[P=p \mid C=c]=\Pr[P=p]$$

The ciphertext tells you the length and nothing else.
@watch
{{otp}}
@try
{{cipher:otp}}
{{diy:otp}}
@break
The mathematics cannot be attacked, so people attack the four conditions. *Random? As long as the message? Never reused? Secret?* Reuse is fatal:

$$C_1 - C_2 = (P_1+K)-(P_2+K)=P_1-P_2$$

The key has vanished, and two English texts remain.
{{nonce}}
{{twotime}}
@world
The Moscow to Washington hotline of 1963 used one-time tape. Soviet diplomats used pads throughout the war, until in 1942 a factory under pressure printed about 35,000 pages twice. That mistake became [[venona]].
@test
? An attacker with infinite computing power gets what from a properly used pad?
+ The length of the message only
- The message, eventually
- The first letter
! Every message of that length fits some pad.
? Which mistake destroyed Soviet pad security?
+ Pages were used twice
- The pads were too short
- The letters were numbers
! Duplicate pages let analysts cancel the key.
? Why is the pad not used for everything?
+ You must first deliver as much secret key as you will ever send data
- It is too slow to compute
- It needs a quantum computer
! Key distribution is the whole cost.
@mission
Captured pad page: QJXVLWTEMZRDKP.
%% otp key=QJXVLWTEMZRDKP | TRUE RANDOMNESS | Subtract the pad.
@further
- Quantum key distribution tries to deliver pads by physics: [[bb84]].
- Stream ciphers imitate a pad with a short key: [[chacha20]].

=== railfence | Rail fence cipher | 7 | transposition
@concept
Write the message in a zigzag across several lines, then read it line by line. Letters are moved and never changed.
@why
It needs no equipment, no table and no written key: only a number. It is often said to have been used in the American Civil War.
@how
WEAREDISCOVERED on 3 rails:

~~~
W . . . E . . . C . . . R . .
. E . R . D . S . O . E . E .
. . A . . . I . . . V . . . D
~~~

Read across: WECR ERDSOEE AIVD. The zigzag repeats every $2(r-1)$ letters. **Decrypt:** draw the empty zigzag, count how many letters each rail holds (4, 7, 4), fill the rails in order, then read the zigzag.
@watch
{{cipher:railfence}}
@try
At what number of rails does the message come out unchanged? (When the rails outnumber the letters.)
{{diy:railfence}}
@break
**Recognise it:** normal English letter counts and nonsense order. **Break it:** the only key is the number of rails, so try 2, 3, 4… For 2 rails, split the text in half and interleave.
@world
It survives mainly in puzzles. Its importance is that it shows the second great principle, transposition, in the smallest possible form.
@test
? On 2 rails, HELLO becomes…
= HLOEL
! H L O on top, E L below.
? How many useful keys are there for a 20-letter message?
+ About 18
- 26
- 20!
! 2 to 19 rails.
@mission
You are told the clerk is lazy: no more than five rails.
%% railfence rails=4 | THE FENCE RUNS ALONG THE RIVER TO THE MILL | Try 2, 3, 4, 5.
@further
- Combine with a substitution and each hides the other’s weakness: that is a *product cipher*, the pattern of all modern ones.

=== scytale | Scytale | 7 | transposition
@concept
Wind a strip of leather round a rod, write along the rod, unwind. The letters are scattered along the strip. The key is the thickness of the rod.
@why
Plutarch and Aulus Gellius describe Spartan commanders carrying matching rods. That makes it the oldest *device* in military cryptography, if they are right.
@how
A rod with $f$ faces is a grid with $f$ rows. WEAREDISCOVERED with 3 faces:

~~~
W E A R E
D I S C O
V E R E D
~~~

Reading round the rod means reading down the columns: WDV EIE ASR RCE EOD. For a message filling the grid, letter $i$ (from 0) moves to position $\lfloor i/w\rfloor + f\,(i \bmod w)$, with $w$ the row length. **Decrypt** by winding on an equal rod: write the ciphertext in columns of $f$ and read the rows.
@watch
{{cipher:scytale}}
@try
Cut a paper strip, wind it round a pencil, write, unwind, and try a thicker pen.
{{diy:scytale}}
@break
**Recognise it:** English letter counts. **Break it:** try each number of faces. Or wind the strip on a *cone*: at some thickness, words begin to appear.
@world
Whether Spartans really used it as a cipher is disputed. The historian Thomas Kelly argued in 1998 that early sources use *skytale* simply for a message stick and that the cipher story is a later invention. We present the mechanism as fact and the Spartan practice as tradition.
@test
? What is the scytale’s key?
+ The circumference of the rod
- The colour of the leather
- The first letter
! It sets how many letters go round once.
? The claim that Sparta used it for encryption is…
+ Reported by later authors and disputed
- Proved by surviving rods
- A modern invention
! No cipher scytale survives.
@mission
The rod has 5 faces.
%% scytale faces=5 | HOLD THE PASS UNTIL THE MOON IS FULL AND THEN RETREAT TO THE SEA | Write in columns of 5 and read across.
@further
- Add a keyword to change the order of the columns: [[columnar]].

=== columnar | Columnar transposition | 11 | transposition
@concept
Write the message in rows under a keyword, then copy out the columns in alphabetical order of the keyword’s letters.
@why
It gives a memorable key and many possibilities: a keyword of 10 letters has $10! = 3{,}628{,}800$ orders. It was a workhorse from the 17th century to the Second World War.
@how
Keyword ZEBRA:

~~~
Z E B R A
5 3 2 4 1
W E A R E
D I S C O
V E R E D
~~~

Column A first: EOD, then B: ASR, E: EIE, R: RCE, Z: WDV. Result EODASREIERCEWDV. **Decrypt:** 15 letters over 5 columns is 3 each; cut the ciphertext into threes and place each under its key letter. If the last row is incomplete, the leftmost columns are one longer, which is the fiddly part.
@watch
{{cipher:columnar}}
@try
Encipher a message whose length is not a multiple of the key length. Which columns are longer?
{{diy:columnar}}
@break
**Recognise it:** English counts, broken pairs (few TH, HE). **Break it:** guess the number of columns, cut the text, and slide columns beside each other. Good neighbours make common pairs. Q needs U beside it. H likes T before it.
{{jobtool:columnar}}
@world
German diplomats and the French resistance used it, and so did the IRA in the 1920s: a cache of its enciphered letters was solved only in 2005 to 2008 by James Gillogly, working with the historian Thomas Mahon.
@test
? A 7-letter keyword without repeats allows how many column orders?
+ 5,040
- 49
- 823,543
! 7! = 5,040.
? Why are E and T still the commonest letters?
+ Transposition moves letters without changing them
- The keyword contains them
- Chance
! Letter counts are invariant.
@mission
The keyword is a metal.
%% columnar key=SILVER | THE CONVOY LEAVES HARBOUR AT MIDNIGHT WITHOUT LIGHTS | Six letters; second to gold.
@further
- Do it twice: [[double]]. Order repeated key letters differently: [[myszkowski]].

=== double | Double transposition | 10 | transposition
@concept
Columnar transposition, then columnar transposition again, usually with a different keyword.
@why
One pass leaves whole columns intact to be slid together. The second pass cuts those columns into fragments. It was perhaps the strongest cipher practical for a lone agent with paper.
@how
WEAREDISCOVERED with ZEBRA gives EODASREIERCEWDV. Put that under STRIPE:

~~~
S T R I P E
E O D A S R
E I E R C E
W D V
~~~

Columns in the order E, I, P, R, S, T: RE AR SC DEV EEW OID. **Decrypt** in reverse order, STRIPE first and then ZEBRA. The composition of two permutations is a permutation, $\sigma_2\circ\sigma_1$, but one with no simple column structure.
@watch
{{cipher:double}}
@try
Use the same key twice, then two different keys. Follow one letter through both.
{{diy:double}}
@break
**Recognise it:** English counts; single-column solvers fail. **Break it:** the classic weakness is several messages of the *same length* with the same keys. Their letters move identically, so you can stack them and anagram all of them at once. For single messages, George Lasry and colleagues showed in 2014 that hill climbing with divide-and-conquer can work, solving Klaus Schmeh’s challenge with keys of 20 to 25 letters.
@world
SOE agents in occupied Europe used it with keys taken from memorised poems. Leo Marks, SOE’s head of codes, saw that a captured agent could be tortured for a poem but not for a random key printed on silk and cut off after use. He wrote original poems too; one of them, *The Life That I Have*, was for Violette Szabo.
@test
? What makes double transposition much weaker?
+ Sending several messages of equal length with the same keys
- Using long keywords
- Leaving out spaces
! Multiple anagramming attacks them together.
? Two transpositions in a row are…
+ Still a transposition, but without neat columns
- A substitution
- The same as the first alone
! Permutations compose into permutations.
@mission
First key LOTUS, second key RIVER. (Repeated letters are numbered from the left.)
%% double key=LOTUS key2=RIVER | THE LIFE THAT I HAVE IS ALL THAT I HAVE | Undo RIVER first.
@further
- The CIA’s [[kryptos]] K3 passage is a transposition of this general kind.

=== route | Route transposition | 7 | transposition
@concept
Write the message in a rectangle and read it off along an agreed path: a spiral, a zigzag, up one column and down the next.
@why
Geometry is easier to remember than a keyword. A route can be explained in one sentence.
@how
WEAREDISCOVERED in 5 columns, spiral inwards from the top right, clockwise:

~~~
W E A R E
D I S C O
V E R E D
~~~

Down the right side E O D, along the bottom E R E V, up the left D W, along the top E A R, then C S I. **Decrypt:** draw the same rectangle, trace the route writing letters as you go, then read the rows.
@watch
{{cipher:route}}
@try
Compare the spiral with a simple zigzag of columns. Which leaves longer readable fragments? (Look along the edges.)
{{diy:route}}
@break
**Recognise it:** English counts with runs of *reversed or intact words* where the route follows a row. **Break it:** factor the length to get possible rectangles, then try the handful of likely routes. Long fragments give the path away.
@world
Anson Stager’s cipher for the Union in the American Civil War routed whole *words*, with code words for names and meaningless filler. The Confederacy is said to have printed intercepts in newspapers asking for help.
@test
? A route cipher message has 35 letters. Likely rectangles are…
+ 5 × 7 and 7 × 5
- 6 × 6
- Any shape
! The sides multiply to the length when the grid is full.
? What gives a spiral route away?
+ Long pieces of plaintext along the outer edge
- A flat histogram
- The letter Q
! A spiral follows whole rows and columns.
@mission
Six columns, spiral in from the top right, clockwise: the instrument’s default.
%% route cols=6 | FOLLOW THE PATH INWARD UNTIL IT STOPS | Paste it into the tool and choose Decrypt.
@further
- Turning grilles are a mechanical cousin: a square card with holes, rotated four times. The German army tried them in 1916 for about four months.

=== myszkowski | Myszkowski transposition | 7 | transposition
@concept
A columnar transposition that treats repeated key letters differently: columns with the same letter are read *together*, across, row by row.
@why
Émile Myszkowski proposed it in 1902. Ordinary columnar just numbers repeated letters from the left. Making the repeats behave differently breaks up the uniform columns that a cryptanalyst depends on.
@how
Keyword TOMATO:

~~~
T O M A T O
4 3 2 1 4 3
W E A R E D
I S C O V E
R E D
~~~

A alone: RO. M alone: ACD. The two Os together, row by row: ED SE E. The two Ts together: WE IV R. Result RO ACD EDSEE WEIVR. **Decrypt:** count the letters each group should hold, cut the ciphertext, and fill single columns downwards, shared columns across.
@watch
{{cipher:myszkowski}}
@try
Use a keyword with no repeats. It is now exactly columnar.
{{diy:myszkowski}}
@break
**Recognise it:** as columnar, but the standard solver finds only part of the text. **Break it:** let the solver allow tied columns. Because tied columns are read across, digraphs from the plaintext can survive: in the example ED and WE are still intact.
@world
It never saw wide use. It is a good example of a *complication*: a change that makes life harder for the operator and only slightly harder for the enemy.
@test
? How are columns with equal key letters read?
+ Together, row by row
- Left to right as separate columns
- They are skipped
! That is the only difference from ordinary columnar.
? Which keyword makes Myszkowski identical to columnar?
+ PLANET
- BANANA
- TOMATO
! PLANET has no repeated letters.
@mission
%% myszkowski key=BANANA | READ THE TWINS TOGETHER ACROSS THE ROWS | BANANA has three As, two Ns and one B.
@further
- Compare how each version treats the same message on the [[compare]] page.

=== playfair | Playfair cipher | 13 | digraphic,substitution
@concept
Encipher letters two at a time, using a 5 × 5 square filled from a keyword. There are 676 letter pairs in place of 26 letters, so single-letter statistics blur.
@why
Charles Wheatstone invented it in 1854 and Lyon Playfair promoted it. When the Foreign Office objected that it was too complicated, Wheatstone offered to teach three of four boys from a nearby school in fifteen minutes. “That is very possible,” said the under-secretary, “but you could never teach it to attachés.”
@how
Square from MONARCHY (I and J share):

~~~
M O N A R
C H Y B D
E F G I K
L P Q S T
U V W X Z
~~~

Split into pairs, put X between doubles, and pad the end: HI DE TH EG OL DX. Then:

1. **Same row:** take the letters to the right. EG → FI.
2. **Same column:** take the letters below.
3. **Rectangle:** keep the row, swap columns. HI: H is in row 2, I in column 4, giving B; I in row 3, H’s column 2, giving F. HI → BF.

Result BF CK PD FI MP BZ. **Decrypt** the same way, moving left and up.
@watch
{{cipher:playfair}}
@try
Find a pair that enciphers to its own reverse. In a rectangle AB → CD, the pair BA always gives DC. Remember that.
{{guide:playfair}}
{{diy:playfair}}
@break
**Recognise it:** even length, at most 25 different letters, no J, and *no doubled letter in any pair*. **Break it:** use the reversal rule. Words such as RECEIVER, DEPARTED contain RE…ER, DE…ED, giving pairs that mirror each other. Common pairs TH, HE, IN, ER can be guessed. By machine, simulated annealing on the square:
{{jobtool:playfair}}
It needs about 100 letters or more. No letter ever enciphers to itself.
@world
In August 1943 the coastwatcher Reg Evans used Playfair in the Solomon Islands to report survivors of PT-109, commanded by John F. Kennedy. The message could have been read by the Japanese within hours. It was enough to be faster.
@test
? How is BALLOON split for Playfair?
+ BA LX LO ON
- BA LL OO N
- BA LO LO NX
! X goes between the doubled Ls. The Os then fall in different pairs.
? Which observation rules out Playfair?
+ A ciphertext pair such as TT
- No letter J
- An even length
! Playfair never outputs a doubled pair.
? If TH enciphers to PD, then HT enciphers to…
= DP
! Reversed pairs give reversed results.
@mission
Square keyword: SOLOMON.
%% playfair key=SOLOMON | THE BOAT IS SUNK SEND A CANOE AT NIGHT | Build the square S O L M N first.
@further
- Dorothy Sayers has Lord Peter Wimsey solve one, step by step, in *Have His Carcase* (1932).
- Two squares: [[twosquare]]. Four: [[foursquare]].

=== hill | Hill cipher | 12 | digraphic,mathematics
@concept
Treat blocks of letters as vectors and multiply them by a secret matrix. Every ciphertext letter depends on every plaintext letter in its block.
@why
Lester Hill, a mathematician at Hunter College, published it in 1929. It was the first cipher built entirely from algebra, and the first practical one to mix three or more letters at once.
@how
$$\mathbf{c} \equiv K\mathbf{p} \pmod{26}, \qquad \mathbf{p} \equiv K^{-1}\mathbf{c} \pmod{26}$$

With $K=\begin{pmatrix}3&3\\2&5\end{pmatrix}$, encrypt HE = (7, 4): $3\cdot7+3\cdot4=33\equiv7$ and $2\cdot7+5\cdot4=34\equiv8$, giving HI. LP = (11, 15) gives (78, 97) ≡ (0, 19), AT. HELP → HIAT.

**Decrypt.** $\det K = 9$ and $9^{-1}\equiv3$, so

$$K^{-1}\equiv 3\begin{pmatrix}5&-3\\-2&3\end{pmatrix}\equiv\begin{pmatrix}15&17\\20&9\end{pmatrix}$$

The key works only if $\det K$ shares no factor with 26. See [[matrices]].
@watch
{{matrix}}
@try
{{cipher:hill}}
{{diy:hill}}
@break
**Recognise it:** length a multiple of 2 or 3, IC near random for 3 × 3. **Break it:** it is *linear*. With $n$ known blocks stacked into matrices, $C = KP$, so

$$K \equiv C P^{-1} \pmod{26}$$

Four known letters break a 2 × 2 key, nine a 3 × 3. Ciphertext-only, note that each *row* of the inverse can be found separately: for 3 × 3 that is $26^3$ tries, three times, not $26^9$.
@world
Hill and Louis Weisner patented a geared machine to do the multiplication. It did not sell. The idea, however, is alive: AES’s [[aes-steps|MixColumns]] is a Hill cipher over a different number system, safe because a non-linear layer surrounds it.
@test
? What single property makes Hill easy to break with known plaintext?
+ Linearity
- A small alphabet
- Short keys
! Linear equations can be solved. That is what linear algebra is for.
? Can a matrix with determinant 13 be a key?
- Yes
+ No, 13 shares a factor with 26
- Only for 3 × 3
! It has no inverse mod 26.
? In a 3 × 3 Hill cipher, changing one plaintext letter changes at most…
- One letter
+ Three letters
- Every letter
! Only its own block. That is diffusion, but only locally.
@mission
Key matrix 3 3 2 5, as in the example.
%% hill key="3 3 2 5" | ALGEBRA IS A WEAPON | Multiply by 15 17 / 20 9.
@further
- Hill’s paper is *Cryptography in an Algebraic Alphabet*, American Mathematical Monthly, 1929.

=== bifid | Bifid cipher | 10 | fractionating
@concept
Split each letter into two coordinates, shuffle the coordinates, and recombine them into new letters. Each output letter is made of halves of two different inputs.
@why
Félix Delastelle, a French port official and amateur, published it in 1901. **Fractionation** gives confusion and diffusion together from a single 5 × 5 square.
@how
Square from KEYWORD:

~~~
    1 2 3 4 5
1   K E Y W O
2   R D A B C
3   F G H I L
4   M N P Q S
5   T U V X Z
~~~

~~~
plain    D E F E N D
row      2 1 3 1 4 2
column   2 2 1 2 2 2
~~~

Read the rows and then the columns, in pairs: 21 31 42 22 12 22 = R F N D E D. **Decrypt:** turn the ciphertext into coordinates, 21 31 42 22 12 22, cut the string in half, stack the halves, and read downwards. Long texts are done in blocks of a fixed **period**.
@watch
{{cipher:bifid}}
@try
Change one plaintext letter and see which outputs change. Then set the period to 1.
{{diy:bifid}}
@break
**Recognise it:** 25 letters, IC around 0.045. **Break it:** compare how often letters occur at distance $d$ apart. Coordinates of one letter land about half a period away from each other, so a statistical bump shows the period. Then anneal on the square, scoring by quadgrams, or work from a long crib.
@world
Delastelle worked alone, outside any government. His bifid, trifid and four-square are all still set as puzzles by the American Cryptogram Association, founded in 1929.
@test
? In bifid, each ciphertext letter depends on…
+ Two plaintext letters
- One plaintext letter
- The whole message
! One coordinate from each of two positions.
? With period 1, bifid becomes…
+ No encryption at all
- A Playfair
- A transposition
! Row then column of one letter gives the same letter back.
@mission
Key GARDEN, period 7.
%% bifid key=GARDEN period=7 | HALF OF ONE AND HALF OF ANOTHER | Set both key and period in the tool.
@further
- Three coordinates: [[trifid]]. Coordinates sent through a transposition: [[adfgvx]].

=== trifid | Trifid cipher | 8 | fractionating
@concept
Bifid in three dimensions. Letters live in a 3 × 3 × 3 cube of 27 cells, so each has three coordinates and each output mixes three inputs.
@why
More pieces mean more mixing. Twenty-seven cells also give room for the whole alphabet and one extra symbol, so I and J need not share.
@how
Each letter becomes (layer, row, column), each from 1 to 3. For a block of period 6, write the coordinates vertically, read all six layers, then all rows, then all columns: 18 digits, regrouped in threes to make 6 new letters. DEFEND with key KEYWORD becomes EWPBOL. **Decrypt:** expand the ciphertext to 18 digits, cut into three rows of six, read down.

$$27 = 3^3 \quad\text{just as}\quad 25 = 5^2$$
@watch
{{cipher:trifid}}
@try
Compare the IC of a long text under bifid and trifid. Trifid should be flatter.
{{diy:trifid}}
@break
**Recognise it:** 27 symbols, often a + or a full stop among the letters. **Break it:** find the period statistically, then anneal the cube. More text is needed than for bifid because the statistics are fainter.
@world
It was published in 1902 and seldom used in the field: three-way bookkeeping by candlelight invites mistakes. Ease of use defeats strength in most real decisions.
@test
? How many cells does the trifid cube have?
= 27
! 3 × 3 × 3.
? Each trifid ciphertext letter depends on how many plaintext letters, at most?
- 2
+ 3
- 27
! One coordinate from each of three.
@mission
Key SUMMIT, period 5.
%% trifid key=SUMMIT period=5 | THREE DIMENSIONS OF SECRECY | Switch to Decrypt in the tool.
@further
- With five bits a letter and a permutation of bits you are one step from modern block ciphers: [[des]].

=== foursquare | Four-square cipher | 8 | digraphic
@concept
Playfair with four 5 × 5 squares. Two hold the plain alphabet, two are scrambled with different keywords.
@why
Playfair leaks: doubles are forbidden, reversed pairs give reversed output, no letter maps to itself. Delastelle’s layout removes all three faults and is easier to operate, with one rule in place of three.
@how
~~~
a b c d e   E X A M P
f g h i k   L B C D F
l m n o p   G H I K N
q r s t u   O Q R S T
v w x y z   U V W Y Z

K E Y W O   a b c d e
R D A B C   f g h i k
F G H I L   l m n o p
M N P Q S   q r s t u
T U V X Z   v w x y z
~~~

For HE: find h top left (row 2, column 3) and e bottom right (row 1, column 5). The other two corners of the rectangle are F, top right at row 2, column 5, and Y, bottom left at row 1, column 3. HE → FY. HELPME → FYNFNE. **Decrypt** by finding F and Y in the keyed squares and reading the plain corners.
@watch
{{cipher:foursquare}}
@try
Encipher EE. Playfair could not do that.
{{diy:foursquare}}
@break
**Recognise it:** even length, doubled pairs allowed. **Break it:** pair statistics survive: TH always gives the same pair. With known text, each pair places one letter in each keyed square. Then anneal both squares.
@world
Delastelle published it in 1902. The German army used a two-square relative in the Second World War, and both sides solved each other’s digraphic field ciphers routinely.
@test
? How many rules does four-square need?
+ One
- Three
- Four
! Always the rectangle.
? Which weakness of Playfair remains?
+ Each plaintext pair always gives the same ciphertext pair
- Doubled letters are forbidden
- Reversed pairs give reversed output
! It is still a substitution on 625 pairs.
@mission
Keys EXAMPLE and KEYWORD, as in the figure.
%% foursquare key=EXAMPLE key2=KEYWORD | CORNERS OF A RECTANGLE | FY is HE; work the rectangles backwards.
@further
- [[twosquare]] uses half the paper.

=== twosquare | Two-square cipher | 7 | digraphic
@concept
Two keyed squares, one above the other. The first letter of a pair is found in the upper square, the second in the lower, and the rectangle gives the answer.
@why
It is stronger than Playfair and quicker than four-square: a compromise for a clerk in a hurry. It is also called double Playfair.
@how
Upper square EXAMPLE, lower square KEYWORD. To encipher a pair, find the first letter above and the second below. If they are in different columns, take the other two corners of the rectangle. If they are in the *same* column, there is no rectangle, and the pair is left as it is. HELPME → HECMXW.

Look at the first pair: HE stayed HE. About one pair in five is unchanged. **Decrypt** with exactly the same rule: it is an involution.
@watch
{{cipher:twosquare}}
@try
Encipher a paragraph and look for plaintext pairs showing through.
{{diy:twosquare}}
@break
**Recognise it:** even length with fragments of readable text, the famous *transparencies*. **Break it:** use the 20% of transparent pairs as free cribs. Then solve as pair substitution.
@world
The German army and security police used a “Doppelkasten” (double box) from 1941, with a second pass and split lines to disturb the transparencies. Bletchley Park’s hand-cipher sections read a good deal of it anyway.
@test
? What happens when both letters lie in the same column of a vertical two-square?
+ The pair is unchanged
- The letters move down
- An X is inserted
! These transparent pairs are its main weakness.
? Roughly what share of pairs is transparent?
+ 20%
- 1%
- 50%
! One column in five matches by chance.
@mission
Upper keyword NORTH, lower keyword SOUTH.
%% twosquare key=NORTH key2=SOUTH | TWO BOXES ARE BETTER THAN ONE | The rule is its own inverse.
@further
- The horizontal version uses rows and has the same fault.

=== adfgvx | ADFGX and ADFGVX | 13 | fractionating,transposition
@concept
A substitution that splits every letter in two, followed by a columnar transposition that scatters the halves. The whole message is written in only six letters: A, D, F, G, V, X.
@why
Lieutenant Fritz Nebel designed it for the German spring offensive of 1918. Why those letters? In Morse they are ·−, −··, ··−·, −−·, ···−, −··−: as different as possible, so tired operators on bad lines confuse them less.
@how
**Step 1.** In a keyed 5 × 5 square (ADFGX) or 6 × 6 with digits (ADFGVX), each letter becomes its row and column labels. With key KEYWORD, ATTACK → DF XA XA DF DX AA.

**Step 2.** Write those under a second key, CARGO, and read the columns in alphabetical order:

~~~
C A R G O
D F X A X
A D F D X
A A
~~~

A: FDA, C: DAA, G: AD, O: XX, R: XF. Result FDADAAADXXXF. **Decrypt** in reverse: rebuild the columns, read across, look the pairs up. The two halves of one letter may now be far apart, so letter frequencies mean nothing until the transposition is undone.
@watch
{{cipher:adfgvx}}
@try
{{cipher:adfgx}}
{{diy:adfgx}}
{{diy:adfgvx}}
@break
**Recognise it:** at a glance: only 5 or 6 different letters. **Break it:** first undo the transposition. The right column order makes the *pairs* have the uneven statistics of English (IC near 0.066 on pairs), and wrong orders do not. Then solve a simple substitution. Two messages with the same beginning help enormously.
@world
Georges Painvin of the French Bureau du Chiffre broke ADFGX in April 1918 and, after 26 hours without sleep, an ADFGVX message at the start of June that began *Munitionierung beschleunigen*: hurry the munitions. It indicated where the next attack would come, between Montdidier and Compiègne. Painvin lost about 15 kg during the work. He became an industrialist and did not know until the 1960s who had designed the cipher.
@test
? Why were A, D, F, G, V and X chosen?
+ Their Morse signals are hard to confuse
- They are the rarest letters
- They spell a German word
! Fewer transmission errors.
? What must be undone first in an attack?
+ The transposition
- The substitution
- Neither can be undone
! Only then do pairs of symbols correspond to letters.
@mission
Square key MARNE, transposition key PARIS.
%% adfgvx key=MARNE key2=PARIS | SEND SHELLS TO THE FRONT BEFORE 5 | The message contains a digit.
@further
- The full story is in Kahn’s *The Codebreakers*. General solutions of single messages came only with computers.

=== nihilist | Nihilist cipher | 9 | polyalphabetic,fractionating
@concept
Turn letters into two-digit numbers with a Polybius square, do the same with a keyword, and *add* them.
@why
Russian revolutionaries in the 1880s organised against the Tsar partly from prison, where they already knew the square by heart from tapping on walls. Adding a number key took one more step.
@how
Square from ZEBRAS, key RUSSIAN:

~~~
    1 2 3 4 5
1   Z E B R A
2   S C D F G
3   H I K L M
4   N O P Q T
5   U V W X Y
~~~

D = 23 and R = 14, so D enciphers to 37. DYNAMITE → 37 106 62 36 67 47 86 26. It is ordinary addition with carrying, so results run from 22 to 110. **Decrypt** by subtracting the key numbers and reading the square.
@watch
{{cipher:nihilist}}
@try
Encipher UUUU with key UUUU, then AAAA with AAAA. Which numbers can only arise in one way?
{{diy:nihilist}}
@break
**Recognise it:** two-digit numbers with some above 100. **Break it:** the carrying leaks. A value of 22 can only be 11 + 11; 110 only 55 + 55. For each position in the key period, high and low values restrict the key digits sharply. Find the period as for Vigenère, then use the ranges.
@world
A far more elaborate descendant, the VIC cipher, was found by US investigators in the 1950s after a newspaper boy in Brooklyn dropped a nickel and it split open: inside was a microphotograph covered in digits. The defector Reino Häyhänen explained the system in 1957.
@test
? With the ZEBRAS square, what is the value of A?
= 15
! Row 1, column 5.
? Why is ordinary addition worse here than adding without carrying?
+ Extreme totals reveal both numbers
- It is slower
- It makes numbers shorter
! 22 and 110 each have only one explanation.
@mission
Square ZEBRAS, key RUSSIAN, as above.
%% nihilist key=ZEBRAS key2=RUSSIAN | THE WALLS HAVE EARS | Subtract 14, 51, 21, 21, 32, 15, 41 in turn.
@further
- The wall-tapping version: [[tap-code]]. The square itself: [[polybius]].

=== fracmorse | Fractionated Morse | 8 | fractionating,encoding
@concept
Turn the message into Morse with separators, cut it into threes, and give each triple a letter.
@why
Morse letters have different lengths. By chopping the stream at fixed places, each ciphertext letter holds bits of one letter and the gap before the next. Letter boundaries disappear.
@how
Use ‹x› between letters and ‹xx› between words. There are three symbols, so $3^3 = 27$ triples; ‹xxx› never happens, which leaves exactly 26: one per letter.

DEFEND is ‹-..x.x..-.x.x-.x-..›. Pad to a multiple of three and cut:

~~~
-.. x.x ..- .x. x-. x-. .xx
~~~

With the keyed alphabet from ROUNDTABLE assigned to triples in the order ‹...›, ‹..-›, ‹..x›, ‹.-.›…, the result is ESOAVVL. **Decrypt:** letters to triples, join, split at each ‹x›, read the Morse.
@watch
{{cipher:fracmorse}}
@try
Encipher E, then EE, then EEE. The output grows irregularly.
{{diy:fracmorse}}
@break
**Recognise it:** 26 letters with an unusual but not flat distribution, and an IC near 0.045. **Break it:** the triples obey rules: no two breaks can make ‹xxx›, and Morse letters have at most four signs. Guess a crib, write its Morse, and slide it: only three alignments are possible. Hill climb on the 26-letter key, scoring the decoded text.
@world
It is a favourite of puzzle societies. The principle, splitting on a boundary that ignores the original symbols, is the same one that makes Base64 text hard to read by eye.
@test
? Why are exactly 26 triples needed?
+ xxx never occurs, leaving 27 − 1
- Morse has 26 letters
- One is reserved for spaces
! A pleasing coincidence of 3³ − 1.
? What separates letters in the stream?
= X
! One x between letters, two between words.
@mission
Key ROUNDTABLE.
%% fracmorse key=ROUNDTABLE | DOTS AND DASHES IN DISGUISE | Paste into the tool and decrypt.
@further
- [[morsekey]] teaches the code by ear.

=== chaocipher | Chaocipher | 9 | polyalphabetic,machines
@concept
Two alphabets on two wheels, and *both are rearranged after every letter*, in a way that depends on the letter just enciphered.
@why
John F. Byrne, a friend of James Joyce, invented it in 1918 and believed it unbreakable. He showed it to the US Army, the Navy and the State Department and was turned away each time, partly because he would not explain it. He published challenge messages in his 1953 memoir *Silent Years*.
@how
The left alphabet is ciphertext, the right plaintext. For each letter:

1. Find it on the right and read off the left letter at the same position.
2. Rotate both wheels so that this pair is at the top (the *zenith*).
3. Left: lift out the letter at zenith + 1, close the gap, reinsert it at zenith + 13 (the *nadir*).
4. Right: rotate one more, lift out zenith + 2, reinsert at the nadir.

The permutation is constantly churned, and the churn depends on the message, so it is an autokey system. WELLDONE → OAHQHCNY. **Decrypt** by finding letters on the left, then making exactly the same moves.
@watch
{{cipher:chaocipher}}
@try
Encipher AAAAAAAAAA. There is no visible pattern. Then change one early letter: everything after it changes.
{{diy:chaocipher}}
@break
**Recognise it:** flat, no period, 26 letters. **Break it:** ciphertext-only attacks are hard. With known plaintext the starting alphabets can be recovered, because the moves are deterministic: each letter pair fixes a relative position, and contradictions prune the search quickly.
@world
Byrne kept the method in a cigar box. It stayed secret until 2010, when Byrne’s daughter-in-law Patricia gave his papers to the National Cryptologic Museum, and Moshe Rubin worked out the system from them.
@test
? Why did experts decline to assess the Chaocipher?
+ The inventor would not reveal the method
- It was too slow
- It needed electricity
! Secret designs cannot be evaluated.
? What makes it an autokey-type system?
+ The alphabets change according to the letters enciphered
- It uses a book
- It has a keyword
! The state depends on the message itself.
@mission
The instrument’s starting alphabets are the ones used here.
%% chaocipher | A CIGAR BOX FULL OF CHAOS | Decrypt with the default alphabets.
@further
- Byrne appears in Joyce’s *A Portrait of the Artist as a Young Man* as Cranly.
`);
