import { createApp, watch } from 'vue'
import { createRouter, createWebHashHistory } from 'vue-router'
import App from './App.vue'
import routes from './router.js'
import { account } from './data/account.js'
import './style.css'

const router = createRouter({
  history: createWebHashHistory(),
  routes,
  scrollBehavior() {
    return { top: 0, behavior: 'smooth' }
  },
})

function waitForAccountReady() {
  if (account.ready) return Promise.resolve()

  return new Promise((resolve) => {
    const stop = watch(() => account.ready, (ready) => {
      if (ready) {
        stop()
        resolve()
      }
    })
  })
}

router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return true
  await waitForAccountReady()
  if (account.user) return true
  return { name: 'inicio', query: { acceso: 'requerido' } }
})

createApp(App).use(router).mount('#app')
