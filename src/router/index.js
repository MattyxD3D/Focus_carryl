import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import ReaderView from '../views/ReaderView.vue'
import HistoryView from '../views/HistoryView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/reader', name: 'reader', component: ReaderView },
  { path: '/history', name: 'history', component: HistoryView },
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes,
})
