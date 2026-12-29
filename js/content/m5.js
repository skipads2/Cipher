CA.module({ n: 'V', id: 'm5', title: 'Steganography', blurb: 'Hiding that a message exists: inks, acrostics, pictures, sound, whitespace, and how hidden data is found.', intro: 'Encryption says “you may not read this”. Steganography says nothing at all. Every demonstration runs on this page with content made for it.' }, String.raw`
=== steg-vs-crypto | Hiding and enciphering | 9 | steganography
@concept
Cryptography hides the *meaning* of a message. Steganography hides its *existence*. A locked safe invites questions. A shopping list does not.
@why
Sometimes merely being seen to send a secret is dangerous: a prisoner, an agent, a dissident. Herodotus tells of Histiaeus, who had a trusted slave’s head shaved, tattooed a message on the scalp and waited for the hair to grow. The recipient only needed a razor.
@how
Every scheme has three parts: a **cover** (the innocent object), a **payload** (the secret) and an **embedding rule**. The result, the **stego object**, must be indistinguishable from an ordinary cover.

| | Cryptography | Steganography |
| Enemy sees | Gibberish | Something ordinary |
| Broken when | The meaning is recovered | The presence is *suspected* |
| Capacity | As large as the message | A small fraction of the cover |
| Used together | Encrypt first | then hide the result |

In 1983 Gustavus Simmons gave the classic model, the **prisoners’ problem**: two prisoners plan an escape by letters, all read by the warden Wendy. Encryption is forbidden, since any strange text ends the correspondence.
@watch
One message, hidden in the last bits of a drawn picture.
{{lsb}}
@try
{{zerowidth}}
@break
Hiding alone relies on nobody looking. If the enemy knows the method, the message is there in plain text: a breach of [[i-kerckhoffs|Kerckhoffs’s principle]]. So encrypt first, and use a key to choose *where* to hide. Encrypted data also looks random, which blends better with noise.
@world
Watermarking is steganography with a different goal: not secrecy but persistence. Many colour laser printers mark every page with a grid of tiny yellow dots that encodes a serial number and time. The Electronic Frontier Foundation decoded one such pattern in 2005.
@test
? A steganographic system has failed when…
+ An observer suspects that a hidden message exists
- The message is long
- The cover is a photograph
! Detection is defeat, even if the text stays unread.
? What is the best order of operations?
+ Encrypt, then hide
- Hide, then encrypt
- It makes no difference
! Encrypting a stego object just produces visible ciphertext.
@mission
A letter from a prisoner: “Hope every little problem mends eventually.” Read the first letters.
%% answer | HELPME;HELP ME | The hidden words
@further
- The word comes from Trithemius’s *Steganographia*, about 1499: see [[trithemius]].

=== invisible-ink | Invisible ink | 7 | steganography,history
@concept
Writing that appears only after heat, a chemical or ultraviolet light.
@why
It needs almost no equipment, and the carrier is an ordinary letter that would travel anyway.
@how
Two families:

- **Organic inks**: lemon juice, milk, urine. They weaken the paper’s fibres so that the writing scorches before the rest when warmed.
- **Sympathetic inks**: a chemical that is colourless until its partner arrives. George Washington’s Culper spy ring used one supplied by James Jay, developed with a second liquid.

The real skill was hiding the *traces*: scratches, dull patches and stained fingers. Agents wrote with a ball of cotton between the lines of a banal letter, then steamed and pressed the sheet.
@watch
{{ink}}
@try
At home: write with lemon juice and a cotton bud, let it dry, and iron the back of the paper.
@break
Censors in both world wars striped suspect letters with several developers. The universal test was **iodine vapour**: it settles in any fibres disturbed by moisture, whatever the ink. German chemists answered by wetting the whole sheet. At its peak US postal censorship had over 14,000 staff.
@world
The six oldest classified documents in the US National Archives, from 1917 and 1918, were recipes for secret ink. The CIA released them in 2011, by when one could be found in any chemistry set.
@test
? Why did iodine vapour reveal so many different inks?
+ It shows disturbed paper fibres, not a specific chemical
- It burns the paper
- All inks contain starch
! It detects the act of writing.
? Lemon juice becomes visible with…
+ Heat
- Water
- Darkness
! The treated fibres scorch first.
@mission
Under the lamp, faint letters: a Caesar cipher as a second layer of defence.
%% caesar shift=6 | BURN THIS LETTER AFTER READING | Encrypt first, then hide.
@further
- UV-reactive inks protect banknotes and passports: hidden, but meant to be found by the right person.

=== null-ciphers | Null ciphers | 8 | steganography
@concept
A readable text in which only certain letters count: the first of each word, the third after each comma. The rest are **nulls**, there only for cover.
@why
A letter that looks normal can pass a censor who would stop anything enciphered.
@how
Choose a rule, then compose around it. The rule is the key. The well-known example, quoted by Kahn and attributed to a German source in the First World War:

> President’s embargo ruling should have immediate notice. Grave situation affecting international law. Statement foreshadows ruin of many neutrals. Yellow journals unifying national excitement immensely.

First letters: PERSHING SAILS FROM NY JUNE I. Capacity is poor: here one letter in about six. The hard part is making natural prose while your letters are dictated.
@watch
{{nullc}}
@try
Compose a sentence whose first letters say NOON. Then read it to someone. Do they frown?
@break
Forced prose *sounds* forced. Stilted phrases, odd word choices and strange names are the clue. Then test the simple rules: first letters, last letters, second letters, every $n$th word. Wartime censors also rewrote messages at random. One changed “Father is dead” to “Father is deceased”, and back came the reply: “Is Father dead or deceased?”
@world
Censors banned chess by post, crosswords, children’s drawings, knitting patterns and even flower orders naming particular flowers and dates.
@test
? In a null cipher, the nulls are…
+ The letters that carry no message
- The digits
- The secret letters
! Cover only.
? What usually gives one away?
+ Awkward, unnatural language
- A flat histogram
- The letter Q
! The rule bends the prose.
@mission
Read the first letters: “Rangers intercepted several enemies approaching the depot. All were nervous.”
%% answer | RISE AT DAWN | The hidden order
@further
- A grille makes the rule physical: [[historical-covert]].

=== acrostics | Acrostics | 7 | steganography
@concept
Verses whose initial letters spell something. They can also use the last letters (*telestich*) or the middle (*mesostich*).
@why
Poets use them to sign, praise or mock. They sit in the open and reward the reader who looks sideways. They also protect a text from copyists: remove a line and the pattern breaks.
@how
An acrostic is a null cipher with a *line* as its unit. Several Hebrew Psalms run through the alphabet; Psalm 119 does so in blocks of eight verses. Plautus’s comedies have summaries whose initials spell the title.

Is a given acrostic deliberate? Estimate the chance. A specific 6-letter word at one specific place has a probability of the order of $p_1p_2\cdots p_6 \approx (0.05)^6 \approx 10^{-8}$. But if you would have been satisfied with *any* word *anywhere* in a long book, chance finds are certain.
@watch
{{nullc}}
@try
Take any newspaper article and write down the first letters of its lines. Count the accidental three-letter words. You will find some.
@break
Read down the margins, both sides. That is all. The analytic problem is telling design from chance, and the discipline is to state your rule *before* you look.
@world
In 2009 a letter from California’s governor, Arnold Schwarzenegger, vetoing a bill, had a vulgar acrostic down its left margin. The office called it a coincidence. Lewis Carroll closes *Through the Looking-Glass* with a poem spelling ALICE PLEASANCE LIDDELL.
@test
? What is a telestich?
+ An acrostic in the last letters
- A long-distance telegram
- A cipher disk
! End letters, not initial ones.
? Why must the rule be fixed before searching?
+ Otherwise some “message” will always be found by chance
- It is tradition
- To save ink
! Flexible rules turn noise into evidence.
@mission
Read the first letters of the lines:

~~~
Copper nights and quiet halls,
Ink that fades upon the walls,
Pages no one ought to turn,
Halfway through they start to burn.
Every ash still knows its name,
Riddles rise from every flame.
~~~

%% answer | CIPHER | The word
@further
- The same reasoning condemns the “Bible code”: with enough free rules, any long book predicts anything.

=== literature | Hidden messages in literature | 8 | steganography,history
@concept
Writers have hidden names, dedications and puzzles in books for centuries. So have readers who saw messages that nobody put there.
@why
For authors: to sign an anonymous work, to outwit a censor, to play. For readers: the pleasure of the secret, which is powerful enough to override judgement.
@how
Three well-documented examples:

- *Hypnerotomachia Poliphili* (Venice, 1499) is anonymous, but its chapter initials read POLIAM FRATER FRANCISCUS COLUMNA PERAMAVIT: Brother Francesco Colonna dearly loved Polia.
- Edgar Allan Poe’s *A Valentine* spells Frances Sargent Osgood on a diagonal: first letter of line one, second of line two…
- Vladimir Nabokov’s story *The Vane Sisters* ends with a paragraph whose initials carry a message from the dead sisters. The narrator never notices.
@watch
{{nullc}}
@try
Write four lines in which letter 1 of line 1, letter 2 of line 2, and so on, spell a name.
@break
Before you believe in a hidden message, apply the Friedmans’ two tests: the rule must be **consistent**, applied without exceptions, and the result **unique**, so that the same rule does not give other texts equally well. Every claimed Bacon-in-Shakespeare cipher fails at least one.
{{pattern}}
@world
The Friedmans received a prize from the Folger Library for *The Shakespearean Ciphers Examined*. On one page of the book the italics hide, in Bacon’s own cipher: *I did not write the plays. F. Bacon.*
@test
? Which two tests did the Friedmans demand?
+ Consistency of the rule and uniqueness of the result
- Age and beauty
- Length and rhyme
! Without both, anything can be “found”.
? In Poe’s poem the hidden name runs…
+ Diagonally
- Backwards
- In the title
! Letter n of line n.
@mission
Poe’s rule: letter 1 of line 1, letter 2 of line 2, letter 3 of line 3, letter 4 of line 4, letter 5 of line 5.

~~~
Remember me when towers fall,
Paper boats will bear my name,
Never ask who came to call,
Embers keep a patient flame,
Often nothing stirs at all.
~~~

%% answer | RAVEN | The word
@further
- Two related famous cases: [[acrostics]] and Bacon’s [[bacon|biliteral cipher]].

=== historical-covert | Covert techniques in history | 9 | steganography,history
@concept
Before electronics, messages travelled in hair, hollow coins, eggs, chess sets and full stops. The ingenuity was physical.
@why
A messenger may be searched. Paper will be read. So the carrier must be either invisible or unremarkable.
@how
- **Wax tablets.** Demaratus, exiled in Persia, scraped the wax from a tablet, wrote a warning of Xerxes’ invasion on the wood, and covered it with fresh wax (Herodotus).
- **Cardan grille.** Girolamo Cardano, about 1550: a card with holes laid on the paper. Write the message through the holes, remove it, and fill the gaps with innocent text.
- **Microdots.** A page of text photographed down to the size of a full stop and glued to a letter. The FBI’s J. Edgar Hoover called it “the enemy’s masterpiece of espionage”.
- **Hollow coins and dead drops.** Objects in place of words.
- **Open codes.** Velvalee Dickinson, a New York doll dealer, wrote to Argentina about “broken dolls” in 1942. The dolls were US warships under repair.
@watch
{{grille}}
@try
Cut a grille from card: it is easy to make, and the letter around it is hard to write.
@break
Each has a tell. Fresh wax. A strangely spaced hand. A glint: microdots were found by holding envelopes to the light to look for a shiny speck. Dickinson was caught as some of her letters came back marked “address unknown” to the supposed senders, who had never written them.
@world
Allied escape kits for prisoners of war hid silk maps in Monopoly sets and compasses in buttons that unscrewed the “wrong” way. MI9’s Clayton Hutton designed many of them.
@test
? Why does a Cardan grille not need encryption for its secrecy?
+ It relies on no one suspecting the letter
- The holes are locked
- It uses a private key
! That is also its weakness.
? How were microdots most often spotted?
+ By a glint of light
- By smell
- By counting letters
! The film was shiny.
@mission
Read the grille in the demonstration above: ten letters, two or three words.
%% answer | HIDE AT NOON | The message
@further
- A *turning* grille is a transposition cipher: [[route]].

=== image-steg | Hiding in pictures | 10 | steganography,computing
@concept
A digital photograph is a huge list of numbers. Changing each by at most one is invisible, and gives room for a hidden book.
@why
Pictures are large, common and noisy. A 12-megapixel photograph has 36 million colour values. Using one bit of each hides 4.5 megabytes, several times the complete works of Shakespeare.
@how
Three main approaches:

1. **Spatial (LSB)**: replace the last bit of each value. Simple, high capacity, fragile. See [[lsb-method]].
2. **Transform**: JPEG files store frequency coefficients, not pixels, so hide in the last bits of those. Tools such as Jsteg, OutGuess and F5 did this.
3. **Adaptive**: change only values in busy, textured areas, choosing the changes that disturb a statistical model least.

An image is altered by at most $1/255$ of full brightness per colour. The eye needs roughly 2% to notice.
@watch
{{lsb}}
@try
Press the control that shows only the last bits. In a clean picture they look like rough noise with faint shapes. With a payload, the area turns uniform.
@break
Three cheap attacks destroy or reveal it: **recompress** the picture as JPEG, which rewrites the last bits; **resize** it; or **compare** it with the original if you can find it. Never hide data in a picture that is already on the web.
@world
Social networks recompress almost every upload, which quietly wipes most hidden data. In 2010 the FBI arrested ten Russian agents living in the United States; court papers say that they posted pictures with hidden text on public websites.
@test
? How much does changing the last bit alter an 8-bit colour value?
+ By at most 1 out of 255
- By half
- By 128
! The last bit is worth one.
? What usually destroys LSB data?
+ JPEG recompression
- Renaming the file
- Copying the file
! Recompression changes low-order values.
@mission
A picture is 100 by 80 pixels with three colours each. Using one bit per colour value, how many whole bytes can it hold?
%% answer | 3000 | Bytes
@further
- [[steganalysis]] is the science of finding such messages.

=== lsb-method | Least significant bits | 9 | steganography,computing
@concept
In the number 183, the 3 matters least. In binary, the last bit matters least of all. Replace it, and the value hardly changes.
@why
It is the simplest digital method: a dozen lines of code, high capacity, and it works for images, sound and any other measured data.
@how
Hide the letter C, ‹01000011›, in eight colour values:

| Value | Binary | Secret bit | Result |
| 183 | 1011011**1** | 0 | 182 |
| 92 | 0101110**0** | 1 | 93 |
| 200 | 1100100**0** | 0 | 200 |
| 17 | 0001000**1** | 0 | 16 |

…and so on. As formulas: embed $v' = 2\lfloor v/2\rfloor + b$, extract $b = v' \bmod 2$. On average only *half* the values change, since the bit is already right half of the time.
@watch
{{lsb}}
@try
{{bits}}
@break
Replacement is not innocent. An even value can only go up and an odd one only down: 182 ↔ 183, never 183 ↔ 184. So the counts of the two values in each pair (2k, 2k+1) become *equal*. Natural images are not like that. Westfeld and Pfitzmann’s chi-square test of 1999 measures exactly this:
{{stegan}}
**LSB matching** avoids the fault by adding or subtracting 1 at random, and needs subtler tests.
@world
The same bits are used honestly in some medical image formats to carry a signature proving that the scan has not been altered.
@test
? Which operation reads the hidden bit from v?
+ v mod 2
- v divided by 256
- v squared
! The last bit is the remainder after division by two.
? On average, what fraction of values changes when embedding random bits?
- All
+ Half
- One in 256
! Half are already correct.
? Which value can LSB replacement never turn 183 into?
+ 184
- 182
- 183
! It works within the pair 182, 183.
@mission
Eight values: 100, 101, 88, 90, 73, 60, 54, 201. Read their last bits as one ASCII byte. Which letter?
%% answer | I | One letter
@further
- Use a key to choose the *order* of positions and an enemy who knows the method still cannot extract the message.

=== audio-steg | Hiding in sound | 8 | steganography,computing
@concept
Sound is also a list of numbers: 44,100 samples a second for each channel. Data can hide in the last bits, in tiny echoes, or in frequencies nobody notices.
@why
Our ears forgive a lot. A loud tone hides a quiet neighbour, an effect called **masking**. MP3 compression removes what we cannot hear, and steganography puts something else there.
@how
| Method | Idea | Survives MP3? |
| LSB | Last bit of each sample | No |
| Echo hiding | Echo of 1 ms for 0, 2 ms for 1 | Partly |
| Spread spectrum | Spread faint noise over the whole band by a key | Often |
| Spectrogram | Draw a picture in time and frequency | Often |

One minute of CD-quality stereo has 5.3 million samples, so LSB hides about 660 kilobytes.
@watch
Sound drawn as a picture: the message is visible to the eye, and a strange buzz to the ear.
{{spectro}}
@try
{{audio}}
@break
Look at a spectrogram: most amateurs forget that others have one. For LSB, the noise floor in quiet passages is suspiciously random. An echo leaves a peak in the *cepstrum*, the spectrum of the spectrum.
@world
Aphex Twin put a grinning face in the spectrogram of a track in 1999. In 2010 Colombian army radio broadcast a pop song with Morse code in the chorus, telling hostages held by FARC that rescue was near.
@test
? Which method best survives compression?
+ Spread spectrum
- LSB
- Neither survives a copy
! It distributes faint energy widely, in places the compressor keeps.
? What is masking?
+ A loud sound making a quiet one inaudible
- Deleting the file name
- Using a mask on a photo
! It is the basis of MP3 too.
@mission
The Colombian trick: Morse in a song. Decode the chorus.
%% morse | NINETEEN ARE FREE | Listen for the short, short, long.
@further
- Ultrasonic beacons in advertisements have been used to link a person’s television and phone without their knowledge.

=== video-steg | Hiding in video | 7 | steganography,computing
@concept
Video is thousands of pictures and a soundtrack, with timing between them. It has the most room of any everyday cover.
@why
One minute of video holds 1,800 frames. A payload can be spread so thinly that no single frame looks unusual.
@how
Besides the picture methods for each frame, video has places of its own:

- **Motion vectors**: codecs describe a block as “moved 3.25 pixels left”. The last bit of the vector can carry data.
- **Frame choice**: which frames are complete and which only differences.
- **Timing**: small variations in when packets are sent.

Modern codecs predict each frame from the last, so a change in one spreads to those that follow. Embedding must be done inside the encoder.
@watch
{{video}}
@try
Slow down: step through frame by frame and look for one that differs.
@break
Compare neighbouring frames of a still scene: the difference should be only sensor noise. Re-encoding at another bit rate destroys most payloads. Streaming sites re-encode everything.
@world
Cinemas embed a forensic watermark with place and time in every film shown. When a camcorder copy appears online, the studio reads the mark and knows which cinema it came from. The mark survives filming at an angle, compression and cropping.
@test
? What does a cinema watermark show?
+ Where and when a copy was made
- The plot
- The film’s encryption key
! It must survive being filmed and compressed.
? What is a motion vector?
+ A codec’s note of how a block moved between frames
- The camera’s position
- A virus
! Its last bit can carry data.
@mission
30 frames a second, one hidden bit per frame. How many whole 8-bit letters fit in 8 seconds?
%% answer | 30 | Letters
@further
- Spreading a message thinly is the central idea of [[steganalysis|modern systems]]: detectability grows with the square of the payload rate, roughly.

=== metadata | Hidden in the file, not the picture | 7 | steganography,computing
@concept
Files carry information about themselves: camera model, time, place, author, edits. Data can be put there deliberately. More often it is left there by accident.
@why
Software needs it: to rotate a photo the right way up, sort by date, restore a document. Few users ever see it.
@how
Typical hiding places:

- **EXIF** fields in a JPEG: comments, camera notes, GPS.
- **After the end**: a PNG reader stops at the IEND marker, and anything after it is ignored. A ZIP file is read *from the end*. So a picture with a ZIP appended is a valid picture and a valid archive.
- **Document history**: tracked changes and earlier versions.
- **Unused fields**: reserved bytes in network headers.
@watch
{{meta}}
@try
Look at the properties of a photo from your own phone. Is the location there?
@break
It is the easiest hiding place to find: one command lists everything. It is also the most *accidentally* revealing. In 2012 journalists travelling with the fugitive John McAfee published a photo with GPS coordinates in its EXIF data, giving away the location in Guatemala.
@world
In 2005 investigators caught the BTK killer in Kansas through a floppy disk he had sent to a television station. A deleted document’s metadata contained the name *Dennis* and *Christ Lutheran Church*.
@test
? Why can one file be both a valid PNG and a valid ZIP?
+ PNG is read from the start and ZIP from the end
- They are the same format
- It is encrypted
! Each reader ignores the other’s part.
? What is the greatest everyday risk of metadata?
+ Revealing location or identity by accident
- Slowing down the file
- Viruses
! It is rarely noticed.
@mission
A comment field in a photograph:
%% base64 | THE PICTURE IS ONLY THE ENVELOPE | Recognise the encoding first.
@further
- Even without content, metadata tells: who called whom, when and how often. See [[radio]] and [[messaging]].

=== whitespace | Whitespace steganography | 7 | steganography,computing
@concept
Spaces and tabs at the ends of lines are invisible on screen. Let a space be 0 and a tab 1, and an empty line can speak.
@why
Text has almost no spare room, because every visible letter matters. Whitespace is the exception: present, transmitted and unseen.
@how
Append to each line of a cover text a few invisible characters. Eight of them make a byte:

~~~
Dear Sam,·→····→→     ‹01000011› = C
~~~

Here · is a space and → a tab. The program SNOW (1998) did just this, with compression and encryption first. Its name stands for *Steganographic Nature Of Whitespace*, and its author liked that it was “like hiding a polar bear in a snowstorm”.
@watch
{{whitespace}}
@try
Copy the result into any text editor and turn on *show invisible characters*.
@break
Select the text with the mouse: the highlight runs past the ends of lines. Many editors and email programs trim trailing spaces and destroy the message without noticing.
@world
There is a programming language called Whitespace (2003) in which only spaces, tabs and line breaks mean anything. A program in it can be hidden inside the comments of another program.
@test
? What is the simplest way to reveal it?
+ Select the text or show invisible characters
- Print it
- Change the font size
! Highlighting shows the trailing characters.
? What destroys it without intention?
+ An editor that trims line endings
- Reading it
- A bright screen
! Trimming is a common default.
@mission
S is a space (0), T a tab (1). Decode one letter: S T S S T S T T.
%% answer | K | One letter
@further
- An even less visible method uses characters with no width at all: [[text-steg]].

=== text-steg | Hiding inside text | 8 | steganography,computing
@concept
Characters of zero width, look-alike letters, choices between synonyms: text has more room than it seems.
@why
Text is copied everywhere: chats, posts, documents. A payload in text travels by copy and paste.
@how
- **Zero-width characters.** Unicode has characters for joining and separating that are not displayed: U+200B and U+200C, for instance. Use one for 0, the other for 1.
- **Homoglyphs.** Latin and Cyrillic *a* look alike. Choosing between them is one bit.
- **Synonyms.** *Big* = 0, *large* = 1. It survives even being retyped.
- **Language models.** Choose each next word from the likely ones according to the secret bits. The cover text is then *generated* by the message, and in theory can be statistically perfect.
@watch
{{zerowidth}}
@try
{{homoglyph}}
@break
Paste it into a tool that shows code points and the invisible characters appear at once. Homoglyphs are found by checking whether one word mixes scripts. The synonym method is found by unnatural style, if at all.
@world
Companies fingerprint confidential memos by giving each recipient a slightly different version; when a copy leaks, the wording names the source. Tom Clancy called it the *canary trap*. Gaming teams have caught leakers with zero-width characters.
@test
? Which method survives a text being retyped by hand?
+ Choice of synonyms
- Zero-width characters
- Cyrillic look-alikes
! A typist reproduces words, not code points.
? How are homoglyphs detected?
+ By finding words that mix scripts
- By spell-checking the meaning
- By weighing the file
! A Latin word with one Cyrillic letter is suspicious.
@mission
Synonym code: *big* 0, *large* 1; *quick* 0, *fast* 1; *start* 0, *begin* 1. Read the three bits of “The large dogs are quick to begin”, then give their value in decimal.
%% answer | 5 | A number from 0 to 7
@further
- To see code points, use the [[unicode]] tool.

=== steganalysis | Modern steganography and its detection | 10 | steganography,information theory
@concept
A race between hiding in noise and finding noise that is *too* random. Both sides now use machine learning.
@why
Defenders look for stolen data leaving in pictures and malware instructions in images. Dissidents need channels that survive inspection. They study the same mathematics.
@how
Christian Cachin gave the measure in 1998. Let $P_C$ be the distribution of ordinary covers and $P_S$ that of stego objects. Then security is their relative entropy:

$$D(P_C \,\|\, P_S) = \sum_x P_C(x)\log\frac{P_C(x)}{P_S(x)} \le \varepsilon$$

If it is zero, no test can do better than guessing. That is Shannon’s perfect secrecy moved from content to existence.

In practice capacity obeys the **square root law** (Ker, 2008): what can be hidden safely grows with $\sqrt{n}$, not with the size $n$ of the cover. Four times as large an image allows only twice as much hidden data.
@watch
{{stegan}}
@try
Set the payload to 5%, then 100%. How small can it be before the test no longer finds it?
@break
Detection in order of cost: known signatures of tools; comparison with the original; the chi-square and RS tests for LSB; classifiers trained on thousands of image features, now neural networks. The base-rate problem remains. If one picture in a million carries a message and the detector is wrong once in a thousand, then 999 out of 1,000 alarms are false.
@world
Malware has fetched commands hidden in pictures on public sites, since a downloaded image arouses no suspicion in a company network. In 2001 newspapers claimed that al-Qaeda hid plans in web images. Niels Provos and Peter Honeyman tested over two million pictures from eBay and found not one genuine hidden message.
@test
? What does the square root law say?
+ Safe capacity grows only with the square root of cover size
- Large images are unsafe
- Hiding needs square images
! Four times the cover, twice the payload.
? A detector with a 0.1% false-alarm rate searches for something present in one image per million. Most alarms are…
+ False
- True
- Encrypted
! The rarity of the target dominates.
@mission
A cover safely hides 40 bytes. By the square root law, about how many bytes for a cover 9 times as large?
%% answer | 120 | Bytes
@further
- Relative entropy returns in [[statistical]] cryptanalysis; it is how analysts count the texts that they need.
`);
