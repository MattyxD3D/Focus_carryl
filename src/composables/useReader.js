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
