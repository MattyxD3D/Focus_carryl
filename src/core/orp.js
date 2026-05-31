export function orpIndex(word) {
  const len = word.length
  if (len <= 1) return 0
  if (len <= 5) return 1
  if (len <= 9) return 2
  if (len <= 13) return 3
  return 4
}

export function splitWord(word) {
  const i = orpIndex(word)
  return {
    before: word.slice(0, i),
    pivot: word.slice(i, i + 1),
    after: word.slice(i + 1),
  }
}
