<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import SpeedSelector from '../components/SpeedSelector.vue'
import AppIcon from '../components/AppIcon.vue'
import { tokenize } from '../core/tokenizer'
import { sessionInput } from '../store/sessionInput'
import { store } from '../store/localStorageStore'

const SAMPLE_TEXT =
  'Attention is the rarest and purest form of generosity. Most of what we call reading is really skimming, our eyes leaping ahead while the mind trails behind. Rapid serial visual presentation removes the leaping. One word appears where your eyes already rest, then the next, and the next, each held just long enough to land. There is nothing to chase and nowhere to wander. For a few quiet minutes the page stops being a place you scan and becomes a single point you simply watch. Read faster, yes, but more than that: stay present with the words as they pass.'

const router = useRouter()
const text = ref('')
const wpm = ref(store.getSettings().defaultWpm)

const wordCount = computed(() => tokenize(text.value).length)
const canStart = computed(() => wordCount.value > 0)

function fmtDuration(sec) {
  if (sec < 60) return `${sec}s`
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return s ? `${m}m ${s}s` : `${m}m`
}

const meta = computed(() =>
  wordCount.value > 0
    ? `${wordCount.value.toLocaleString()} words · ~${fmtDuration(Math.round((wordCount.value / wpm.value) * 60))}`
    : 'No text yet'
)

function start() {
  if (!canStart.value) return
  sessionInput.text = text.value
  sessionInput.wpm = wpm.value
  store.saveSettings({ defaultWpm: wpm.value })
  router.push({ name: 'reader' })
}
</script>

<template>
  <main class="app-shell">
    <div class="home">
      <div class="home__hero">
        <div class="home__lockup">
          <span class="dot"></span>
          <span class="eyebrow">FocusFlow</span>
        </div>
        <h1 class="home__title">Read faster.<br />Stay present.</h1>
        <p class="home__sub">
          One word at a time, at your pace. Train your attention instead of scattering it.
        </p>
      </div>

      <div class="card action-card">
        <textarea
          v-model="text"
          class="input action-card__textarea"
          data-test="text-input"
          aria-label="Text to read"
          placeholder="Paste an article, an essay, anything you'd like to read…"
        ></textarea>

        <div class="action-card__row">
          <SpeedSelector :wpm="wpm" @update:wpm="wpm = $event" />
          <span class="action-card__meta">{{ meta }}</span>
        </div>

        <div class="action-card__row">
          <button
            class="btn btn--primary"
            data-test="start"
            style="flex: 1 1 auto"
            :disabled="!canStart"
            @click="start"
          >
            Start focus session
          </button>
          <div class="action-card__cta">
            <button v-if="!text" class="btn btn--ghost" @click="text = SAMPLE_TEXT">
              Try a sample
            </button>
            <button
              class="btn btn--ghost"
              data-test="history-link"
              @click="router.push({ name: 'history' })"
            >
              View history
            </button>
          </div>
        </div>
      </div>

      <div class="feature-strip">
        <span><span class="tick"><AppIcon name="check" :size="16" /></span> No sign-up</span>
        <span><span class="tick"><AppIcon name="check" :size="16" /></span> Works offline</span>
        <span><span class="tick"><AppIcon name="check" :size="16" /></span> Your data stays local</span>
      </div>
    </div>
  </main>
</template>
