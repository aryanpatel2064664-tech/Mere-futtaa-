export type PronunciationStatus = 'correct' | 'incorrect' | 'unclear';

export interface PronunciationEvaluation {
  status: PronunciationStatus;
  target: string;
  detected: string;
  confidence: number;
  feedbackHindi: string;
  detailHindi: string;
  tipHindi: string;
  shouldReplayTarget: boolean;
}

export interface ContinuousStreamState {
  finalChars: string[];
  interimChars: string[];
  rawFinalHistory: string;
  rawInterim: string;
}

const MATRA_CHARS = new Set(['ा', 'ि', 'ी', 'ु', 'ू', 'ृ', 'े', 'ै', 'ो', 'ौ', 'ं', 'ः', 'ँ', '्']);
const VOWEL_CHARS = new Set(['अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ']);
const DEVANAGARI_CONSONANTS = 'कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहड़ढ़';

// Build unambiguous Roman-to-Devanagari Barahkhadi syllable map systematically
function buildRomanSyllableMap(): Record<string, string> {
  const consonants: Array<[string, string]> = [
    ['ksh', 'क्ष'],
    ['shr', 'श्र'],
    ['chh', 'छ'],
    ['k', 'क'],
    ['kh', 'ख'],
    ['g', 'ग'],
    ['gh', 'घ'],
    ['c', 'च'],
    ['ch', 'च'],
    ['j', 'ज'],
    ['jh', 'झ'],
    ['t', 'त'],
    ['th', 'थ'],
    ['d', 'द'],
    ['dh', 'ध'],
    ['n', 'न'],
    ['p', 'प'],
    ['ph', 'फ'],
    ['b', 'ब'],
    ['bh', 'भ'],
    ['m', 'म'],
    ['y', 'य'],
    ['r', 'र'],
    ['l', 'ल'],
    ['v', 'व'],
    ['w', 'व'],
    ['sh', 'श'],
    ['s', 'स'],
    ['h', 'ह'],
    ['tr', 'त्र'],
    ['gy', 'ज्ञ'],
  ];

  const vowels: Array<[string, string]> = [
    ['a', ''],
    ['aa', 'ा'],
    ['i', 'ि'],
    ['ee', 'ी'],
    ['ii', 'ी'],
    ['u', 'ु'],
    ['oo', 'ू'],
    ['uu', 'ू'],
    ['ri', 'ृ'],
    ['e', 'े'],
    ['ai', 'ै'],
    ['o', 'ो'],
    ['au', 'ौ'],
    ['am', 'ं'],
    ['an', 'ं'],
    ['ah', 'ः'],
  ];

  const map: Record<string, string> = {
    // Independent Hindi vowels + common ASR spoken variants
    a: 'अ',
    uh: 'अ',
    aa: 'आ',
    aaa: 'आ',
    ah: 'आ',
    i: 'इ',
    ee: 'ई',
    eee: 'ई',
    ii: 'ई',
    u: 'उ',
    oo: 'ऊ',
    ooo: 'ऊ',
    uu: 'ऊ',
    ri: 'ऋ',
    e: 'ए',
    eh: 'ए',
    ai: 'ऐ',
    ae: 'ऐ',
    o: 'ओ',
    oh: 'ओ',
    au: 'औ',
    aw: 'ऑ',
    am: 'अं',
    an: 'अं',
    um: 'अं',
    om: 'अं',
    aha: 'अः',
    // Special retroflex roman forms
    tta: 'ट',
    ttha: 'ठ',
    dda: 'ड',
    ddha: 'ढ',
    nna: 'ण',
    ssha: 'ष',
    nga: 'ङ',
    nya: 'ञ',
    // Common single-letter ASR quirks when engine returns bare consonant transliteration
    k: 'क',
    c: 'क',
    ca: 'क',
    ka: 'क',
    kh: 'ख',
    kha: 'ख',
    g: 'ग',
    ga: 'ग',
    gh: 'घ',
    gha: 'घ',
    ch: 'च',
    cha: 'च',
    chh: 'छ',
    chha: 'छ',
    j: 'ज',
    ja: 'ज',
    jh: 'झ',
    jha: 'झ',
    t: 'त',
    ta: 'त',
    th: 'थ',
    tha: 'थ',
    d: 'द',
    da: 'द',
    dh: 'ध',
    dha: 'ध',
    n: 'न',
    na: 'न',
    p: 'प',
    pa: 'प',
    ph: 'फ',
    pha: 'फ',
    b: 'ब',
    ba: 'ब',
    bh: 'भ',
    bha: 'भ',
    m: 'म',
    ma: 'म',
    y: 'य',
    ya: 'य',
    r: 'र',
    ra: 'र',
    l: 'ल',
    la: 'ल',
    v: 'व',
    va: 'व',
    w: 'व',
    wa: 'व',
    sh: 'श',
    sha: 'श',
    s: 'स',
    sa: 'स',
    h: 'ह',
    ha: 'ह',
    ksh: 'क्ष',
    ksha: 'क्ष',
    tr: 'त्र',
    tra: 'त्र',
    gy: 'ज्ञ',
    gya: 'ज्ञ',
    shr: 'श्र',
    shra: 'श्र',
  };

  for (const [romC, devC] of consonants) {
    for (const [romV, matra] of vowels) {
      const key = `${romC}${romV}`;
      // Avoid overwriting ambiguous short English words like 'in', 'an', 'on', 'no', 'go', 'to', 'me', 'be', 'he', 'we', 'so', 'do', 'hi'
      if (AMBIGUOUS_ENGLISH_WORDS.has(key)) continue;
      if (!map[key]) {
        map[key] = `${devC}${matra}`;
      }
    }
  }

  return map;
}

