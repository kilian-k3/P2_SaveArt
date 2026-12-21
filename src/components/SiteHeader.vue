<script setup>
import { computed, ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { useCommunity, motion } from '../data/community.js'
import { account } from '../data/account.js'

const emit = defineEmits(['open-profile'])
const route = useRoute()
const { profile } = useCommunity()
const profileLabel = computed(() => account.alias || (account.user ? account.user.email : profile.value) || 'Crear cuenta')
const menuOpen = ref(false)

function closeMenu() {
  menuOpen.value = false
}
</script>

<template>
  <a class="skip-link" href="#contenido">Saltar al contenido</a>
  <header class="site-header">
    <div class="header-inner">
      <RouterLink class="brand" to="/" aria-label="SaveArt, ir al inicio" @click="closeMenu">
        <span class="brand-mark" aria-hidden="true">S</span>
        <span>Save<span>Art</span><small>taller abierto</small></span>
      </RouterLink>

      <button
        v-if="account.user"
        class="menu-toggle"
        type="button"
        :aria-expanded="menuOpen"
        aria-controls="site-navigation"
        @click="menuOpen = !menuOpen"
      >
        {{ menuOpen ? 'Cerrar menú' : 'Menú' }}
      </button>

      <nav v-if="account.user" id="site-navigation" class="site-nav" :class="{ 'is-open': menuOpen }" aria-label="Navegación principal">
        <RouterLink to="/tematicas" :aria-current="route.path.startsWith('/tematicas') || route.path.startsWith('/lienzo') ? 'page' : undefined" @click="closeMenu">Temáticas</RouterLink>
        <RouterLink to="/galeria" :aria-current="route.path === '/galeria' ? 'page' : undefined" @click="closeMenu">Galería</RouterLink>
        <RouterLink to="/obras" :aria-current="route.path === '/obras' ? 'page' : undefined" @click="closeMenu">Mis obras</RouterLink>
        <RouterLink to="/muro" :aria-current="route.path === '/muro' ? 'page' : undefined" @click="closeMenu">Chat</RouterLink>
        <button class="profile-button" type="button" @click="emit('open-profile'); closeMenu()">
          <span class="profile-dot" aria-hidden="true"></span>
          {{ profileLabel }}
        </button>
        <button
          class="motion-button"
          type="button"
          :aria-pressed="motion.paused"
          @click="motion.paused = !motion.paused"
        >
          {{ motion.paused ? 'Activar animación' : 'Pausar animación' }}
        </button>
      </nav>
      <div v-else class="header-auth-actions" aria-label="Acceso a SaveArt">
        <button class="button button-secondary button-small" type="button" @click="emit('open-profile', 'login')">Entrar</button>
        <button class="button button-primary button-small" type="button" @click="emit('open-profile', 'register')">Crear cuenta</button>
      </div>
    </div>
  </header>
</template>
