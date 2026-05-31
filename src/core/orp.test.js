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
