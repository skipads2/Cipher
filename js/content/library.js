/* Reference material: cipher chart, glossary, formulas, timeline, evolution map, practice sentences, exam operation. */
(function () {
  const R = (y, keys, tell, weak, l) => ({ y, keys, tell, weak, l });
  CA.refs = {
    caesar: R('c. 50 BC', '25', 'English letter counts, slid along the alphabet as one block. IC near 0.067.', 'Try all 25 shifts, or match the tallest letter to E.'),
    rot13: R('1980s', '1', 'As Caesar with shift 13. Applying it twice restores the text.', 'There is no key. It hides spoilers, nothing more.'),
    atbash: R('c. 600 BC', '1', 'The letter chart is English in mirror image. IC near 0.067.', 'There is no key. Reverse the alphabet.'),
    affine: R('Modern teaching form', '311 useful', 'IC near 0.067, peaks at regular steps through the alphabet.', 'Two known letters give two congruences and both numbers.'),
    keyword: R('16th century', 'About 26! in theory, dictionary in practice', 'IC near 0.067. The end of the alphabet (V to Z) is often barely shifted.', 'Frequencies; then guess the keyword from the recovered alphabet.'),
    substitution: R('Antiquity', '26! ≈ 2⁸⁸', 'IC near 0.067, same peaks as English with other names. Repeated patterns.', 'Frequency, common words, or hill climbing with letter groups.'),
    homophonic: R('1401', 'Very many', 'More than 26 symbols, a nearly flat chart, numbers of equal length.', 'Repeated sequences and rare-letter neighbours; computer search as with Z408.'),
    nomenclator: R('c. 1380', 'A whole code sheet', 'Mostly numbers or symbols, a few of them rare and long: names and words.', 'Solve the letter part first, then guess names from context.'),
    vigenere: R('1553', '26ⁿ', 'IC between 0.038 and 0.050, repeats at distances with a common factor.', 'Kasiski or IC for the key length, then n Caesar ciphers.'),
    beaufort: R('1857', '26ⁿ', 'Indistinguishable from Vigenère by count. Encryption equals decryption.', 'As Vigenère, with reversed alphabets.'),
    gronsfeld: R('17th century', '10ⁿ', 'As Vigenère, but no letter moves more than 9 places.', 'As Vigenère, with only ten shifts for each position.'),
    trithemius: R('1508', '1', 'Low IC with no repeats at useful distances.', 'There is no key: subtract 0, 1, 2, 3…'),
    runningkey: R('19th century', 'All books', 'IC near 0.038, no period.', 'Key and message are both English: slide probable words.'),
    otp: R('1882, 1917', '26ᵐ for m letters', 'Perfectly flat. Nothing to measure.', 'Unbreakable if the key is random, secret, as long as the message and used once. Reuse is fatal.'),
    autokey: R('1586', '26ⁿ for a starter key of n letters', 'IC near 0.040, few repeats, no period.', 'Probable words spread along the message; a short starter key can be searched.'),
    alberti: R('1467', '26! · 26', 'IC falls between single and many alphabets.', 'Find where the disk was turned; within one setting it is a simple substitution.', 'alberti'),
    railfence: R('19th century', 'Fewer than the length', 'English letter counts in the normal places, unreadable order.', 'Try every number of rails.'),
    scytale: R('5th century BC (disputed)', 'A few dozen', 'English letter counts, letters of words at a fixed distance.', 'Try every width.'),
    columnar: R('17th century', 'n! for n columns', 'English letter counts, IC 0.067, no words.', 'Guess the width, match columns by letter pairs, or hill climb.'),
    double: R('Before 1914', 'n! · m!', 'As columnar, more thoroughly mixed.', 'Two messages of equal length with one key (multiple anagramming), or hill climbing.'),
    myszkowski: R('1902', 'Fewer than n!', 'As columnar. Repeated key letters are read across.', 'As columnar; try tied columns.'),
    route: R('19th century', 'Grid × route', 'English letter counts; the length is often a rectangle’s.', 'Try the factors of the length and the usual routes.'),
    polybius: R('2nd century BC', '25! or 1', 'Pairs of the digits 1 to 5 only.', 'Replace each pair by a symbol: a simple substitution.'),
    playfair: R('1854', '25! ≈ 2⁸³', 'Even length, no J, no doubled letter inside a pair.', 'Letter-pair counts, reversed pairs, probable words, simulated annealing.'),
    foursquare: R('1902', '(25!)²', 'Even length, 25 letters; doubled letters can occur in pairs.', 'Pair counts and hill climbing over two squares.'),
    twosquare: R('19th century', '(25!)²', 'Even length, 25 letters. About one pair in five is unchanged.', 'The transparent pairs show parts of words.'),
    hill: R('1929', '157,248 for 2 × 2', 'Flat single letters, uneven pairs or triples.', 'Linear: a few known letters solve the matrix.'),
    bifid: R('1901', '25! × period', '25 letters, IC near 0.045.', 'Find the period, then hill climbing.'),
    trifid: R('1902', '27! × period', '27 symbols, IC near 0.040.', 'Find the period, then hill climbing.'),
    adfgx: R('March 1918', '25! × n!', 'Only the letters A, D, F, G, X.', 'Messages with equal beginnings; today hill climbing on the transposition.', 'adfgvx'),
    adfgvx: R('June 1918', '36! × n!', 'Only the letters A, D, F, G, V, X. Even length.', 'As ADFGX: undo the transposition, and a simple substitution remains.'),
    nihilist: R('1880s', '25! · 25ⁿ', 'Numbers from 22 to 110.', 'The smallest and largest numbers in each column pin down the key digit.'),
    fracmorse: R('20th century', '26!', 'All 26 letters, fairly even, IC near 0.047.', 'Morse rules forbid many combinations; probable words.'),
    chaocipher: R('1918, method published 2010', '(26!)²', 'Practically flat.', 'Known plaintext shows how the alphabets move.'),
    morse: R('1840s', 'none', 'Dots, dashes and gaps.', 'It is an encoding: use the table.', 'morsekey'),
    base64: R('1987', 'none', 'Upper case, lower case, digits, + and /, often = at the end. Length a multiple of 4.', 'It is an encoding: decode it.'),
    hex: R('20th century', 'none', 'Digits 0 to 9 and letters A to F in pairs.', 'It is an encoding.', 'number-bases'),
    bacon: R('1605', 'none', 'Only two symbols, in groups of five.', 'Read groups of five.'),
    binary: R('1960s', 'none', 'Zeros and ones in groups of eight. Text in capitals begins 010.', 'Read as ASCII.', 'number-bases'),
    baudot: R('1870s', 'none', 'Zeros and ones in groups of five.', 'Use the ITA2 table; watch for the shift codes.')
  };

  CA.lines = ['The archive is closed until the inspector returns from the northern province.', 'Our courier will wait beside the fountain when the evening bells have finished.', 'Three trawlers left the harbour before sunrise and carried no lights.', 'The professor hid the second notebook behind a loose brick in the cellar.', 'Trust the lighthouse keeper but never mention the name of the ship.', 'Every machine on the third floor must be destroyed before the enemy arrives.', 'The violinist passed the envelope during the slow movement of the concert.', 'Snow has closed the mountain road and the supplies cannot reach the garrison.', 'We have reason to believe that the ambassador is reading our telegrams.', 'The key was changed at midnight and yesterday’s messages can no longer be read.', 'Send the photographs of the bridge by the usual route and burn the negatives.', 'A gardener with a red umbrella will ask you for the time of the last train.', 'The mathematician noticed that the same six letters opened every message.', 'Nobody saw the balloon rise because the whole town was watching the fire.', 'The treaty will be signed on Thursday unless the northern delegation objects.', 'Leave the blue suitcase under the third seat and walk away without looking back.', 'Their radio operator always begins with the weather and ends with his own name.', 'The old map shows a tunnel between the cathedral and the river wall.', 'Two of the four signatures on this document were written by the same hand.', 'The submarine will surface for eleven minutes at the edge of the eastern shoal.', 'Count the windows of the hotel and subtract the number of the room.', 'The baker’s daughter remembers a stranger who paid with foreign silver.', 'Deliver the crate to the museum and tell the curator that it contains fossils.', 'We must assume that every word spoken in this office has been overheard.', 'The clock in the station has been seven minutes slow since the visit of the engineer.', 'Hold the western gate until reinforcements arrive from beyond the river.', 'The librarian keeps a list of everyone who has borrowed the green atlas.', 'An honest mistake in the third line gave away the position of the entire fleet.', 'Tomorrow the watchman will be ill and the side entrance will be unlocked.', 'The message was short because the sender knew that every letter was a risk.'];

  CA.timeline = [
    ['c. 1900 BC', 'A scribe at Beni Hasan uses unusual hieroglyphs in the tomb of Khnumhotep II: often called the first deliberate alteration of writing, though meant to impress and not to conceal.', 'Making'],
    ['c. 1500 BC', 'A Mesopotamian tablet disguises a recipe for pottery glaze: perhaps the oldest known trade secret in writing.', 'Making'],
    ['c. 600 BC', 'Hebrew scribes use [[atbash]] in the Book of Jeremiah.', 'Making'],
    ['5th century BC', 'Sparta’s [[scytale]]. Whether it was really used for encryption is disputed.', 'Making'],
    ['2nd century BC', 'Polybius describes signalling with a 5 × 5 square: [[polybius]].', 'Making'],
    ['c. 50 BC', 'Julius Caesar shifts letters by three: [[caesar]].', 'Making'],
    ['c. 850', 'Al-Kindi in Baghdad describes [[frequency|frequency analysis]]. Every simple substitution is now breakable.', 'Breaking'],
    ['1401', 'A cipher of the Duke of Mantua uses several symbols for each vowel: [[homophonic]].', 'Making'],
    ['1467', 'Leon Battista Alberti turns a disk in mid-message: [[alberti]].', 'Making'],
    ['1518', 'Trithemius’s *Polygraphia*, the first printed book on cryptography, contains the square table: [[trithemius]].', 'Making'],
    ['1553', 'Giovan Battista Bellaso combines table and keyword. Posterity names it after [[vigenere|Vigenère]].', 'Making'],
    ['1586', 'Thomas Phelippes reads the letters of [[mary|Mary, Queen of Scots]]. She is executed the next year.', 'Breaking'],
    ['1605', 'Francis Bacon’s two-letter cipher hides messages in typefaces: [[bacon]].', 'Making'],
    ['17th century', 'The Rossignols create Louis XIV’s [[great-cipher|Great Cipher]].', 'Making'],
    ['1640', 'Fermat states his [[fermat|little theorem]].', 'Mathematics'],
    ['1763', 'Euler generalises it: [[euler]].', 'Mathematics'],
    ['c. 1795', 'Thomas Jefferson describes a [[jefferson|wheel cipher]].', 'Machines'],
    ['1844', 'Samuel Morse’s telegraph from Washington to Baltimore. Messages now pass through many hands: demand for ciphers rises.', 'Machines'],
    ['1854', 'Charles Wheatstone invents the [[playfair]] cipher.', 'Making'],
    ['1854', 'Charles Babbage breaks an autokey variant of Vigenère in private and does not publish it.', 'Breaking'],
    ['1863', 'Friedrich Kasiski publishes the general attack on Vigenère: [[kasiski]].', 'Breaking'],
    ['1882', 'Frank Miller describes a one-time pad for telegraphy; it is forgotten until 2011.', 'Making'],
    ['1883', 'Auguste Kerckhoffs: the system must not require secrecy. [[i-kerckhoffs]]', 'Making'],
    ['1893', 'Étienne Bazeries solves the Great Cipher after 200 years.', 'Breaking'],
    ['1912', 'The [[voynich|Voynich manuscript]] is acquired by Wilfrid Voynich.', 'Making'],
    ['1917', 'Room 40 reads the [[zimmermann|Zimmermann telegram]]. The United States enters the war.', 'Breaking'],
    ['1917', 'Gilbert Vernam’s teleprinter cipher; with Joseph Mauborgne it becomes the [[otp|one-time pad]].', 'Machines'],
    ['1918', 'Georges Painvin breaks [[adfgvx]] during the German spring offensive.', 'Breaking'],
    ['1918', 'Arthur Scherbius applies for the first patent on what will become [[enigma-overview|Enigma]].', 'Machines'],
    ['1920', 'William Friedman publishes *The Index of Coincidence*: [[ic]].', 'Breaking'],
    ['1929', 'Lester Hill encrypts with matrices: [[hill]].', 'Mathematics'],
    ['December 1932', 'Marian [[rejewski]] reconstructs the military Enigma’s wiring with group theory.', 'Breaking'],
    ['1939', 'The Poles give their results to Britain and France, five weeks before the war.', 'Breaking'],
    ['1940', 'The first British [[bombe]] runs at [[bletchley]]. In Washington the group under Frank Rowlett solves [[purple-story|Purple]].', 'Breaking'],
    ['1942', 'The first [[navajo|Navajo code talkers]] begin their service.', 'Making'],
    ['January 1942', 'The structure of the [[lorenz-story|Lorenz machine]] is worked out by Bill Tutte without anyone having seen it.', 'Breaking'],
    ['1943', 'The [[venona]] project begins on Soviet telegrams.', 'Breaking'],
    ['1944', 'Colossus, by Tommy Flowers: the first large programmable electronic computer.', 'Machines'],
    ['1948–49', 'Claude Shannon founds [[information|information theory]] and proves the one-time pad secure.', 'Mathematics'],
    ['1973', 'Clifford Cocks finds the later RSA method at GCHQ. It is secret until 1997.', 'Digital'],
    ['1976', 'Diffie and Hellman publish *New Directions in Cryptography*: [[diffie-hellman]].', 'Digital'],
    ['1977', '[[des]] becomes a standard, and [[rsa]] is invented.', 'Digital'],
    ['1978', 'McEliece builds public keys from error-correcting codes: [[code-based]].', 'Mathematics'],
    ['1979', 'Shamir shares secrets: [[shamir]]. Merkle grows trees of hashes: [[hash-signatures]].', 'Mathematics'],
    ['1984', 'Bennett and Brassard: [[bb84]].', 'Digital'],
    ['1985', 'Koblitz and Miller propose [[ecc|elliptic curves]]. Goldwasser, Micali and Rackoff define [[zero-knowledge]].', 'Mathematics'],
    ['1990', '[[kryptos]] is unveiled at the CIA. Biham and Shamir publish [[differential]] cryptanalysis.', 'Breaking'],
    ['1991', 'Phil Zimmermann publishes PGP. Strong encryption for everyone, and a three-year criminal investigation.', 'Digital'],
    ['1994', '[[shor|Shor’s algorithm]]. RSA-129 is factored by 600 volunteers.', 'Mathematics'],
    ['1995', 'Netscape publishes SSL 2.0, ancestor of [[tls]].', 'Digital'],
    ['1996', 'Paul Kocher’s [[timing-attacks|timing attacks]] and Lov [[grover|Grover’s]] search.', 'Breaking'],
    ['1998', '*Deep Crack* breaks DES in 56 hours.', 'Breaking'],
    ['2001', '[[aes]] becomes a standard after an open competition.', 'Digital'],
    ['2004', 'Xiaoyun Wang shows collisions in MD5: [[md5-sha1]].', 'Breaking'],
    ['2005', 'Oded Regev introduces learning with errors: [[lattices]].', 'Mathematics'],
    ['2009', 'Bitcoin joins hashes and signatures. Craig Gentry shows homomorphic encryption.', 'Digital'],
    ['2013', 'Edward Snowden’s documents show the scale of surveillance. HTTPS becomes the norm in the years that follow.', 'Digital'],
    ['2017', 'The first public SHA-1 collision.', 'Breaking'],
    ['2018', 'TLS 1.3.', 'Digital'],
    ['December 2020', 'Oranchak, Blake and Van Eycke solve the [[zodiac|Zodiac’s]] 340-character cipher after 51 years.', 'Breaking'],
    ['2023', 'Lasry, Biermann and Tomokiyo identify and decipher more than 50 lost letters of Mary, Queen of Scots.', 'Breaking'],
    ['August 2024', 'NIST publishes the first three [[nist-pqc|post-quantum standards]].', 'Digital'],
    ['2025', 'Two researchers find the plaintext of Kryptos K4 *in an archive*. It is not public, and the method has not been worked out in public.', 'Breaking']
  ];

  CA.formulas = [
    ['Shift', 'E(x)=(x+k)\\bmod 26,\\qquad D(y)=(y-k)\\bmod 26', 'Caesar, and one column of [[vigenere]]. Letters count from A = 0.'],
    ['Affine', 'E(x)=ax+b,\\qquad D(y)=a^{-1}(y-b)\\pmod{26}', 'Works only if $\\gcd(a,26)=1$. See [[affine]].'],
    ['Hill', '\\mathbf c=K\\mathbf p\\bmod 26,\\qquad K^{-1}=(\\det K)^{-1}\\,\\mathrm{adj}(K)', 'The determinant has to be coprime to 26. See [[matrices]].'],
    ['Index of coincidence', 'IC=\\frac{\\sum_i n_i(n_i-1)}{N(N-1)}', 'The chance that two letters picked at random are equal: 0.067 in English, 0.038 when flat. See [[ic]].'],
    ['Friedman’s key length', 'L\\approx\\frac{0.0265\\,N}{(0.065-IC)+N(IC-0.0385)}', 'An estimate only. The IC of the columns decides. See [[friedman]].'],
    ['Chi-squared', '\\chi^2=\\sum_i\\frac{(O_i-E_i)^2}{E_i}', 'How far observed counts are from expected ones. The smallest value wins. See [[statistical]].'],
    ['Entropy', 'H=-\\sum_i p_i\\log_2 p_i', 'Average surprise in bits. The most a key can be worth. See [[entropy]].'],
    ['Unicity distance', 'U=\\frac{H(K)}{D}', 'From this length only one key gives sense. $D\\approx3.2$ bits per letter in English. See [[information]].'],
    ['Birthday bound', 'k\\approx1.18\\sqrt{N}', 'So many draws give an even chance of a match. See [[probability]].'],
    ['Euclid', '\\gcd(a,b)=\\gcd(b,\\,a\\bmod b)', 'Until the remainder is zero. See [[gcd]].'],
    ['Bézout', 'ax+by=\\gcd(a,b)', 'If the gcd is 1, $x$ is the inverse of $a$ modulo $b$. See [[extended-euclid]].'],
    ['Fermat', 'a^{p-1}\\equiv1\\pmod p', 'For prime $p$ not dividing $a$. See [[fermat]].'],
    ['Euler', 'a^{\\varphi(n)}\\equiv1\\pmod n', 'For $\\gcd(a,n)=1$. The reason that RSA decrypts. See [[euler]].'],
    ['Totient', '\\varphi(n)=n\\prod_{p\\mid n}\\left(1-\\frac1p\\right),\\qquad\\varphi(pq)=(p-1)(q-1)', 'How many numbers can be inverted modulo $n$. See [[totient]].'],
    ['Chinese remainder', 'x\\equiv\\sum_i r_iM_i\\,(M_i^{-1}\\bmod m_i)\\pmod M', 'Remainders for coprime moduli determine the number. See [[crt]].'],
    ['RSA', 'c=m^e\\bmod n,\\quad m=c^d\\bmod n,\\quad ed\\equiv1\\pmod{\\varphi(n)}', 'Public $(n,e)$, private $d$. Never without padding. See [[rsa]].'],
    ['Diffie–Hellman', '(g^a)^b=(g^b)^a=g^{ab}\\pmod p', 'The listener sees $g^a$ and $g^b$ and still lacks $g^{ab}$. See [[diffie-hellman]].'],
    ['ElGamal', '(c_1,c_2)=(g^k,\\,m\\,h^k),\\qquad m=c_2\\,(c_1^{x})^{-1}', 'New $k$ for every message. See [[elgamal]].'],
    ['Point addition', '\\lambda=\\frac{y_2-y_1}{x_2-x_1},\\quad x_3=\\lambda^2-x_1-x_2,\\quad y_3=\\lambda(x_1-x_3)-y_1', 'For doubling: $\\lambda=(3x_1^2+a)/2y_1$. See [[ecc]].'],
    ['ECDSA', 's=k^{-1}(h+dr)\\pmod n', 'One repeated $k$ gives away $d$. See [[signatures]].'],
    ['Feistel round', 'L_{i+1}=R_i,\\qquad R_{i+1}=L_i\\oplus F(R_i,K_i)', 'Invertible for any $F$. See [[des]].'],
    ['AES S-box', 'S(x)=A\\,x^{-1}\\oplus\\mathtt{63}', 'Inverse in $GF(2^8)$, then an affine map. See [[subbytes]].'],
    ['CBC and CTR', 'C_i=E_K(P_i\\oplus C_{i-1}),\\qquad C_i=P_i\\oplus E_K(N\\,\\|\\,i)', 'Neither one detects tampering. See [[modes]].'],
    ['Keystream reuse', 'C_1\\oplus C_2=P_1\\oplus P_2', 'The key drops out. See [[nonces]].'],
    ['HMAC', 'H\\big((K\\oplus opad)\\,\\|\\,H((K\\oplus ipad)\\,\\|\\,m)\\big)', 'Two layers against length extension. See [[hmac]].'],
    ['Shamir', 'f(0)=\\sum_jy_j\\prod_{m\\ne j}\\frac{x_m}{x_m-x_j}\\pmod p', 'Any $k$ points determine a polynomial of degree $k-1$. See [[shamir]].'],
    ['Schnorr', 'g^s=t\\cdot y^c,\\qquad s=r+cx', 'Proof of knowing $x$. See [[zero-knowledge]].'],
    ['Linear bias', 'N\\approx\\frac{1}{\\varepsilon^2}', 'Known texts needed for a relation with bias $\\varepsilon$. See [[linear]].'],
    ['Learning with errors', '\\mathbf b=A\\mathbf s+\\mathbf e\\pmod q', 'Without $\\mathbf e$ it is school algebra. See [[lattices]].'],
    ['Qubit', '|\\psi\\rangle=\\alpha|0\\rangle+\\beta|1\\rangle,\\quad|\\alpha|^2+|\\beta|^2=1', 'Squares of amplitudes are probabilities. See [[qubits]].'],
    ['Grover', 'k\\approx\\frac\\pi4\\sqrt N', 'Number of passes; more is worse. See [[grover]].'],
    ['Mosca', 'x+y>z', 'Secrecy period plus changeover is longer than the time left: act now. See [[threats]].']
  ];

  CA.glossary = `AEAD|Authenticated encryption with associated data: secrecy and integrity in a single operation, with some data only authenticated.|gcm
Adversary|The imagined attacker, described by what they know, can do and want.|i-threat
AES|Advanced Encryption Standard: 128-bit blocks, keys of 128, 192 or 256 bits.|aes
Algorithm|A precise, finite recipe. In cryptography it is assumed to be public.|i-kerckhoffs
Alphabet, mixed|An alphabet in a changed order, usually built from a keyword.|keyword
Amplitude|The number in front of a quantum state. Its squared size is a probability; it can be negative and so cancel.|qubits
Annealing, simulated|A search that at first also accepts worse steps, and later hardly any.|annealing
Attack model|What the attacker is given: ciphertext only, known plaintext, chosen plaintext or chosen ciphertext.|attack-models
Authentication|Proof of who sent something, or of who is on the other end.|signatures
Autokey|A cipher whose key is continued by the message itself.|autokey
Avalanche effect|One input bit changes about half of all output bits.|block-stream
Back door|A deliberately built-in secret way past the protection.|messaging
Ban|Turing’s and Good’s unit of evidence: a factor of ten in the odds. A deciban is a tenth of it.|statistical
Base64|Writes three bytes as four printable characters. Not encryption.|base64
Bigram|Two neighbouring letters. TH is the most frequent in English.|digraphs
Birthday problem|Coincidences appear after about the square root of all possibilities.|probability
Bit|One yes/no decision; also the unit of information.|entropy
Black chamber|An office for secretly opening and reading letters, common in Europe from the 17th century.|i-eras
Block cipher|Encrypts blocks of fixed size.|block-stream
Bombe|An electromechanical machine that tested Enigma settings against a guessed text.|bombe
Brute force|Trying every key.|i-brute
CBC|Cipher block chaining: each block is mixed with the ciphertext before it.|modes
Certificate|A signed statement that a public key belongs to a name.|certificates
Challenge–response|Proof through a correct answer to a random question.|login
Checksum|A short number for detecting accidental errors. Offers no protection against intent.|hash-functions
Cipher|A method that works on letters or bits, not on meanings.|i-codes
Ciphertext|The encrypted message.|i-what
Clock arithmetic|See *modular arithmetic*.|modular
Code|Replaces words or phrases using a book. In everyday language, often confused with a cipher.|i-codes
Collision|Two different inputs with the same hash.|hash-functions
Colossus|The electronic machine built by Tommy Flowers to break the Lorenz cipher.|lorenz
Complexity|How effort grows with the size of the problem.|complexity
Confusion|Shannon: the relation between key and ciphertext should be complicated.|des
Congruent|Having the same remainder.|congruences
Constant time|Code whose running time does not depend on secrets.|timing-attacks
Coprime|Having no common divisor except 1.|gcd
Crib|A guessed piece of plaintext. Bletchley’s word, from school slang for a cheating aid.|cribs
Cryptanalysis|Reading messages without having been given the key.|i-branches
Cryptography|Designing methods of protection.|i-branches
Cryptology|Both together.|i-branches
CSPRNG|A cryptographically secure pseudo-random number generator.|randomness
CTR|Counter mode: encrypts numbers and uses the results as keystream.|modes
Depth|Two or more messages with the same key material. A gift.|lorenz
Differential cryptanalysis|Follows the difference between two texts through the rounds.|differential
Diffie–Hellman|Agreement on a shared secret over an open line.|diffie-hellman
Diffusion|Shannon: each plaintext symbol should affect many ciphertext symbols.|i-sub-trans
Digital signature|Made by one, checked by all.|signatures
Discrete logarithm|Finding $x$ from $g^x$ in a finite group.|hard-problems
ECB|Electronic codebook: each block on its own. Shows patterns. Not to be used.|modes
Elliptic curve|The curve $y^2=x^3+ax+b$, whose points form a group.|ecc
Encoding|Changes the form, not the secrecy. No key.|i-encoding
End-to-end encryption|Only the devices at both ends can read.|messaging
Enigma|A family of German rotor machines, in military use from 1926 to 1945.|enigma-overview
Entanglement|A shared quantum state that cannot be divided into two single ones.|entanglement
Entropy|Average surprise in bits; the measure of a secret’s size.|entropy
Ephemeral key|Created for one conversation and then deleted.|forward-secrecy
Factoring|Breaking a number down into primes.|primes
Feistel network|A structure that swaps halves and is invertible for any round function.|des
Field|A number system with all four operations.|rings-fields
Fractionation|Splitting letters into parts and scattering these.|bifid
Frequency analysis|Counting symbols and comparing with the language.|frequency
Garble|A corrupted passage. Encrypted messages often had to be repeated because of it, with fatal consequences.|lorenz
GCM|Galois/Counter Mode: CTR with an authentication tag.|gcm
Generator|An element whose powers run through the whole group.|groups
Group|A set with one invertible operation.|groups
Hash function|Any input, short output of fixed length, no way back.|hash-functions
Hill climbing|Change the key a little; keep it if the text looks better.|hill-climbing
HMAC|A keyed fingerprint made with a hash function.|hmac
Homophone|One of several symbols for the same letter.|homophonic
HTTPS|The web protocol HTTP inside TLS.|https
Index of coincidence|The chance that two letters picked at random are equal.|ic
Initialisation vector|A starting value that makes equal messages look different.|modes
Integrity|Certainty that nothing was changed.|i-secure
Interference|Amplitudes strengthen or cancel each other. The heart of every quantum algorithm.|qubits
Involution|An operation that undoes itself.|atbash
Kasiski examination|The distances between repeats reveal the key length.|kasiski
KEM|Key encapsulation mechanism: packs a random key for a public key.|nist-pqc
Kerckhoffs’s principle|Only the key needs to be secret.|i-kerckhoffs
Key|The secret that selects one of many transformations.|i-keys
Key schedule|Derives round keys from the main key.|addroundkey
Keyspace|The set of all possible keys.|i-brute
Keystream|The sequence mixed with the message in a stream cipher.|block-stream
Lattice|A regular grid of points in many dimensions.|lattices
Linear cryptanalysis|Uses slightly biased XOR relations.|linear
Lorenz SZ40/42|A German teleprinter cipher machine with twelve wheels, called Tunny at Bletchley.|lorenz
LSB|Least significant bit: the hiding place in pictures and sound.|image-steg
LWE|Learning with errors: linear equations with noise.|lattices
MAC|Message authentication code: a checksum with a key.|hmac
Man in the middle|An attacker who plays each side to the other.|diffie-hellman
Meet in the middle|Computing from both ends and comparing. The reason there is no 2DES.|meet-in-middle
Menu|The diagram of letter links from which a bombe was plugged up.|bombe
Merkle tree|Hashes of hashes up to a single root.|hash-signatures
Metadata|Who, when, where, how much: everything except the content.|metadata
Modular arithmetic|Calculating with remainders.|modular
Monoalphabetic|One fixed alphabet for the whole message.|i-mono-poly
Nomenclator|A cipher alphabet together with a small code list of names.|nomenclator
Nonce|A number used once per key.|nonces
Null|A meaningless symbol, inserted to mislead.|null-ciphers
One-time pad|A random key as long as the message, used once. Provably secure.|otp
One-way function|Easy forwards, hard backwards.|hard-problems
Oracle|Anything that answers the attacker’s questions, even with just an error message.|chosen-ciphertext
Order|The number of steps until an element returns to the identity.|groups
Padding|Filling to the block size; for RSA, also the needed randomness.|modes
Passkey|A key pair in place of a password, bound to the domain.|login
Perfect forward secrecy|A later key theft does not open earlier conversations.|forward-secrecy
Perfect secrecy|The ciphertext says nothing whatever about the message.|otp
Period|The length after which a key repeats.|key-length
Permutation|A rearrangement.|permutations
PKI|Public key infrastructure: authorities, certificates, revocation.|certificates
Plaintext|The readable message.|i-what
Plugboard|Swaps pairs of letters on the military Enigma.|enigma-plugboard
Polyalphabetic|Several alternating alphabets.|i-mono-poly
Post-quantum cryptography|Runs on ordinary computers, resists quantum computers.|post-quantum
Preimage|An input that gives a certain hash value.|hash-functions
Prime|A number with exactly two divisors.|primes
Public key|May be known to all: encrypts and verifies.|hard-problems
Purple|The American name for Japan’s diplomatic cipher machine Type B.|purple
QKD|Quantum key distribution.|qkd
Quadgram|Four neighbouring letters; the usual measure for “looks like English”.|ngram-scoring
Qubit|The quantum bit.|qubits
Rainbow table|Precomputed hash chains. Defeated by salt.|password-hashing
Redundancy|The predictable part of a language. The codebreaker’s ally.|information
Reflector|Sends the current back through Enigma’s rotors; the reason no letter encrypts to itself.|enigma-reflector
Replay|Sending an old, valid message again.|hmac
Rotor|A wheel with scrambled wiring that turns with every letter.|rotors
Round|One pass through the basic steps of a block cipher.|aes
Salt|A random public value for each password.|password-hashing
S-box|A small substitution table; the non-linear part.|subbytes
Security level|$n$ bits: the best attack takes about $2^n$ steps.|hard-problems
Side channel|Time, power, sound: what the device gives away.|side-channels
Sponge|The construction of SHA-3: absorb and squeeze.|sha3
Steganography|Hides that there is a message at all.|steg-vs-crypto
Stream cipher|XORs the message with a computed keystream.|block-stream
Substitution|Symbols are replaced; positions stay.|i-sub-trans
Superposition|A combination of several states with amplitudes.|qubits
Symmetric|The same key for encryption and decryption.|i-symmetric
Threshold|$k$ of $n$ devices act together without assembling the key.|threshold
TLS|Transport Layer Security, the protocol behind the padlock.|tls
Totient|How many numbers up to $n$ are coprime to $n$.|totient
Traffic analysis|Conclusions from the pattern of communication without reading it.|metadata
Transposition|Symbols stay the same; positions change.|i-sub-trans
Trapdoor|Secret knowledge that makes a hard reversal easy.|hard-problems
Trigram|Three neighbouring letters. THE leads in English.|digraphs
Ultra|The British security classification for intelligence from broken high-grade ciphers.|enigma-broken
Unicity distance|The length from which only one solution makes sense.|information
XOR|Addition without carry: equal gives 0, different gives 1. Undoes itself.|number-bases
Zero-knowledge proof|Convinces without giving away anything else.|zero-knowledge`.split('\n').map(l => l.split('|'));

  /* id, label, x, row, kind */
  CA.evoEras = [['Antiquity', 0], ['Renaissance', 160], ['Telegraph', 320], ['World wars', 480], ['Computer', 640], ['Public key', 800], ['Quantum', 960]];
  CA.evolution = [
    ['caesar', 'Caesar', 0, 0, 's'], ['atbash', 'Atbash', 0, 1, 's'], ['polybius', 'Polybius', 0, 3, 't'], ['scytale', 'Scytale', 0, 5, 't'], ['steg-vs-crypto', 'Hidden writing', 0, 7, 's'],
    ['alberti', 'Alberti disk', 160, 0, 's'], ['homophonic', 'Homophonic', 160, 1, 's'], ['frequency', 'Frequency', 160, 2, 's'], ['bacon', 'Bacon', 160, 7, 's'],
    ['vigenere', 'Vigenère', 320, 0, 's'], ['nomenclator', 'Nomenclator', 320, 1, 's'], ['kasiski', 'Kasiski', 320, 2, 's'], ['playfair', 'Playfair', 320, 3, 's'], ['bifid', 'Bifid', 320, 4, 't'], ['columnar', 'Columnar', 320, 5, 't'], ['jefferson', 'Wheel cipher', 320, 6, 'm'],
    ['otp', 'One-time pad', 480, 0, 's'], ['rotors', 'Rotors', 480, 1, 'm'], ['enigma-overview', 'Enigma', 480, 2, 'm'], ['hill', 'Hill', 480, 3, 's'], ['adfgvx', 'ADFGVX', 480, 4, 't'], ['lorenz', 'Lorenz', 480, 5, 'm'], ['hagelin', 'Hagelin', 480, 6, 'm'],
    ['information', 'Shannon', 640, 0, 'd'], ['bombe', 'Bombe', 640, 2, 'm'], ['des', 'DES', 640, 3, 'd'], ['chacha20', 'Stream ciphers', 640, 5, 'd'], ['hash-functions', 'Hashes', 640, 6, 'd'], ['image-steg', 'Image steg.', 640, 7, 'd'],
    ['diffie-hellman', 'Diffie–Hellman', 800, 0, 'd'], ['rsa', 'RSA', 800, 1, 'd'], ['ecc', 'Elliptic curves', 800, 2, 'd'], ['aes', 'AES', 800, 3, 'd'], ['gcm', 'AES-GCM', 800, 4, 'd'], ['tls', 'TLS 1.3', 800, 5, 'd'], ['hmac', 'HMAC', 800, 6, 'd'],
    ['bb84', 'BB84', 960, 0, 'e'], ['shor', 'Shor', 960, 1, 'e'], ['lattices', 'Lattices', 960, 2, 'e'], ['grover', 'Grover', 960, 3, 'e'], ['nist-pqc', 'ML-KEM', 960, 5, 'e'], ['hash-signatures', 'Hash signatures', 960, 6, 'e']];
  CA.evoLinks = [['caesar', 'alberti'], ['atbash', 'homophonic'], ['caesar', 'frequency'], ['alberti', 'vigenere'], ['homophonic', 'nomenclator'], ['frequency', 'kasiski'], ['frequency', 'playfair'], ['polybius', 'playfair'], ['polybius', 'bifid'], ['scytale', 'columnar'], ['steg-vs-crypto', 'bacon'], ['bacon', 'image-steg'], ['vigenere', 'otp'], ['vigenere', 'rotors'], ['kasiski', 'rotors'], ['jefferson', 'rotors'], ['playfair', 'hill'], ['bifid', 'adfgvx'], ['columnar', 'adfgvx'], ['otp', 'information'], ['otp', 'lorenz'], ['enigma-overview', 'bombe'], ['hill', 'des'], ['adfgvx', 'des'], ['information', 'des'], ['lorenz', 'chacha20'], ['des', 'aes'], ['information', 'diffie-hellman'], ['des', 'gcm'], ['chacha20', 'tls'], ['hash-functions', 'hmac'], ['hash-functions', 'tls'], ['otp', 'bb84'].slice(0, 2), ['rsa', 'shor'], ['diffie-hellman', 'shor'], ['ecc', 'shor'], ['ecc', 'lattices'], ['aes', 'grover'], ['tls', 'nist-pqc'], ['hmac', 'hash-signatures']].filter(l => !(l[0] === 'otp' && l[1] === 'bb84')).concat([['diffie-hellman', 'bb84']]);

  /* Final examination: Operation Lantern */
  const enc = CA.enc, g = CA.group;
  CA.examOps = [
    { text: 'A smuggling network calls itself **LANTERN**. Its first message was found on a postcard. The analyst’s note says only: *low-grade, one alphabet, keyword probably a colour*. Each answer helps with the next intercept.', ct: g(enc('keyword', 'THE GROUP MEETS IN THE OLD OBSERVATORY ON THE HILL ALL LATER MESSAGES USE A REPEATING KEY AND THE KEY IS THE NAME OF THE INSTRUMENT KEPT UNDER THE DOME THE TELESCOPE IS GONE BUT THE SEXTANT IS STILL THERE', { key: 'CRIMSON' })), ask: 'Plaintext of the first message', ans: ['THE GROUP MEETS IN THE OLD OBSERVATORY ON THE HILL ALL LATER MESSAGES USE A REPEATING KEY AND THE KEY IS THE NAME OF THE INSTRUMENT KEPT UNDER THE DOME THE TELESCOPE IS GONE BUT THE SEXTANT IS STILL THERE'], tools: ['freq', 'cipher:keyword', 'solver:mono'] },
    { text: 'A week later the network’s radio sends this. The letter counts are much flatter. Remember what the first message said about the key.', ct: g(enc('vigenere', 'THE CARGO ARRIVES AT THE NORTH PIER WITH THE SPRING TIDE THE SKIPPER KEEPS THE LIST OF NAMES IN A GRID OF SEVEN COLUMNS ORDER THEM BY THE NAME OF HIS BOAT WHICH IS KESTREL', { key: 'SEXTANT' })), ask: 'Plaintext of the second message', ans: ['THE CARGO ARRIVES AT THE NORTH PIER WITH THE SPRING TIDE THE SKIPPER KEEPS THE LIST OF NAMES IN A GRID OF SEVEN COLUMNS ORDER THEM BY THE NAME OF HIS BOAT WHICH IS KESTREL'], tools: ['kasiski', 'ic', 'cipher:vigenere'] },
    { text: 'The skipper’s list. The letters have their normal frequencies, but there are no words.', ct: g(enc('columnar', 'THE PAYMASTER IS THE HARBOUR CLERK HE SIGNS HIS ORDERS WITH A SMALL PUBLIC KEY N IS THREE TWO THREE THREE AND E IS SEVENTEEN', { key: 'KESTREL' })), ask: 'Plaintext of the list', ans: ['THE PAYMASTER IS THE HARBOUR CLERK HE SIGNS HIS ORDERS WITH A SMALL PUBLIC KEY N IS THREE TWO THREE THREE AND E IS SEVENTEEN'], tools: ['freq', 'ident', 'cipher:columnar'] },
    { text: 'The harbour clerk’s last order gives the number of the container, encrypted for himself with textbook RSA: $n=3233$, $e=17$, $c=2790$. The modulus is small enough to factor. Find $p$, $q$, then $d$, then the number.', ct: 'n = 3233   e = 17   c = 2790', ask: 'Container number', ans: ['65'], tools: ['factor', 'euclid:ext', 'rsa'] }
  ];
  CA.examEnd = 'Container 65 held forged identity papers, and the LANTERN network is closed. Along the way you identified a keyword alphabet by its frequencies, a polyalphabetic cipher by its flatness, a transposition by its *normal* frequencies, and a public key by the size of its modulus. That is the whole history of the subject in four intercepts.\n\nWhere to go now: the [[unsolved|unsolved mysteries]] have no answer key.';
})();
