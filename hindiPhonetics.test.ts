import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyFinalToStream,
  applyPartialToStream,
  createEmptyContinuousStream,
  evaluatePronunciation,
  extractHindiCharactersFromTranscript,
  normalizeTranscriptToDevanagari,
  resolveLiveDisplayText,
  splitDevanagariAkshars,
} from './hindiPhonetics';
import {
  buildBarahkhadi,
  MATRA_ITEMS,
  SANYUKT_ITEMS,
  SWAR_ITEMS,
  VYANJAN_ITEMS,
} from '../data/varnamala';

test('curriculum contains complete standard Hindi alphabet sets', () => {
  assert.equal(SWAR_ITEMS.length, 13);
  assert.equal(VYANJAN_ITEMS.length, 36);
  assert.equal(MATRA_ITEMS.length, 12);
  assert.ok(SANYUKT_ITEMS.length >= 4);
  const kaSeries = buildBarahkhadi('क');
  assert.equal(kaSeries.length, 13);
  assert.deepEqual(
    kaSeries.map((item) => item.char),
    ['क', 'का', 'कि', 'की', 'कु', 'कू', 'कृ', 'के', 'कै', 'को', 'कौ', 'कं', 'कः']
  );
});

test('all requested Hindi characters map accurately to Devanagari', () => {
  const expected = [
    'क', 'का', 'कि', 'की', 'कु', 'कू',
    'ख', 'ग', 'घ', 'च', 'छ', 'ट', 'ठ',
    'त', 'थ', 'द', 'ध', 'प', 'फ', 'ब', 'भ', 'म',
  ];
  for (const ch of expected) {
    assert.deepEqual(extractHindiCharactersFromTranscript(ch), [ch], `Expected ${ch} -> [${ch}]`);
  }
});

test('Roman transliteration converts unambiguous Hindi syllables to Devanagari', () => {
  assert.deepEqual(extractHindiCharactersFromTranscript('ka'), ['क']);
  assert.deepEqual(extractHindiCharactersFromTranscript('kaa'), ['का']);
  assert.deepEqual(extractHindiCharactersFromTranscript('ki'), ['कि']);
  assert.deepEqual(extractHindiCharactersFromTranscript('kee'), ['की']);
  assert.deepEqual(extractHindiCharactersFromTranscript('ku'), ['कु']);
  assert.deepEqual(extractHindiCharactersFromTranscript('koo'), ['कू']);
  assert.deepEqual(extractHindiCharactersFromTranscript('kha'), ['ख']);
  assert.deepEqual(extractHindiCharactersFromTranscript('ga'), ['ग']);
  assert.deepEqual(extractHindiCharactersFromTranscript('gha'), ['घ']);
  assert.deepEqual(extractHindiCharactersFromTranscript('ka kaa ki kee kha ga'), [
    'क', 'का', 'कि', 'की', 'ख', 'ग',
  ]);
});

test('ambiguous English words are NOT blindly converted to Devanagari', () => {
  const result = normalizeTranscriptToDevanagari('hello go no testing');
  assert.deepEqual(result.chars, []);
  assert.equal(result.ambiguousTokens.length, 4);
});

test('splitDevanagariAkshars keeps conjuncts and matras attached', () => {
  assert.deepEqual(splitDevanagariAkshars('काकिकी'), ['का', 'कि', 'की']);
  assert.deepEqual(splitDevanagariAkshars('क्ष त्र ज्ञ श्र'), ['क्ष', 'त्र', 'ज्ञ', 'श्र']);
});

test('continuous partial and final merging never duplicates partial results', () => {
  let stream = createEmptyContinuousStream();
  // User starts saying "क" (partial)
  stream = applyPartialToStream(stream, 'क');
  assert.deepEqual([...stream.finalChars, ...stream.interimChars], ['क']);

  // Partial refines to "का" (must replace previous partial, NOT append!)
  stream = applyPartialToStream(stream, 'का');
  assert.deepEqual([...stream.finalChars, ...stream.interimChars], ['का']);

  // Final arrives for "क का कि की" -> interim clears, final appends once
  stream = applyFinalToStream(stream, 'क का कि की');
  assert.deepEqual(stream.finalChars, ['क', 'का', 'कि', 'की']);
  assert.deepEqual(stream.interimChars, []);

  // Next partial "ख" shows immediately alongside finalized chars
  stream = applyPartialToStream(stream, 'ख');
  assert.deepEqual([...stream.finalChars, ...stream.interimChars], ['क', 'का', 'कि', 'की', 'ख']);

  // Final arrives for "ख ग घ"
  stream = applyFinalToStream(stream, 'ख ग घ');
  assert.deepEqual(stream.finalChars, ['क', 'का', 'कि', 'की', 'ख', 'ग', 'घ']);
  assert.deepEqual(stream.interimChars, []);
});

