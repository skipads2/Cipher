CA.module({ n: 'IX', id: 'm9', title: 'Quantum cryptography and what comes next', blurb: 'Qubits, BB84, Shor, Grover and the new post-quantum standards, with a sober look at what machines can do now.', intro: 'Two different subjects share the word *quantum*. **Quantum cryptography** uses quantum physics to protect. **Post-quantum cryptography** uses ordinary computers to protect against quantum attackers. The simulations here run on your computer and calculate the quantum mechanics exactly for a few qubits. The state of the field is given as of December 2026.' }, String.raw`
=== qubits | Qubits, superposition and measurement | 11 | quantum
@concept
A bit is 0 or 1. A qubit is a *direction*, a mixture of both, that shows 0 or 1 only when you look, and is changed by the looking.
@why
Two facts from this lesson carry the whole module. A qubit cannot be read without disturbing it: that makes secure key exchange possible. And many qubits together compute with waves that can cancel: that threatens RSA.
@how
You know vectors and waves from engineering. A qubit is a unit vector:

$$|\psi\rangle=\alpha|0\rangle+\beta|1\rangle,\qquad|\alpha|^2+|\beta|^2=1$$

**Measurement** gives 0 with probability $|\alpha|^2$, 1 with $|\beta|^2$. Afterwards the state *is* what you saw. Amplitudes may be negative, probabilities may not, and that is where the difference from a coin lies.

**Hadamard gate** $H$: $|0\rangle\to\frac{|0\rangle+|1\rangle}{\sqrt2}$, $\;|1\rangle\to\frac{|0\rangle-|1\rangle}{\sqrt2}$.

**Worked example.** $H$ once on $|0\rangle$: 50/50. $H$ twice: the two paths to 1 have amplitudes $+\frac12$ and $-\frac12$ and *cancel*. The result is certainly 0. A coin tossed twice does not return to heads for certain. This is **interference**.

$n$ qubits have $2^n$ amplitudes. But measuring gives only $n$ bits.
@watch
{{qubit}}
@try
{{interfere}}
@break
The most common mistake: *a quantum computer tries all answers at once*. It is true that it can form a superposition of all inputs. But measuring yields **one random** result. The art is to arrange interference so that wrong answers cancel. That succeeds only for a few problems with the right structure.

**No-cloning**: an unknown qubit cannot be copied. An eavesdropper cannot keep a copy and pass on the original.
@world
Physically, a qubit is a superconducting loop at 0.01 kelvin, a single trapped ion, a neutral atom or a photon’s polarisation.
@test
? A qubit has amplitude 0.6 for |0⟩ and 0.8 for |1⟩. Probability of measuring 1, in percent?
= 64
! 0.8² = 0.64.
? What happens with two Hadamard gates in a row on |0⟩?
+ The result is 0 with certainty
- 50/50
- The result is 1
! The amplitudes for 1 cancel.
? Can you copy an unknown qubit?
+ No
- Yes
- Only with a large computer
! The no-cloning theorem.
@mission
How many amplitudes describe 10 qubits?
%% answer | 1024 | A number
@further
- Interactive view of a single qubit: the *Bloch sphere*. Real amplitudes, as here, are one circle on it.

=== entanglement | Entanglement | 9 | quantum
@concept
Two particles can share *one* state. Each on its own gives pure chance, yet their results agree, whatever the distance.
@why
Entanglement makes keys possible that arise at both ends at once, and quantum computers without it could be simulated by ordinary ones.
@how
The Bell state:

$$|\Phi^+\rangle=\frac{|00\rangle+|11\rangle}{\sqrt2}$$

Measure one: 0 or 1, each 50%. The other is then certainly the same. It cannot be written as *state of A* times *state of B*.

**Could they have agreed in advance?** No, and it is testable. John Bell (1964) showed that any prearranged instructions satisfy an inequality. In the CHSH form: $|S|\le2$. Quantum mechanics predicts, and experiments find, up to $2\sqrt2\approx2.83$.

**No faster-than-light messages.** Each side sees only chance. The agreement becomes visible only when both compare by ordinary means.
@watch
{{entangle}}
@try
Set equal angles, then angles 45° and 90° apart, and watch the agreement.
@break
“Entanglement transmits information instantly” is false. What it does provide is *shared chance*: exactly what is needed for a one-time pad. And if someone has listened in, $S$ falls below $2\sqrt2$. In Artur Ekert’s protocol **E91** (1991) the Bell test itself is the burglar alarm.
@world
Alain Aspect, John Clauser and Anton Zeilinger received the 2022 Nobel Prize in Physics for these experiments. In 2017 the Chinese satellite *Micius* distributed entangled photons between stations 1,200 km apart.
@test
? Can a message be sent by entanglement alone?
+ No, each side sees only random results
- Yes, instantly
- Yes, but only short ones
! The no-signalling principle.
? What is the greatest CHSH value for prearranged results?
= 2
! Quantum: 2.83.
@mission
An entangled pair in the state above is measured in the same basis. Alice sees 1. What does Bob see?
%% answer | 1 | A digit
@further
- *Device-independent* key distribution uses the Bell test to trust even devices from an enemy manufacturer. First demonstrated in 2022, still slow.

=== bb84 | BB84 | 12 | quantum,protocols
@concept
Send a key as single photons. Anyone who listens has to measure, and measuring leaves traces. You discover the eavesdropper *before* you use the key.
@why
All public-key methods rest on assumptions about difficulty. Charles Bennett and Gilles Brassard asked in 1984 whether a key can be protected by a law of nature instead. The idea came from Stephen Wiesner’s unforgeable *quantum money*, written around 1970 and published only in 1983.
@how
Two bases: + (0°/90°) and × (45°/135°). Each has a photon for 0 and one for 1. Whoever measures in the wrong basis gets *pure chance*, and destroys the original information.

1. Alice sends random bits, each in a randomly chosen basis.
2. Bob measures each in his own randomly chosen basis.
3. Publicly, both compare the **bases**, not the bits. Where they differ (about half), they discard. This is *sifting*.
4. They compare a sample of the bits and discard it.
5. They correct errors and shorten the key (*privacy amplification*).

**What does Eve cause?** She guesses the wrong basis half the time. Then Bob’s bit is random and wrong half the time: $\frac12\cdot\frac12=25\%$ errors. After comparing $n$ bits, the probability of not having noticed her is $(3/4)^n$. For 50: about 1 in 1.8 million.
@watch
{{bb84}}
@try
Run it without Eve, then with. Increase the number of photons until detection is virtually certain.
@break
**Man in the middle**: BB84 does not show *who* Bob is. The classical channel has to be authenticated, for which both already need a short shared secret (or signatures). QKD really means *quantum key expansion*.

Above about 11% errors no secure key can be extracted: stop.
@world
The first experiment, in 1989, spanned 32 centimetres. Its power supply hummed differently depending on the photon’s polarisation: secure, the inventors joked, against any eavesdropper who happened to be deaf.
@test
? What error rate does an eavesdropper cause who measures every photon, in percent?
= 25
! Half the bases wrong × half the results wrong.
? What do Alice and Bob compare publicly in the sifting step?
+ Only the bases
- All the bits
- The key
! Bits for matching bases stay secret.
? What does BB84 require in addition?
+ An authenticated classical channel
- A quantum computer
- A secret algorithm
! Otherwise Mallory stands in the middle.
@mission
Alice’s bases: + × × + + ×. Bob’s: + + × × + ×. How many bits remain after sifting?
%% answer | 4 | A number
@further
- From theory to equipment: [[qkd]].

=== qkd | Quantum key distribution in practice | 9 | quantum,protocols
@concept
QKD devices exist and can be bought. They are secure in theory. In practice they are apparatus, and apparatus has doors.
@why
Between the theorem *nobody can listen* and the box in the rack lie lasers, detectors and people. Understanding this gap is a lesson for the whole of cryptography.
@how
**Limits in practice:**

- *Distance*: glass absorbs. After 100 km about 1% of the photons remain, after 200 km 0.01%. Copying to amplify is forbidden by no-cloning. Records with special methods reach about 1,000 km of fibre, at tiny rates.
- *Trusted nodes*: long networks pass the key through stations where it is present *in the clear*.
- *Rate*: kilobits to megabits a second. So the key is usually used for AES, not for a one-time pad.

**Decoy states** (2003 to 2005): real lasers sometimes send two photons at once, and Eve could keep one. Alice therefore varies the brightness at random; a splitting attack becomes visible in the statistics.
@watch
{{qhack}}
@try
Try each attack and the matching countermeasure.
@break
**Quantum hacking**, always against the *device*:

| Attack | Idea |
| Photon number splitting | Skim off one of two photons |
| Detector blinding (2010) | Bright light makes the detector do what Eve wants; shown against commercial devices |
| Trojan horse | Shine light in and read the setting from the reflection |
| Time shift | Use differences between detectors |

*Measurement-device-independent* QKD (2012) removes the detectors from the trusted part altogether.

**The view of the authorities.** The NSA, Britain’s NCSC, Germany’s BSI and France’s ANSSI do not recommend QKD for general use at present and give priority to post-quantum cryptography: QKD needs special hardware, does not authenticate, and does not fit into existing networks.
@world
China has a backbone from Beijing to Shanghai of about 2,000 km with 32 trusted nodes. In Geneva QKD has protected the transmission of election results since 2007.
@test
? Why can light in fibre not simply be amplified for QKD?
+ Amplifying would mean copying, which quantum mechanics forbids
- It would be too expensive
- Glass does not permit it
! No-cloning.
? Where do real QKD attacks strike?
+ The devices, not the laws of physics
- The laws of physics
- AES
! Implementation.
@mission
Fibre loses 0.2 dB per km. What percentage of photons is left after 100 km? (20 dB.)
%% answer | 1 | Percent
@further
- *Quantum repeaters* with entanglement swapping would solve the distance problem. They are the subject of current research.

=== shor | Shor’s algorithm | 13 | quantum,public key
@concept
On a large quantum computer, factoring and discrete logarithms become easy. RSA, Diffie–Hellman and elliptic curves would all fall, together.
@why
Peter Shor published it in 1994. Until then quantum computers were a curiosity for physicists. Since then they have been a matter of national security.
@how
Factoring is turned into *finding a period*. Take $a$ coprime to $n$. The powers $a^1,a^2,a^3,\dots\bmod n$ repeat with period $r$. If $r$ is even and $a^{r/2}\not\equiv-1$:

$$a^r-1=(a^{r/2}-1)(a^{r/2}+1)\equiv0\pmod n$$

so $\gcd(a^{r/2}\pm1,\,n)$ gives factors.

**Worked example.** $n=15,\ a=7$: powers 7, 4, 13, 1: $r=4$. $7^2=49\equiv4$. $\gcd(3,15)=3$ and $\gcd(5,15)=5$ ✓.

All of this is ordinary mathematics. The only hard step is finding $r$: up to $n$ steps in the ordinary way. The quantum computer does it like this:

1. Superposition of all exponents $x$.
2. Calculate $a^x\bmod n$: the amplitudes now have a hidden period.
3. **Quantum Fourier transform**: as in signal processing, periodic becomes *peaks*. All else cancels.
4. Measure: a multiple of $1/r$ (approximately). A continued fraction gives $r$.
@watch
{{shor}}
@try
Try $n=21$ and $n=35$ with different $a$. Sometimes it fails (odd $r$); then take another $a$.
@break
**What has been factored?** 15 and 21, honestly, and only with simplifications. Larger numbers in headlines used tricks that presuppose the answer, or numbers with a special form.

**What would be needed?** RSA-2048 needs over a thousand *logical* qubits and billions of operations. Real qubits make errors, so each logical one consists of many physical ones. Published *estimates* for RSA-2048:

| Year | Physical qubits | Time |
| 2019, Gidney and Ekerå | 20 million | 8 hours |
| 2025, Gidney | under 1 million | under a week |
| 2026, several groups | about 10,000 to 100,000, under more optimistic assumptions | days to much longer |

These are calculations on paper for machines that do not exist. But note the direction. *No quantum computer has broken RSA-2048 or a 256-bit curve.*
@world
Elliptic curves would fall *earlier* than RSA, because their keys are shorter. Estimates from 2026 name fewer than 500,000 physical qubits for 256-bit curves.
@test
? Into which problem does Shor convert factoring?
+ Finding a period
- Sorting
- Searching a list
! The period of a^x mod n.
? n = 15, a = 7. What is the period?
= 4
! 7, 4, 13, 1.
? What is the role of the quantum Fourier transform?
+ It turns the hidden period into peaks
- It tries all factors
- It corrects errors
! Interference.
@mission
$n=21$, $a=2$: the period is 6. $2^3=8$. Calculate $\gcd(8-1,21)$.
%% answer | 7 | A factor
@further
- What it *cannot* do: break AES or hashes. For those: [[grover]].

=== grover | Grover’s algorithm | 9 | quantum
@concept
Search an unsorted list of $N$ entries in about $\sqrt N$ steps. A real gain, but not a dramatic one: it halves the *effective* length of a symmetric key.
@why
Lov Grover, 1996. It applies to *every* search: keys, passwords, hash preimages. So it is the general threat to symmetric cryptography, and it is manageable.
@how
Begin with all $N$ amplitudes equal. Repeat:

1. **Mark**: flip the sign of the amplitude of the correct entry.
2. **Reflect** all amplitudes about their mean.

Each pass adds about $2/\sqrt N$ to the correct amplitude. After

$$k\approx\frac{\pi}{4}\sqrt N$$

passes it is almost 1. Go on, and it *falls* again! Geometrically, it is a rotation in a plane.

**Worked example.** $N=4$: one pass gives certainty. $N=1{,}000{,}000$: 785 passes rather than 500,000 on average.
@watch
{{grover}}
@try
Go past the optimum and watch the probability fall.
@break
**Why AES-128 is not in immediate danger.** $2^{64}$ passes *one after another*: at a million AES evaluations a second that takes some 600,000 years. Parallelising helps badly: 100 machines are only 10 times as fast. NIST therefore counts even AES-128 as a security level for post-quantum algorithms. Whoever wants a margin takes AES-256.

It has been *proved* that no quantum algorithm searches faster without additional structure. There is no exponential miracle here.
@world
Practical consequence: keep SHA-256 and AES, preferably with 256-bit keys. Replace RSA and curves. That is the whole difference between Grover and Shor.
@test
? By how much does Grover reduce the search of 2^128 keys?
+ To about 2^64 steps
- To 128 steps
- To about 2^127 steps
! Square root.
? What happens after too many passes?
+ The probability of success falls again
- It stays at 100%
- The computer crashes
! It is a rotation.
@mission
How many bits of security against Grover has AES-256?
%% answer | 128 | Bits
@further
- [[post-quantum]] shows what has to be replaced.

=== quantum-today | What quantum computers can and cannot do | 9 | quantum
@concept
Between hype and dismissal lies a sober table. This lesson separates *demonstrated*, *expected* and *false*.
@why
Security decisions require exact claims. Whoever believes that everything is broken already acts as wrongly as someone who believes that it will never happen.
@how
**Demonstrated (as of December 2026):**

- Processors with hundreds to a few thousand *physical* qubits.
- Error correction that gets *better* with size (Google’s *Willow*, December 2024), with single logical qubits; other groups have shown dozens of error-detected or corrected logical qubits.
- Artificial sampling tasks beyond ordinary computers.
- Factoring of very small numbers.

**Not demonstrated:**

- Breaking any key in real use.
- Thousands of logical qubits over billions of operations, as Shor would need.

**Fundamentally false:**

- *They try all solutions at once and take the right one.*
- *They are faster at everything.* For most tasks there is no advantage.
- *They break all encryption.* Symmetric ciphers and hashes survive with longer keys; the one-time pad is not touched at all.
@watch
{{mosca}}
@try
Set how long your data must remain secret, how long a changeover takes and when you expect a large machine. Which of the three is most uncertain?
@break
**How to read headlines.** Ask four questions: *physical* or *logical* qubits? Real or simulated? How large was the number, and was the answer built in? Is it a measurement or an estimate? Reports of 2024 that “Chinese researchers broke military encryption” concerned 22-bit numbers, which a pocket calculator factors.
@world
Forecasts by experts vary between *this decade* and *not before 2050*. For planning, the exact year does not matter: the changeover takes longer than the uncertainty permits you to wait.
@test
? Which would a large quantum computer break?
+ RSA-2048
- AES-256
- A one-time pad
! Only public-key methods based on factoring and discrete logarithms.
? What is the difference between physical and logical qubits?
+ A logical qubit consists of many physical ones, with error correction
- None
- Logical qubits are simulated
! The ratio decides the size of the machine.
@mission
True or false: a real quantum computer has already broken an RSA-2048 key.
%% answer | FALSE;F;NO | One word
@further
- Follow the criterion *CRQC*: cryptographically relevant quantum computer.

=== post-quantum | Post-quantum cryptography | 10 | quantum,post-quantum
@concept
New public-key methods for *ordinary* computers, based on problems for which no quick quantum algorithm is known either.
@why
Shor breaks factoring and discrete logarithms, because both hide a *period*. One needs hard problems without such a structure. Several have been known for decades; their keys were just too large to be popular.
@how
| Family | Hard problem | Examples | Character |
| **Lattices** | Short vectors in many dimensions | ML-KEM, ML-DSA, FN-DSA | Fast, medium sizes |
| **Hashes** | Inverting a hash | SLH-DSA, XMSS, LMS | Most conservative; large signatures |
| **Codes** | Decoding a random code | Classic McEliece, HQC | Studied since 1978; huge keys or medium |
| **Multivariate** | Systems of quadratic equations | UOV, MAYO | Short signatures; several broken |
| **Isogenies** | Paths between curves | SQIsign | Small; SIKE broken in 2022 |

They are never *proved* secure either. As ever, the measure is how long the best people have failed.
@watch
Compare the sizes in bytes. This is the price.
{{sizes}}
@try
{{lwe}}
@break
**Two warnings from NIST’s competition:**

- **Rainbow** (multivariate, a finalist): broken in February 2022 *in a weekend on a laptop* by Ward Beullens.
- **SIKE** (isogenies, still in the race): broken in July 2022 by Wouter Castryck and Thomas Decru, in about an hour on a single core, with mathematics from 1997.

So the cautious approach is **hybrid**: X25519 *and* ML-KEM. An attacker must break both.
@world
Signal switched in 2023 and Apple’s iMessage in 2024. Chrome and Firefox use X25519MLKEM768 by default. You have probably used it today without noticing it.
@test
? On what kind of computer does post-quantum cryptography run?
+ An ordinary one
- A quantum computer
- Only on special photon hardware
! It protects *against* quantum computers.
? Why hybrid?
+ The connection is secure as long as one of the two methods holds
- It is faster
- To save bytes
! Insurance against surprises such as SIKE.
@mission
Which isogeny-based candidate was broken in July 2022?
%% answer | SIKE;SIDH | Four letters
@further
- [[lattices]], [[hash-signatures]], [[code-based]], [[nist-pqc]].

=== lattices | Lattices and learning with errors | 12 | quantum,post-quantum,algebra
@concept
A lattice is a regular grid of points. In two dimensions you see the nearest point at once. In 500 dimensions, with a skewed description of the grid, nobody knows a quick way.
@why
It is the most important basis for the new standards: quick, versatile, and with a remarkable theoretical support. Miklós Ajtai (1996) and Oded Regev (2005) showed that *random* instances are as hard as the *worst* cases of certain lattice problems.
@how
**The grid.** All whole-number combinations of basis vectors. The same grid has *good* bases (short, nearly perpendicular) and *bad* ones (long, almost parallel). With the good one, finding the nearest point is easy. It serves as the private key.

**Learning with errors (LWE).** $As=b$ is solved by Gaussian elimination. Add a little noise:

$$b=As+e\pmod q$$

and elimination *amplifies* the errors until nothing can be recognised. The method that breaks [[hill]] fails.

**Encrypting one bit** (Regev):

- Public $(A,b)$, private $s$.
- Choose a random selection of rows, add them: $u=\sum a_i$, $v=\sum b_i+\text{bit}\cdot\lfloor q/2\rfloor$.
- Decrypt: $v-\langle u,s\rangle=\text{small error}+\text{bit}\cdot q/2$. Near 0: 0. Near $q/2$: 1.

**ML-KEM** uses polynomials with 256 coefficients modulo 3329 in place of single numbers, so that keys shrink from megabytes to about 1 KB.
@watch
{{lattice}}
@try
Set the noise to zero and watch the secret fall. Then turn it up until *decryption* fails as well.
{{lwe}}
@break
Attack: **lattice reduction** (LLL 1982, BKZ). It gradually turns a bad basis into a better one. In few dimensions it is devastating: it broke the knapsack system and poorly chosen RSA. The cost rises exponentially with the dimension. The effort for ML-KEM-768 is estimated to be similar to that of AES-192.

A scare: in April 2024 Yilei Chen published a quantum algorithm against LWE. Eight days later an error was found in it. This is how confidence is built: by such examination.
@world
Lattices also make possible what no other method can: *fully homomorphic encryption*, calculating with encrypted data.
@test
? What makes LWE hard?
+ The small error in every equation
- The size of q
- The secret algorithm
! Without it, Gauss solves the system.
? What is the private key in the picture of the lattice?
+ A good basis with short vectors
- A bad basis
- The origin
! Everyone else sees only the bad one.
@mission
$q=97$. After subtracting, $v-\langle u,s\rangle=46$. Which bit was sent?
%% answer | 1 | 0 or 1
@further
- 48 is about $q/2$; 46 is near it. The error was −2.

=== hash-signatures | Signatures made of hashes | 11 | quantum,post-quantum,hashing
@concept
You can sign using nothing but a hash function. No number theory, no lattices. If hashing holds, the signature holds.
@why
Every other public-key method depends on a mathematical structure that someone might see through. Hash functions are needed anyway. It is the most conservative choice there is.
@how
**Lamport, 1979.** To sign one bit: choose two secret random numbers $x_0,x_1$ and publish $H(x_0),H(x_1)$. To sign the bit $b$, reveal $x_b$. Anyone can hash it and check.

For a 256-bit hash: 256 pairs. The signature reveals one of each pair: 256 × 32 bytes = 8 KB.

**Only once!** Two signatures reveal both halves in many places, and forgery becomes possible.

**Merkle, 1979:** combine many one-time keys. Hash them in pairs up to a single root. The **root** is the public key. A signature contains the one-time signature and the path to the root: $\log_2N$ hashes.

**SLH-DSA** (SPHINCS+) builds a tree of trees so vast that a leaf can be chosen at random. So it need *remember* nothing.
@watch
{{lamport}}
@try
{{merkle}}
@break
XMSS and LMS are smaller but have a **state**: the signer has to remember which leaf was used. Restore an old backup and a leaf is used twice: broken. SLH-DSA avoids this, for signatures of 8 to 50 KB.
@world
Suited to what is rarely signed and must hold for a long time: firmware and root certificates. Merkle trees themselves are everywhere: Git, Bitcoin, Certificate Transparency.
@test
? What happens if you use a Lamport key twice?
+ Both secrets are revealed in many places, and forging becomes possible
- Nothing
- The signature becomes shorter
! One-time.
? How many hashes does the path in a Merkle tree with 1,024 leaves contain?
= 10
! log₂ 1024.
@mission
A Lamport signature for a 256-bit hash with 32-byte secrets: how many bytes?
%% answer | 8192;8,192 | Bytes
@further
- *Winternitz* chains shorten the signature by hashing several times rather than using pairs.

=== code-based | Codes that correct errors | 9 | quantum,post-quantum
@concept
Error-correcting codes repair damaged data. Turn the idea round: *damage the message on purpose*, in such a way that only the owner of the secret code can repair it.
@why
Robert McEliece proposed it in 1978, one year after RSA. It is one of the oldest public-key systems, and is essentially unbroken. It was ignored because of its keys of hundreds of kilobytes.
@how
**The Hamming (7,4) code**: 4 data bits, 3 check bits. Each check bit covers a different group. If one bit flips, the pattern of failed checks gives its *position in binary*.

**McEliece:**

- Private: a code with a quick decoding method (Goppa code).
- Public: the same code, scrambled by matrices so that it looks random.
- Encrypt: encode the message and flip $t$ bits at random.
- Decrypt: unscramble and correct.

An attacker sees a random linear code with errors. Decoding that is NP-hard in general, and the best attacks have hardly improved in 45 years.
@watch
{{codes}}
@try
Flip one bit and see it corrected. Flip two and see it corrected *wrongly*.
@break
Early variants with other, more structured codes to shrink the keys were broken in numbers. The original with Goppa codes held. Structure saves space and offers handholds. **HQC** uses structure in a cautious form: keys of a few KB.

**Timing** again: a decoder that takes longer for certain errors gives away the key.
@world
Classic McEliece: public key from 261 KB, ciphertext only 96 bytes. In March 2025 NIST chose HQC as a second method for key exchange, as insurance in case lattices disappoint.
@test
? What does the sender in McEliece do deliberately?
+ Flips some bits
- Deletes the message
- Encrypts twice
! Only the owner can correct them.
? How many errors can Hamming (7,4) correct?
= 1
! Per block of seven bits.
@mission
In Hamming (7,4), the checks for positions 4 and 1 fail, that for 2 holds. Which position is wrong?
%% answer | 5 | 4 + 1
@further
- Another code hides in every QR code: tear off a corner and it can still be read.

=== nist-pqc | The NIST standards | 9 | quantum,post-quantum
@concept
In an open competition from 2016, 69 accepted submissions became a handful of standards. Since August 2024 the first three have been final.
@why
A changeover on the internet needs *one* agreed set. As with AES, the procedure was public: worldwide submissions and years of attacks.
@how
| Standard | Name | Purpose | Based on | Status, Dec 2026 |
| FIPS 203 | **ML-KEM** (Kyber) | Key exchange | Lattice | final, Aug 2024 |
| FIPS 204 | **ML-DSA** (Dilithium) | Signature | Lattice | final, Aug 2024 |
| FIPS 205 | **SLH-DSA** (SPHINCS+) | Signature | Hash | final, Aug 2024 |
| FIPS 206 | **FN-DSA** (Falcon) | Signature, short | Lattice | in preparation |
| – | **HQC** | Key exchange, reserve | Code | chosen Mar 2025, in preparation |

**Sizes in bytes:**

| | Public key | Ciphertext or signature |
| X25519 | 32 | 32 |
| ML-KEM-768 | 1,184 | 1,088 |
| Ed25519 | 32 | 64 |
| ML-DSA-65 | 1,952 | 3,309 |
| SLH-DSA-128s | 32 | 7,856 |

A **KEM** differs from Diffie–Hellman: one side *encapsulates* a random key for the other’s public key. The result is the same, a shared secret.

A further round looks for additional signature methods that do not rest on lattices.
@watch
{{sizes}}
@try
Compare the total for a TLS connection: one key exchange, and two or three signatures with their keys.
@break
“Final” does not mean “beyond attack”. *KyberSlash* (2023) measured the time of a division in several implementations and recovered keys. The standard was not affected, but the programs were. Every standard needs careful implementation.
@world
The US target is that federal systems have changed over by 2035. A NIST draft of November 2024 proposes to deprecate RSA-2048 and 256-bit curves after 2030 and to disallow them after 2035. Similar timetables exist in the EU, Britain and Australia.
@test
? Which standard is for key exchange?
+ ML-KEM
- ML-DSA
- SLH-DSA
! KEM: key encapsulation mechanism.
? Which final standard does not rest on lattices?
+ SLH-DSA
- ML-KEM
- ML-DSA
! Only hashes.
@mission
Which number has the standard for ML-KEM? FIPS …
%% answer | 203 | A number
@further
- The names “ML” stand for *module lattice*, not for machine learning.

=== threats | Harvest now, decrypt later | 10 | quantum,post-quantum
@concept
The threat does not begin on the day of the quantum computer. It has begun: whoever records today can read later.
@why
A diplomatic cable, a patient’s file, a construction plan: many secrets must hold for decades. If the machine comes in 15 years and the secret must last 25, it is already too late today.
@how
**Mosca’s inequality.** Let

- $x$: how many years must the data stay secret?
- $y$: how many years does the changeover take?
- $z$: how many years until a sufficiently large machine?

$$x+y>z\quad\Rightarrow\quad\text{you have a problem}$$

**Worked example.** $x=20,\ y=8,\ z=15$: $28>15$. Everything from the coming years will be readable for 13 years too long.

**Two different urgencies:**

- *Encryption*: urgent, because of recording.
- *Signatures*: later, because nobody can forge in the past. **But** firmware keys burnt into devices with a life of 20 years count now.

**What to do:** 1. take stock: where is which cryptography? 2. protect data with a long life first; 3. hybrid key exchange; 4. build in *crypto-agility*: algorithms have to be exchangeable.
@watch
{{mosca}}
@try
Enter values for: a hospital, a credit card number, a state secret.
@break
Do not forget the other futures. Quantum computers are *one* risk. In the same period far more data will be lost through stolen passwords, unpatched software and deceived people. A perfect post-quantum system with the password *summer2026* does not help.

Further directions: better classical algorithms, AI-assisted search for errors in implementations, side channels, and laws that demand back doors.
@world
Historical example: [[venona|Venona]]. Soviet messages of the 1940s were recorded and stored, and read over a period of nearly four decades. *Harvest now, decrypt later* was invented long before the quantum computer.
@test
? x = 10, y = 5, z = 12. Must you act?
+ Yes: 15 > 12
- No
! Mosca’s inequality.
? Why is key exchange more urgent than signatures?
+ Recorded traffic can be decrypted later, but past signatures cannot be forged retroactively
- Signatures are unimportant
- Key exchange is slower
! Harvest now, decrypt later.
@mission
$x=25$ years, $y=7$ years, $z=20$ years. By how many years is the sum too large?
%% answer | 12 | Years
@further
- You have reached the end of the nine modules. The [[campaign|campaign]], the [[escape|escape room]] and the [[exam|final exam]] are waiting.
`);
