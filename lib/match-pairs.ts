import type { Question } from './questions';

export function matchPairs(pool: Question[], count: number): Question[] {
  const pairs: Question[] = [];
  const stems = new Set<string>();
  const answers = new Set<string>();
  const key = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
  // Prefer concise prompts for the two-column board. Keep the full text.
  for (const q of [...pool].sort((a, b) => a.stem.length - b.stem.length)) {
    const stem = key(q.stem);
    const answer = key(q.options[q.correct_index] ?? '');
    if (!stem || !answer || stems.has(stem) || answers.has(answer)) continue;
    stems.add(stem);
    answers.add(answer);
    pairs.push(q);
    if (pairs.length === count) break;
  }
  return pairs;
}
