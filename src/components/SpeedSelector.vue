<script setup>
import { PRESETS } from '../core/pacing'

defineProps({
  wpm: { type: Number, required: true },
})
const emit = defineEmits(['update:wpm'])

const presets = Object.entries(PRESETS) // [['slow',200], ...]

function onCustom(event) {
  const value = Number(event.target.value)
  if (Number.isFinite(value) && value > 0) emit('update:wpm', value)
}
</script>

<template>
  <div class="speed-selector">
    <button
      v-for="[name, value] in presets"
      :key="name"
      :data-preset="name"
      :class="{ active: wpm === value }"
      @click="emit('update:wpm', value)"
    >
      {{ name }} ({{ value }})
    </button>
    <label class="custom">
      Custom
      <input type="number" min="50" step="10" :value="wpm" @input="onCustom" />
      WPM
    </label>
  </div>
</template>

<style scoped>
.speed-selector {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  flex-wrap: wrap;
}
button.active {
  outline: 2px solid #ff5a5f;
}
.custom input {
  width: 5rem;
}
</style>
