// Free-recall grading helpers for the Type-the-Answer mode.
// Levenshtein distance + a tolerant equality check that shrugs off typos,
// capitalisation, spacing, trailing punctuation, and leading articles.

// Classic Levenshtein edit distance (insert / delete / substitute = 1 each).
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  // Rolling two-row DP — O(min·max) time, O(min) space.
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  let curr = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(
        prev[j] + 1,       // deletion
        curr[j - 1] + 1,   // insertion
        prev[j - 1] + cost // substitution
      );
    }
    [prev, curr] = [curr, prev];
  }
  return prev[b.length];
}

// Normalise for comparison: lowercase, collapse whitespace, drop a leading
// article, and strip trailing punctuation.
function normalise(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ')
    .replace(/^(a|an|the)\s+/, '')
    .replace(/[.,!?;:'"()\-]+$/, '')
    .trim();
}

// Typos are for words. A single change to a number, sign, unit or
// abbreviation can completely change the answer.
export function isCloseEnough(typed: string, answer: string): boolean {
  const clean = (s: string) => s.trim().replace(/\s+/g, ' ').replace(/−/g, '-');
  const raw = clean(answer);
  const input = clean(typed);
  if (!raw || !input) return false;
  if (/[^a-zA-Z ]/.test(raw) || /[^a-zA-Z .,!?'"]/.test(input)) return input === raw;

  const t = normalise(input);
  const a = normalise(raw);
  if (!t || !a) return false;
  if (t === a) return true;
  if (a.length < 5 || /[A-Z]{2}/.test(raw)) return false;
  return levenshtein(t, a) <= Math.min(2, Math.floor(a.length / 5));
}

// The bank often pairs similar terms. Never award typo credit for a distractor.
export function gradeRecall(typed: string, options: string[], correctIndex: number) {
  const answer = options[correctIndex];
  if (typed.trim() === answer.trim()) return true;
  if (options.some((option, index) =>
    index !== correctIndex && normalise(option) === normalise(typed))) return false;
  return isCloseEnough(typed, answer);
}
