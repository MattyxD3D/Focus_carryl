<script setup>
defineProps({
  percent: { type: Number, default: 0 },
})
</script>

<template>
  <div class="progress">
    <div class="bar">
      <div class="bar-fill" :style="{ width: percent + '%' }"></div>
    </div>
    <span class="label">{{ percent }}%</span>
  </div>
</template>

<style scoped>
.progress {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
}
.bar {
  flex: 1;
  height: 6px;
  background: var(--bar-bg, #333);
  border-radius: 3px;
  overflow: hidden;
}
.bar-fill {
  height: 100%;
  background: #ff5a5f;
  transition: width 0.1s linear;
}
.label {
  font-variant-numeric: tabular-nums;
  font-size: 0.85rem;
}
</style>
