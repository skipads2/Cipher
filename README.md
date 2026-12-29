# The Cipher Academy

*Every message hides a story. Every cipher has a weakness.*

An interactive course in cryptography, secret writing and codebreaking, from absolute zero to post-quantum cryptography. Plain HTML, CSS and JavaScript: no build step, no account, no external service.

## Open it

Open `index.html` in a browser. To install it for offline use, serve the folder (`python3 -m http.server`) and visit it once; a service worker then keeps a copy.

Progress, notes and bookmarks are stored in the browser. *Your record* exports and imports them as text.

## What is inside

| Part | Contents |
|---|---|
| Curriculum | 9 modules, 189 lessons, each with the same ten sections; 67 central lessons also have an in-depth derivation |
| Laboratory | 76 instruments: ciphers, encodings, solvers, modern toy systems |
| Machines | Enigma with animated signal path, Bombe, Lorenz, Hagelin, Purple, SIGABA |
| Campaign | 40 missions in five levels |
| Escape room | 5 cases, each with 5 linked locks |
| Archive | 17 historical files and 10 unsolved mysteries |
| Desk | progress, spaced revision, mistake log, notebook, glossary, formula sheet, final examination |

## Layout

    js/core/      ciphers, encodings, analysis, machines, modern cryptography (pure functions, no DOM)
    js/app/       storage, interface, instruments (widgets), pages
    js/content/   all teaching text, missions, cases, archive (no logic)
    js/data/      English language model for the solvers
    vendor/       KaTeX and fonts, with their licences
    tests/        see below

Lessons use a small text format: `=== id | title | minutes | tags`, then sections such as `@concept` and `@break`, `{{instrument:argument}}` to place an instrument, `[[lesson-id]]` to link, and `%% cipher key=… | PLAINTEXT | hint` for a self-checking exercise. In-depth sections are in `js/content/depth.js`.

## Tests

    node --test tests/ciphers.test.js tests/machines.test.js tests/solvers.test.js tests/modern.test.js
    node tests/content.test.js     # links, quizzes, exercises, missions, cases, transcriptions
    node tests/site.js             # every page at two widths (needs Playwright)
    node tests/play.js             # solves the whole campaign, all cases and the exam in a browser
    node tests/offline.js          # installs, cuts the connection, opens a lesson

## Limits, stated plainly

- **For learning only.** The modern algorithms are readable teaching versions. Do not protect real data with them; use a vetted library.
- Enigma uses the historical wirings. Purple, SIGABA and Lorenz reproduce the *structure*; some wirings or wheel patterns are illustrative and say so.
- Archive pictures are drawings made for this site, not photographs. Each file links to originals.
- Transcriptions of unsolved texts can contain errors. Check the linked sources before serious work.
- The state of Kryptos K4, quantum hardware and standards is described as of December 2026.