// Do not blindly turn common English words into Devanagari if ASR fell back to English
const AMBIGUOUS_ENGLISH_WORDS = new Set([
  'no', 'go', 'to', 'do', 'so', 'me', 'be', 'he', 'we', 'hi', 'in', 'on', 'at', 'it', 'is',
  'ok', 'okay', 'yes', 'hello', 'hey', 'test', 'testing', 'mic', 'stop', 'start', 'the', 'and',
  'you', 'are', 'can', 'for', 'not', 'but', 'with', 'this', 'that', 'one', 'two', 'three',
]);

// Common full-word primer forms emitted by hi-IN ASR (e.g. "क से कबूतर" -> "क")
const PRIMER_WORD_MAP: Record<string, string> = {
  अनार: 'अ',
  आम: 'आ',
  इमली: 'इ',
  ईख: 'ई',
  उल्लू: 'उ',
  ऊन: 'ऊ',
  ऋषि: 'ऋ',
  रि: 'ऋ',
  री: 'ऋ',
  एड़ी: 'ए',
  ऐनक: 'ऐ',
  ओखली: 'ओ',
  औरत: 'औ',
  अंगूर: 'अं',
  अंग: 'अं',
  अह: 'अः',
  कबूतर: 'क',
  कमल: 'क',
  खरगोश: 'ख',
  गमला: 'ग',
  घर: 'घ',
  चम्मच: 'च',
  छतरी: 'छ',
  जहाज: 'ज',
  झंडा: 'झ',
  टमाटर: 'ट',
  ठेला: 'ठ',
  डमरू: 'ड',
  ढक्कन: 'ढ',
  तरबूज: 'त',
  थर्मस: 'थ',
  दवात: 'द',
  धनुष: 'ध',
  नल: 'न',
  पतंग: 'प',
  फल: 'फ',
  बतख: 'ब',
  भालू: 'भ',
  मछली: 'म',
  यज्ञ: 'य',
  रथ: 'र',
  लट्टू: 'ल',
  वन: 'व',
  शलगम: 'श',
  षट्कोण: 'ष',
  सेब: 'स',
  हाथी: 'ह',
  क्षत्रिय: 'क्ष',
  त्रिशूल: 'त्र',
  ज्ञानी: 'ज्ञ',
  श्रमिक: 'श्र',
  ग्य: 'ज्ञ',
  // Very common ASR homophone quirks for isolated single consonants
  कह: 'क',
  खह: 'ख',
  छह: 'छ',
  छः: 'छ',
  'को': 'को',
  'की': 'की',
  'के': 'के',
  'का': 'का',
  'कि': 'कि',
  'कु': 'कु',
  'कू': 'कू',
};

