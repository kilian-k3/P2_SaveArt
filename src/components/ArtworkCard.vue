<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { assetUrl } from '../data/catalog.js'

const props = defineProps({
  artwork: { type: Object, required: true },
  favorite: { type: Boolean, default: false },
  themeTitle: { type: String, default: '' },
})
const emit = defineEmits(['favorite', 'delete'])
const imageSrc = computed(() => props.artwork.snapshot || assetUrl(props.artwork.cover))
const imageAlt = computed(() => props.artwork.alt || `Composición digital de la temática ${props.themeTitle || props.artwork.theme}`)
</script>

<template>
  <article class="art-card">
    <RouterLink class="art-image" :to="artwork.owned ? `/lienzo/${artwork.theme}?obra=${artwork.id}` : `/lienzo/${artwork.theme}`" :aria-label="artwork.owned ? `Continuar la obra ${artwork.title}` : `Crear una obra inspirada en ${artwork.title}`">
      <img :src="imageSrc" :alt="imageAlt" loading="lazy" />
      <span class="art-image-note">{{ themeTitle || artwork.theme }}</span>
    </RouterLink>
    <div class="art-card-copy">
      <div>
        <h3>{{ artwork.title }}</h3>
        <p>{{ artwork.alias }} <span aria-hidden="true">·</span> {{ artwork.description }}</p>
      </div>
      <button
        class="icon-button"
        type="button"
        :aria-pressed="favorite"
        :aria-label="favorite ? `Quitar ${artwork.title} de favoritos` : `Guardar ${artwork.title} en favoritos`"
        @click="emit('favorite', artwork.id)"
      >
        {{ favorite ? '♥' : '♡' }}
      </button>
    </div>
    <button v-if="artwork.owned" class="text-button danger-link" type="button" @click="emit('delete', artwork.id)">Eliminar mi obra</button>
  </article>
</template>
