import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkAnswer } from '../src/features/exercises/check';
import { lessonSchema } from '../src/lib/content/schema';
import { initialState, parseBackup } from '../src/lib/storage/schema';
import content from '../content/cs/a1/lessons/01-seznameni.json';
const lesson = lessonSchema.parse(content);
test('Text answers ignore whitespace and case, but preserve Czech diacritics', () => {
  assert.equal(checkAnswer(lesson.exercises[1], '  JSEM  '), true);
  assert.equal(checkAnswer(lesson.exercises[1], 'jsme'), false);
  const ex = {
    id: 'test',
    type: 'fill' as const,
    prompt: '',
    answer: 'těší',
    accepted: [],
    explanation: '',
  };
  assert.equal(checkAnswer(ex, 'těší'), true);
  assert.equal(checkAnswer(ex, 'tesi'), false);
  assert.equal(checkAnswer(ex, ''), false);
});
test('Matching requires every correct pair, not just a subset', () => {
  const exercise = lesson.exercises[2];
  assert.equal(checkAnswer(exercise, { 'Těší mě': 'Приємно познайомитися' }), false);
  assert.equal(
    checkAnswer(exercise, {
      'Těší mě': 'Приємно познайомитися',
      Děkuju: 'Дякую',
      'Na shledanou': 'До побачення',
    }),
    true,
  );
  assert.equal(checkAnswer(exercise, 'Дякую'), false);
});
test('Backup round-trip retains notes, words, results, and progress', () => {
  const state = {
    ...initialState,
    completed: { 'cs-a1-01': true },
    notes: { 'cs-a1-01': 'Já jsem — я є' },
    words: { [lesson.words[0].id]: lesson.words[0] },
    answers: { first: { answer: 'jsem', correct: true } },
  };
  assert.deepEqual(parseBackup(JSON.stringify(state)), state);
});
test('Invalid, future-version, and oversized backups are rejected', () => {
  assert.throws(() => parseBackup('{bad'));
  assert.throws(() => parseBackup(JSON.stringify({ ...initialState, version: 2 })));
  assert.throws(() => parseBackup(JSON.stringify({ ...initialState, words: { bad: { cs: 12 } } })));
  assert.throws(() => parseBackup(' '.repeat(2_000_001)));
});
test('Published lesson has original dialogue, audio, and all three exercise types', () => {
  assert.equal(new Set(lesson.exercises.map((e) => e.type)).size, 3);
  assert.equal(new Set(lesson.exercises.map((e) => e.id)).size, lesson.exercises.length);
  assert.ok(lesson.dialogue.every((l) => l.cs && l.uk));
  assert.ok(lesson.audio.offlineAllowed);
});
