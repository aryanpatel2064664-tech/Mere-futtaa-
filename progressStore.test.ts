import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createEmptyProgress,
  recordAttempt,
  getAccuracyPercent,
  getWeakCharacters,
  getLastSevenDays,
} from './progressStore';

test('progress tracker records attempts and calculates accuracy cleanly', () => {
  let state = createEmptyProgress();
  const day = new Date('2026-12-20T10:00:00Z');

  state = recordAttempt(state, { char: 'क', detected: 'क', status: 'correct', confidence: 0.9, now: day });
  state = recordAttempt(state, { char: 'क', detected: 'ख', status: 'incorrect', confidence: 0.85, now: day });
  state = recordAttempt(state, { char: 'ख', detected: '', status: 'unclear', confidence: 0.25, now: day });
  state = recordAttempt(state, { char: 'ग', detected: 'ग', status: 'correct', confidence: 0.95, now: day });

  assert.equal(state.totalAttempts, 4);
  assert.equal(state.correctCount, 2);
  assert.equal(state.incorrectCount, 1);
  assert.equal(state.unclearCount, 1);
  // Accuracy is computed from scored (correct + incorrect) attempts: 2 / 3 = 67%
  assert.equal(getAccuracyPercent(state.correctCount, state.incorrectCount), 67);

  const weak = getWeakCharacters(state);
  assert.equal(weak.length, 1);
  assert.equal(weak[0].char, 'क');
  assert.equal(weak[0].accuracy, 50);

  const days = getLastSevenDays(state, day);
  assert.equal(days.length, 7);
  assert.equal(days[6].attempts, 4);
});
