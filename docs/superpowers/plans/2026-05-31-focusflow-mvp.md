# FocusFlow MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Vue 3 single-page app where a user pastes text and reads it in a distraction-free fullscreen RSVP session with ORP pivot highlighting, adjustable speed, dark mode, and locally-stored progress/history.

**Architecture:** Three layers — a pure framework-agnostic core (`tokenizer`, `orp`, `pacing`), a swappable persistence layer (`storage` interface over `localStorage`), and a Vue 3 UI (views + components + a `useReader` playback composable). Core modules and the store are pure and unit-tested first; the composable is tested with fake timers; components get focused render tests.

**Tech Stack:** Vue 3, Vite, Vue Router, Vitest, @vue/test-utils, jsdom. localStorage for persistence.

---

## File Structure

```
src/
  core/
    tokenizer.js       # text -> array of word tokens
    orp.js             # word -> pivot index + before/pivot/after split
    pacing.js          # token + wpm -> display delay (ms), presets
  store/
    localStorageStore.js  # storage interface implemented over localStorage
  composables/
    useReader.js       # RSVP playback state machine
  components/
    ReaderDisplay.vue  # renders before/pivot/after on the guide line
    ProgressBar.vue    # completion % bar
    SpeedSelector.vue  # preset + custom WPM picker
    ControlBar.vue     # play/pause, restart, speed, exit
  views/
    HomeView.vue       # paste text + configure + start
    ReaderView.vue     # fullscreen session
    HistoryView.vue    # past sessions + aggregates
  router/
    index.js           # routes
  App.vue
  main.js
  style.css            # base + dark theme

tests/  (co-located *.test.js next to source under src/)
```

---

## Task 1: Scaffold the Vue 3 + Vitest project

**Files:**
- Create: `package.json`, `vite.config.js`, `vitest.config.js`, `index.html`, `src/main.js`, `src/App.vue`
- Note: the repo already contains `docs/` and a git history; scaffold into the existing directory without clobbering `docs/`.

- [ ] **Step 1: Scaffold Vite Vue app into current directory**

Run from project root:
```bash
npm create vite@latest . -- --template vue
```
If prompted that the directory is not empty, choose to **ignore/continue** (it must keep `docs/` and `.git/`). This creates `index.html`, `package.json`, `vite.config.js`, `src/main.js`, `src/App.vue`, `src/style.css`, `public/`, and `.gitignore`.

- [ ] **Step 2: Install dependencies including test tooling and router**

```bash
npm install
npm install vue-router@4
npm install -D vitest @vue/test-utils jsdom
```

- [ ] **Step 3: Configure Vitest (jsdom + globals)**

Create `vitest.config.js`:
```js
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,
    environment: 'jsdom',
  },
})
```

- [ ] **Step 4: Add the test script**

In `package.json`, add to `"scripts"`:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 5: Verify the toolchain runs**

Run:
```bash
npm run test
```
Expected: Vitest runs and reports "No test files found" (exit 0). The dev server is verified later.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vue 3 + Vite + Vitest project

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 2: Core — tokenizer

**Files:**
- Create: `src/core/tokenizer.js`
- Test: `src/core/tokenizer.test.js`

- [ ] **Step 1: Write the failing tests**

Create `src/core/tokenizer.test.js`:
```js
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test -- tokenizer`
Expected: FAIL — `tokenize is not a function` / module not found.

- [ ] **Step 3: Write the minimal implementation**

Create `src/core/tokenizer.js`:
```js
export function tokenize(text) {
  if (typeof text !== 'string') return []
  const trimmed = text.trim()
  if (trimmed === '') return []
  return trimmed.split(/\s+/)
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm run test -- tokenizer`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add src/core/tokenizer.js src/core/tokenizer.test.js
git commit -m "feat: add text tokenizer

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 3: Core — ORP pivot

**Files:**
- Create: `src/core/orp.js`
- Test: `src/core/orp.test.js`

- [ ] **Step 1: Write the failing tests**

