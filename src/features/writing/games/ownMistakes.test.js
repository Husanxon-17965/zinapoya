import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ownItems, spanOf, findWords, showFix, withFixes } from './ownMistakes.js';

test('Fix the Mistake: earlier fixes are written into the sentence', () => {
  const s = 'Hi Sam, i can not come.';
  const fixes = [{ start: 8, end: 9, text: 'I' }];
  assert.equal(withFixes(s, 0, s.length, fixes), 'Hi Sam, I can not come.');
  // The part before "can not" (being fixed now) shows the earlier fix.
  assert.equal(withFixes(s, 0, 10, fixes), 'Hi Sam, I ');
  assert.equal(withFixes(s, 17, s.length, fixes), ' come.');
});

const S = 'I can not wait three weeks without phone because it is broke.';
const row = (id, original, suggestion, extra = {}) => ({ id, sentence: S, type: 'grammar', original, suggestion, explain: 'x', ...extra });

test('Fix the Mistake: one item per sentence, holding all of its saved errors', () => {
  const items = ownItems([
    row(1, 'can not', 'cannot', { type: 'spelling' }),
    row(2, 'without phone', 'without a phone'),
    row(3, 'broke', 'broken'),
    row(4, 'broke', 'broken'), // same error saved twice
    { id: 5, sentence: 'He go to school.', type: 'grammar', original: 'go', suggestion: 'goes' },
  ]);
  assert.equal(items.length, 2);
  const big = items.find((x) => x.sentence === S);
  assert.equal(big.errors.length, 3);
  assert.ok(big.mine);
  assert.equal(big.wrong, big.errors[0].wrong, 'the item shows its first error by default');
  assert.deepEqual(big.errors.map((e) => e.wrong).sort(), ['broke', 'can not', 'without phone']);
});

test('Fix the Mistake: skips learned, unusable and missing-text errors', () => {
  const items = ownItems([
    row(1, 'can not', 'cannot', { mastered: true }),
    row(2, 'not in the sentence', 'x'),
    row(3, 'broke', '(delete this)'),
    row(4, 'broke', 'broke'),
  ]);
  assert.equal(items.length, 0);
});

test('Fix the Mistake: spanOf finds the wrong text', () => {
  assert.deepEqual(spanOf(S, 'can not'), [2, 9]);
});

test('Fix the Mistake: whole words only — "i" is not the "i" inside "Hi"', () => {
  const hi = 'Hi Sam, i think it is a great idea.';
  assert.deepEqual(findWords(hi, 'i'), [8, 9]);
  assert.equal(showFix(hi, 'i', 'I'), 'Hi Sam, [i → I] think it is a great idea.');
  assert.equal(findWords('Hi Sam!', 'i'), null, 'only inside a word: not there');
  assert.deepEqual(findWords('The fit is fine, I like it.', 'it'), [24, 26], 'skips "it" inside "fit", finds "it."');
  assert.deepEqual(findWords('My sister in law.', 'in'), [10, 12]);
  assert.deepEqual(findWords('Dear sir,', 'sir,'), [5, 9], 'punctuation at the edge is fine');
  // A sentence where the saved mistake only appears inside another word is skipped.
  assert.equal(ownItems([{ id: 1, sentence: 'Hi Sam,', type: 'grammar', original: 'i', suggestion: 'I' }]).length, 0);
});
