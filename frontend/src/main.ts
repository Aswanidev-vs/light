import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import './styles/index.css'
import HomeView from './views/HomeView.vue'
import FinanceView from './views/modules/FinanceView.vue'
import SendView from './views/SendView.vue'
import ReceiveView from './views/ReceiveView.vue'
import HistoryView from './views/HistoryView.vue'
import SettingsView from './views/SettingsView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: HomeView, meta: { title: 'Home' } },
    { path: '/finance', component: FinanceView, meta: { title: 'Finance' } },
    { path: '/sharing', redirect: '/send' },
    { path: '/send', component: SendView, meta: { title: 'Send' } },
    { path: '/receive', component: ReceiveView, meta: { title: 'Receive' } },
    { path: '/history', component: HistoryView, meta: { title: 'History' } },
    { path: '/settings', component: SettingsView, meta: { title: 'Settings' } },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

import { useLauncher } from './composables/useLauncher'

const moduleByPath: Record<string, string> = {
  '/': 'home',
  '/finance': 'finance',
  '/send': 'sharing',
  '/receive': 'sharing',
  '/history': 'sharing',
}

router.afterEach((to) => {
  const title = typeof to.meta.title === 'string' ? to.meta.title : ''
  document.title = !title || title === 'Home' ? 'Light' : `${title} · Light`
  const id = moduleByPath[to.path]
  if (id && id !== 'home') {
    try {
      useLauncher().recordRecent(id)
    } catch {
      // Best-effort; never block navigation.
    }
  }
})

createApp(App).use(router).mount('#app')
