/* "In depth" sections: derivations and hand-worked analysis for the central lessons. Same markup as the lessons; "=== id" starts each one. */
(function () {
  const add = raw => raw.split(/^=== /m).slice(1).forEach(b => { const n = b.indexOf('\n'), L = CA.lessonById[b.slice(0, n).trim()]; if (!L) throw new Error('depth: no lesson ' + b.slice(0, n)); L.sec.deep = b.slice(n + 1).trim(); L.mins += Math.max(2, Math.round(L.sec.deep.split(/\s+/).length / 130)); });

  add(String.raw`
=== i-secure
### Four different promises
“Secure” hides at least four claims. When someone says it, ask which is meant.

1. **Perfect secrecy.** The ciphertext tells an adversary with unlimited time nothing at all. Only a [[otp|one-time pad]] achieves this, and only with a key as long as everything it protects.
2. **Computational secrecy.** Reading is possible in principle but needs more work than anyone can do. A key of 128 bits leaves $2^{128}\approx3.4\times10^{38}$ candidates. At a million million guesses a second, the search takes about $10^{19}$ years.
3. **Indistinguishability.** A stricter test: the adversary picks *two* messages of equal length, you encrypt one at random, and they must say which. If they can do better than a coin toss, the system leaks. A cipher that always turns the same message into the same ciphertext fails at once.
4. **Authenticity.** Nobody can change the message unnoticed. This does not follow from any of the first three. A one-time pad is perfectly secret, and still anyone who flips a ciphertext bit flips the same plaintext bit.

### Why definitions matter
For two thousand years a cipher was “secure” until someone broke it. The modern turn is to say in advance what the adversary can see and do, what counts as winning, and then to *prove* that winning would also solve a problem which has resisted decades of attack. The proof does not show that the problem is hard. It moves all the doubt to one place, where many people are looking.

### Think like both sides
The designer asks: *what is the least useful thing the enemy could learn, and do I prevent even that?* The analyst asks: *what does this system do every time?* Nearly every break in this course begins with something that happens every time.

=== i-frequency
### Why the pattern survives
Substitution renames letters. Renaming cannot change *how often* something occurs. If E makes up 12.7% of the plaintext, then whatever stands for E makes up 12.7% of the ciphertext. The cipher has changed the costume and not the walk.

### How much text is needed?
Counts fluctuate. For a letter with probability $p$ in $n$ letters, expect $np$ occurrences, give or take $\sqrt{np(1-p)}$.

| Letters | E expected | typical spread | T expected | typical spread |
| 50 | 6.4 | ± 2.4 | 4.5 | ± 2.0 |
| 200 | 25 | ± 4.7 | 18 | ± 4.1 |
| 1,000 | 127 | ± 10.5 | 91 | ± 9.1 |

At 50 letters the ranges for E and T overlap heavily, so “the commonest letter is E” is a guess. At 1,000 letters it is nearly certain. This is why short messages are hard and why codebreakers want *depth of material*.

### Working order for a real solution
1. The top letter is probably E, and the next group probably contains T, A, O, I, N.
2. Look at *partners*. H follows T far more than it precedes it. Vowels avoid each other; consonants cluster round vowels.
3. A common triple whose last letter is your E is probably THE. That gives T and H together.
4. Use what you have to read fragments, and let words give you the rest.

Each step uses a *different* regularity. Counting starts the solution and context finishes it.

=== affine
### Solving for the key with algebra
Two known letter pairs give two equations in the unknowns $a$ and $b$. Subtract them and $b$ vanishes.

Suppose R is the commonest ciphertext letter and D the second. Guess $E\to R$ and $T\to D$:

$$4a+b\equiv17,\qquad 19a+b\equiv3\pmod{26}$$

Subtracting gives $15a\equiv-14\equiv12$. The inverse of 15 is 7, since $15\times7=105=4\times26+1$. So $a\equiv84\equiv6$.

But 6 shares the factor 2 with 26, and so **cannot be a key**. The algebra has told us that the guess was wrong, with no decryption needed.

Try $T\to K$ instead: $15a\equiv10-17\equiv19$, so $a\equiv19\times7=133\equiv3$. That is allowed. Then $b\equiv17-12=5$. Decrypt with $(3,5)$ and see whether English appears.

### What this teaches
- Structure works for the attacker. A simple substitution has $26!$ keys and no algebra. The affine cipher has a neat formula, and two letters determine everything.
- The size of the keyspace, 312, is hardly relevant: the attack does not search it.
- The [[hill]] cipher is the same idea with vectors, and falls the same way.

=== substitution
### A keyspace that does not help
$26!\approx4\times10^{26}$, about 88 bits. Trying them all at a thousand million per second would take around 13 thousand million years. And yet people solve these over breakfast.

The reason is that the attacker need not be *completely* right to notice being *partly* right. If ten letters of your guess are correct, fragments of words appear. The puzzle can be solved letter by letter. In a good modern cipher a key with 127 of 128 bits correct gives output as random as one with none correct. That property, no reward for near misses, is what [[information|Shannon]] called confusion and diffusion, and it matters far more than size.

### How short can a message be?
Shannon estimated the length at which only one meaningful solution remains. English carries about 1.5 bits per letter in context, against $\log_2 26\approx4.7$ available, so each letter gives about 3.2 bits of evidence. The key holds 88.4 bits:

$$U\approx\frac{88.4}{3.2}\approx28\text{ letters}$$

Below about 28 letters, several different English messages may fit equally well, and no method can tell which is meant. If somebody offers a “solution” to a 15-letter cryptogram with a free alphabet, this is the reply. It matters in the [[unsolved|unsolved mysteries]].

### Doing it by computer
Start with a random alphabet, swap two letters, keep the swap if the text looks more English, and repeat. See [[hill-climbing]] for why that works here and why it cannot work on AES.

=== homophonic
### Flattening, and what stays bent
With 100 numbers for 26 letters, give E about 13 numbers, T nine, and so on. Each number then appears about 1% of the time, and the histogram is flat. That defends against counting *single* symbols. The following remain:

- **Partners.** Q still precedes U. If Q has one number and U has three, then that one number is always followed by one of three.
- **Cycles.** Clerks used the homophones in order: 12, 47, 83, 12, 47, 83. If two symbols strictly alternate throughout a message, they probably mean the same letter. This was decisive for Zodiac’s Z408.
- **Repeated words.** A long enough text spells THE identically here and there. Two near-identical fragments, differing in one place, show that two symbols are equivalent.

### Measuring the difficulty
The key now has to tell which letter each of $m$ symbols means, up to $26^m$ possibilities. For 63 symbols this is about 296 bits, and dividing by 3.2 gives a length of about 93 letters. Z340 has 340 characters on 63 symbols, so a *pure* homophonic solution should have been unique and findable. That nobody found one in fifty years suggested that something else had been done too. It had: a transposition.

### The designer’s lesson
Homophones hide one statistic, and the attacker moves to the next. A defence aimed at a particular attack invites its successor.

=== vigenere
### Why it was considered stronger than Caesar
In a Caesar cipher E always becomes the same letter. Here, with key LEMON, E becomes P, I, Q, S or R according to position. A count over the whole message adds five shifted copies of the English histogram on top of each other, and peaks fall into valleys. The one tool that codebreakers had stopped working. Nor does trial help: a ten-letter key has $26^{10}\approx1.4\times10^{14}$ values.

### How the repeating key creates a weakness
Letters 1, 6, 11, 16… were all shifted by L. So this is not one difficult cipher but **five Caesar ciphers interleaved**. The whole secret is the number five.

### Why Kasiski’s examination works
THE is common. If it begins twice at the same place in the key, it is enciphered identically twice. That happens when the distance between the two is a multiple of $n$. So real repeats have distances divisible by $n$. Accidental repeats also occur, but their distances have no common factor. Look for the factor that most *long* repeats share.

### How the index of coincidence helps
Draw two letters at random from the ciphertext. If they come from the same column, they match with probability about 0.066, as in English. If from different columns, about 0.0385, as in random text. With $n$ columns, a fraction $1/n$ of pairs share a column:

$$IC\approx\frac{0.066}{n}+\left(1-\frac1n\right)0.0385$$

| $n$ | 1 | 2 | 3 | 5 | 10 |
| expected IC | 0.066 | 0.052 | 0.048 | 0.044 | 0.041 |

The curve flattens, so past about five this estimate is vague. It is better to *test* each $n$: cut the text into $n$ columns and calculate the IC in each. At the right $n$ the average jumps to 0.066. No repeats are needed, and this is what the workbench does.

### How a computer automates it
1. For each $n$ from 1 to 20, average the column ICs. Prefer the smallest $n$ with a jump, since multiples of it jump too.
2. For each column, try 26 shifts and keep the one with the lowest [[frequency|chi-squared]] distance from English.
3. Improve the key one letter at a time with [[ngram-scoring|four-letter scores]], which also link neighbouring columns.

That is $26n$ trials instead of $26^n$: for ten letters, 260 instead of 141 million million. **The key breaks into independent pieces.** This is the actual flaw.

### Why modern encryption solves a different problem
Bellaso had to hide letters from a patient reader with a pencil. AES must withstand an adversary who chooses the plaintexts, sees thousands of millions of ciphertexts and owns a data centre. Making the key longer or the table larger does not get you there. What is needed is that *every* output bit depends on *every* key bit, so that the key cannot be attacked in pieces. And modern systems promise things Vigenère never tried to: detection of tampering, and agreeing a key with a stranger.

=== autokey
### Removing the period leaves a different thread
Without repetition there is nothing for Kasiski to measure. But the key is now *English*, and it is the same English as the message, moved by the length of the primer. Two consequences follow.

**Cribs unroll.** Suppose the primer has 5 letters and you guess that THE stands at position 20. Subtract it from the ciphertext there: you obtain three letters of *key*, and these are the plaintext at position 15. Subtract those at 15 and you have position 10, and so on in steps of 5 in both directions. A single correct word produces a chain through the entire message.

**The length can be tested.** You do not know that the step is 5, so try 1 to 15. With the wrong step, the chain is gibberish from its first link. With the correct one, every link is a piece of a word.

### By computer
For a primer of length $n$, each of its letters controls its own chain: positions $i, i+n, i+2n,\dots$ Try 26 values per chain, score the decrypted letters, and choose the best. That is $26n$ trials again. The key has once more fallen into independent pieces, although it never repeats.

### The moral
A key made of language carries language’s regularities: E is common in the *key* also, so E+E, T+E and E+T are too frequent in the ciphertext. Only a [[otp|random]] key has no thread to pull. The [[runningkey|running key]] fails for the same reason.

=== otp
### The proof, in full
Let the message $M$ have any distribution, and choose the key $K$ uniformly from all $N$ keys, independently of $M$. Put $C=M+K$. For any particular $m$ and $c$ exactly one key turns $m$ into $c$, namely $k=c-m$. So

$$P(C=c\mid M=m)=P(K=c-m)=\frac1N$$

This is the same for every $m$. Hence $P(C=c)=1/N$ also, and by Bayes’ rule

$$P(M=m\mid C=c)=\frac{P(C=c\mid M=m)\,P(M=m)}{P(C=c)}=P(M=m)$$

What you believe after seeing the ciphertext is what you believed before. No computer, not even a quantum one, changes that: there is nothing to calculate.

### Why the key must be so long
Shannon also proved the converse. If fewer keys than messages exist, then for a given ciphertext some messages are *impossible*, because no key leads to them. The adversary has learned something. So perfect secrecy costs one bit of key per bit of message, always.

### What each broken rule costs
- **Not random:** the key has patterns and it becomes a [[runningkey|running-key cipher]].
- **Used twice:** $C_1-C_2=M_1-M_2$. The key has vanished, and what remains is two texts in natural language, separable by dragging [[cribs]]. That was [[venona]].
- **Not kept secret:** then nothing helps.

And even used perfectly it does not authenticate. If you know that byte 9 holds the first digit of an amount, you can change 1 to 9 without knowing the key.

=== columnar
### Recovering the order of the columns
Given the number of columns, the column *order* can be found without trying all $n!$. Suppose two columns stand next to each other in the original. Then each row contributes a pair of adjacent letters, and those pairs should look English: TH, ER, IN. If the columns were not neighbours, the pairs are arbitrary.

So take each ordered pair of columns $(a,b)$ and add up the logarithms of the digraph frequencies down the rows. For 8 columns that is 56 scores rather than 40,320 arrangements. Chain together the best ones.

### The awkward last row
If the message does not fill the rectangle, some columns are one letter longer. With 53 letters in 8 columns, $53=6\times8+5$: five columns have 7 letters and three have 6. Which ones depends on the key. An attacker therefore has to slide the boundaries, while a legitimate reader knows them. Clerks who padded with X removed that difficulty for the enemy, and marked the end of the message as well.

### Two messages of the same length
If two messages of equal length use one key, the *same* permutation was applied to both. Write one under the other and cut into vertical strips. Any arrangement of the strips must now make sense in **both** rows at once. This is *multiple anagramming*. With four or five equal-length messages, it needs neither the number of columns nor any idea of the method. It works for every transposition there is, including [[double]].

### Why normal frequencies are the giveaway
Moving letters does not change their number. IC stays near 0.066 and E stays commonest. One look at the [[frequency|histogram]] therefore separates transposition from polyalphabetic substitution.

=== playfair
### What each property tells the analyst
The rules leave fingerprints which follow from geometry.

1. **No letter represents itself.** In all three rules each letter moves.
2. **Reversal is preserved.** If AB → CD, then BA → DC. English has common reversible pairs: ER/RE, ES/SE, IN/NI. So look for ciphertext pairs that are frequent in *both* directions; they are good candidates for ER and RE.
3. **Each letter can turn into only five others.** In the rectangle rule a letter becomes one of the four others in its row; in the column rule, the letter below. So E can be replaced by only five different letters. The letters that share E’s row and the one beneath it are too common in the ciphertext, and give away the row.

### Is it much stronger than substitution?
There are $25\times24=600$ possible pairs rather than 26 letters. TH at about 3.5% stands out less than E at 12.7%, and there are only half as many pairs as letters to count. As a rule of thumb you need several hundred letters where 50 to 100 would do before. The keyspace is $25!/25=24!\approx6\times10^{23}$, because rolling the square’s rows or columns round changes nothing.

### Breaking it by machine
Mutate a square: swap two letters, two rows, two columns, or reflect it. Score by four-letter groups. Pure hill climbing usually gets stuck, since a nearly right square can score badly. [[annealing|Simulated annealing]] escapes, normally within seconds to minutes for 100 letters or more.

=== hill
### Everything is linear, and that is fatal
With $C=KP \pmod{26}$, collect $n$ known blocks as columns of a matrix. Then

$$K\equiv C\,P^{-1}\pmod{26}$$

For the 2 × 2 cipher **four known letters** are enough, provided their matrix is invertible. There is no searching: one matrix inversion.

### How many keys?
Invertible modulo 26 means invertible modulo 2 *and* modulo 13. Modulo a prime $p$ the first column may be anything but zero, $p^2-1$ choices, and the second anything but a multiple of the first, $p^2-p$. So

$$\underbrace{(4-1)(4-2)}_{6}\times\underbrace{(169-1)(169-13)}_{26{,}208}=157{,}248$$

A computer tries all of them at once. For $n=5$ the number is about $6\times10^{34}$, but the attack above is indifferent to it.

### Ciphertext only
Row $i$ of $K^{-1}$ alone determines letter $i$ of every block. So attack one row at a time: $26^n$ candidates per row instead of $26^{n^2}$ altogether, scoring each row’s output by single-letter frequency.

### What Hill got right
Changing one plaintext letter changes the whole block: *diffusion*. AES’s [[aes-steps|MixColumns]] is precisely a Hill cipher, a 4 × 4 matrix over a different field. What Hill lacked was a *nonlinear* step in between. AES puts the S-box there. Alternate the two and algebra no longer collapses into a single matrix.

=== bifid
### Following one letter through
Take period 5 and the word ATTAC in the square with rows ABCDE, FGHIK, LMNOP, QRSTU, VWXYZ, numbered 1 to 5.

~~~
letter   A T T A C
row      1 4 4 1 1
column   1 4 4 1 3
~~~

Read the rows and then the columns: 1 4 4 1 1 1 4 4 1 3. Cut into pairs: 14, 41, 11, 44, 13 which gives D Q A T C.

The first ciphertext letter depends on the row of A and the row of T: *half* of two different letters. That is **fractionation**. A letter count now measures a mixture, and the peak of E spreads out.

### Where the seam shows
Within a period of $n$, the ciphertext letter at position $j$ mixes plaintext halves that stand at fixed positions. So letters exactly half a period apart are statistically related. Calculate the IC for *pairs* at distance $d$: it peaks at $d=n/2$. For odd periods there are two smaller peaks at $(n\pm1)/2$. The period thus leaks, as in Vigenère, and the square can be reconstructed by [[annealing]].

### A step towards modern design
Break up symbols, move the pieces, recombine: that is the idea of a round in [[des]]. Delastelle had both of Shannon’s ingredients around 1900, but performed only a single round.

=== adfgvx
### The work of Georges Painvin
The substitution alone would be simple: pairs from six letters, 36 symbols. The transposition alone would be [[columnar]]. Together, each letter’s two halves are torn apart, and neither test applies to the ciphertext.

**Splitting off the transposition.** Row coordinates and column coordinates have different distributions, because the letters of English are not spread evenly over the square. If the number of columns is *even*, each transposition column holds only first halves or only second halves. Count the six letters in each column and the columns fall into two groups. Then match pairs: put a “first” column beside a “second” one and calculate the IC of the resulting pairs. For the right partners it rises to about 0.066.

**Then the rest is simple substitution.** Once the columns are in order, the 36 pairs are just symbols, solved by frequency.

### What helped in 1918
Painvin compared messages from the same day with identical beginnings: *stereotyped openings* give identical fragments at the head of each column, which shows where the columns begin. He did not have a general solution. He had days on which German routine provided material. The general solution came after the war.

### The six letters
A D F G V X in Morse are ·−, −··, ··−·, −−·, ···− and −··−: hard to confuse even in poor reception. Fewer mistakes meant fewer repeats, and repeats are gifts to an analyst. This was good engineering in the *system*, though the cipher failed.

=== enigma-stepping
### The double step, worked through
Rotor III on the right has its notch so that the step from V to W carries the middle rotor. Rotor II carries from E to F. Start at A D V with rotors I, II, III:

~~~
A D V
A E W   right rotor passes V: the middle one steps
B F X   the middle one is at E: it steps AGAIN and takes the left one along
B F Y
~~~

The pawl that turns the left rotor also pushes against the middle one. So the middle rotor moves on two successive keystrokes.

### Consequence for the period
Without this quirk the machine would return to its start after $26^3=17{,}576$ letters. The middle rotor effectively loses one position per revolution, so it is

$$26\times25\times26=16{,}900$$

Messages were limited to about 250 letters, so the period was never reached. What helped the analyst was something else: **the middle and left rotors usually stand still.** Within 26 letters the middle one steps only once or twice. For most short cribs one may assume that only the right rotor moves. Knox’s *rodding* and Rejewski’s methods relied on that.

### Turnover positions as evidence
Rotors I to V carry at *different* letters. Where in a message the middle rotor moves therefore reveals which rotor is on the right. Had they all had the same notch, that information would be missing. Variation that was intended to increase security provided an identification. Naval rotors VI to VIII all had two notches at the same positions, which corrected exactly this.

=== enigma-keyspace
### Counting honestly
| Part | Choices |
| Three of five rotors, in order | $5\cdot4\cdot3=60$ |
| Starting positions | $26^3=17{,}576$ |
| Ten plug cables | $\dfrac{26!}{6!\,10!\,2^{10}}=150{,}738{,}274{,}937{,}250$ |

The product is about $1.59\times10^{20}$, near 67 bits. (Ring settings add a factor which hardly matters to an attacker, since most of it is equivalent to a shifted start.)

**Where the plugboard formula comes from.** Arrange 26 letters: $26!$ ways. The six unplugged letters may be in any order, so divide by $6!$. The ten cables may be in any order, $10!$, and each may be turned round, $2^{10}$.

### Why 67 bits did not protect it
The plugboard provides 47 of those bits and is the *weakest* part. It is a simple substitution, fixed for the day, and applied before and after the rotors. Turing’s and Welchman’s bombe did not guess the plugboard: contradictions within a crib eliminated plug hypotheses wholesale. That left $60\times17{,}576\approx10^6$ rotor states, 20 bits, for a machine to run through.

So the effective strength is not the product of all the parts but the part that cannot be *separated off*. Compare [[vigenere]], where $26^n$ became $26n$.

### Compare with today
AES-128 also has “only” a number of keys. The difference is that in 25 years nobody has found a way to test part of the key independently of the rest. The best known attack saves about two bits.

=== enigma-broken
### Using “never itself”
The reflector means that no letter can be enciphered as itself. Suppose the crib is WETTERVORHERSAGE, 16 letters. Slide it along the ciphertext. At a wrong position each letter matches by chance with probability about 1/26. So a wrong position survives with probability

$$\left(\tfrac{25}{26}\right)^{16}\approx0.53$$

About half of all positions are excluded for nothing, before any machine is switched on. With 30 letters it is 69%. Reciprocity (if A gives K then K gives A) brought another gift: it doubled what one knew about each position.

### The chain of human failures
Mathematics opened the door, but routine kept it open.

- **Doubled indicator** (until May 1940): the message key was enciphered twice. So letters 1 and 4 represented the same plaintext letter. Rejewski turned that into equations between permutations.
- **Cillies:** operators chose keyboard neighbours, a girlfriend’s initials, or left the rotors where the last message had ended.
- **Stereotypes:** weather reports at fixed times, in fixed forms, with full titles.
- **Re-encodement:** the same message in a weak system and in Enigma. That gives a perfect crib. Mines were laid so that the warnings would be sent in both (*gardening*).

### The designer’s conclusion
A modern cipher must remain secure when the enemy knows the plaintext, *chooses* it, and when users are lazy. That is no longer regarded as misuse. It is the definition: [[chosen-plaintext]].

=== bombe
### How a loop refutes a setting
Write the crib over the ciphertext and draw a line between each pair of letters, labelled with its position. Suppose this gives a loop: A to B at position 3, B to C at 7, C back to A at 12.

Assume rotor setting $r$ and that A is plugged to some letter $x$. The rotors at position 3 turn $x$ into $y$, so B must be plugged to $y$. Continue to C and back to A. You arrive at a letter $x'$. **If $x'\ne x$, the hypothesis is contradictory.** At a wrong rotor setting, $x'$ is effectively random, and so the loop closes with probability 1/26.

### Counting the false stops
For one rotor order there are $26^3$ positions and 26 hypotheses for $x$. Each independent loop leaves one in 26. With $c$ loops this leaves around

$$26^{4-c}$$

With one loop there are about 17,600 stops: useless. With three, 26. With four, about one. A good *menu* therefore needs several loops, and choosing it was a skilled task.

### Welchman’s diagonal board
If A is plugged to X, then X is plugged to A. Welchman wired this symmetry directly into the machine: every deduction yields a second one for free. Contradictions spread far more quickly, and menus with few or no loops became usable. Turing is said not to have believed it at first, and then to have been delighted.

### All 26 at once
Electricity does the reasoning. A voltage on one wire flows to everything that follows from it. If it reaches all 26 wires, *every* hypothesis for the letter is refuted, not merely one. If exactly one wire stays apart, the machine stops.

=== lorenz
### Bill Tutte’s idea: look at differences
Each of the five tape channels is $Z=P\oplus\chi\oplus\psi'$. The $\chi$ wheels turn on every letter. The $\psi$ wheels turn only sometimes, controlled by two motor wheels. When the $\psi$ wheels pause, $\psi'$ does not change, so its *difference* from one letter to the next is zero.

Write $\Delta X_i=X_i\oplus X_{i+1}$. Then

$$\Delta Z=\Delta P\oplus\Delta\chi\oplus\Delta\psi'$$

Two facts combine. $\Delta\psi'$ is often zero in all channels at once. And in German teleprinter text, repeated letters and particular pairs are common, so $\Delta P_1\oplus\Delta P_2$ is zero more than half the time. Together, $\Delta Z_1\oplus\Delta Z_2$ agrees with $\Delta\chi_1\oplus\Delta\chi_2$ in about **55%** of places rather than 50%.

### From 5% to a machine
The first two $\chi$ wheels have 41 and 31 positions, so $41\times31=1{,}271$ combinations. For each, count the agreements along the message. At random, $n$ letters give $n/2\pm\sqrt n/2$. With 5,000 letters the spread is about 35, while the true setting is 250 above the average: seven standard deviations. It stands out clearly.

But that is $1{,}271\times5{,}000$, over six million comparisons per message. By hand it is hopeless, and hence came Heath Robinson and then [[lorenz-story|Colossus]], reading 5,000 characters a second.

### Attack in pieces, once again
Find $\chi_1,\chi_2$ alone. Then the other $\chi$ wheels, then $\psi$, then the motors. The whole machine has some $1.6\times10^{19}$ starting positions. Tutte’s method never searched them together.

=== lsb-method
### Why the last bit is invisible
A colour channel has values 0 to 255. Changing the last bit alters it by at most 1, that is 0.4% of the range. Neighbouring pixels in a photograph already differ by more than that through sensor noise.

**Capacity.** One bit in each of three channels: a picture of 1,000 × 1,000 pixels holds 3,000,000 bits, or 375 kB, about a long novel.

### Why it is nevertheless detectable
Setting the last bit pairs up the values $(0,1),(2,3),(4,5)\dots$ A pixel at 100 can become 101 but never 99. If the message bits are balanced, the two values in each pair become *equally* frequent. In a natural photograph they are not. Count both, compare each pair with their mean by a [[frequency|chi-squared test]], and a filled image reveals itself: it is *too* even.

So here randomness is suspicious. In an encrypted text it is camouflage. This is the paradox of hiding: the message should look like the noise that was there before, and nobody knows its distribution exactly.

### Improvements and their price
- Embed only a little, at positions chosen by a key: the test weakens, but so does capacity.
- *LSB matching:* add or subtract 1 at random instead of setting the bit. The pairs then disappear, but the histogram becomes smoother, and that can be measured too.
- Embed in textured areas, where changes are harder to predict.

A safe payload grows only roughly with the *square root* of the number of pixels. Twice the picture does not hide twice the message.

### Fragile
Saving as JPEG discards just such small differences, and the message with them. For JPEG one has to alter the frequency coefficients instead.
`);

  add(String.raw`
=== ic
### Where 0.066 comes from
Draw two letters at random. They are both A with probability about $p_A^2$, both B with $p_B^2$, and so on:

$$IC=\sum_{i=1}^{26}p_i^2$$

For English this gives roughly 0.066. If all letters are equally common it is $26\times\frac1{26^2}=\frac1{26}\approx0.0385$. The sum of squares is smallest when everything is equal, so the IC measures *how uneven* a distribution is. It does not ask which letter is common.

That makes it **blind to substitution.** Swap E and Q and the same squares are added in another order. Transposition does not change it either. Only mixing several alphabets lowers it.

### Calculated from counts
For actual text draw without putting back:

$$IC=\frac{\sum n_i(n_i-1)}{N(N-1)}$$

Take HELLOWORLD: L three times, O twice, the others once, $N=10$. The numerator is $3\cdot2+2\cdot1=8$ and the denominator 90, giving 0.089. That is far from 0.066, since ten letters are far too few. At 100 letters the value typically fluctuates by about 0.005; from there it becomes useful.

### Comparing two texts
Lay two *different* ciphertexts over each other and count equal letters in equal places. If both were encrypted with the same key sequence, coincidences occur at 6.6%; otherwise at 3.85%. So you can discover that two messages belong together *without reading either of them*. At Bletchley Park this was how messages “in depth” were found, and the method was scored in units called **bans** (Turing’s *Banburismus*).

=== kasiski
### Real repeats and accidents
How many repeats would occur by chance? In a text of $n$ letters there are about $n^2/2$ pairs of positions. Two random groups of three agree with probability $1/26^3=1/17{,}576$. For 300 letters

$$\frac{300^2}{2\times17{,}576}\approx2.6$$

So two or three repeated trigrams in 300 letters mean nothing. For groups of four it is 0.1, and for five 0.004. **One repeat of five letters outweighs ten of three.**

### A method with weights
Suppose the distances are 35, 60, 77, 105 and 140, with lengths 4, 3, 3, 5 and 4.

| Distance | 35 | 60 | 77 | 105 | 140 |
| Length | 4 | 3 | 3 | 5 | 4 |
| Divisible by 5 | yes | yes | no | yes | yes |
| Divisible by 7 | yes | no | yes | yes | yes |

Divisors 5 and 7 each explain four out of five. But the distance 60 and the distance 77 are *short* repeats, possibly accidents. The three long ones, 35, 105 and 140, share **35**, and so 5, 7 and 35 are all possible. The decision comes from the [[ic]]: cut into 5, 7 and 35 columns and see where it rises.

### When it is silent
It needs repeated words that meet the same key position. With key length 12 and three THEs, no two need coincide. If there is no repeat, that is *not* evidence against Vigenère. The column test still works, as it uses every letter and not only the lucky ones.

=== friedman
### Deriving the formula
Among $N$ letters in $n$ columns of about $N/n$ letters, count the pairs.

- Pairs in the same column: $\dfrac{N(N/n-1)}{2}$, matching with probability 0.066.
- Pairs in different columns: $\dfrac{N(N-N/n)}{2}$, matching with 0.0385.

Divide the expected number of matches by the number of all pairs, $N(N-1)/2$:

$$IC=\frac{0.066\,(N/n-1)+0.0385\,(N-N/n)}{N-1}$$

Solve for $n$:

$$n\approx\frac{0.0275\,N}{(N-1)\,IC-0.0385\,N+0.066}$$

### How much can you trust it?
Take $N=400$ and measure $IC=0.044$. This gives $11/(17.56-15.4+0.066)\approx4.9$. Now suppose that chance had produced 0.042 instead: $11/(16.76-15.4+0.066)\approx7.7$. A deviation of 0.002, quite normal, moves the answer from 5 to 8.

So treat it as an *order of magnitude*: it separates 2 from 6 but not 6 from 8. It rests on one number from the whole text, and throws away the position of every letter. The column test keeps the positions and is much sharper.

### Why it mattered
With this William Friedman turned codebreaking in 1920 from an art of words into a **statistical science**. Nobody has to recognise a word. The language is described by a single number.

=== hill-climbing
### Why some keys can be climbed
Picture each key as a place and the score of its decryption as height. For simple substitution, two keys that differ by one swap give texts that differ in only two letters. So neighbours have similar heights, and the landscape has *slopes*.

AES is different. Changing one key bit changes every output bit with probability one half. All wrong keys give the same noise. The landscape is a flat plain with a single needle, and there is nothing to climb. **Good encryption is the removal of slopes.**

### Choosing the score
Counting single letters is a poor guide, as many wrong alphabets share the same counts. Four-letter groups contain word structure: TION is likely, TIQN is not. Add *logarithms* of probabilities, as multiplying hundreds of tiny numbers underflows.

### Choosing the move
A good move changes a little, and any key can be reached by repeating it.

| Cipher | Useful moves |
| Substitution | swap two letters of the alphabet |
| Vigenère | change one key letter |
| Columnar | swap two columns, or move a block of columns |
| Playfair | swap two letters, rows or columns; reflect |

### Local peaks
You may stand where every single swap makes things worse, although a better summit exists elsewhere. The simplest remedy is to start again from a random place, 20 or 50 times. If the *same* best answer comes up repeatedly, trust it. If each run ends elsewhere, the text is too short, or the cipher is not what you believed.

That last point is often forgotten: the climber always returns *something*. A best score is not evidence. Compare it with the score that real English of that length achieves.

=== annealing
### Controlled carelessness
A move that improves things is always accepted. One that worsens the score by $d$ is accepted with probability

$$P=e^{-d/T}$$

At high temperature $T$ nearly anything passes, so the search wanders widely. As $T$ falls it becomes fussy, and in the end it only climbs.

| $d$ | $T=20$ | $T=5$ | $T=1$ |
| 2 | 90% | 67% | 14% |
| 10 | 61% | 14% | 0.005% |

So small losses are tolerated for much longer than large ones. That is what lets the search leave a small hill without leaving the mountain range.

### Setting the temperature in practice
1. Measure the typical change $d$ between neighbouring keys. Begin with $T$ about that large, so that a third to a half of bad moves are accepted.
2. Lower $T$ in small steps, over tens of thousands of trials.
3. If acceptance falls to nearly nothing early on, you have cooled too quickly: that is simply hill climbing. If the score is still jumping about at the end, you stopped too soon.
4. Keep the best key *ever seen*, not only the last.

### Where it comes from
In metallurgy, slow cooling lets atoms find their lowest-energy arrangement, while quenching freezes in defects. Metropolis and colleagues calculated this for physics in 1953. Kirkpatrick, Gelatt and Vecchi made it a general method in 1983. For [[playfair]] it is the difference between failing and succeeding.

=== differential
### The central observation
XOR with a key disappears when you look at *differences*:

$$(x\oplus k)\oplus(x'\oplus k)=x\oplus x'$$

So choose pairs of plaintexts with a fixed difference. Mixing in a key does not change it. Linear layers transform it predictably. Only the S-boxes make it uncertain, and there you can count: for an input difference $\Delta x$, how often does each output difference occur among all inputs? That is the difference distribution table.

### Following a trail
Suppose that in a toy S-box with 16 inputs, one difference passes with probability 6/16 and another with 4/16. If a trail over three rounds has four active S-boxes with probabilities $\frac38,\frac38,\frac14,\frac38$, the trail as a whole has

$$\frac38\cdot\frac38\cdot\frac14\cdot\frac38\approx0.013$$

At random, a 16-bit difference occurs with probability $1/65{,}536\approx0.000015$. So the signal is nearly a thousand times stronger than chance. A few hundred pairs show it.

### Extracting key bits
Guess *part* of the last round key, say 8 bits. Undo the last round with it and check how often the expected difference appears. With the correct guess it appears at 1.3%, with wrong ones rarely. 256 guesses instead of $2^{16}$ or $2^{128}$.

### How designers respond
AES was built against this. No difference passes its S-box with probability above $4/256=2^{-6}$, and over any four rounds at least 25 S-boxes are active. A trail thus has at most $2^{-150}$, fewer than one pair in all $2^{128}$ inputs. This is the *wide trail strategy*, and it can be checked with a pencil.

Biham and Shamir published the attack around 1990. IBM’s team later confirmed that they had known it in 1974 and had strengthened the [[des|DES]] S-boxes accordingly, at the NSA’s request keeping silent about why.

=== linear
### Approximating a nonlinear thing
Look for an equation between some input bits, output bits and key bits that holds *slightly more often* than half the time, say with probability $\frac12+\varepsilon$. The number $\varepsilon$ is the bias. An S-box that were perfectly nonlinear in every respect would have none, but such a thing does not exist for permutations.

### Combining biases
If you join $n$ independent approximations, then by Matsui’s **piling-up lemma**

$$\varepsilon=2^{\,n-1}\prod_{i=1}^n\varepsilon_i$$

Three approximations with bias $\frac14$ give $4\cdot\frac1{64}=\frac1{16}$. The bias falls quickly but does not vanish.

*Why the formula has that shape:* write a random bit as $\pm1$. Its average is $2\varepsilon$. For independent bits, XOR is multiplication of signs, and averages multiply: $2\varepsilon=\prod2\varepsilon_i$.

### How much data?
To detect a bias $\varepsilon$ you need around $1/\varepsilon^2$ known plaintexts, for the same reason that you need many throws to expose a slightly loaded coin. With $\varepsilon=\frac1{16}$ some 256 texts are enough. For full DES the bias is so small that about $2^{43}$ are needed. Matsui actually carried this out in 1994, the first published experimental break of full DES.

### Differential and linear side by side
| | Differential | Linear |
| Material | *chosen* pairs | *known* texts |
| Tracks | differences | parities |
| Data | about $1/p$ | about $1/\varepsilon^2$ |
| DES | $2^{47}$ | $2^{43}$ |

They look at the same S-box from two sides. A designer has to satisfy both tables.

=== timing-attacks
### From a difference in time to a password
Compare two strings byte by byte and stop at the first mismatch. If each correct byte costs one more comparison, then the response time says **how many leading bytes were right**. An 8-character password from 95 symbols has $95^8\approx6.6\times10^{15}$ values. Guessing byte by byte needs at most $8\times95=760$. The keyspace has fallen into pieces, just as for [[vigenere]], but here through a stopwatch.

### Finding nanoseconds in milliseconds
A single comparison takes perhaps 1 ns, while the network fluctuates by $\sigma=100{,}000$ ns. Averaging $n$ measurements reduces the fluctuation to $\sigma/\sqrt n$. To see a difference $\delta$ you need roughly

$$n\approx\left(\frac{2\sigma}{\delta}\right)^2$$

For $\delta=1$ and $\sigma=100{,}000$ that is $4\times10^{10}$: impracticable. For $\delta=1{,}000$ (one slow operation) it is 40,000: an afternoon. Within the same data centre, or by measuring on the *same processor*, $\sigma$ is far smaller. “There is too much noise” is thus not a defence but a statement about a price.

### RSA leaks too
Square-and-multiply does an additional multiplication for each 1 in the secret exponent. Paul Kocher showed in 1996 how to recover the exponent bit by bit from total times.

### The remedies
- **Constant time:** no branch and no memory address may depend on a secret. For comparison: XOR every byte, OR the results together, and look only at the end.
- **Blinding:** multiply the RSA input by $r^e$ first and the result by $r^{-1}$ afterwards. The time then depends on a random number unknown to the attacker.
- Adding random delays does *not* help. They are averaged away.

=== meet-in-middle
### Why double encryption is not twice as strong
Let $C=E_{k_2}(E_{k_1}(P))$. Two 56-bit keys, thus 112 bits? Rearrange:

$$D_{k_2}(C)=E_{k_1}(P)$$

The left side depends only on $k_2$, the right only on $k_1$. Calculate all $2^{56}$ values on the right and store them. Then calculate the left for each $k_2$ and look it up. That is $2\times2^{56}=2^{57}$ operations rather than $2^{112}$. **One bit gained.**

### Dealing with false matches
There are $2^{112}$ pairs of keys but only $2^{64}$ possible middle values. So by chance about $2^{112-64}=2^{48}$ pairs match. Check them with a second known plaintext: $2^{48-64}=2^{-16}$ false ones remain. Two blocks of known text are therefore enough.

### Paying with memory
The table for DES needs $2^{56}$ entries of around 15 bytes each: about a million terabytes. That is heavy but not absurd. And you can trade: with $1/1000$ of the memory it takes about 1000 times as long.

### Why 3DES has three
In $C=E_{k_3}(D_{k_2}(E_{k_1}(P)))$ any cut leaves two keys on one side. So the cost is $2^{112}$, not $2^{168}$. Hence “168-bit” 3DES is rated at 112 bits.

### The same idea elsewhere
Finding a discrete logarithm $g^x=h$ with $x<N$ by *baby steps and giant steps*: write $x=im+j$ with $m=\sqrt N$, and compare $g^j$ with $h\,g^{-im}$. That needs $\sqrt N$ rather than $N$. It is one reason why elliptic-curve keys have 256 bits for a strength of 128.

=== modular
### Why calculating with remainders is allowed
$a\equiv b$ means that $n$ divides $a-b$. Suppose $a=a'+sn$ and $b=b'+tn$. Then

$$ab=a'b'+n(a't+b's+stn)$$

and so $ab\equiv a'b'$. You may therefore replace any number by its remainder *at any time*, before or after multiplying. That is what makes cryptography feasible: numbers never grow.

### Powers without giants
Calculate $5^{117}\bmod19$. First write $117=64+32+16+4+1$. Then square repeatedly:

| Power | $5^1$ | $5^2$ | $5^4$ | $5^8$ | $5^{16}$ | $5^{32}$ | $5^{64}$ |
| mod 19 | 5 | 6 | 17 | 4 | 16 | 9 | 5 |

Multiply those needed: $5\cdot9\cdot16\cdot17\cdot5$. Step by step: $5\cdot9=45\equiv7$; $7\cdot16=112\equiv17$; $17\cdot17=289\equiv4$; $4\cdot5=20\equiv1$. So $5^{117}\equiv1$.

That is 6 squarings and 4 multiplications rather than 116. For a 2,048-bit exponent it is about 3,000 rather than $2^{2048}$. **The way there is short.** The way back, finding the exponent from the result, has no known shortcut of that kind. This asymmetry is [[diffie-hellman]].

### What does not work
Division. $6\cdot2\equiv6\cdot7\pmod{10}$, since both give 2, but $2\not\equiv7$. You can only cancel a number that has an [[inverses|inverse]].

=== extended-euclid
### Why a combination always exists
Every number in Euclid’s algorithm is a combination of the two beginnings. $a=1a+0b$ and $b=0a+1b$. If $r$ and $r'$ are combinations, then so is $r-qr'$. The last non-zero remainder is the gcd, so it is one as well. This is a proof and a procedure at once.

### In columns, for $17^{-1}\bmod3120$
Each row is the one two above minus $q$ times the one above.

| Remainder | $q$ | Coefficient of 17 |
| 3120 | | 0 |
| 17 | 183 | 1 |
| 9 | 1 | −183 |
| 8 | 1 | 184 |
| 1 | | −367 |

So $17\times(-367)\equiv1\pmod{3120}$, and $-367+3120=2753$. That is the private exponent from the [[rsa|RSA]] example. Check: $17\times2753=46{,}801=15\times3120+1$. ✓

We did not need the coefficient of 3120, as it disappears modulo 3120.

### Fast even for huge numbers
After two steps the remainder is at most half as large. A 2,048-bit number thus takes at most around 4,000 steps, and in practice about 1,200. The slowest case is two neighbouring Fibonacci numbers, as every quotient is then 1.

### Consequence for security
Anyone who knows $\varphi(n)$ has $d$ in a millisecond. All the difficulty of RSA must therefore be in *finding* $\varphi(n)$, which is equivalent to factoring $n$.

=== fermat
### A proof you can hold in your hand
Let $p$ be prime and $p\nmid a$. Take the numbers $1,2,\dots,p-1$ and multiply each by $a$. With $p=7$, $a=3$:

~~~
1 2 3 4 5 6
3 6 2 5 1 4    times 3, mod 7
~~~

The same numbers in another order. This is always so: none becomes zero, and if $ax\equiv ay$ then $x\equiv y$, as $a$ can be cancelled. So the *products* of both rows agree:

$$a^{p-1}\,(p-1)!\equiv(p-1)!\pmod p$$

$(p-1)!$ contains no factor $p$, so cancel it: $a^{p-1}\equiv1$.

### Three uses
**Shortening exponents.** $3^{100}\bmod7$: since $3^6\equiv1$ and $100=16\cdot6+4$, the result is $3^4=81\equiv4$.

**Inverses.** $a\cdot a^{p-2}\equiv1$, so $a^{-1}\equiv a^{p-2}$. For example $3^{-1}\equiv3^{15}\equiv6\pmod{17}$, and indeed $18\equiv1$.

**Testing for primes.** If $a^{n-1}\not\equiv1\pmod n$, then $n$ is composite, *without* a factor being known. The converse fails: $561=3\cdot11\cdot17$ passes for every $a$ coprime to it. Such *Carmichael numbers* are why one uses [[primes|Miller–Rabin]], which also checks for unexpected square roots of 1.

=== totient
### Counting, not guessing
$\varphi(n)$ counts the numbers from 1 to $n$ without a common factor with $n$.

**A prime $p$:** all but $p$ itself, so $p-1$.

**A prime power $p^k$:** only the multiples of $p$ are excluded, and there are $p^{k-1}$ of these. So $p^k-p^{k-1}$.

**A product of two primes $pq$:** from $pq$ numbers strike out the $q$ multiples of $p$ and the $p$ multiples of $q$. The number $pq$ was struck out twice, so add one:

$$\varphi(pq)=pq-q-p+1=(p-1)(q-1)$$

For $n=15$: $15-5-3+1=8$, namely 1, 2, 4, 7, 8, 11, 13, 14.

### Knowing φ is knowing the factors
Suppose somebody tells you $n=3233$ and $\varphi=3120$. Then

$$p+q=n-\varphi+1=114,\qquad pq=3233$$

So $p$ and $q$ are the roots of $x^2-114x+3233=0$: $x=57\pm\sqrt{3249-3233}=57\pm4$, thus 61 and 53.

This is a small theorem with large consequences: calculating $\varphi(n)$ is **exactly as hard** as factoring $n$. If someone finds a shortcut to one, the other falls too.

=== euler
### The same proof, with fewer numbers
In Fermat’s proof it was essential that $a$ could be cancelled. Modulo a composite $n$ that works only for numbers coprime to $n$. So take exactly those, all $\varphi(n)$ of them, and multiply each by $a$. For $n=10$, $a=3$:

~~~
1 3 7 9
3 9 1 7    times 3, mod 10
~~~

Again a rearrangement. The products agree, cancel, and $a^{\varphi(n)}\equiv1\pmod n$.

### Why RSA decrypts
$ed\equiv1\pmod{\varphi(n)}$ means $ed=1+k\varphi(n)$ for some $k$. So

$$(m^e)^d=m^{1+k\varphi(n)}=m\cdot(m^{\varphi(n)})^k\equiv m\cdot1^k=m$$

**And if $m$ shares a factor with $n$?** Then Euler does not apply, but the result still holds. Look at $p$ and $q$ separately. If $p\mid m$, both sides are 0 modulo $p$. If not, Fermat gives $m^{p-1}\equiv1$, and $p-1$ divides $\varphi(n)$. Either way $m^{ed}\equiv m$ modulo $p$, likewise modulo $q$, and by the [[crt]] modulo $n$.

(With real sizes it never happens anyway. Whoever met such an $m$ would have found a factor of $n$ by accident.)

### The last digits of a giant
$7^{222}$ ends in which digit? $\varphi(10)=4$ and $222=4\cdot55+2$, so $7^2=49$: it ends in 9.

=== crt
### Building the answer from switches
Find $x$ with $x\equiv2\pmod3$, $x\equiv3\pmod5$, $x\equiv2\pmod7$. Make a “switch” for each modulus: a number that is 1 there and 0 for the others.

- For 3: a multiple of 35 that leaves 1. $35\equiv2$, so $70\equiv1$. Switch **70**.
- For 5: a multiple of 21. $21\equiv1$. Switch **21**.
- For 7: a multiple of 15. $15\equiv1$. Switch **15**.

Then $x=2\cdot70+3\cdot21+2\cdot15=233\equiv23\pmod{105}$. Sun Zi’s classic asks exactly this.

### Four times as fast
RSA decryption with $d$ of 2,048 bits can be split: calculate modulo $p$ and modulo $q$ separately, each with 1,024-bit numbers and exponents. Multiplication costs about a quarter at half the length, and the exponent is half as long: an eighth of the work each, two halves, so a quarter altogether.

### …and one fault betrays everything
If the calculation modulo $q$ goes wrong once, through a voltage spike for instance, then the signature $s'$ is correct modulo $p$ and wrong modulo $q$. So $s'^e-m$ is divisible by $p$ but not by $q$, and

$$\gcd(s'^e-m,\;n)=p$$

One faulty signature and the key is lost. This is the Boneh–DeMillo–Lipton attack: [[fault-attacks]]. The remedy is to check every signature before it leaves the device.

### The attack on three recipients
The same small message, $e=3$, to three people: the CRT joins $m^3\bmod n_1n_2n_3$, and as $m^3$ is smaller than this product, an ordinary cube root gives $m$. You can do this in the campaign’s fifth level.

=== groups
### Why the order divides
Let $G$ be a finite group and $a$ an element with $a^k=e$ for the first time at $k$, its *order*. The powers $H=\{e,a,\dots,a^{k-1}\}$ form a subgroup. Take some $b$ outside $H$: the products $bh$ are $k$ new elements, and none lies in $H$. Continue until $G$ is used up. $G$ thus falls into blocks of equal size $k$, and so

$$k\ \text{divides}\ |G|$$

This is **Lagrange’s theorem**. Fermat and Euler are special cases: $a^{|G|}=(a^k)^{|G|/k}=e$.

### An example with consequences
Modulo 23 there are 22 non-zero elements, so orders can only be 1, 2, 11 or 22. $2^{11}=2048=89\cdot23+1$, so 2 has order 11. 5 has order 22 and generates everything.

Whoever builds [[diffie-hellman]] with a generator of order 2 has an exchange with only two possible results. The order of the *subgroup* determines security, not the size of $p$.

### Pohlig–Hellman
If the order is $N=q_1q_2\cdots$ with small factors, one can solve the discrete logarithm in each small subgroup separately and assemble the answer with the [[crt]]. A group of $2^{256}$ elements whose order has only small factors is worthless. So one uses *safe primes* $p=2q+1$, or elliptic curves with prime order.

And once more: security is lost where a problem **falls into pieces**.

=== finite-fields
### Bytes as polynomials
A byte $b_7\dots b_0$ stands for $b_7x^7+\dots+b_0$ with coefficients 0 or 1. Adding is XOR. Multiplying gives degree up to 14, so reduce by a fixed irreducible polynomial. AES uses $x^8+x^4+x^3+x+1$, that is 11B in hexadecimal.

### Multiplying by hand: 57 · 13
Everything is built from *doubling*: shift left, and if a bit drops out, XOR with 1B.

| Factor | 01 | 02 | 04 | 08 | 10 |
| 57 times | 57 | AE | 47 | 8E | 07 |

As $13=10\oplus02\oplus01$ in hexadecimal: $57\oplus AE\oplus07=FE$. (AE doubled gives 15C, and $15C\oplus11B=47$.)

### Why not simply modulo 256?
In arithmetic modulo 256, $2\cdot128=0$: two non-zero numbers with product zero. Then 2 has no inverse, and information is lost in multiplication. In $GF(2^8)$ *every* non-zero byte has an inverse. AES needs that to be able to decrypt, and its S-box is built from precisely this inversion.

### Sizes that exist
A finite field has $p^k$ elements, for every prime $p$ and every $k$, and no other size exists. None has 6, 10 or 26 elements. That is why [[hill]] had trouble: 26 is not a prime power, and two thirds of all 2 × 2 matrices are useless as keys.

=== entropy
### Surprise, averaged
An event of probability $p$ carries $-\log_2p$ bits of surprise. A fair coin: 1. A six on a die: 2.58. Entropy is the average surprise:

$$H=-\sum p_i\log_2p_i$$

Why the logarithm? Surprises of independent events should *add*, while their probabilities multiply. Only the logarithm turns one into the other.

### English letters
26 equally likely letters would give 4.70 bits. With real frequencies it is about 4.18. If one takes context into account, as after Q or TH, the figure falls to between about 1 and 1.5 bits. So English is around 70% *redundant*. This redundancy is the raw material of all classical cryptanalysis. Compress first and you take it away.

### Entropy is not what a meter shows
The text entropy of a string only describes its *letter distribution*. The password PASSWORD1234 looks varied but is among the first few thousand that an attacker tries. Its real entropy depends on how it was *chosen*.

| Selection | Bits |
| 8 random characters from 95 | 52.6 |
| 6 random words from 7,776 | 77.5 |
| “A word, a capital, a digit, an exclamation mark” | about 20 to 28 |

### Average is not enough
For keys what counts is the *best* guess. Take a key that is zero with probability $\frac12$ and otherwise random with 128 bits. Its Shannon entropy is about 65 bits, and yet an attacker succeeds on the first attempt half the time. So cryptographers use **min-entropy**, $-\log_2p_{\max}$, which is here only 1 bit.

=== information
### Confusion and diffusion
Shannon described in 1945 (published in 1949) how a practical cipher should be built.

- **Confusion:** the relation between key and ciphertext should be as tangled as possible, so that no statistic of the ciphertext points to a *part* of the key.
- **Diffusion:** each plaintext letter should influence many ciphertext letters, so that the language’s patterns are spread too thinly to be noticed.

Substitution provides the first, transposition the second. Each alone is weak. *Alternating* them in many rounds is the plan of [[des]] and [[aes]].

### Unicity distance
Every ciphertext letter excludes keys. English has around $D=3.2$ bits of redundancy per letter. When $D\cdot n$ exceeds the key’s entropy $H(K)$, about one key remains:

$$U=\frac{H(K)}{D}$$

| System | $H(K)$ in bits | $U$ in letters |
| Caesar | 4.7 | 1.5 |
| Vigenère, random key of 10 | 47 | 15 |
| Simple substitution | 88 | 28 |
| AES-128 | 128 | 40 |
| One-time pad | grows with the text | never |

### What it does not say
AES-128 has a unicity distance of about 40 letters. *In theory* its message is thus determined after one line. In practice no one can find it. Shannon’s theory asks whether the information *is there*. Whether it can be *extracted* is the question of [[complexity]]. All modern cryptography lives in the gap between the two.

=== complexity
### Growth decides, not speed
| $n$ | $n^3$ | $2^{n/2}$ | $2^n$ |
| 20 | 8,000 | 1,024 | about $10^6$ |
| 80 | 512,000 | about $10^{12}$ | about $10^{24}$ |
| 256 | about $10^7$ | about $10^{38}$ | about $10^{77}$ |

If a computer becomes 1,000 times faster, the $n^3$ method handles ten times larger inputs. The $2^n$ method gets *ten more bits*. A designer who adds ten bits to the key cancels a decade or two of hardware progress.

### Between the two
Factoring is neither polynomial nor fully exponential. The number field sieve needs roughly

$$\exp\left(1.92\,(\ln n)^{1/3}(\ln\ln n)^{2/3}\right)$$

steps. That is why RSA needs 3,072 bits for the strength that AES has at 128, and 15,360 for 256. For good elliptic curves only the square-root method is known, and so twice the bits suffice.

### NP-hard is not enough
It is tempting to build ciphers on NP-complete problems. Merkle and Hellman did this in 1978 with the knapsack problem. Shamir broke it in 1982. NP-hardness speaks of the *worst* case. Cryptography needs a problem whose *randomly generated* examples are hard, and which has a trapdoor for the owner without the trapdoor making it easy for everyone. Lattice problems are special because of a proof that links average and worst case: [[lattices]].

And everything is conditional: if P = NP, there is no public-key cryptography. Nobody has proved that it exists.

=== probability
### The birthday calculation
How many people until two share a birthday with probability one half? The chance that $k$ are all *different* among $N$ possibilities is

$$\prod_{i=0}^{k-1}\left(1-\frac iN\right)\approx e^{-k^2/2N}$$

using $1-x\approx e^{-x}$ and $0+1+\dots+(k-1)\approx k^2/2$. Set this equal to $\frac12$: $k\approx1.18\sqrt N$. For $N=365$ about 23.

The reason lies in *pairs*. 23 people form 253 pairs, and each has a chance.

### Consequences for design
- A hash of $n$ bits has collisions after about $2^{n/2}$ attempts. So 256 bits for a strength of 128.
- Random 96-bit nonces: after $2^{32}$ messages the chance of a repeat is $2^{64}/2^{97}=2^{-33}$. That is why [[gcm]] sets that limit.
- 64-bit blocks (DES, Blowfish): after $2^{32}$ blocks, only 32 GB, a collision is likely (*Sweet32*).

### Bayes at the codebreaker’s desk
Evidence multiplies the *odds* of a hypothesis. Suppose a setting is right with odds of 1 : 1000. A match is found that is 5 times as probable under the right setting as under a wrong one. The odds rise to 5 : 1000. Five such independent observations: $5^5=3125$, thus about 3 : 1 in favour.

Turing measured this in *bans*, the logarithm to base 10, so that adding replaces multiplying. A factor of 5 is 0.7 ban, or 7 decibans. A clerk could simply add up scores and stop at 50.
`);

  add(String.raw`
=== des
### Feistel’s trick
Divide the block into halves and in each round calculate

$$L_{i+1}=R_i,\qquad R_{i+1}=L_i\oplus F(R_i,k_i)$$

To undo a round you know $R_i=L_{i+1}$, so you can calculate $F(R_i,k_i)$ again and XOR it away. **$F$ itself never has to be inverted.** It may be as irreversible as you like. And decryption is the same circuit with the round keys in reverse order, which saved precious silicon in 1977.

### Inside F
32 bits are expanded to 48, so that neighbouring S-boxes share bits. XOR with 48 key bits. Eight S-boxes, 6 bits in and 4 out. Then a permutation, which sends the outputs of each S-box to six different S-boxes in the next round. After about five rounds each output bit depends on every input bit and key bit. The other eleven are safety margin.

### Why it fell in spite of a good design
Not because of a flaw, but because of the **key length**. $2^{56}\approx7.2\times10^{16}$. In 1977 Diffie and Hellman estimated a 20-million-dollar machine that would find a key in a day. In 1998 the EFF built *Deep Crack* for under 250,000 dollars: 56 hours. In January 1999, together with a network of volunteers, it took 22 hours and 15 minutes.

DES even has a symmetry that halves the work: if you invert all bits of the key and the plaintext, all bits of the ciphertext are inverted.

### Two lessons
Differential and linear cryptanalysis need $2^{47}$ and $2^{43}$ texts, but nobody uses DES to encrypt that much under one key. The *boring* attack won. And a standard lives longer than planned: 3DES was still found in payment systems nearly fifty years later. Hence today’s insistence on margins and on being able to exchange algorithms.

=== aes
### Each step has one task
| Step | Task | What if it were missing |
| SubBytes | nonlinearity | the cipher becomes a system of linear equations, solved in moments |
| ShiftRows | spreads across columns | four independent 32-bit ciphers |
| MixColumns | mixes within a column | sixteen independent 8-bit ciphers |
| AddRoundKey | the secret | a fixed public permutation |

You can check each of these in the [[aes-steps|step-by-step lesson]]: leave out one step in your mind and follow a single changed byte.

### Diffusion in two rounds
Change one byte. After the first SubBytes and ShiftRows it is still one. MixColumns turns it into four in one column. In the second round ShiftRows distributes these to four different columns, and MixColumns makes each into four: **16 of 16**. AES-128 has ten rounds, so five times full diffusion.

### Why the last round has no MixColumns
It would add no security, since anyone could undo it without the key. Omitting it makes decryption and encryption more similar in structure.

### The state of attacks
The best attack on full AES-128 (*biclique*, 2011) needs around $2^{126}$ steps rather than $2^{128}$, and an enormous amount of data. It is academically interesting and practically irrelevant. Attacks on 7 of 10 rounds are known, still far beyond practice.

In reality, AES implementations are attacked, not AES: through [[timing-attacks|cache timing]] with table lookups (Bernstein, 2005), through power consumption, through wrong [[modes|modes]] and reused [[nonces]]. Processors have therefore had AES instructions since about 2010: fast, and constant in time.

=== subbytes
### Building the S-box
Two steps, both public and explainable.

1. **Inverse** in $GF(2^8)$, with 00 going to 00. For 53 it is CA, since $53\cdot CA=01$.
2. **Affine transformation** of the bits: each output bit is the XOR of five input bits, and then XOR with 63. CA becomes ED.

So $S(53)=ED$.

~~~
print(CA.aes.S[0x53].toString(16));
print(CA.aes.S[0x00].toString(16));
~~~

### Why the inverse?
Kaisa Nyberg showed in 1993 that inversion is almost optimal against both great attacks: each input difference leads to each output difference in at most 4 of 256 cases, and each linear approximation has a bias of at most $\frac1{16}$.

### Why the affine step?
Inversion alone has a very simple algebraic form, $y=x^{254}$. It also has fixed points: 00 and 01 go to themselves. The affine step destroys both. No byte maps to itself, and none to its complement.

### Nothing up my sleeve
The S-boxes of DES came without explanation, and for 15 years people suspected a back door. (It was the opposite: a secret *strengthening*.) For AES everyone can calculate the table and see that there was no room to hide anything. That is a design principle in its own right: **constants need a visible reason.**

=== aes-steps
### One column through MixColumns
Each column is multiplied by a fixed matrix over $GF(2^8)$:

$$\begin{pmatrix}2&3&1&1\\1&2&3&1\\1&1&2&3\\3&1&1&2\end{pmatrix}\begin{pmatrix}DB\\13\\53\\45\end{pmatrix}=\begin{pmatrix}8E\\4D\\A1\\BC\end{pmatrix}$$

The first entry by hand: $2\cdot DB\oplus3\cdot13\oplus53\oplus45$.

- $2\cdot DB$: shifting gives 1B6, with an overflow, so $\oplus\,11B=AD$.
- $3\cdot13=2\cdot13\oplus13=26\oplus13=35$.
- $AD\oplus35\oplus53\oplus45=8E$. ✓

### Why precisely 1, 1, 2, 3?
The matrix is *MDS*: if $j$ input bytes change, then at least $5-j$ output bytes do. So input and output together always have at least **five** active bytes. No matrix can do better. Among the best ones the designers chose the smallest entries, since 1, 2 and 3 need only shifts and XORs.

### From 5 to 25
Combined with ShiftRows this gives: over four rounds at least $5\times5=25$ S-boxes are active. Each costs an attacker at least $2^{-6}$ of probability. This is the short calculation behind the claim that AES withstands [[differential|differential]] and [[linear|linear]] cryptanalysis.

### The key schedule
From 16 bytes, 176 are derived, 11 round keys. Each word is the XOR of the one before and the one four back. Every fourth also goes through the S-box and receives a round constant. Without these constants all rounds would be alike, and *slide attacks* would become possible.

=== modes
### What goes wrong, precisely
Let $E$ be a perfect block cipher. The *mode* still decides.

**ECB:** $C_i=E(P_i)$. Equal blocks give equal ciphertext. Always. Hence the penguin.

**CBC:** $C_i=E(P_i\oplus C_{i-1})$, with a random first block. The same message looks different each time. But the *IV must be unpredictable*. If an attacker knows the next IV, they can test a guess $g$ for an earlier block: submit $g\oplus C_{i-1}\oplus IV_{next}$ and compare. This was BEAST in 2011.

**CTR:** $C_i=P_i\oplus E(nonce\,\|\,i)$. The block cipher becomes a stream cipher. It is parallel, needs no padding, and only $E$. But if a nonce repeats, it is a [[otp|two-time pad]].

### Changing without knowing
In CTR, flipping bit $j$ of the ciphertext flips precisely bit $j$ of the plaintext. In CBC, flipping bit $j$ of $C_{i-1}$ flips bit $j$ of $P_i$ (and ruins $P_{i-1}$). If the attacker knows the layout of the message, they can change an amount without any key.

### The padding oracle
CBC needs complete blocks, so fill with $n$ bytes of value $n$. If a server says *whether the padding was valid*, then an attacker varies the last byte of $C_{i-1}$ until the answer is yes. Then the last decrypted byte is 01, and

$$P=01\oplus(\text{tried byte})\oplus(\text{original byte})$$

At most 256 requests per byte, and the message is read **without the key**. One bit of error message suffices (Vaudenay, 2002).

### Conclusion
Never encrypt without authenticating. [[gcm]] does both.

=== gcm
### The checksum as a polynomial
Let $H=E_K(0)$. Treat the ciphertext blocks $C_1,\dots,C_m$ as elements of $GF(2^{128})$ and calculate

$$GHASH=C_1H^{m+1}+C_2H^m+\dots+C_mH^2+\text{len}\cdot H$$

The tag is $T=GHASH\oplus E_K(nonce\,\|\,1)$.

**Why this is secure.** Whoever wants to forge must find a change of the message that alters $T$ predictably. The difference of two messages is a polynomial in $H$ of degree at most $m+1$. Such a polynomial has at most $m+1$ roots. So the attacker guesses right with probability at most about $(m+1)/2^{128}$. It is a proof from school algebra.

### What a repeated nonce destroys
Two messages with the same nonce have the same mask $E_K(nonce\,\|\,1)$. XOR the tags:

$$T_1\oplus T_2=GHASH_1(H)\oplus GHASH_2(H)$$

The mask has cancelled. A polynomial equation with *one* unknown $H$ remains, and it can be solved. Whoever has $H$ can forge tags for **all** messages with this key. So a single repeat costs not only the confidentiality of two messages but the authenticity of everything (Joux’s *forbidden attack*). In 2016 researchers found 184 HTTPS servers that did it.

### Rules for use
- Nonce of 96 bits, preferably a counter. If random, at most $2^{32}$ messages per key.
- Check the tag *before* using a single byte of the plaintext.
- Do not shorten the tag.
- If you cannot guarantee unique nonces, choose *AES-GCM-SIV*: there a repeat reveals only that two messages were equal.

=== chacha20
### Only three operations
A quarter round changes four 32-bit words:

~~~
a += b;  d ^= a;  d = rotate(d, 16)
c += d;  b ^= c;  b = rotate(b, 12)
a += b;  d ^= a;  d = rotate(d,  8)
c += d;  b ^= c;  b = rotate(b,  7)
~~~

**Addition** is nonlinear with respect to XOR because of its carries: that is the confusion. **XOR** joins the words. **Rotation** moves the bits so that carries reach every position: diffusion. There are no tables, so nothing whose access time depends on a secret.

### The block
16 words: four constants (*expand 32-byte k* as ASCII), eight of key, one counter, three of nonce. Twenty rounds, alternately on columns and diagonals. Then the original state is **added** once more.

This last addition is essential. Each quarter round can be undone. Without it, everyone could run the 20 rounds backwards from a known block of keystream and read off the key. With it, they would first have to know what to subtract.

### Why it exists next to AES
On a processor without AES instructions, software AES is slow, or insecure because of its tables. ChaCha20 is there about three times as fast and constant in time by nature. Google therefore introduced it for Android around 2014. Today it is in TLS 1.3, SSH and WireGuard. Two *entirely different* good ciphers are also insurance: if one falls, the other is already installed.

The best known attacks reach 7 of 20 rounds.

=== rsa
### Building the idea
We want an operation that everybody can do and only one person can undo. Exponentiation modulo $n$ is easy. Undoing it means finding the exponent $d$ with $m^{ed}\equiv m$. [[euler|Euler]] says that exponents live *modulo $\varphi(n)$*. So $d$ must be the inverse of $e$ modulo $\varphi(n)$. Whoever knows the factors calculates $\varphi$ in one step. Whoever only has $n$ stands before a factoring problem. **The secret is not a key added to the system. It is a fact about a public number.**

### The full proof
Because $ed=1+k(p-1)(q-1)$, consider $m^{ed}$ modulo $p$. If $p\mid m$, both sides are 0. Otherwise

$$m^{ed}=m\cdot\left(m^{p-1}\right)^{k(q-1)}\equiv m\cdot1=m\pmod p$$

by [[fermat|Fermat]]. Likewise modulo $q$. Since $p$ and $q$ both divide $m^{ed}-m$, so does $n$.

### Attacks you can calculate
**Close primes.** $n=5959$. Fermat: try $x$ from $\lceil\sqrt n\rceil=78$ until $x^2-n$ is a square. $78^2-n=125$, $79^2-n=282$, $80^2-n=441=21^2$. So $n=(80-21)(80+21)=59\times101$. Three attempts.

**Common factor.** If two devices with poor randomness share a prime $p$, then $\gcd(n_1,n_2)=p$. In 2012 researchers collected millions of public keys from the internet and could factor about 0.5% of those used for TLS in this way.

**Small message.** $e=3$, $m=100$: $m^3=1{,}000{,}000$. If $n$ is larger than that, there was no reduction, and $\sqrt[3]{c}$ is the message.

**Malleability.** From $c=m^e$ make $c'=c\cdot2^e$. The recipient decrypts $2m$. An encrypted bid can thus be doubled without reading it.

### Padding, and why the first one failed
OAEP mixes the message with a random value and hashes before exponentiation. This removes determinism, small messages and malleability all at once. The older PKCS#1 v1.5 was simpler: a block had to begin with 00 02. In 1998 Daniel Bleichenbacher showed that a server which says *whether* the format is right can be used to decrypt: each “yes” means $2B\le ms^e\bmod n<3B$ and narrows down $m$. Around a million questions sufficed. Variants were still being found twenty years later (*ROBOT*, 2017).

### What size?
2,048 bits correspond to about 112 bits of security and 3,072 to about 128. Doubling the length makes private operations roughly six to eight times slower, one more reason for the move to [[ecc|elliptic curves]].

=== diffie-hellman
### Mixing paint, with numbers
$p=23$, $g=5$. Alice chooses $a=6$ and sends $5^6\bmod23=8$. Bob chooses $b=15$ and sends $5^{15}\bmod23=19$.

$$19^6\equiv2\equiv8^{15}\pmod{23}$$

Both hold 2, because $(g^b)^a=g^{ab}=(g^a)^b$. An eavesdropper has 5, 23, 8 and 19. Multiplying gives $g^{a+b}$, which is of no use. They need $g^{ab}$.

### Three problems, not one
- **Discrete logarithm:** find $a$ from $g^a$.
- **Computational DH:** find $g^{ab}$ from $g^a$ and $g^b$.
- **Decisional DH:** tell whether a value *is* $g^{ab}$ or random.

If you can solve one, you can solve those below it. Security needs the *last* to be hard. Modulo $p$ with a generator of the entire group it is not: from $g^a$ one can see whether $a$ is even (is it a square?). So one bit about $g^{ab}$ leaks. The remedy is to work in a subgroup of prime order.

### Shared primes and Logjam
The hard part of the best attack depends only on $p$, not on the individual exchange. In 2015 researchers did this preliminary work for the most common 512-bit prime in a week. After that each connection took about a minute. They estimated that a state could manage it for a 1,024-bit prime. Millions of servers used the same few primes. Hence 2,048 bits or more, or curves.

### Small subgroups
If Mallory sends $1$ or $p-1$ in place of $g^b$, the “shared” secret is $1$ or $\pm1$. The recipient must *check* what arrives.

### And who is at the other end?
Nothing here says that 19 comes from Bob. Mallory can carry out one exchange with each. DH needs **signatures**: this is why [[certificates]] exist.

=== ecc
### Adding points
Take $y^2=x^3+2x+2$ modulo 17 and $G=(5,1)$. Is it on the curve? $125+10+2=137=8\cdot17+1$, and $1^2=1$. ✓

**Doubling.** The slope of the tangent is

$$\lambda=\frac{3x^2+a}{2y}=\frac{3\cdot25+2}{2}=\frac{77}{2}\equiv9\cdot2^{-1}=9\cdot9=81\equiv13\pmod{17}$$

Then $x'=\lambda^2-2x=169-10=159\equiv6$ and $y'=\lambda(x-x')-y=13\cdot(5-6)-1=-14\equiv3$. So $2G=(6,3)$.

Continue: $3G=(10,6)$, $4G=(3,1)$ … and $19G$ is the point at infinity. The order is 19, a prime.

### Why the addition is defined so strangely
“Draw a line, find the third point, reflect.” Without the reflection the operation would not be associative, and one could not say what $5G$ means independently of the order of addition. With it, there is a [[groups|group]], and $k\cdot G$ can be calculated by *double-and-add* in $\log_2k$ steps.

### Why 256 bits are enough
Modulo $p$ numbers can be broken down into small primes, and the index calculus exploits this. A *point* has no “small factors”. So for well-chosen curves only general methods remain, which need $\sqrt N$ steps: $2^{128}$ at 256 bits.

### Curves to avoid
- Order equal to $p$: *anomalous*, broken in linear time.
- Small embedding degree: the MOV attack moves the problem into an ordinary field.
- Order with only small factors: Pohlig–Hellman.
- **Unchecked points:** if someone sends a point on a *different* curve, the formulas do not notice, as they never use $b$. The attacker chooses one of small order and learns your key modulo that order.

Curve25519 was designed so that many of these errors cannot happen.

=== elgamal
### Diffie–Hellman with the message attached
$p=467$, $g=2$. Bob’s secret is $x=127$, his public key $y=2^{127}\bmod467=132$.

Alice wants to send $m=100$. She chooses a fresh $k=213$:

- $c_1=g^k=29$
- shared secret $y^k=354$
- $c_2=m\cdot354\bmod467=375$

Bob calculates $c_1^x=29^{127}=354$ himself, inverts it, and $375\cdot354^{-1}\equiv100$.

### Randomised by design
Another $k$ gives another ciphertext for the same message. Textbook [[rsa]] lacks this. The price is that the ciphertext is twice as long.

### If k is used twice
Then $c_1$ is the same in both, so everyone sees it. And

$$\frac{c_2}{c_2'}=\frac{m\,y^k}{m'\,y^k}=\frac m{m'}$$

If one message is known, so is the other. It is the multiplicative version of the two-time pad.

### A useful weakness
Multiply two ciphertexts component by component, and the product is an encryption of $m\cdot m'$. If one encrypts $g^v$ instead of $v$, the votes $v$ **add**, though nobody has decrypted a single ballot. Electronic voting systems such as Helios count in this way. What is a flaw for a secret letter is a function for a ballot box. The requirement decides, not the property.

=== signatures
### What must hold
Anyone can verify; only one person can sign; and a signature for one message says nothing about another. For RSA without hashing the last fails: $s_1s_2$ is a valid signature for $m_1m_2$. Also choose any $s$, calculate $m=s^e$, and you have a signed (senseless) message. **Hash first** and both disappear, as nobody can find a text whose hash is a prescribed number.

### ECDSA and its fragile number
Secret $d$, public $Q=dG$. For each signature, choose a fresh $k$; $r$ is the $x$ coordinate of $kG$; and

$$s=k^{-1}(h+rd)\bmod q$$

If $k$ is used twice, $r$ is the same, and there are two equations with two unknowns:

$$k=\frac{h_1-h_2}{s_1-s_2},\qquad d=\frac{s_1k-h_1}{r}$$

This is how the signing key of the PlayStation 3 was lost in 2010, and Bitcoin wallets on Android in 2013.

It is even worse: if only a *few bits* of each $k$ are known or biased, then a [[lattices|lattice]] reduction finds $d$ from a few hundred signatures.

### The remedy is to abolish chance
Derive $k$ from the secret key and the message by a hash (RFC 6979; Ed25519 does it from the outset). The same message then has the same $k$ and the same signature, which reveals nothing new. Different messages have unrelated ones.

### What a signature does not prove
It proves that the *key* signed. Not that its owner was willing, was aware of the content or was not infected. And not *when*. Law and [[certificates]] have to supply that.

=== hash-functions
### Three demands of increasing severity
| Property | The attacker must | Generic cost at $n$ bits |
| Preimage resistance | find an $x$ for a given $h$ | $2^n$ |
| Second preimage | for a given $x$, find another with the same hash | $2^n$ |
| Collision resistance | find *any* two with the same hash | $2^{n/2}$ |

The last is easier because the attacker is free to choose both: the [[probability|birthday effect]].

### What a collision allows
Two contracts with the same hash, one harmless and one not. You sign the harmless one; the signature also holds for the other. In 2008 researchers made a rogue *certificate authority* from an MD5 collision. In 2012 the espionage malware Flame used a new MD5 collision to look like a Windows update. In 2017 the first SHA-1 collision was published: two PDF files, about $2^{63}$ steps.

Yet MD5’s *preimage* resistance is still practically intact. So one must always say **which** property has fallen.

### Iterating a small function
Merkle and Damgård: divide the message into blocks and carry a state forward, $h_i=f(h_{i-1},m_i)$. If the length is written at the end, one can prove that whoever finds a collision in the whole has found one in $f$. The problem is reduced to a small component.

The price: the output *is* the internal state. Whoever knows $H(m)$ can continue calculating. This is **length extension**, and [[hmac]] was built against it.

### Uses, sorted by requirement
Password storage needs preimage resistance *and slowness*. Signatures need collision resistance. A hash table needs neither. A commitment (“I have written down my prediction”) needs both and also a random addition, as otherwise a short guess can be tested.

=== sha2
### Padding, exactly
SHA-256 works on 64-byte blocks. Append one 1 bit, then zeros, then the length in bits as a 64-bit number. For the three bytes “abc”:

~~~
61 62 63 80 00 … 00 00 00 00 00 00 00 00 18
~~~

18 in hexadecimal is 24 bits. Up to 55 bytes fit into one block; with 56 a second one is needed. The length at the end ensures that no padded message is the ending of another.

### One of 64 rounds
Eight 32-bit words $a$ to $h$. In each round two are recalculated and the others move along.

- $Ch(e,f,g)$: where $e$ has a 1, take $f$, otherwise $g$. A *choice*.
- $Maj(a,b,c)$: the *majority* of the three bits.
- $\Sigma_0,\Sigma_1$: three rotations XORed. Every bit spreads to three.
- Addition modulo $2^{32}$, which contributes carries.

$Ch$ and $Maj$ and the carries are nonlinear, the rotations provide diffusion.

### The constants
The start values are the first 32 bits of the fractional parts of $\sqrt2,\sqrt3,\sqrt5\dots\sqrt{19}$. The 64 round constants come from the *cube roots* of the first 64 primes. Again: numbers with a visible origin.

~~~
print(Math.floor((Math.sqrt(2) % 1) * 2 ** 32).toString(16));
~~~

This gives 6a09e667, the first start value.

### How secure?
Practical collisions exist for up to 31 of the 64 steps; preimage attacks reach a little further only in theory. Nobody expects a break of the whole. SHA-3 exists nevertheless, built on completely different principles, as insurance.

=== hmac
### Three plausible ideas that fail
**$H(k\,\|\,m)$:** length extension. From the tag of $m$ one calculates the tag of $m\,\|\,\text{padding}\,\|\,x$ without knowing $k$. In 2009 Flickr’s interface was open to this.

**$H(m\,\|\,k)$:** a collision in $H$ found *offline*, without the key, gives two messages with the same tag for every key.

**$H(k)\oplus H(m)$:** from one pair one gets $H(k)$, and then can sign everything.

### The construction
$$HMAC(k,m)=H\big((k\oplus opad)\,\|\,H((k\oplus ipad)\,\|\,m)\big)$$

*ipad* is 36 repeated, *opad* 5C. The inner hash compresses the message. The outer one *seals* it: the attacker never sees the inner state and has nothing to extend. The two constants differ in half their bits and so make two seemingly independent keys from one.

### Astonishingly robust
The proof needs only that the compression function acts as a pseudo-random function. Collision resistance is not needed. This is why HMAC-MD5 has *not* been broken in practice, although MD5 has. One should nevertheless replace it.

### Two errors in use
1. Compare tags with ordinary string comparison: see [[timing-attacks]].
2. Authenticate the wrong thing. If you join fields without a separator, *user=1* + *0&admin* and *user=10* + *&admin* are the same bytes. Authenticate lengths too, or an unambiguous format.

And the order: **encrypt, then authenticate the ciphertext.** This way the recipient discards forgeries before decrypting anything. The other order made the [[modes|padding oracle]] possible.

=== password-hashing
### The attacker’s arithmetic
A current graphics card calculates on the order of $10^{10}$ to $10^{11}$ simple hashes a second. Take $10^{10}$ to be cautious:

| Password | Possibilities | Unsalted MD5 | At 10 tries a second |
| 8 lower-case letters | $2\times10^{11}$ | 21 seconds | about 660 years |
| 8 characters of 95 | $6.6\times10^{15}$ | 7.7 days | about 20 million years |
| 6 random words | $2.2\times10^{23}$ | about 700,000 years | – |

Slowness thus buys a factor of a thousand million. But a bad password is among the first thousand guesses, and *no* function saves that.

### What the salt does and what it does not
Without salt, one calculation tests a guess against all 10 million stolen entries at once, and tables can be prepared in advance. With an individual salt each entry must be attacked separately: ten million times the work for the *whole* list. For a *single* targeted account the salt changes nothing. It is not secret and lies next to the hash.

### Why memory
Specialised chips calculate SHA-256 a hundred thousand times more efficiently than your server. Memory, however, costs the same for everyone. Argon2 fills, say, 64 MiB with values which depend on each other. An attacker who wants to test 1,000 guesses in parallel needs 64 GB of fast memory. PBKDF2 needs hardly any and is thus the weakest of the three, even with many iterations.

### In practice
Argon2id if available. Set the parameters so that a login takes 50 to 500 ms, and raise them over the years: store parameters *with* the hash, and recalculate at the next successful login. Add a **pepper**, a secret stored outside the database, and a stolen database alone is useless.

=== randomness
### Unpredictable, not merely disordered
A linear congruential generator, $x_{i+1}=ax_i+c\bmod m$, passes many statistical tests. But three successive values suffice to determine $a$, given $m$:

$$a\equiv(x_3-x_2)(x_2-x_1)^{-1}\pmod m$$

After that everything is known, forwards and backwards. The Mersenne Twister, standard in many languages, has a state of 19,937 bits and a gigantic period. After 624 outputs of 32 bits it can be reconstructed completely. *Math.random* in your browser is equally unsuitable.

**The requirement is:** whoever knows all previous bits cannot predict the next with a probability noticeably above one half.

### How an operating system does it
Collect unpredictable timings (interrupts, disk, processor noise), hash them into a 256-bit pool, and expand with a stream cipher such as [[chacha20]]. After each request replace the key by part of the output, so that a later intruder cannot calculate *earlier* values. 256 good bits last for ever: “used-up entropy” is a myth.

### When it failed
- **Netscape, 1995:** seed from time and process number. Found within a minute.
- **Debian, 2006 to 2008:** a commented-out line left only the process number, 32,768 possibilities per key type and architecture. All keys from two years were worthless.
- **Dual EC DRBG:** a standardised generator with two unexplained points. Whoever knows the relation between them can predict everything after seeing 32 bytes. Suspected in 2007, supported by the Snowden documents in 2013, and withdrawn in 2014.
- **Routers on first boot:** too little entropy, hence the shared primes in [[rsa]].

### In practice
In the browser *crypto.getRandomValues*, elsewhere the operating system. Never write your own, never seed with the time.
`);

  add(String.raw`
=== tls
### The key schedule
TLS 1.3 does not use the Diffie–Hellman result directly. It is first *extracted* into a uniform secret with HKDF (built from [[hmac]]) and then *expanded* into many keys, each with its own label:

~~~
DH result ─ extract ─ handshake secret ┬ client handshake key
                                       └ server handshake key
          └ extract ─ master secret    ┬ client application key
                                       ├ server application key
                                       └ resumption secret
~~~

Every expansion also includes a **hash of all messages so far**. If anybody has altered a single byte of the greeting, both sides obtain different keys and nothing decrypts. Separate keys for each direction prevent a message from being reflected to its sender.

### Three proofs of the server
1. **Certificate:** this public key belongs to this name, says an authority.
2. **CertificateVerify:** a signature over the *whole conversation so far*. This proves possession of the private key now, not at some earlier time.
3. **Finished:** an HMAC over everything. It proves that the same party did the key exchange.

### What 1.3 threw out
Each item had a break to its name: RSA key transport (no forward secrecy, Bleichenbacher), CBC with MAC-then-encrypt (Lucky 13, POODLE), RC4 (statistical biases), compression (CRIME: the length reveals the content), free choice of groups (Logjam), renegotiation. TLS 1.2 could be configured securely. In 1.3 it is hard to configure it *insecurely*.

### 0-RTT, a deliberate compromise
Returning clients can send data with the first message. Such data can be **replayed** by an attacker and lacks forward secrecy. So it is only for requests that may be repeated harmlessly, such as fetching a page, never for a payment.

### What an observer still sees
IP addresses, timing, sizes, and usually the server’s name in the first message. Encrypted Client Hello aims to close that last gap.

=== zero-knowledge
### Schnorr’s protocol with real numbers
Public: $p=23$, and $g=2$ of order $q=11$. Peggy’s secret is $x=7$, and her public value is $y=2^7\bmod23=13$. She wants to prove that she knows $x$, without revealing it.

1. She chooses $r=3$ and sends $t=2^3=8$.
2. Victor chooses at random $c=4$.
3. She replies $s=r+cx=3+28=31\equiv9\pmod{11}$.
4. Victor checks $g^s=t\cdot y^c$: $2^9\equiv6$, and $8\cdot13^4\equiv6$. ✓

### Three properties, three arguments
**Complete.** $g^{r+cx}=g^r(g^x)^c$. An honest prover always succeeds.

**Sound.** Suppose Peggy could answer *two* different challenges $c,c'$ for the same $t$. Then $s-s'=(c-c')x$, and $x$ can be calculated. So whoever can answer more than one challenge *has* the secret. A cheat can prepare for just one, and succeeds with probability $1/q$.

**Zero knowledge.** Victor could have made the transcript *himself*: choose $s$ and $c$ first and calculate $t=g^sy^{-c}$. Such forgeries are distributed exactly like genuine conversations. What you could have produced alone teaches you nothing. This argument by a **simulator** is the core idea of the field.

### Order is everything
Only because $t$ came *before* $c$ is it a proof. That is also why the transcript convinces no third party: they cannot know the order.

### Without conversation
Replace Victor by a hash: $c=H(t,y,\text{message})$. Peggy cannot choose $t$ to suit $c$. This is the *Fiat–Shamir* transformation, and the result is a **signature**. Ed25519 is precisely this. If one forgets to hash part of the public statement, proofs can be forged; it has happened in several real systems.

=== shamir
### Why two points reveal nothing about a parabola
Threshold 3: $f(x)=s+a_1x+a_2x^2$ modulo a prime, with random $a_1,a_2$. Take $s=42$, $a_1=5$, $a_2=3$, $p=97$:

$$f(1)=50,\quad f(2)=64,\quad f(3)=84$$

Someone with the first two shares considers whether the secret might be 17. Through $(0,17),(1,50),(2,64)$ there is *exactly one* parabola. The same holds for 18, for 19, for each of the 97 values. All are equally probable, so the two shares have told them **nothing**. It is perfect secrecy as with the [[otp]], independent of any computing power.

### Reconstructing
With Lagrange at $x=0$ and the points 1, 2, 3:

$$s=3f(1)-3f(2)+f(3)=150-192+84=42$$

The coefficients 3, −3, 1 depend only on *which* shares are present, not on their values.

### Adding without revealing
If each person holds shares of two secrets, then the sum of their shares is a share of the *sum*. A group can thus calculate its total salary without anyone revealing theirs. This is the start of **multi-party computation**.

### Weak points
- **Liars.** One false share gives a false secret, and nobody knows whose fault it is. *Verifiable* secret sharing (Feldman) also publishes $g^{s},g^{a_1},g^{a_2}$, so that everyone can check their share.
- **The dealer** knows everything at the start. Distributed key generation removes them.
- **Reassembly.** At that moment the secret lies complete in one place. [[threshold|Threshold signatures]] never do this: they combine part-signatures instead of the key.

=== qubits
### Amplitudes, not probabilities
A qubit is $\alpha|0\rangle+\beta|1\rangle$ with $|\alpha|^2+|\beta|^2=1$. On measurement 0 appears with probability $|\alpha|^2$. The decisive difference from a coin under a cup: amplitudes can be **negative** (or complex), and therefore can cancel.

Apply the Hadamard gate, which sends $|0\rangle\to\frac{|0\rangle+|1\rangle}{\sqrt2}$ and $|1\rangle\to\frac{|0\rangle-|1\rangle}{\sqrt2}$, *twice* to $|0\rangle$:

$$\frac1{\sqrt2}\left(\frac{|0\rangle+|1\rangle}{\sqrt2}+\frac{|0\rangle-|1\rangle}{\sqrt2}\right)=|0\rangle$$

The two paths to $|1\rangle$ have opposite signs and cancel. After *one* Hadamard the result is perfectly random; after *two* it is certain. If you toss a coin twice, it does not become certain. **Interference** is the resource.

### The widespread error
“$n$ qubits try $2^n$ solutions at once.” It is true that $n$ qubits have $2^n$ amplitudes. But a measurement gives *one* result of $n$ bits, chosen at random. If you only superpose and measure, you have an expensive random generator. A quantum algorithm must make wrong answers interfere *away* and right ones reinforce each other. For that the problem needs structure. That is why there are so few such algorithms.

### Why they are hard to build
Every accidental interaction with the surroundings acts as a measurement and destroys the superposition. So one good *logical* qubit is made from many physical ones by error correction: typically hundreds to thousands. When you read about qubit numbers, ask which kind is meant.

=== entanglement
### A game that cannot be won without it
Alice and Bob sit apart. Each receives a random bit, $x$ and $y$, and replies with a bit, $a$ and $b$. They win if $a\oplus b=x\wedge y$: their answers should be *equal*, except when both received 1.

**Classically** they can always both reply 0 and win in three of four cases: 75%. Try all 16 deterministic strategies, and none is better. Shared randomness does not help, as it only mixes these strategies.

**With an entangled pair** each measures in a direction that depends on their question. With the best angles they win with

$$\cos^2(22.5°)\approx85.4\%$$

The experiment has been carried out many times, since 2015 without the known loopholes, and nature gives more than 75%. The 2022 Nobel Prize was awarded for this. So the outcomes were **not** determined in advance by local properties.

### And nevertheless no signal
Whatever Bob measures, Alice sees 0 and 1 with one half each. Only when they *compare* does the correlation appear, and for that they need an ordinary channel. Entanglement does not transmit messages faster than light.

### What cryptography gains
**Monogamy:** the more strongly two particles are entangled with each other, the less either can be with a third. If Alice and Bob reach 85.4%, nobody else can know their results. They can conclude this from their *statistics alone*, without trusting the devices they bought. That is *device-independent* key distribution, demonstrated in laboratories in 2022, though still very slow.

=== bb84
### Calculating Eve’s error
Eve measures each photon and sends on what she has found. In half the cases she chooses the correct basis and nothing is noticed. In the other half she sends a photon in the wrong basis, and Bob, who measures in Alice’s basis, gets a random bit: wrong half the time.

$$\tfrac12\cdot\tfrac12=25\%\text{ errors in the sifted key}$$

If Alice and Bob compare $n$ bits, Eve remains undetected with probability $(3/4)^n$. For $n=50$ it is about one in 1.8 million.

### Why she cannot copy
A copying machine would have to turn $|\psi\rangle|0\rangle$ into $|\psi\rangle|\psi\rangle$, for *all* $\psi$. Quantum operations are linear. If it copies $|0\rangle$ and $|1\rangle$ correctly, then for a superposition it produces $\frac{|00\rangle+|11\rangle}{\sqrt2}$, an entangled pair, and not two copies. That is the *no-cloning theorem*, in two lines.

### Real channels have noise
There are always errors, even without Eve. One must attribute *all* of them to her. Two classical steps follow:

1. **Error correction** over the public channel. This reveals some bits.
2. **Privacy amplification:** hash the key to a shorter one, by as much as Eve could know.

With an error rate $Q$ the remaining fraction is about $1-2h(Q)$, where $h$ is the binary entropy. At $Q=11\%$ this reaches zero. Above that, discard everything.

### What it presupposes
An **authenticated** classical channel, otherwise Mallory conducts one exchange with each side. For that you need a short shared secret, or signatures. So QKD *extends* a key and does not create trust from nothing. This is a main reason why agencies such as the NSA and Britain’s NCSC recommend [[post-quantum|post-quantum]] algorithms instead for most purposes.

=== shor
### Factoring becomes a question of rhythm
Choose $a$ and look at $a^x\bmod N$. For $N=15$, $a=7$:

~~~
x        0  1  2  3  4  5  6  7
7^x      1  7  4 13  1  7  4 13
~~~

The period is $r=4$. As $7^4\equiv1$, 15 divides $7^4-1=(7^2-1)(7^2+1)=48\cdot50$. And $\gcd(48,15)=3$, $\gcd(50,15)=5$. Factored.

If $r$ is odd or $a^{r/2}\equiv-1$, choose another $a$. For a product of two odd primes a random $a$ works at least half the time.

All this is classical and old. The *only* hard step is finding $r$, which for RSA-2048 has some 2,000 bits.

### What the quantum computer contributes
Take $N=21$, $a=2$, whose period is 6, and $Q=2048$ values of $x$ in superposition. Calculate $2^x\bmod21$ alongside. Measuring *this* leaves $x$ in a superposition of values with spacing 6: $x_0,x_0+6,x_0+12\dots$

If one measured now, one would get one random value and learn nothing, since $x_0$ is unknown. The **quantum Fourier transform** turns a spacing of $r$ into peaks at multiples of $Q/r$, and the unknown $x_0$ disappears into a phase that does not matter. All other results interfere away.

Peaks lie at multiples of $2048/6\approx341.3$. Say we measure 341: $341/2048\approx1/6$. The *continued fraction* finds the denominator 6. If we measure 1365, we get $2/3$ and the denominator 3, a divisor only. The check $2^3=8\ne1$ shows this, and we repeat.

With $r=6$: $2^3=8$, $\gcd(7,21)=7$, $\gcd(9,21)=3$.

### Why this does not break everything
It needs a *periodic* function. RSA, Diffie–Hellman and elliptic curves are all hidden periods in commutative groups, and all fall. [[lattices|Lattices]], codes and hashes have no such period that anyone has found. AES has no structure of this kind either; for it only [[grover]] remains.

=== grover
### Rotating towards the answer
$N$ entries, one of them marked. In the plane between “marked” and “everything else” the uniform start stands at a small angle $\theta$ with $\sin\theta=1/\sqrt N$. Each round performs two reflections: change the sign of the marked one, then reflect everything about the average. Two reflections are one **rotation** by $2\theta$.

After $k$ rounds the probability of finding the marked one is $\sin^2((2k+1)\theta)$:

| $N$ | $k=0$ | $k=1$ | $k=2$ | $k=3$ |
| 4 | 25% | **100%** | 25% | 25% |
| 8 | 12.5% | 78.1% | **94.5%** | 33.0% |
| 16 | 6.3% | 47.3% | 90.8% | **96.1%** |

You see that one can do *too much*: the rotation passes the target. Best is $k\approx\frac\pi4\sqrt N$.

### Why no faster
It has been proved (Bennett, Bernstein, Brassard and Vazirani) that no quantum algorithm can search an unstructured list in fewer than about $\sqrt N$ steps. So Grover is not a first attempt to be followed by better ones. For a cipher without structure this is the end of the road.

### What it means for AES
AES-128: $2^{64}$ rounds instead of $2^{128}$. That sounds alarming, but

- they must run **one after the other**. With $M$ machines the time falls only by $\sqrt M$, not by $M$.
- each round contains a complete, error-corrected AES as a quantum circuit.

At one microsecond per round (very optimistic) $2^{64}$ rounds take over 500,000 years. For this reason NIST takes AES-128 as its *reference* for the lowest post-quantum level. AES-256 settles the question altogether. For hashes the output length plays the same role.

=== lattices
### LWE: a system of equations with a lie in each line
Without error, find $s=(s_1,s_2)$ modulo 17 from two lines: school algebra. Now each right-hand side is wrong by a small amount, $-1$, 0 or 1:

$$\begin{aligned}5s_1+2s_2&\approx13\\11s_1+4s_2&\approx9\\8s_1+9s_2&\approx2\\s_1+12s_2&\approx3\end{aligned}\pmod{17}$$

The solution is $s=(3,7)$: the exact values are 12, 10, 2 and 2. With two unknowns you can try all 289. With several hundred you cannot. And *elimination*, which multiplies and subtracts lines, multiplies the errors too, until they cover everything. The method that solves linear systems destroys the signal here.

### Encrypting one bit
Public key: many such lines $(A,b)$. To send a bit, add a **random subset** of the lines, and add $\lfloor q/2\rfloor$ to the right side if the bit is 1. The recipient subtracts $\langle a,s\rangle$. What remains is the sum of small errors, near 0 or near $q/2$. Round and read. As long as the errors together stay below $q/4$, it works.

An eavesdropper sees a sum of lines without knowing which ones.

### Where the lattice comes in
All vectors $As\bmod q$ form a lattice, a regular grid in hundreds of dimensions. $b$ is a point *close to* one of its points. Finding this one is the closest vector problem. In two dimensions you see it at once. The best known methods (BKZ) need time exponential in the dimension. Oded Regev proved in 2005 that random LWE examples are at least as hard as certain *worst* cases of lattice problems (by a quantum reduction). RSA has no such guarantee.

### Making it small
A random matrix with $1000\times1000$ entries is too large as a key. ML-KEM uses matrices of *polynomials*: one row then determines hundreds. That gives 1,184 bytes of public key and 1,088 of ciphertext at the middle level. The price is additional algebraic structure, which someone might one day exploit. This is the principal remaining concern, and the reason NIST also chose [[code-based]] and hash-based alternatives.

=== hash-signatures
### From one bit to a whole signature
**One bit (Lamport, 1979).** Choose two secrets $x_0,x_1$ and publish $H(x_0),H(x_1)$. To sign 0 reveal $x_0$; to sign 1, $x_1$. Forging would mean inverting $H$. For a 256-bit hash one needs 256 such pairs: 16 kB of public key, 8 kB of signature, and it may be used only **once**. After two signatures with different messages an attacker has both secrets at many positions, and can combine them.

**Shorter with chains (Winternitz).** Instead of two values per bit, a chain of 15 hashes per *four* bits. The public key is $H^{15}(x)$. To sign the digit 5, reveal $H^5(x)$. The verifier hashes ten more times. But anybody can go *forwards* in the chain and turn 5 into 6. So one also signs a **checksum** $\sum(15-d_i)$. If a digit rises, the checksum falls, and there one would have to go backwards.

**Many messages (Merkle).** Put $2^h$ one-time keys as leaves in a tree and publish only the root. Each signature includes the path: $h$ hashes.

### The burden of memory
XMSS and LMS have to remember which leaf was used last. If you restore a backup, you use a leaf twice, and the key is lost. This is acceptable for firmware signed in one place, but dangerous for a server.

### SLH-DSA: forgetting is allowed
Choose the leaf *at random*, from so many that a repeat practically never happens, and at the bottom use a scheme which tolerates a few repeats. The public key is only 32 bytes. The signature has 7,856 bytes or more, and signing takes millions of hashes. In return, security rests on **nothing but the hash function**. It is the most conservative thing we have.
`);
})();
