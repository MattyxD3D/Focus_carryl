<script setup>
import { PRESETS } from '../core/pacing'

defineProps({
  wpm: { type: Number, required: true },
})
const emit = defineEmits(['update:wpm'])

const presets = Object.entries(PRESETS) // [['slow', 200], ...]

function onCustom(event) {
  const value = Number(event.target.value)
  if (Number.isFinite(value) && value > 0) emit('update:wpm', value)
}
</script>

<template>
  <div class="preset-row" role="group" aria-label="Reading pace">
    <button
      v-for="[name, value] in presets"
      :key="name"
      class="preset"
      :data-preset="name"
      :aria-pressed="wpm === value"
      @click="emit('update:wpm', value)"
    >
      {{ name }} · {{ value }}
    </button>
    <label class="preset-custom">
      Custom
      <input
        type="number"
        min="50"
        step="10"
        :value="wpm"
        aria-label="Custom words per minute"
        @input="onCustom"
      />
    </label>
  </div>
</template>
