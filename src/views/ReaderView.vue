<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useReader } from '../composables/useReader'
import { sessionInput } from '../store/sessionInput'
import { store } from '../store/localStorageStore'
import ReaderDisplay from '../components/ReaderDisplay.vue'
import ProgressBar from '../components/ProgressBar.vue'
import ControlBar from '../components/ControlBar.vue'
import SpeedStepper from '../components/SpeedStepper.vue'
import AppIcon from '../components/AppIcon.vue'

const SCALE_KEY = 'focusflow.scale'
const SIZE_STEPS = [
  { value: 0.85, label: 'Small text', em: 13 },
  { value: 1, label: 'Medium text', em: 16 },
  { value: 1.25, label: 'Large text', em: 21 },
]

const router = useRouter()
const reader = useReader()
let keyListenerActive = false
let saved = false

const wordScale = ref(readScale())
const savedRecord = ref(null)

function readScale() {
  try {
    const s = Number(localStorage.getItem(SCALE_KEY))
    return SIZE_STEPS.some((step) => step.value === s) ? s : 1
  } catch {
    return 1
  }
}

function setScale(value) {
  wordScale.value = value
  try {
    localStorage.setItem(SCALE_KEY, String(value))
  } catch {
    // ignore — preference simply won't persist if storage is unavailable.
  }
}

const finished = computed(() => reader.status.value === 'finished')
const position = computed(() =>
  Math.min(reader.wordsRead.value + 1, reader.totalWords.value)
)

function fmtDuration(ms) {
  const sec = Math.max(1, Math.round(ms / 1000))
  if (sec < 60) return `${sec}s`
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return s ? `${m}m ${s}s` : `${m}m`
}

const focusDuration = computed(() =>
  fmtDuration(savedRecord.value ? savedRecord.value.durationMs : 0)
)

function saveOnce() {
  if (saved || reader.totalWords.value === 0) return
  const record = reader.buildSessionRecord()
  store.saveSession(record)
  savedRecord.value = record
  saved = true
}

// Persist the session as soon as it finishes, so closing the tab doesn't lose it.
watch(
  () => reader.status.value,
  (status) => {
    if (status === 'finished') saveOnce()
  }
)

function exit() {
  reader.pause()
  saveOnce()
  router.push({ name: 'home' })
}

function restart() {
  saved = false
  savedRecord.value = null
  reader.restart()
  reader.play()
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
  reader.play()
  window.addEventListener('keydown', onKey)
  keyListenerActive = true
})

onUnmounted(() => {
  if (keyListenerActive) window.removeEventListener('keydown', onKey)
})
</script>

<template>
  <div class="reader">
    <!-- Exit (top-left) -->
    <div class="reader__exit">
      <button class="icon-btn" aria-label="Exit reader" title="Exit (Esc)" @click="exit">
        <AppIcon name="arrow-left" />
      </button>
    </div>

    <!-- Text size (top-right) -->
    <div v-if="!finished" class="reader__size">
      <div class="size-ctl" role="group" aria-label="Text size">
        <button
          v-for="step in SIZE_STEPS"
          :key="step.value"
          class="size-ctl__btn"
          :aria-pressed="wordScale === step.value"
          :aria-label="step.label"
          :style="{ fontSize: step.em + 'px' }"
          @click="setScale(step.value)"
        >
          A
        </button>
      </div>
    </div>

    <!-- Stage -->
    <div class="reader__stage">
      <div v-if="finished" class="complete">
        <div class="complete__badge"><AppIcon name="check" :size="26" /></div>
        <div>
          <h2 style="font-size: 1.75rem; margin-bottom: var(--space-2)">Session complete</h2>
          <p class="muted">Nicely done. You stayed with {{ reader.completionPct.value }}% of the words.</p>
        </div>
        <div class="complete__stats">
          <div><b>{{ reader.wordsRead.value.toLocaleString() }}</b> words</div>
          <div><b>{{ reader.wpm.value }}</b> wpm</div>
          <div><b>{{ focusDuration }}</b> focus</div>
        </div>
        <div class="complete__actions">
          <button class="btn btn--outline" @click="restart">
            <AppIcon name="restart" :size="18" /> Read again
          </button>
          <button class="btn btn--primary" data-test="done" @click="exit">Done</button>
        </div>
      </div>

      <div v-else :style="{ '--focal-scale': wordScale }">
        <ReaderDisplay :word="reader.currentWord.value" focal="guide" />
        <p class="focal__hint">
          <kbd>Space</kbd> play · <kbd>←</kbd><kbd>→</kbd> step · <kbd>Esc</kbd> exit
        </p>
      </div>
    </div>

    <!-- Bottom dock -->
    <div v-if="!finished" class="card dock">
      <ProgressBar :percent="reader.completionPct.value" />
      <div class="dock__row">
        <div class="dock__speed">
          <SpeedStepper :wpm="reader.wpm.value" @update:wpm="reader.setWpm($event)" />
        </div>
        <ControlBar
          :status="reader.status.value"
          @play="reader.play()"
          @pause="reader.pause()"
          @restart="restart()"
          @exit="exit()"
        />
        <div class="dock__pos">{{ position }} / {{ reader.totalWords.value }}</div>
      </div>
    </div>
  </div>
</template>
