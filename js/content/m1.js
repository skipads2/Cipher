CA.module({ n: 'I', id: 'm1', title: 'The art of secret communication', blurb: 'What secrecy means, what a key is, and why good systems fail. No background needed.', intro: 'Fifteen short lessons that every later one depends on. By the end you will have broken two ciphers and know why neither could have been saved.' }, String.raw`
=== i-what | What is cryptography? | 9 | foundations
@concept
Cryptography is the craft of communicating safely when somebody hostile may be listening, altering or pretending. The Greek roots mean *hidden writing*, but modern cryptography does four separate jobs:

| Job | Question it answers | Everyday example |
| Confidentiality | Can anyone else read it? | A private chat |
| Integrity | Has it been changed? | A software update |
| Authentication | Who really sent it? | A bank card at a terminal |
| Non-repudiation | Can the sender deny it later? | A signed contract |

Secrecy is only the first. Much of the history in this Academy is about people who had one of the four and assumed it gave them the others.
@why
Messages travel through hands you do not control: messengers, telegraph clerks, radio waves, internet routers. You cannot make the *channel* safe, so you change the *message*. A locked box can cross a hostile country because the safety is in the lock, not the road.
@how
1. The sender starts with readable text, the **plaintext**.
2. A **cipher** (a public recipe) and a **key** (a small secret) turn it into **ciphertext**.
3. The ciphertext travels in the open.
4. The receiver uses the key to reverse the recipe.

As functions: $C = E_K(P)$ and $P = D_K(C)$, with the one requirement that $D_K(E_K(P)) = P$ for every message and key.
@watch
Turn the brass wheel. The outer ring is plaintext, the inner ring ciphertext, and the angle between them is the key.
{{wheel}}
@try
Encipher your own name, then change the key by one and compare.
{{cipher:caesar}}
@break
Now play the enemy. You have the ciphertext and know the recipe, but not the key. With only 25 useful keys, just try them all.
{{brute}}
That took no cleverness at all. The rest of this Academy is about what it takes to make this attack hopeless, and the subtler attacks that appear when it is.
@world
When you opened a website today, your browser and a server that had never met agreed on a secret in public, checked an identity, and enciphered everything that followed, in a few hundredths of a second. You will be able to explain each step by [[https]].
@test
? Which goal is broken if an attacker changes “pay 100” to “pay 900” without being able to read anything else?
- Confidentiality
+ Integrity
- Non-repudiation
! Changing a message undetected is an integrity failure. It can happen even when the attacker cannot read the message.
? What must be true of any usable cipher?
+ Decrypting with the right key returns exactly the original message
- The recipe must be kept secret
- The ciphertext must be longer than the plaintext
! The one mathematical requirement is that decryption undoes encryption. Whether the recipe is secret should not matter.
@mission
A courier’s notebook has one enciphered line. The recipe is a Caesar shift and the key is 3: move each letter three places back.
%% caesar shift=3 | WELCOME TO THE ACADEMY | Take each letter back three: Z becomes W, H becomes E.
@further
- The oldest known deliberate alteration of writing is in the tomb of the Egyptian noble Khnumhotep II, about 1900 BC: unusual hieroglyphs in place of ordinary ones. It was probably for prestige, not secrecy.
- A clay tablet from Mesopotamia, about 1500 BC, disguises a recipe for pottery glaze. Trade secrets are among the oldest secrets.
- Next: [[i-branches]].

=== i-branches | Cryptography, cryptanalysis, cryptology | 7 | foundations
@concept
Three words, often confused:

- **Cryptography**: making ciphers.
- **Cryptanalysis**: breaking them *without being given the key*.
- **Cryptology**: the whole subject, both halves together.

Using the key you were given is *decryption*. Recovering the message without it is *cryptanalysis*. The old French Black Chamber drew the same line: *déchiffrer* for the friend, *décrypter* for the enemy.
@why
The split matters because the two halves keep each other honest. A cipher is trusted only when many capable people have tried to break it and published their failure. No designer can certify their own lock.
> Anyone can design a cipher that they themselves cannot break. This is often called Schneier’s law.
@how
The history runs as a duel:

| Makers | Breakers |
| Simple substitution | Frequency analysis (al-Kindi, 9th century) |
| Homophones and nomenclators | Contact analysis, cribs (Rossignol, 17th century) |
| Vigenère | Kasiski, Babbage (19th century) |
| Rotor machines | Rejewski, Turing (1932 to 1945) |
| DES | Differential and linear analysis (1990s) |
| RSA and elliptic curves | Shor’s algorithm, awaiting a machine |
@watch
Both sides at once. The left is what the makers see, the right what the breakers measure.
{{freq:sub}}
@try
Paste any enciphered text and see what a cryptanalyst’s first instrument says about it.
{{ident}}
@break
A cryptanalyst never needs to explain *everything*. One repeated word, one careless operator, one guessed greeting can be enough. In 1941 a German operator retyped a long message with small abbreviations and the same settings; from that single mistake Bletchley Park deduced the entire design of a machine nobody there had seen. That story is in [[lorenz]].
@world
Today the duel is mostly public. AES was chosen in an open competition (1997 to 2000) in which rival teams attacked each other’s designs. The post-quantum standards of 2024 were chosen in the same way, and one finalist-track candidate, SIKE, was destroyed in 2022 by an hour of work on a single laptop core.
@test
? You find a key in a captured codebook and read the enemy’s message. Strictly, that is…
+ Decryption
- Cryptanalysis
- Steganography
! With the key it is ordinary decryption. Cryptanalysis is recovering the text without being given the key.
? Why publish a cipher’s design?
- To make it run faster
+ So that independent experts can try to break it before enemies do
- Because the law requires it
! Survival under public attack is the best evidence of strength we have.
@mission
{{pattern}}
A reversed-alphabet cipher has been used on a single word. Use A↔Z, B↔Y, C↔X.
%% atbash | CRYPTANALYSIS | X is C, I is R, B is Y.
@further
- The first great book on cryptanalysis is al-Kindi’s *Manuscript on Deciphering Cryptographic Messages*, Baghdad, about 850. It was rediscovered in an Istanbul archive in the 1980s.
- William and Elizebeth Friedman popularised the word *cryptanalysis* around 1920. She broke smugglers’ codes for the US Coast Guard and testified against them in court.

=== i-codes | Codes and ciphers | 8 | foundations
@concept
A **code** replaces *meanings*: whole words or phrases become other words or numbers. A **cipher** replaces *symbols*: letters or bits, with no regard for meaning.

“The eagle lands at noon” meaning “the shipment arrives Tuesday” is a code. Shifting every letter by three is a cipher.
@why
Codes are compact and can hide everything about a message, even its length. But they need a book, and both sides must carry it. Ciphers can say anything using a key small enough to memorise. That is why ciphers won.
@how
Compare what each side must store:

| | Code | Cipher |
| Works on | Words, phrases | Letters, bits |
| Secret | A codebook of thousands of entries | A short key |
| Can say anything? | Only what is in the book | Yes |
| If captured | Reprint the whole book | Change the key |
| Attack | Collect many messages, build the book back | Statistics on symbols |

Armies often combined them: encode with a book, then encipher the code groups. That second step is **superencipherment**.
@watch
A nomenclator is the hybrid that ruled diplomacy for 400 years: a cipher alphabet plus a small list of code words. Watch which parts are handled by which.
{{cipher:nomenclator}}
@try
A one-part code lists words and numbers in the same order; a two-part code scrambles them. Try to guess the meaning of 1207 in a one-part code if 1190 is *ship* and 1215 is *shore*. You already know it starts with SH. That is why serious codes had two parts.
@break
Codes leak through repetition. If group 4411 always follows a battle, and 0923 always ends a message, the breaker pencils in *casualties* and *stop*. Room 40 rebuilt German diplomatic codes this way and read the [[zimmermann|Zimmermann Telegram]].
@world
The Navajo Code Talkers used both layers: about 411 coded terms, such as *turtle* for tank, spoken in Navajo, plus a spelling alphabet. Emoji shorthand between friends, police ten-codes and hospital calls such as “code blue” are all codes in the strict sense.
@test
? “Climb Mount Niitaka 1208”, the Japanese signal to attack Pearl Harbor, is a…
+ Code
- Transposition cipher
- Hash
! A whole phrase stands for a whole meaning. No letters were transformed.
? What is the main practical weakness of a codebook?
- It cannot be printed
+ If one copy is captured, every user must be reissued with a new book
- It makes messages longer
! Changing a cipher key is easy; replacing a book across a fleet takes months.
@mission
The first letters of a coded telegram’s words were chosen by a careful clerk: “Send every nineteen tonight, rations yellow.” What word do they spell?
%% answer | SENTRY | The hidden word
@further
- Commercial telegraph codes were bought to save money, not to keep secrets. One 19th-century book had a single word for “the cargo has been damaged by rats”.
- The word *zero* and the word *cipher* share an ancestor: Arabic *ṣifr*, empty.

=== i-encoding | Encryption, encoding and hashing | 9 | foundations,encoding,hashing
@concept
Three transformations that all turn readable text into gibberish, for completely different reasons:

| | Purpose | Reversible by | Secret? |
| **Encoding** | Fit the channel | Anyone | No |
| **Encryption** | Keep it private | Key holders | Yes, the key |
| **Hashing** | Fingerprint it | Nobody | No |
@why
Mixing these up causes real disasters. Passwords “protected” with Base64 are not protected at all. Files “encrypted” with a hash are gone for ever.
@how
Ask two questions. *Can it be undone?* If not, it is a hash. *Does undoing it need a secret?* If not, it is an encoding. Only when both answers are yes is it encryption.
@watch
Type anything. The hash changes entirely with one letter, and is the same length for a word or a novel.
{{hash}}
@try
Base64 looks secret. Press Decode and see how secret.
{{code:base64}}
@break
To “break” an encoding you only have to recognise it. A Base64 string uses A to Z, a to z, 0 to 9, + and /, and often ends in one or two = signs. Hex uses only 0 to 9 and A to F. A hash cannot be reversed, but it can be *guessed*: hash every likely password and compare. That attack is in [[password-hashing]].
@world
A QR code, Morse, ASCII and a barcode are encodings. A padlock icon in the browser means encryption. The long string beside a software download is a hash, so that you can check your copy.
@test
? A web form stores passwords as Base64. What protects them?
- The = padding
- The 64-character key
+ Nothing: anyone can decode Base64
! There is no key anywhere in Base64. It only repackages bits.
? Which of these can be undone with the right secret?
- SHA-256
+ AES
- Morse code
! AES is encryption. SHA-256 cannot be undone; Morse needs no secret.
@mission
This arrived as “encrypted evidence”. It is not encrypted.
%% base64 | ENCODING IS NOT ENCRYPTION | Look at the alphabet and the ending, then use the Base64 tool above.
@further
- [[base64]] shows exactly how the 64 characters are formed.
- [[hash-functions]] explains why nobody can run SHA-256 backwards.

=== i-keys | Plaintext, ciphertext, algorithm, key | 9 | foundations
@concept
Every system in this Academy has the same four parts. The **algorithm** is the machine. The **key** is the setting. **Plaintext** goes in, **ciphertext** comes out.

A door lock is a good picture. Millions of locks share one design, and anybody may take one apart. Your door is safe because of the pattern cut into your key.
@why
Separating the secret part from the public part means you can use one well-tested algorithm everywhere and change only a few characters when something leaks.
@how
The set of all possible keys is the **keyspace**. Its size is usually given in bits: $n$ bits means $2^n$ keys. Each added bit *doubles* the work of trying them all.

| System | Keys | Bits |
| Caesar | 25 | 4.6 |
| Simple substitution | $26! \approx 4\times10^{26}$ | 88.4 |
| DES | $2^{56}$ | 56 |
| AES-128 | $2^{128}$ | 128 |

Notice the second row. Simple substitution has far more keys than DES and falls to pencil and paper in twenty minutes. A large keyspace is *necessary*, never *sufficient*.
@watch
{{keyspace}}
@try
The same algorithm, three keys. Change the message and see how unrelated the three outputs look.
{{compare3}}
@break
Three ways to defeat a keyed system, in order of how often they work in practice: steal the key, guess a badly chosen key, or find a flaw in the algorithm. Trying every key comes last.
@world
“256-bit encryption” in an advertisement describes only the key. It says nothing about how the key was made. If it came from the password *summer21*, there are perhaps a few million possibilities, not $2^{256}$.
@test
? Adding one bit to a key makes exhaustive search…
- One key longer
+ Twice as long
- 256 times as long
! Each bit doubles the keyspace.
? Simple substitution has about 2^88 keys. Why is it weak?
- 2^88 can be searched in a second
+ It leaves letter frequencies intact, so nobody needs to search
- The keys are too long to remember
! The breaker solves it by structure and never searches the keyspace.
? How many bits of key does a 4-digit PIN have, roughly?
- 4
+ 13
- 32
! 10,000 is about 2 to the power 13.3.
@mission
A padlock has 3 wheels of 26 letters. How many keys is that?
%% answer | 17576 | Number of keys
@further
- That number is also the count of starting positions of a three-rotor Enigma. See [[enigma-keyspace]].
- A 256-bit key has about $10^{77}$ values, within a few orders of magnitude of the number of atoms in the observable universe.

=== i-symmetric | One key or two | 9 | foundations,public key
@concept
**Symmetric** encryption uses the same key to lock and unlock, like a shared house key. **Asymmetric** encryption uses a pair: a *public* key that anyone may use to lock, and a *private* key that alone can unlock. Think of handing out open padlocks while keeping the only key.
@why
For 3,000 years every cipher was symmetric, with one maddening flaw: before you can send a secret, you must already have shared a secret. Embassies used couriers with handcuffed bags. A thousand people who all want to talk in pairs need 499,500 separate keys: $\frac{n(n-1)}{2}$.
@how
In the 1970s came a way out: functions that are easy to do and hard to undo unless you know a hidden fact.

| | Symmetric | Asymmetric |
| Keys for $n$ people | $n(n-1)/2$ | $n$ pairs |
| Speed | Gigabytes a second | Thousands of times slower |
| Examples | AES, ChaCha20 | RSA, Diffie–Hellman, ML-KEM |
| Best use | The message | Agreeing the symmetric key |

Real systems use both: asymmetric once at the start, symmetric for everything afterwards.
@watch
Two locks, one box, no shared key. Follow the box.
{{padlocks}}
@try
Mix numbers in public and arrive at the same private result.
{{dh}}
@break
The padlock trick has a hole: how do you know whose open padlock you were handed? If Mallory swaps it for her own, she opens the box, reads, relocks it with the right padlock and nobody notices.
{{mitmdh}}
The cure is to have identities vouched for. That is what [[certificates|certificates]] do.
@world
GCHQ mathematicians James Ellis, Clifford Cocks and Malcolm Williamson found public-key cryptography between 1970 and 1974 and were forbidden to say so until 1997. Diffie, Hellman and Merkle, and then Rivest, Shamir and Adleman, discovered it independently in public in 1976 and 1977.
@test
? You want to send Dana a secret using asymmetric encryption. You lock it with…
- Your private key
+ Dana’s public key
- Dana’s private key
! Only the matching private key, which only Dana has, can unlock it.
? Why not use asymmetric encryption for a whole film?
+ It is far slower than symmetric encryption
- It cannot encrypt numbers
- It is illegal
! So it is used to agree a short symmetric key, and that key encrypts the film.
@mission
An office of 20 people wants a separate symmetric key for each pair. How many keys?
%% answer | 190 | Number of keys
@further
- [[diffie-hellman]] and [[rsa]] give the mathematics.
- Merkle’s first idea used puzzles: publish a million small locked boxes, let the receiver open one at random. An eavesdropper must open half of them.

=== i-sub-trans | Substitution and transposition | 9 | foundations,transposition
@concept
There are two basic things you can do to a symbol: **change what it is** (substitution) or **change where it is** (transposition). Every cipher ever made is one, the other, or both.

- ATTACK → DWWDFN: substitution, letters replaced.
- ATTACK → TAKACT: transposition, letters moved.
@why
Each hides what the other leaves visible. Substitution disguises the letters but keeps their order, so word shapes survive. Transposition breaks up the words but keeps the letters, so there are still exactly as many Es.
@how
Claude Shannon gave the pair their modern names in 1945. **Confusion** (substitution) makes the link between key and ciphertext complicated. **Diffusion** (transposition and mixing) spreads each plaintext symbol over many ciphertext symbols. Alternate them for enough rounds and both weaknesses vanish. AES is exactly this, repeated 10 to 14 times.
@watch
The same sentence through a substitution and through a transposition. Compare the histograms.
{{freq:compare}}
@try
A rail fence moves letters and changes none.
{{cipher:railfence}}
Now combine the two kinds. Stack steps and see what they really amount to, then let the solver attack your design.
{{pipeline}}
@break
Count the letters. If E, T, A are common and Z, Q, J rare, just as in ordinary English, nothing has been replaced: it is transposition. If the histogram has the same jagged shape but with the wrong letters on the peaks, it is substitution. That one test sorts most classical ciphers in a minute.
@world
The German ADFGVX cipher of 1918 split each letter in two, then scattered the halves. It was one of the first field ciphers to combine both ideas, and it nearly worked. See [[adfgvx]].
@test
? A ciphertext has 12% E, 9% T and 8% A. It is probably…
+ Transposition
- Substitution
- Encrypted with AES
! Letter counts match plain English, so letters were moved and not changed.
? In AES, which kind of step provides diffusion?
- SubBytes
+ ShiftRows and MixColumns
- The key itself
! SubBytes gives confusion. ShiftRows and MixColumns spread each byte’s influence.
@mission
The letters are all here. Only their places have changed.
%% railfence rails=2 | MOVE THE LETTERS NOT THE MEANING | Write the first half on one line and the second half beneath, then read in a zigzag.
@further
- Anagrams are transpositions with a free choice of order. Galileo announced the phases of Venus as an anagram to claim priority without revealing the discovery.

=== i-mono-poly | One alphabet or many | 9 | foundations,polyalphabetic
@concept
In a **monoalphabetic** cipher each plaintext letter always becomes the same ciphertext letter. In a **polyalphabetic** cipher the replacement changes as you go: the first E might become K and the second W.
@why
Fixed replacement has a fatal habit: common letters stay common. By changing alphabets, the peaks of one are filled by the valleys of another and the histogram flattens.
@how
Suppose the alphabets cycle with key CAB: shift by 2, then 0, then 1, repeat. EEEEEE becomes GEFGEF. The letter E, which was one tall bar, is now three shorter ones. With a longer key the chart approaches a flat line at $1/26 \approx 3.8\%$ each.
@watch
Type the same letter many times and see what each system does with it.
{{cipher:vigenere}}
@try
Raise the number of alphabets and watch the histogram sink.
{{freq:vig}}
@break
The alphabets repeat. If the key has five letters, then letters 1, 6, 11, 16… were all enciphered with the *same* alphabet. Pull out every fifth letter and you have an ordinary Caesar cipher again. Finding that 5 is the whole art. See [[kasiski]] and [[friedman]].
@world
Enigma is polyalphabetic with a period of about 17,000 letters, longer than any message its operators were allowed to send. The one-time pad never repeats at all, and is unbreakable.
@test
? AAAA enciphers to QQQQ. The system is probably…
+ Monoalphabetic
- Polyalphabetic
- A transposition
! The same letter always gave the same result.
? Why does a polyalphabetic cipher flatten frequencies?
- It deletes common letters
+ Each plaintext letter is spread over several ciphertext letters
- It adds nulls
! Every ciphertext letter becomes an average over several plaintext letters.
@mission
Key CAB. Subtract 2, 0, 1 in rotation (A = 0).
%% vigenere key=CAB | MANY ALPHABETS | O minus 2 is M, A minus 0 is A, O minus 1 is N.
@further
- The idea is Leon Battista Alberti’s, about 1467, and he put it on a brass disk: [[alberti]].

=== i-eras | By hand, by machine, by computer | 8 | foundations,machines
@concept
Cryptography has had three technologies, and each changed what counted as secure.

| Era | Limit | Typical system | What ended it |
| Hand, to about 1920 | A clerk’s patience and error rate | Nomenclator, Vigenère, Playfair | Radio: too many messages |
| Machine, 1920 to 1970 | Moving parts | Enigma, Lorenz, SIGABA | Electronic computers |
| Computer, 1970 on | Mathematics | DES, AES, RSA | Not yet |
@why
A hand cipher must be simple enough to use under shellfire. That simplicity is what breaks it. Machines allowed complicated steps without errors; computers allowed steps no machine could be built to perform.
@how
Follow one idea, “change the alphabet each letter”, through the eras. Vigenère’s clerk uses a handful of alphabets. Enigma’s rotors use 16,900 before repeating. A modern stream cipher such as ChaCha20 gives each byte a fresh random-looking value from a sequence of $2^{70}$ bytes per nonce. The idea never changed. Only the stamina did.
@watch
A single rotor: a tangle of 26 wires that turns one step with every key press.
{{rotor}}
@try
Press keys and watch the path change under your finger.
{{enigma}}
@break
Each era’s breakers used the *next* era’s tools. Polish mathematicians and the electromechanical Bombe beat Enigma; Colossus, an electronic computer, beat Lorenz. The worry about quantum computers is this pattern again.
@world
Colossus ran in early 1944 with some 1,600 valves (later models about 2,400), and was kept secret for thirty years. Textbooks named the wrong machine as the first electronic computer for a generation.
@test
? What made hand ciphers collapse around the First World War?
+ Radio gave interceptors huge volumes of traffic
- Paper shortages
- The invention of Morse code
! Radio let anyone listen, and volume feeds statistics.
? About how many positions does a three-rotor army Enigma go through before repeating?
- 26
- 1,000
+ 17,000
! 16,900: the middle rotor’s double step removes a few from 26³.
@mission
A machine-era intercept with hand-era security. The operator used a fixed shift of 13.
%% rot13 | MACHINES DO NOT FIX BAD HABITS | ROT13 is its own inverse.
@further
- Module IV puts you in front of the machines themselves: [[enigma-overview]].

=== i-secure | What makes a message secure? | 10 | foundations,information theory
@concept
There are two honest meanings of *secure*.

- **Perfect** (information-theoretic): the ciphertext contains no information about the message. Even infinite computing power gains nothing.
- **Computational**: breaking it is possible in principle but would take longer than anyone has.

Nearly everything you use is the second kind.
@why
Perfect secrecy exists, but its price is a key as long as all the messages you will ever send, never reused. For most purposes that only moves the problem: if you could deliver that much key safely, you could deliver the message.
@how
Shannon proved both halves in 1945. A cipher is perfect exactly when every plaintext is equally compatible with a given ciphertext:

$$\Pr[M=m \mid C=c] = \Pr[M=m]$$

In words: seeing the ciphertext does not change your opinion about the message. This needs at least as many keys as messages. For computational security we count operations instead: 128-bit security means the best known attack needs about $2^{128}$ steps.
@watch
One ciphertext, every possible message. The one-time pad hides *which* because all are equally possible.
{{otp}}
@try
How long would guessing take? Adjust the attacker’s speed.
{{growth}}
@break
Use the pad twice and perfection disappears. The key cancels: $C_1 - C_2 = P_1 - P_2$. Soviet clerks reused pad pages during the Second World War, and the [[venona|Venona]] analysts read some 3,000 messages as a result.
{{nonce}}
@world
A system is as secure as its weakest part: the phone left unlocked, the password on a note, the backup in the cloud. Attackers go round the mathematics far more often than through it.
@test
? What does perfect secrecy require?
- A very complicated algorithm
+ A random key at least as long as the message, used once
- A 256-bit key
! Shannon’s theorem. Shorter keys can only give computational security.
? “128-bit security” means…
- The message is 128 bits long
+ The best known attack takes about 2^128 steps
- It has been tested 128 times
! It measures attack cost, not message length.
@mission
A Vernam system adds a random pad. This message and its pad were both captured. The pad reads **XMCKLWPQZR**.
%% otp key=XMCKLWPQZR | PERFECTION | Subtract each pad letter from the ciphertext letter, wrapping round at 26.
@further
- [[otp]] covers the pad itself, and [[entropy]] the measure behind Shannon’s proof.

=== i-kerckhoffs | Kerckhoffs’s principle | 7 | foundations
@concept
**Assume the enemy knows the system.** Only the key should need to be secret. Auguste Kerckhoffs, a Dutch linguist teaching in Paris, wrote it as one of six rules for military ciphers in 1883.
@why
Designs leak. Machines are captured, clerks defect, software is taken apart. If security depends on the design being unknown, one loss ends it for everyone, permanently. A key can be changed by lunchtime.
@how
His six rules, briefly:

1. The system should be practically, if not mathematically, unbreakable.
2. It must not need to be secret, and may fall into enemy hands without trouble.
3. The key must be easy to remember and to change.
4. It must work over the telegraph.
5. It must be portable and usable by one person.
6. It must be easy to use, without a long list of rules.

Number 6 is the most ignored and the most often fatal.
@watch
You know this design completely. Try to read the message anyway: the wiring is public, the setting is not.
{{enigma}}
@try
How much does the design matter compared with the key? Change the key’s length here.
{{keyspace}}
@break
Hiding a design is called **security through obscurity**. Examples that failed once somebody looked: the DVD copy protection CSS (1999), the MIFARE Classic transport card (2008), and early car immobilisers. In each case the secret algorithm turned out to be weak, and secrecy had kept helpful critics away.
@world
Shannon put it more briefly: *the enemy knows the system*. Enigma obeyed the principle by design, since its makers assumed machines would be captured. It failed for other reasons: a structural flaw, operator habits, and stereotyped messages.
@test
? A company says its cipher is safe because nobody knows how it works. You should…
+ Be suspicious: it has had no outside scrutiny
- Trust it more than a published one
- Assume the key is long
! A secret design is an untested design.
? According to Kerckhoffs, what must remain secret?
- The algorithm
- The machine
+ The key
! Everything else may be captured.
@mission
A manual cipher, fully described: affine, $c = 5p + 8 \bmod 26$. You know the system *and* the key.
%% affine a=5 b=8 | THE ENEMY KNOWS THE SYSTEM | Undo it with p = 21(c − 8) mod 26, or use the affine tool in the laboratory.
@further
- [[affine]] explains where the 21 comes from.
- The principle does not say you must publish everything. It says you must not *depend* on hiding it.

=== i-threat | Threat models and adversaries | 9 | foundations
@concept
“Is it secure?” has no answer. “Is it secure *against whom, doing what, for how long*?” does. Those answers are the **threat model**.
@why
Protection costs effort. A diary lock stops a sibling and not a burglar. Without a model, people defend the wall that is already strong and leave the window open.
@how
Four questions: what are you protecting, from whom, what can they do, and what happens if you fail? Cryptographers then rank the attacker’s *access*:

| Attack | The adversary has |
| Ciphertext-only | Only intercepted messages |
| Known-plaintext | Some matching pairs |
| Chosen-plaintext | Can have messages of their choice encrypted |
| Chosen-ciphertext | Can have ciphertexts of their choice decrypted |

A modern cipher must survive the last of these. They are taught in [[attack-models]].
@watch
{{threat}}
@try
Take the adversary’s seat. Choose a protection, then try each attack against it.
{{agents}}
@break
A model fails at its edges, where it says “assume”. *Assume the endpoint is safe. Assume the staff are honest. Assume the machine is not leaking through its power cable.* Side-channel attacks live entirely in that last assumption: [[side-channels]].
@world
British minelayers in 1941 sometimes laid mines simply so that German ships would report the location in Enigma: a known-plaintext attack made with explosives. The practice was called *gardening*.
@test
? “Gardening”, provoking the enemy into sending text you can predict, is closest to a…
- Ciphertext-only attack
+ Chosen-plaintext attack
- Side-channel attack
! The British influenced what was encrypted, which is the idea behind chosen plaintext.
? A threat model should include…
+ What the adversary is able to do
- The colour of the interface
- Only the name of the algorithm
! Assets, adversaries, abilities and consequences.
@mission
An adversary intercepts messages, cannot alter them, and has no plaintext at all. Name the attack: ciphertext-____.
%% answer | ONLY;CIPHERTEXT ONLY;CIPHERTEXTONLY | The missing word
@further
- The cast is conventional: Alice and Bob talk, Eve eavesdrops, Mallory tampers. Rivest, Shamir and Adleman introduced Alice and Bob in 1978.

=== i-frequency | Letters betray themselves | 11 | foundations,frequency
@concept
In any long English text E is the commonest letter, about one in eight, followed by T, A, O, I, N. Z, Q, X and J hardly appear. Replace every E with a ♣ and the ♣ is now commonest. The costume changes, the habits remain. **Frequency analysis** is reading those habits.
@why
It solved the central problem of early cryptanalysis: 400 million million million million keys, and no way to try them. Al-Kindi in 9th-century Baghdad realised that you do not have to.
> One way to solve an encrypted message, if we know its language, is to find a different plaintext of the same language long enough to fill one sheet, and then we count the occurrences of each letter. (al-Kindi, about 850)
@how
1. Count each ciphertext letter.
2. Sort them. The top one is probably E, then T, A, O, I, N in some order.
3. Look at pairs. THE is the commonest three-letter word, so the pattern *T-H-E* repeats.
4. One-letter words are A or I.
5. Substitute, read, correct, repeat.

Counts of 100 letters are noisy; 300 is comfortable. The order comes from the language, not the message.
@watch
{{freq:sub}}
@try
Assign letters by hand and watch the words appear. Begin with the tallest bars.
{{solver:hill}}
@break
Frequency analysis itself fails when the counts are flattened: by [[homophonic]] substitution (several symbols for E), by polyalphabetic ciphers, and by modern ciphers, where all symbols are equally likely. It also misleads in unusual text. Georges Perec’s 1969 novel *La Disparition* never uses the letter E.
@world
In 1586 Thomas Phelippes read the letters of Mary, Queen of Scots, and with them the plot against Elizabeth I. The cipher had a separate symbol for each letter and a few dozen for words. It cost Mary her life. See the [[mary|archive file]].
@test
? Which is the best first guess for the commonest ciphertext letter?
+ E
- T
- A
! About 12.7% of English letters, well ahead of T at about 9.1%.
? Frequency analysis works on a simple substitution because…
- There are few keys
+ Each letter’s frequency is carried over to its replacement
- Vowels are never enciphered
! The labels change, the statistics do not.
? A lone single-letter word in English is almost always…
+ A or I
- E or T
- S or Y
! Which is why spacing was removed from serious ciphertext.
@mission
A keyword-mixed alphabet. The keyword is one you have met on the home page.
%% keyword key=CIPHER | LETTERS HAVE HABITS AND HABITS CAN BE COUNTED | The alphabet is C I P H E R then the unused letters in order: A→C, B→I, C→P…
@further
- Sherlock Holmes uses frequency analysis in *The Adventure of the Dancing Men*; so does Legrand in Poe’s *The Gold-Bug*.
- The full technique, with pairs and triples, is in [[frequency]] and [[digraphs]].

=== i-brute | Brute force and the size of numbers | 9 | foundations,keyspace
@concept
**Brute force** means trying every key until the output makes sense. It always works in principle. The only defence is to make “every key” too many.
@why
It sets the floor. No cipher can be stronger than its keyspace, so designers choose key lengths by asking how many keys all the computers on Earth could try.
@how
Expected work is half the keyspace. At a million million keys a second:

| Key | Average time |
| 40 bits | half a second |
| 56 bits (DES) | 10 hours |
| 80 bits | 19,000 years |
| 128 bits | $5\times10^{18}$ years |
| 256 bits | $10^{57}$ years |

The second need is a way to *recognise* success. English has so much structure that a wrong key almost never gives readable text by accident. See unicity distance in [[entropy]].
@watch
{{growth}}
@try
{{brute}}
@break
Brute force is beaten by every added bit. It wins again when the *effective* keyspace is small: a human password, a random generator seeded with the clock, a key cut to 40 bits by old export law. In 1998 the Electronic Frontier Foundation built *Deep Crack* for under a quarter of a million dollars and found a DES key in 56 hours.
@world
Bitcoin’s miners together make roughly $10^{21}$ hash attempts a second, the largest brute-force effort in history. Pointed at a 128-bit key they would still need thousands of millions of years.
@test
? A 57-bit key compared with a 56-bit key takes…
+ Twice as long to search
- 1% longer
- The same time
! One bit, twice the keys.
? What besides speed does a brute-force attack need?
+ A way to recognise the correct plaintext
- The sender’s name
- A long message
! With a one-time pad every candidate looks plausible, so brute force fails even with infinite speed.
@mission
Twenty-five keys. Find the one that speaks.
%% caesar shift=17 | EXHAUSTIVE SEARCH ALWAYS ENDS EVENTUALLY | Use the brute-force tool above.
@further
- Grover’s quantum algorithm halves the number of bits, so AES-256 keeps 128-bit strength: [[grover]].
- There is a thermodynamic argument that merely *counting* to $2^{256}$ would take more energy than a supernova emits.

=== i-maths | The mathematics underneath | 9 | foundations,mathematics
@concept
Letters are numbers in disguise. Set A = 0, B = 1, up to Z = 25, and a cipher becomes arithmetic. Once it is arithmetic, it can be proved, automated and attacked.
@why
Words such as “shift” and “wheel” do not scale. Formulas do. The same clock arithmetic that describes Caesar’s cipher runs RSA with 600-digit numbers.
@how
Clocks wrap. Ten o’clock plus five hours is three o’clock: $10 + 5 \equiv 3 \pmod{12}$. An alphabet is a clock with 26 hours:

$$c \equiv p + k \pmod{26}, \qquad p \equiv c - k \pmod{26}$$

With $k=3$, Y is 24, and $24+3=27\equiv1$, which is B. Three questions then drive the whole subject:

- *Can it be undone?* That needs an inverse: [[inverses]].
- *How many keys?* Counting: [[permutations]].
- *Is undoing it hard without the key?* Complexity: [[complexity]].
@watch
{{clock}}
@try
{{congr}}
@break
Arithmetic structure is what makes a cipher usable and what gives it away. An affine cipher $c = ap+b$ has two unknowns, so *two* known letters give two equations, and two equations solve it. The [[hill]] cipher falls in the same way with matrices. Modern designs add a deliberately non-linear step to prevent this.
@world
Marian Rejewski broke Enigma in 1932 mostly on paper with a theorem about permutations: conjugate permutations have the same cycle structure. It has been called the theorem that won the Second World War.
@test
? What is 20 + 15 mod 26?
+ 9
- 35
- 11
! 35 − 26 = 9.
? With A = 0, the letter X is…
- 24
+ 23
- 22
! Z is 25, Y 24, X 23.
? Two known plaintext letters are usually enough to solve an affine cipher because…
+ It has two unknowns, a and b
- Letters come in pairs
- It has 26 keys
! Two equations, two unknowns.
@mission
Numbers for letters, A = 1. No secret here, only a habit worth learning.
%% a1z26 | NUMBERS SPEAK | 14 is N, 21 is U.
@further
- Start [[modular]] when you want the mathematics from the ground up. You can also read Module II first and return when a formula makes you curious.
`);
