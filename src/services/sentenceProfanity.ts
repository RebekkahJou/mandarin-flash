// Words example sentences are checked for, so children using the app don't meet profanity in
// examples. A sentence is hidden when it has any of these, except the word being looked up: a word
// the user added themselves (e.g. 性 "sex") still gets sentences with that word, but not with
// other profanity. Reviewed with the user on 2026-12-04, mild words included.

/**
 * Matched as whole words in the English translation, in any case; "*" means any ending
 * ("shit*" also matches "shitty").
 */
export const ENGLISH_PROFANITY: readonly string[] = [
  'fuck*',
  'motherfuck*',
  'shit*',
  'bullshit',
  'bitch*',
  'bastard*',
  'asshole*',
  'dick',
  'dicks',
  'cunt*',
  'whore*',
  'slut*',
  'cock',
  'cocks',
  'pussy',
  'goddamn*',
  'damn',
  'damned',
  'damnit',
  'pissed',
  'kill yourself',
  'wanker*',
  'twat*',
  'retard*',
  'crap*',
  'bloody',
  'naked',
  'sex',
  'sexy',
  'jerk',
];

/** Matched anywhere in a Chinese sentence or headword. */
export const CHINESE_PROFANITY: readonly string[] = [
  '他媽的',
  '他妈的',
  '媽的',
  '妈的',
  '操你',
  '幹你',
  '干你',
  '雞巴',
  '鸡巴',
  '屄',
  '婊子',
  '妓女',
  '做愛',
  '做爱',
  '王八蛋',
  '混蛋',
  '賤人',
  '贱人',
  '去死',
  '笨蛋',
  '白痴',
  '白癡',
  '滾開',
  '屁股',
];

/** A word whose example sentences are being chosen. */
export interface ProfanityCheckedWord {
  headword: string;
  definitions: readonly string[];
}

function escapeForRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function englishPattern(term: string): RegExp {
  const isPrefix = term.endsWith('*');
  const stem = escapeForRegExp(isPrefix ? term.slice(0, -1) : term);
  return new RegExp(`\\b${stem}${isPrefix ? '\\w*' : ''}\\b`, 'i');
}

const ENGLISH_PATTERNS = ENGLISH_PROFANITY.map((term) => ({ term, pattern: englishPattern(term) }));

/** The listed terms in a Chinese text and its English translation. */
export function profanityIn(text: string, english: string): Set<string> {
  const found = new Set<string>();
  for (const { term, pattern } of ENGLISH_PATTERNS) if (pattern.test(english)) found.add(term);
  for (const term of CHINESE_PROFANITY) if (text.includes(term)) found.add(term);
  return found;
}

/** True when the sentence has profanity other than the word's own (in its headword or meanings). */
export function hasOtherProfanity(
  sentence: { text: string; english: string },
  word: ProfanityCheckedWord,
): boolean {
  const ownTerms = profanityIn(word.headword, word.definitions.join('; '));
  return [...profanityIn(sentence.text, sentence.english)].some((term) => !ownTerms.has(term));
}
