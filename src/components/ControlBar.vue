<script setup>
defineProps({
  status: { type: String, required: true }, // idle | playing | paused | finished
})
defineEmits(['play', 'pause', 'restart', 'exit'])
</script>

<template>
  <div class="control-bar">
    <button v-if="status !== 'playing'" @click="$emit('play')">▶ Play</button>
    <button v-else @click="$emit('pause')">❚❚ Pause</button>
    <button @click="$emit('restart')">↺ Restart</button>
    <button @click="$emit('exit')">✕ Exit</button>
  </div>
</template>

<style scoped>
.control-bar {
  display: flex;
  gap: 0.75rem;
}
</style>
