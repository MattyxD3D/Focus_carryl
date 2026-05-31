<script setup>
import { computed } from 'vue'
import { splitWord } from '../core/orp'

const props = defineProps({
  word: { type: String, default: '' },
})

const parts = computed(() => splitWord(props.word))
</script>

<template>
  <div class="reader-display">
    <div class="guide-top"></div>
    <div class="word-row">
      <span class="orp-before">{{ parts.before }}</span><span
        class="orp-pivot"
        >{{ parts.pivot }}</span
      ><span class="orp-after">{{ parts.after }}</span>
    </div>
    <div class="guide-bottom"></div>
  </div>
</template>

<style scoped>
.reader-display {
  position: relative;
  font-family: 'Courier New', monospace;
  font-size: 3rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  /* Keep the pivot in a comfortable reading zone on very wide screens. */
  max-width: min(800px, 90vw);
}
.word-row {
  display: flex;
  width: 100%;
  justify-content: center;
}
.orp-before {
  flex: 1;
  text-align: right;
}
.orp-after {
  flex: 1;
  text-align: left;
}
.orp-pivot {
  color: #ff5a5f;
  width: 1ch;
  text-align: center;
}
.guide-top,
.guide-bottom {
  width: 2px;
  height: 1rem;
  background: var(--guide-color, #888);
}
</style>
