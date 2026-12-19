<script setup>
import { computed, nextTick, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import DrawingCanvas from '../components/DrawingCanvas.vue'
import { assetUrl, loadCatalog } from '../data/catalog.js'
import { useCommunity } from '../data/community.js'
import { account } from '../data/account.js'

const route = useRoute()
const emit = defineEmits(['open-profile'])
const catalog = ref({ temas: [] })
const catalogLoading = ref(true)
const board = ref(null)
const strokes = ref([])
const theme = computed(() => catalog.value.temas.find((item) => item.id === route.params.tema))
const title = ref('')
const color = ref('#ff5b4d')
const size = ref(8)
const tool = ref('brush')
const stamp = ref('✦')
const feedback = ref('')
const editingId = ref(null)
const saving = ref(false)
const { profile, saveWork, works, worksReady, lastNotice } = useCommunity()
const palette = ['#ff5b4d', '#f2b94b', '#164f82', '#39a98e', '#30204b', '#202126']
const stamps = ['✦', '☼', '◉', '✿', '↗', '≈']

onMounted(async () => {
  try {
    catalog.value = await loadCatalog()
  } catch {
    feedback.value = 'No se han podido cargar las temáticas.'
  } finally {
    catalogLoading.value = false
  }
})

watch(() => [worksReady.value, route.query.obra, theme.value?.id], async ([ready, workId]) => {
  if (!ready || !workId || !theme.value) return
  const existing = works.value.find((work) => work.id === workId)
  if (!existing) {
    feedback.value = 'No se encontró esa obra en la cuenta con la que has iniciado sesión.'
    return
  }
  editingId.value = existing.id
  title.value = existing.title
  strokes.value = existing.strokes || []
  await nextTick()
  board.value?.setStrokes(strokes.value)
}, { immediate: true })

watch(() => route.params.tema, () => {
  strokes.value = []
  editingId.value = null
  title.value = ''
  board.value?.setStrokes([])
  feedback.value = ''
})

function useTool(nextTool) {
  tool.value = nextTool
}

async function save() {
  if (!theme.value) return
  if (!account.user) {
    feedback.value = 'Inicia sesión o crea una cuenta para guardar tus obras.'
    emit('open-profile')
    return
  }
  if (!profile.value) {
    feedback.value = 'Completa tu alias artístico para firmar la obra.'
    emit('open-profile')
    return
  }
  saving.value = true
  try {
    const snapshot = board.value?.toDataUrl()
    const previous = works.value.find((work) => work.id === editingId.value)
    const work = {
      id: editingId.value || `obra-${Date.now()}`,
      title: title.value.trim() || `Sin título · ${theme.value.titulo}`,
      theme: theme.value.id,
      alias: profile.value,
      description: 'creada en el taller',
      cover: theme.value.cover,
      alt: `Obra de ${profile.value} sobre un lienzo de ${theme.value.titulo}`,
      snapshot,
      strokes: strokes.value,
      createdAt: previous?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      owned: true,
    }
    await saveWork(work)
    feedback.value = lastNotice.value || 'No se pudo guardar la obra.'
  } catch {
    feedback.value = 'No se pudo guardar en Firestore. Revisa las reglas e inténtalo otra vez.'
  } finally {
    saving.value = false
  }
}

function undo() {
  board.value?.undo()
  feedback.value = 'Se ha deshecho el último trazo.'
}

function clearCanvas() {
  if (!window.confirm('¿Limpiar el lienzo actual? No se puede deshacer esta acción.')) {
    feedback.value = 'El lienzo no se ha modificado.'
    return
  }
  board.value?.clear()
  feedback.value = 'Lienzo limpio. Puedes empezar otra vez.'
}

const existingCount = computed(() => works.value.length)
</script>

<template>
  <div class="container-main mx-auto">
    <header class="page-heading route-reveal">
      <p class="eyebrow">Estudio abierto <span aria-hidden="true">/</span> {{ theme?.titulo || 'Lienzo' }}</p>
      <h1>{{ theme ? theme.frase : catalogLoading ? 'Preparando el lienzo…' : 'Este lienzo no está disponible.' }}</h1>
      <p v-if="theme">Pinta con ratón o pantalla táctil. Con teclado, puedes usar «Añadir sello» y las herramientas de abajo.</p>
      <p v-else-if="catalogLoading" role="status">Cargando las temáticas del taller…</p>
      <RouterLink v-else class="button button-secondary" to="/tematicas">Volver a las temáticas</RouterLink>
    </header>

    <section v-if="theme" class="studio-layout">
      <div class="studio-panel route-reveal">
        <div class="studio-head">
          <div><h2>{{ title || 'Lienzo abierto' }}</h2><p>{{ profile ? `Firmado por ${profile}` : 'Inicia sesión para guardar con tu firma' }} · {{ existingCount }} {{ existingCount === 1 ? 'obra guardada' : 'obras guardadas' }}</p></div>
          <button class="button button-primary button-small" type="button" :disabled="saving || !worksReady" @click="save">{{ saving ? 'Guardando…' : 'Guardar cambios' }}</button>
        </div>
        <div class="canvas-wrap">
          <DrawingCanvas ref="board" v-model="strokes" :color="color" :size="size" :tool="tool" :stamp="stamp" />
        </div>
        <div class="studio-controls">
          <div class="tool-row" aria-label="Herramientas del lienzo">
            <button class="tool-button" type="button" :aria-pressed="tool === 'brush'" @click="useTool('brush')">Pincel</button>
            <button class="tool-button" type="button" :aria-pressed="tool === 'eraser'" @click="useTool('eraser')">Borrador</button>
            <button class="tool-button" type="button" :aria-pressed="tool === 'stamp'" @click="useTool('stamp')">Sello</button>
            <button class="tool-button" type="button" @click="board?.addStamp()">Añadir sello</button>
            <button class="tool-button" type="button" @click="undo">Deshacer</button>
            <button class="tool-button" type="button" @click="clearCanvas">Limpiar</button>
          </div>
          <p class="save-feedback" role="status" aria-live="polite">{{ feedback }}</p>
        </div>
      </div>

      <aside class="control-stack route-reveal" aria-label="Ajustes del pincel">
        <h2>Tu caja de herramientas</h2>
        <fieldset class="control-label palette-control">
          <legend>Color</legend>
          <span class="swatch-row">
            <button v-for="swatch in palette" :key="swatch" class="swatch" type="button" :style="{ background: swatch }" :aria-label="`Elegir color ${swatch}`" :aria-pressed="color === swatch" @click="color = swatch" />
          </span>
        </fieldset>
        <label class="control-label" for="brush-size">Grosor del trazo <span>{{ size }} px</span>
          <input id="brush-size" v-model.number="size" type="range" min="2" max="28" step="1" />
        </label>
        <label class="control-label" for="stamp-select">Sello
          <select id="stamp-select" v-model="stamp" class="tool-button" aria-label="Elegir sello">
            <option v-for="item in stamps" :key="item" :value="item">{{ item }}</option>
          </select>
        </label>
        <label class="control-label" for="work-title">Título de la obra
          <input id="work-title" v-model="title" type="text" maxlength="42" placeholder="Sin título" />
        </label>
        <p class="canvas-help">Tus obras se guardan en tu cuenta de SaveArt para que puedas volver a ellas al iniciar sesión. Si limpias el lienzo, esa acción no se puede deshacer.</p>
        <img :src="assetUrl(theme.cover)" :alt="theme.alt" style="width: 100%; border-radius: .85rem;" />
      </aside>
    </section>
  </div>
</template>
