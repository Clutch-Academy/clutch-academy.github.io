# Car parts: pass or fail — setup

| Page | Who opens it |
|---|---|
| <https://clutch-academy.github.io/quiz-host/> | You, on your own screen |
| <https://clutch-academy.github.io/quiz/> | Everyone else — they get there by scanning your QR |

**The host key is not in this repo.** It lives in the database at `secret/hostKey`
and can only be set from the Firebase console (Realtime Database → Data). No client
can read it; only the rules can. It is the same key the mascot game used, so if that
key has ever been shared around, change it before the event.

## Before the first run

1. Firebase console → **Realtime Database → Rules** → paste `firebase/database.rules.json` → **Publish**.
   Until this is done, nothing is recorded: the quiz still plays and still scores,
   but the leaderboard stays empty.
2. Open the host page, unlock it with the key (once per browser).

That's it. There is no server and no deploy step beyond pushing to `main`.

## Running it on the day

- Open the host page. The QR code points at the players' page.
- Print the QR, or leave the host page on a screen and let people scan it.
- People type a name, play, and see their score. **Play again** hands it to the next person.
- **Start a new round** clears the leaderboard. Nothing is deleted — old rounds stay in the database.

The leaderboard is sorted by score, then by who finished quickest. *Most missed*
shows which pairs are catching people out, which is the part worth taking back to L&D.

## Changing the questions

Everything lives in `quiz-questions.js`. One entry per pair:

```js
{
  id: 'rotors',
  part: 'Rotors',
  pass: '/photos/rotors_good.jpg',
  fail: '/photos/rotors_bad.jpg',
  passAlt: 'what a screen reader should hear',
  failAlt: 'what a screen reader should hear',
  whyPass: 'Correct — ...',
  whyFail: 'Not quite — ...'
}
```

- Two separate photos per question, not one side-by-side image.
- Put them in `photos/`. Around 900px on the long edge is plenty.
- The question count, progress bar, scoring and results screen all follow this
  list. Nothing else needs changing.
- `enabled: false` keeps a pair in the file but out of the game.
- Left and right are shuffled per play, so nobody can learn that the answer is
  always on one side. The answer key follows the photo, not the slot.
- The sides are **dealt, not tossed**: within one play they come out as near
  half-and-half as the question count allows, then shuffled. A separate coin per
  question is fair on average but streaky — with three questions, one play in
  eight put every right answer on the same side, which is enough for someone to
  walk away certain it is always B.

**Back lights** carries an answer key taken from a measurement rather than from
anyone who knows the car: sampling the brightest red in each outer lamp, the pass
photo's two lamps match and the fail photo's driver-side lamp reads dimmer. Swap
`pass` and `fail` in the entry if that reading is wrong.

## How it is put together

No backend. Both pages talk straight to Firebase Realtime Database, and the rules
are what enforce the game.

| Rule | How it is enforced |
|---|---|
| One answer per question | each `answers/<n>` is write-once |
| A play belongs to one browser | every field checks `owner` against the signed-in uid |
| Nobody edits a finished play | `finishedAt` is write-once |
| Only the host sees the leaderboard | `plays` is readable only with a `hostClaims` entry |
| Only the host clears a round | `quiz/game` is host-write |

**The quiz works with the database down.** Firebase is attached after the page is
already playable, and every write is fire-and-forget. Flaky stall wifi costs you
leaderboard rows, never a game.

## Known limits

- **Scores are reported by the phone.** The answer key is in the page, because the
  PASS/FAIL has to land the instant someone taps. Somebody reading the JavaScript
  could submit a perfect round. It stops a casual cheat, not a determined one.
- **One browser is one player.** Anonymous sign-in is per browser profile, so the
  same phone replaying shows up as separate plays under whatever name is typed.
- **Names are not unique.** Two people called Dave appear twice on the board.

## Rebuilding the Firebase side from scratch

1. **console.firebase.google.com → Create a project** (Analytics off).
2. **Build → Realtime Database → Create Database → Start in locked mode.**
3. **Rules** tab → paste `firebase/database.rules.json` → **Publish**.
4. **Build → Authentication → Sign-in method → Anonymous → Enable.**
5. **Project settings → Your apps → Web (`</>`)** → register → copy the `firebaseConfig`
   into `firebase-config.js`. That file is public on purpose; the rules are the protection.
6. Set `secret/hostKey` in the Data tab.

## Changing the pages

Edit `quiz.html` or `quiz-host.html`, run `./build.sh` to refresh the clean-path
copies, then push. GitHub Pages picks it up in a minute or two.
