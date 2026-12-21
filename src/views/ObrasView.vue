<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import ArtworkCard from '../components/ArtworkCard.vue'
import { loadCatalog } from '../data/catalog.js'
import { useCommunity } from '../data/community.js'
import { account } from '../data/account.js'

const catalog = ref({ temas: [] })
const emit = defineEmits(['open-profile'])
const { profile, works, favorites, toggleFavorite, deleteWork } = useCommunity()
onMounted(async () => { try { catalog.value = await loadCatalog() } catch {} })
const themeTitle = (id) => catalog.value.temas.find((theme) => theme.id === id)?.titulo || id
const sortedWorks = computed(() => [...works.value].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')))

function removeWork(id) {
  if (window.confirm('¿Eliminar esta obra guardada en tu cuenta?')) deleteWork(id)
}
</script>

<template>
  <div class="container-main mx-auto">
    <header class="page-heading route-reveal">
      <p class="eyebrow">SaveOne <span aria-hidden="true">/</span> {{ profile || 'tu rincón' }}</p>
      <h1>Lo que has dejado en el taller.</h1>
      <p v-if="account.user">Tus obras se guardan en tu cuenta. Puedes volver al lienzo, seguir dibujando o quitarlas de aquí.</p>
      <p v-else>Inicia sesión para ver las obras guardadas en tu cuenta de SaveArt.</p>
    </header>
    <div v-if="sortedWorks.length" class="art-grid section-pad" style="padding-top: 0">
      <ArtworkCard v-for="artwork in sortedWorks" :key="artwork.id" class="route-reveal" :artwork="artwork" :theme-title="themeTitle(artwork.theme)" :favorite="favorites.includes(artwork.id)" @favorite="toggleFavorite" @delete="removeWork" />
    </div>
    <div v-else class="empty-state route-reveal">
      <div class="empty-glyph" aria-hidden="true">✧</div>
      <template v-if="account.user">
        <h2>Tu pared está esperando la primera obra.</h2>
        <p>Elige una temática y guarda tu dibujo para encontrarlo aquí cuando vuelvas a iniciar sesión.</p>
        <RouterLink class="button button-primary" to="/tematicas">Ir a las temáticas</RouterLink>
      </template>
      <template v-else>
        <h2>Inicia sesión para ver tus obras.</h2>
        <p>Cada cuenta tiene su propia colección privada de obras guardadas.</p>
        <button class="button button-primary" type="button" @click="emit('open-profile')">Crear cuenta o iniciar sesión</button>
      </template>
    </div>
  </div>
</template>
