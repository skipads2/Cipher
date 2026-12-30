# The Cipher Academy

_Every message hides a story. Every cipher has a weakness._

An interactive course in cryptography, secret writing and codebreaking, from absolute zero to post-quantum cryptography. Plain HTML, CSS and JavaScript: no build step, no account, no external service.

## Open it

Open `index.html` in a browser, or visit the published copy on GitHub Pages. To install it for offline use, serve the folder (`python3 -m http.server`) and visit it once; a service worker then keeps a copy.

Progress, notes and bookmarks are stored in the browser. _Your record_ exports and imports them as text.

## What is inside

| Part              | Contents                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Curriculum        | 9 modules, 189 lessons, each with the same ten sections; 67 central lessons also have an in-depth derivation                                                                                                                                                                                                                                                                                                                                                                                       |
| Guided study      | placement test, six guided paths across the modules, a home page that always names the next lesson                                                                                                                                                                                                                                                                                                                                                                                                 |
| Solve it for me   | paste any ciphertext: it strips encodings, reads the statistics and runs the likely attacks, with a verdict that respects the unicity distance; ciphertexts can be shared as links                                                                                                                                                                                                                                                                                                                 |
| Challenges        | encipher a message and send it as a link; the link carries only a SHA-256 fingerprint of the answer, so your friend has to break it                                                                                                                                                                                                                                                                                                                                                                |
| Hands-on practice | every one of the 34 ciphers as a do-it-yourself exercise: encipher a word step by step with each move checked against the cipher’s own trace and hints that light the cells you need; decipher one; then break one, turning the key yourself where the keyspace is small or following the method that broke it. All 15 codes too, with a reference card. Each exercise also sits in its lesson, and the hub (`#practice`, shortcut `g k`) ticks off what is done                                   |
| Games room        | fifteen games: cryptograms of real quotations, a lightning quiz, memory match, Morse by ear (with sound), Caesar sprint, frequency order, history in order, moved-or-replaced, spot the flaw, weakest password first, flip the bits, clock arithmetic, encipher by hand, key-length detective and a pigpen reader; a game of the day with bonus XP, a random game, personal bests and a trophy shelf                                                                                               |
| Guided exercises  | “break it with me” walkthroughs of a substitution, a Vigenère and an affine cipher; an RSA key and a Playfair message worked by hand; a crib that finds a Vigenère key; the two-time pad; Diffie–Hellman with paint; language fingerprints; a digraph map; the IC worked out; keyword alphabets; substitution drawn as lines; English slid over a Caesar; tap code with sound; build-your-own cipher attacked by the solver; a printable cipher wheel. Each one also sits in the lesson it teaches |
| In every lesson   | glossary terms explained in place (press one), key terms at the end, a reading progress bar, read aloud (the browser’s own speech), and a stamp when the lesson is filed; on home, today’s three (a lesson, a game, the daily cipher) and a surprise lesson                                                                                                                                                                                                                                        |
| Laboratory        | 83 instruments: ciphers, encodings, solvers and breakers, modern toy systems; each card shows a sample, and the index filters as you type                                                                                                                                                                                                                                                                                                                                                          |
| Machines          | Enigma with animated signal path, Bombe, Lorenz, Hagelin, Purple, SIGABA                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Campaign          | 40 missions in five levels                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| Escape room       | 5 cases, each with 5 linked locks                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| Archive           | 17 historical files and 10 unsolved mysteries                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Desk              | progress, spaced revision with a recall-first mode and glossary terms in Leitner boxes, a mistake log whose entries close when answered correctly, notebook, glossary, formula sheet, a final examination that can be resumed                                                                                                                                                                                                                                                                      |
| Appearance        | night and daylight themes, four text sizes, reduced motion, foldable navigation, print styles, keyboard shortcuts (press `?`)                                                                                                                                                                                                                                                                                                                                                                      |

## Layout

    js/boot.js    namespace, worker runner, theme applied before the first paint
    js/core/      ciphers, encodings, analysis, machines, modern cryptography, attacks (pure functions, no DOM)
    js/app/       storage (store.js), interface (ui.js), instruments (widgets-*.js), shared page kit (kit.js),
                  pages/ one file per area, and the router (shell.js)
    js/content/   all teaching text, missions, cases, archive, facts (no logic)
    js/data/      English language model for the solvers
    vendor/       KaTeX and fonts, with their licences
    tests/        see below

Lessons use a small text format: `=== id | title | minutes | tags`, then sections such as `@concept` and `@break`, `{{instrument:argument}}` to place an instrument, `[[lesson-id]]` to link, and `%% cipher key=… | PLAINTEXT | hint` for a self-checking exercise. In-depth sections are in `js/content/depth.js`.

### Loading

Only what the first page needs is loaded straight away: the core, the store, the interface and the lesson text. The language model, the instruments, KaTeX and the archive follow as `<script type="later" data-src="…">` tags once the first page is on screen (`CA.loadLater` in `js/app/shell.js`). A page that needs them waits for them. Code is formatted with Prettier (`.prettierrc`).

Progress lives in `localStorage` under `cipher-academy-v1`. New fields are optional, so records saved by earlier versions keep working; `tests/features.js` checks this.

                                   # games, walkthroughs, explainers, glossary terms, home facts, calendar

## Tests

    node --test tests/*.test.js    # ciphers, machines, solvers, attacks, modern; content.test.js checks links,
                                   # quizzes, exercises, missions, cases and transcriptions
    node tests/site.js             # every page at two widths (needs Playwright)
    node tests/play.js             # solves the whole campaign, all cases and the exam in a browser
    node tests/offline.js          # installs, cuts the connection, opens a lesson
    node tests/features.js         # solver and links, placement, paths, mistakes, exam resume, appearance,
                                   # lab cards, challenge links, revision recall, shortcuts, old records

GitHub Actions runs all of them on every push (`.github/workflows/tests.yml`). When main passes, `.github/workflows/pages.yml` publishes the site to GitHub Pages; switch Pages on once under _Settings → Pages → Source: GitHub Actions_.

## Limits, stated plainly

- **For learning only.** The modern algorithms are readable teaching versions. Do not protect real data with them; use a vetted library.
- **The automatic solver** assumes English plaintext. It breaks the classical ciphers it lists on its page; short texts below the unicity distance are marked _possible_, not _solved_. It does not attack modern ciphers.
- **The Enigma breaker** works from ciphertext alone with about 300 letters and up to six plugboard pairs. With the wartime ten pairs this method usually fails; the Academy explains why cribs and the Bombe were needed.
- Enigma uses the historical wirings. Purple, SIGABA and Lorenz reproduce the _structure_; some wirings or wheel patterns are illustrative and say so.
- Archive pictures are drawings made for this site, not photographs. Each file links to originals.
- Transcriptions of unsolved texts can contain errors. Check the linked sources before serious work.
- The state of Kryptos K4, quantum hardware and standards is described as of December 2026.
