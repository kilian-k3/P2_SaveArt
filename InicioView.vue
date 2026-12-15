<script setup>
import { onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { loadCatalog, assetUrl } from '../data/catalog.js'
import { useCommunity } from '../data/community.js'
import { account } from '../data/account.js'

const emit = defineEmits(['open-profile'])
const catalog = ref({ temas: [], obras: [] })
const prompt = ref('')
const { profile } = useCommunity()

onMounted(async () => {
  try {
    catalog.value = await loadCatalog()
    prompt.value = catalog.value.temas[0]?.prompts[0] || ''
  } catch {
    prompt.value = 'Elige un color, una forma y deja que aparezca una idea.'
  }
})

function newPrompt() {
  const allPrompts = catalog.value.temas.flatMap((theme) => theme.prompts)
  if (allPrompts.length) prompt.value = allPrompts[Math.floor(Math.random() * allPrompts.length)]
}
</script>

<template>
  <div class="home-view">
    <section v-if="!account.user" class="landing-minimal" aria-labelledby="landing-title">
      <div class="landing-minimal-copy route-reveal">
        <h1 id="landing-title">Save<span>Art</span></h1>
        <p>Un taller digital para dibujar, explorar y guardar tus propias obras.</p>
        <div class="landing-minimal-actions">
          <button class="button button-primary" type="button" @click="emit('open-profile', 'register')">Crear cuenta</button>
          <button class="button button-secondary" type="button" @click="emit('open-profile', 'login')">Iniciar sesión</button>
        </div>
      </div>
    </section>

    <section v-if="account.user" class="hero">
      <div class="hero-inner">
        <div class="hero-copy route-reveal">
          <p class="eyebrow">Un taller digital para crear sin pedir permiso</p>
          <h1>Deja que tu idea <em>ocupe espacio.</em></h1>
          <p>SaveArt es un lugar para probar, dibujar y compartir imágenes que todavía no saben qué quieren ser.</p>
          <div v-if="account.user" class="hero-actions">
            <RouterLink class="button button-primary" to="/tematicas">Entrar en la obra <span aria-hidden="true">↗</span></RouterLink>
            <RouterLink class="button button-secondary" to="/galeria">Pasear por la galería</RouterLink>
          </div>
          <div v-else class="hero-actions">
            <button class="button button-primary" type="button" @click="emit('open-profile', 'register')">Crear cuenta <span aria-hidden="true">↗</span></button>
            <button class="button button-secondary" type="button" @click="emit('open-profile', 'login')">Ya tengo cuenta</button>
          </div>
          <div class="hero-note"><span aria-hidden="true"></span> {{ account.user ? (profile ? `El taller te recibe, ${profile}.` : 'No hace falta saber dibujar para empezar.') : 'Regístrate o inicia sesión para entrar al taller y guardar tus obras.' }}</div>
        </div>
      </div>
      <div class="hero-art" aria-hidden="true">
        <img :src="assetUrl('arte/surrealismo.svg')" alt="" />
        <span class="hero-sticker">prueba · mezcla · repite</span>
      </div>
    </section>

    <section class="section-pad container-main mx-auto">
      <div class="section-heading route-reveal">
        <div><p class="eyebrow">{{ account.user ? 'Elige una puerta' : 'Ejemplos del taller' }}</p><h2>{{ account.user ? 'Tres maneras de empezar a mirar.' : 'Mira algunos mundos para explorar.' }}</h2></div>
        <p>{{ account.user ? 'Escoge un paisaje, una pregunta o un color. El lienzo es tuyo y también puedes cambiar de idea.' : 'Estas temáticas son una muestra. Crea una cuenta para abrir los lienzos y empezar a dibujar.' }}</p>
      </div>
      <div class="theme-grid">
        <RouterLink v-for="theme in account.user ? catalog.temas : []" :key="theme.id" class="theme-card route-reveal" :to="`/lienzo/${theme.id}`">
          <div class="theme-image"><img :src="assetUrl(theme.cover)" :alt="theme.alt" loading="lazy" /></div>
          <div class="theme-copy">
            <div><h3>{{ theme.titulo }}</h3><p>{{ theme.frase }}</p></div>
            <span class="theme-arrow" aria-hidden="true">↗</span>
          </div>
        </RouterLink>
        <article v-for="theme in !account.user ? catalog.temas : []" :key="theme.id" class="theme-card route-reveal">
          <div class="theme-image"><img :src="assetUrl(theme.cover)" :alt="theme.alt" loading="lazy" /></div>
          <div class="theme-copy">
            <div><h3>{{ theme.titulo }}</h3><p>{{ theme.frase }}</p></div>
            <span class="small-note">Ejemplo</span>
          </div>
        </article>
      </div>
    </section>

    <section class="section-pad container-main mx-auto">
      <div class="intro-strip route-reveal">
        <div><p class="eyebrow">Una idea compartida cambia</p><h2>Las imágenes también pueden conversar.</h2></div>
        <div>
          <p v-if="account.user">Prueba una forma, deja una frase en el muro y mira cómo otra persona transforma la misma pregunta.</p>
          <p v-else>Al entrar en el taller tendrás acceso a las herramientas para crear y a los espacios de SaveArt.</p>
          <RouterLink v-if="account.user" class="text-button" to="/muro">Visitar el muro del taller <span aria-hidden="true">→</span></RouterLink>
          <button v-else class="text-button" type="button" @click="emit('open-profile', 'register')">Crear una cuenta para entrar <span aria-hidden="true">→</span></button>
        </div>
      </div>
      <div class="steps" aria-label="Cómo funciona SaveArt">
        <div class="step route-reveal"><b>01 / ELIGE</b><span>Una temática o una chispa para empezar.</span></div>
        <div class="step route-reveal"><b>02 / INTERVIENE</b><span>Dibuja, borra, añade una marca, vuelve atrás.</span></div>
        <div class="step route-reveal"><b>03 / GUARDA</b><span>Guarda tus obras en tu cuenta y vuelve a ellas al iniciar sesión.</span></div>
      </div>
    </section>

    <section class="section-pad container-main mx-auto">
      <div class="section-heading route-reveal">
        <div><p class="eyebrow">Un impulso para hoy</p><h2>Empieza con una pregunta.</h2></div>
      </div>
      <div class="prompt-card route-reveal" aria-live="polite">
        <p>{{ prompt || 'Elige un color, una forma y deja que aparezca una idea.' }}</p>
        <button v-if="account.user" type="button" @click="newPrompt">Otra chispa ↻</button>
      </div>
    </section>
  </div>
</template>
