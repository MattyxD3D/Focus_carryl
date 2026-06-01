<script setup>
import { computed } from 'vue'
import AppIcon from './AppIcon.vue'

const props = defineProps({
  status: { type: String, required: true }, // idle | playing | paused | finished
})
const emit = defineEmits(['play', 'pause', 'restart', 'exit'])

const playing = computed(() => props.status === 'playing')

function toggle() {
  playing.value ? emit('pause') : emit('play')
}
</script>

<template>
  <div class="segment" role="group" aria-label="Playback controls">
    <button class="seg-btn" aria-label="Restart" title="Restart" @click="emit('restart')">
      <AppIcon name="restart" />
    </button>
    <button
      class="seg-btn seg-btn--primary"
      data-test="play-pause"
      :aria-label="playing ? 'Pause' : 'Play'"
      :title="playing ? 'Pause' : 'Play'"
      @click="toggle"
    >
      <AppIcon :name="playing ? 'pause' : 'play'" />
    </button>
    <button class="seg-btn" aria-label="Exit reader" title="Exit" @click="emit('exit')">
      <AppIcon name="exit" />
    </button>
  </div>
</template>
