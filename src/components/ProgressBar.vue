<script setup>
defineProps({
  percent: { type: Number, default: 0 },
})
</script>

<template>
  <div
    class="progress"
    role="progressbar"
    :aria-valuenow="Math.round(percent)"
    aria-valuemin="0"
    aria-valuemax="100"
  >
    <div class="progress__fill bar-fill" :style="{ width: percent + '%' }"></div>
    <span class="visually-hidden">{{ percent }}%</span>
  </div>
</template>
