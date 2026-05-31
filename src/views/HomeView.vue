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