Create `src/core/orp.test.js`:
```js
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
    expect(splitWord('reading')).toEqual({ before: 'rea', pivot: 'd', after: 'ing' })
  })

  it('splits a short word with pivot at index 1', () => {
    expect(splitWord('focus')).toEqual({ before: 'f', pivot: 'o', after: 'cus' })
  })

  it('handles a single-character word', () => {
    expect(splitWord('a')).toEqual({ before: '', pivot: 'a', after: '' })
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test -- orp`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the minimal implementation**

Create `src/core/orp.js`:
```js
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm run test -- orp`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/core/orp.js src/core/orp.test.js
git commit -m "feat: add ORP pivot calculation

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 4: Core — pacing

**Files:**
- Create: `src/core/pacing.js`
- Test: `src/core/pacing.test.js`

- [ ] **Step 1: Write the failing tests**

Create `src/core/pacing.test.js`:
```js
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test -- pacing`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the minimal implementation**

Create `src/core/pacing.js`:
```js
export const PRESETS = { slow: 200, normal: 300, fast: 450 }

export function baseDelay(wpm) {
  return 60000 / wpm
}

export function delayFor(token, wpm) {
  let delay = baseDelay(wpm)
  if (/[.!?]$/.test(token)) {
    delay *= 2
  } else if (/[,;:]$/.test(token)) {
    delay *= 1.5
  }
  if (token.length > 8) {
    delay *= 1.2
  }
  return delay
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm run test -- pacing`
Expected: PASS. (Note: `delayFor('concentration', 300)` = 200 * 1.2 = 240.)

- [ ] **Step 5: Commit**

```bash
git add src/core/pacing.js src/core/pacing.test.js
git commit -m "feat: add attention-aware pacing

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 5: Persistence — localStorage store

**Files:**
- Create: `src/store/localStorageStore.js`
- Test: `src/store/localStorageStore.test.js`

The store is a factory that accepts a storage backend (defaulting to `window.localStorage`) so tests can inject a fake. This is the single seam a future PHP/MySQL backend replaces.

- [ ] **Step 1: Write the failing tests**

Create `src/store/localStorageStore.test.js`:
```js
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test -- localStorageStore`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the minimal implementation**

Create `src/store/localStorageStore.js`:
```js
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
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm run test -- localStorageStore`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/store/localStorageStore.js src/store/localStorageStore.test.js
git commit -m "feat: add localStorage persistence layer

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 6: Playback composable — useReader

**Files:**
- Create: `src/composables/useReader.js`
- Test: `src/composables/useReader.test.js`

Implements the `idle → playing → paused → finished` state machine, advancing the word index on timers and accumulating active reading time. Tests use Vitest fake timers.

- [ ] **Step 1: Write the failing tests**

Create `src/composables/useReader.test.js`:
```js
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
    expect(rec.durationMs).toBeGreaterThanOrEqual(0)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test -- useReader`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the minimal implementation**

Create `src/composables/useReader.js`:
```js
import { ref, computed } from 'vue'
import { tokenize } from '../core/tokenizer'
import { delayFor } from '../core/pacing'

