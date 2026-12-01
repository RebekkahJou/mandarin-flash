import type { DefinitionCandidate } from '../domain/word';

/**
 * The Mandarin pack lists Taiwan-only usages ("(Tw) …") first, for Traditional with Taiwan
 * meanings. Simplified uses mainland meanings, so it moves them after the others
 * (出租车 → "taxi" before "(Tw) rental car").
 */
const TAIWAN_USAGE_LABEL = /^\(Tw\)/;

export function taiwanUsageMeaningsLast(
  candidates: readonly DefinitionCandidate[],
): DefinitionCandidate[] {
  const isTaiwanUsage = (candidate: DefinitionCandidate) => TAIWAN_USAGE_LABEL.test(candidate.text);
  return [
    ...candidates.filter((candidate) => !isTaiwanUsage(candidate)),
    ...candidates.filter(isTaiwanUsage),
  ];
}
