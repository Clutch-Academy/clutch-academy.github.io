# Clutch Academy live games

Static pages, no build step beyond `./build.sh`.

- **[Car parts: pass or fail — host](https://clutch-academy.github.io/quiz-host/)**
- **[Car parts: pass or fail — players](https://clutch-academy.github.io/quiz/)** (reached by scanning the host's QR code)

## Car parts: pass or fail

Two photos of the same part, side by side. One is in acceptable condition, one
isn't. Tap the good one and a green **PASS** lands on the photo you tapped; tap
the wrong one and it's a red **FAIL**. A score at the end, then Play again for
the next person in the queue. The number of questions follows the list in
`quiz-questions.js` — nothing else counts them.

Built for a stall: people arrive one at a time, play on their own phone, and
nobody signs in. The host watches a live leaderboard on their own screen.

See **[SETUP.md](SETUP.md)** to run it, change the photos, or rebuild the
Firebase side.

Run `./build.sh` after editing `quiz.html` or `quiz-host.html` to refresh the
clean-path copies in `quiz/` and `quiz-host/`.

## Name the Mascot

Replaced by the quiz. The pages, the build script and the docs are all recoverable
from git — `git show 62a2ca9` is the last commit that had them. Its database rules
were left untouched, so the mascot data in Firebase is still there and a revert
brings the game straight back.
