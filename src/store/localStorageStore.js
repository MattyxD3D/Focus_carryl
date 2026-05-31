const SETTINGS_KEY = 'focusflow.settings'
const SESSIONS_KEY = 'focusflow.sessions'

export const DEFAULT_SETTINGS = { defaultWpm: 300, theme: 'dark' }

export function createLocalStorageStore(backend = window.localStorage) {
  function readJson(key, fallback) {
    const raw = backend.getItem(key)
    if (!raw) return fallback
    try {
      return JSON.parse(raw)
    } catch {
      return fallback
    }
  }

  return {
    getSettings() {
      return { ...DEFAULT_SETTINGS, ...readJson(SETTINGS_KEY, {}) }
    },
    saveSettings(settings) {
      const merged = { ...this.getSettings(), ...settings }
      backend.setItem(SETTINGS_KEY, JSON.stringify(merged))
      return merged
    },
    listSessions() {
      return readJson(SESSIONS_KEY, [])
    },
    saveSession(record) {
      const sessions = this.listSessions()
      sessions.unshift(record)
      backend.setItem(SESSIONS_KEY, JSON.stringify(sessions))
      return record
    },
  }
}

export const store = createLocalStorageStore()