const ROMAN_TO_DEVANAGARI = buildRomanSyllableMap();

// Exact standalone Hindi-letter word forms that hi-IN ASR sometimes emits as words
const HINDI_CHAR_KEEP_AS_IS = new Set([
  'अ', 'आ', 'इ', 'ई', 'उ', 'ऊ', 'ऋ', 'ए', 'ऐ', 'ओ', 'औ', 'अं', 'अः',
  'क', 'का', 'कि', 'की', 'कु', 'कू', 'कृ', 'के', 'कै', 'को', 'कौ', 'कं', 'कः',
  'ख', 'खा', 'खि', 'खी', 'खु', 'खू', 'खृ', 'खे', 'खै', 'खो', 'खौ', 'खं', 'खः',
  'ग', 'गा', 'गि', 'गी', 'गु', 'गू', 'गृ', 'गे', 'गै', 'गो', 'गौ', 'गं', 'गः',
  'घ', 'घा', 'घि', 'घी', 'घु', 'घू', 'घृ', 'घे', 'घै', 'घो', 'घौ', 'घं', 'घः',
  'च', 'चा', 'चि', 'ची', 'चु', 'चू', 'चे', 'चै', 'चो', 'चौ', 'चं', 'चः',
  'छ', 'छा', 'छि', 'छी', 'छु', 'छू', 'छे', 'छै', 'छो', 'छौ', 'छं', 'छः',
  'ज', 'जा', 'जि', 'जी', 'जु', 'जू', 'जे', 'जै', 'जो', 'जौ', 'जं', 'जः',
  'झ', 'झा', 'झि', 'झी', 'झु', 'झू', 'झे', 'झै', 'झो', 'झौ', 'झं', 'झः',
  'ट', 'टा', 'टि', 'टी', 'टु', 'टू', 'टे', 'टै', 'टो', 'टौ', 'टं', 'टः',
  'ठ', 'ठा', 'ठि', 'ठी', 'ठु', 'ठू', 'ठे', 'ठै', 'ठो', 'ठौ', 'ठं', 'ठः',
  'ड', 'डा', 'डि', 'डी', 'डु', 'डू', 'डे', 'डै', 'डो', 'डौ', 'डं', 'डः',
  'ढ', 'ढा', 'ढि', 'ढी', 'ढु', 'ढू', 'ढे', 'ढै', 'ढो', 'ढौ', 'ढं', 'ढः',
  'ण', 'त', 'ता', 'ति', 'ती', 'तु', 'तू', 'ते', 'तै', 'तो', 'तौ', 'तं', 'तः',
  'थ', 'था', 'थि', 'थी', 'थु', 'थू', 'थे', 'थै', 'थो', 'थौ', 'थं', 'थः',
  'द', 'दा', 'दि', 'दी', 'दु', 'दू', 'दे', 'दै', 'दो', 'दौ', 'दं', 'दः',
  'ध', 'धा', 'धि', 'धी', 'धु', 'धू', 'धे', 'धै', 'धो', 'धौ', 'धं', 'धः',
  'न', 'ना', 'नि', 'नी', 'नु', 'नू', 'ने', 'नै', 'नो', 'नौ', 'नं', 'नः',
  'प', 'पा', 'पि', 'पी', 'पु', 'पू', 'पे', 'पै', 'पो', 'पौ', 'पं', 'पः',
  'फ', 'फा', 'फि', 'फी', 'फु', 'फू', 'फे', 'फै', 'फो', 'फौ', 'फं', 'फः',
  'ब', 'बा', 'बि', 'बी', 'बु', 'बू', 'बे', 'बै', 'बो', 'बौ', 'बं', 'बः',
  'भ', 'भा', 'भि', 'भी', 'भु', 'भू', 'भे', 'भै', 'भो', 'भौ', 'भं', 'भः',
  'म', 'मा', 'मि', 'मी', 'मु', 'मू', 'मे', 'मै', 'मो', 'मौ', 'मं', 'मः',
  'य', 'र', 'ल', 'व', 'श', 'ष', 'स', 'ह', 'क्ष', 'त्र', 'ज्ञ', 'श्र',
]);

