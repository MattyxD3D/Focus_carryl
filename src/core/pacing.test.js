import { describe, it, expect } from 'vitest'
import { baseDelay, delayFor, PRESETS } from './pacing'

describe('baseDelay', () => {
  it('converts WPM to milliseconds per word', () => {
    expect(baseDelay(300)).toBe(200)
    expect(baseDelay(200)).toBe(300)
  })
})

describe('delayFor', () => {
  it('returns the base delay for a plain word', () => {
    expect(delayFor('focus', 300)).toBe(200)
  })

  it('adds a longer pause after sentence-ending punctuation', () => {
    expect(delayFor('focus.', 300)).toBe(400)
    expect(delayFor('really?', 300)).toBe(400)
  })

  it('adds a clause pause after a comma', () => {
    expect(delayFor('however,', 300)).toBe(300)
  })

  it('slows down for very long words', () => {
    // 'concentration' has length 13 (> 8) and no trailing punctuation
    expect(delayFor('concentration', 300)).toBe(240)
  })
})

describe('PRESETS', () => {
  it('exposes the named speed presets', () => {
    expect(PRESETS).toEqual({ slow: 200, normal: 300, fast: 450 })
  })
})
