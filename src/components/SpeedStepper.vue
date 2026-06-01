<script setup>
// Compact − [N wpm] + stepper used in the Reader dock.
const props = defineProps({
  wpm: { type: Number, required: true },
})
const emit = defineEmits(['update:wpm'])

const MIN = 100
const MAX = 800
const STEP = 25

function dec() {
  emit('update:wpm', Math.max(MIN, props.wpm - STEP))
}
function inc() {
  emit('update:wpm', Math.min(MAX, props.wpm + STEP))
}
</script>

<template>
  <div class="speed" role="group" aria-label="Words per minute">
    <button
      class="speed__btn"
      aria-label="Decrease speed"
      :disabled="wpm <= MIN"
      @click="dec"
    >
      −
    </button>
    <div class="speed__val" aria-live="polite">
      <b>{{ wpm }}</b><small>wpm</small>
    </div>
    <button
      class="speed__btn"
      aria-label="Increase speed"
      :disabled="wpm >= MAX"
      @click="inc"
    >
      +
    </button>
  </div>
</template>
