import { describe, it, expect, beforeEach } from 'vitest'
import { createLocalStorageStore, DEFAULT_SETTINGS } from './localStorageStore'

function fakeStorage() {
  const map = new Map()
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
  }
}

describe('createLocalStorageStore', () => {
  let store
  beforeEach(() => {
    store = createLocalStorageStore(fakeStorage())
  })

  it('returns default settings when nothing is stored', () => {
    expect(store.getSettings()).toEqual(DEFAULT_SETTINGS)
  })

  it('persists and merges settings over defaults', () => {
    store.saveSettings({ defaultWpm: 450 })
    expect(store.getSettings()).toEqual({ ...DEFAULT_SETTINGS, defaultWpm: 450 })
  })

  it('returns an empty array when no sessions are stored', () => {
    expect(store.listSessions()).toEqual([])
  })

  it('saves a session and lists newest first', () => {
    store.saveSession({ id: '1', completionPct: 50 })
    store.saveSession({ id: '2', completionPct: 80 })
    const sessions = store.listSessions()
    expect(sessions.map((s) => s.id)).toEqual(['2', '1'])
  })
})
