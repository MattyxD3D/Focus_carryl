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
let keyListenerActive = false

function exit() {
  // Stop the clock before snapshotting so durationMs is clean.
  reader.pause()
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
  keyListenerActive = true
})

onUnmounted(() => {
  if (keyListenerActive) {
    window.removeEventListener('keydown', onKey)
  }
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
