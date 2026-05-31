export function tokenize(text) {
  if (typeof text !== 'string') return []
  const trimmed = text.trim()
  if (trimmed === '') return []
  return trimmed.split(/\s+/)
}
