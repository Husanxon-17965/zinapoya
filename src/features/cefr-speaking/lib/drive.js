// City Drive (spec S15 · Part 2 fluency: "Your car moves while you talk. Pause too long and it slows. Each
// linking word turns the next light green."). Plain rules, checked in drive.test.js.
// A real Part 2 card: 20 s to plan, 90 s to drive. Speaking keeps the car at full speed; a pause slows it,
// a long pause stalls it. Lights every 150 m: light n is green once n+1 linking words were said; at a red
// light the car waits. 1 km is a good drive.
import { wordCount } from '../../games/lib/checks.js';

export const PLAN = 20;
export const DRIVE = 90;
export const LIGHT_EVERY = 150; // metres
export const CRUISE = 16; // m/s while talking (≈ 58 km/h)
export const SLOW = 7; // m/s after a short pause
export const SHORT_PAUSE = 1.5; // seconds
export const LONG_PAUSE = 3;
export const ACCEL = 6; // m/s per second
export const TARGET = 1000; // metres

const LINKERS = /\b(first of all|firstly|at first|then|after that|afterwards|next|later|finally|in the end|because|so|but|also|however|when|while|before|as soon as|for example|that'?s why|suddenly)\b/gi;

/** How many linking words a text has (every use counts: each one turns one more light green). */
export const countLinks = (text) => (String(text || '').match(LINKERS) || []).length;
/** The linking words used, without repeats (for the summary). */
export const linksUsed = (text) => [...new Set((String(text || '').match(LINKERS) || []).map((x) => x.toLowerCase()))];

/** The speed the car wants, from seconds since the last new word. */
export function targetSpeed(sinceWord) {
  if (sinceWord < SHORT_PAUSE) return CRUISE;
  if (sinceWord < LONG_PAUSE) return SLOW;
  return 0;
}

/** Where light n stands, and whether it is green after `links` linking words. */
export const lightAt = (n) => (n + 1) * LIGHT_EVERY;
export const isGreen = (n, links) => links > n;

/**
 * Move the car on by dt seconds. car = { pos, speed, waiting, stalls, stalled }.
 * input = { sinceWord, links }. Stops 4 m before the first red light ahead.
 */
export function stepCar(car, dt, { sinceWord, links }) {
  const want = targetSpeed(sinceWord);
  let speed = car.speed < want ? Math.min(want, car.speed + ACCEL * dt) : Math.max(want, car.speed - ACCEL * 1.5 * dt);
  let pos = car.pos + speed * dt;
  let waiting = false;
  const next = Math.floor(car.pos / LIGHT_EVERY); // index of the next light ahead
  const stopAt = lightAt(next) - 4;
  if (!isGreen(next, links) && pos >= stopAt) {
    pos = Math.max(car.pos, stopAt);
    speed = 0;
    waiting = true;
  }
  const stalledNow = !waiting && want === 0 && speed === 0;
  return { pos, speed, waiting, stalled: stalledNow, stalls: car.stalls + (stalledNow && !car.stalled ? 1 : 0) };
}

export const newCar = () => ({ pos: 0, speed: 0, waiting: false, stalled: false, stalls: 0 });

/** The end of the drive: { metres, km, lights: green lights passed, stalls, win }. */
export function driveResult(car, links) {
  const passed = Math.floor(car.pos / LIGHT_EVERY);
  return { metres: Math.round(car.pos), km: (car.pos / 1000).toFixed(2), lights: Math.min(passed, links), stalls: car.stalls, win: car.pos >= TARGET };
}

export const wordsIn = (text) => wordCount(text);
