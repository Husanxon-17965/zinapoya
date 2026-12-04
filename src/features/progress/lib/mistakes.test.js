import { test } from 'node:test';
import assert from 'node:assert/strict';
import { groupOf, saidRight, collectMistakes } from './mistakes.js';

test('groups from the AI type or the explanation', () => {
  assert.equal(groupOf('grammar'), 'grammar');
  assert.equal(groupOf('word order'), 'grammar');
  assert.equal(groupOf('vocabulary'), 'words');
  assert.equal(groupOf('pronunciation hint'), 'sounds');
  assert.equal(groupOf('', 'Put your tongue between your teeth for th.'), 'sounds');
  assert.equal(groupOf('', 'With he, she and it, add -s.'), 'grammar');
});

test('said the right sentence', () => {
  assert.equal(saidRight('my father cooks plov', 'My father cooks plov.'), true);
  assert.equal(saidRight('my father cook', 'My father cooks plov.'), false);
});

test('same mistake counted once', () => {
  const a = [
    { id: 'a', part: '1.1', feedback: { corrections: [{ original: 'we goes', better: 'we go', type: 'grammar' }] } },
    { id: 'b', part: '3', feedback: { corrections: [{ original: 'We goes!', better: 'we go', type: 'grammar' }] } },
  ];
  const m = collectMistakes(a);
  assert.equal(m.length, 1);
  assert.equal(m[0].times, 2);
  assert.equal(m[0].group, 'grammar');
});
