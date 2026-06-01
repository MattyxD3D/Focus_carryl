// A "core" character is any letter or number; everything else (commas, periods,
// quotes, brackets, …) is treated as punctuation that should not influence the pivot.
const ALNUM = /[\p{L}\p{N}]/u

export function orpIndex(word) {
  const len = word.length
  if (len <= 1) return 0
  if (len <= 5) return 1
  if (len <= 9) return 2
  if (len <= 13) return 3
  return 4
}

// Bounds of the alphanumeric core, excluding leading/trailing punctuation.
// Returns { start, end } as a half-open range; start === end means no core.
function coreBounds(word) {
  let start = 0
  let end = word.length
  while (start < end && !ALNUM.test(word[start])) start++
  while (end > start && !ALNUM.test(word[end - 1])) end--
  return { start, end }
}

export function splitWord(word) {
  if (!word) return { before: '', pivot: '', after: '' }

  const { start, end } = coreBounds(word)
  // Pure-punctuation tokens (e.g. "...") have no core — center on the whole token.
  const hasCore = end > start
  const offset = hasCore ? start : 0
  const core = hasCore ? word.slice(start, end) : word

  // Compute the pivot on the core length, then map it back onto the full token so
  // leading punctuation stays in `before` and trailing punctuation stays in `after`.
  const pivot = offset + orpIndex(core)

  return {
    before: word.slice(0, pivot),
    pivot: word.slice(pivot, pivot + 1),
    after: word.slice(pivot + 1),
  }
}