test('evaluatePronunciation returns exact Hindi feedback messages', () => {
  const correct = evaluatePronunciation({
    target: 'क',
    spokenRaw: 'क',
    confidence: 0.92,
    audioEnergyRms: 0.12,
    durationMs: 420,
  });
  assert.equal(correct.status, 'correct');
  assert.equal(correct.feedbackHindi, 'बहुत बढ़िया! आपका उच्चारण बिल्कुल सही है।');
  assert.equal(correct.shouldReplayTarget, false);

  const wrong = evaluatePronunciation({
    target: 'क',
    spokenRaw: 'ख',
    confidence: 0.88,
    audioEnergyRms: 0.14,
    durationMs: 480,
  });
  assert.equal(wrong.status, 'incorrect');
  assert.equal(wrong.feedbackHindi, 'आपने बोला: ख · सही अक्षर: क');
  assert.equal(wrong.shouldReplayTarget, true);
  assert.ok(wrong.tipHindi.includes('महाप्राण'));

  const unclear = evaluatePronunciation({
    target: 'क',
    spokenRaw: 'hello',
    confidence: 0.9,
    audioEnergyRms: 0.12,
    durationMs: 420,
  });
  assert.equal(unclear.status, 'unclear');
  assert.equal(unclear.feedbackHindi, 'आवाज़ स्पष्ट नहीं है, कृपया दोबारा बोलें।');

  const lowConf = evaluatePronunciation({
    target: 'क',
    spokenRaw: 'ख',
    confidence: 0.35,
    confidenceThreshold: 0.55,
  });
  assert.equal(lowConf.status, 'unclear');
  assert.equal(lowConf.feedbackHindi, 'आवाज़ स्पष्ट नहीं है, कृपया दोबारा बोलें।');
});

test('single-letter Roman fallbacks and resolveLiveDisplayText prevent blank display', () => {
  assert.deepEqual(extractHindiCharactersFromTranscript('k'), ['क']);
  assert.deepEqual(extractHindiCharactersFromTranscript('ca'), ['क']);
  assert.deepEqual(extractHindiCharactersFromTranscript('kh'), ['ख']);
  assert.deepEqual(extractHindiCharactersFromTranscript('g'), ['ग']);

  assert.deepEqual(resolveLiveDisplayText(['क', 'का'], 'ka kaa'), {
    display: 'का',
    isFallbackRaw: false,
  });
  assert.deepEqual(resolveLiveDisplayText([], 'hello.'), {
    display: 'hello',
    isFallbackRaw: true,
  });
  assert.deepEqual(resolveLiveDisplayText([], ''), {
    display: '',
    isFallbackRaw: false,
  });
});

test('spoken English vowel aliases map instantaneously to Hindi Devanagari vowels', () => {
  assert.deepEqual(extractHindiCharactersFromTranscript('aa'), ['आ']);
  assert.deepEqual(extractHindiCharactersFromTranscript('aaa'), ['आ']);
  assert.deepEqual(extractHindiCharactersFromTranscript('ah'), ['आ']);
  assert.deepEqual(extractHindiCharactersFromTranscript('ee'), ['ई']);
  assert.deepEqual(extractHindiCharactersFromTranscript('eee'), ['ई']);
  assert.deepEqual(extractHindiCharactersFromTranscript('oo'), ['ऊ']);
  assert.deepEqual(extractHindiCharactersFromTranscript('ooo'), ['ऊ']);
  assert.deepEqual(extractHindiCharactersFromTranscript('uh'), ['अ']);
  assert.deepEqual(extractHindiCharactersFromTranscript('au'), ['औ']);
  assert.deepEqual(extractHindiCharactersFromTranscript('aw'), ['ऑ']);
  assert.deepEqual(extractHindiCharactersFromTranscript('aha'), ['अः']);
});

