import { reactive } from 'vue'

// Ephemeral hand-off between HomeView and ReaderView (not persisted).
export const sessionInput = reactive({
  text: '',
  wpm: 300,
})
