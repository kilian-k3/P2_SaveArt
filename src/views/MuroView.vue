<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useCommunity } from '../data/community.js'

const draft = ref('')
const notice = ref('')
const liveRegion = ref(null)

const { profile, messages, sendMessage } = useCommunity()

const timeline = computed(() => messages.value)

watch(
  () => timeline.value.length,
  async () => {
    await nextTick()

    liveRegion.value?.scrollTo({
      top: liveRegion.value.scrollHeight,
      behavior: 'smooth',
    })
  }
)

async function submitMessage() {
  const text = draft.value.trim()

  if (!profile.value) {
    notice.value = 'Elige primero un alias desde el menú para dejar tu mensaje.'
    return
  }

  if (!text) {
    notice.value = 'Escribe una idea antes de enviarla.'
    return
  }

  if (text.length > 180) {
    notice.value = 'El mensaje puede tener hasta 180 caracteres.'
    return
  }

  const now = new Date()

  const message = {
    alias: profile.value,
    texto: text,
    hora: now.toLocaleTimeString('es-ES', {
      hour: '2-digit',
      minute: '2-digit',
    }),
  }

  const success = await sendMessage(message)

  if (success) {
    draft.value = ''
    notice.value = 'Tu mensaje se ha publicado correctamente.'
  } else {
    notice.value = 'No se ha podido publicar el mensaje. Inténtalo de nuevo.'
  }
}
</script>

<template>
  <div class="container-main mx-auto">

    <header class="page-heading route-reveal">
      <p class="eyebrow">Punto de encuentro</p>

      <h1>Una idea también puede ser respuesta.</h1>

      <p>
        Comparte tus ideas y descubre lo que están creando
        y pensando otros miembros de SaveArt.
      </p>
    </header>

    <section class="community-layout">

      <div class="route-reveal">

        <div
          ref="liveRegion"
          class="message-board"
          role="log"
          aria-label="Mensajes del muro del taller"
          aria-live="polite"
          aria-relevant="additions"
        >

          <article
            v-for="message in timeline"
            :key="message.id"
            class="message"
          >

            <div class="message-meta">
              <strong>{{ message.alias }}</strong>

              <time>{{ message.hora }}</time>
            </div>

            <p>{{ message.texto }}</p>

          </article>

          <p v-if="timeline.length === 0" class="small-note">
            Todavía no hay publicaciones. ¡Sé el primero en compartir una idea!
          </p>

        </div>

        <form class="chat-form" @submit.prevent="submitMessage">

          <label class="sr-only" for="message-text">
            Tu mensaje para el muro
          </label>

          <textarea
            id="message-text"
            v-model="draft"
            maxlength="180"
            rows="2"
            placeholder="¿Qué idea te llevas?"
            :aria-describedby="'message-help'"
            @keydown.meta.enter.prevent="submitMessage"
            @keydown.ctrl.enter.prevent="submitMessage"
          ></textarea>

          <button
            class="button button-primary"
            type="submit"
          >
            Dejar una frase
          </button>

        </form>

        <p id="message-help" class="small-note">
          {{ draft.length }}/180 caracteres ·
          Ctrl/⌘ + Enter para enviar.
        </p>

        <p class="notice" role="status" aria-live="polite">
          {{ notice }}
        </p>

      </div>

      <aside class="chat-note route-reveal">

        <p class="eyebrow">Acuerdo del taller</p>

        <h2>Deja sitio a otras miradas.</h2>

        <p>
          Un espacio creativo funciona mejor cuando cuidamos
          la conversación y las obras ajenas.
        </p>

        <ul>
          <li>Habla de la obra con respeto.</li>
          <li>Comparte ideas, no datos personales.</li>
          <li>Comparte tus pensamientos con la comunidad.</li>
        </ul>

      </aside>

    </section>

  </div>
</template>