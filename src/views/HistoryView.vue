<script setup>
import { store } from '../store/localStorageStore'

// A fresh component instance mounts per visit, so reading once is correct.
// sessions is a plain array (not reactive), so derive aggregates as plain values.
const sessions = store.listSessions()

const totalMinutes = Math.round(
  sessions.reduce((sum, s) => sum + (s.durationMs || 0), 0) / 60000
)
const avgCompletion = sessions.length
  ? Math.round(sessions.reduce((sum, s) => sum + s.completionPct, 0) / sessions.length)
  : 0

function fmtDate(iso) {
  return new Date(iso).toLocaleString()
}
function fmtDuration(ms) {
  const min = Math.floor(ms / 60000)
  const sec = Math.round((ms % 60000) / 1000)
  return `${min}m ${sec}s`
}
</script>

<template>
  <main class="history">
    <router-link to="/">← Back</router-link>
    <h1>Session History</h1>

    <div class="aggregates">
      <div><strong>{{ sessions.length }}</strong> sessions</div>
      <div><strong>{{ totalMinutes }}</strong> min focused</div>
      <div><strong>{{ avgCompletion }}%</strong> avg completion</div>
    </div>

    <p v-if="!sessions.length">No sessions yet. Start one from the home page.</p>
    <table v-else>
      <thead>
        <tr><th>Date</th><th>Words</th><th>Completion</th><th>Time</th><th>WPM</th></tr>
      </thead>
      <tbody>
        <tr v-for="s in sessions" :key="s.id">
          <td>{{ fmtDate(s.date) }}</td>
          <td>{{ s.wordsRead }}/{{ s.totalWords }}</td>
          <td>{{ s.completionPct }}%</td>
          <td>{{ fmtDuration(s.durationMs) }}</td>
          <td>{{ s.wpm }}</td>
        </tr>
      </tbody>
    </table>
  </main>
</template>

<style scoped>
.history {
  max-width: 720px;
  margin: 0 auto;
  padding: 2rem 1rem;
}
.aggregates {
  display: flex;
  gap: 2rem;
  margin: 1rem 0;
}
table {
  width: 100%;
  border-collapse: collapse;
}
th, td {
  text-align: left;
  padding: 0.5rem;
  border-bottom: 1px solid var(--bar-bg, #333);
}
</style>
