CA.module({ n: 'VIII', id: 'm8', title: 'Modern cryptography', blurb: 'AES, RSA, elliptic curves, hashes, certificates and TLS: what actually protects you today.', intro: 'The algorithms here are real and tested against standard vectors, but written to be read. The number-theory demonstrations use tiny numbers and are **not secure**. For anything that matters, use a maintained library.' }, String.raw`
=== block-stream | Block and stream ciphers | 9 | modern,block ciphers,stream ciphers
@concept
Two ways to build a modern symmetric cipher. A **block cipher** is a keyed scrambler for fixed-size pieces (usually 16 bytes). A **stream cipher** produces a long run of random-looking bytes that you XOR with the message.
@why
The one-time pad is perfect and unaffordable. Both designs try to give nearly the same effect with a short key: one imitates a gigantic random codebook, the other an endless random pad.
@how
| | Block | Stream |
| Idea | $C=E_K(P)$ on 128 bits | $C=P\oplus \text{keystream}(K,\text{nonce})$ |
| Ancestor | Codebook, Playfair | Vernam, Lorenz |
| Examples | AES, DES | ChaCha20, RC4 (broken) |
| One-bit error damages | A whole block | One bit |
| Danger | Used alone, equal blocks show | A repeated nonce is fatal |

A block cipher with a 128-bit block is a permutation of $2^{128}$ values. The key picks one. Shannon’s recipe is **confusion** and **diffusion** in rounds.

The border is thin: a block cipher that encrypts a counter *is* a stream cipher. See [[modes]].
@watch
Change one bit and count how many output bits change. Half is ideal.
{{avalanche:aes}}
@try
{{chacha}}
@break
“Half the bits change” is the **avalanche effect**. Classical ciphers have almost none: change one letter in Vigenère and one letter changes. A structure with no avalanche can be solved part by part.
{{avalanche:vig}}
@world
In your phone, AES runs in special circuits at several gigabytes per second. Phones without such circuits use ChaCha20, which needs only addition, rotation and XOR.
@test
? A stream cipher is most like…
+ A one-time pad with a computed key
- A codebook
- A transposition
! It approximates the pad.
? In a good block cipher, changing one input bit changes about…
+ Half of the output bits
- One output bit
- All output bits
! The avalanche effect.
@mission
Plaintext byte ‹01001000› (H), keystream ‹10101010›. What is the ciphertext byte?
%% answer | 11100010 | Eight bits
@further
- Next: the cipher that began the modern age, [[des]].

=== des | DES and Triple DES | 12 | modern,block ciphers
@concept
The Data Encryption Standard, 1977: the first cipher published in full by a government and used by everybody. 64-bit blocks, 56-bit key, 16 rounds. Its design was sound. Its key was too short.
@why
Banks needed a common standard. IBM’s *Lucifer*, by Horst Feistel’s group, was the basis. The NSA altered the S-boxes and shortened the key, without explanation. Twenty years of suspicion followed, and with it modern academic cryptanalysis.
@how
**Feistel network.** Split the block in two halves. In each round:

$$L_{i+1}=R_i, \qquad R_{i+1}=L_i\oplus F(R_i,K_i)$$

The ingenious part: to undo a round you only need to compute $F$ *forwards* again. $F$ need not be invertible at all, and decryption is the same machine with the keys in reverse order.

$F$ expands 32 bits to 48, XORs the round key, passes eight S-boxes (6 bits in, 4 out: the only non-linear part) and permutes.

**3DES**: $C=E_{K_1}(D_{K_2}(E_{K_3}(P)))$. The middle step is a *decryption* so that with $K_1=K_2=K_3$ it is ordinary DES, for compatibility. Double DES would fall to [[meet-in-middle]].
@watch
{{des}}
@try
{{avalanche:des}}
@break
- **1994**: linear cryptanalysis, $2^{43}$ known texts.
- **1998**: *Deep Crack*, 56 hours, under 250,000 dollars.
- **1999**: 22 hours, together with volunteers’ computers.

The S-boxes, it turned out, had been *strengthened* by the NSA against the differential attack that was still secret. The key, on the other hand, had been kept within reach.
@world
3DES protected cash machines and bank cards for decades. NIST disallowed it for new encryption after 2023. Its 64-bit block is another reason: see Sweet32 in [[probability]].
@test
? How is a Feistel cipher decrypted?
+ With the same structure and the round keys in reverse
- By inverting F
- With a different algorithm
! F is never inverted.
? What really ended DES?
+ Its 56-bit key
- A backdoor in the S-boxes
- Its 16 rounds
! Exhaustive search became affordable.
@mission
One Feistel round with 4-bit halves: $L=1010$, $R=0110$, $F(R,K)=0011$. What is the new right half?
%% answer | 1001 | Four bits
@further
- Successor by open competition: [[aes]].

=== aes | AES | 13 | modern,block ciphers
@concept
The Advanced Encryption Standard: a 16-byte block, arranged as a 4 × 4 square and stirred for 10, 12 or 14 rounds. It protects most of the world’s encrypted data.
@why
In 1997 NIST asked the world for a successor to DES, in public. Fifteen designs came from twelve countries; everyone attacked everyone. The winner in 2000 was *Rijndael*, by two Belgians, Joan Daemen and Vincent Rijmen.
@how
| Key | Rounds |
| 128 bits | 10 |
| 192 bits | 12 |
| 256 bits | 14 |

One round has four steps:

1. **SubBytes**: replace each byte through the S-box (confusion). [[subbytes]]
2. **ShiftRows**: rotate row $i$ left by $i$ places (diffusion). [[aes-steps]]
3. **MixColumns**: multiply each column by a matrix (diffusion). [[aes-steps]]
4. **AddRoundKey**: XOR with the round key (secrecy). [[addroundkey]]

A key is added before the first round, and the last round leaves out MixColumns. After **two** rounds every output byte depends on every input byte. Decryption uses the inverse steps in reverse order.
@watch
The state after every step, with FIPS 197’s test values.
{{aes}}
@try
{{avalanche:aes}}
@break
The best attack on full AES-128 (*biclique*, 2011) needs $2^{126.1}$ steps: a theoretical gain of a factor of about 4, no practical danger. Real failures lie elsewhere: a wrong [[modes|mode]], repeated [[nonces]], leaking [[side-channels]], keys from weak passwords.

> AES used wrongly is worse than a simple cipher used rightly, because it inspires trust.
@world
Wi-Fi (WPA2 and WPA3), disk encryption, HTTPS, messengers. In 2003 the US government approved AES with 192 or 256 bits for TOP SECRET information: the first public cipher to be so approved.
@test
? How many rounds has AES-128?
= 10
! 12 for 192, 14 for 256.
? Which step uses the secret?
+ AddRoundKey
- SubBytes
- ShiftRows
! All others are public and fixed.
? After how many rounds does each output byte depend on all input bytes?
= 2
! ShiftRows and MixColumns together.
@mission
AES-256 has a block size of how many bits? Beware of the name.
%% answer | 128 | Bits
@further
- Step by step: [[subbytes]], [[aes-steps]], [[addroundkey]].

=== subbytes | AES: SubBytes | 9 | modern,block ciphers,algebra
@concept
Each byte is replaced through one table of 256 entries. It is the *only* non-linear step in AES. Without it, the whole cipher would be a system of linear equations.
@why
A DES-type table raises suspicion: where do the numbers come from? AES’s S-box is a formula with a clear reason, so nobody needs to trust the designers.
@how
1. Take the **inverse** in $GF(2^8)$ (0 stays 0). See [[finite-fields]].
2. Apply an **affine map** to the bits, and XOR with ‹63›.

$$S(x)=A\cdot x^{-1}\oplus\text{63}$$

**Worked example.** ‹53›: the inverse is ‹CA›; the affine map gives ‹ED›. So $S(53)=\text{ED}$. And $S(00)=63$.

The inverse provides non-linearity: every difference passes with a probability of at most $4/256=2^{-6}$. The affine map destroys the simple algebra (without it, 0→0 and 1→1) and leaves no fixed point: no byte is replaced by itself.
@watch
{{aes:SubBytes}}
@try
{{gf256}}
@break
Two attacks on the *table*, not on the mathematics: a processor cache reveals which entries were used ([[timing-attacks]]), and the current reveals the output ([[side-channels]]). Hence processors have had AES instructions since 2010 that use no table in memory.
@world
Compare: DES had eight different S-boxes from a secret process; AES has one with a public recipe. The trust problem was solved by *explanation*.
@test
? What would AES be without SubBytes?
+ A linear system that algebra can solve
- Slower
- A stream cipher
! All other steps are linear.
? S(00) = ?
= 63
! Inverse of 0 is defined as 0; then XOR with 63.
@mission
$S(53)$ in hex?
%% answer | ED | Two hex digits
@further
- How S-boxes are tested: [[differential]] and [[linear]].

=== aes-steps | AES: ShiftRows and MixColumns | 10 | modern,block ciphers,algebra
@concept
Two simple moves that spread each byte’s influence. ShiftRows moves bytes between columns; MixColumns mixes within a column. Alone each is weak, together they are thorough.
@why
SubBytes treats each byte on its own. Without mixing, AES would be sixteen independent little substitutions, and could be solved by frequency analysis.
@how
**ShiftRows**: row 0 stays, row 1 moves left by 1, row 2 by 2, row 3 by 3. The four bytes of one column end up in four different columns.

**MixColumns**: each column is multiplied by

$$\begin{pmatrix}2&3&1&1\\1&2&3&1\\1&1&2&3\\3&1&1&2\end{pmatrix}$$

in $GF(2^8)$. **Worked example**: column (DB, 13, 53, 45). First byte: $2\cdot\text{DB}\oplus3\cdot13\oplus53\oplus45$. $2\cdot\text{DB}=\text{AD}$, $3\cdot13=35$. $\text{AD}\oplus35=98$, $\oplus53=\text{CB}$, $\oplus45=\text{8E}$. The whole column becomes (8E, 4D, A1, BC).

The matrix has **branch number** 5: the number of changed input bytes plus changed output bytes is always at least 5. Change one, and all four change.

One byte → after round 1, four bytes → after round 2, all sixteen.
@watch
{{aes:MixColumns}}
@try
{{aes:ShiftRows}}
@break
From the branch number follows a proof: any difference pattern over four rounds involves at least 25 active S-boxes. At best $2^{-6}$ each gives $2^{-150}$, less than $2^{-128}$. The *wide trail strategy* makes resistance to differential attacks a matter of counting.
@world
MixColumns is a [[hill]] cipher on four bytes. Lester Hill’s 1929 idea, useless on its own, now runs billions of times a second, protected by an S-box on each side.
@test
? How far does row 3 (the last) shift?
= 3
! Rows 0 to 3 shift by 0 to 3.
? What does branch number 5 guarantee?
+ One changed input byte changes all four output bytes
- Five rounds are needed
- The matrix has five rows
! 1 + 4 = 5.
@mission
$2\cdot\text{DB}$ in the AES field (hex)? Shift ‹11011011› left, then XOR with 11B.
%% answer | AD | Two hex digits
@further
- The last round leaves out MixColumns: it would add no security there and makes decryption more symmetrical.

=== addroundkey | AES: AddRoundKey and the key schedule | 8 | modern,block ciphers
@concept
XOR the state with 16 bytes of key. That is all. It is the simplest step and the only secret one. The **key schedule** stretches one key into eleven (or more) round keys.
@why
Without a key in between, the public steps could simply be calculated backwards. The outermost rounds must therefore begin and end with a key: this is called *whitening*.
@how
For AES-128 the key is four words $w_0\dots w_3$. Each further word:

$$w_i=w_{i-4}\oplus\begin{cases}\text{SubWord}(\text{RotWord}(w_{i-1}))\oplus\text{Rcon} & 4\mid i\\ w_{i-1}&\text{otherwise}\end{cases}$$

*RotWord* rotates the word by a byte, *SubWord* applies the S-box, and *Rcon* (01, 02, 04, 08…) makes the rounds different from one another. 44 words are produced, 176 bytes.

XOR is its own inverse, so this step undoes itself.
@watch
{{aes:AddRoundKey}}
@try
Use an all-zero key in the viewer. The first round key does nothing, and later ones are no longer zero. Why? (S(0) = 63 and Rcon.)
@break
The schedule is reversible: anyone who has *one* round key of AES-128 can calculate the main key. Attacks therefore always aim at the last round. For AES-256 the simple schedule permits **related-key attacks** (2009), relevant only if keys are formed in a predictable way from each other. Good protocols never do that.
@world
In 2008 the *cold boot* attack found AES keys in the memory of computers that had just been switched off: chilled chips keep their data for minutes, and the regular structure of the expanded key makes it easy to find.
@test
? How is AddRoundKey undone?
+ By XORing the same round key again
- With an inverse S-box
- It cannot be undone
! k ⊕ k = 0.
? Why does the schedule contain round constants?
+ To make the rounds different from each other
- To lengthen the key
- For speed
! Otherwise symmetries would persist.
@mission
State byte ‹3A›, key byte ‹5C›. Result in hex?
%% answer | 66 | Two hex digits
@further
- How to use a block cipher for longer messages: [[modes]].

=== modes | Modes: ECB, CBC and CTR | 12 | modern,block ciphers
@concept
AES encrypts exactly 16 bytes. A **mode of operation** says how to handle longer messages. The wrong mode makes the strongest cipher transparent.
@why
Messages are long and repeat themselves. If the same block always gives the same result, the *pattern* of the message remains visible even though no block can be read.
@how
**ECB** (electronic codebook): each block by itself, $C_i=E_K(P_i)$. Equal in, equal out. *Do not use.*

**CBC** (cipher block chaining): $C_i=E_K(P_i\oplus C_{i-1})$, with a random first block, the **IV**. Encryption is sequential. Needs padding.

**CTR** (counter): encrypt $\text{nonce}\,\|\,0,1,2,\dots$ and XOR the results with the message: $C_i=P_i\oplus E_K(\text{nonce}\,\|\,i)$. It turns a block cipher into a stream cipher: parallel, no padding, and decryption is the same operation.

| | ECB | CBC | CTR |
| Patterns visible | **yes** | no | no |
| Parallel | yes | decryption only | yes |
| Repeated IV or nonce | – | leaks equal beginnings | **catastrophic** |
| Detects tampering | no | no | no |
@watch
The same picture in ECB and in a chained mode.
{{ecb}}
@try
Flip one ciphertext bit and see which plaintext bits are affected.
{{modes}}
@break
**No mode here protects against changes.** In CTR, flipping bit 7 in the ciphertext flips precisely bit 7 of the plaintext: *pay 100* becomes *pay 900* without the key. CBC is open to padding oracles ([[chosen-ciphertext]]). The answer is to authenticate: [[gcm]].
{{game:flaw}}
@world
In 2013 Adobe lost 153 million password records encrypted with 3DES in ECB mode. Equal passwords gave equal blocks, and users’ own password hints did the rest. In 2020 researchers found that Zoom was using AES in ECB mode.
@test
? Which mode shows patterns of the plaintext?
+ ECB
- CBC
- CTR
! Equal blocks encrypt equally.
? In CTR mode, what must never happen?
+ The same nonce used twice with one key
- Parallel processing
- A message of odd length
! The keystream would be repeated.
? Which of the three detects tampering?
+ None
- CBC
- CTR
! Integrity needs a MAC or an authenticated mode.
@mission
In CTR mode, the plaintext byte ‹1› (hex 31) is encrypted. The attacker wants it to decrypt as ‹9› (hex 39). With which value (hex) must they XOR the ciphertext byte?
%% answer | 08;8 | Hex value
@further
- The modern standard joins CTR with a checksum in a finite field: [[gcm]].

=== gcm | Authenticated encryption and GCM | 11 | modern,authentication
@concept
Encryption that also *seals*. The receiver either gets exactly what was sent, or an error. Nothing in between. The usual name is **AEAD**: authenticated encryption with associated data.
@why
Twenty years of attacks had the same cause: systems that decrypted altered ciphertexts and reacted to them. Secrecy without integrity turned out not even to guarantee secrecy.
@how
**GCM** (Galois/Counter Mode):

1. Encrypt in CTR mode.
2. Treat the ciphertext as coefficients of a polynomial over $GF(2^{128})$ and evaluate it at a secret point $H=E_K(0)$.
3. Mask the result with one more AES block. That is the **tag**, 16 bytes.

$$T=\Big(\sum_i C_i\,H^{\,m+1-i}\Big)\oplus E_K(\text{nonce}\,\|\,1)$$

Without $H$, nobody can predict how a change affects the tag. The **associated data** (addresses, say) is sealed but not encrypted.

The receiver checks the tag *first*. If it is wrong, nothing is released.
@watch
Real AES-GCM from your browser’s Web Crypto library.
{{gcm}}
@try
Alter one character of the ciphertext and decrypt. Then change the associated data.
@break
**Nonce reuse is a disaster.** Two messages with the same nonce give, first, $C_1\oplus C_2=P_1\oplus P_2$. Second, the difference of the tags is a polynomial with $H$ as a root: solve it, and you can *forge* messages. A 96-bit random nonce is good for about $2^{32}$ messages per key.
{{nonce}}
Safer against mistakes: AES-GCM-SIV.
@world
TLS 1.3 allows only AEAD ciphers. In 2016 researchers scanned the web and found 184 HTTPS servers that repeated GCM nonces, among them a well-known credit card company’s.
@test
? What does an authenticated mode return for an altered ciphertext?
+ Only an error
- The slightly changed plaintext
- The original plaintext
! All or nothing.
? What is associated data?
+ Data that is authenticated but not encrypted
- A second key
- The padding
! Headers, for example.
? What does a repeated GCM nonce allow?
+ Reading differences and forging messages
- Nothing serious
- Only slower decryption
! Both secrecy and authenticity are lost.
@mission
Which three letters name the check value that GCM attaches to a ciphertext?
%% answer | TAG;MAC | Three letters
@further
- The same guarantees without AES: [[chacha20]] with Poly1305. The MAC on its own: [[hmac]].

=== chacha20 | ChaCha20 | 9 | modern,stream ciphers
@concept
A stream cipher that uses only three operations: add, rotate, XOR. It is fast on every processor and has no tables to leak timing.
@why
Daniel J. Bernstein designed it in 2008 as a refinement of his Salsa20. Google brought it into TLS in 2013 because cheap phones without AES hardware were slow, and because RC4 was collapsing.
@how
The state is 16 words of 32 bits:

~~~
constant  constant  constant  constant     "expand 32-byte k"
key       key       key       key
key       key       key       key
counter   nonce     nonce     nonce
~~~

A **quarter round** on four words $a,b,c,d$:

~~~
a += b;  d ^= a;  d <<<= 16
c += d;  b ^= c;  b <<<= 12
a += b;  d ^= a;  d <<<= 8
c += d;  b ^= c;  b <<<= 7
~~~

20 rounds alternate over the columns and diagonals. Then the *original state is added*, and that addition is what makes it one-way: without it, the rounds could be run backwards to the key. The result is 64 bytes of keystream. Raise the counter for the next block.

Addition is non-linear with respect to XOR because of carries; there lies the confusion.
@watch
{{chacha}}
@try
Change the nonce by one and compare the keystreams.
@break
The best attacks reach 7 of 20 rounds. As with any stream cipher: *never the same nonce twice* with one key. **XChaCha20** lengthens the nonce to 192 bits so that it may simply be chosen at random.
{{nonce}}
@world
With Poly1305 for authentication it protects WireGuard, SSH, many HTTPS connections and Android storage. RC4, its predecessor on the web, was so biased that it was banned in 2015.
@test
? Which operations does ChaCha20 use?
+ Addition, rotation and XOR
- Multiplication and division
- S-box tables
! ARX design.
? Why is the original state added at the end?
+ So that the rounds cannot be calculated backwards
- For speed
- To shorten the nonce
! It makes the block function one-way.
@mission
How many bytes of keystream does one ChaCha20 block give?
%% answer | 64 | Bytes
@further
- The constant “expand 32-byte k” is there so that nobody can choose the whole state: a *nothing-up-my-sleeve* number.

=== hard-problems | Hard problems and key pairs | 10 | modern,public key
@concept
A public key and a private key are two sides of a calculation that is easy in one direction and, as far as anyone knows, hopeless in the other.
@why
Symmetric ciphers can afford chaos. Public-key systems need *structure*, as the two keys must fit each other. Structure is exactly what attackers look for. So only a few problems have ever been found that are suitable.
@how
| Easy | Hard | System |
| Multiply primes | Factor the product | RSA |
| $g^x \bmod p$ | Find $x$ (discrete logarithm) | Diffie–Hellman, ElGamal |
| $xG$ on a curve | Find $x$ | ECDH, ECDSA |
| $As+e$ | Find $s$ despite noise | ML-KEM |

A **one-way function** is easy to calculate and hard to reverse. A **trapdoor** adds a secret that makes the reverse easy: for RSA, the prime factors.

Nobody has *proved* any of these to be hard. They are assumptions, tested by decades of failure.

**What each key does:**

| | Public key | Private key |
| Encryption | locks | opens |
| Signature | checks | signs |
@watch
{{dlog}}
@try
{{factor}}
@break
Recommended sizes for about the same security:

| Bits of security | AES | RSA, DH | Curves |
| 112 | – | 2,048 | 224 |
| 128 | 128 | 3,072 | 256 |
| 256 | 256 | 15,360 | 512 |

RSA grows so fast because factoring has sub-exponential algorithms ([[complexity]]). On good curves none is known.
@world
All of the first three rows fall together if a large quantum computer is built: [[shor]]. That is why the fourth exists.
@test
? What is a trapdoor?
+ Secret information that makes a hard reversal easy
- A bug in the code
- A short key
! For RSA: p and q.
? With which key is a signature checked?
+ The signer’s public key
- The signer’s private key
- The receiver’s key
! Anyone can check, only one can sign.
@mission
Factor by hand: 2,491 is the product of two primes, both near 50. The smaller one?
%% answer | 47 | A prime
@further
- In detail: [[rsa]], [[diffie-hellman]], [[ecc]].

=== rsa | RSA | 14 | modern,public key
@concept
Multiply two secret primes and publish the product. With it, everyone can encrypt for you. Only someone who knows the primes can decrypt.
@why
Diffie and Hellman had the idea of the public key in 1976 but no system for encryption. Ron Rivest, Adi Shamir and Leonard Adleman tried for a year; 42 attempts failed. In April 1977, after a Passover dinner, Rivest found it. Clifford Cocks at GCHQ had found it in 1973, in one evening, and was not allowed to say so.
@how
**Key:** choose primes $p,q$. $n=pq$; $\varphi=(p-1)(q-1)$; choose $e$ coprime to $\varphi$; $d=e^{-1}\bmod\varphi$. Public $(n,e)$, private $d$.

$$c=m^e\bmod n \qquad m=c^d\bmod n$$

**Worked example.** $p=61,\ q=53$: $n=3233$, $\varphi=3120$, $e=17$, $d=2753$. Message $m=65$: $c=65^{17}\bmod3233=2790$. Back: $2790^{2753}\bmod3233=65$.

Why it works: [[euler]]. **Signing** uses the same operation the other way round: $s=m^d$, and everyone checks $s^e=m$.
@watch
Small numbers for teaching. **Not secure.**
{{rsa}}
@try
Encrypt the same number twice. The result is identical, and that is a problem.
{{guide:rsa}}
@break
**Textbook RSA is insecure**, even with enormous primes:

- *Deterministic*: test a guess by encrypting it with the public key.
- *Small $e$, small $m$*: if $m^3<n$, an ordinary cube root is enough.
- *Malleable*: $E(a)\cdot E(b)=E(ab)$.
- *Close primes*: Fermat’s method finds them, as $n=x^2-y^2$.

The remedy is randomised **padding**: OAEP for encryption, PSS for signatures. Then factoring remains, and for 2,048 bits nobody knows how.
{{factor}}
@world
RSA is today used mostly for signatures in certificates. For key exchange it was removed from TLS 1.3 because it has no [[forward-secrecy]]. In 1977 Martin Gardner’s column offered 100 dollars for solving RSA-129. The prize was paid in 1994.
@test
? What must remain secret?
+ p, q, φ(n) and d
- n and e
- Only e
! Any one of these gives the others.
? Why is unpadded RSA unsuitable for a yes/no message?
+ Anyone can encrypt both and compare
- The number is too small to encrypt
- Yes is longer than no
! It is deterministic.
? n = 3233, e = 17. What is d?
= 2753
! Computed in the extended Euclid lesson.
@mission
$n=3233$, $e=17$, $d=2753$. The ciphertext is 2790. What is the message (use the tool)?
%% answer | 65 | A number
@further
- Largest number of this kind factored in public: RSA-250 (829 bits) in 2020. A classical attack on 2,048 bits is far out of reach; a quantum one is the subject of [[shor]].

=== diffie-hellman | Diffie–Hellman key exchange | 12 | modern,public key
@concept
Two people who have never met agree on a secret by talking *out loud*, while the enemy listens. The listener hears everything and still cannot work it out.
@why
Before 1976 every secret channel needed an earlier secret channel. Whitfield Diffie, Martin Hellman and Ralph Merkle removed that requirement. Their paper begins: *We stand today on the brink of a revolution in cryptography.*
@how
Public: a prime $p$ and a generator $g$.

| Alice | public | Bob |
| secret $a$ | | secret $b$ |
| $A=g^a$ | $A\rightarrow\quad\leftarrow B$ | $B=g^b$ |
| $B^a=g^{ab}$ | | $A^b=g^{ab}$ |

**Worked example.** $p=23,\ g=5$. Alice takes $a=6$: $A=5^6\bmod23=8$. Bob takes $b=15$: $B=5^{15}\bmod23=19$. Alice: $19^6\bmod23=2$. Bob: $8^{15}\bmod23=2$. Shared secret: 2.

The picture with paint: mixing is easy, unmixing is hard. Both add their secret colour to a common one, exchange the mixtures, and add their own again.
@watch
First the idea, with paint:
{{paint}}
Then with numbers. Toy numbers. **Not secure.**
{{dh}}
@try
{{dlog}}
@break
**Man in the middle.** The exchange does not say *who* you are talking to. Mallory runs one with each side.
{{mitmdh}}
The remedy is to sign the public values ([[certificates]]).

**Logjam (2015).** Millions of servers used the *same* 512-bit or 1,024-bit prime. Most of the work of the discrete logarithm depends only on the prime. Do it once, and every connection falls in minutes. Today: 2,048 bits and more, or curves.
@world
Every HTTPS connection begins with a descendant of this exchange. In 2015 Diffie and Hellman received the Turing Award. Hellman has asked that it be called Diffie–Hellman–Merkle.
@test
? p = 23, g = 5, a = 6. What does Alice send?
= 8
! 5⁶ = 15625 ≡ 8.
? What does plain Diffie–Hellman not provide?
+ Authentication of the partner
- A shared secret
- Protection from passive listeners
! Active attackers can step between.
@mission
$p=23$, $g=5$. You choose $b=3$ and receive $A=8$. What is the shared secret?
%% answer | 6 | A number
@further
- The same with points on a curve: [[ecc]]. As encryption: [[elgamal]].

=== elgamal | ElGamal encryption | 8 | modern,public key
@concept
Diffie–Hellman turned into an encryption system. For each message, the sender makes a fresh one-time key and sends its public half along.
@why
Diffie–Hellman needs both parties online. Taher Elgamal showed in 1985 that one half can be published permanently, as an address, and the other created anew for each message.
@how
Key: private $x$, public $h=g^x$.

**Encrypt** $m$: choose a random $k$ and send

$$(c_1,c_2)=(g^k,\;m\cdot h^k)$$

**Decrypt:** $m=c_2\cdot(c_1^x)^{-1}$, since $c_1^x=g^{kx}=h^k$.

**Worked example.** $p=23,\ g=5,\ x=6,\ h=8$. Message 10, $k=3$: $c_1=5^3\bmod23=10$, $c_2=10\cdot8^3=10\cdot6=60\equiv14$. Decrypt: $10^6\equiv6$, $6^{-1}\equiv4$, $14\cdot4=56\equiv10$ ✓.

Because $k$ is random, the same message is different each time: ElGamal is **randomised** by nature. The price: the ciphertext is twice as long.
@watch
{{elgamal}}
@try
Encrypt the same number twice with different $k$.
@break
- **Reuse of $k$**: $c_2/c_2'=m/m'$. One known message reveals the other.
- **Malleable**: multiply $c_2$ by 2 and the message doubles. That is useful in electronic voting (*homomorphic*) and harmful elsewhere.
@world
PGP and GnuPG used it for years to avoid the RSA patent, which expired in 2000. The US DSA signature standard descends from Elgamal’s signature.
@test
? Why does ElGamal give different ciphertexts for the same message?
+ A fresh random k is used every time
- The key changes
- The prime changes
! Built-in randomness.
? What happens if k is reused?
+ The ratio of the messages is revealed
- Nothing
- Decryption fails
! c₂/c₂′ = m/m′.
@mission
$p=23$, $x=6$, ciphertext $(10, 14)$. What is $m$?
%% answer | 10 | A number
@further
- On elliptic curves with a symmetric cipher for the message, it is called ECIES.

=== ecc | Elliptic curve cryptography | 13 | modern,public key,algebra
@concept
Diffie–Hellman in a different group: points on a curve. “Adding” points is a geometric game with straight lines. The same security needs a key of 256 bits, not 3,072.
@why
Modulo $p$ there are clever ways to compute discrete logarithms. On curves the known methods are no better than for a general group: $\sqrt{n}$. Neal Koblitz and Victor Miller proposed it independently in 1985.
@how
$$y^2=x^3+ax+b$$

**Addition $P+Q$:** draw the line through both, find the third point on the curve, reflect it across the x-axis. For $P+P$ take the tangent. The “zero” is a point at infinity.

$$\lambda=\frac{y_2-y_1}{x_2-x_1},\quad x_3=\lambda^2-x_1-x_2,\quad y_3=\lambda(x_1-x_3)-y_1$$

For doubling $\lambda=(3x_1^2+a)/2y_1$. Over a finite field, dividing means multiplying by the inverse. The smooth curve becomes a cloud of points, and the rules remain.

**Worked example.** $y^2=x^3+2x+2$ over $\mathbb{F}_{17}$, $G=(5,1)$: $\lambda=(75+2)/2=77\cdot2^{-1}\equiv9\cdot9=81\equiv13$. $x=169-10=159\equiv6$, $y=13(5-6)-1=-14\equiv3$. So $2G=(6,3)$. This group has 19 points.

Key: private $d$, public $Q=dG$. From $Q$ and $G$ nobody gets $d$.
@watch
{{ecc}}
@try
Exchange keys on the curve. **Toy numbers.**
{{ecdh}}
@break
- Attack on the whole group: *Pollard’s rho*, about $\sqrt{\pi n/4}$ steps. For 256 bits, $2^{128}$.
- **Invalid curve**: if an implementation does not check that a received point is on the curve, the attacker sends one from a weak curve and learns the key piece by piece.
- **A bad $k$** in ECDSA gives away the key: in 2010 Sony’s PlayStation 3 signed with a *constant* $k$.
@world
Curve25519, by Daniel J. Bernstein (2005), protects WhatsApp, Signal, SSH and most HTTPS connections. Bitcoin uses secp256k1. The random-number generator Dual_EC_DRBG, based on curves, contained what is generally regarded as an NSA backdoor and was withdrawn in 2014.
@test
? About how many bits must a curve have for 128-bit security?
= 256
! Attacks take the square root.
? What is the private key?
+ The number of times G is added to itself
- The point Q
- The curve equation
! Q = dG.
? P + Q is found by…
+ A line through both, the third intersection, reflected
- Adding coordinates
- Multiplying coordinates
! The chord-and-tangent rule.
@mission
On $y^2=x^3+2x+2$ over $\mathbb{F}_{17}$, with $2G=(6,3)$. What is $-2G$? Give the y-coordinate.
%% answer | 14 | y-coordinate
@further
- Hasse’s theorem: a curve over $\mathbb{F}_p$ has between $p+1-2\sqrt p$ and $p+1+2\sqrt p$ points.

=== signatures | Digital signatures | 11 | modern,public key,authentication
@concept
A number that only you can produce and that everyone can check. It is tied to the exact document: change a comma and it is invalid.
@why
A handwritten signature can be copied onto anything. A MAC proves origin only between two people who share a key, and either could have made it. A digital signature can be shown to a third party, a court for instance.
@how
**Sign the hash, not the document**: $s=\text{Sign}_{sk}(H(m))$, $\text{Verify}_{pk}(m,s)\in\{\text{yes, no}\}$.

**RSA**: $s=H(m)^d$; check that $s^e=H(m)$.

**ECDSA**: choose a one-time random $k$; $r=(kG)_x$; $s=k^{-1}(H(m)+dr)$.

**EdDSA** (Ed25519): like it, but $k$ is *calculated* from the message and key, so a bad random generator does no harm.

| | MAC | Signature |
| Key | shared | pair |
| Checked by | key holder | everyone |
| Non-repudiation | no | yes |
| Speed | very high | lower |
@watch
Toy RSA. **Not secure.**
{{sign}}
@try
Alter the message after signing. Then alter the signature.
@break
**Repeated $k$ in ECDSA.** Two signatures with the same $k$ have the same $r$. Then

$$k=\frac{h_1-h_2}{s_1-s_2},\qquad d=\frac{s_1k-h_1}{r}$$

School algebra yields the private key. Sony’s PS3 (2010) and several Android Bitcoin wallets (2013) fell this way.

**Without hashing**, RSA can be forged: choose any $s$, compute $m=s^e$. It is a valid signature on a nonsense message.
@world
Every app on your phone, every software update, every certificate is signed. In 2012 the *Flame* spyware used a forged Microsoft signature based on an MD5 collision: see [[md5-sha1]].
@test
? Why sign a hash and not the whole message?
+ It is short, and it prevents forgeries using algebraic structure
- Hashes are secret
- To hide the message
! Speed and security.
? What does a signature offer that a MAC does not?
+ Proof to third parties
- Integrity
- Speed
! Only one person holds the signing key.
@mission
Toy RSA with $n=3233$, $e=17$. Is $s=2790$ a valid signature for hash value $h$, if $2790^{17}\equiv h$ has to hold and the tool gives $h=1452$, but the document’s hash is 65? Answer VALID or INVALID.
%% answer | INVALID | One word
@further
- Signatures made only of hashes, for the quantum age: [[hash-signatures]].

=== hash-functions | Hash functions | 11 | modern,hashing
@concept
A mill for data: anything goes in, a fixed-length fingerprint comes out. The same input always gives the same result; the smallest change gives a completely different one; and there is no way back.
@why
You want to compare, sign or check something large with something small. A 256-bit number stands for a file of any size.
@how
Three requirements for a cryptographic hash $H$ with $n$ bits:

| Property | Hard to find | Work |
| Preimage resistance | $m$ with $H(m)=h$ | $2^n$ |
| Second preimage | another $m'$ with $H(m')=H(m)$ | $2^n$ |
| Collision resistance | any pair $m\neq m'$ with equal hash | $2^{n/2}$ |

Collisions *must* exist, as infinitely many inputs share $2^{256}$ outputs. The claim is only that nobody can find one. The square root comes from the [[probability|birthday problem]].

**Two constructions.** *Merkle–Damgård* (MD5, SHA-1, SHA-2): block by block through a compression function. *Sponge* (SHA-3): absorb, stir, squeeze.
@watch
{{hash}}
@try
{{avalanche:sha}}
@break
Shorten the hash and look for collisions yourself:
{{collide}}
With 24 bits it takes about 5,000 tries. Each additional bit costs a factor of 1.4.

A hash is no protection for *guessable* inputs. Hashing telephone numbers “anonymises” nothing: all of them can be tried within minutes.
@world
Git names every version by its hash. Blockchains link blocks by hashes. Backup services store identical files once. Checksums (CRC) look similar and are *not* secure: they detect accidents, not intent.
@test
? How much work is a collision for a 256-bit hash?
+ 2^128
- 2^256
- 2^64
! Square root of the output space.
? Can a hash be decrypted?
+ No: information is lost and there is no key
- Yes, with the private key
- Yes, slowly
! Only guesses can be compared.
? Do SHA-256 collisions exist?
+ Yes, but nobody has found one
- No
- Yes, and they are common
! More inputs than outputs.
@mission
SHA-256 has 256 bits. How many hex digits is that?
%% answer | 64 | Number of digits
@further
- Broken: [[md5-sha1]]. In use: [[sha2]], [[sha3]].

=== md5-sha1 | MD5 and SHA-1: broken hashes | 9 | modern,hashing
@concept
Two hash functions that once secured the internet and for which collisions can now be made deliberately. They are the best lesson in how a cipher *dies*: slowly, with warnings.
@why
Ron Rivest designed MD5 in 1991 to be fast, with 128 bits. The NSA published SHA-1 in 1995, with 160. Both process 512-bit blocks through simple rounds of addition, rotation and logic.
@how
**How a hash dies:**

| Year | Event |
| 1996 | Weakness in MD5’s core; experts advise changing |
| 2004 | Wang and Yu present real MD5 collisions |
| 2005 | Wang, Yin, Yu: SHA-1 in $2^{69}$, not $2^{80}$ |
| 2008 | A forged certificate authority with an MD5 collision |
| 2012 | *Flame* spyware uses an MD5 collision in the wild |
| 2017 | *SHAttered*: two PDF files with the same SHA-1 |
| 2020 | SHA-1 *chosen-prefix* collision for about 45,000 dollars |

The method is **differential**: choose two blocks whose differences cancel inside the function.

What is still intact: *preimages*. Nobody can find the input for a given MD5 value directly. But “not completely broken” is no recommendation.
@watch
{{hash}}
@try
{{collide}}
@break
**Chosen-prefix collision**: take two *different* documents, such as a harmless and a harmful contract, and add calculated blocks to both until the hashes agree. Have the harmless one signed; the signature is valid for the other too. The defence is an unpredictable serial number *before* the attacker’s data, or simply a better hash.
@world
Between the first warning about MD5 (1996) and the real attack (2012) lay 16 years. Git still uses SHA-1 for the most part, with a built-in detector for the known attack, and is moving to SHA-256.
@test
? What exactly is broken in MD5?
+ Collision resistance
- Its fixed length
- Preimage resistance in practice
! Collisions take less than a second on a laptop.
? Why is a chosen-prefix collision so dangerous?
+ It works with two meaningful, different documents
- It is cheaper
- It reveals the key
! A signature can be transferred.
@mission
SHA-1 has 160 bits. A generic birthday attack costs 2 to the power of…
%% answer | 80 | Exponent
@further
- The successor has the same family traits and has held so far: [[sha2]].

=== sha2 | SHA-2 | 11 | modern,hashing
@concept
The family of SHA-256 and SHA-512, 2001: the workhorse of today. SHA-256 chops the message into 64-byte blocks and stirs each into a state of eight 32-bit words for 64 rounds.
@why
When SHA-1 began to look weak, a longer and more thoroughly mixed design was needed. The NSA designed it, everyone has attacked it for more than twenty years, and nothing serious has been found.
@how
1. **Padding**: append a 1 bit, zeros, and the 64-bit length.
2. **Message schedule**: stretch 16 words to 64: $W_t=\sigma_1(W_{t-2})+W_{t-7}+\sigma_0(W_{t-15})+W_{t-16}$.
3. **64 rounds** over $a\dots h$:

$$T_1=h+\Sigma_1(e)+Ch(e,f,g)+K_t+W_t,\quad T_2=\Sigma_0(a)+Maj(a,b,c)$$

$Ch$ *chooses*: where $e$ has a 1, take $f$, otherwise $g$. $Maj$ is the *majority* of three bits.

4. Add the old state to the new one (this makes it one-way).

The constants $K_t$ are the first 32 bits of the fractional parts of the cube roots of the first 64 primes. Nothing up the sleeve.
@watch
{{sha256}}
@try
{{avalanche:sha}}
@break
Full SHA-256 stands. Practical collisions reach 31 of 64 rounds (2024). But the *structure* has one weakness: **length extension**. The output is the internal state. Given $H(\text{secret}\,\|\,m)$ and the length, you can compute $H(\text{secret}\,\|\,m\,\|\,\text{padding}\,\|\,x)$ without the secret.
{{extend}}
So never build a MAC as $H(\text{key}\,\|\,m)$. Use [[hmac]].
@world
Bitcoin calculates SHA-256 twice for each attempt. In 2009 Flickr’s programming interface was vulnerable to length extension.
@test
? What does length extension require?
+ The hash and the length of the secret, not the secret itself
- The secret
- A collision
! The hash value is the state from which to continue.
? Ch(e, f, g): if a bit of e is 1, the result is the bit of…
+ f
- g
- e
! “Choose”.
@mission
SHA-256 processes how many bytes per block?
%% answer | 64 | Bytes
@further
- A completely different construction: [[sha3]].

=== sha3 | SHA-3 and sponges | 8 | modern,hashing
@concept
A hash of a wholly different kind. The message is *absorbed* into a large state like water into a sponge and then *squeezed* out. The state is never fully revealed.
@why
After MD5 and SHA-1 fell, people feared that SHA-2, a close relative, would be next. NIST held a competition from 2007 to 2012: 64 entries. The winner was *Keccak*, by Bertoni, Daemen (also of AES), Peeters and Van Assche. SHA-2 did not fall, and now there are two independent standards.
@how
The state has 1,600 bits, a block of 5 × 5 × 64. It is divided into **rate** $r$ and **capacity** $c$:

1. **Absorb**: XOR $r$ bits of message into the state, stir (24 rounds of Keccak-f). Repeat.
2. **Squeeze**: read $r$ bits, stir, read again: as long as you like.

For SHA3-256: $r=1088,\ c=512$. The capacity never comes out. It is the reason for the security, $c/2$ bits, and why **length extension does not work**.

The five steps θ, ρ, π, χ, ι: only χ is non-linear, and it is a tiny one: $a\oplus(\lnot b\land c)$.
@watch
{{hash}}
@try
Compare SHA-256 and SHA3-256 of the same text. Same length, nothing in common.
@break
Attacks on reduced versions reach about 5 to 6 of 24 rounds for practical collisions. The margin is large. The disadvantage is speed in software. Note: Ethereum uses the original *Keccak* with different padding, so its values differ from SHA3-256.
@world
**SHAKE128** and **SHAKE256** give output of any length. They are found inside the new post-quantum standards: ML-KEM uses them to expand its large matrix from a short seed.
@test
? Why is SHA-3 not open to length extension?
+ Part of the state, the capacity, is never output
- It is longer
- It uses a key
! You cannot continue from an incomplete state.
? SHA3-256: rate 1088, capacity 512. How large is the state in bits?
= 1600
! 1088 + 512.
@mission
A sponge with capacity $c$ gives $c/2$ bits of security. How large must $c$ be for 128 bits?
%% answer | 256 | Bits
@further
- Ideal hash functions in proofs are called *random oracles*. No real function is one.

=== hmac | HMAC | 9 | modern,hashing,authentication
@concept
A keyed fingerprint. Whoever knows the key can create and check it. Nobody else can do either. It proves that a message is unaltered *and* comes from a key holder.
@why
A bare hash proves nothing against an attacker: they change the message and compute the hash again. $H(\text{key}\,\|\,m)$ is open to [[sha2|length extension]]. Bellare, Canetti and Krawczyk gave the sound construction in 1996.
@how
$$\text{HMAC}(K,m)=H\big((K\oplus\text{opad})\,\|\,H((K\oplus\text{ipad})\,\|\,m)\big)$$

with ipad = ‹36 36 36…› and opad = ‹5C 5C 5C…›. The *inner* hash processes the message. The *outer* hash seals the result, so nobody can continue it.

**Checking.** Compute it again, and compare **in constant time**. An early exit at the first difference gives [[timing-attacks|a timing attack]].

HMAC is secure even if the hash has weaknesses in collision resistance: HMAC-MD5 was never broken in practice (though no reason remains to use it).
@watch
{{hmac}}
@try
Change one letter of the message, then one of the key.
@break
What HMAC does *not* do:

- It does not hide the message.
- It does not prevent **replay**: an old, valid message is still valid. Add a number or a time.
- It proves nothing to third parties, as both sides know the key.
{{agents}}
@world
The six-digit codes of authenticator apps are HMACs: of a shared secret and the current half-minute, cut down to six digits (TOTP). Every request to Amazon’s cloud is signed with HMAC-SHA-256.
@test
? Why not simply use H(key ‖ message)?
+ Length extension
- It is too slow
- The key would be visible
! With SHA-2, an attacker can append data.
? What additionally protects against replayed messages?
+ A counter or timestamp in the message
- A longer key
- Two HMACs
! Freshness has to be checked separately.
@mission
An authenticator app’s code changes every 30 seconds. How many codes per hour?
%% answer | 120 | Number
@further
- Encryption and MAC in one: [[gcm]].

=== password-hashing | Password storage | 12 | modern,hashing,passwords
@concept
Never store passwords. Store something from which they can be *checked* but not *read*, and make each check deliberately slow.
@why
Databases get stolen. The question is what the thief then has. Good hashes of passwords cost years; bad ones, minutes.
@how
1. **Salt**: a random value per user, stored beside the hash. The same password then gives different hashes. Prepared tables are useless, and each account must be attacked separately.
2. **Slowness**: SHA-256 is far too fast. Repeat it hundreds of thousands of times.
3. **Memory**: graphics cards have thousands of small processors but not thousands of times the memory.

| Method | Year | Costs |
| PBKDF2 | 2000 | Time (600,000 rounds of HMAC-SHA-256 are advised) |
| bcrypt | 1999 | Time, a little memory (4 KB); cuts at 72 bytes |
| scrypt | 2009 | Time and memory |
| **Argon2id** | 2015 | Time, memory and parallelism: first choice today |

A **pepper** is an additional secret stored *outside* the database.
@watch
Real PBKDF2 in your browser. Raise the rounds.
{{kdf}}
@try
{{password}}
{{game:passwords}}
@break
What a graphics card tries per second, in orders of magnitude:

| | Guesses a second |
| MD5 | $10^{11}$ |
| bcrypt (cost 12) | $10^{3}$ |
| Argon2id (64 MB) | $10^{2}$ to $10^3$ |

A factor of a hundred million, for a user’s wait of a quarter of a second. Yet: *123456* falls at the first attempt under every method.
{{jobtool:dictionary}}
@world
LinkedIn, 2012: SHA-1 without salt; most of 117 million accounts were cracked. Ashley Madison, 2015: bcrypt, good, but beside it an old MD5 token for 11 million users, and those fell in days.

**For you:** a password manager, long random passwords, two factors, and where possible passkeys: [[login]].
@test
? What does a salt achieve?
+ Equal passwords get different hashes, and tables become useless
- It makes the password secret
- It speeds up the check
! It need not be secret.
? Why is SHA-256 alone unsuitable for passwords?
+ It is too fast
- It is broken
- It is too long
! Speed helps the attacker.
? Which method also demands much memory?
+ Argon2
- MD5
- PBKDF2
! It neutralises the advantage of graphics cards.
@mission
A check costs 0.1 s with hashing deliberately slow. One machine tries 100,000 common passwords against ONE account. How many hours, rounded to a whole number?
%% answer | 3 | Hours
@further
- *Rainbow tables* (Oechslin, 2003) trade memory for time. A salt of 16 bytes would require $2^{128}$ such tables.

=== randomness | Random number generation | 10 | modern,randomness
@concept
Every key begins as a random number. If it can be predicted, everything that follows is decoration.
@why
Computers do exactly what they are told, and so cannot be random. They must *collect* unpredictability and then *stretch* it.
@how
**Entropy source**: thermal noise, oscillator jitter, timing of interrupts. Hardly any bit of it is perfect.

**CSPRNG** (cryptographically secure pseudo-random generator): stirs the entropy into a state and produces as much output as required, by ChaCha20 or AES-CTR, for example. Two demands:

- *Next-bit test*: from all earlier output nobody can predict the next bit better than by chance.
- *Backtracking resistance*: anyone who steals the state cannot calculate earlier output.

A simple **linear congruential generator**, $x_{n+1}=ax_n+c\bmod m$, meets neither. Three outputs in a row give the constants.
@watch
{{rng}}
@try
Predict the next value of the weak generator.
@break
- **Netscape 1995**: key from time and process number. Two students guessed it in 25 seconds.
- **Debian 2006 to 2008**: a cleaned-up line of code left only 32,767 possible SSH keys per type.
- **Dual_EC_DRBG**: a standard with a presumed back door.
- **Shuffled cards online, 1999**: a poker site used a 32-bit seed for $52!\approx2^{226}$ orders. The players’ cards could be calculated.

In JavaScript: ‹Math.random()› never for secrets, always ‹crypto.getRandomValues()›.
@world
Cloudflare films a wall of lava lamps in its San Francisco lobby and mixes the pictures into its entropy. It is partly a joke, and entirely functional.
@test
? Which JavaScript function is suitable for keys?
+ crypto.getRandomValues
- Math.random
- Date.now
! The others are predictable.
? A generator is seeded with a 32-bit number and produces 256-bit keys. How many different keys are possible?
+ 2^32
- 2^256
- 2^128
! Output cannot have more entropy than the seed.
@mission
$x_{n+1}=5x_n+3\bmod16$, and $x_0=7$. What is $x_1$?
%% answer | 6 | A number from 0 to 15
@further
- Random numbers are needed even *after* the key: [[nonces]].

=== nonces | Nonces | 9 | modern,randomness,stream ciphers
@concept
A **number used once**. It is not secret. But it must never occur twice with the same key. Many of the worst failures in cryptography are nothing more than a repeated nonce.
@why
The same key is meant to protect many messages. Something has to be different each time, or equal messages look equal and keystreams repeat.
@how
| Kind | Requirement | Used in |
| Counter | never repeat | TLS, WireGuard |
| Random nonce | long enough (birthday!) | GCM: up to $2^{32}$ messages; XChaCha: practically unlimited |
| IV for CBC | unpredictable | older TLS |
| $k$ in ECDSA | **secret**, unique *and* evenly distributed | signatures |

**Worked example.** 96-bit random nonces: after $2^{32}$ messages the probability of a repeat is about $(2^{32})^2/2^{97}=2^{-33}$. After $2^{48}$ it is about a half.
@watch
{{nonce}}
@try
Slide a guess along the XOR of two messages and read the other one.
@break
Two-time pad, by hand: $C_1\oplus C_2=P_1\oplus P_2$. Wherever the result is a letter with *reversed case*, one of the texts probably has a space (‹20› hex flips exactly that bit). From spaces you get letters, from letters words.

**KRACK (2017)**: a repeated handshake message made WPA2 devices reset their nonce counter to zero. The mathematics of WPA2 had been *proved* correct; the reset did not occur in the proof.
@world
WEP, 1997: 24 bits of nonce. In a busy network it repeats within hours. A complete WEP key was later recovered in under a minute.
@test
? Must a GCM nonce be kept secret?
+ No, only unique per key
- Yes
- Only on weekdays
! It is sent openly.
? What happens to the keystream when a nonce repeats?
+ It is identical, and the XOR of two ciphertexts reveals the XOR of the plaintexts
- It becomes longer
- Nothing
! A two-time pad.
@mission
$C_1=\text{4A}$, $C_2=\text{0F}$ (hex, same keystream). $P_1$ is the letter H, hex 48. What is $P_2$ in hex?
%% answer | 0D | Two hex digits
@further
- The word goes back to Middle English “for the nanes”, for the one occasion.

=== certificates | Certificates and PKI | 11 | modern,public key,authentication
@concept
A certificate says: *this public key belongs to this name*, signed by someone you already trust. The **public key infrastructure** is the network of those who vouch.
@why
Diffie–Hellman has one gap: who is at the other end? A stranger can send you a key with any name on it. Somebody has to vouch for it.
@how
A certificate (X.509) contains: name, public key, validity, serial number, issuer, and the *signature of the issuer*.

**Chain of trust:**

~~~
Root CA (built into your device)
   └ signs → Intermediate CA
                └ signs → example.org
~~~

Your browser checks: does the name match? Is it still valid? Is each signature correct? Does the chain end at a known root? Has it been revoked? Is it in the public logs?

How does a CA check a website? It asks for a token to be placed on the site or in its DNS. This proves *control over the domain*, not honesty. A phishing site has a padlock too.
@watch
{{certs}}
@try
Break the chain in different places and see which check fails.
@break
The weakness: **every** root CA may vouch for **every** name. About 150 organisations; the weakest decides. In 2011 intruders at the Dutch CA **DigiNotar** issued more than 500 false certificates, one for ‹*.google.com›, used to spy on about 300,000 people in Iran. The company was bankrupt within weeks.

The answer is **Certificate Transparency**: all certificates must appear in public, append-only logs, built as [[hash-signatures|Merkle trees]].
@world
Let’s Encrypt has issued free, automatic certificates since 2015 and has brought encrypted page loads from under 40% to over 80%. Validity is being shortened step by step: public certificates are to last at most 47 days from 2029.
@test
? What does a normal certificate prove?
+ That the key holder controls the domain
- That the site is honest
- That the site has no viruses
! Not integrity of character.
? What does Certificate Transparency achieve?
+ False certificates become publicly visible
- Certificates become secret
- It replaces signatures
! It does not prevent, but it exposes.
@mission
Which Dutch certificate authority collapsed in 2011?
%% answer | DIGINOTAR | One word
@further
- Used in [[tls]]. An alternative without authorities: the *web of trust* of PGP.

=== tls | TLS 1.3 | 12 | modern,protocols
@concept
Transport Layer Security joins everything so far into one protocol. In a single round trip two strangers obtain a shared key, one proves its identity, and all else is encrypted and sealed.
@why
Good parts do not make a good system. Older versions had many options, and attackers negotiated the worst one. TLS 1.3 (2018) mostly *removed* things.
@how
1. **ClientHello**: supported ciphers, random number, *and already* the client’s Diffie–Hellman share.
2. **ServerHello**: chosen cipher, the server’s share. From here on everything is encrypted.
3. **Certificate** and **CertificateVerify**: the server signs the *entire conversation so far*.
4. **Finished**: a MAC over everything. If anyone altered one byte, it does not match.
5. Data, with AES-GCM or ChaCha20-Poly1305.

Keys come from the shared secret through **HKDF**, separately for each direction and purpose.

| Part | Lesson |
| Key exchange | [[ecc]], X25519; increasingly with ML-KEM |
| Identity | [[certificates]], [[signatures]] |
| Data | [[gcm]], [[chacha20]] |
| Derivation | [[hmac]] |
@watch
{{tls}}
@try
{{pfs}}
@break
**Downgrade attacks.** FREAK and Logjam (2015) made both sides use export-weakened keys from the 1990s. TLS 1.3 signs the negotiation as well, so any manipulation is noticed.

**Heartbleed (2014)** was not an error in the protocol but in OpenSSL: a missing length check let anyone read 64 KB of the server’s memory, private keys included.

*Visible despite TLS*: your IP address, the server’s, the amounts and times. The name of the site too, unless Encrypted Client Hello is used.
@world
SSL 1.0 was so weak that Netscape never published it. TLS 1.0 and 1.1 have been switched off by browsers since 2020. In 2025 more than a third of the human web traffic reaching Cloudflare was already using a hybrid post-quantum key exchange.
@test
? How many round trips does a new TLS 1.3 connection need before data?
= 1
! TLS 1.2 needed two.
? Why does the server sign the whole handshake?
+ So that manipulation of the negotiation is discovered
- To save time
- To encrypt the certificate
! It prevents downgrades.
@mission
Which TLS message carries the MAC over the whole handshake?
%% answer | FINISHED | One word
@further
- From your finger to the page: [[https]].

=== https | What happens when you visit a website | 11 | modern,protocols
@concept
You type an address and press Enter. In less than a third of a second nearly every lesson in this module takes place.
@why
Seeing the whole thing once shows *which part protects against what*, and what none of them protects against.
@how
1. **Name.** Your device asks DNS for the address. (Often unencrypted; DNS over HTTPS changes that.)
2. **Connection.** TCP or QUIC.
3. **Key exchange.** Both sides send a fresh X25519 share, often with ML-KEM beside it. Result: a shared secret that no listener has. [[diffie-hellman]], [[ecc]]
4. **Identity.** The server sends its certificate and signs the handshake. Your browser follows the chain to a root and checks name, date and logs. [[certificates]], [[signatures]]
5. **Keys.** HKDF derives separate keys for each direction. [[hmac]]
6. **Request.** *GET /* is encrypted and sealed with AES-GCM. [[gcm]]
7. **Reply.** Likewise, each record with its own nonce. [[nonces]]
8. **End.** The temporary keys are deleted. A recording made today remains unreadable, even if the server’s key is stolen tomorrow. [[forward-secrecy]]
@watch
{{tls}}
@try
{{certs}}
@break
**What HTTPS does not do:**

- It does not hide *which* server you visit.
- It does not say that the site is honest: only that you are really talking to that domain. *paypa1.com* can have a flawless certificate.
- It does not protect you from the site itself or from malware on your device.

The usual attack does not touch the cryptography at all: a false page and a hurried person.
{{homoglyph}}
@world
In 2010 a browser extension called Firesheep let anyone in a café take over other guests’ Facebook sessions with a click. Within two years the large sites had switched to HTTPS everywhere.
@test
? A page has a padlock. What do you know?
+ The connection to exactly this domain is encrypted and authenticated
- The operator is trustworthy
- The page is free of viruses
! Check the name itself.
? What can your internet provider usually still see?
+ Which server you connect to and how much data flows
- The text of the page
- Your password
! Metadata.
@mission
Order the steps by letters: S = send data, C = check certificate, K = key exchange, D = DNS lookup. Write the four letters in the order in which they happen.
%% answer | DKCS | Four letters
@further
- The other two everyday situations: [[messaging]] and [[login]].

=== forward-secrecy | Perfect forward secrecy | 8 | modern,protocols
@concept
A key stolen tomorrow must not open yesterday’s messages. So create a new key for each conversation and *destroy it afterwards*.
@why
Storage is cheap. A patient enemy records everything encrypted today and waits for the server’s key: through theft, a court order, a bug. If the long-term key opens the recordings, all of the past lies open.
@how
**Without:** the client encrypts the session key with the server’s RSA key. Whoever obtains this one key later can decrypt every recorded session.

**With:** both sides use **ephemeral** Diffie–Hellman (the E in ECDHE). The long-term key only *signs*. After the conversation both delete their secret numbers $a$ and $b$. Then *nobody* can calculate $g^{ab}$ again, not even the participants.
@watch
{{pfs}}
@try
Steal the long-term key in both cases. Which recordings open?
@break
What it does not protect against: someone *active* at the moment itself, stored plain copies on the devices, and a future quantum computer, which can solve Diffie–Hellman from the recording. Hence the hurry to combine it with post-quantum methods: [[threats]].

Implementation counts too: some servers kept “temporary” keys for weeks or stored session tickets under one fixed key.
@world
In 2013 the US government demanded the private TLS key of the mail service Lavabit. The key would have opened recorded traffic of *all* 400,000 users, as forward secrecy was not used throughout. The owner, Ladar Levison, first delivered it on paper in 4-point type, and then closed the service. After Heartbleed (2014), sites with forward secrecy had far less to fear. TLS 1.3 makes it compulsory.
@test
? What is the job of the long-term key with forward secrecy?
+ Only to sign
- To encrypt the session key
- Nothing
! It proves identity and opens nothing.
? What must happen to the ephemeral secrets?
+ They must be deleted after use
- They must be archived
- They must be published
! Only then is the past safe.
@mission
In ECDHE, what does the last E stand for?
%% answer | EPHEMERAL | One word
@further
- Taken to the limit, a new key for *every message*: [[messaging]].

=== messaging | What happens when you send a message | 11 | modern,protocols
@concept
**End-to-end encryption**: only the devices of sender and receiver can read. The service in between carries sealed envelopes. A new key is used for each message.
@why
With HTTPS alone the *operator* sees everything: messages are encrypted to the server and lie open there. End-to-end takes the operator out of the circle.
@how
The Signal protocol (Trevor Perrin and Moxie Marlinspike), also used by WhatsApp:

1. **First contact (X3DH, now PQXDH).** Your partner’s phone has stored several public keys on the server in advance. You combine three or four Diffie–Hellman exchanges, and can write even while they are offline.
2. **Symmetric ratchet.** Each message key is a hash of the last: $K_{i+1}=H(K_i)$. The old one is deleted. No way *back*.
3. **Diffie–Hellman ratchet.** With each reply, fresh key shares are mixed in. A thief who copied the state loses access after a few messages: the conversation **heals**.
4. **Encryption** with AES or ChaCha20 and a MAC.
@watch
{{ratchet}}
@try
Steal the state at some message. Which can be read, before and after?
@break
- **Wrong key**: the server could give you a false key. So compare the *safety number* or the QR code in person.
- **The ends**: a phone with spyware, a screenshot, an unencrypted cloud backup.
- **Metadata**: who, when, how often. Signal stores very little; others more.

A court cannot obtain from the operator what the operator does not have. Hence the political quarrel about back doors, which has lasted since the *Clipper chip* of 1993. A back door knows no difference between good and bad visitors: in 2024 it emerged that intruders had used the lawful-interception systems of US telephone companies.
@world
In response to a subpoena of 2016, Signal could provide two pieces of information: when the account was created and when it was last connected. Nothing else was stored.
@test
? What does the symmetric ratchet alone achieve?
+ Earlier messages stay safe if the current key is stolen
- Later messages stay safe
- It hides the partner
! Hashes cannot be reversed. Healing comes from the second ratchet.
? What does comparing safety numbers prevent?
+ A false key inserted by the server
- Spam
- Loss of the phone
! It is the authentication step.
@mission
Which property describes a conversation becoming safe again after a theft? Answer with the verb used above: the conversation…
%% answer | HEALS;HEAL | One word
@further
- Groups of thousands: the MLS standard, RFC 9420 (2023), uses a tree of keys.

=== login | What happens when you log in | 10 | modern,protocols,passwords
@concept
Logging in means convincing a computer that you are you. There are three kinds of evidence: something you **know**, **have** or **are**. The newest method, passkeys, uses signatures and sends no secret at all.
@why
A password is a secret that you must *tell* in order to use. Whoever hears it once has it for ever. A signature proves that you hold a secret without giving it away.
@how
**Password.** Sent through TLS; the server calculates Argon2 with the stored salt and compares. [[password-hashing]]

**Second factor (TOTP).** Phone and server share a secret; both compute HMAC(secret, current half-minute) and cut it to six digits. [[hmac]]

**Passkey (WebAuthn).**

1. At registration your device creates a key pair *for this domain* and sends the public key.
2. At login the server sends a random number, the **challenge**.
3. After fingerprint or PIN, your device signs the challenge *and the domain name*.
4. The server checks with the public key.

Your fingerprint never leaves the device. The server stores nothing worth stealing.

**After that**, a *session cookie*: a random number that says “already checked”.
@watch
{{login}}
@try
Choose the method, then let the attacker set up a false page.
@break
| Attack | Password | + TOTP | Passkey |
| Database stolen | bad | better | harmless |
| Reused password | bad | better | impossible |
| Phishing page | bad | **bad** (code is passed on live) | fails: wrong domain |
| Session cookie stolen | bad | bad | bad |

The domain name in the signature is the decisive idea: *you* can be deceived by paypa1.com, your device cannot.
@world
Google gave its more than 85,000 employees hardware keys in 2017 and reported no successful phishing takeover of a work account since. Codes by text message are the weakest second factor: criminals have phone numbers transferred to their own SIM card.
@test
? Why does phishing fail with passkeys?
+ The signature is bound to the real domain
- They are longer
- The page cannot load
! The device finds no key for the false name.
? What does the server store for a passkey?
+ Only the public key
- Your fingerprint
- Your password
! Nothing secret.
@mission
Passkeys: what does the server send for the device to sign?
%% answer | CHALLENGE;A CHALLENGE;THE CHALLENGE;RANDOM CHALLENGE | One word
@further
- Proving knowledge without revealing anything, taken seriously as theory: [[zero-knowledge]].

=== zero-knowledge | Zero-knowledge proofs | 11 | modern,protocols
@concept
Convince someone that you know a secret, without revealing *anything* else about it. Not even a hint.
@why
Prove that you are over 18 without showing your date of birth. That a transaction is valid without naming the amount. In 1985 Goldwasser, Micali and Rackoff asked how much knowledge a proof *must* give away. The surprising answer: none.
@how
**The cave.** A ring-shaped passage has a locked door at the back. Peggy says she knows the word. She goes in, left or right, unseen. Victor calls *left!* or *right!*, and she has to come out there. Without the word she succeeds half the time. After 20 rounds: one in a million.

**Schnorr’s protocol.** Peggy knows $x$ with $y=g^x$:

1. She chooses a random $r$ and sends $t=g^r$.
2. Victor sends a random $c$.
3. She answers $s=r+cx$.
4. Victor checks $g^s=t\cdot y^c$.

**Three properties:** *complete* (honest proof succeeds), *sound* (cheats are caught), *zero knowledge*: Victor could have produced such transcripts **by himself**, by first choosing $s$ and $c$ and computing $t=g^sy^{-c}$. What you could have made yourself teaches you nothing.
@watch
{{zk}}
@try
Try to cheat. How many rounds do you survive?
@break
If Peggy uses the same $r$ twice, two equations give $x=(s_1-s_2)/(c_1-c_2)$. The familiar nonce catastrophe. That is even how one *proves* soundness: whoever can answer two questions knows $x$.

**Fiat–Shamir**: replace Victor by a hash, $c=H(t,\ldots)$. The proof becomes a signature that everyone can check. If you forget to hash one of the values, proofs can be forged: the *Frozen Heart* bugs of 2022.
@world
zk-SNARKs prove arbitrary calculations in a few hundred bytes. Zcash has used them since 2016 to hide amounts and parties. In 2025 Google and others began to use them for age checks with digital identity cards.
@test
? A cheat survives 10 rounds with probability 1 in…
= 1024
! 2 to the 10.
? How is “zero knowledge” shown?
+ The verifier could have generated the transcript alone
- The transcript is encrypted
- The verifier is honest
! The simulator argument.
@mission
Schnorr with exponents modulo 11: $r=4$, $c=3$, $x=5$. What is $s=r+cx\bmod11$?
%% answer | 8 | A number
@further
- *How to Explain Zero-Knowledge Protocols to Your Children* (Quisquater and others, 1989) tells the cave as a story of Ali Baba.

=== shamir | Secret sharing | 9 | modern,protocols,algebra
@concept
Split a secret into $n$ pieces so that any $k$ of them restore it, while $k-1$ reveal *absolutely nothing*.
@why
One copy of a master key can be lost. Several copies can be stolen. Cutting it in halves gives each holder half of the information. You want redundancy *and* secrecy.
@how
Two points determine a straight line. One point does not: every line through it is possible. Adi Shamir, 1979:

1. The secret is $a_0$. Choose random $a_1,\dots,a_{k-1}$.
2. $f(x)=a_0+a_1x+\dots+a_{k-1}x^{k-1}\pmod p$.
3. Person $i$ receives $f(i)$.
4. Any $k$ people find $f(0)=a_0$ by Lagrange interpolation:

$$f(0)=\sum_{j}y_j\prod_{m\neq j}\frac{x_m}{x_m-x_j}$$

**Worked example** ($k=2$, $p=17$): secret 9, $f(x)=9+5x$. Shares: $f(1)=14$, $f(2)=2$, $f(3)=7$. From 1 and 2: $14\cdot2-2\cdot1=26\equiv9$ ✓.

With $k-1$ shares every secret is still *equally likely*: perfect security, as with the one-time pad. No computer changes that.
@watch
{{shamir}}
@try
Take one share too few and look at the possible secrets.
@break
The mathematics is perfect; people are not. A dishonest participant can hand in a false share and spoil the result (*verifiable* sharing solves that). And when the secret is put together, it exists *in one place* for a moment. That is the weak point which [[threshold]] cryptography removes.
@world
The keys to the internet’s DNS root are held by people around the world, seven of whom have key shares for recovery. A Bank of England legend has it that the vaults needed several keys held by different people; the idea is as old as the lock.
@test
? A 3-of-5 scheme. What do two people learn together?
+ Nothing
- Two thirds of the secret
- The first digits
! Every value remains equally possible.
? What degree has the polynomial for k = 4?
= 3
! k − 1.
@mission
$k=2$, $p=17$. The shares are $(1,14)$ and $(3,7)$. What is the secret $f(0)$? (Slope: $(7-14)/2$ mod 17.)
%% answer | 9 | A number
@further
- George Blakley found a geometric version in the same year: planes that meet at one point.

=== threshold | Threshold cryptography | 8 | modern,protocols
@concept
Several devices sign or decrypt *together* without the key ever being assembled. Not even for a microsecond, not anywhere.
@why
Secret sharing protects the key in storage. When it is used, it lies complete in one computer’s memory. Threshold cryptography closes that gap.
@how
It uses linearity. Schnorr signatures have the form $s=k+c\,x$. Suppose that the key is split $x=x_1+x_2$ and the nonce $k=k_1+k_2$:

$$s_1=k_1+c\,x_1,\qquad s_2=k_2+c\,x_2,\qquad s_1+s_2=k+c\,x=s$$

Each calculates a *part of the signature* with their part of the key. The sum is an ordinary signature; nobody can tell how many were involved.

With Shamir shares in place of simple sums this works for $k$ of $n$. Even the key can be created in distributed form (*DKG*), so that it has never existed anywhere.

More generally, **multi-party computation** (Yao, 1982): several parties calculate a joint function of their secrets without showing them. Example: two millionaires find out who is richer without naming a sum.
@watch
The basis, shares that add up:
{{shamir}}
@try
Two shares of $x$: 7 and 9 (mod 11), two nonce shares 3 and 5, $c=2$. Calculate both partial signatures and the sum.
@break
The difficulty is *simultaneity*. If a participant chooses their nonce share after seeing the others’, they can influence the sum. Early protocols fell to this. FROST (2020, RFC 9591) binds each to their choice in advance.

And: threshold protects against the theft of *single* devices, not against a shared error in the software of all.
@world
Crypto exchanges sign transfers with it so that no single employee and no single server can steal. In 2008 Danish sugar-beet farmers held the first commercial auction with multi-party computation: nobody saw the farmers’ bids, not even the operator.
@test
? What is the difference from secret sharing?
+ The key is never assembled, even in use
- It is quicker
- It needs no mathematics
! Only partial results are combined.
? Why do Schnorr signatures suit this so well?
+ They are linear: parts can be added
- They are short
- They need no nonce
! s = k + cx.
@mission
From *Try it yourself*: $s=s_1+s_2 \bmod 11$. What is $s$?
%% answer | 7 | A number
@further
- *Homomorphic encryption* (Gentry, 2009) goes further: one calculates with encrypted data without decrypting it.
`);