export function useReader() {
  const tokens = ref([])
  const index = ref(0)
  const status = ref('idle') // idle | playing | paused | finished
  const wpm = ref(300)

  let timer = null
  let activeMs = 0
  let lastResumeAt = null

  const totalWords = computed(() => tokens.value.length)
  const currentWord = computed(() => tokens.value[index.value] ?? '')
  const wordsRead = computed(() => Math.min(index.value, tokens.value.length))
  const completionPct = computed(() =>
    tokens.value.length === 0
      ? 0
      : Math.round((wordsRead.value / tokens.value.length) * 100)
  )

  function clearTimer() {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  function accrueTime() {
    if (lastResumeAt !== null) {
      activeMs += Date.now() - lastResumeAt
      lastResumeAt = null
    }
  }

  function finish() {
    clearTimer()
    accrueTime()
    status.value = 'finished'
  }

  function scheduleNext() {
    clearTimer()
    if (index.value >= tokens.value.length - 1) {
      // advancing past the current (last) word ends the session
      timer = setTimeout(() => {
        index.value = tokens.value.length
        finish()
      }, delayFor(currentWord.value || '', wpm.value))
      return
    }
    timer = setTimeout(() => {
      index.value += 1
      scheduleNext()
    }, delayFor(currentWord.value, wpm.value))
  }

  function load(text, startWpm) {
    clearTimer()
    tokens.value = tokenize(text)
    index.value = 0
    wpm.value = startWpm
    status.value = 'idle'
    activeMs = 0
    lastResumeAt = null
  }

  function play() {
    if (tokens.value.length === 0 || status.value === 'finished') return
    status.value = 'playing'
    lastResumeAt = Date.now()
    scheduleNext()
  }

  function pause() {
    if (status.value !== 'playing') return
    clearTimer()
    accrueTime()
    status.value = 'paused'
  }

  function restart() {
    clearTimer()
    index.value = 0
    status.value = 'idle'
    activeMs = 0
    lastResumeAt = null
  }

  function step(delta) {
    clearTimer()
    const next = Math.min(Math.max(index.value + delta, 0), tokens.value.length - 1)
    index.value = next
    if (status.value === 'playing') scheduleNext()
  }

  function setWpm(value) {
    wpm.value = value
  }

  function buildSessionRecord() {
    accrueTime()
    return {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      date: new Date().toISOString(),
      totalWords: tokens.value.length,
      wordsRead: wordsRead.value,
      completionPct: completionPct.value,
      durationMs: activeMs,
      wpm: wpm.value,
    }
  }

  return {
    status,
    wpm,
    totalWords,
    currentWord,
    wordsRead,
    completionPct,
    load,
    play,
    pause,
    restart,
    step,
    setWpm,
    buildSessionRecord,
  }
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm run test -- useReader`
Expected: PASS (7 tests).

- [ ] **Step 5: Commit**

```bash
git add src/composables/useReader.js src/composables/useReader.test.js
git commit -m "feat: add RSVP playback composable

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 7: ReaderDisplay component

**Files:**
- Create: `src/components/ReaderDisplay.vue`
- Test: `src/components/ReaderDisplay.test.js`

- [ ] **Step 1: Write the failing tests**

Create `src/components/ReaderDisplay.test.js`:
```js
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ReaderDisplay from './ReaderDisplay.vue'

describe('ReaderDisplay', () => {
  it('renders before/pivot/after spans for a word', () => {
    // 'reading' len 7 -> orpIndex 2 -> pivot 'a'
    const wrapper = mount(ReaderDisplay, { props: { word: 'reading' } })
    expect(wrapper.find('.orp-before').text()).toBe('re')
    expect(wrapper.find('.orp-pivot').text()).toBe('a')
    expect(wrapper.find('.orp-after').text()).toBe('ding')
  })

  it('renders empty spans when word is empty', () => {
    const wrapper = mount(ReaderDisplay, { props: { word: '' } })
    expect(wrapper.find('.orp-pivot').text()).toBe('')
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test -- ReaderDisplay`
Expected: FAIL — module not found.

- [ ] **Step 3: Write the minimal implementation**

Create `src/components/ReaderDisplay.vue`:
```vue
<script setup>
import { computed } from 'vue'
import { splitWord } from '../core/orp'

const props = defineProps({
  word: { type: String, default: '' },
})

const parts = computed(() => splitWord(props.word))
</script>

<template>
  <div class="reader-display">
    <div class="guide-top"></div>
    <div class="word-row">
      <span class="orp-before">{{ parts.before }}</span><span
        class="orp-pivot"
        >{{ parts.pivot }}</span
      ><span class="orp-after">{{ parts.after }}</span>
    </div>
    <div class="guide-bottom"></div>
  </div>
</template>

<style scoped>
.reader-display {
  position: relative;
  font-family: 'Courier New', monospace;
  font-size: 3rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}
.word-row {
  display: flex;
  /* Align the pivot to horizontal center: before-span is right-aligned,
     after-span left-aligned, pivot fixed in the middle. */
  width: 100%;
  justify-content: center;
}
.orp-before {
  flex: 1;
  text-align: right;
}
.orp-after {
  flex: 1;
  text-align: left;
}
.orp-pivot {
  color: #ff5a5f;
  width: 1ch;
  text-align: center;
}
.guide-top,
.guide-bottom {
  width: 2px;
  height: 1rem;
  background: var(--guide-color, #888);
}
</style>
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm run test -- ReaderDisplay`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/ReaderDisplay.vue src/components/ReaderDisplay.test.js
git commit -m "feat: add ReaderDisplay with ORP pivot alignment

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 8: ProgressBar, SpeedSelector, ControlBar components

**Files:**
- Create: `src/components/ProgressBar.vue`, `src/components/SpeedSelector.vue`, `src/components/ControlBar.vue`
- Test: `src/components/ProgressBar.test.js`, `src/components/SpeedSelector.test.js`

- [ ] **Step 1: Write the failing tests**

Create `src/components/ProgressBar.test.js`:
```js
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ProgressBar from './ProgressBar.vue'

describe('ProgressBar', () => {
  it('sets the fill width to the percent prop', () => {
    const wrapper = mount(ProgressBar, { props: { percent: 42 } })
    expect(wrapper.find('.bar-fill').attributes('style')).toContain('width: 42%')
    expect(wrapper.text()).toContain('42%')
  })
})
```

Create `src/components/SpeedSelector.test.js`:
```js
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SpeedSelector from './SpeedSelector.vue'

describe('SpeedSelector', () => {
  it('emits update:wpm when a preset is clicked', async () => {
    const wrapper = mount(SpeedSelector, { props: { wpm: 300 } })
    await wrapper.find('[data-preset="fast"]').trigger('click')
    expect(wrapper.emitted('update:wpm')[0]).toEqual([450])
  })

  it('emits update:wpm from the custom input', async () => {
    const wrapper = mount(SpeedSelector, { props: { wpm: 300 } })
    const input = wrapper.find('input[type="number"]')
    await input.setValue(500)
    expect(wrapper.emitted('update:wpm').at(-1)).toEqual([500])
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm run test -- ProgressBar SpeedSelector`
Expected: FAIL — modules not found.

- [ ] **Step 3: Write the implementations**

Create `src/components/ProgressBar.vue`:
```vue
<script setup>
defineProps({
  percent: { type: Number, default: 0 },
})
</script>

<template>
  <div class="progress">
    <div class="bar">
      <div class="bar-fill" :style="{ width: percent + '%' }"></div>
    </div>
    <span class="label">{{ percent }}%</span>
  </div>
</template>

<style scoped>
.progress {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
}
.bar {
  flex: 1;
  height: 6px;
  background: var(--bar-bg, #333);
  border-radius: 3px;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  background: #ff5a5f;
  transition: width 0.1s linear;
}
.label {
  font-variant-numeric: tabular-nums;
  font-size: 0.85rem;
}
</style>
```

Create `src/components/SpeedSelector.vue`:
```vue
<script setup>
import { PRESETS } from '../core/pacing'

defineProps({
  wpm: { type: Number, required: true },
})
const emit = defineEmits(['update:wpm'])

const presets = Object.entries(PRESETS) // [['slow',200], ...]

function onCustom(event) {
  const value = Number(event.target.value)
  if (Number.isFinite(value) && value > 0) emit('update:wpm', value)
}
</script>

<template>
  <div class="speed-selector">
    <button
      v-for="[name, value] in presets"
      :key="name"
      :data-preset="name"
      :class="{ active: wpm === value }"
      @click="emit('update:wpm', value)"
    >
      {{ name }} ({{ value }})
    </button>
    <label class="custom">
      Custom
      <input type="number" min="50" step="10" :value="wpm" @input="onCustom" />
      WPM
    </label>
  </div>
</template>

<style scoped>
.speed-selector {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-wrap: wrap;
}
button.active {
  outline: 2px solid #ff5a5f;
}
.custom input {
  width: 5rem;
}
</style>
```

Create `src/components/ControlBar.vue`:
```vue
<script setup>
defineProps({
  status: { type: String, required: true }, // idle | playing | paused | finished
})
defineEmits(['play', 'pause', 'restart', 'exit'])
</script>

<template>
  <div class="control-bar">
    <button v-if="status !== 'playing'" @click="$emit('play')">▶ Play</button>
    <button v-else @click="$emit('pause')">❚❚ Pause</button>
    <button @click="$emit('restart')">↺ Restart</button>
    <button @click="$emit('exit')">✕ Exit</button>
  </div>
</template>

<style scoped>
.control-bar {
  display: flex;
  gap: 0.75rem;
}
</style>
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm run test -- ProgressBar SpeedSelector`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/components/ProgressBar.vue src/components/SpeedSelector.vue src/components/ControlBar.vue src/components/ProgressBar.test.js src/components/SpeedSelector.test.js
git commit -m "feat: add progress, speed, and control components

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 9: Router and views

**Files:**
- Create: `src/router/index.js`, `src/views/HomeView.vue`, `src/views/ReaderView.vue`, `src/views/HistoryView.vue`
- Test: `src/views/HomeView.test.js`

State passed from Home → Reader uses a tiny shared module to avoid query-string text length limits.

- [ ] **Step 1: Create the shared session-input holder**

Create `src/store/sessionInput.js`:
```js
import { reactive } from 'vue'

// Ephemeral hand-off between HomeView and ReaderView (not persisted).
export const sessionInput = reactive({
  text: '',
  wpm: 300,
})
```

- [ ] **Step 2: Write the failing test for HomeView**

Create `src/views/HomeView.test.js`:
```js
import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import HomeView from './HomeView.vue'
import { sessionInput } from '../store/sessionInput'

const push = vi.fn()
vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }))

describe('HomeView', () => {
  it('disables Start when no text is entered', () => {
    const wrapper = mount(HomeView)
    expect(wrapper.find('[data-test="start"]').attributes('disabled')).toBeDefined()
  })

  it('stores text + wpm and navigates to the reader on Start', async () => {
    const wrapper = mount(HomeView)
    await wrapper.find('textarea').setValue('hello world')
    await wrapper.find('[data-test="start"]').trigger('click')
    expect(sessionInput.text).toBe('hello world')
    expect(push).toHaveBeenCalledWith({ name: 'reader' })
  })
})
```

- [ ] **Step 3: Run test to verify it fails**

Run: `npm run test -- HomeView`
Expected: FAIL — module not found.

- [ ] **Step 4: Implement the views and router**

Create `src/views/HomeView.vue`:
```vue
<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import SpeedSelector from '../components/SpeedSelector.vue'
import { sessionInput } from '../store/sessionInput'
import { store } from '../store/localStorageStore'

const router = useRouter()
const text = ref('')
const wpm = ref(store.getSettings().defaultWpm)

function start() {
  if (!text.value.trim()) return
  sessionInput.text = text.value
  sessionInput.wpm = wpm.value
  store.saveSettings({ defaultWpm: wpm.value })
  router.push({ name: 'reader' })
}
</script>

<template>
  <main class="home">
    <h1>FocusFlow</h1>
    <p class="tagline">Train your attention.</p>
    <textarea
      v-model="text"
      placeholder="Paste any text to read..."
      rows="10"
    ></textarea>
    <SpeedSelector :wpm="wpm" @update:wpm="wpm = $event" />
    <div class="actions">
      <button data-test="start" :disabled="!text.trim()" @click="start">
        Start focus session
      </button>
      <router-link to="/history">View history</router-link>
    </div>
  </main>
</template>

<style scoped>
.home {
  max-width: 720px;
  margin: 0 auto;
  padding: 2rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
textarea {
  width: 100%;
  font-size: 1rem;
  padding: 0.75rem;
}
.actions {
  display: flex;
  gap: 1rem;
  align-items: center;
}
</style>
```

Create `src/views/ReaderView.vue`:
```vue
<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useReader } from '../composables/useReader'
import { sessionInput } from '../store/sessionInput'
import { store } from '../store/localStorageStore'
import ReaderDisplay from '../components/ReaderDisplay.vue'
import ProgressBar from '../components/ProgressBar.vue'
import ControlBar from '../components/ControlBar.vue'

const router = useRouter()
const reader = useReader()

function exit() {
  if (reader.totalWords.value > 0) {
    store.saveSession(reader.buildSessionRecord())
  }
  router.push({ name: 'home' })
}

function onKey(e) {
  if (e.code === 'Space') {
    e.preventDefault()
    reader.status.value === 'playing' ? reader.pause() : reader.play()
  } else if (e.code === 'ArrowRight') {
    reader.step(1)
  } else if (e.code === 'ArrowLeft') {
    reader.step(-1)
  } else if (e.code === 'Escape') {
    exit()
  }
}

onMounted(() => {
  if (!sessionInput.text.trim()) {
    router.push({ name: 'home' })
    return
  }
  reader.load(sessionInput.text, sessionInput.wpm)
  window.addEventListener('keydown', onKey)
})

onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <main class="reader" :class="{ finished: reader.status.value === 'finished' }">
    <ReaderDisplay :word="reader.currentWord.value" />

    <div v-if="reader.status.value === 'finished'" class="done">
      Session complete — {{ reader.completionPct.value }}% read.
    </div>

    <div class="bottom">
      <ProgressBar :percent="reader.completionPct.value" />
      <ControlBar
        :status="reader.status.value"
        @play="reader.play()"
        @pause="reader.pause()"
        @restart="reader.restart()"
        @exit="exit()"
      />
    </div>
  </main>
</template>

<style scoped>
.reader {
  position: fixed;
  inset: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 2rem;
  padding: 2rem;
  background: var(--bg);
  color: var(--fg);
}
.bottom {
  position: absolute;
  bottom: 2rem;
  width: min(600px, 90%);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  align-items: center;
}
.done {
  font-size: 1.25rem;
}
</style>
```

Create `src/views/HistoryView.vue`:
```vue
<script setup>
import { computed } from 'vue'
import { store } from '../store/localStorageStore'

const sessions = store.listSessions()

const totalMinutes = computed(() =>
  Math.round(sessions.reduce((sum, s) => sum + (s.durationMs || 0), 0) / 60000)
)
const avgCompletion = computed(() =>
  sessions.length
    ? Math.round(sessions.reduce((sum, s) => sum + s.completionPct, 0) / sessions.length)
    : 0
)

function fmtDate(iso) {
  return new Date(iso).toLocaleString()
}
function fmtDuration(ms) {
  const min = Math.floor(ms / 60000)
  const sec = Math.round((ms % 60000) / 1000)
  return `${min}m ${sec}s`
}
</script>

<template>
  <main class="history">
    <router-link to="/">← Back</router-link>
    <h1>Session History</h1>

    <div class="aggregates">
      <div><strong>{{ sessions.length }}</strong> sessions</div>
      <div><strong>{{ totalMinutes }}</strong> min focused</div>
      <div><strong>{{ avgCompletion }}%</strong> avg completion</div>
    </div>

    <p v-if="!sessions.length">No sessions yet. Start one from the home page.</p>
    <table v-else>
      <thead>
        <tr><th>Date</th><th>Words</th><th>Completion</th><th>Time</th><th>WPM</th></tr>
      </thead>
      <tbody>
        <tr v-for="s in sessions" :key="s.id">
          <td>{{ fmtDate(s.date) }}</td>
          <td>{{ s.wordsRead }}/{{ s.totalWords }}</td>
          <td>{{ s.completionPct }}%</td>
          <td>{{ fmtDuration(s.durationMs) }}</td>
          <td>{{ s.wpm }}</td>
        </tr>
      </tbody>
    </table>
  </main>
</template>

<style scoped>
.history {
  max-width: 720px;
  margin: 0 auto;
  padding: 2rem 1rem;
}
.aggregates {
  display: flex;
  gap: 2rem;
  margin: 1rem 0;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th, td {
  text-align: left;
  padding: 0.5rem;
  border-bottom: 1px solid var(--bar-bg, #333);
}
</style>
```

Create `src/router/index.js`:
```js
import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ReaderView from '../views/ReaderView.vue'
import HistoryView from '../views/HistoryView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/reader', name: 'reader', component: ReaderView },
  { path: '/history', name: 'history', component: HistoryView },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
})
```

(Hash history is used so the production build works when served from any
sub-path under `XAMPP/htdocs` without server rewrite rules.)

- [ ] **Step 5: Run test to verify it passes**

Run: `npm run test -- HomeView`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/router src/views src/store/sessionInput.js
git commit -m "feat: add router and Home/Reader/History views

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Task 10: Wire up App, main, and dark-mode theming

**Files:**
- Modify: `src/App.vue`, `src/main.js`, `src/style.css`

- [ ] **Step 1: Replace App.vue with the router outlet + theme toggle**

Overwrite `src/App.vue`:
```vue
<script setup>
import { ref, onMounted } from 'vue'
import { store } from './store/localStorageStore'

const theme = ref('dark')

function applyTheme(t) {
  theme.value = t
  document.documentElement.dataset.theme = t
  store.saveSettings({ theme: t })
}

function toggleTheme() {
  applyTheme(theme.value === 'dark' ? 'light' : 'dark')
}

onMounted(() => {
  applyTheme(store.getSettings().theme)
})
</script>

<template>
  <button class="theme-toggle" @click="toggleTheme">
    {{ theme === 'dark' ? '☀' : '☾' }}
  </button>
  <router-view />
</template>

<style scoped>
.theme-toggle {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 10;
}
</style>
```

- [ ] **Step 2: Replace main.js to install the router**

Overwrite `src/main.js`:
```js
import { createApp } from 'vue'
import './style.css'
import App from './App.vue'
import { router } from './router'

createApp(App).use(router).mount('#app')
```

- [ ] **Step 3: Replace style.css with theme variables**

Overwrite `src/style.css`:
```css
:root {
  --bg: #ffffff;
  --fg: #1a1a1a;
  --bar-bg: #dddddd;
  --guide-color: #999999;
}
:root[data-theme='dark'] {
  --bg: #0f0f12;
  --fg: #e8e8e8;
  --bar-bg: #2a2a2e;
  --guide-color: #555555;
}
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  background: var(--bg);
  color: var(--fg);
  font-family: system-ui, -apple-system, sans-serif;
}
button {
  cursor: pointer;
  background: var(--bar-bg);
  color: var(--fg);
  border: 1px solid var(--guide-color);
  border-radius: 6px;
  padding: 0.5rem 0.9rem;
  font-size: 0.95rem;
}
button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
a {
  color: #ff5a5f;
}
```

- [ ] **Step 4: Run the full test suite**

Run: `npm run test`
Expected: PASS — all suites green (tokenizer, orp, pacing, localStorageStore, useReader, ReaderDisplay, ProgressBar, SpeedSelector, HomeView).

- [ ] **Step 5: Manually verify the app in the browser**

Run:
```bash
npm run dev
```
Open the printed URL. Verify:
- Home shows the paste box; Start is disabled until text is entered.
- Pasting text + Start opens the fullscreen reader; words flash with the pivot letter highlighted on the center line.
- Space pauses/resumes; ←/→ step words; progress bar advances; Esc exits.
- After finishing, History shows the session with time and completion %.
- Theme toggle flips dark/light and persists across reloads.

- [ ] **Step 6: Commit**

```bash
git add src/App.vue src/main.js src/style.css
git commit -m "feat: wire up app shell, router, and dark-mode theming

Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>"
```

---

## Self-Review Notes

**Spec coverage:**
- Paste any text + start session → Task 9 (HomeView)
- Fullscreen, minimal interface → Task 9 (ReaderView fixed-inset layout)
- ORP highlighting on a focal point → Tasks 3 + 7 (orp + ReaderDisplay)
- Adjustable speed Slow/Normal/Fast/Custom WPM → Tasks 4 + 8 (pacing PRESETS + SpeedSelector)
- Progress tracking: reading time, completion %, session history → Tasks 6 + 9 (useReader record + HistoryView)
- Dark mode default → Task 10 (theme, DEFAULT_SETTINGS.theme = 'dark')
- localStorage behind a swappable interface → Task 5 (createLocalStorageStore factory)

**Type/name consistency:** `useReader` exposes `status`, `currentWord`, `completionPct`, `totalWords`, `wordsRead`, `load`, `play`, `pause`, `restart`, `step`, `setWpm`, `buildSessionRecord` — consumed consistently in ReaderView (Task 9). Session record shape `{id, date, totalWords, wordsRead, completionPct, durationMs, wpm}` is produced in Task 6 and read in Task 9 HistoryView. Store methods `getSettings/saveSettings/listSessions/saveSession` defined in Task 5 and used in Tasks 9–10.

**No placeholders:** every code step contains complete, runnable code.
```
