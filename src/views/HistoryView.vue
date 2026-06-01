<script setup>
import { useRouter } from 'vue-router'
import { store } from '../store/localStorageStore'
import AppIcon from '../components/AppIcon.vue'

const router = useRouter()

// A fresh component instance mounts per visit, so reading once is correct.
// sessions is a plain array (not reactive), so derive aggregates as plain values.
const sessions = store.listSessions()

const totalWords = sessions.reduce((sum, s) => sum + (s.wordsRead || 0), 0)
const avgWpm = sessions.length
  ? Math.round(sessions.reduce((sum, s) => sum + (s.wpm || 0), 0) / sessions.length)
  : 0

function fmtDate(iso) {
  const d = new Date(iso)
  const now = new Date()
  const time = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
  if (d.toDateString() === now.toDateString()) return `Today · ${time}`
  const yest = new Date(now)
  yest.setDate(now.getDate() - 1)
  if (d.toDateString() === yest.toDateString()) return `Yesterday · ${time}`
  return `${d.toLocaleDateString([], { month: 'short', day: 'numeric' })} · ${time}`
}

function fmtDuration(ms) {
  const sec = Math.max(1, Math.round((ms || 0) / 1000))
  if (sec < 60) return `${sec}s`
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return s ? `${m}m ${s}s` : `${m}m`
}
</script>

<template>
  <main class="app-shell">
    <div class="history">
      <div class="history__head">
        <router-link to="/" class="history__back">
          <AppIcon name="arrow-left" :size="16" /> Back
        </router-link>
        <h1 class="history__title">Your reading history</h1>
        <p class="muted">Every session you've focused through, kept on this device.</p>
      </div>

      <div v-if="!sessions.length" class="card empty">
        <div class="empty__icon"><AppIcon name="book" :size="26" /></div>
        <div>
          <p style="color: var(--fg); font-weight: 600; margin-bottom: var(--space-1)">
            No sessions yet
          </p>
          <p>Your first focus session will show up here.</p>
        </div>
        <button class="btn btn--primary" @click="router.push({ name: 'home' })">
          Start reading
        </button>
      </div>

      <template v-else>
        <div class="stats">
          <div class="card stat">
            <span class="stat__num">{{ sessions.length }}</span>
            <span class="stat__label">Sessions</span>
          </div>
          <div class="card stat">
            <span class="stat__num">{{ totalWords.toLocaleString() }}</span>
            <span class="stat__label">Words read</span>
          </div>
          <div class="card stat">
            <span class="stat__num">{{ avgWpm }}</span>
            <span class="stat__label">Avg. wpm</span>
          </div>
        </div>

        <div class="sessions">
          <div class="sessions__head">
            <span>Session</span><span>Words</span><span>Speed</span>
          </div>
          <div v-for="s in sessions" :key="s.id" class="session-row">
            <div>
              <div class="session-row__date">{{ fmtDate(s.date) }}</div>
              <div class="session-row__sub">{{ fmtDuration(s.durationMs) }} of focus</div>
            </div>
            <div class="session-row__num">{{ (s.wordsRead || 0).toLocaleString() }}</div>
            <div class="session-row__num">{{ s.wpm }} wpm</div>
          </div>
        </div>
      </template>
    </div>
  </main>
</template>
