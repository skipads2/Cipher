CA.module({ n: 'VI', id: 'm6', title: 'The science of codebreaking', blurb: 'Cryptanalysis as a discipline: recognise, measure, guess, search, and exploit what leaks.', intro: 'Twenty-six techniques in the order you would reach for them. Each has a worked example, code you can run in the [[console|programming lab]], and an honest account of when it fails.' }, String.raw`
=== recognise | Recognising cipher families | 12 | analysis,identification
@concept
Before attacking, ask what you are looking at. A few measurements sort nearly every classical cipher into its family in under a minute.
@why
Each attack works on one family only. An hour of anagramming a substitution cipher is an hour lost. Diagnosis comes before surgery.
@how
Work down this list and stop at the first match:

| Observation | Points to |
| Only 2 symbols | Binary, Bacon, Baudot |
| 5 or 6 letters: A D F G X (V) | ADFGX, ADFGVX |
| Digits 1 to 5 in pairs | Polybius |
| Two-digit numbers, some above 100 | Nihilist |
| More than 26 symbols, nearly flat | Homophonic, nomenclator |
| Letter counts like English | Transposition |
| IC near 0.066, wrong letters common | Monoalphabetic |
| Even length, no J, no doubled pair | Playfair |
| IC 0.040 to 0.050, peak at some period | Vigenère family |
| IC near 0.038, no period | Autokey, running key, one-time pad, modern |

**Worked example.** ‹VYCHM TVLVM JFDPV KGFTK…›: 26 letters, IC 0.0416, flat. Not transposition, not simple substitution. Testing periods, the average column IC jumps to 0.067 at 5. Verdict: periodic polyalphabetic, key length 5.
@watch
{{ident}}
Practise the first question by eye: were the letters moved, or replaced?
{{game:family}}
@try
Encipher one paragraph with several ciphers and see what the identifier makes of each. Then shorten it until it goes wrong.
{{cipher:playfair}}
@break
**It succeeds** with 100 letters or more of one system. **It fails** on short texts, where the measurements are noise; on layered ciphers, where you see only the outermost layer; and on text that is not ordinary language. A percentage on a screen is a suggestion. Confirm by breaking it.

~~~
const r = CA.an.identify("your ciphertext here");
r.list.forEach(g => print(g.name, (g.p * 100).toFixed(0) + "%", g.why));
~~~
@world
Bletchley Park’s traffic was sorted before anyone attacked it: by frequency, call sign, length and format. Knowing the *network* a message came from often gave the cipher away without a glance at the text.
@test
? English letter counts, but no readable words. The family is…
+ Transposition
- Vigenère
- Homophonic
! Letters moved, not changed.
? A ciphertext of 200 letters has only A, D, F, G and X. It is…
+ ADFGX
- Bacon
- Playfair
! The alphabet alone identifies it.
? IC 0.065 and the commonest letter is Q. It is…
+ Monoalphabetic substitution
- Transposition
- A one-time pad
! Uneven like English, but relabelled.
@mission
Identify it, then break it. You are told nothing.
%% substitution key=ZEBRASCDFGHIJKLMNOPQTUVWXY | THE FIRST QUESTION IS NEVER WHAT DOES IT SAY BUT WHAT KIND OF THING IS THIS AND THE ANSWER IS USUALLY WRITTEN IN THE COUNTS OF THE LETTERS THEMSELVES | Look at the IC first, then use the substitution solver.
@further
- Practise at speed in the [[identify|identification quiz]], and use the [[reference|reference chart]].

=== patterns | Patterns in ciphertext | 9 | analysis
@concept
Language repeats itself. Good encryption does not. Every visible regularity (repeats, doubles, positions, lengths) is a thread to pull.
@why
A ciphertext carries more than its symbol counts. *Where* things happen narrows the system and suggests words.
@how
Look for:

- **Repeats** of three or more symbols: same plaintext under the same key.
- **Isomorphs**: groups of the same *shape*, such as ABCCA and XQZZX. They show one word under different alphabets.
- **Isologs**: one message sent in two systems or keys.
- **Fixed positions**: headers, signatures, groups that count upwards.
- **Forbidden events**: letters that never double, a letter never against itself.

**Worked example.** In a simple substitution, the word QXXDJ has the shape 1-2-2-3-4. *Apple, annoy, offer, issue* and *allow* fit; *happy* does not. Each extra letter in a pattern cuts the list by about 90%.
@watch
{{pattern}}
@try
Enter ‹XYZZYX› and ‹ABCADEF›. Long words with repeated letters are nearly unique, like fingerprints: MISSISSIPPI has one match.
{{digraphmap}}
@break
~~~
const shape = w => [...w].map(c => w.indexOf(c)).join(".");
CA.data.words.split(" ").filter(w => shape(w.toUpperCase()) === shape("QXXDJ")).forEach(w => print(w));
~~~
**It succeeds** when word divisions survive or a phrase repeats. **It fails** once the text is regrouped in fives and the alphabet changes. Beware too of patterns in noise: a random 500-letter text contains, on average, about seven repeated triples by chance.
@world
Japanese naval messages often opened with the sender’s full title. Allied analysts recognised the *length and shape* of the greeting before they could read a word.
@test
? Which word has the same pattern as QXXDJ?
+ OFFER
- HOUSE
- HAPPY
! 1-2-2-3-4: O F F E R.
? What does a repeated group in a ciphertext suggest?
+ The same plaintext met the same key
- The key is random
- A transmission error
! Unless it is short, when chance may explain it.
@mission
Word divisions kept, alphabet unknown. Begin with the word shaped 1-2-3-1.
%% atbash | THAT WHICH REPEATS REVEALS | The first word is THAT.
@further
- Isomorphs were the main road into [[chaocipher]] and rotor-type systems.

=== frequency | Letter frequency analysis | 12 | analysis,frequency
@concept
Count the letters and match the shape of the counts to the shape of the language. This is cryptanalysis at its oldest and still at its base.
@why
It defeats a keyspace of $4\times10^{26}$ with a pencil. See [[i-frequency]] for the origin; here is the working method.
@how
English frequencies in percent:

| E | T | A | O | I | N | S | H | R | D | L | U |
| 12.7 | 9.1 | 8.2 | 7.5 | 7.0 | 6.7 | 6.3 | 6.1 | 6.0 | 4.3 | 4.0 | 2.8 |

To compare observed counts $O_i$ with expected $E_i$, use the chi-squared statistic:

$$\chi^2 = \sum_{i=A}^{Z}\frac{(O_i-E_i)^2}{E_i}$$

A small value means a good fit. To break a Caesar cipher by machine, compute $\chi^2$ for all 26 shifts and take the smallest.

**Worked example.** WKLV LV: V occurs twice and L twice. With a shift of 3, V→S and L→I: *this is*. One count was enough.
@watch
{{freq:sub}}
@try
{{chi}}
Now do a whole break yourself, one deduction at a time. The page checks each step and explains it.
{{walk:sub}}
The same counts also tell languages apart, and their *shape* survives encryption:
{{langid}}
@break
~~~
const c = CA.enc("caesar", "FREQUENCY ANALYSIS NEEDS A LITTLE TEXT", {shift: 9});
CA.an.caesar(c).sort((a, b) => a.chi - b.chi).slice(0, 5).forEach(r => print(r.shift, r.chi.toFixed(1), r.text));
~~~
**It succeeds** on monoalphabetic ciphers and on single columns of a Vigenère. **It fails** for flat ciphers and struggles below 50 letters. The random error of a count $n$ is about $\sqrt{n}$, so in 100 letters E could show anywhere from 9 to 16.
@world
Printers used the same table: a type case held 12,000 Es for every 200 Zs. Samuel Morse’s partner took the numbers from there.
@test
? A small chi-squared value means…
+ The counts fit English well
- The counts are random
- The text is short
! It measures the misfit.
? Why not simply map the 26 letters in order of frequency?
+ Neighbouring ranks are too close together, so the order varies by chance
- It is forbidden
- It takes too long
! E is reliable. The order of A, O, I, N is not.
@mission
%% keyword key=FLAMINGO | COUNTING IS THE BEGINNING OF WISDOM IN THIS TRADE AND PATIENCE IS THE REST OF IT | Commonest letters first, then THE.
@further
- Every language has its own fingerprint: German E reaches 17%, Finnish favours A, and Spanish A nearly equals E. The IC even names the language: 0.066 for English, about 0.076 for German and French.

=== digraphs | Digraphs and trigraphs | 9 | analysis,frequency
@concept
Pairs and triples of letters say more than single ones. TH, HE, IN, ER; THE, AND, ING. They tell apart letters that have the same frequency.
@why
After E and T, single counts are ambiguous. But A and O keep different company, and H has a unique habit: it comes *after* T and *before* E.
@how
The commonest in English:

| Pairs | TH 3.6% | HE 3.1% | IN 2.4% | ER 2.1% | AN 2.0% | RE 1.9% |
| Triples | THE 1.8% | AND 0.7% | ING 0.7% | ENT | ION | HER |

Rules of company:

- H follows T very often and precedes E.
- Vowels rarely touch each other, and touch almost every consonant.
- N follows vowels; so 80% of the neighbours before N are vowels.
- Q is followed by U.
- Doubles: LL, SS, EE, OO, TT. Never double: H, I, J, K, Q, U, V, W, X, Y (almost).

**Worked example.** Ciphertext has XQM 9 times, the commonest triple. Guess THE: X = T, Q = H, M = E. If M is also the commonest letter, the guess is probably right, and three letters are known.
@watch
{{ngrams}}
@try
{{solver:hill}}
@break
~~~
const t = CA.enc("substitution", CA.clean("the thing that the other thinks is the thing"), {key: "ZEBRA"});
CA.an.ngrams(t, 3).slice(0, 5).forEach(x => print(x[0], x[1], "times; plain", CA.dec("substitution", x[0], {key: "ZEBRA"})));
~~~
**It succeeds** whenever letter order is kept. **It fails** for transpositions, although there the *lack* of TH and HE proves the point: join columns until they return.
@world
Mary Stuart’s and Philip II’s cipher secretaries introduced signs for common pairs exactly because the breakers were counting them.
@test
? What letter most often precedes H in English?
= T
! TH is the commonest pair.
? Which statistic best separates a vowel from a consonant?
+ Variety of neighbours
- Total count
- Position in the alphabet
! Vowels combine with nearly everything.
@mission
Break it with pairs. THE begins two of the words.
%% substitution key=NEIGHBORLYDCFAJKMPQSTUVWXZ | THE COMPANY A LETTER KEEPS TELLS YOU MORE THAN THE NUMBER OF TIMES THAT IT CALLS | Find THE, then TH_T.
@further
- Sukhotin’s algorithm (1962) finds the vowels in an unknown script using only this principle. It has been tried on the [[voynich]] manuscript.

=== ic | Index of coincidence | 11 | analysis,polyalphabetic
@concept
Pick two letters at random from a text. How likely are they to be the same? In English about 6.6%; in random letters 3.8%. That one number tells you how many alphabets were used.
@why
William Friedman wrote it down in 1920 to have a measure that *does not care which letter is which*. A substitution relabels letters and leaves it unchanged. David Kahn called it the most important single publication in cryptology.
@how
With counts $n_A,\dots,n_Z$ and $N$ letters:

$$IC = \frac{\sum_i n_i(n_i-1)}{N(N-1)}$$

For long texts that approaches $\sum p_i^2$: 0.0655 for English, $26\times(1/26)^2=0.0385$ for random.

**Worked example.** AABBBCCCCD: counts 2, 3, 4, 1. $IC=(2+6+12+0)/(10\times9)=20/90=0.22$. Far from random.

To find a key length $k$, cut the text into $k$ columns and average their ICs. At the right $k$, each column is a single Caesar and the number jumps to about 0.066.
@watch
{{ic}}
@try
{{freq:vig}}
{{icx}}
@break
~~~
const c = CA.enc("vigenere", "THE STRENGTH OF A CIPHER LIES IN ITS KEY AND THE KEY LIES IN THE HABITS OF THE PEOPLE WHO CHOOSE IT AND PEOPLE CHOOSE THE SAME THINGS AGAIN AND AGAIN", {key: "CRYPT"});
for (let k = 1; k <= 10; k++) print(k, CA.an.periodIC(c, k).toFixed(3));
~~~
This prints 0.067 at 5 and 0.072 at 10, and about 0.043 elsewhere. The multiples of the true length also peak; take the smallest.

**It succeeds** with roughly 15 letters or more per column. **It fails** on aperiodic ciphers, and for short columns it jumps about.
@world
Friedman’s method let the US Army treat rotor machines as statistics. A coincidence test between two messages also shows whether they were sent at overlapping settings (*in depth*): count the positions where they agree. 1 in 15 means yes, 1 in 26 means no.
@test
? What does the IC of a text become after simple substitution?
+ It stays the same
- It doubles
- It falls to 0.038
! It depends on the set of counts, not their labels.
? An IC of 0.039 means…
+ Close to random: many alphabets or a modern cipher
- Simple substitution
- Transposition
! Random letters give 0.0385.
? The IC peaks at periods 6, 12 and 18. The key length is probably…
= 6
! The others are multiples.
@mission
Compute the IC of AAAB: $\sum n_i(n_i-1)/(N(N-1))$. Give the answer as a decimal.
%% answer | 0.5;1/2;.5 | IC
@further
- For arbitrary symbols the same number is a *collision probability*, and it returns in [[hash-functions]] as the birthday problem.

=== kasiski | Kasiski examination | 11 | analysis,polyalphabetic
@concept
In a periodic cipher, a repeated phrase that lands on the same part of the key gives a repeated piece of ciphertext. The distances between such repeats are multiples of the key length.
@why
Friedrich Kasiski, a retired Prussian major, published it in 1863 and nobody noticed. It ended 300 years of the “indecipherable” cipher. He gave up cryptology for archaeology.
@how
1. Find all repeated groups of three letters or more.
2. Write down the distances.
3. Factor them.
4. The factor found in most of them is the key length.

**Worked example** (key CRYPT, 119 letters):

| Group | Distance | Factors |
| VYC | 35 | 5, 7 |
| IAG | 35 | 5, 7 |
| GCDINV | 20 | 2, 4, 5, 10, 20 |

Only 5 divides all of them. The six-letter repeat was the word CHOOSE, or part of it, sent twice under the same key letters.

Accidental repeats occur, so do not insist on *every* distance. A repeat of length 3 is often chance; one of length 5 almost never.
@watch
{{kasiski}}
Then follow a complete break from repeats to keyword, making each choice yourself:
{{walk:vig}}
@try
Encipher a text with key ABCD and then a key of the same length but different letters. The repeats fall in the same places.
@break
~~~
const c = CA.enc("vigenere", "THE STRENGTH OF A CIPHER LIES IN ITS KEY AND THE KEY LIES IN THE HABITS OF THE PEOPLE WHO CHOOSE IT AND PEOPLE CHOOSE THE SAME THINGS AGAIN AND AGAIN", {key: "CRYPT"});
const k = CA.an.kasiski(c);
k.reps.forEach(r => print(r.g, "distance", r.d.join(", ")));
print(k.factors);
~~~
**It succeeds** with long texts, short keys, repetitive language. **It fails** if the key is about as long as the message, or if common words fall on different key letters every time. Then use the [[ic]].
@world
Babbage had it by 1854, when he solved a challenge from a dentist, John Thwaites, who had reinvented Vigenère and wanted a patent. Babbage never published; some suspect a request from British intelligence during the Crimean War. There is no proof.
@test
? Distances are 12, 30 and 42. The likely key length is…
= 6
! 6 divides all three. 2 and 3 do too, but the longest is usually the better guess.
? Why does the repeated text have to be a multiple of the key length away?
+ Only then do the same key letters meet the same plaintext
- Because the alphabet has 26 letters
- By coincidence
! Same plaintext and same shifts give the same ciphertext.
@mission
Use the tool on this. Find the length, then the key.
%% vigenere key=TIGER | THE HUNTER WATCHES THE FOREST AND THE FOREST WATCHES THE HUNTER AND NEITHER OF THEM WILL EVER ADMIT THAT THE OTHER IS THERE UNTIL THE HUNTER MAKES A MISTAKE | The words THE, FOREST and HUNTER repeat.
@further
- Kasiski’s book was the first to give a general solution of a polyalphabetic cipher. It was sold off as waste paper.

=== friedman | Friedman test | 9 | analysis,polyalphabetic
@concept
Estimate the key length from the IC of the *entire* message with one formula, before cutting anything up.
@why
Kasiski needs lucky repeats. Friedman’s estimate needs only letter counts.
@how
In a text with key length $k$, two random letters come from the same column with probability about $1/k$. They then agree with probability $\kappa_p=0.0655$ (English), otherwise with $\kappa_r=0.0385$:

$$IC \approx \frac{1}{k}\kappa_p + \left(1-\frac1k\right)\kappa_r \quad\Longrightarrow\quad k \approx \frac{\kappa_p-\kappa_r}{IC-\kappa_r}$$

(This is the version for long texts. A correction with $N$ helps for short ones.)

**Worked example.** IC = 0.0439 gives $k \approx 0.027/0.0054 = 5$. But if IC were 0.0425, $k$ would be 6.75; at 0.0416, 8.7. A small error in the IC throws the answer far off, and more so for longer keys. For our CRYPT text the formula says about 8.5, though the truth is 5.
@watch
{{ic}}
@try
{{freq:vig}}
@break
~~~
const kp = 0.0655, kr = 0.0385;
for (const ic of [0.0655, 0.052, 0.0475, 0.0439, 0.0416]) print(ic, ((kp - kr) / (ic - kr)).toFixed(2));
~~~
**It succeeds** at distinguishing “short key” from “long key”. **It fails** at giving the exact number. Use it to choose a range, then the column IC to decide.
@world
Friedman developed this at Riverbank, the private estate of the textile magnate George Fabyan near Chicago, where he had been hired to breed wheat. He met his future wife, Elizebeth Smith, there. Both became legends of cryptology.
@test
? As the key gets longer, the IC of the ciphertext…
+ Falls towards 0.0385
- Rises to 0.0655
- Stays the same
! More alphabets, flatter counts.
? What is the Friedman estimate best for?
+ A rough range of key lengths
- The exact key
- Finding the first letter
! It is very sensitive to small errors.
@mission
IC = 0.0520, $\kappa_p=0.0655$, $\kappa_r=0.0385$. What key length, to the nearest whole number?
%% answer | 2 | Key length
@further
- Riverbank Publication No. 22, 1920 (dated 1922 in print): *The Index of Coincidence and Its Applications in Cryptography*.

=== key-length | Determining key length in practice | 9 | analysis,polyalphabetic
@concept
No single test is reliable. Use three, and look for agreement.
@why
A wrong key length wastes everything that follows. The right length turns one hard problem into several easy ones.
@how
1. **Friedman** gives a range: say, 4 to 9.
2. **Kasiski** gives candidates: distances with common factor 6.
3. **Column IC** decides: a peak at 6 and 12.
4. **Try it.** Solve each column by chi-squared. A readable key word is final proof.

When a multiple wins (12 rather than 6), the key found has the form *SECRETSECRET*. That identifies the true length for you.

Another useful trick is **autocorrelation**: shift the ciphertext by $d$ and count agreements. At multiples of the key length about 6.6% agree, otherwise 3.8%.
@watch
{{ic}}
@try
{{jobtool:vigenere}}
{{game:keylen}}
@break
~~~
const c = CA.clean(CA.enc("vigenere", "THE STRENGTH OF A CIPHER LIES IN ITS KEY AND THE KEY LIES IN THE HABITS OF THE PEOPLE WHO CHOOSE IT AND PEOPLE CHOOSE THE SAME THINGS AGAIN AND AGAIN", {key: "CRYPT"}));
for (let d = 1; d <= 20; d++) { let n = 0; for (let i = d; i < c.length; i++) if (c[i] === c[i - d]) n++; print(d, "*".repeat(n)); }
~~~
**It succeeds** where message length is at least 20 times the key length. **It fails** when the message is shorter than about 5 times the key. Then only cribs help, or several messages with the same key laid one under another.
@world
The rule *do not let one key cover too much traffic* had to be relearned in our own time. WEP, the first Wi-Fi security, had to reuse keystreams after at most 16.7 million packets, only hours of traffic on a busy network.
@test
? A solved key reads LEMONLEMON. The true key length is…
= 5
! You tested a multiple.
? About how many ciphertext letters per key letter make a comfortable solution?
+ 20
- 2
- 200
! Each column must show its frequencies.
@mission
Find the key. It is a word of between 4 and 8 letters.
%% vigenere key=ANCHOR | IN PRACTICE NO SINGLE TEST SETTLES THE MATTER SO THE CAREFUL ANALYST USES EVERY INSTRUMENT ON THE BENCH AND BELIEVES THE ANSWER ONLY WHEN THEY ALL AGREE WITH EACH OTHER AND THE PLAIN TEXT READS LIKE SENSE | Then give the plaintext.
@further
- The [[workbench]] runs all of these on the same text.

=== cribs | Crib-based attacks | 12 | analysis,cribs
@concept
A **crib** is a piece of plaintext you expect: a greeting, a date, the word *weather*. Fitting it to the ciphertext reveals the key.
@why
People write predictably. When statistics are too weak, as with short messages or strong ciphers, a good guess can still be tested.
@how
Slide the crib along. At each position, compute what key it would need, $k_i = c_i - p_i$. Judge the key: is it a word, a repeat, consistent?

**Worked example.** Key LEMON, ciphertext LXFOPVEFRNHR, crib ATTACK:

~~~
at 0:  LXFOPV − ATTACK = LEMONL     a word, repeating!
at 1:  XFOPVE − ATTACK = XMVPTU     nonsense
~~~

At position 0, the key comes out, and with it the rest of the message.

For Enigma the test is different and simpler: a letter cannot stand over itself.
@watch
{{crib}}
@try
{{noself}}
@break
~~~
const c = "LXFOPVEFRNHR", w = "ATTACK";
for (let i = 0; i + w.length <= c.length; i++)
  print(i, [...w].map((p, j) => CA.AZ[(c.charCodeAt(i + j) - p.charCodeAt(0) + 26) % 26]).join(""));
~~~
**It succeeds** where keys are readable or repeat, or the cipher forbids some positions. **It fails** with a random key used once: *every* crib then fits everywhere, equally well.
@world
Bletchley’s sources: daily weather forecasts; *An die Gruppe*; a post in the Qattara Depression that reported *nothing to report* each day. Sailors laid mines to provoke messages naming the square. The Rosetta Stone is a crib too: *Ptolemaios* in a cartouche opened the hieroglyphs.
@test
? What tells you that a crib is in the right place in a Vigenère?
+ The implied key is readable or repeats
- The ciphertext is short
- The crib contains E
! Wrong places imply random key letters.
? Why does crib dragging fail against a proper one-time pad?
+ Every crib gives an equally plausible random key
- The pad is too long
- Cribs must be in German
! There is nothing to tell right from wrong.
@mission
The message certainly contains the word *TREASURE*. The key is a word.
%% vigenere key=PARROT | THE TREASURE IS UNDER THE THIRD PALM TREE | Drag TREASURE and watch for a bird.
@further
- In Bletchley slang to *kiss* was to find the same message in two ciphers.

=== attack-models | Attack models and ciphertext-only | 10 | analysis
@concept
Attacks are ranked by what the adversary has. The weakest position is **ciphertext-only**: just intercepted messages. A cipher that falls there is worthless; one that survives everything below is modern.
@why
“Broken” needs a condition. DES is broken in theory by a chosen-plaintext attack that needs $2^{47}$ texts, and in practice by its 56-bit key. These are different statements.
@how
| Model | Attacker has | Classical example |
| COA, ciphertext-only | Ciphertexts | Al-Kindi, Kasiski |
| KPA, known-plaintext | Some pairs $(P,C)$ | Bombe cribs |
| CPA, chosen-plaintext | Encryption of texts of their choice | Gardening |
| CCA, chosen-ciphertext | Decryption of texts of their choice | Padding oracle |

Modern definitions are a **game**. The attacker submits two messages; the system encrypts one, chosen by a coin toss; the attacker must guess which. If no practical attacker does better than $\tfrac12 + \varepsilon$, the cipher is **indistinguishable** (IND-CPA, or IND-CCA with decryption queries).

A consequence: secure encryption *must* be randomised. Otherwise the attacker simply encrypts both and compares.

**Ciphertext-only, worked.** From one message of 119 letters you found the Vigenère period (0.067 at 5) and then five Caesar shifts. No other information was used. That is a COA break.
@watch
{{models}}
@try
{{ident}}
@break
~~~
// The game, against a cipher with no randomness
const enc = m => CA.enc("vigenere", m, {key: "SECRET"});
const coin = 1, challenge = enc(["ATTACK", "DEFEND"][coin]);
print(challenge === enc("ATTACK") ? "it was ATTACK" : "it was DEFEND");
~~~
**Ciphertext-only succeeds** when the plaintext has structure and the cipher preserves some of it. **It fails** against every modern cipher used properly.
@world
In 1998 the GSM phone cipher A5/2 was shown to be so weak that ciphertext alone suffices within seconds, thanks to error-correction codes applied *before* encryption.
@test
? Which attacker is the strongest?
- Ciphertext-only
- Known-plaintext
+ Chosen-ciphertext
! They can query decryption as well.
? Why must secure encryption be randomised?
+ Otherwise equal messages give equal ciphertexts, and an attacker can compare
- To be faster
- To confuse the receiver
! Deterministic encryption loses the game at once.
@mission
You see only this. No crib, no name. Ciphertext-only.
%% affine a=11 b=4 | WITH NOTHING BUT THE MESSAGE ITSELF WE BEGIN AND OFTEN THAT IS ENOUGH TO END IT | 312 keys: or use the substitution solver.
@further
- Next: [[known-plaintext]], [[chosen-plaintext]], [[chosen-ciphertext]].

=== known-plaintext | Known-plaintext attacks | 9 | analysis,cribs
@concept
You have a ciphertext *and* its plaintext. The question is no longer what it says but **what the key is**, so that you can read everything else.
@why
It happens constantly: published announcements, standard file headers, returned mail, captured drafts.
@how
Every pair is an equation in the key.

- **Vigenère**: $k = c - p$. One pair as long as the key.
- **Affine**: two letters.
- **Hill $n\times n$**: $n$ blocks, $K = CP^{-1}$.
- **DES**: one pair, then search $2^{56}$ keys.
- **AES**: a pair does not help; no equation simpler than the cipher itself is known.

**Worked example.** Hill 2 × 2, HELP → HIAT. $P=\begin{pmatrix}7&11\\4&15\end{pmatrix}$, $C=\begin{pmatrix}7&0\\8&19\end{pmatrix}$. $\det P = 105-44=61\equiv9$, inverse 3, $P^{-1}\equiv\begin{pmatrix}19&19\\14&21\end{pmatrix}$. Then

$$K = CP^{-1} \equiv \begin{pmatrix}133&133\\418&551\end{pmatrix}\equiv\begin{pmatrix}3&3\\2&5\end{pmatrix}$$

Key recovered from four letters.
@watch
{{matrix}}
@try
Encipher with a key of your own, then recover it with ciphertext and plaintext alone.
{{crib}}
{{kpa}}
@break
~~~
const P = [[7, 11], [4, 15]], C = [[7, 0], [8, 19]], I = CA.matInv(P);
const K = C.map(r => [0, 1].map(j => (r[0] * I[0][j] + r[1] * I[1][j]) % 26));
print("K =", K);
~~~
**It succeeds** against linear ciphers and short keys. **It fails** when $\det P$ has no inverse (choose other blocks) and against modern ciphers, where it is no better than search.
@world
The ZIP encryption of the 1990s fell to Eli Biham and Paul Kocher’s 1994 known-plaintext attack with about 13 bytes. People stored one public file alongside secret ones, and that was enough.
@test
? How many known blocks solve a 3 × 3 Hill cipher?
= 3
! Three blocks of three letters: nine equations.
? What does known plaintext give against a Vigenère?
+ The key, directly by subtraction
- Nothing
- Only the key length
! k = c − p.
@mission
Known: DEAR (plaintext) → SMQG (ciphertext), Vigenère. The key is a 4-letter word: $k=c-p$. What is it?
%% answer | PIQP | Four letters
@further
- [[linear]] cryptanalysis is known-plaintext for modern block ciphers.

=== chosen-plaintext | Chosen-plaintext attacks | 9 | analysis
@concept
The attacker can have texts of their own choice encrypted. A clever question reveals much more than an average message.
@why
Think of a web page that encrypts what you type together with a secret cookie. The attacker controls part of the plaintext. That is a chosen-plaintext situation, and it is common.
@how
**Classical, worked.** Encrypt AAAAAAAA under Vigenère. As A is 0, the output *is the key*, repeated. Under simple substitution, send ABCDEFGHIJKLMNOPQRSTUVWXYZ and receive the table.

**Modern, byte at a time.** ECB mode encrypts equal blocks equally. Suppose the server encrypts *yours + secret* in 16-byte blocks:

1. Send 15 As. The first block is 15 As plus the first secret byte.
2. Send 15 As plus each of the 256 candidates in turn.
3. The one whose block matches is the first secret byte.
4. Send 14 As, and get the second.

A 16-byte secret costs at most $16\times256=4096$ queries, not $256^{16}$.
@watch
{{ecb}}
@try
Encipher AAAAAAAAAA, then the alphabet, in several ciphers.
{{cipher:vigenere}}
@break
~~~
print(CA.enc("vigenere", "A".repeat(20), {key: "SECRET"}));
print(CA.enc("substitution", CA.AZ, {key: "ZEBRAS"}));
print(CA.enc("caesar", "A", {shift: 19}));
~~~
**It succeeds** against deterministic and linear systems. **It fails** where every encryption uses a fresh [[nonces|nonce]] and a strong cipher.
@world
In May 1942 US Navy analysts suspected that *AF* in Japanese messages meant Midway. Jasper Holmes suggested that Midway report by radio, in clear, that its water plant had broken down. Two days later a Japanese message said that AF was short of water. The battle was decided by one chosen plaintext.
@test
? Which plaintext reveals a Vigenère key immediately?
+ AAAA…
- ZZZZ…
- THE
! A = 0, so c = k.
? How did the US confirm that AF was Midway?
+ By having Midway send a false report and watching for it
- By capturing a map
- By brute force
! A chosen plaintext, inserted by deception.
@mission
You typed AAAAAAAA into an unknown Vigenère machine and got back ORBITORB. What is the key?
%% answer | ORBIT | The key
@further
- [[differential]] cryptanalysis is the chosen-plaintext attack that reshaped block-cipher design.

=== chosen-ciphertext | Chosen-ciphertext attacks | 10 | analysis
@concept
The attacker sends in ciphertexts and learns *something* about their decryption: perhaps only whether an error occurred. That can be enough to read everything.
@why
Servers decrypt what strangers send them. A slightly different error message is a tiny leak, repeated as often as the attacker likes.
@how
**Textbook RSA, worked.** With $n=3233$, $e=17$, you want the plaintext of $c = m^e$. The server will not decrypt $c$ but will decrypt anything else. Send $c' = c\cdot2^e \bmod n$. The answer is $m' = 2m \bmod n$. Divide by two. RSA’s own multiplication rule betrays it, which is why real RSA uses padding.

**Padding oracle.** In CBC mode plaintext is padded: the last byte says how many bytes to remove. Decryption is $P_i = D(C_i)\oplus C_{i-1}$. By changing the last byte of $C_{i-1}$ you change the last byte of $P_i$. Try 256 values until the server says *padding valid*. Then you know that the byte is 01, and from that $D(C_i)$, and from that the true plaintext. It costs about 128 tries a byte.
@watch
See how flipping a bit in one CBC block flips the same bit in the next.
{{modes}}
@try
{{gcm}}
@break
~~~
const n = 3233n, e = 17n, d = 2753n, m = 65n, c = CA.nt.pow(m, e, n);
const trick = c * CA.nt.pow(2n, e, n) % n;            // looks unrelated to c
const reply = CA.nt.pow(trick, d, n);                 // the server decrypts it
print("c", c, "sent", trick, "reply", reply, "so m =", reply * CA.nt.inv(2n, n) % n);
~~~
**It succeeds** wherever ciphertext can be altered and the reaction observed. **It fails** against [[gcm|authenticated encryption]], which rejects any altered message before decrypting it, always in the same way.
@world
Daniel Bleichenbacher’s “million message attack” on SSL in 1998 used only the error *padding wrong*. Variants reappeared as Lucky 13 (2013), POODLE (2014) and ROBOT (2017).
@test
? What is a padding oracle?
+ A system that reveals whether decrypted padding is valid
- A prediction algorithm
- A key server
! One bit per question, unlimited questions.
? What is the standard defence?
+ Authenticated encryption: verify before decrypting
- Longer padding
- More detailed error messages
! Altered ciphertexts never reach the decryption.
@mission
Textbook RSA mod 3233. You asked for the decryption of $c\cdot2^e$ and got 130. What was $m$?
%% answer | 65 | A number
@further
- IND-CCA security is the standard that today’s key exchange, ML-KEM included, is designed to meet: [[lattices]].

=== brute-search | Brute-force search done well | 9 | analysis,keyspace
@concept
Trying all keys, with skill: order them by likelihood, test cheaply, and stop early.
@why
The naive approach decrypts everything and asks a human. A good search needs an automatic judge and rejects a wrong key after a few letters.
@how
The components: a **key generator**, a **decryptor**, a **scorer** and a **record of the best**.

**Scoring.** Decrypt only the first block. For English text, sum the log-probabilities of letters. For binary files look for a magic number: PNG starts ‹89 50 4E 47›.

**False alarms.** With $K$ keys and a test that a random text passes with probability $q$, expect $Kq$ false hits. DES has $2^{56}$ keys and one 64-bit block gives $q=2^{-64}$: only 0.004 false hits. One known block identifies the key.

**Worked example.** A 4-digit PIN over a file whose first 4 letters are known: 10,000 candidates, chance of accident $26^{-4}$. Unique in under a second.
@watch
{{growth}}
@try
{{brute}}
@break
~~~
// Find a 4-digit Gronsfeld key by score
const c = CA.enc("gronsfeld", "THE MESSAGE IS HIDDEN UNDER THE FLOOR", {key: "4071"});
let best = [-99];
for (let k = 0; k < 10000; k++) {
  const key = String(k).padStart(4, "0"), t = CA.dec("gronsfeld", c, {key}), s = CA.an.score(CA.clean(t));
  if (s > best[0]) { best = [s, key, t]; print(key, s.toFixed(2), t.slice(0, 30)); }
}
~~~
**It succeeds** up to about 60 bits for a wealthy attacker. **It fails** beyond that, and also if you cannot recognise success.
@world
Graphics cards test hundreds of billions of simple password hashes per second. In 1999 distributed.net and *Deep Crack* together found a DES key in 22 hours and 15 minutes.
@test
? Why does one 64-bit known block nearly always identify a DES key?
+ There are far fewer keys (2^56) than possible blocks (2^64)
- DES blocks are secret
- Each key has two blocks
! Accidental matches are rare.
? What is the first step to speed up a search?
+ Reject wrong keys after decrypting only a little
- Print every result
- Decrypt the message twice
! Cheap early tests save most of the time.
@mission
A 3-digit Gronsfeld key. Search it, or be clever.
%% gronsfeld key=529 | PATIENCE HAS A PRICE AND THE PRICE IS PAID IN SECONDS | A thousand keys: use the programming lab example.
@further
- Trading memory for time: Hellman’s tables (1980) and rainbow tables. See [[password-hashing]].

=== dictionary-attacks | Dictionary attacks | 9 | analysis,passwords
@concept
Do not try all keys. Try the keys *people choose*, in order of popularity.
@why
An 8-letter key has $26^8\approx2\times10^{11}$ possibilities. But a person asked for one says a word, and there are perhaps 50,000 of those. The search shrinks four million times.
@how
1. Start with a word list: common words, names, places, leaked passwords.
2. Apply **mangling rules**: capital first, 1 or ! at the end, a → @, year added.
3. Combine pairs of words.
4. Only then use brute force with letter statistics.

**Worked example.** *Summer2024!* has 11 characters of four types. A meter calls it strong. For a rule list it is: common word (about 1,000), capitalised (1), recent year (20), ending ! (5): 100,000 tries, or 17 bits.
@watch
{{password}}
@try
{{jobtool:dictionary}}
@break
~~~
const c = CA.enc("vigenere", "WORDS THAT ARE EASY TO REMEMBER ARE EASY TO GUESS", {key: "WINTER"});
let best = -99;
for (const w of CA.data.words.split(" ").slice(0, 6000)) {
  if (w.length < 4) continue;
  const t = CA.dec("vigenere", CA.clean(c), {key: w}), s = CA.an.score(t);
  if (s > best) { best = s; print(w, s.toFixed(2), t.slice(0, 30)); }
}
~~~
**It succeeds** against human choices. **It fails** against random keys: a passphrase of six *randomly drawn* words from a list of 7,776 has 77 bits, although all the words are in the dictionary.
@world
In the 2009 breach of RockYou, 32 million passwords leaked in plain text. *123456* was used by about 290,000 people. That list is still the first thing that attackers try.
@test
? Why does adding “1!” to a word help so little?
+ Attackers’ rules try such endings automatically
- Digits are easy to see
- It makes the word shorter
! Predictable modifications add only a few bits.
? How do you make a strong passphrase of ordinary words?
+ Let dice choose the words
- Use a famous quotation
- Use your street name
! The randomness of the choice is what counts.
@mission
Keyword substitution. The key is an ordinary English word.
%% keyword key=WHISKEY | PEOPLE CHOOSE KEYS THEY CAN REMEMBER WHICH IS WHY THEY CAN BE GUESSED | Use the dictionary attack with the keyword cipher.
@further
- Defence: make each guess expensive with [[password-hashing]].

=== ngram-scoring | Language models and n-gram scoring | 10 | analysis,frequency
@concept
A computer needs a number for “this looks like English”. Add up how likely each four-letter sequence is.
@why
Every automatic solver needs a compass. If the score rises as the key gets closer to the truth, search can follow it uphill.
@how
From a large body of text, count all quadgrams. TION is common, QZXV never occurs. For a candidate text of $n$ letters:

$$\text{score} = \frac{1}{n-3}\sum_{i=1}^{n-3}\log_{10}P(x_i x_{i+1}x_{i+2}x_{i+3})$$

Logarithms turn a product of tiny numbers into a sum. Unseen sequences receive a small floor value, never zero, as $\log 0$ would destroy everything.

**Worked example** with this site’s table: ATTACKATDAWN scores −5.0, XQZJVKWPFBGM −9.0. Typical English text is about −4.2, random letters −6.5 or worse. A difference of 1 in the average means a factor of 10 *per letter*.
@watch
{{score}}
@try
Type a sentence, then swap two letters throughout. How far does the score fall?
@break
~~~
for (const t of ["THISISORDINARYENGLISH", "THSIISRODNIARYNEGLISH", "XJQZKVWPFBGMYXJQZKVWP"]) print(t, CA.an.score(t).toFixed(2));
~~~
**It succeeds** for texts of 50 letters or more in the language of the model. **It fails** for short, jargon-filled or foreign text. Our table comes from *Moby-Dick* and US presidential addresses, so it has an opinion about whales.
@world
Single-letter scoring is enough for Caesar, pairs for substitution, quadgrams for Playfair. A modern language model is the same idea with a memory of thousands of words, and researchers have used them to read damaged and enciphered historical documents.
@test
? Why use logarithms?
+ To add instead of multiplying very small numbers
- To make scores positive
- To hide the key
! Products of hundreds of probabilities underflow.
? Why give unseen quadgrams a floor value?
+ One unusual sequence should not rule out a correct text
- To save memory
- Because they are common
! Log of zero is minus infinity.
@mission
Which scores higher as English: ‹QUIETLY› or ‹QIUETYL›? Give the word.
%% answer | QUIETLY | One word
@further
- The compass drives [[hill-climbing]], [[annealing]] and [[genetic]].

=== hill-climbing | Hill climbing | 11 | analysis,search
@concept
Start with any key. Make a small change. If the text looks better, keep it; if not, undo it. Repeat until nothing helps.
@why
$26!$ keys cannot be searched, but the landscape has a slope: a key with 20 correct letters gives a better score than one with 10. So walk uphill.
@how
1. Choose a random key; score it.
2. Swap two letters of the key.
3. Better? Keep. Otherwise revert.
4. After many failures you are on a summit. Restart from a random point.
5. Keep the best summit.

**Worked example.** For simple substitution there are $\binom{26}{2}=325$ possible swaps from any key. A climb typically takes a few thousand decryptions. Compare $4\times10^{26}$.

Simple hill climbing works because the neighbourhood is *smooth*: one swap changes only two letters of the text.
@watch
{{fitness}}
@try
{{solver:hill}}
@break
~~~
const secret = CA.enc("substitution", "A CLIMBER IN FOG CAN STILL FIND THE SUMMIT BY ALWAYS STEPPING UP BUT IT MAY BE THE SUMMIT OF THE WRONG HILL AND ONLY A NEW START WILL TELL", {key: "LANTERN"});
const r = CA.jobs.mono({text: secret, method: "hill", seed: 3}, () => {});
print(JSON.stringify(r).slice(0, 400));
~~~
**It succeeds** for substitutions of 100 letters or more, for columnar and Vigenère keys. **It fails** in two ways: it is caught on a *local maximum*, or the landscape has no slope at all. Changing one bit of an AES key changes everything, so all wrong keys look equally wrong. That flatness is by design.
@world
Used in 2014 on Klaus Schmeh’s double-transposition challenge, and by George Lasry on ADFGVX, Hagelin and Enigma messages that had been unread since the wars.
@test
? What is a local maximum?
+ A key better than all of its neighbours but not the best overall
- The highest possible score
- The first key tried
! The climber sees no way up.
? Why does hill climbing fail on AES?
+ A nearly right key gives no better output than a completely wrong one
- AES keys are letters
- AES is too slow
! No slope, nothing to climb.
@mission
%% substitution key=PLOKMIJNUHBYGVTFCRDXESZWAQ | EVERY STEP UPHILL BRINGS THE LETTERS CLOSER TO THEIR PROPER PLACES UNTIL SUDDENLY THE WHOLE MESSAGE CAN BE READ AT A GLANCE | Use the solver.
@further
- The escape from local summits: [[annealing]].

=== annealing | Simulated annealing | 10 | analysis,search
@concept
Hill climbing that sometimes steps *down*, often at first and less and less later. This lets it leave small hills.
@why
Metal cooled slowly forms better crystals than metal quenched suddenly: atoms have time to leave bad positions. In 1983 Kirkpatrick, Gelatt and Vecchi copied the idea for optimisation.
@how
With temperature $T$ and score change $\Delta$:

- $\Delta \ge 0$: accept.
- $\Delta < 0$: accept with probability $e^{\Delta/T}$.

**Worked example.** A change that worsens the score by 2: at $T=5$ it is accepted with $e^{-0.4}=67\%$; at $T=1$, 14%; at $T=0.2$, 0.005%. The schedule starts hot and cools slowly.

For Playfair, plain climbing usually fails. A swap in the square changes a lot of text, and the landscape is rough. Our solver uses 800,000 steps with a gentle cooling, and row and column swaps as well.
@watch
{{fitness}}
@try
{{jobtool:playfair}}
@break
~~~
for (const T of [5, 2, 1, 0.5, 0.2]) print("T =", T, "accept a loss of 2 with", (Math.exp(-2 / T) * 100).toFixed(2) + "%");
~~~
**It succeeds** on rough landscapes such as Playfair, bifid, four-square. **It fails** if cooled too fast (it becomes hill climbing) or if there is no slope. It gives no guarantee: a failure does not prove that the text has no solution.
@world
The same algorithm designs circuit layouts and timetables. In 2006 the M4 Message Breaking Project used a hill climber with random restarts on volunteers’ computers to read a U-boat message of November 1942 that Bletchley had never broken.
@test
? At high temperature, the algorithm…
+ Often accepts worse solutions
- Accepts only better ones
- Stops
! It explores widely.
? T = 1 and a change of −1: accepted with probability about…
+ 37%
- 100%
- 1%
! e to the −1 is 0.368.
@mission
Playfair, unknown square. Give the annealer about 5 seconds. Remove the added Xs, or leave them.
%% playfair key=COPENHAGEN | THE METAL COOLS SLOWLY AND THE ATOMS FIND THEIR PLACES ONE BY ONE UNTIL THE STRUCTURE IS PERFECT AND NOTHING WANTS TO MOVE AGAIN SO THE SECRET STANDS IN PLAIN VIEW FOR ANYONE WHO WAITED | If it fails, run it again.
@further
- [[genetic]] algorithms search with a population rather than a single walker.

=== genetic | Genetic algorithms | 9 | analysis,search
@concept
Keep a *population* of keys. Let the better ones have offspring, combine them, mutate them slightly, and repeat for many generations.
@why
Two half-right keys may be right in *different* halves. Combining them could give a better key than either.
@how
1. **Population**: 100 random keys.
2. **Selection**: prefer higher scores.
3. **Crossover**: take some positions from parent A and fill the rest in the order of parent B. A key must remain a permutation, so simple cutting and pasting is not allowed.
4. **Mutation**: swap two letters now and then, or everyone becomes related.
5. **Elitism**: always keep the best few.

**Worked example** with six letters: A = CABFED, B = FEDCBA. Keep positions 1 to 3 of A: CAB___. Fill with the rest in B’s order: F, E, D → CABFED. With B = DEFABC: → CABDEF. Always valid.
@watch
{{breed}}
@try
{{solver:genetic}}
@break
~~~
const c = CA.enc("substitution", "NATURE KEEPS WHAT WORKS AND FORGETS THE REST AND SO DOES THIS PROGRAM WHICH KNOWS NOTHING OF LANGUAGE EXCEPT HOW OFTEN FOUR LETTERS ARE SEEN TOGETHER", {key: "DARWIN"});
const r = CA.jobs.mono({text: c, method: "genetic", seed: 5}, () => {});
print(JSON.stringify(r).slice(0, 300));
~~~
**It succeeds** on substitution and transposition. **It fails** when good halves do not combine: in many ciphers the parts of a key interact. In studies it is seldom better than annealing on classical ciphers, but it is easily run in parallel.
@world
Robert Spillman and colleagues first applied it to substitution ciphers in 1993. NASA used genetic algorithms to design an antenna in 2006 that looked like a bent paper clip and worked better than the human designs.
@test
? Why can you not simply cut two keys in half and join them?
+ Letters would be duplicated or lost
- Keys are too short
- It is patented
! The result must remain a permutation.
? What does mutation prevent?
+ The population becoming all alike
- The program from finishing
- Selection
! It brings in new variation.
@mission
A = CABFED, B = DEFABC. Keep A’s first two letters and fill in B’s order. What is the child?
%% answer | CADEFB | Six letters
@further
- Compare the three methods on the same text in the [[workbench]].

=== statistical | Statistical cryptanalysis | 10 | analysis,information theory
@concept
If a cipher’s output is even slightly different from chance, enough data reveals it. The central question is always: **how much data?**
@why
Modern attacks rarely say “the key is X”. They say “this statistic is off by 0.01%”. Turning that into a key is the statistician’s job.
@how
Suppose an event should occur with probability $\tfrac12$ but occurs with $\tfrac12+\varepsilon$. After $N$ trials the excess is $N\varepsilon$; the random noise is $\tfrac12\sqrt N$. The signal stands out when

$$N\varepsilon \gtrsim \sqrt{N} \quad\Longrightarrow\quad N \approx \frac{c}{\varepsilon^2}$$

with $c$ from about 1 to 8. Halving the bias costs *four times* the data. This $1/\varepsilon^2$ law governs everything from Colossus to linear cryptanalysis.

**Worked example.** A bias of 5% needs some 400 to 3,000 samples; 0.1% a million or more; $2^{-21}$, as in DES, about $2^{43}$.
@watch
{{chi}}
@try
{{linear}}
@break
~~~
const r = CA.rng(1);
for (const N of [100, 1000, 10000, 100000]) { let n = 0; for (let i = 0; i < N; i++) if (r() < 0.51) n++; print(N, (n / N).toFixed(4), "sigmas above chance:", ((n - N / 2) / (Math.sqrt(N) / 2)).toFixed(1)); }
~~~
**It succeeds** when a bias exists and data is plentiful. **It fails** if the key changes before enough data is collected. Changing keys often is therefore a real defence.
@world
RC4, the stream cipher once used by half of all web traffic, has biases such as a second output byte equal to zero twice as often as it should be. By 2015 the attacks had become practical enough that RFC 7465 banned it from TLS.
@test
? A bias is halved. How much more data is needed?
+ Four times
- Twice
- The same
! N grows as one over the bias squared.
? Why does frequent rekeying help?
+ The attacker cannot gather enough data under one key
- New keys are longer
- It removes the bias
! The statistics start again from zero.
@mission
An attack with bias $\varepsilon = 0.01$ needs $1/\varepsilon^2$ samples. How many?
%% answer | 10000 | Number of samples
@further
- The two great examples: [[differential]] and [[linear]].

=== differential | Differential cryptanalysis | 13 | analysis,block ciphers
@concept
Encrypt two texts that differ in a known way, and watch how the *difference* travels. Some differences survive the rounds more often than chance allows.
@why
The key is added by XOR, and in the difference of two texts it disappears: $(x\oplus k)\oplus(x'\oplus k)=x\oplus x'$. So you can follow differences without knowing the key.
@how
Only the S-boxes treat differences irregularly. For each input difference $\Delta x$, count how often each output difference $\Delta y$ appears: the **difference table**. In our toy S-box, $\Delta x=\text{B}$ gives $\Delta y=2$ in 8 of 16 cases: 50%, where chance would give about 6%.

Chain such steps through the rounds to form a **characteristic**. In this 4-round teaching cipher (Heys’s):

$$\tfrac{8}{16}\cdot\tfrac{6}{16}\cdot\left(\tfrac{6}{16}\right)^2 = \tfrac{27}{1024}\approx 2.6\%$$

Now guess part of the last round key, undo the last round, and count how often the expected difference appears. For the right guess that is about 2.6%; for wrong ones almost never.

**Data needed:** about $c/p$ pairs, so a few hundred here. Then 8 key bits are found with 256 guesses.
@watch
{{ddt}}
@try
{{differential}}
@break
~~~
const S = CA.spn.S;                          // the table row for input difference B
const row = Array(16).fill(0);
for (let x = 0; x < 16; x++) row[S[x] ^ S[x ^ 11]]++;
print("dx = B:", row);
~~~
**It succeeds** against ciphers with few rounds or poor S-boxes; it broke FEAL with only a few pairs. **It fails** if the best characteristic has a probability below $2^{-n}$ for block size $n$: there are then not enough texts in existence. AES guarantees at least 25 active S-boxes in four rounds, so at most $(2^{-6})^{25}=2^{-150}$.
@world
Eli Biham and Adi Shamir published it around 1990. Strangely, DES resisted almost perfectly. In 1994 Don Coppersmith of IBM explained that the designers had known the technique in 1974, and the NSA had asked them to keep quiet.
@test
? Why does the key vanish from differences?
+ XORing the same key into both texts cancels it
- The key is zero
- It is too short
! The central observation.
? Which component stops differences from passing predictably?
+ The S-box
- The key addition
- The bit permutation
! All other parts are linear.
@mission
An S-box difference holds with probability 1/4 in each of three independent rounds. The characteristic’s probability is 1 in…
%% answer | 64 | A number
@further
- The sister attack: [[linear]]. How AES was designed against both: [[aes]].

=== linear | Linear cryptanalysis | 12 | analysis,block ciphers
@concept
Find an equation of plaintext, ciphertext and key bits that is true *slightly* more often than half the time. With enough known texts, the slight lean reveals key bits.
@why
A cipher that is linear falls to algebra. S-boxes are there to prevent this, but none can be perfectly non-linear. The attack measures the remainder.
@how
For S-box input bits $X_i$ and output bits $Y_j$, look for relations such as $X_2\oplus X_3 = Y_1\oplus Y_3\oplus Y_4$. In our toy S-box that holds for 12 of 16 inputs, a bias of $\varepsilon=+\tfrac14$.

Relations are chained with Matsui’s **piling-up lemma**: for $n$ independent ones,

$$\varepsilon_{1\ldots n} = 2^{\,n-1}\prod_{i=1}^{n}\varepsilon_i$$

**Worked example.** Four S-boxes with $|\varepsilon|=\tfrac14$: $2^3\cdot(\tfrac14)^4=\tfrac1{32}$. Needed: about $8/\varepsilon^2 = 8{,}192$ known texts.

As before, guess part of the last round key, partly decrypt, and count. The right guess shows the largest bias.
@watch
{{lat}}
@try
{{linear}}
@break
~~~
const S = CA.spn.S; let n = 0;
for (let x = 0; x < 16; x++) {
  const X = i => x >> 4 - i & 1, Y = i => S[x] >> 4 - i & 1;
  if ((X(2) ^ X(3)) === (Y(1) ^ Y(3) ^ Y(4))) n++;
}
print("true for", n, "of 16 inputs");
~~~
**It succeeds** with known plaintext only, which is easier to get than chosen plaintext. **It fails** as rounds multiply the biases towards zero. For AES the best bias over four rounds is at most about $2^{-75}$.
@world
Mitsuru Matsui of Mitsubishi used it in 1994 for the first experimental break of full DES: $2^{43}$ known texts, twelve workstations and 50 days. DES’s S-boxes had been hardened against differential attacks but not, it seems, specifically against this one.
@test
? Linear cryptanalysis needs…
+ Known plaintexts
- Chosen ciphertexts
- A quantum computer
! Pairs, but not chosen ones.
? Two independent relations each have bias 1/4. Their combination has bias…
+ 1/8
- 1/2
- 1/16
! 2 × 1/4 × 1/4.
@mission
A bias of 1/32. Using the rule $1/\varepsilon^2$, how many texts at a minimum?
%% answer | 1024 | Number of texts
@further
- It is the same principle with which Tutte and Colossus attacked [[lorenz]].

=== side-channels | Side-channel analysis | 11 | analysis,implementation
@concept
Attack the *device*, not the mathematics. Computation takes time, draws current, gives off radio waves, heat and sound, and all of these depend on the data.
@why
The cipher on paper is a function. The cipher in a chip is a physical process. The proof covers only the first.
@how
**Simple power analysis.** RSA computes $c^d$ by square-and-multiply. A key bit 0 costs one squaring, a 1 a squaring *and* a multiplication. The two look different on an oscilloscope. Read the pattern S SM SM S, and the bits are 0 1 1 0.

**Differential power analysis** (Kocher, Jaffe, Jun, 1999). Take thousands of traces. Guess one key byte and predict one bit inside the computation. Sort the traces into two piles by that prediction and subtract the averages. With the wrong guess, the piles are random and the difference is flat. With the right guess there is a spike. Sixteen bytes, 256 guesses each: 4,096, not $2^{128}$.
@watch
{{power}}
@try
Read the key from the trace. Then switch on the constant pattern and try again.
@break
~~~
// Square-and-multiply gives itself away
let ops = ""; const d = 0b110101;
for (const b of d.toString(2).slice(1)) ops += b === "1" ? "SM " : "S ";
print(ops, "-> bits 1" + ops.trim().split(" ").map(o => o === "SM" ? 1 : 0).join(""));
~~~
**It succeeds** with physical or shared access and an unprotected implementation. **It fails** against constant-time code, *masking* (splitting each value into random shares), noise, and distance. It is an arms race rather than a proof.
@world
During the First World War the Germans overheard field telephones through the ground. The NSA’s TEMPEST programme began when a Bell Labs engineer in 1943 noticed that a teleprinter encryption device caused spikes on an oscilloscope across the room. In 2013 a team extracted an RSA key from the *sound* of a laptop.
@test
? Why does DPA break AES-128 without 2^128 work?
+ It tests each key byte separately
- It guesses the entire key
- AES has weak keys
! Divide and conquer: 16 × 256.
? What is masking?
+ Splitting secret values into random shares
- Covering the chip with tape
- Encrypting twice
! No single measured value then depends on the secret.
@mission
A trace shows, after the leading 1: S, SM, SM, S, SM. What key does that give, in binary with the leading 1?
%% answer | 101101 | Six bits
@further
- Two important special cases: [[timing-attacks]] and [[fault-attacks]].

=== timing-attacks | Timing attacks | 10 | analysis,implementation
@concept
How *long* an answer takes can say what the answer was about.
@why
Programmers optimise. An ordinary comparison stops at the first difference. For ordinary data that is good. For secrets it is a leak.
@how
A checker compares your guess letter by letter:

~~~
for i in 0..n:  if guess[i] != secret[i]: return false
~~~

If the first letter is wrong it stops after one step, if the first is right after two. So:

1. Try all 26 first letters; the slowest is right.
2. Fix it and try all the second letters.

**Worked example.** 8 lowercase letters: $26\times8=208$ tries instead of $26^8\approx2\times10^{11}$.

Noise is averaged out: to see a difference $\delta$ in noise $\sigma$ takes about $(\sigma/\delta)^2$ measurements.
@watch
{{timing}}
@try
Find the word using only the stopwatch.
@break
The cure is code whose duration does not depend on the secret:

~~~
let diff = 0;
for (let i = 0; i < 32; i++) diff |= a[i] ^ b[i];   // always all 32
return diff === 0;
~~~
**It succeeds** with many measurements and stable timing, even across a network. **It fails** against constant-time code. Beware of caches too: a table lookup is quicker if the entry was used recently, and that broke fast AES programs in 2005.
@world
Paul Kocher published the idea in 1996. In 2003 Brumley and Boneh recovered a web server’s RSA key over a network. Spectre and Meltdown (2018) used cache timing to read memory that a program was never allowed to see.
@test
? A 6-digit code is checked digit by digit with an early stop. How many tries at most?
= 60
! 10 for each of 6 positions.
? What is the correct defence?
+ Make the time independent of the secret
- Add a random delay
- Limit the password length
! Random delays are averaged away.
@mission
A checker takes 1 ms per matching letter plus 1 ms. Your guess CRANE took 4 ms. How many leading letters were right?
%% answer | 3 | Number
@further
- Constant-time comparison is one line in good libraries, and belongs in every [[hmac]] check.

=== fault-attacks | Fault analysis | 9 | analysis,implementation
@concept
Make the device *miscalculate*, and compare the wrong answer with the right one.
@why
Security proofs assume that the computer computes correctly. A voltage spike, a laser flash or heat can break that assumption for one instant.
@how
**RSA with the Chinese remainder theorem.** To sign quickly, a chip computes $s_p = m^d \bmod p$ and $s_q = m^d \bmod q$ separately and combines them. If a fault spoils only $s_q$, the result $s'$ is right mod $p$ and wrong mod $q$:

$$s'^e - m \equiv 0 \pmod p, \quad \not\equiv 0 \pmod q \;\Rightarrow\; \gcd(s'^e-m,\,n) = p$$

**A single faulty signature factors $n$.** No matter whether it has 1,024 or 4,096 bits.

**AES.** Disturb one byte before the last rounds, and the difference between right and wrong ciphertext yields key bytes: one or two good faults may be enough.
@watch
{{fault}}
@try
Turn the glitch on and off. A correct signature gives a gcd of $n$, no information.
@break
~~~
const p = 101n, q = 113n, n = p * q, e = 3n, d = CA.nt.inv(e, (p-1n)*(q-1n)), m = 1234n;
const good = CA.nt.crt([CA.nt.pow(m, d, p), CA.nt.pow(m, d, q)], [p, q]);
const bad  = CA.nt.crt([CA.nt.pow(m, d, p), CA.nt.pow(m, d, q) + 1n], [p, q]);
print("gcd =", CA.nt.gcd(CA.nt.mod(CA.nt.pow(bad, e, n) - m, n), n));
~~~
**It succeeds** with physical access and a chip without checks. **It fails** if the device verifies its own result before release, or notices abnormal voltage.
@world
Boneh, DeMillo and Lipton described the RSA case in 1996. Rowhammer (2014) causes faults through *software*: reading a memory row quickly and repeatedly flips bits in its neighbours. Games consoles have been opened with voltage glitches that skip one check.
@test
? How many faulty CRT signatures suffice to factor n?
= 1
! One, with a gcd.
? What is the simplest defence?
+ Verify the signature before sending it
- Longer keys
- Slower chips
! A faulty result never leaves the device.
@mission
$n = 11413$. A faulty signature gives $s'^e - m$ divisible by 101. What is the other prime?
%% answer | 113 | A prime
@further
- The Chinese remainder theorem itself: [[crt]].

=== meet-in-middle | Meet in the middle | 10 | analysis,keyspace
@concept
Encrypting twice with two keys is hardly stronger than once. Attack from both ends and meet in the middle.
@why
DES’s 56 bits were too few, so why not encrypt twice for 112? Whitfield Diffie and Martin Hellman showed in 1977 why not.
@how
Given one pair: $C = E_{k_2}(E_{k_1}(P))$. Rearranged:

$$E_{k_1}(P) = D_{k_2}(C)$$

The left side depends only on $k_1$, the right only on $k_2$.

1. Encrypt $P$ with every $k_1$ and store the results in a table: $2^{56}$ entries.
2. Decrypt $C$ with every $k_2$ and look each up.
3. A match gives a candidate pair. Check with a second text.

Work: $2\cdot2^{56}=2^{57}$, not $2^{112}$. The price is memory.

**Worked example.** Toy keys of 12 bits: $4096+4096=8192$ steps instead of 16,777,216.
@watch
{{mitm}}
@try
Change both keys. The number of steps stays the same.
@break
~~~
const P = 0x1234, C = CA.toyBlock(CA.toyBlock(P, 77), 3001), table = new Map();
for (let k = 0; k < 4096; k++) table.set(CA.toyBlock(P, k), k);
for (let k = 0; k < 4096; k++) { const a = table.get(CA.toyInv(C, k)); if (a !== undefined && CA.toyBlock(CA.toyBlock(0xBEEF, a), k) === CA.toyBlock(CA.toyBlock(0xBEEF, 77), 3001)) print("k1 =", a, "k2 =", k); }
~~~
**It succeeds** whenever a computation splits into two independent halves. **It fails** when the memory is unavailable or the halves share key material. That is why **3DES** uses three encryptions: $2^{112}$ even with this attack.
@world
The same split solves discrete logarithms (*baby-step giant-step*), subset-sum puzzles and the Rubik’s Cube, whose “God’s number” of 20 was found in 2010 with such techniques. It is a good first question about any “just do it twice” idea.
@test
? About how much work does double DES cost with this attack?
+ 2^57
- 2^112
- 2^28
! Two searches of 2^56.
? What does the attack trade for time?
+ Memory
- Accuracy
- Known plaintext
! It must store a table of all intermediate values.
@mission
Two 20-bit keys, double encryption. How many cipher operations does meet-in-the-middle take, as a power of two? Give the exponent.
%% answer | 21 | Exponent
@further
- 3DES was finally withdrawn by NIST for encryption after 2023: [[des]].
`);
