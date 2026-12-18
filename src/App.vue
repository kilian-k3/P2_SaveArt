<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { gsap } from 'gsap'
import SiteHeader from './components/SiteHeader.vue'
import ProfileDialog from './components/ProfileDialog.vue'
import { motion } from './data/community.js'
import { account } from './data/account.js'

const route = useRoute()
const router = useRouter()
const profileDialogOpen = ref(false)
const profileDialogMode = ref('register')
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
const pageTitle = computed(() => route.meta.title ? `${route.meta.title} · SaveArt` : 'SaveArt · taller de arte digital')
const minimalPublicLanding = computed(() => route.name === 'inicio' && !account.user)

function openProfileDialog(mode = 'register') {
  profileDialogMode.value = mode
  profileDialogOpen.value = true
}

function closeProfileDialog() {
  profileDialogOpen.value = false
  if (route.query.acceso === 'requerido') {
    const query = { ...route.query }
    delete query.acceso
    router.replace({ path: route.path, query, hash: route.hash })
  }
}

watch(() => route.query.acceso, (access) => {
  if (access === 'requerido') openProfileDialog('login')
}, { immediate: true })

watch(() => account.user?.uid, (uid) => {
  if (!uid && route.meta.requiresAuth) router.replace({ name: 'inicio' })
})

watch(() => route.fullPath, async () => {
  document.title = pageTitle.value
  await nextTick()
  if (motion.paused || prefersReducedMotion.matches) return
  gsap.fromTo('.route-reveal',
    { autoAlpha: 0, y: 18 },
    { autoAlpha: 1, y: 0, duration: 0.55, stagger: 0.07, ease: 'power2.out', clearProps: 'transform' },
  )
}, { immediate: true })

watch(() => motion.paused, (paused) => {
  gsap.globalTimeline.paused(paused)
})
</script>

<template>
  <div class="app-shell" :class="{ 'motion-paused': motion.paused }">
    <SiteHeader v-if="!minimalPublicLanding" @open-profile="openProfileDialog" />
    <main id="contenido" class="page-main" :class="{ 'public-landing-main': minimalPublicLanding }">
      <RouterView v-slot="{ Component }">
        <component :is="Component" :key="route.fullPath" @open-profile="openProfileDialog" />
      </RouterView>
    </main>
    <footer class="site-footer">
      <RouterLink class="footer-brand" to="/">SaveArt</RouterLink>
      <span>Una obra abierta, una idea a la vez.</span>
      <span class="local-badge"><i aria-hidden="true"></i> Cuentas y obras en Firebase</span>
    </footer>
    <ProfileDialog :open="profileDialogOpen" :initial-mode="profileDialogMode" @close="closeProfileDialog" />
  </div>
</template>
