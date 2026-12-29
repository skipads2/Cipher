CA.module({ n: 'VII', id: 'm7', title: 'The mathematics behind it', blurb: 'From clock arithmetic to finite fields, probability, entropy and complexity: intuition first, then formulas.', intro: 'You know engineering mathematics. This module adds the discrete kind: whole numbers that wrap round. Each topic has a calculator, a worked example and one real use.' }, String.raw`
=== modular | Modular arithmetic | 10 | mathematics,number theory
@concept
Arithmetic on a clock. After 12 comes 1. Only the *remainder* matters. In engineering you know it as phase: an angle of 370° is 10°.
@why
Ciphers need numbers that never grow without limit and operations that can be undone exactly, with no rounding. Remainders give both. They also destroy the sense of size, and that is what makes reversal hard.
@how
$a \bmod m$ is the remainder on dividing $a$ by $m$, from 0 to $m-1$. The rules:

$$(a+b)\bmod m = \big((a\bmod m)+(b\bmod m)\big)\bmod m$$
$$(a\cdot b)\bmod m = \big((a\bmod m)(b\bmod m)\big)\bmod m$$

So you may reduce *at any time*. **Worked example:** $7^4 \bmod 10$. $7^2=49\equiv9$, $9^2=81\equiv1$. You never had to compute 2,401.

**Negative numbers:** $-3 \bmod 26 = 23$, since $-3+26=23$. Many programming languages return −3 here, which is a common bug.

**Fast powers.** For $5^{117} \bmod 19$, write $117 = 64+32+16+4+1$ and square repeatedly. Seven squarings replace 116 multiplications. For a 2,048-bit exponent it is about 3,000 steps rather than $2^{2048}$.
@watch
{{clock}}
@try
{{congr}}
{{game:clock}}
@break
Plot $f(x)=3x \bmod 101$ and it is a zigzag of lines: easy to invert. Plot $f(x)=3^x \bmod 101$ and it looks like noise. That is the difference between multiplying and raising to a power, and the root of [[diffie-hellman]].
{{dlog}}
@world
The last digit of an ISBN, credit card number or IBAN is a remainder. An IBAN, read as a number with its letters replaced, must give remainder 1 on division by 97.
@test
? What is 100 mod 26?
= 22
! 100 − 78.
? What is −5 mod 26?
= 21
! Add 26.
? What is 2^10 mod 7?
= 2
! 2³ = 8 ≡ 1, so 2⁹ ≡ 1 and 2¹⁰ ≡ 2.
@mission
It is Tuesday. What day will it be in 1,000 days?
%% answer | MONDAY | Day of the week
@further
- Same remainder, same class: [[congruences]].

=== congruences | Congruences | 9 | mathematics,number theory
@concept
Two numbers are **congruent** modulo $m$ if they leave the same remainder: $38\equiv12\pmod{26}$. It behaves almost like an equals sign.
@why
Gauss introduced the notation in 1801, aged 24. It lets you solve equations as in ordinary algebra, with one trap: division.
@how
$a\equiv b \pmod m$ means that $m$ divides $a-b$. You may add, subtract, multiply and raise to powers on both sides.

**You may not simply divide.** $6\equiv16\pmod{10}$, but $3\not\equiv8$. You may cancel $c$ only when $\gcd(c,m)=1$.

**Solving $ax\equiv b\pmod m$**, with $g=\gcd(a,m)$:

- $g$ does not divide $b$: no solution.
- $g$ divides $b$: exactly $g$ solutions.

**Worked example.** $7x\equiv3\pmod{26}$: one solution, as $\gcd=1$. $7^{-1}\equiv15$, so $x\equiv45\equiv19$. Check: $133=5\cdot26+3$ ✓.

$4x\equiv2\pmod{26}$ has two: 7 and 20. $4x\equiv3$ has none, since $4x$ is always even.
@watch
{{congr}}
@try
Set $a=13$, $m=26$ and try different values of $b$. When is there a solution?
@break
The case $g=2$ is exactly why an [[affine]] cipher with even $a$ cannot be decrypted: two plaintext letters for each ciphertext letter.
@world
Two keys, one equation: from two known letters of an affine cipher you subtract and get $a(p_1-p_2)\equiv c_1-c_2$, a single congruence. If $p_1-p_2$ is even or 13, choose another pair.
@test
? How many solutions has 4x ≡ 2 (mod 26)?
= 2
! gcd 2 divides 2.
? Is 6 ≡ 16 (mod 10) divisible by 2 on both sides with the modulus unchanged?
+ No, 2 and 10 share a factor
- Yes, always
! 3 and 8 are not congruent mod 10. (They are mod 5.)
? Solve 3x ≡ 1 (mod 7).
= 5
! 15 = 2 × 7 + 1.
@mission
Solve $5x\equiv4 \pmod{26}$.
%% answer | 6 | x
@further
- Several congruences at once: [[crt]].

=== primes | Prime numbers | 11 | mathematics,number theory
@concept
Numbers with exactly two divisors: 2, 3, 5, 7, 11… Every whole number is a product of primes in only one way. They are the atoms of multiplication.
@why
Multiplying two 1,024-bit primes takes a microsecond. Finding them again from the product takes, as far as anyone knows, far longer than the age of the universe. [[rsa]] is built on that difference.
@how
**Are there enough?** Near $N$ about one number in $\ln N$ is prime. For 1,024 bits, $\ln 2^{1024}\approx710$, so among odd numbers one in 355. There are around $10^{305}$ primes of that size. They will not run out, and two people will never pick the same one, if the random generator is sound.

**Euclid’s proof** that there is no last prime: multiply all known primes and add 1. The result has a prime factor that is not on the list.

**Testing without factoring.** For prime $p$, $a^{p-1}\equiv1\pmod p$. If that fails, $p$ is composite. The **Miller–Rabin** test strengthens it: a composite survives one round with probability at most $\tfrac14$, forty rounds at most $4^{-40}$.

**Worked example.** Is 91 prime? $2^{90}\bmod91=64\ne1$. No, and we know it without having found $7\times13$.
@watch
{{sieve}}
@try
{{primetest}}
@break
Weak primes break strong systems. In 2012 two teams collected millions of public keys from the internet and computed gcds. About 0.2% of the RSA keys had a prime *in common* with another, because devices had generated them just after start-up with too little randomness. A shared prime falls out at once: $\gcd(n_1,n_2)=p$.
{{factor}}
@world
The largest known prime, found in October 2024, is $2^{136279841}-1$, with 41,024,320 digits. It is of no use in cryptography: everyone knows it.
@test
? About one in how many numbers near 2^1024 is prime?
+ 710
- 2
- 1,000,000
! The natural logarithm of 2^1024.
? Two RSA moduli share a prime. How does an attacker find it?
+ With the greatest common divisor
- With brute force
- They cannot
! The gcd takes microseconds.
@mission
$n_1 = 143$ and $n_2 = 187$ are two “RSA moduli” from a badly made router. Find the shared prime.
%% answer | 11 | A prime
@further
- In 2002 Agrawal, Kayal and Saxena, two of them undergraduates when the project began, showed that primality can be *proved* in polynomial time.

=== gcd | GCD and Euclid’s algorithm | 9 | mathematics,number theory
@concept
The greatest common divisor of two numbers is the largest that divides both. Euclid’s 2,300-year-old way to find it works even for numbers of 600 digits.
@why
Cryptography constantly asks: *do these have a common factor?* If not, they are **coprime** and division works. Factoring both to find out would be hopeless. Euclid avoids factoring.
@how
The insight: any common divisor of $a$ and $b$ also divides $a-b$, and so the remainder $a\bmod b$. Hence

$$\gcd(a,b)=\gcd(b,\;a\bmod b), \qquad \gcd(a,0)=a$$

**Worked example**, $\gcd(252,198)$:

~~~
252 = 1·198 + 54
198 = 3·54  + 36
 54 = 1·36  + 18
 36 = 2·18  + 0      →  18
~~~

Geometrically: cover a 252 × 198 rectangle with the largest possible squares, then the leftover strip, and so on. The last square has side 18.

**Speed.** Every two steps at least halve the number, so for $n$ digits there are at most about $5n$ divisions (Lamé, 1844). The worst case is neighbouring Fibonacci numbers.
@watch
{{euclid}}
@try
Try 987 and 610: Fibonacci numbers. Then two numbers ending in 00.
@break
It is one of the attacker’s favourite tools. A gcd exposes shared primes in RSA keys ([[primes]]), a faulty signature ([[fault-attacks]]), and the period in Shor’s algorithm ([[shor]]).
@world
Euclid’s *Elements*, Book VII, about 300 BC. Donald Knuth called it the granddaddy of all algorithms: the oldest nontrivial one that has survived to the present day.
@test
? gcd(48, 36) = ?
= 12
! 48 = 36 + 12; 36 = 3 × 12.
? Two numbers with gcd 1 are called…
+ Coprime
- Prime
- Congruent
! They need not be prime themselves: 8 and 9 are coprime.
@mission
$\gcd(1071, 462)$
%% answer | 21 | The greatest common divisor
@further
- Keep notes while calculating and you get an inverse for free: [[extended-euclid]].

=== extended-euclid | The extended Euclidean algorithm | 11 | mathematics,number theory
@concept
Euclid’s algorithm, plus bookkeeping. It also finds whole numbers $x$ and $y$ with $ax+by=\gcd(a,b)$.
@why
If the gcd is 1, then $ax+by=1$. Read modulo $b$ it says $ax\equiv1$: so $x$ is the inverse of $a$. This is how every RSA private key is computed.
@how
Carry two extra columns. Every row satisfies $r = a\,x + b\,y$. Start with $(a,1,0)$ and $(b,0,1)$, and subtract $q$ times the lower row from the upper.

**Worked example**: the inverse of 17 modulo 3120 (a small RSA key):

| q | r | x (for 17) |
| | 3120 | 0 |
| | 17 | 1 |
| 183 | 9 | −183 |
| 1 | 8 | 184 |
| 1 | 1 | −367 |

$17\cdot(-367)\equiv1\pmod{3120}$, and $-367+3120=2753$. Check: $17\times2753=46801=15\times3120+1$ ✓.
@watch
{{euclid:ext}}
@try
Find the inverse of 5 modulo 26 and compare with [[affine]].
@break
Anyone who knows $\varphi(n)$ can run exactly this calculation. RSA’s whole security rests on $\varphi(n)$ being unknown to outsiders: the *algorithm* is public and quick, the *input* is secret.
@world
The existence of $x$ and $y$ is Bézout’s identity. With jugs: using a 3 litre and a 5 litre jug you can measure 1 litre, because $2\cdot3-1\cdot5=1$. With 4 and 6 litres you never can.
@test
? 17·x ≡ 1 (mod 3120). What is x?
= 2753
! −367 + 3120.
? When does a have an inverse modulo m?
+ When gcd(a, m) = 1
- When a is prime
- Always
! Otherwise ax + my can never equal 1.
@mission
Inverse of 11 modulo 26.
%% answer | 19 | A number from 0 to 25
@further
- With this you can build your own small RSA key: [[rsa]].

=== inverses | Multiplicative inverses | 8 | mathematics,number theory
@concept
The inverse of $a$ is the number that takes you back: $a\cdot a^{-1}\equiv1$. In ordinary numbers $5^{-1}=0.2$. Modulo 26 it is 21, a whole number.
@why
Decrypting is undoing. If encryption multiplies, decryption must divide, and on a clock *dividing* means *multiplying by the inverse*.
@how
An inverse exists exactly when $\gcd(a,m)=1$. Three ways to find it:

1. **Try**: for $m=26$, a table is enough.
2. **Extended Euclid**: quick for any size.
3. **Fermat**, for prime $m=p$: $a^{-1}\equiv a^{p-2}\pmod p$.

Inverses modulo 26:

| a | 1 | 3 | 5 | 7 | 9 | 11 | 15 | 17 | 19 | 21 | 23 | 25 |
| a⁻¹ | 1 | 9 | 21 | 15 | 3 | 19 | 7 | 23 | 11 | 5 | 17 | 25 |

**Worked example.** Modulo 7: $3\cdot5=15\equiv1$, so $3^{-1}=5$, and “4 divided by 3” is $4\cdot5=20\equiv6$. Check: $3\cdot6=18\equiv4$ ✓.
@watch
{{congr}}
@try
{{group}}
@break
The DSA signature equation is $s=k^{-1}(h+dr)$. Whoever learns $k$ solves it for the private key: $d=r^{-1}(sk-h)$. Inverses serve both sides impartially.
{{nonce}}
@world
In AES, the heart of the S-box is an inverse in a field of 256 elements, chosen because no simple linear equation describes it. See [[finite-fields]].
@test
? What is the inverse of 3 modulo 26?
= 9
! 27 = 26 + 1.
? Which has no inverse modulo 26?
+ 4
- 5
- 25
! 4 is even.
@mission
Modulo 11, what is 7 divided by 2?
%% answer | 9 | A number from 0 to 10
@further
- A matrix can have an inverse as well: [[matrices]].

=== fermat | Fermat’s little theorem | 9 | mathematics,number theory
@concept
For a prime $p$ and any $a$ not divisible by it: $a^{p-1}\equiv1\pmod p$. Powers always return to 1 after $p-1$ steps at the latest.
@why
It makes huge exponents small, gives inverses, and tests primes. Its generalisation proves that RSA decrypts correctly.
@how
**Why it holds.** Take the numbers $1,2,\dots,p-1$ and multiply each by $a$. Nothing collides, since $a$ has an inverse, so you obtain the same numbers in a different order. The products of both lists are equal:

$$a^{p-1}(p-1)! \equiv (p-1)! \pmod p$$

Cancel $(p-1)!$, which is coprime to $p$. Done.

For $p=7,\ a=3$ the list 1…6 becomes 3, 6, 2, 5, 1, 4.

**Worked example.** $2^{100}\bmod13$. As $2^{12}\equiv1$ and $100=8\cdot12+4$, the answer is $2^4=16\equiv3$.
@watch
{{fermat}}
@try
Find an $a$ for which the powers run through *all* the numbers before returning to 1. It is called a **generator**.
@break
As a prime test it has a gap. $561=3\cdot11\cdot17$ is composite, yet $a^{560}\equiv1$ for every $a$ coprime to it. There are infinitely many such **Carmichael numbers**. That is why practice uses Miller–Rabin.
{{primetest}}
@world
Fermat stated it in a letter in 1640, adding that he would send the proof if it were not too long. Euler proved it nearly a century later. Fermat had a habit of this.
@test
? What is 5^6 mod 7?
= 1
! p − 1 = 6.
? What is 3^100 mod 5?
= 1
! 3⁴ ≡ 1 and 100 is a multiple of 4.
? 561 passes Fermat’s test for every coprime base. It is…
+ Composite: a Carmichael number
- Prime
- Neither
! 3 × 11 × 17.
@mission
$2^{50} \bmod 11$
%% answer | 1 | A number from 0 to 10
@further
- For composite moduli: [[totient]] and [[euler]].

=== totient | Euler’s totient function | 8 | mathematics,number theory
@concept
$\varphi(n)$ counts the numbers from 1 to $n$ that share no factor with $n$. In other words: how many numbers can be inverted modulo $n$.
@why
It is the *hidden number* behind RSA. Whoever knows it can decrypt. Computing it is easy if you know the prime factors and apparently impossible if you do not.
@how
- prime $p$: $\varphi(p)=p-1$
- prime power: $\varphi(p^k)=p^k-p^{k-1}$
- coprime $a,b$: $\varphi(ab)=\varphi(a)\varphi(b)$

so for $n=pq$: $\varphi(n)=(p-1)(q-1)$. In general

$$\varphi(n)=n\prod_{p\mid n}\left(1-\frac1p\right)$$

**Worked example.** $\varphi(26)=\varphi(2)\varphi(13)=1\cdot12=12$: the twelve legal multipliers of the affine cipher. $\varphi(3233)=60\cdot52=3120$ for $3233=61\cdot53$.
@watch
{{totient}}
@try
Which $n$ up to 30 has the smallest $\varphi(n)/n$? (Think of many different small primes.)
@break
Knowing $\varphi(n)$ *is* the same as factoring. From $n=pq$ and $\varphi=n-(p+q)+1$ you get the sum $p+q$ and the product $pq$, and with them a quadratic equation. For 3233 and 3120: $p+q=114$, $x^2-114x+3233=0$, $x=53$ or $61$.
@world
“Totient” was coined by J. J. Sylvester in 1879, a lover of new words who also gave us *matrix* and *discriminant*.
@test
? φ(10) = ?
= 4
! 1, 3, 7, 9.
? φ(35) = ?
= 24
! 4 × 6.
? What does knowing φ(n) allow you to do for n = pq?
+ Factor n
- Nothing
- Find the next prime
! Sum and product give p and q.
@mission
$n=77$ and $\varphi(n)=60$. What is $p+q$?
%% answer | 18 | The sum of the primes
@further
- Next, the theorem that makes $\varphi$ useful: [[euler]].

=== euler | Euler’s theorem | 9 | mathematics,number theory
@concept
Fermat’s theorem for any modulus: if $\gcd(a,n)=1$, then $a^{\varphi(n)}\equiv1\pmod n$. **Exponents live on a clock too**, one with $\varphi(n)$ hours.
@why
RSA raises to the power $e$ and then to the power $d$, and must be back where it started. Euler says exactly when that works.
@how
The proof is the same as Fermat’s: multiply the $\varphi(n)$ invertible numbers by $a$; they are merely rearranged.

**Why RSA works.** Choose $d$ with $ed\equiv1\pmod{\varphi(n)}$, so $ed=1+k\varphi(n)$. Then

$$(m^e)^d=m^{1+k\varphi(n)}=m\cdot\left(m^{\varphi(n)}\right)^k\equiv m\cdot1^k=m \pmod n$$

(If $m$ shares a factor with $n$ it still works, by the Chinese remainder theorem.)

**Worked example.** The last two digits of $7^{2026}$: $\varphi(100)=40$, $2026=50\cdot40+26$, so $7^{26}$. As $7^4=2401\equiv1$, and $26=6\cdot4+2$, the answer is $7^2=49$.
@watch
{{euler}}
@try
{{rsa}}
@break
Small orders are dangerous. If $a$ has order 4, its powers visit only four values, and an exponent is known modulo 4 at once. This is why Diffie–Hellman uses a subgroup of large *prime* order: [[groups]].
@world
Euler published it in 1763, with no thought of any use. G. H. Hardy boasted in 1940 that number theory had no warlike purpose. Thirty-seven years later it guarded state secrets.
@test
? 3^40 mod 100 = ?
= 1
! φ(100) = 40 and gcd(3, 100) = 1.
? On which modulus are RSA exponents reduced?
+ φ(n)
- n
- 26
! Values mod n, exponents mod φ(n).
@mission
The last digit of $3^{2025}$. ($\varphi(10)=4$.)
%% answer | 3 | One digit
@further
- RSA standards use the slightly smaller $\lambda(n)=\mathrm{lcm}(p-1,q-1)$.

=== crt | Chinese remainder theorem | 9 | mathematics,number theory
@concept
If you know a number’s remainders modulo several coprime numbers, you know the number, up to their product.
@why
One large calculation becomes several small ones that can run independently. RSA decryption is about four times faster because of it.
@how
Sunzi, third to fifth century: *a number leaves 2 when divided by 3, 3 when divided by 5, 2 when divided by 7. What is it?*

For moduli $m_i$ with product $M$ and $M_i=M/m_i$:

$$x\equiv\sum_i r_i\,M_i\,(M_i^{-1}\bmod m_i)\pmod M$$

**Worked example.** $M=105$; $M_i=35,21,15$; inverses 2, 1, 1. $x=2\cdot70+3\cdot21+2\cdot15=233\equiv23$. Check: $23=7\cdot3+2=4\cdot5+3=3\cdot7+2$ ✓.

Each weight is constructed to be 1 for one modulus and 0 for all others, like basis vectors.
@watch
{{crt}}
@try
Set two remainders to 0 and the third to 1: you see one of the basis weights.
@break
**Håstad’s attack.** The same message $m$ is sent to three people with $e=3$. The attacker sees $m^3$ modulo $n_1,n_2,n_3$ and by CRT gets $m^3$ modulo the product. Since $m^3$ is smaller than that, it is the *true* $m^3$, and an ordinary cube root yields $m$. That is why RSA pads with randomness. A second attack is in [[fault-attacks]].
@world
Chinese generals are said to have counted soldiers this way: line up in threes, fives, sevens, and note only the leftovers. A nice story; the textbook problem is the documented part.
@test
? What condition must the moduli satisfy?
+ No common factors in pairs
- All must be even
- They must be equal
! They must be pairwise coprime.
? Up to what limit do remainders mod 3, 5 and 7 determine a number?
= 105
! 3 × 5 × 7.
@mission
$x\equiv1\pmod 3$, $x\equiv4\pmod 5$, $x\equiv6\pmod 7$. The smallest positive $x$?
%% answer | 34 | A number under 105
@further
- [[shamir]] secret sharing uses the same spirit: pieces that mean nothing alone.

=== groups | Groups | 11 | mathematics,algebra
@concept
A **group** is a set with one operation that you can always undo. Rotating a square, adding hours on a clock, multiplying modulo a prime: the same structure.
@why
Once you have proved something for “a group”, it holds for all of them. Diffie–Hellman was invented for numbers modulo $p$. It could be moved unchanged to elliptic curves, because it needs only a group.
@how
Four rules for a set $G$ and an operation $*$:

1. **Closure**: $a*b$ is in $G$.
2. **Associativity**: $(a*b)*c=a*(b*c)$.
3. **Identity**: some $e$ with $e*a=a$.
4. **Inverse**: for each $a$ some $a^{-1}$ with $a*a^{-1}=e$.

**Order.** The order of an element is how often you must apply it to return to $e$. **Lagrange**: it always divides the size of the group. In $\mathbb{Z}_7^*$ (6 elements) the orders can be only 1, 2, 3 or 6.

**Worked example** modulo 7: the powers of 2 are 2, 4, 1: order 3. Those of 3 are 3, 2, 6, 4, 5, 1: order 6. So 3 is a **generator**.
@watch
{{group}}
@try
Change the modulus to 8 for multiplication. Which elements must be left out? Is there a generator?
@break
If the group’s order is a product of small primes, the **Pohlig–Hellman** algorithm solves the discrete logarithm separately in each small part and joins the results by CRT. A group of size $2^{100}$ gives no security. A group of prime size $2^{256}$ on a good curve gives 128 bits.
{{dlog}}
@world
Évariste Galois created group theory and died after a duel in 1832, aged 20. Marian Rejewski used permutation groups exactly 100 years later on Enigma.
@test
? What are the possible orders of elements in a group of size 6?
+ 1, 2, 3, 6
- 1, 2, 3, 4, 5, 6
- Only 6
! Divisors of 6 (Lagrange).
? Is multiplication modulo 6 on {1, 2, 3, 4, 5} a group?
+ No: 2 × 3 = 0
- Yes
! Not closed, and 2 has no inverse.
@mission
What is the order of 2 modulo 11 under multiplication?
%% answer | 10 | Order
@further
- Two operations at once: [[rings-fields]]. A group made of points: [[ecc]].

=== rings-fields | Rings and fields | 9 | mathematics,algebra
@concept
A **ring** has addition, subtraction and multiplication. A **field** also has division (except by zero). Whole numbers are a ring; fractions are a field.
@why
It answers a practical question: *which steps may I invert?* In a field, every equation $ax=b$ with $a\neq0$ has exactly one solution, and all of linear algebra works.
@how
| Structure | + − | × | ÷ | Example |
| Group | yes | | | clock hours |
| Ring | yes | yes | not always | $\mathbb{Z}_{26}$, polynomials, matrices |
| Field | yes | yes | yes | $\mathbb{Q},\ \mathbb{R},\ \mathbb{Z}_p$ |

$\mathbb{Z}_m$ is a field **exactly when $m$ is prime**. In $\mathbb{Z}_{26}$, $2\cdot13=0$ although neither factor is zero. Such **zero divisors** can never have inverses.

**Worked example.** $\mathbb{Z}_5$: $1^{-1}=1,\ 2^{-1}=3,\ 3^{-1}=2,\ 4^{-1}=4$. All present, so it is a field.
@watch
{{field}}
@try
Compare 7 and 8. Find the zero divisors.
@break
If an algorithm assumes a field and gets a ring, strange things happen. Lenstra’s factoring method *uses* this: it computes on an elliptic curve modulo a composite $n$ as if it were a field. When a division fails, the failed gcd is a factor of $n$.
@world
Lattice cryptography lives in the ring of polynomials with coefficients modulo 3329 and the rule $x^{256}=-1$. Each ML-KEM key is made of a few elements of that ring. See [[lattices]].
@test
? For which m is Z_m a field?
+ m prime
- m even
- Every m
! Only then does every non-zero element have an inverse.
? Name a pair of zero divisors modulo 6: 2 and …
= 3
! 2 × 3 = 6 ≡ 0.
@mission
How many elements of $\mathbb{Z}_{26}$ have *no* multiplicative inverse (count 0)?
%% answer | 14 | Number
@further
- There are fields of size 256, though 256 is not prime. How? [[finite-fields]].

=== finite-fields | Finite fields | 12 | mathematics,algebra
@concept
Fields with finitely many elements. There is exactly one for each prime power: 2, 3, 4, 5, 7, 8, 9… up to 256 and beyond. Computers love $2^8=256$: one byte is one element.
@why
AES wants to add, multiply and *divide* bytes, and always get a byte. Modulo 256 does not work: $2\cdot128=0$. So a different multiplication is needed.
@how
Read a byte as a polynomial with coefficients 0 and 1: ‹01010011› $=x^6+x^4+x+1$.

- **Addition** is XOR. There is no carry, and every element is its own negative.
- **Multiplication** is polynomial multiplication, reduced modulo an *irreducible* polynomial, the “prime number” of this world. For AES: $x^8+x^4+x^3+x+1$, hex 11B.

**Worked example.** ‹57› · ‹02› in hex: doubling shifts left: ‹01010111› → ‹10101110› = ‹AE›. Again: ‹AE› · ‹02›: the shift gives ‹1 01011100›, nine bits, so XOR with 11B: ‹47›. All of AES multiplication reduces to this **xtime** step.

$$\{57\}\cdot\{83\} = \{\text{C1}\}, \qquad \{53\}^{-1}=\{\text{CA}\}$$
@watch
{{gf256}}
@try
Multiply 53 and CA. Then try the powers of 03: it generates all 255 non-zero elements.
@break
In a field of characteristic 2, squaring is *linear*: $(a+b)^2=a^2+b^2$. A cipher using only squares would be solved by linear algebra. AES’s inverse $a^{-1}=a^{254}$ is as far from linear as possible.
@world
Reed–Solomon codes over these fields correct scratched CDs, QR codes and pictures from *Voyager*. AES, [[gcm|GCM]] and [[shamir]] secret sharing are all built on the same arithmetic.
@test
? In GF(256), what is 57 + 83 (hex)?
= D4
! XOR: 01010111 ⊕ 10000011 = 11010100.
? Is there a field with 6 elements?
+ No, 6 is not a prime power
- Yes
! Only prime powers.
? What takes the place of a prime modulus?
+ An irreducible polynomial
- The number 256
- The S-box
! It cannot be factored.
@mission
Compute ‹80› · ‹02› in the AES field (hex). Shift, then XOR with 11B.
%% answer | 1B | Two hex digits
@further
- Follow it into the cipher: [[aes-steps]].

=== matrices | Matrices modulo 26 | 9 | mathematics,algebra
@concept
Matrix arithmetic works exactly as you know it. Only division changes: in place of $1/\det$ you use the *modular inverse* of the determinant.
@why
A matrix mixes several symbols at once, giving diffusion in a single step. Whether it can be undone is decided by one number.
@how
For $2\times2$:

$$K=\begin{pmatrix}a&b\\c&d\end{pmatrix},\qquad K^{-1}\equiv(ad-bc)^{-1}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}\pmod m$$

It exists exactly when $\gcd(\det K,m)=1$. No determinant *other than zero* is good enough: 13 fails modulo 26.

**Worked example.** $K=\begin{pmatrix}3&3\\2&5\end{pmatrix}$: $\det=9$, $9^{-1}\equiv3$,

$$K^{-1}\equiv3\begin{pmatrix}5&-3\\-2&3\end{pmatrix}\equiv\begin{pmatrix}15&17\\20&9\end{pmatrix}$$

Of all $26^4=456{,}976$ matrices, 157,248 are invertible: about 34%.
@watch
{{matrix}}
@try
Find a matrix that is its own inverse, for instance with $a=d=25$, $b=c=0$. Are there more interesting ones?
@break
Linear means solvable. $n$ known vectors determine an $n\times n$ matrix. See [[hill]] and [[known-plaintext]].
@world
Error-correcting codes, AES’s MixColumns and the public keys of lattice schemes are all matrices over finite sets. The last are safe for one reason only: a little *noise* is added, and Gaussian elimination fails. That is the subject of [[lattices]].
@test
? Is a matrix with determinant 4 invertible modulo 26?
+ No
- Yes
! 4 and 26 share the factor 2.
? What is det of (2 1; 3 4) mod 26?
= 5
! 8 − 3.
@mission
$K=\begin{pmatrix}2&1\\3&4\end{pmatrix}$, $\det\equiv5$, $5^{-1}\equiv21$. What is the upper-left entry of $K^{-1}$ modulo 26?
%% answer | 6 | 21 × 4 mod 26
@further
- Larger matrices are inverted by Gaussian elimination, using only modular inverses.

=== permutations | Permutations | 10 | mathematics,algebra,machines
@concept
A permutation is a rearrangement. A substitution alphabet, a transposition key, an Enigma rotor and an entire block cipher with a fixed key are all permutations.
@why
They can be composed, inverted and split into **cycles**, and that is enough to analyse machines nobody has shown you.
@how
There are $n!$ permutations of $n$ things. $26!\approx4\times10^{26}$.

**Cycles.** Follow each letter: A → D → C → A closes a cycle of length 3. Every permutation splits into cycles in only one way.

**Order.** Repeating it returns to the start after the *least common multiple* of the cycle lengths. Cycles of 3 and 4 give 12.

**Conjugation.** For any permutation $P$, $P^{-1}EP$ has the *same cycle lengths* as $E$. Only the names of the letters change.

**Why that mattered.** Enigma’s plugboard $P$ surrounds the rotors: $P^{-1}(\dots)P$. So Rejewski could read the cycle lengths from the intercepts and ignore the plugboard and its 150 million million settings.
@watch
{{perm}}
@try
{{rejewski}}
@break
A cipher that lies in a small group is weak: applying it twice is no better than once. Caesar twice is Caesar. It was not proved until 1992 that DES is *not* a group; if it had been, 3DES would have been worthless.
@world
Shuffling cards is a permutation too. Eight perfect “out-shuffles” return a 52-card deck to its original order.
@test
? How many permutations of 5 objects are there?
= 120
! 5!
? A permutation has cycles of lengths 4 and 6. After how many repetitions is everything back?
= 12
! lcm(4, 6).
? What does conjugation leave unchanged?
+ Cycle lengths
- The letters in each cycle
- Nothing
! The theorem behind the break of Enigma.
@mission
The permutation sends 1→3, 2→5, 3→1, 4→2, 5→4. What is its order?
%% answer | 6 | Least common multiple of the cycle lengths
@further
- A keyed block cipher picks $2^{128}$ out of $2^{128}!$ possible permutations: a vanishingly small, well-mixed selection.

=== probability | Probability and the birthday problem | 10 | mathematics,information theory
@concept
Security is a statement about probabilities: “the attacker’s chance is below $2^{-128}$”. And intuition about coincidences is reliably wrong.
@why
In a room of 23 people, two share a birthday with a chance above 50%. The same surprise halves the security of every hash function.
@how
For $N$ possibilities and $k$ draws, the probability of *no* match is

$$\prod_{i=0}^{k-1}\left(1-\frac iN\right)\approx e^{-k^2/2N}$$

It reaches one half at $k\approx1.18\sqrt N$. For 365: about 23. For a hash of $n$ bits: about $2^{n/2}$. The reason is the number of *pairs*: 23 people form 253.

**Two different questions:**

- Someone with *my* birthday (preimage): about $N$ tries.
- *Any two* alike (collision): about $\sqrt N$ tries.

**Worked example.** 8-digit random ticket numbers: $N=10^8$, and the first duplicate is expected after about 12,000 tickets.
@watch
{{birthday}}
@try
{{collide}}
@break
Bayes’ rule against false alarms: a test with 99% accuracy looks for something that occurs once in 10,000. If it fires, the chance that it is right is about 1%. Codebreakers must reckon the same way: a million wrong keys produce some “good” scores.
@world
In 2016 the *Sweet32* attack used birthdays against 64-bit blocks (3DES, Blowfish): after $2^{32}$ blocks, 32 gigabytes, repeats leak information. New ciphers therefore use 128-bit blocks.
@test
? How many bits must a hash have for 128-bit security against collisions?
= 256
! Collisions need 2^(n/2).
? Why are 23 people enough?
+ They form 253 pairs
- Birthdays are unevenly spread
- 23 is prime
! Each pair is a chance for a match.
@mission
A hash has 40 bits. About how many tries until a collision, as a power of two? Give the exponent.
%% answer | 20 | Exponent
@further
- Turing used Bayes’ rule daily at Bletchley and measured evidence in *bans* and *decibans*.

=== information | Information theory | 10 | mathematics,information theory
@concept
Information is surprise. “The sun rose” says little; “the sun did not rise” says a great deal. Shannon made that a number.
@why
He worked on speech encryption during the war, and his theory of communication (1948) and his theory of secrecy (written 1945, published 1949) grew from the same root. One asks how to get a message through noise; the other, how to hide it *in* noise.
@how
An event of probability $p$ carries $-\log_2p$ bits. A coin toss: 1. One of 8 equally likely: 3. The letter E ($p=0.127$): 3.0; Z ($p=0.0007$): 10.4.

**Redundancy.** 26 equally likely letters would carry $\log_226=4.7$ bits. Real English carries only about 1.0 to 1.5 bits per letter once context is considered. The rest, some 3.2 bits, is redundancy. Y cn rd ths wtht vwls.

Redundancy helps the receiver to correct errors and helps the attacker to recognise a solution.
@watch
{{entropy}}
@try
{{codes}}
@break
**Unicity distance**: the length from which only one key gives a sensible message:

$$U=\frac{H(K)}{D}$$

Simple substitution: $88.4/3.2\approx28$ letters. Caesar: $4.7/3.2\approx1.5$. DES over English text: a little over 2 blocks. A one-time pad: infinite. Compress before encrypting and $D$ falls and $U$ rises.
@world
Short cryptograms with a few dozen symbols, such as [[dorabella]] with 87, can be close to the limit where a solution can be verified at all. That explains why there are so many “solutions”.
@test
? How many bits does an event of probability 1/16 carry?
= 4
! −log₂(1/16).
? Unicity distance is the length after which…
+ Only one key is expected to give a sensible plaintext
- The key must be changed
- The message becomes unreadable
! Below it, no method can decide.
@mission
A key has 32 bits of entropy, and the language 3.2 bits of redundancy per letter. Unicity distance in letters?
%% answer | 10 | Letters
@further
- Working with the measure itself: [[entropy]].

=== entropy | Entropy | 10 | mathematics,information theory
@concept
Entropy is the *average* surprise of a source: how many yes/no questions you need, on average, to find out the result.
@why
It gives the true size of a secret. A key is not measured by its length but by the attacker’s uncertainty about it.
@how
$$H=-\sum_i p_i\log_2p_i$$

**Worked example.** A fair coin: $H=1$. A coin with 90% heads: $-(0.9\log_20.9+0.1\log_20.1)=0.137+0.332=0.469$ bits.

Letters of English on their own: about 4.18 bits, below the maximum of 4.70. After encryption it should reach the maximum.

**Shannon’s theorem on secrecy** in one line: perfect secrecy requires $H(K)\ge H(M)$. The key must be at least as uncertain as the message.

For passwords, the **min-entropy** $-\log_2p_{\max}$ matters more: attackers start with the most likely one. If 1% of people choose *123456*, an attacker needs only one try to open 1% of the accounts, whatever the average says.
@watch
{{entropy}}
@try
Paste English, then ciphertext from a simple substitution (the *same* entropy), then Vigenère, then Base64.
@break
A high measured value proves nothing. The digits of π have maximum entropy per digit and contain no uncertainty for anyone who knows them. A hash of the time of day *looks* random and has at most 17 bits (86,400 seconds). Statistics can expose bad randomness, but never certify good.
{{rng}}
@world
In thermodynamics the same formula was found by Boltzmann and Gibbs. Von Neumann is said to have advised Shannon to use the word *entropy*, since nobody knows what entropy really is, so in a debate he would always have the advantage.
@test
? What is the entropy of a fair 8-sided die, in bits?
= 3
! log₂ 8.
? What does simple substitution do to single-letter entropy?
+ Nothing
- Raises it to the maximum
- Lowers it
! It relabels symbols and keeps the probabilities.
? A key is SHA-256 of a 4-digit PIN. Its entropy is at most…
+ 13.3 bits
- 256 bits
- 128 bits
! A hash cannot create uncertainty.
@mission
A password is chosen uniformly from $2^{20}$ possibilities and then hashed to 256 bits. How many bits of entropy has the hash, at most?
%% answer | 20 | Bits
@further
- Where good randomness comes from: [[randomness]].

=== complexity | Computational complexity | 10 | mathematics
@concept
How does the effort grow when the problem gets bigger? That growth, not today’s speed of computers, divides *practical* from *hopeless*.
@why
Modern cryptography rests on asymmetry: the honest user’s work grows slowly (polynomially), the attacker’s explosively (exponentially). Each added bit costs you almost nothing and the enemy double.
@how
| Growth | n = 128 | n = 256 | Example |
| $n$ | 128 | 256 | XOR |
| $n^3$ | 2 million | 17 million | RSA decryption |
| $2^{n/2}$ | $1.8\times10^{19}$ | $3.4\times10^{38}$ | ECC discrete log |
| $2^n$ | $3.4\times10^{38}$ | $1.2\times10^{77}$ | AES key search |

Factoring lies in between: the **number field sieve** takes about

$$\exp\!\left(1.92\,(\ln n)^{1/3}(\ln\ln n)^{2/3}\right)$$

This is *sub-exponential*, which is why RSA needs 3,072 bits for the security that curves reach with 256.

**P and NP.** In NP you can *check* a solution quickly; in P you can *find* it quickly. If P = NP, public-key cryptography in its present form would be impossible. The reverse is not enough: a problem can be hard in the worst case and easy on average, and keys need *average* hardness.
@watch
{{growth}}
@try
{{sizes}}
@break
“Hard” has always meant “nobody has found a quick method yet”. In 1977 Rivest estimated 40 quadrillion years for factoring a 129-digit number, RSA-129. It took 17 years: in 1994 some 600 volunteers read the prize message, THE MAGIC WORDS ARE SQUEAMISH OSSIFRAGE. The algorithms had improved more than the computers.
@world
Merkle and Hellman’s knapsack system of 1978 used an NP-complete problem. The instances it produced were special, and Shamir broke it in 1982.
@test
? Why does a longer key favour the defender?
+ The defender’s work grows slowly, the attacker’s exponentially
- Attackers must type it in
- It takes more memory
! Asymmetry of growth.
? Is an NP-complete problem automatically a good basis for encryption?
+ No, typical instances may be easy
- Yes, always
! The knapsack system proved it.
@mission
An algorithm needs $2^n$ steps. For $n=40$ it takes 1 second. How many seconds for $n=50$?
%% answer | 1024 | Seconds
@further
- A new kind of machine changes the table: [[shor]].

=== number-theory | Number theory in one picture | 9 | mathematics,number theory
@concept
How do these pieces fit together? This lesson joins them into a map and builds a complete public-key system from them by hand.
@why
Individually they look like tricks. Together they are a chain: each lesson supplies what the next needs.
@how
~~~
remainders → congruences → gcd → inverses → totient → Euler → RSA
                              ↘ primes ↗          ↘ generators → Diffie–Hellman
~~~

**Build RSA with $p=5$, $q=11$:**

1. $n=55$ ([[primes]]).
2. $\varphi(n)=4\cdot10=40$ ([[totient]]).
3. $e=3$; $\gcd(3,40)=1$ ✓ ([[gcd]]).
4. $d=3^{-1}\bmod40=27$, since $81=2\cdot40+1$ ([[extended-euclid]]).
5. Encrypt $m=8$: $8^3=512=9\cdot55+17$, so $c=17$ ([[modular]]).
6. Decrypt: $17^{27}\bmod55$. $17^2=289\equiv14$, $17^4\equiv196\equiv31$, $17^8\equiv961\equiv26$, $17^{16}\equiv676\equiv16$. $27=16+8+2+1$: $16\cdot26=416\equiv31$, $31\cdot14=434\equiv49$, $49\cdot17=833\equiv8$ ✓ ([[euler]]).

Your message is back.
@watch
{{rsa}}
@try
Do the same with $p=3$, $q=11$, $e=7$. Check your $d$ with the tool.
{{euclid:ext}}
@break
Anyone who can factor 55 repeats steps 2 and 4 and has the key. For 55 that takes a second. That is the *entire* attack surface of the idea; the rest is implementation.
{{factor}}
@world
Real keys have 2,048 bits or more: $n$ has at least 617 decimal digits. The largest RSA challenge number factored in public so far has 829 bits (RSA-250, February 2020, about 2,700 core-years).
@test
? In the example, why must e be coprime to 40?
+ Otherwise it would have no inverse d
- To make it prime
- To be larger than 1
! Decryption requires the inverse.
? With n = 55 and e = 3, what is the ciphertext of m = 2?
= 8
! 2³.
@mission
$p=3$, $q=11$, $e=7$: $\varphi(n)=20$. What is $d$?
%% answer | 3 | d
@further
- You are now ready for [[rsa]] and [[diffie-hellman]].
`);
