CA.module({ n: 'IV', id: 'm4', title: 'Machines of war', blurb: 'Disks, rotors, Enigma, the Bombe, Lorenz, SIGABA, Purple and Hagelin, with simulators you can operate.', intro: 'The Enigma model on this site is checked against real wartime traffic. Purple, SIGABA and the Lorenz pin patterns are faithful in structure but use illustrative wiring, and each lesson says so.' }, String.raw`
=== alberti-disk | The cipher disk | 8 | machines,polyalphabetic
@concept
Two concentric disks with alphabets round their edges. Turning one against the other changes every substitution at once. It is the first encryption *machine*, and it stayed in military use for more than 400 years.
@why
Tables are slow and invite mistakes. A disk turns looking up into looking across.
@how
If the inner alphabet runs in normal order, the disk gives 26 Caesar alphabets. If it runs *backwards*, as on most military disks, position $k$ gives $c \equiv k - p$: a Beaufort alphabet, so the same setting enciphers and deciphers. If it is scrambled, as Alberti’s was, each position is a different general substitution.

The disk is only as strong as the instructions for turning it. Turn it once per message and it is a monoalphabetic cipher; turn it once per letter by a secret rule and it is a rotor.
@watch
{{alberti}}
@try
{{wheel}}
Or make one to keep:
{{craft}}
@break
The hardware never defeats the analyst. What matters is the period. With a five-letter keyword on the finest engraved brass, the attack is [[kasiski]] as usual. Captured disks help too, but by [[i-kerckhoffs|Kerckhoffs’s principle]] you should assume they are captured.
@world
The US Army Signal Corps disk of 1914 was celluloid, with standard alphabets, and was obsolete the day it was issued: Parker Hitt’s 1916 *Manual for the Solution of Military Ciphers* shows how to break it. Children’s radio premiums of the 1930s and 1940s, such as the *Captain Midnight* decoder badges, were the same device.
@test
? What is the advantage of a reversed inner alphabet?
+ The same setting enciphers and deciphers
- It has more positions
- It hides the period
! It is reciprocal, like Beaufort.
? A disk turned once at the start of each message provides…
+ A monoalphabetic cipher for that message
- A one-time pad
- A transposition
! Only one alphabet is in use.
@mission
Set the disk to key letter M on a reversed alphabet, $c = k - p$.
%% beaufort key=M | THE DISK TURNS BUT THE HABIT REMAINS | It is Beaufort with a one-letter key.
@further
- The cipher itself: [[alberti]].

=== jefferson | Jefferson disk | 8 | machines,polyalphabetic
@concept
A stack of wooden disks on a rod, each with a differently scrambled alphabet round its rim. Turn them to spell your message in one row, then send *any other row*.
@why
Thomas Jefferson designed a 36-disk “wheel cypher” in the 1790s, when he was Secretary of State and worried about opened mail. It was apparently never used, was forgotten, and was found in his papers in 1922.
@how
The key is the *order* of the disks. With 36 disks:

$$36! \approx 3.7 \times 10^{41}$$

To **encrypt**: line up 36 letters, choose one of the other 25 rows. To **decrypt**: line up the ciphertext and look round the cylinder for the one row that reads as language. The receiver does not need to be told which row was sent: the redundancy of English does it.
@watch
{{jefferson}}
@try
Change the row and notice that all the letters change independently. Then change the disk set.
@break
Étienne Bazeries reinvented it in 1891, and the Marquis de Viaris broke it in 1893. If you own the disks but not the order: place a probable word; each disk can turn plaintext letter *p* into ciphertext letter *c* only at one particular offset. Since all the disks share the *same* offset in a block, most possibilities vanish at once. With several blocks the order falls out.
@world
The US Army’s M-94, 25 aluminium disks, is the same design and served from 1922 to about 1943. Its strip version, the M-138-A, protected American diplomatic traffic.
@test
? What is the key of a Jefferson disk?
+ The order of the disks
- The number of the row sent
- The material
! The row can be found by looking.
? How does the receiver know which row is plaintext?
+ Only one row reads as sensible language
- It is marked with a dot
- It is always row 6
! Redundancy identifies it.
@mission
Disk set MONTICELLO. The message was shifted 9 rows.
%% jefferson key=MONTICELLO off=9 | LETTERSOPENED | In the simulator, a ciphertext shifted 9 is read back by shifting 26 − 9 = 17.
@further
- The word order in his design notes is *wheel cypher*. Old spellings of our subject were relaxed.

=== wheatstone | Wheatstone cryptograph | 7 | machines
@concept
A clock-faced device with two hands geared together. The outer ring has 27 cells, the inner 26, so each full turn slips the inner alphabet by one.
@why
Sir Charles Wheatstone showed it at the Paris exhibition of 1867. It makes the alphabet change *by itself*, without the operator having to remember.
@how
Point the long hand at each plaintext letter in turn, always moving clockwise; read the short hand. If the outer hand has advanced a total of $s$ cells, the inner has advanced $s$ cells of a 26-cell ring:

$$c_i = \pi(s_i \bmod 26), \qquad p_i = s_i \bmod 27$$

The shift depends on how many turns the message has caused, so it is a primitive autokey system. Double letters are awkward, because the hand would have to go right round, so a Q is slipped between them.
@watch
{{wheatstone}}
@try
Encipher a long run of one word repeated and see how the ciphertext drifts.
@break
The inner alphabet advances slowly and predictably. A repeated word a few turns later gives *shifted* ciphertext with the same internal differences. William Friedman solved a test version in 1917 for the British: he guessed that the keywords would be *cipher* and *machine*, and he asked Elizebeth, resting on a couch with her eyes closed, for the first word that came to her mind at *cipher*. She said “machine”.
@world
The US Army’s Decius Wadsworth had built nearly the same mechanism in 1817, with gears of 33 and 26. It too was forgotten.
@test
? What causes the alphabet to change?
+ The rings have different numbers of cells
- The operator turns a screw
- A battery
! 27 against 26 slips one per turn.
? What did the Friedmans’ solution of the inner and outer keywords exploit?
+ People choose predictable keywords
- A broken gear
- A stolen machine
! The human is part of the system.
@mission
Inner keyword TELEGRAPH.
%% wheatstone key=TELEGRAPH | THE HANDS KEEP SECRET TIME | A + marks a space. Switch the simulator’s idea around: find each cipher letter on the inner ring.
@further
- Two gears with no common factor have a long joint period, $27\times26$. That is the idea behind [[hagelin]] and [[lorenz]].

=== rotors | The rotor principle | 10 | machines,polyalphabetic
@concept
A rotor is a disk with 26 electrical contacts on each face, wired inside in a jumbled order. Current goes in at one letter and out at another. After each key press the rotor turns one step, giving a new substitution every time.
@why
Hand polyalphabetics used short keys because people had to do the work. A motor does not get bored. Between 1915 and 1923 the rotor was invented at least four times: by two Dutch naval officers, Theo van Hengel and Rudolf Spengler, and by Edward Hebern, Hugo Koch, Arthur Scherbius and Arvid Damm.
@how
Let the wiring be a permutation $\pi$ and the rotor have turned $r$ places. The substitution becomes

$$c = \pi(p + r) - r \pmod{26}$$

Shift in, substitute, shift back. One rotor repeats after 26 letters. Several, geared like a car’s odometer, repeat after $26^n$: 676 for two, 17,576 for three. A single rotor is weak. The point is the *composition* of several moving permutations.
@watch
{{rotor}}
@try
Follow the letter A for 26 presses and see how irregular its replacements are. Then notice that press 27 is the same as press 1.
@break
In any stretch of 26 letters, only the fast rotor has moved. The others together act as one fixed permutation $\sigma$: $c_i = \sigma(\text{fast rotor at } r+i)$. With known plaintext that is a small puzzle, solvable by hand. Friedman broke Hebern’s five-rotor machine in about 1923 from ten messages for this reason. Regular stepping is the weak joint of the entire design.
@world
Rotor machines protected the traffic of every major power from the 1920s to the 1980s.
@test
? How many different alphabets does one stepping rotor supply?
= 26
! One per position.
? Three odometer-geared rotors repeat after how many letters?
= 17576
! 26³.
? What did attackers exploit in simple rotor machines?
+ Long stretches in which only one rotor moves
- Loud clicking
- The colours of the wires
! The remainder of the machine is effectively constant for 26 letters.
@mission
Rotor position 0 sends A to E. The rotor then steps once. By the formula you need $\pi(1) - 1$, and $\pi(B) = K$. What letter does A become now?
%% answer | J | One letter
@further
- What Scherbius added to the rotor was a way to send the current back: [[enigma-reflector]].

=== enigma-overview | Enigma: the machine | 12 | machines,enigma
@concept
A portable machine with a keyboard, a panel of 26 lamps, three moving rotors, a fixed reflector and a plugboard. Press a key and a lamp lights: that is the cipher letter. Press the cipher letter with the machine at the same setting, and the original lights.
@why
Arthur Scherbius patented it in Berlin in 1918 for banks and business. Sales were slow until the German navy learned from Churchill’s published memoirs, in 1923, how completely its codes had been read in the First World War. It adopted Enigma in 1926, the army in 1928.
@how
Each key press does two things, in this order:

1. The right rotor **steps** (and sometimes others).
2. Current runs: key → plugboard → right, middle, left rotor → reflector → left, middle, right rotor → plugboard → lamp.

As permutations, with $P$ the plugboard, $R, M, L$ the rotors in their current positions and $U$ the reflector:

$$E = P^{-1}R^{-1}M^{-1}L^{-1}\,U\,L\,M\,R\,P$$

The formula is a palindrome around $U$. As $U$ is its own inverse, so is $E$: that is why one setting both encrypts and decrypts.
@watch
Press keys and follow the lit wire.
{{enigma}}
@try
Rotors I II III, rings A A A, start A A A, no plugs. Type AAAAA. You should get BDZGO, the usual test of an Enigma. Reset to AAA, type BDZGO, and read AAAAA.
@break
No design flaw alone brought it down. It took a combination: the reflector, regular stepping, repeated message keys, predictable messages, captured documents, and very good mathematicians. The next lessons take them one at a time, and [[enigma-broken]] puts them together.
@world
The German military used around 30,000 or more machines. A crew was usually two or three: one typed, one wrote down the lamps, one sent Morse. Speed was about a letter a second. The operators mostly never saw the plaintext and the ciphertext as a whole.
@test
? What happens first when a key is pressed?
+ The right-hand rotor steps
- The lamp lights
- The reflector turns
! Stepping precedes the current.
? Why can the same setting encrypt and decrypt?
+ The path through the reflector is symmetric
- The machine has two modes
- The rotors turn backwards
! If A lights B, then B lights A.
? With I II III at AAA and no plugs, AAAAA gives…
= BDZGO
! A standard check value.
@mission
Rotors I, II, III; rings AAA; start position ACE; reflector B; no plugs.
%% enigma rotors=I,II,III pos=ACE | THE MACHINE IS PATIENT | Set the simulator and type the ciphertext.
@further
- Work the full-size machine: [[enigma|Enigma simulator]].

=== enigma-wiring | Enigma: the path of a letter | 10 | machines,enigma
@concept
The current makes a return trip. Out through the plugboard and three rotors, round the reflector, and home by a different way. Up to nine substitutions happen in an instant.
@why
More substitutions make the overall mapping harder to describe, and the return trip makes it self-inverse. Each part contributes something that the others lack.
@how
Take rotors I, II, III at AAA with no plugs and press A. First the right rotor steps to B. Then:

| Part | In | Out |
| Plugboard | A | A |
| Rotor III (at B) | A | C |
| Rotor II | C | D |
| Rotor I | D | F |
| Reflector B | F | S |
| Rotor I, returning | S | S |
| Rotor II, returning | S | E |
| Rotor III, returning | E | B |
| Lamp | | **B** |

Now press B with the machine at the same position: the current runs the same wires in the opposite direction and lights A.
@watch
{{enigma}}
@try
Press the same key many times. Only the right rotor’s section changes each time, for up to 26 presses.
@break
Trace what *cannot* happen. The current goes out on one wire and must return on another. So the lamp of the pressed key never lights. That is one letter excluded out of 26, at every position of every message.
@world
Rewiring the rotors was the hardest secret to recover. Marian Rejewski deduced the wiring of all of them mathematically at the end of 1932, before seeing a military machine.
@test
? Without plugs, how many rotor and reflector substitutions does a letter pass through?
= 7
! Three in, one reflector, three out.
? If A lights B at some position, then at that position B lights…
= A
! Every Enigma position is a set of 13 swaps.
@mission
Using the table above: which letter does the reflector exchange with F?
%% answer | S | One letter
@further
- Permutations made of 13 swaps are called *involutions without fixed points*. There are $25\cdot23\cdot21\cdots1 \approx 7.9\times10^{12}$ of them on 26 letters.

=== enigma-rotors | Enigma: rotor order and rings | 9 | machines,enigma
@concept
The operator chose which rotors to use, in what order, how to set the lettered ring on each, and where each should start. These are four different settings, often confused.
@why
Every independent choice multiplies the possibilities. And since rotors can be captured, their *arrangement* had to be the secret, not their wiring.
@how
- **Selection and order (Walzenlage).** From 1938 the army had five rotors for three places: $5\times4\times3=60$ orders. The navy had eight: 336.
- **Ring setting (Ringstellung).** The ring with the letters and the turnover notch can be rotated against the wiring. With ring $g$ and position $w$, the wiring is effectively at $w-g$.
- **Start position (Grundstellung).** The letters showing in the windows: $26^3=17{,}576$.

Each rotor carries its neighbour round at a different place:

| Rotor | Turnover when the window passes |
| I | Q to R |
| II | E to F |
| III | V to W |
| IV | J to K |
| V | Z to A |

British codebreakers remembered them as *Royal Flags Wave Kings Above*.
@watch
{{enigma}}
@try
Set ring A and start B, press a key; then ring B and start C. The first letter is the same, since the difference is the same. The turnover happens at a different time.
@break
Making the turnovers different was meant to help and did the opposite. It let Bletchley work out *which* rotor was on the right from where the turnover happened, a hand technique by Turing called **Banburismus**. Rules such as “no rotor stays in the same place two days running” also removed possibilities for the enemy.
@world
In 1942 the U-boat arm added a thin fourth rotor, Beta or Gamma, that never stepped, making the M4. Bletchley lost the Atlantic traffic for ten months, until settings were recovered with documents taken from U-559 by Tony Fasson, Colin Grazier and Tommy Brown. Fasson and Grazier drowned.
@test
? How many orders for three rotors chosen from five?
= 60
! 5 × 4 × 3.
? The ring setting changes…
+ The offset between wiring and the visible letter and notch
- The internal wiring
- The number of lamps
! Wiring is fixed; the ring slides round it.
@mission
Rotors IV, I, V; rings BBB; start HUT; reflector B; no plugs.
%% enigma rotors=IV,I,V rings=BBB pos=HUT | EIGHT MEN IN A WOODEN ROOM | Take care to set the rings before the positions.
@further
- Our simulator includes rotors VI to VIII with two notches each, and the M4’s Beta and Gamma.

=== enigma-stepping | Enigma: stepping and the double step | 8 | machines,enigma
@concept
The rotors turn almost like an odometer, with one quirk: the middle rotor sometimes steps on two key presses running.
@why
Mechanical pawls push the rotors. The pawl that drives the left rotor sits in the notch of the *middle* one, and pushing against that notch moves the middle rotor as well.
@how
With rotors I II III, starting from ADU:

~~~
press 0   A D U
press 1   A D V      III reaches its notch
press 2   A E W      III carries II to E, which is II’s notch
press 3   B F X      II carries I, and moves itself again
press 4   B F Y
~~~

D, E, F on three successive presses. As a result the middle rotor skips a position each cycle, and the period is $26\times25\times26 = 16{,}900$, not 17,576.
@watch
{{enigma}}
@try
Set I II III to ADU and press any key four times. Watch the middle window.
@break
The stepping is regular and known, so it is no obstacle to an attacker. For most messages the left rotor hardly moved at all, and the middle one only once or twice in fifty letters. Cribs shorter than 26 letters often lay within a stretch where only the right rotor turned, exactly what [[bombe|the Bombe]] needed.
@world
Software simulators are often written without the double step. They agree with the real machine for hundreds of letters and then suddenly do not. It is a classic lesson in testing against real data.
@test
? What is the period of a three-rotor army Enigma?
= 16900
! 26 × 25 × 26.
? From ADV with rotors I II III, the next position is…
= AEW
! The right rotor carries the middle one from D to E.
@mission
Rotors I II III show ADU. After four key presses, what do the windows show?
%% answer | BFY | Three letters
@further
- Irregular stepping is what kept [[sigaba]] secure.

=== enigma-plugboard | Enigma: the plugboard | 9 | machines,enigma
@concept
Cables on the front panel swap pairs of letters before and after the rotors. Ten cables swap twenty letters; six go straight through.
@why
The army added it around 1930. It supplies nearly all of the machine’s keyspace for almost no extra weight.
@how
Ways to connect 10 cables among 26 letters: choose the pairs, ignoring the order of pairs and within them:

$$\frac{26!}{6!\;10!\;2^{10}} = 150{,}738{,}274{,}937{,}250$$

Curiously, 11 cables would give slightly more, and 13 fewer. The plugboard is a self-inverse permutation, so the machine stays reciprocal.
@watch
{{enigma:full}}
@try
Encrypt a sentence with no plugs, then add one plug. Many letters stay exactly the same. That persistence is important.
@break
A plugboard is a fixed substitution. It never moves during a message, so it adds a huge *number* and not much *complexity*. Rejewski proved that it leaves the cycle structure of the machine untouched, so it could be ignored at first and solved last. Turing and Gordon Welchman’s Bombe turned it from an obstacle into a source of contradictions.
{{rejewski}}
@world
It is the best single example of the lesson from [[i-keys]]: 150 million million combinations and a structure that let attackers step around them.
@test
? How many letters are left unplugged with ten cables?
= 6
! 26 − 20.
? Why did so many plugboard settings not save Enigma?
+ The plugboard is a fixed substitution whose effect can be separated
- The cables were short
- Most operators used none
! Size without complexity.
@mission
Rotors II, IV, V; rings AAA; start KEY; reflector B; plugs AN BY CQ.
%% enigma rotors=II,IV,V pos=KEY plugs="AN BY CQ" | CABLES CROSSED ON PURPOSE | Enter the plugs as pairs separated by spaces.
@further
- Welchman’s *diagonal board* used the fact that if A is plugged to N, then N is plugged to A.

=== enigma-reflector | Enigma: the reflector’s price | 9 | machines,enigma,cribs
@concept
The reflector sends the current back through the rotors. It makes the machine reciprocal and convenient, and it guarantees that **no letter ever encrypts to itself**.
@why
Without it, the operator needs separate encrypt and decrypt modes. With it, one setting serves for both, which means fewer mistakes under pressure.
@how
The reflector pairs contacts: current entering on one wire must leave on another, $U(x) \neq x$. All the rest of the machine is wrapped symmetrically around it, so $E(x)=x$ would require $U(y)=y$ for some $y$. That is impossible.

Suppose you guess that WETTERBERICHT (13 letters) is in a message. At a wrong position, a clash appears with probability

$$1-\left(\tfrac{25}{26}\right)^{13} \approx 40\%$$

A guess of 30 letters is ruled out by a clash in about 69% of places. The cipher itself tells you where your guess is *not*.
@watch
{{noself}}
@try
Slide WETTERVORHERSAGE along and count the positions that survive.
@break
One story from Bletchley: Mavis Lever, aged about 19, noticed an Italian naval message that contained no letter L at all. She realised that an operator told to send a dummy message had simply held down L. With that known plaintext, the wiring of a new rotor could be recovered.
@world
Convenience features still cause trouble. An option added “to make it easier” is where many modern vulnerabilities are found.
@test
? Which letter can never appear as the encryption of T on an Enigma?
= T
! Because of the reflector.
? Why did the designers accept this?
+ It made encryption and decryption the same operation
- They did not own enough wire
- It made the machine lighter
! Convenience, at a cost nobody calculated.
@mission
The ciphertext is QFZWRWIVTYRESXBFOGKUHQBAISEZ. Can the crib WETTERVORHERSAGE start at the very first letter? Compare position by position: answer YES or NO.
%% answer | NO | Yes or no
@further
- [[cribs]] and [[bombe]] continue the story.

=== enigma-keyspace | Enigma: counting the keys | 8 | machines,enigma,keyspace
@concept
How large was the number an attacker faced each day? About $1.6\times10^{20}$, roughly 67 bits. The machine was broken anyway.
@why
Counting is what convinced the Germans that Enigma was safe. The arithmetic was right. The conclusion was wrong.
@how
For the army machine with five rotors and ten plugs:

| Choice | Ways |
| Rotor order | 60 |
| Start positions | 17,576 |
| Plugboard | 150,738,274,937,250 |
| **Product** | **158,962,555,217,826,360,000** |

At one setting a second it would take 5 million million years. The Bombe did not examine that number. It tested $60\times17{,}576 \approx 10^6$ rotor settings, and let logic dispose of the plugboard.

$$\log_2(1.59\times10^{20}) \approx 67.1 \text{ bits}, \quad\text{but}\quad \log_2(1.05\times10^{6}) \approx 20 \text{ bits}$$
@watch
{{keyspace}}
@try
How many plug cables maximise the count? Try the formula with 9, 10, 11 and 12 cables.
@break
A keyspace is an upper limit. Whenever part of the key can be tested *independently* of the rest, the work adds instead of multiplying. This is **divide and conquer**, and it is behind the fall of Enigma, Lorenz, ADFGVX and many a modern protocol.
@world
German cryptographers did warn of weaknesses, and inquiries were held after suspicious losses. Each decided that treachery or direction-finding was more likely than that the machine was being read.
@test
? The product rule for keyspace assumes…
+ An attacker must test all parts together
- Each part is secret
- The rotors are new
! If parts can be tested separately, the costs add.
? Roughly how many bits of key did army Enigma have?
- 17
+ 67
- 256
! log₂ of 1.6 × 10²⁰.
@mission
The navy chose three rotors from eight. How many orders?
%% answer | 336 | Number of rotor orders
@further
- Modern rule of thumb: security is the cost of the *best* attack, never the size of the key.

=== enigma-broken | How Enigma was broken | 15 | machines,enigma,cribs
@concept
Enigma was broken twice: first by Polish mathematicians from 1932, and then, on an industrial scale, at Bletchley Park from 1940. Neither used brute force. Both used the *way it was operated*.
@why
Poland, between Germany and the Soviet Union, had the strongest reason to try. Its Cipher Bureau did something new: in 1929 it recruited mathematicians. Three of them, Marian Rejewski, Jerzy Różycki and Henryk Zygalski, changed the profession.
@how
**1932, the wiring.** Operators chose a three-letter message key and sent it *twice*, encrypted at the day’s common setting. So letters 1 and 4 of each message were the same letter, enciphered three steps apart. From about 80 messages a day Rejewski built the permutations $AD$, $BE$, $CF$. Their cycle lengths depend on the rotors and *not on the plugboard*. With key lists bought by French intelligence from Hans-Thilo Schmidt, he solved for the rotor wiring.

**1934 to 1938, the methods.** Cards catalogued 105,456 cycle patterns; perforated Zygalski sheets and an electromechanical *bomba* followed when procedures changed.

**July 1939, the gift.** With new rotors beyond their resources and war weeks away, the Poles gave the French and British everything, including replica machines, at Pyry, near Warsaw.

**1940 on, cribs.** In May 1940 the doubled key was dropped and the Polish methods died. Turing had already designed a machine that needed only guessed plaintext: [[bombe]].
@watch
{{rejewski}}
@try
Change the plugboard. The letters in the cycles change; the lengths do not. Then change the ground setting: the lengths change.
@break
What the operators contributed:

- **Cillies:** message keys such as HIT–LER, or a girlfriend’s name.
- **Stereotyped openings:** weather reports, *Keine besonderen Ereignisse* (nothing to report).
- **Re-encryption:** the same text sent in a cipher already broken.
- **The Herivel tip:** lazy operators left the rings near the first message’s start position.

And captures: *Krebs*, *München*, U-110 and *Lauenburg* in 1941, U-559 in 1942.
{{noself}}
@world
The official historian Harry Hinsley estimated that the intelligence, called Ultra, shortened the war in Europe by at least two years. Historians dispute the figure and agree that it mattered. The Polish contribution was not widely known until the 1970s. See the files on [[rejewski]], [[turing]] and [[bletchley]].
@test
? What did Rejewski’s permutations reveal regardless of the plugboard?
+ The cycle lengths
- The day’s weather
- The names of operators
! Conjugation preserves cycle structure.
? What German practice made his first attack possible?
+ Enciphering the message key twice
- Using ten plugs
- Transmitting in Morse
! It created a known relation between letters 1 and 4.
? Why did weather reports matter to Bletchley?
+ They provided predictable text for cribs
- They showed the location of the machine
- They were not encrypted
! Predictable plaintext fed the Bombe.
@mission
A German-style weather intercept, 1940. Rotors II, I, III; start KEB; plugs AR GK. WETTERVORHERSAGE is the first word.
%% enigma rotors=II,I,III pos=KEB plugs="AR GK" | WETTERVORHERSAGE FUER DIE NORDSEE | The second word is FUER, the third DIE.
@further
- Rejewski’s own account appeared in *Annals of the History of Computing* in 1981.

=== bombe | The Bombe | 13 | machines,enigma,cribs
@concept
A cabinet of drums that behaved like 36 Enigmas wired in a loop. Given a guessed phrase, it ran through every rotor position and stopped where the guess was *logically possible*.
@why
After May 1940 the only regular opening was predictable text. Turing needed a method that did not depend on German procedure. He turned the attack from “find the key” to “discard everything contradictory”.
@how
Line up crib and ciphertext:

~~~
position   1 2 3 4 5 6 7 8 9 …
crib       W E T T E R V O R …
cipher     F N E G H Z B J E …
~~~

Position 2 links E and N, position 3 links T and E, and so on. Drawn as a graph this is the **menu**; closed loops in it are precious. Now choose a rotor position and *assume* that E is plugged to A. Going through the scrambler at position 3 fixes T’s partner; from T go on to the next. If a chain returns to E and says it is plugged to something other than A, the assumption is false. False assumptions imply more false ones, so one contradiction can eliminate all 26 at once.

*From a contradiction, everything follows*: the electricity simply spread along every wrong implication, and a relay noticed when it had not.
@watch
{{bombe}}
@try
Run it with the given crib. Then shorten the crib and count how many false stops appear.
@break
**It succeeds** with a crib of about 12 to 20 letters, loops in the menu, and no middle-rotor turnover in the crib. **It fails** if the crib is wrong or misplaced, or if a turnover breaks the chain: menus were cut short to avoid that. The first Bombe, *Victory*, arrived in March 1940. Welchman’s **diagonal board** used the plugboard’s symmetry and made it many times stronger from August.
@world
Over 200 British Bombes, built by Harold Keen’s team at the British Tabulating Machine Company, were tended mostly by women of the Royal Naval Service. The American naval version, designed by Joseph Desch in Dayton, Ohio, ran far faster and took on the four-rotor U-boat traffic from 1943.
@test
? What does the Bombe need as input?
+ A guessed plaintext aligned with ciphertext
- The plugboard settings
- A captured machine
! It is a known-plaintext attack.
? What does a “stop” mean?
+ A rotor position not ruled out by the crib
- The solution is certain
- A mechanical fault
! Stops were tested by hand on a replica.
? How many rotor positions are searched for one rotor order?
= 17576
! 26³.
@mission
Run the Bombe above with its standard crib and read the rotor position it stops at. Three letters.
%% answer | KEB | Rotor position
@further
- The name comes from the Polish *bomba kryptologiczna*. Why it was called that, nobody can quite agree; one story involves ice cream.
- The reasoning is a hardware SAT solver, thirty years early.

=== lorenz | Lorenz SZ40/42 | 14 | machines,stream ciphers
@concept
A teleprinter attachment that added a stream of key letters to the message, bit by bit. It carried Hitler’s correspondence with his generals. The British called the traffic **Fish**, and this machine **Tunny**.
@why
High command needed speed, not portability. Teleprinters sent 60 words a minute automatically, with no operator to write Morse. The Lorenz enciphered on the fly.
@how
Each character is five bits (see [[baudot]]). Key is added by XOR:

$$z = p \oplus \chi \oplus \psi' \qquad p = z \oplus \chi \oplus \psi'$$

Twelve wheels carry adjustable pins:

| Wheels | Sizes | Motion |
| Chi (5) | 41, 31, 29, 26, 23 | Every letter |
| Psi (5) | 43, 47, 51, 53, 59 | Only when the motor allows |
| Motor (2) | 61, 37 | Control the psi wheels |

The sizes share no common factor, so the whole pattern repeats after about $1.6\times10^{19}$ letters. The psi wheels all move together or all stand still. That was the mistake: standing still leaves traces.
@watch
Structure as built; the pin patterns here are illustrative.
{{lorenz}}
@try
Send a long run of one letter. Then look at how often the psi part repeats itself.
@break
**August 1941.** An operator sent a 4,000-character message from Athens to Vienna. Asked to repeat it, he sent it again *with the same settings*, but abbreviated here and there: *SPRUCHNUMMER* became *SPRUCHNR*. Two different texts with one key. John Tiltman subtracted them, separated both by hand in ten days, and so obtained 4,000 characters of pure key.

**Autumn 1941.** Bill Tutte, aged 24, wrote the key in rows and looked for repeats. He found a period of 41 in the first bit. By January the team had deduced the *entire machine* without seeing it.

**1942 to 1944.** Tutte’s statistical method: take the **delta**, the XOR of neighbouring characters. As psi often stands still and German text often doubles letters, $\Delta z_1\oplus\Delta z_2$ agrees with $\Delta\chi_1\oplus\Delta\chi_2$ about 55% of the time rather than 50%. Testing all $41\times31=1{,}271$ positions meant counting enormous numbers of characters. Tommy Flowers of the Post Office built **Colossus** to do it.
@world
Colossus started work at Bletchley in early 1944; ten were running by the end of the war. The decrypts showed that Hitler believed the Normandy landings would be a feint. After the war the machines were broken up and the plans burned; the story emerged in the 1970s.
@test
? What did the operator in Athens do wrong?
+ Sent nearly the same message twice with the same key settings
- Used the wrong language
- Forgot to encrypt
! A “depth” with small differences: the ideal gift.
? Why XOR?
+ Adding the same key again removes it
- It is slower to break
- It compresses the text
! p ⊕ k ⊕ k = p.
? What did Colossus count?
+ Places where a statistical relation held, for each wheel setting
- All possible keys
- Letters E
! It looked for the setting with the largest bias.
@mission
XOR by hand. Plaintext bits 10110, key bits 01101. What is sent?
%% answer | 11011 | Five bits
@further
- [[linear]] cryptanalysis is the same idea: a tiny bias, measured over a mountain of data.
- The archive file: [[lorenz-story]].

=== sigaba | SIGABA (ECM Mark II) | 8 | machines
@concept
The American rotor machine that was never broken in service. It has fifteen rotors, ten of which do nothing but decide how the other five should move.
@why
William Friedman had spent years breaking rotor machines and knew the weakness was always regular stepping. Frank Rowlett, his assistant, solved the problem in the mid-1930s: let one set of rotors control another. The Navy’s Laurance Safford took up the design.
@how
Three banks of five rotors:

1. **Cipher rotors** encrypt the letter, with no reflector.
2. **Control rotors** receive four live inputs at every step and scramble them.
3. **Index rotors** (ten contacts, fixed during a message) map the result to between one and four of the cipher rotors, which then step.

Which rotors move looks random and changes with each letter. The possible key settings with the way it was used are commonly estimated around $2^{48}$ to $2^{95}$, depending on procedure.
@watch
The structure is right; the wiring is illustrative.
{{sigaba}}
@try
Compare the stepping record with Enigma’s. Can you find any stretch where only one rotor moves?
@break
With no reflector, a letter can encrypt to itself, so cribs cannot be placed by elimination. With irregular stepping, no long stretch is constant. German cryptanalysts gave up. Modern academic attacks exist on paper with known plaintext and need immense computation.
@world
The machine weighed about 45 kg, cost a great deal and was kept under guard. In February 1945 a truck containing one was stolen in Colmar, France, setting off a huge search; the thief had only wanted the truck, and the safes were found in a river.
@test
? What makes SIGABA stronger than Enigma?
+ Irregular stepping controlled by other rotors
- A bigger plugboard
- Longer cables
! It removes the regularity that attacks depend on.
? Does SIGABA have a reflector?
- Yes
+ No
! So a letter may encrypt to itself.
@mission
SIGABA has three banks of five rotors. How many rotors in all?
%% answer | 15 | Number
@further
- For joint work the Allies adapted SIGABA and Typex to a common system, the CCM, which was later found weaker than either.

=== purple | Purple (Type B) | 11 | machines
@concept
Japan’s diplomatic cipher machine from 1939. It used telephone stepping switches rather than rotors, and it split the alphabet into two groups: six letters and twenty.
@why
An earlier machine, *Red*, enciphered vowels as vowels to satisfy telegraph rules on pronounceable words. The new design kept a six-and-twenty division, now with any letters as the six. An old habit survived as a fatal structure.
@how
A plugboard assigns the letters. The *sixes* pass one 25-position switch that steps every letter. The *twenties* pass three switches in series, S, M and L, which step like an odometer in an order set by the key.

$$c = \begin{cases}\sigma_t(p) & p \in \text{sixes}\\ L_l M_m S_s(p) & p \in \text{twenties}\end{cases}$$

The sixes have a period of just 25.
@watch
The structure is right; the wiring is illustrative.
{{purple}}
@try
Encipher a run of one letter from the sixes and one from the twenties. Compare how soon each repeats.
@break
A US Army team under William Friedman and Frank Rowlett never saw the machine. They solved the sixes first, from frequency. For the twenties they collected cribs, as formal diplomatic notes were often published. On 20 September 1940 **Genevieve Grotjan** saw the cyclic pattern in the worksheets that the theory predicted. Leo Rosen had realised that telephone switches would produce exactly that, and the team built a working copy.
@world
The intelligence was called **Magic**. It did not predict Pearl Harbor, since diplomats had not been told of it. It did provide Ambassador Ōshima’s detailed reports from Berlin, including a description of the Normandy defences.
@test
? What structural weakness did Purple inherit from Red?
+ The alphabet split into six and twenty letters
- A reflector
- A fixed plugboard
! The six could be attacked separately.
? What did Genevieve Grotjan find?
+ The repeating pattern that showed how the twenties were enciphered
- A captured machine
- The Japanese codebook
! It opened the system.
@mission
The sixes’ switch has 25 positions and moves once per letter. After how many letters does its pattern repeat?
%% answer | 25 | Number of letters
@further
- The recovered fragments of an actual Purple machine from the Berlin embassy are in the National Cryptologic Museum, Maryland. Archive: [[purple-story]].

=== hagelin | Hagelin machines | 10 | machines,polyalphabetic
@concept
Small, purely mechanical machines by the Swede Boris Hagelin. The M-209, the size of a lunchbox, was carried by American units throughout the war. It needs no electricity.
@why
A front-line unit needs something light, sturdy and good for a day or two. About 140,000 were made, and the royalties made Hagelin the first cryptographic millionaire.
@how
Six pinwheels with 26, 25, 23, 21, 19 and 17 positions turn one step per letter. Those numbers have no common factor, so the period is

$$26\cdot25\cdot23\cdot21\cdot19\cdot17 = 101{,}405{,}850$$

Pins on the wheels are set active or not. A drum of 27 bars turns once; each active wheel pushes the bars whose lugs meet it. The number of bars pushed is the shift $k$:

$$c \equiv 25 + k - p \pmod{26}$$

This is a Beaufort alphabet, so the same setting deciphers.
@watch
{{hagelin}}
@try
Set the message to AAAAAAAAAA. The output shows the key directly.
@break
The numbers $k$ are not uniform: 0 to 27 from sums of lug counts. If two messages use the same settings (a *depth*), the difference removes the key, the texts can be separated, and the resulting key stream yields pins and lugs. German units read M-209 traffic in Italy, often within hours, which was sometimes soon enough to matter.
@world
In 2020 it was confirmed that Hagelin’s later company, Crypto AG of Switzerland, had been secretly owned by the CIA and West German intelligence from 1970. It sold weakened machines to over a hundred countries. The operation was called *Rubikon*: “the intelligence coup of the century”, in the words of the CIA’s own history.
@test
? Why do the wheels have 26, 25, 23, 21, 19 and 17 positions?
+ With no common factor, the joint period is as long as possible
- They fit the case
- They match the alphabet
! The product, over 100 million.
? What was the danger of sending two messages at the same setting?
+ The key cancels when they are compared
- The machine would jam
- The period doubles
! A depth of two, as with the one-time pad.
@mission
Machine set to key FIELD. Enter it in the simulator as the pin and lug set.
%% hagelin key=FIELD | MOVE UP AT FIRST LIGHT | The same setting deciphers: paste the ciphertext as the message.
@further
- Modern lesson of Crypto AG: a system can follow every textbook and still be compromised by its maker. Hence open standards.

=== other-rotors | Other rotor machines | 8 | machines
@concept
Enigma was one of a family. Most powers built a rotor machine, and the differences show what each had learned.
@why
A design that works is copied, and its faults are copied with it unless somebody has been on the attacking side.
@how
| Machine | Country | Notable feature |
| Hebern (1917 on) | USA | First American rotor machine; broken by Friedman |
| Typex (1937) | Britain | Enigma derivative; five rotors, two static, several notches |
| Enigma G, K, T | Germany, Swiss, Japan | Commercial and export versions, no plugboard |
| NEMA (1940s) | Switzerland | Ten wheels with irregular movement |
| KL-7 (1952) | USA, NATO | Eight rotors, irregular stepping, *re-entry* |
| M-125 Fialka (1956) | USSR | Ten rotors, neighbours turn opposite ways, punch-card key |

**Re-entry** sends some output contacts back into the input, so a letter may pass through the rotors several times. **Fialka** has a clever reflector with one position that *does* let a letter encrypt to itself, curing Enigma’s disease.
@watch
{{rotor}}
@try
Set the full simulator to M4 with rotor Beta at A and reflector B-thin: it then behaves as a three-rotor Enigma, so that ships could talk to shore.
{{enigma:full}}
@break
The KL-7 fell to treason, not to mathematics: John Walker, a US Navy warrant officer, sold key lists to the Soviet Union from 1967 to 1985. No cipher survives its keys being sold.
@world
At the end of the war the British kept Ultra secret partly because other countries were using captured Enigmas. Rotor machines retired in the 1980s, when electronics became cheap.
@test
? How did the Fialka avoid Enigma’s “never itself” flaw?
+ Its reflector allowed a letter to map to itself
- It had no rotors
- It used numbers
! A special circuit in the reflector.
? What finally compromised the KL-7?
+ Stolen key lists
- A mathematical attack
- A power cut
! Procedure and people.
@mission
Which British machine, derived from Enigma, was used by the RAF from 1937?
%% answer | TYPEX;TYPE X | Name of the machine
@further
- Next come systems that hide the message itself: [[steg-vs-crypto]].
`);
