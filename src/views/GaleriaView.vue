<script setup>
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import ArtworkCard from '../components/ArtworkCard.vue'
import { loadCatalog } from '../data/catalog.js'
import { useCommunity } from '../data/community.js'

const catalog = ref({ temas: [], obras: [] })
const filter = ref('todas')
const { works, favorites, toggleFavorite, deleteWork } = useCommunity()
onMounted(async () => { try { catalog.value = await loadCatalog() } catch {} })
const themeTitle = (id) => catalog.value.temas.find((theme) => theme.id === id)?.titulo || id
const allWorks = computed(() => [
  ...works.value,
  ...catalog.value.obras.map((work) => ({
    ...work,
    title: work.title || work.titulo,
    theme: work.theme || work.tema,
    description: work.description || work.descripcion,
    owned: false,
  })),
])
const shownWorks = computed(() => allWorks.value.filter((work) => {
  const byTheme = filter.value === 'todas' || filter.value === 'favoritas' || work.theme === filter.value
  const byFavorite = filter.value !== 'favoritas' || favorites.value.includes(work.id)
  return byTheme && byFavorite
}))

function removeWork(id) {
  if (window.confirm('¿Eliminar esta obra guardada en tu cuenta?')) deleteWork(id)
}
</script>

<template>
  <div class="container-main mx-auto">
    <header class="page-heading route-reveal">
      <p class="eyebrow">La pared del taller</p>
      <h1>Las ideas se reconocen entre sí.</h1>
      <p>Una pequeña colección para mirar con calma. Las obras guardadas que aparecen aquí pertenecen a tu cuenta; las de muestra son ilustraciones originales hechas para esta práctica.</p>
    </header>
    <div class="gallery-toolbar route-reveal">
      <div class="filter-row" aria-label="Filtrar obras">
        <button class="filter-chip" type="button" :aria-pressed="filter === 'todas'" @click="filter = 'todas'">Todas</button>
        <button v-for="theme in catalog.temas" :key="theme.id" class="filter-chip" type="button" :aria-pressed="filter === theme.id" @click="filter = theme.id">{{ theme.titulo }}</button>
        <button class="filter-chip" type="button" :aria-pressed="filter === 'favoritas'" @click="filter = 'favoritas'">Mis favoritas</button>
      </div>
      <RouterLink class="button button-primary button-small" to="/tematicas">Crear una obra</RouterLink>
    </div>
    <div v-if="shownWorks.length" class="art-grid section-pad" style="padding-top: 0">
      <ArtworkCard v-for="artwork in shownWorks" :key="artwork.id" class="route-reveal" :artwork="artwork" :theme-title="themeTitle(artwork.theme)" :favorite="favorites.includes(artwork.id)" @favorite="toggleFavorite" @delete="removeWork" />
    </div>
    <div v-else class="empty-state route-reveal">
      <div class="empty-glyph" aria-hidden="true">✳</div>
      <h2>Aún no hay obras con este filtro.</h2>
      <p>Prueba otra temática o deja una marca nueva en el lienzo.</p>
      <RouterLink class="button button-primary" to="/tematicas">Explorar temáticas</RouterLink>
    </div>
  </div>
</template>
