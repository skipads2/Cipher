/* Unsolved mysteries. Certain facts, theories and experiments are kept apart. Transcriptions are working copies: check against a facsimile before drawing conclusions. */
(function () {
  const U = (id, title, tease, years, status, body, tools, see, ct) => CA.unsolved.push({ id: 'mysteries-' + id, title, tease, years, status, body, tools, see, ct });
  U('kryptos', 'Kryptos K4', 'Ninety-seven letters outside the CIA. Somebody has the answer. Nobody has published the method.', '1990', 'Method unknown', `### What is known
- 97 letters, clues at five places: EAST and NORTHEAST (22 to 34), BERLIN and CLOCK (64 to 74).
- Jim Sanborn has said that the English was masked before encryption, and that K1 to K3 contain help.
- In September 2025 two journalists found the plaintext in an archive. It is **not public**. See [[kryptos|the archive file]] for the full account.

### What is disproved
Simple Vigenère with a short repeating key: the experiment below shows it for each length. A pure transposition: the letter counts are far too even (IC near 0.036).

### Theories
A second layer over a Vigenère, a Hill cipher, a matrix based on the sculpture itself, keys from Berlin’s *World Clock*. All unproven.

### How to work
Set up a hypothesis that *predicts* something. Any method must produce the four clue words at the right places *without* your adapting it for each word.`, ['kryptos', 'freq', 'ident', 'cipher:vigenere', 'cipher:hill'], '- [CIA: photographs of the sculpture](https://www.cia.gov/legacy/headquarters/kryptos-sculpture/)\n- [Wikipedia: Kryptos](https://en.wikipedia.org/wiki/Kryptos)', CA.texts.K4);
  U('voynich', 'The Voynich manuscript', 'Six hundred years old, 38,000 words, not one of them read.', 'c. 1404–1438', 'Unsolved', `### Working with a transcription
The script has been transcribed for computers in several ways. The usual one is **EVA**: each sign is given a letter so that the text can be pronounced. The letters say *nothing* about the real sound. The first line of page f1r, as commonly transcribed:

> fachys ykal ar ataiin shol shory cthres y kor sholdy

### Known facts
Vellum 1404 to 1438; words of regular construction; the letters inside a word follow strict rules; repeats such as *qokedy qokedy*. Full account: [[voynich|archive file]].

### Theories
Verbose cipher, invented language, unknown natural language, meaningless text. None is proved. Work in 2025 showed that a *hand method of the period* could turn Latin into something statistically similar: this makes the cipher theory possible, not true.

### Experiment
1. How predictable is the next letter? Compare with English.
2. Write your own *verbose* cipher (each letter becomes a syllable) and measure again. What do you see?`, ['wordiness', 'freq', 'ngrams', 'ident'], '- [Yale: digital facsimile of every page](https://collections.library.yale.edu/catalog/2002046)\n- [René Zandbergen’s site on the manuscript](https://www.voynich.nu/)', 'fachys ykal ar ataiin shol shory cthres y kor sholdy sory ckhar or y kair chtaiin shar ase cthar cthar dan');
  U('zodiac', 'Zodiac Z13 and Z32', 'Two are solved. The other two are so short that perhaps nobody can ever prove a solution.', '1970', 'Unsolved', `### The situation
Z408 and Z340 are solved ([[zodiac|archive file]]). Left over are the 13 symbols after *My name is* (April 1970) and 32 symbols with a map of the San Francisco Bay (June 1970).

### Why short is hopeless
Calculate: a homophonic key for these messages has far more freedom than 13 or 32 symbols can fix. **Thousands of names fit Z13.** With the [[information|unicity distance]] you can estimate it: 13 symbols × 3.2 bits = 42 bits of evidence, against at least 88 bits of key.

### Consequence
A solution would need evidence from *outside*. We therefore show no suspects’ names, and advise distrust of anyone who does.

### Experiment
Follow Z340 step by step: that is how a real solution looks. It explains *everything* at once, and strangers can check it.`, ['z340'], '- [Wikipedia: Zodiac Killer](https://en.wikipedia.org/wiki/Zodiac_Killer)');
  U('beale', 'The first and third Beale papers', 'If they contain anything at all, it is a place and a list of heirs.', '1885', 'Unsolved, probably a hoax', `### Known facts
Paper 2 is a book cipher with the Declaration of Independence. The tool shows its beginning with the genuine key. Papers 1 and 3 do not yield to any text tried so far. Reasons for and against: [[beale|archive file]].

### Beginning of paper 1
> 71, 194, 38, 1701, 89, 76, 11, 83, 1629, 48, …

The highest number is 2,906. The key text would therefore have to have at least so many words, or the numbers are invented.

### Experiment
1. Decode the beginning of paper 2.
2. Put another text of that period in the key field (the Constitution, a psalm, a Shakespeare scene) and the numbers of paper 1 above it.
3. Think about this: with *which* result would you be convinced? Decide *before* trying.

>! Please do not dig. The land in Bedford County belongs to people, and many trespassers have been fined there.`, ['book'], '- [Wikipedia: all three papers in full](https://en.wikipedia.org/wiki/Beale_ciphers)');
  U('dorabella', 'The Dorabella cipher', 'Eighty-seven signs from Edward Elgar to Dora Penny.', '1897', 'Unsolved', `### Known facts
87 signs, three rows, a system of 24. Counts of one, two and three arcs according to a study of 2021: 29, 33 and 25. Background: [[dorabella|archive file]].

### Why there is no transcription here
Researchers do not agree on several signs. We therefore give you a tool to make *your own*. Open the facsimile through the link, click sign after sign, and compare your counts with the published ones.

### Experiment
1. Transcribe the note. Is the IC nearer to 0.067 (English) or 0.042 (even)?
2. Copy your letters into the solver. Judge the result honestly.
3. Then feed the solver 87 letters of *real* English encrypted with a keyword. Does it manage? If yes, what does this say about the note?`, ['dorabella', 'solver:mono', 'freq'], '- [Facsimile on Wikipedia](https://en.wikipedia.org/wiki/Dorabella_Cipher)\n- [arXiv: comparison of five transcriptions](https://arxiv.org/abs/2509.17950)');
  U('dagapeyeff', 'D’Agapeyeff’s challenge', 'The author of a textbook set a problem at the end, and later could not remember the solution.', '1939', 'Unsolved', `### Known facts
Alexander d’Agapeyeff ended his book *Codes and Ciphers* (1939) with *a cryptogram upon which the reader is invited to test his skill*. 395 digits in groups of five. It was left out of later editions. He admitted that he had forgotten how he had encrypted it.

The beginning, from memory of the published text (check it against the original):

> 75628 28591 62916 48164 91748 58464 74748 28483 81638 18174

### What strikes you
Divide the digits into pairs: the first is always 6, 7, 8, 9 or 0, the second 1 to 5. That is a [[polybius|Polybius square]] with coordinates 6 7 8 9 0 and 1 2 3 4 5. There are then about 196 letters, 14 × 14. The IC is *slightly too low* or *about right* for English depending on how the nulls are counted.

### Theories
Polybius followed by a [[columnar|transposition]] in a square of 14 × 14. Plausible, yet nobody has found an English text. The author may have made a mistake.

### Experiment
Split the digits into pairs and count. Then ask yourself how you would recognise an *error* by the author.`, ['ident'], '- [Wikipedia: D’Agapeyeff cipher](https://en.wikipedia.org/wiki/D%27Agapeyeff_cipher)', '75628285916291648164917485846474748284838163818174');
  U('somerton', 'The Somerton Man’s lines', 'A dead man on an Australian beach, a scrap from a Persian poem, and five lines of letters.', '1948', 'Text undeciphered', `### The situation
On 1 December 1948 a well-dressed man was found dead on Somerton beach near Adelaide. The labels on his clothes had been removed. In a hidden pocket was a scrap with the words *Tamám Shud* (*it is finished*), torn from a copy of the *Rubáiyát*. The book was found, and in its back cover were faint lines:

~~~
WRGOABABD
MLIAOI        (crossed out)
WTBIMPANETP
MLIABOAIAQC
ITTMTSAMSTGAB
~~~

The first letter may also be an M.

### What is new
In July 2022 Derek Abbott and Colleen Fitzpatrick announced, on the basis of DNA from hair, that the man was **Carl “Charles” Webb**, an electrical engineer from Melbourne, born in 1905. The police had not officially confirmed it when last we checked. Spy stories have lost much of their force as a result.

### Theories about the letters
- **First letters** of an English text: the distribution fits this best, as studies at the University of Adelaide showed.
- Cipher: too short to prove.
- Notes on horse races: Webb is said to have liked betting. Speculation.

### Experiment
Count the letters. Then take the first letters of any 44 English words and compare. Is E rare? It would have to be.`, ['freq:compare', 'ident', 'nullc'], '- [Wikipedia: Somerton Man](https://en.wikipedia.org/wiki/Somerton_Man)', 'WRGOABABDWTBIMPANETPMLIABOAIAQCITTMTSAMSTGAB');
  U('pigeon', 'The pigeon in the chimney', 'A soldier’s message by carrier pigeon, found behind a fireplace 70 years late.', '1944?', 'Unsolved, probably for ever', `### The situation
In 1982 David Martin found the skeleton of a pigeon in his chimney in Bletchingley, Surrey. A red capsule on its leg held a message of 27 groups of five, signed *Sjt W Stot*. In 2012 GCHQ published it and asked the public for help.

~~~
AOAKN HVPKD FNFJW YIDDC
RQXSR DJHFP GOVFN MIAPX
PABUZ WYYNP CMPNW HJRZH
NLXKG MEMKK ONOIB AKEEQ
WAOTA RBQRH DJOFM TPZEH
LKXGH RGGHT JRZCQ FNKTQ
KLDTS FQIRW AOAKN 27 1525/6
~~~

### What strikes you
**AOAKN** stands at the beginning *and* at the end: probably an indicator that says which key page is to be used. 27 is the number of groups.

### Theories
GCHQ suspects a one-time pad, or a codebook with further encryption. Then the message is unreadable *in principle* unless the key turns up. Someone announced a “solution” with abbreviations in 2012; GCHQ did not accept it: with such freedoms anything can be read into it.

### Experiment
Measure the IC. If it lies near 0.038, that fits a good key. Is that a proof? No: with 135 letters the random scatter is considerable. How large it is, you can test with the random generator.`, ['ident', 'freq', 'kasiski'], '- [GCHQ](https://www.gchq.gov.uk/)', 'AOAKN HVPKD FNFJW YIDDC RQXSR DJHFP GOVFN MIAPX PABUZ WYYNP CMPNW HJRZH NLXKG MEMKK ONOIB AKEEQ WAOTA RBQRH DJOFM TPZEH LKXGH RGGHT JRZCQ FNKTQ KLDTS FQIRW AOAKN');
  U('shugborough', 'The Shepherd’s Monument', 'Ten letters under a mirrored Poussin in an English park.', 'c. 1750', 'Unsolved', `### Known facts
At Shugborough Hall in Staffordshire stands a relief after Nicolas Poussin’s *The Shepherds of Arcadia*, reversed left to right. Below it:

~~~
   O·U·O·S·V·A·V·V
D·                 ·M·
~~~

*D M* was used on Roman tombs for *Dis Manibus*, *to the spirits of the dead*. So a memorial inscription is likely.

### Theories
- Latin initials: *Optimae Uxoris Optimae Sororis Viduus Amantissimus Vovit Virtutibus* (*best of wives, best of sisters, a most devoted widower dedicates this to your virtues*). It fits, but so do others.
- Initials of names, or of a verse of the Bible.
- Knights Templar and the Holy Grail: made popular by books, without historical evidence.

### The lesson
Eight initials carry less than 38 bits. In any language there are *thousands* of sentences with these initials. Without a document from the family, no reading can be proved.

### Experiment
Find your own sentence with these first letters. It takes five minutes. This is the strongest argument against every other solution.`, ['nullc'], '- [Wikipedia: Shugborough inscription](https://en.wikipedia.org/wiki/Shugborough_inscription)');
  U('scripts', 'Lost writing systems', 'Not every unread text is a cipher. Sometimes nobody is left who could speak the language.', '3300 BC – 19th century', 'Undeciphered', `### A different problem
A cipher hides a *known* language from strangers. A lost script hides nothing: only the readers have died. Methods overlap, the obstacles do not.

| Script | Place and time | Signs | Obstacle |
| **Linear A** | Crete, c. 1800–1450 BC | about 90 frequent | The language is unknown. The sound values can partly be guessed from Linear B |
| **Phaistos Disc** | Crete, 2nd millennium BC | 45 different, 241 or 242 in all | One single object, too short |
| **Indus script** | c. 2600–1900 BC | around 400 | Inscriptions of 5 signs on average; even whether it is writing is disputed |
| **Rongorongo** | Easter Island, before 1860 | several hundred | Some two dozen tablets; the readers died in slave raids and epidemics |
| **Rohonc Codex** | Hungary, appears in 1838 | around 150 | Forgery? A reading by Király and Tokai (2018 onwards) is under discussion |

### How it can succeed: Linear B
**Alice Kober** showed in the 1940s, on 180,000 index cards, that word endings changed: the language had inflections. **Michael Ventris**, an architect, built a grid of signs with the same consonant or vowel on that basis, *without* guessing sounds. In 1952 he tried Cretan place names. The language was Greek. The solution was proved by a tablet he had *not* known: beside pictures of tripods stood *ti-ri-po*.

### Three conditions
Enough text, a known or related language, and an outside check (a bilingual, names, pictures). Where all three are lacking, honesty is the only correct answer.

### Experiment
Count the *different* signs of a script. About 20 to 35: alphabet. 40 to 100: syllables. Hundreds: word signs. Try this with the tool on a text in which you treat *syllables* as signs.`, ['ngrams', 'pattern'], '- [Wikipedia: Undeciphered writing systems](https://en.wikipedia.org/wiki/Undeciphered_writing_systems)\n- Andrew Robinson, *Lost Languages* (2002)');
})();
