import { describe, it, expect } from 'vitest'
import { orpIndex, splitWord } from './orp'

describe('orpIndex', () => {
  it('uses the standard length-to-index bands', () => {
    expect(orpIndex('a')).toBe(0)        // len 1
    expect(orpIndex('to')).toBe(1)       // len 2 (2-5 band)
    expect(orpIndex('focus')).toBe(1)    // len 5
    expect(orpIndex('reading')).toBe(2)  // len 7 (6-9 band)
    expect(orpIndex('attention')).toBe(2)// len 9
    expect(orpIndex('information')).toBe(3) // len 11 (10-13 band)
    expect(orpIndex('comprehensions')).toBe(4) // len 14 (14+ band)
  })

  it('handles empty string as index 0', () => {
    expect(orpIndex('')).toBe(0)
  })
})

describe('splitWord', () => {
  it('splits a word into before/pivot/after around the pivot index', () => {
    // 'reading' len 7 → band 6-9 → orpIndex 2 → pivot at index 2
    expect(splitWord('reading')).toEqual({ before: 're', pivot: 'a', after: 'ding' })
  })

  it('splits a short word with pivot at index 1', () => {
    expect(splitWord('focus')).toEqual({ before: 'f', pivot: 'o', after: 'cus' })
  })

  it('handles a single-character word', () => {
    expect(splitWord('a')).toEqual({ before: '', pivot: 'a', after: '' })
  })
})

describe('splitWord — ignores leading/trailing punctuation', () => {
  it('does not let a trailing comma shift the pivot', () => {
    // core is 'Hello' (len 5) → pivot at letter index 1 ('e'), comma stays in `after`
    expect(splitWord('Hello,')).toEqual({ before: 'H', pivot: 'e', after: 'llo,' })
  })

  it('keeps a trailing period out of the pivot calculation', () => {
    // core 'reading' (len 7) → pivot index 2 ('a'); without stripping it would be index 2 of 8 chars
    expect(splitWord('reading.')).toEqual({ before: 're', pivot: 'a', after: 'ding.' })
  })

  it('skips leading punctuation when finding the pivot', () => {
    // core 'focus' (len 5) → pivot 'o'; the opening quote shifts into `before`
    expect(splitWord('"focus"')).toEqual({ before: '"f', pivot: 'o', after: 'cus"' })
  })

  it('handles punctuation on both ends', () => {
    expect(splitWord('...wait')).toEqual({ before: '...w', pivot: 'a', after: 'it' })
  })

  it('leaves internal punctuation alone', () => {
    expect(splitWord("don't")).toEqual({ before: 'd', pivot: 'o', after: "n't" })
  })

  it('always reconstructs the original token', () => {
    for (const w of ['Hello,', 'reading.', '"focus"', '...wait', "don't", 'well-being', '(see)']) {
      const { before, pivot, after } = splitWord(w)
      expect(before + pivot + after).toBe(w)
    }
  })

  it('never picks a punctuation mark as the pivot when letters/numbers exist', () => {
    for (const w of ['Hello,', 'reading.', '(see)', 'word!?', '2026.']) {
      expect(/[\p{L}\p{N}]/u.test(splitWord(w).pivot)).toBe(true)
    }
  })

  it('falls back to centering a punctuation-only token', () => {
    expect(splitWord('...')).toEqual({ before: '.', pivot: '.', after: '.' })
  })

  it('handles an empty string', () => {
    expect(splitWord('')).toEqual({ before: '', pivot: '', after: '' })
  })
})
