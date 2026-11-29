import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ownItems, spanOf } from './ownMistakes.js';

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
