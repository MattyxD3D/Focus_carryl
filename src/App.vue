<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import AppIcon from './components/AppIcon.vue'

const THEME_KEY = 'focusflow.theme'
const theme = ref('dark')
const route = useRoute()

// The Reader is a fullscreen overlay; the toggle would float over the word.
const showToggle = computed(() => route.name !== 'reader')

function readSavedTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

function applyTheme(t) {
  theme.value = t
  document.documentElement.dataset.theme = t
  try {
    localStorage.setItem(THEME_KEY, t)
  } catch {
    // ignore — localStorage may be unavailable (private mode); theme still applies in-memory.
  }
}

function toggleTheme() {
  // Suppress transitions for one frame so a var-valued transition can't get stuck
  // mid-interpolation when the theme attribute flips (renders the old color).
  const root = document.documentElement
  root.classList.add('theme-switching')
  applyTheme(theme.value === 'dark' ? 'light' : 'dark')
  requestAnimationFrame(() =>
    requestAnimationFrame(() => root.classList.remove('theme-switching'))
  )
}

onMounted(() => applyTheme(readSavedTheme()))
</script>

<template>
  <button
    v-if="showToggle"
    class="icon-btn theme-toggle"
    :aria-label="`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`"
    :title="`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`"
    @click="toggleTheme"
  >
    <AppIcon :name="theme === 'dark' ? 'sun' : 'moon'" />
  </button>
  <router-view />
</template>
