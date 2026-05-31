# FocusFlow MVP — Design

**Date:** 2026-05-31
**Status:** Approved

## Vision (context)

FocusFlow is a reading-based **attention training** platform. It optimizes for
attention, comprehension, and flow state — not raw words-per-minute. The product
positioning is "Train Your Attention," not "Read Faster." This document covers the
**MVP only**. V2 (AI lessons, simplification, summarization, recall) and V3
(streaks, focus score, leaderboards, challenges) are out of scope and will each get
their own spec → plan → implementation cycle later.

## MVP Scope

In scope:

- Paste any text and start a distraction-free, fullscreen focus session
- RSVP single-word presentation with ORP (Optimal Recognition Point) pivot
  highlighting
- Adjustable reading speed: Slow / Normal / Fast / Custom WPM
- Progress tracking: reading time, completion %, session history
- Dark mode (default), toggleable

Explicitly out of scope for MVP: user accounts, server backend, AI features,
streaks, leaderboards, challenges, focus score.

## Tech Stack

- **Vue 3** SPA, built with **Vite**, using `.vue` Single-File Components
- **Vitest** for unit/component tests
- **localStorage** for persistence, accessed only through an abstracted store
  interface so a PHP/MySQL backend can replace it in V2 without UI changes
- No backend in the MVP. The project lives in `XAMPP/htdocs`; the Vite production
  build outputs static files that can be served from Apache or any static host.

## Architecture

Three layers with clear boundaries:

1. **Core engine** — framework-agnostic plain-JS modules. Pure functions, no Vue
   imports, fully unit-testable in isolation.
2. **Persistence layer** — a single `storage` interface implemented over
   `localStorage`. One file to add for a future backend implementation.
3. **UI layer** — Vue 3 SFCs (views + components) and composables that wire the
   core engine and store into reactive state.

### Directory structure

```
src/
  core/
    tokenizer.js     # text -> array of word tokens (punctuation preserved)
    orp.js           # word -> pivot letter index
    pacing.js        # wpm + token -> display delay (ms)
  store/
    storage.js           # interface contract (getSettings, saveSession, ...)
    localStorageStore.js # localStorage implementation
  composables/
    useReader.js     # RSVP playback state machine
  components/
    ReaderDisplay.vue  # renders before/pivot/after spans on the guide line
    ControlBar.vue     # play/pause, restart, speed, exit
    ProgressBar.vue    # completion % bar
    SpeedSelector.vue  # preset + custom WPM picker
  views/
    HomeView.vue     # paste text + configure + start
    ReaderView.vue   # fullscreen session
    HistoryView.vue  # past sessions + aggregates
  App.vue
  main.js
```

## Core Engine Details

### tokenizer.js

Splits pasted text into an ordered array of word tokens, preserving trailing
punctuation on each token. Drives both the displayed sequence and the total word
count used for completion %. Handles edge cases: leading/trailing whitespace,
multiple spaces/newlines collapsed, empty input → empty array.

### orp.js

Given a word, returns the pivot index using the standard length→index heuristic:

| Word length | Pivot index |
|-------------|-------------|
| 1           | 0           |
| 2–5         | 1           |
| 6–9         | 2           |
| 10–13       | 3           |
| 14+         | 4           |

`ReaderDisplay` renders each word as three spans (before / pivot / after) so the
pivot character can be colored and horizontally aligned to a fixed vertical guide
line, minimizing eye movement.

### pacing.js

Base delay per word = `60000 / wpm` milliseconds. Attention-aware multipliers add a
longer pause after sentence-ending punctuation (`.`, `!`, `?`) and for very long
words. Speed presets:

- Slow: 200 WPM
- Normal: 300 WPM
- Fast: 450 WPM
- Custom: free-entry WPM

## Reader Playback (useReader composable)

A small state machine: `idle → playing → paused → finished`.

- Holds the current word index and exposes `play`, `pause`, `restart`, `seek`.
- Schedules the next word via `setTimeout` using `pacing` for the current token.
- Accumulates **active** reading time — the clock pauses when playback is paused.

Controls (`ControlBar`): play/pause, restart, increase/decrease speed, exit.
Keyboard shortcuts: **Space** = play/pause, **←/→** = step one word, **Esc** = exit
the session / fullscreen.

## Data Flow

1. **HomeView** — user pastes text and picks a speed, then starts the session.
2. **ReaderView** — runs RSVP playback in fullscreen; accumulates active reading
   time.
3. On finish or exit, a **session record** is saved via the store:
   `{ id, date, totalWords, wordsRead, completionPct, durationMs, wpm }`.
4. **HistoryView** — lists past sessions plus simple aggregates: total focus time,
   session count, average completion %.
5. **Settings** (default WPM, theme) are persisted separately from sessions.

## Persistence Interface

`storage.js` defines the contract; `localStorageStore.js` implements it:

- `getSettings()` / `saveSettings(settings)`
- `listSessions()` / `saveSession(record)`
- (future backend = a new implementation of the same contract)

Dark mode is the default theme, toggleable, and stored in settings.

## Testing Strategy

Built test-first on the pure core with Vitest:

- **orp**: pivot index correct across all length bands (boundaries 1, 5/6, 9/10,
  13/14).
- **tokenizer**: punctuation preserved, whitespace/newline collapsing, empty input.
- **pacing**: base delay for each preset; extra pause applied after
  sentence-ending punctuation and long words.
- **ReaderDisplay** (light component test): renders the correct before/pivot/after
  spans for representative words.

## Out of Scope (future specs)

- V2: AI topic generator, AI simplification, article summarization, reading recall
- V3: focus streaks, focus score, leaderboards, focus challenges
- Accounts and a PHP/MySQL backend (the store interface is designed to absorb this
  with minimal UI change)
