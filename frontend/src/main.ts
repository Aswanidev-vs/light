import { createApp } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import './styles/index.css'
import HomeView from './views/HomeView.vue'
import OverviewView from './views/modules/OverviewView.vue'
import FinanceView from './views/modules/FinanceView.vue'
import GoalsView from './views/modules/GoalsView.vue'
import MonitoringView from './views/modules/MonitoringView.vue'
import AssetsView from './views/modules/AssetsView.vue'
import LifestyleView from './views/modules/LifestyleView.vue'
import DeveloperView from './views/modules/DeveloperView.vue'
import ToolsView from './views/modules/ToolsView.vue'
import DocumentsView from './views/modules/DocumentsView.vue'
import SendView from './views/SendView.vue'
import ReceiveView from './views/ReceiveView.vue'
import HistoryView from './views/HistoryView.vue'
import SettingsView from './views/SettingsView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: HomeView, meta: { title: 'Home' } },
    { path: '/overview', component: OverviewView, meta: { title: 'Overview' } },
    { path: '/finance', component: FinanceView, meta: { title: 'Finance' } },
    { path: '/goals', component: GoalsView, meta: { title: 'Goals' } },
    { path: '/monitoring', component: MonitoringView, meta: { title: 'Monitoring' } },
    { path: '/assets', component: AssetsView, meta: { title: 'Assets' } },
    { path: '/lifestyle', component: LifestyleView, meta: { title: 'Lifestyle' } },
    { path: '/developer', component: DeveloperView, meta: { title: 'Developer' } },
    { path: '/tools', component: ToolsView, meta: { title: 'Tools' } },
    { path: '/documents', component: DocumentsView, meta: { title: 'Documents' } },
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
  '/overview': 'overview',
  '/finance': 'finance',
  '/goals': 'goals',
  '/monitoring': 'monitoring',
  '/assets': 'assets',
  '/lifestyle': 'lifestyle',
  '/developer': 'developer',
  '/tools': 'tools',
  '/documents': 'documents',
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
