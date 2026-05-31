import { describe, it, expect } from 'vitest'
import { tokenize } from './tokenizer'

describe('tokenize', () => {
  it('splits a sentence into words preserving punctuation', () => {
    expect(tokenize('Train your focus.')).toEqual(['Train', 'your', 'focus.'])
  })

  it('collapses multiple spaces and newlines', () => {
    expect(tokenize('a   b\n\nc')).toEqual(['a', 'b', 'c'])
  })

  it('trims leading and trailing whitespace', () => {
    expect(tokenize('  hello world  ')).toEqual(['hello', 'world'])
  })

  it('returns an empty array for empty or whitespace-only input', () => {
    expect(tokenize('')).toEqual([])
    expect(tokenize('   ')).toEqual([])
  })

  it('returns an empty array for non-string input', () => {
    expect(tokenize(null)).toEqual([])
    expect(tokenize(undefined)).toEqual([])
  })
})
