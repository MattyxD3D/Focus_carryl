import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { useReader } from './useReader'

describe('useReader', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('starts idle with no words', () => {
    const r = useReader()
    expect(r.status.value).toBe('idle')
    expect(r.currentWord.value).toBe('')
    expect(r.completionPct.value).toBe(0)
  })

  it('loads text and exposes the first word', () => {
    const r = useReader()
    r.load('one two three', 300)
    expect(r.currentWord.value).toBe('one')
    expect(r.totalWords.value).toBe(3)
    expect(r.status.value).toBe('idle')
  })

  it('advances words while playing', () => {
    const r = useReader()
    r.load('one two three', 300) // 200ms per plain word
    r.play()
    expect(r.status.value).toBe('playing')
    vi.advanceTimersByTime(200)
    expect(r.currentWord.value).toBe('two')
    vi.advanceTimersByTime(200)
    expect(r.currentWord.value).toBe('three')
  })

  it('finishes after the last word', () => {
    const r = useReader()
    r.load('one two', 300)
    r.play()
    vi.advanceTimersByTime(200) // -> 'two'
    vi.advanceTimersByTime(200) // -> past end
    expect(r.status.value).toBe('finished')
    expect(r.completionPct.value).toBe(100)
  })

  it('pause stops advancing and play resumes', () => {
    const r = useReader()
    r.load('one two three', 300)
    r.play()
    vi.advanceTimersByTime(200) // -> 'two'
    r.pause()
    expect(r.status.value).toBe('paused')
    vi.advanceTimersByTime(1000)
    expect(r.currentWord.value).toBe('two') // did not advance while paused
    r.play()
    vi.advanceTimersByTime(200)
    expect(r.currentWord.value).toBe('three')
  })

  it('restart returns to the first word and idle', () => {
    const r = useReader()
    r.load('one two three', 300)
    r.play()
    vi.advanceTimersByTime(200)
    r.restart()
    expect(r.currentWord.value).toBe('one')
    expect(r.status.value).toBe('idle')
    expect(r.completionPct.value).toBe(0)
  })

  it('produces a session record on finish', () => {
    const r = useReader()
    r.load('one two', 300)
    r.play()
    vi.advanceTimersByTime(400)
    const rec = r.buildSessionRecord()
    expect(rec.totalWords).toBe(2)
    expect(rec.wordsRead).toBe(2)
    expect(rec.completionPct).toBe(100)
    expect(rec.wpm).toBe(300)
    expect(typeof rec.id).toBe('string')
    expect(typeof rec.date).toBe('string')
    // Fake timers also control Date.now, so accrued active time is exact.
    expect(rec.durationMs).toBe(400)
  })

  it('step jumps to a new position and keeps advancing while playing', () => {
    const r = useReader()
    r.load('one two three four', 300)
    r.play()
    r.step(2)
    expect(r.currentWord.value).toBe('three')
    vi.advanceTimersByTime(200)
    expect(r.currentWord.value).toBe('four')
  })

  it('step clamps within bounds', () => {
    const r = useReader()
    r.load('one two three', 300)
    r.step(-5)
    expect(r.currentWord.value).toBe('one')
    r.step(99)
    expect(r.currentWord.value).toBe('three')
  })

  it('setWpm updates the words-per-minute', () => {
    const r = useReader()
    r.load('a b', 300)
    r.setWpm(450)
    expect(r.wpm.value).toBe(450)
  })

  it('buildSessionRecord does not stop in-progress playback', () => {
    const r = useReader()
    r.load('one two three', 300)
    r.play()
    vi.advanceTimersByTime(200) // -> 'two'
    const rec = r.buildSessionRecord()
    expect(rec.wordsRead).toBe(1)
    expect(r.status.value).toBe('playing')
    vi.advanceTimersByTime(200)
    expect(r.currentWord.value).toBe('three') // still advancing
  })

  it('ignores a redundant play() while already playing', () => {
    const r = useReader()
    r.load('one two three', 300)
    r.play()
    vi.advanceTimersByTime(100)
    r.play() // should be a no-op, not reschedule from scratch
    vi.advanceTimersByTime(100)
    expect(r.currentWord.value).toBe('two')
  })
})