export function containsDevanagari(text: string): boolean {
  return /[\u0900-\u097F]/.test(text);
}

// Grapheme-aware Devanagari akshar splitter (keeps conjuncts like क्ष/त्र/ज्ञ/श्र and matras attached)
export function splitDevanagariAkshars(input: string): string[] {
  const cleaned = input
    .normalize('NFC')
    .replace(/[।,.;:!?()[\]{}"'“”‘’\-_/\\|]/g, ' ')
    .trim();

  if (!cleaned) return [];

  const result: string[] = [];
  const chars = Array.from(cleaned);

  let i = 0;
  while (i < chars.length) {
    const ch = chars[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }

    if (ch >= '\u0900' && ch <= '\u097F') {
      let cluster = ch;
      i++;
      while (i < chars.length) {
        const next = chars[i];
        if (next === '्' && i + 1 < chars.length && DEVANAGARI_CONSONANTS.includes(chars[i + 1])) {
          cluster += next + chars[i + 1];
          i += 2;
        } else if (next === '़') {
          cluster += next;
          i++;
        } else if (MATRA_CHARS.has(next)) {
          cluster += next;
          i++;
        } else {
          break;
        }
      }
      result.push(cluster);
    } else {
      let word = '';
      while (
        i < chars.length &&
        !/\s/.test(chars[i]) &&
        !(chars[i] >= '\u0900' && chars[i] <= '\u097F')
      ) {
        word += chars[i];
        i++;
      }
      if (word) result.push(word.toLowerCase());
    }
  }

  return result;
}

export interface NormalizedTokenResult {
  chars: string[];
  ambiguousTokens: string[];
}

/**
 * Normalizes raw speech transcript into proper Devanagari Unicode characters.
 * Ambiguous English words (e.g. "hello", "go", "no", "test") are NOT blindly converted.
 */
export function normalizeTranscriptToDevanagari(rawTranscript: string): NormalizedTokenResult {
  const normalized = rawTranscript.trim().normalize('NFC');
  if (!normalized) return { chars: [], ambiguousTokens: [] };

  // Pattern: "<char> से <word>" -> extract just <char>
  const sePattern = normalized.match(/^([^\s]+)\s+से\s+([^\s]+)$/);
  if (sePattern) {
    const first = normalizeSingleToken(sePattern[1]);
    return first ? { chars: [first], ambiguousTokens: [] } : { chars: [], ambiguousTokens: [sePattern[1]] };
  }

  const words = normalized
    .replace(/[।,.;:!?()[\]{}"'“”‘’\-_/\\|]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  const chars: string[] = [];
  const ambiguousTokens: string[] = [];

  for (const w of words) {
    const lower = w.toLowerCase();
    if (lower === 'से') continue;

    // 1. Exact Devanagari character/syllable
    if (HINDI_CHAR_KEEP_AS_IS.has(w)) {
      chars.push(w);
      continue;
    }

    // 2. Common Hindi primer word (e.g. "कबूतर" -> "क")
    if (PRIMER_WORD_MAP[w]) {
      chars.push(PRIMER_WORD_MAP[w]);
      continue;
    }

    // 3. Unambiguous Roman transliteration (never blindly convert uncertain English words)
    if (!containsDevanagari(w)) {
      if (AMBIGUOUS_ENGLISH_WORDS.has(lower)) {
        ambiguousTokens.push(w);
        continue;
      }
      if (ROMAN_TO_DEVANAGARI[lower]) {
        chars.push(ROMAN_TO_DEVANAGARI[lower]);
        continue;
      }
      ambiguousTokens.push(w);
      continue;
    }

    // 4. Devanagari text (single or multi-akshar continuous string like "काकिकी")
    const akshars = splitDevanagariAkshars(w);
    for (const a of akshars) {
      if (containsDevanagari(a)) {
        chars.push(a);
      } else if (ROMAN_TO_DEVANAGARI[a]) {
        chars.push(ROMAN_TO_DEVANAGARI[a]);
      } else if (a) {
        ambiguousTokens.push(a);
      }
    }
  }

  return { chars, ambiguousTokens };
}

/**
 * Convenience wrapper returning the extracted Devanagari character array directly.
 */
export function extractHindiCharactersFromTranscript(rawTranscript: string): string[] {
  return normalizeTranscriptToDevanagari(rawTranscript).chars;
}

/**
 * Ensures the live speech display box is never blank when the engine returned actual speech text.
 * Devanagari characters always take priority; unmapped/ambiguous words show as raw fallback text.
 */
export function resolveLiveDisplayText(
  chars: string[],
  rawTranscript: string
): { display: string; isFallbackRaw: boolean } {
  if (chars.length > 0) {
    return { display: chars[chars.length - 1], isFallbackRaw: false };
  }
  const clean = rawTranscript.trim().replace(/[।,.;:!?()[\]{}"'“”‘’]/g, '').trim();
  if (clean) {
    return { display: clean.slice(0, 14), isFallbackRaw: true };
  }
  return { display: '', isFallbackRaw: false };
}

function normalizeSingleToken(token: string): string {
  const trimmed = token.trim().normalize('NFC');
  if (!trimmed) return '';
  if (HINDI_CHAR_KEEP_AS_IS.has(trimmed)) return trimmed;
  if (PRIMER_WORD_MAP[trimmed]) return PRIMER_WORD_MAP[trimmed];
  const lower = trimmed.toLowerCase();
  if (!containsDevanagari(trimmed)) {
    if (AMBIGUOUS_ENGLISH_WORDS.has(lower)) return '';
    return ROMAN_TO_DEVANAGARI[lower] ?? '';
  }
  const akshars = splitDevanagariAkshars(trimmed);
  return akshars[0] ?? trimmed;
}

/**
 * Merges a new partial (interim) or finalized transcript into the continuous character stream
 * WITHOUT duplicating previously emitted partial results.
 */
export function createEmptyContinuousStream(): ContinuousStreamState {
  return {
    finalChars: [],
    interimChars: [],
    rawFinalHistory: '',
    rawInterim: '',
  };
}

export function applyPartialToStream(
  state: ContinuousStreamState,
  interimTranscript: string,
  maxChars = 40
): ContinuousStreamState {
  const clean = interimTranscript.trim().normalize('NFC');
  if (!clean) {
    return { ...state, interimChars: [], rawInterim: '' };
  }
  const parsed = extractHindiCharactersFromTranscript(clean);
  // Keep total combined visible stream bounded
  const keepCount = Math.max(0, maxChars - state.finalChars.length);
  return {
    ...state,
    interimChars: parsed.length > 0 ? parsed : [],
    rawInterim: clean,
    finalChars: keepCount < 0 ? state.finalChars.slice(-maxChars) : state.finalChars,
  };
}

export function applyFinalToStream(
  state: ContinuousStreamState,
  finalTranscript: string,
  maxChars = 40
): ContinuousStreamState {
  const clean = finalTranscript.trim().normalize('NFC');
  if (!clean) {
    return { ...state, interimChars: [], rawInterim: '' };
  }
  const parsed = extractHindiCharactersFromTranscript(clean);
  if (parsed.length === 0) {
    return { ...state, interimChars: [], rawInterim: '' };
  }
  const combined = [...state.finalChars, ...parsed].slice(-maxChars);
  return {
    finalChars: combined,
    interimChars: [],
    rawFinalHistory: clean,
    rawInterim: '',
  };
}

export function getConfusableTip(target: string, detected: string): string {
  const pairKey = [target, detected].sort().join('|');
  const tips: Record<string, string> = {
    ['क|ख']: "'क' अल्पप्राण है और 'ख' महाप्राण। 'ख' बोलते समय अधिक हवा बाहर निकलती है।",
    ['ग|घ']: "'ग' में हल्की हवा होती है, जबकि 'घ' में गले के कंपन के साथ अधिक हवा छोड़ते हैं।",
    ['च|छ']: "'छ' महाप्राण है; इसे बोलते समय जीभ और तालु से तेज़ हवा निकलती है।",
    ['ज|झ']: "'ज' साफ़ और हल्का है, जबकि 'झ' में अधिक श्वास का प्रयोग होता है।",
    ['ट|त']: "'ट' के लिए जीभ ऊपर मोड़ें, और 'त' के लिए जीभ दाँतों से स्पर्श करें।",
    ['ठ|थ']: "'ठ' मूर्धन्य है (जीभ ऊपर मुड़ी हुई), और 'थ' दंत्य है (जीभ दाँतों पर)।",
    ['ड|द']: "'ड' ऊपर तालु से और 'द' ऊपरी दाँतों के पास से बोला जाता है।",
    ['ढ|ध']: "'ढ' में जीभ पीछे मोड़ें, 'ध' में जीभ दाँतों के पास रखें।",
    ['प|फ']: "'प' पर कम हवा और 'फ' पर दोनों होंठ से तेज़ हवा निकलती है।",
    ['ब|भ']: "'भ' महाप्राण है; इसमें अधिक हवा के साथ उच्चारण करें।",
    ['श|स']: "'श' तालव्य है (जीभ थोड़ी पीछे), जबकि 'स' दाँतों के पास से बोला जाता है।",
    ['श|ष']: "'ष' बोलते समय जीभ की नोक ऊपर मोड़कर श्वास छोड़ें।",
    ['इ|ई']: "'इ' छोटी और झटपट ध्वनि है, जबकि 'ई' को लंबा खींचकर बोलते हैं।",
    ['उ|ऊ']: "'उ' छोटा बोलें और 'ऊ' में होंठ गोल करके लंबा उच्चारण करें।",
    ['अ|आ']: "'अ' हल्का खुलता है; 'आ' में मुँह पूरा खोलकर लंबा बोलें।",
    ['ए|ऐ']: "'ऐ' बोलते समय मुँह 'ए' से थोड़ा अधिक खोलें।",
    ['ओ|औ']: "'औ' में होंठ अधिक गोल और खुला उच्चारण होता है।",
    ['कि|की']: "'कि' छोटी मात्रा (जल्दी बोलें), 'की' बड़ी मात्रा (लंबा खींचें)।",
    ['कु|कू']: "'कु' छोटा उ और 'कू' लंबा ऊ उच्चारण है।",
  };
  if (tips[pairKey]) return tips[pairKey];

  if (target.length > 1 && detected.length > 1 && target[0] === detected[0]) {
    return `आपने व्यंजन '${target[0]}' सही बोला, लेकिन मात्रा अलग हो गई। '${target}' की मात्रा ध्यान से सुनें।`;
  }
  if (VOWEL_CHARS.has(target) && VOWEL_CHARS.has(detected)) {
    return `स्वर की लंबाई और मुँह के खुलने पर ध्यान दें: '${target}' को धीरे सुनकर दोहराएँ।`;
  }
  return `सही अक्षर '${target}' की ध्वनि ध्यान से सुनिए और शांत वातावरण में फिर बोलिए।`;
}

export interface EvaluateInput {
  target: string;
  spokenRaw: string;
  confidence: number;
  confidenceThreshold?: number;
  audioEnergyRms?: number;
  durationMs?: number;
}

export function evaluatePronunciation(input: EvaluateInput): PronunciationEvaluation {
  const threshold = input.confidenceThreshold ?? 0.55;
  const target = input.target.trim().normalize('NFC');
  const parsed = normalizeTranscriptToDevanagari(input.spokenRaw);
  const detected = parsed.chars[0] ?? '';

  if (input.audioEnergyRms !== undefined && input.audioEnergyRms < 0.015) {
    return {
      status: 'unclear',
      target,
      detected: '',
      confidence: input.confidence,
      feedbackHindi: 'आवाज़ स्पष्ट नहीं है, कृपया दोबारा बोलें।',
      detailHindi: 'आवाज़ बहुत धीमी सुनाई दी। कृपया माइक्रोफोन के पास स्पष्ट बोलें।',
      tipHindi: 'शांत जगह पर अक्षर को साफ़ और सामान्य आवाज़ में दोहराएँ।',
      shouldReplayTarget: true,
    };
  }

  if (input.durationMs !== undefined && input.durationMs < 140) {
    return {
      status: 'unclear',
      target,
      detected,
      confidence: input.confidence,
      feedbackHindi: 'आवाज़ स्पष्ट नहीं है, कृपया दोबारा बोलें।',
      detailHindi: 'ऑडियो बहुत छोटा था, इसलिए सही मूल्यांकन नहीं हो सका।',
      tipHindi: 'बोलने के बाद आधे सेकंड रुकें ताकि पूरी ध्वनि रिकॉर्ड हो सके।',
      shouldReplayTarget: true,
    };
  }

  if (!detected) {
    return {
      status: 'unclear',
      target,
      detected: '',
      confidence: input.confidence,
      feedbackHindi: 'आवाज़ स्पष्ट नहीं है, कृपया दोबारा बोलें।',
      detailHindi:
        parsed.ambiguousTokens.length > 0
          ? `अस्पष्ट शब्द सुनाई दिया ("${parsed.ambiguousTokens.join(' ')}")। इसे गलत नहीं माना गया है।`
          : 'कोई स्पष्ट हिंदी अक्षर नहीं पहचाना गया।',
      tipHindi: `'${target}' की सही आवाज़ सुनकर दोबारा प्रयास करें।`,
      shouldReplayTarget: true,
    };
  }

  const isBareMatra = MATRA_CHARS.has(target);
  const matraMatchesVowel: Record<string, string[]> = {
    'ा': ['आ', 'का'],
    'ि': ['इ', 'कि'],
    'ी': ['ई', 'की'],
    'ु': ['उ', 'कु'],
    'ू': ['ऊ', 'कू'],
    'ृ': ['ऋ', 'कृ'],
    'े': ['ए', 'के'],
    'ै': ['ऐ', 'कै'],
    'ो': ['ओ', 'को'],
    'ौ': ['औ', 'कौ'],
    'ं': ['अं', 'कं'],
    'ः': ['अः', 'कः'],
  };

  const isMatch =
    detected === target ||
    (isBareMatra && (matraMatchesVowel[target]?.includes(detected) || detected.endsWith(target)));

  if (input.confidence < threshold) {
    return {
      status: 'unclear',
      target,
      detected,
      confidence: input.confidence,
      feedbackHindi: 'आवाज़ स्पष्ट नहीं है, कृपया दोबारा बोलें।',
      detailHindi: `ध्वनि स्पष्ट नहीं थी (स्पष्टता स्तर: ${Math.round(input.confidence * 100)}%)। इसे गलत नहीं माना गया है।`,
      tipHindi: `कृपया '${target}' को साफ़ आवाज़ में एक बार फिर बोलें।`,
      shouldReplayTarget: true,
    };
  }

  if (isMatch) {
    return {
      status: 'correct',
      target,
      detected: isBareMatra ? target : detected,
      confidence: input.confidence,
      feedbackHindi: 'बहुत बढ़िया! आपका उच्चारण बिल्कुल सही है।',
      detailHindi: `आपने बोला: ${isBareMatra ? target : detected} · सही अक्षर: ${target}`,
      tipHindi: 'इसी तरह आगे के अक्षरों का अभ्यास जारी रखें।',
      shouldReplayTarget: false,
    };
  }

  return {
    status: 'incorrect',
    target,
    detected,
    confidence: input.confidence,
    feedbackHindi: `आपने बोला: ${detected} · सही अक्षर: ${target}`,
    detailHindi: 'गलत उच्चारण। कृपया सही आवाज़ सुनकर दोबारा प्रयास करें।',
    tipHindi: getConfusableTip(target, detected),
    shouldReplayTarget: true,
  };
}
