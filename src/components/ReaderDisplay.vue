<script setup>
import { computed } from 'vue'
import { splitWord } from '../core/orp'

const props = defineProps({
  word: { type: String, default: '' },
  // Focal-guide treatment: 'guide' (crosshair, default) | 'underline' | 'frame' | 'pure'
  focal: { type: String, default: 'guide' },
})

const parts = computed(() => splitWord(props.word))
</script>

<template>
  <div class="focal" :data-focal="focal">
    <div v-if="focal === 'guide'" class="focal__mark focal__mark--top"></div>
    <div class="focal__line" aria-live="off">
      <span class="focal__before orp-before">{{ parts.before }}</span
      ><span class="focal__pivot orp-pivot">{{ parts.pivot }}</span
      ><span class="focal__after orp-after">{{ parts.after }}</span>
    </div>
    <div v-if="focal === 'guide'" class="focal__mark focal__mark--bot"></div>
  </div>
</template>
