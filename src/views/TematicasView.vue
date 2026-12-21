<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { assetUrl, loadCatalog } from '../data/catalog.js'

const themes = ref([])
const loading = ref(true)
onMounted(async () => {
  try { themes.value = (await loadCatalog()).temas } finally { loading.value = false }
})
</script>

<template>
  <div class="container-main mx-auto">
    <header class="page-heading route-reveal">
      <p class="eyebrow">Tu primera decisión</p>
      <h1>¿Qué mundo te apetece abrir?</h1>
      <p>Cada tema trae una pequeña chispa, pero no hay una forma correcta de interpretarla.</p>
    </header>
    <div v-if="loading" class="empty-state" role="status">Preparando el taller…</div>
    <div v-else class="theme-grid section-pad" style="padding-top: 0">
      <article v-for="theme in themes" :key="theme.id" class="theme-card route-reveal">
        <div class="theme-image"><img :src="assetUrl(theme.cover)" :alt="theme.alt" /></div>
        <div class="theme-detail">
          <div><p class="eyebrow">{{ theme.titulo }}</p><h2>{{ theme.frase }}</h2><p>Una invitación abierta; tú decides dónde termina.</p></div>
          <RouterLink class="button button-primary" :to="`/lienzo/${theme.id}`">Abrir este lienzo <span aria-hidden="true">↗</span></RouterLink>
        </div>
      </article>
    </div>
    <p v-if="!loading" class="small-note">Puedes cambiar de temática en cualquier momento. Las obras guardadas aparecen en «Mis obras».</p>
  </div>
</template>
