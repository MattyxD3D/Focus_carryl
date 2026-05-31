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
