/* Car parts: pass or fail — the questions, and the pure logic that grades them.
 *
 * Kept apart from the pages so both the player page and the owner's leaderboard
 * grade a play exactly the same way, and so the logic can be unit tested.
 *
 * Adding a pair:
 *   1. Drop the two photos in photos/ (one file per part, not a side-by-side).
 *   2. Add an entry below. `pass` is the acceptable part, `fail` is not.
 *   3. Leave `enabled` out, or set it to true.
 * Nothing else changes: the question count, progress bar, scoring and the
 * results screen all follow this list.
 */

export const QUESTIONS = [
  {
    id: 'brake-pads',
    part: 'Brake pads',
    pass: '/photos/1_brake_pads_A.jpg',
    fail: '/photos/1_brake_pads_B.jpg',
    passAlt: 'A brake pad with a thick layer of friction material',
    failAlt: 'A brake pad worn down close to the backing plate',
    whyPass: 'Correct — this is the pad in acceptable condition.',
    whyFail: 'Not quite — the other pad is the acceptable one.'
  },
  {
    id: 'control-arms',
    part: 'Control arms',
    // Answer key confirmed by Arun 2026-12-08: the installed arm passes, the
    // removed arm with the worn bushing fails.
    pass: '/photos/2_control_arms_B.jpg',
    fail: '/photos/2_control_arms_A.jpg',
    passAlt: 'A control arm photographed installed on the vehicle',
    failAlt: 'A control arm photographed off the car, with a worn bushing',
    whyPass: 'Correct — this is the part in acceptable condition.',
    whyFail: 'Not quite — the other photo shows the acceptable part.'
  },
  {
    id: 'engine-leak',
    part: 'Engine leak',
    // ANSWER KEY NOT CONFIRMED BY ARUN. Swap `pass` and `fail` if it is backwards.
    pass: '/photos/7_engine_leak_A.jpg',
    fail: '/photos/7_engine_leak_B.jpg',
    passAlt: 'An engine area with no fluid visible',
    failAlt: 'An engine area with fluid visible around a fitting',
    whyPass: 'Correct — this is the one in acceptable condition.',
    whyFail: 'Not quite — the other photo shows the one in acceptable condition.'
  },
  {
    id: 'back-lights',
    part: 'Back lights',
    // ANSWER KEY FROM A MEASUREMENT, NOT FROM ARUN. Sampling the brightest red
    // in each outer lamp: the pass photo's two lamps match (ratio 0.99), the
    // fail photo's driver-side lamp reads dimmer than its passenger side
    // (ratio 0.80). Swap `pass` and `fail` if that reading is wrong.
    pass: '/photos/5_back_lights_A.jpg',
    fail: '/photos/5_back_lights_B.jpg',
    passAlt: 'The rear of a car with both outer tail lamps lit evenly',
    failAlt: 'The rear of the same car with the driver-side outer lamp dimmer',
    whyPass: 'Correct — this is the one in acceptable condition.',
    whyFail: 'Not quite — look again at how evenly the two sides are lit.'
  }
];

/** The questions actually played: everything not switched off. */
export function liveQuestions(list) {
  return (list || QUESTIONS).filter(q => q.enabled !== false);
}

/**
 * Lay one question out for a single play. `coin` is a number in [0,1) — pass it
 * in so this stays pure and testable.
 * Returns which photo sits in slot A, which in slot B, and the slot that passes.
 */
export function layOut(question, coin) {
  const passIsA = coin < 0.5;
  return {
    id: question.id,
    part: question.part,
    a: {
      src: passIsA ? question.pass : question.fail,
      alt: passIsA ? question.passAlt : question.failAlt
    },
    b: {
      src: passIsA ? question.fail : question.pass,
      alt: passIsA ? question.failAlt : question.passAlt
    },
    key: passIsA ? 'A' : 'B',
    whyPass: question.whyPass,
    whyFail: question.whyFail
  };
}

/**
 * Decide which slot passes for each question in one play.
 *
 * Tossing a separate coin per question is fair but streaky: with three
 * questions, one play in eight puts every right answer on the same side, and
 * the person who gets that play walks away certain the answer is always B.
 * So the sides are dealt instead of tossed — as near half and half as the
 * count allows, then shuffled. Which side gets the spare one, on an odd
 * count, is itself a coin toss.
 */
export function balancedKeys(n, rand) {
  const r = rand || Math.random;
  if (n <= 0) return [];
  const aCount = Math.floor(n / 2) + ((n % 2 === 1 && r() < 0.5) ? 1 : 0);
  const keys = [];
  for (let i = 0; i < n; i++) keys.push(i < aCount ? 'A' : 'B');
  for (let i = keys.length - 1; i > 0; i--) {      // Fisher-Yates
    const j = Math.floor(r() * (i + 1));
    const tmp = keys[i]; keys[i] = keys[j]; keys[j] = tmp;
  }
  return keys;
}

/** Build a whole play. `rand` defaults to Math.random; inject it to test. */
export function layOutPlay(list, rand) {
  const r = rand || Math.random;
  const qs = liveQuestions(list);
  const keys = balancedKeys(qs.length, r);
  // layOut takes a coin, so hand it one that lands on the side already dealt.
  return qs.map((q, i) => layOut(q, keys[i] === 'A' ? 0 : 1));
}

/**
 * Score one play. `answers` and `key` are objects keyed by question index,
 * each value 'A' or 'B'. A question with no answer counts as not correct, and
 * a question answered twice still counts once, because an object has one value
 * per key.
 */
export function grade(answers, key) {
  const a = answers || {};
  const k = key || {};
  let correct = 0, answered = 0;
  Object.keys(k).forEach(q => {
    if (a[q] === undefined || a[q] === null) return;
    answered++;
    if (a[q] === k[q]) correct++;
  });
  const total = Object.keys(k).length;
  return { total, answered, correct, wrong: answered - correct };
}

/** Whole-number percentage, and 0 rather than NaN when nothing was answered. */
export function percent(correct, total) {
  if (!total) return 0;
  return Math.round((correct / total) * 100);
}

/**
 * Leaderboard order: most correct first, then whoever finished sooner, then
 * name, so the order never wobbles between renders.
 */
export function rankPlays(plays) {
  return (plays || []).slice().sort((x, y) => {
    if (y.correct !== x.correct) return y.correct - x.correct;
    const xt = x.elapsed === null || x.elapsed === undefined ? Infinity : x.elapsed;
    const yt = y.elapsed === null || y.elapsed === undefined ? Infinity : y.elapsed;
    if (xt !== yt) return xt - yt;
    return String(x.nick).localeCompare(String(y.nick));
  });
}
