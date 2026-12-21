<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { useCommunity } from '../data/community.js'
import { account } from '../data/account.js'

const draft = ref('')
const notice = ref('')
const liveRegion = ref(null)

const { profile, messages, sendMessage } = useCommunity()

const timeline = computed(() => messages.value)
const accountUid = computed(() => account.user?.uid)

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
    notice.value = 'Completa tu alias desde el menú antes de escribir en el chat.'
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
    notice.value = 'Mensaje enviado.'
  } else {
    notice.value = 'No se ha podido enviar el mensaje. Inténtalo de nuevo.'
  }
}
</script>

<template>
  <div class="container-main mx-auto">

    <header class="page-heading route-reveal">
      <p class="eyebrow">Chat en directo</p>

      <h1>Conversa con el taller.</h1>

      <p>
        Los mensajes aparecen en tiempo real para todas las personas con sesión iniciada.
      </p>
    </header>

    <section class="community-layout">

      <div class="route-reveal">

        <div
          ref="liveRegion"
          class="message-board"
          role="log"
          aria-label="Chat en directo de SaveArt"
          aria-live="polite"
          aria-relevant="additions"
        >

          <article
            v-for="message in timeline"
            :key="message.id"
            class="message"
            :class="{ 'message-own': message.uid === accountUid }"
          >

            <div class="message-meta">
              <strong>{{ message.alias }}</strong>

              <time>{{ message.hora }}</time>
            </div>

            <p>{{ message.texto }}</p>

          </article>

          <p v-if="timeline.length === 0" class="small-note">
            El chat está vacío. ¡Empieza la conversación!
          </p>

        </div>

        <form class="chat-form" @submit.prevent="submitMessage">

          <label class="sr-only" for="message-text">
            Tu mensaje para el chat
          </label>

          <textarea
            id="message-text"
            v-model="draft"
            maxlength="180"
            rows="2"
            placeholder="Escribe un mensaje…"
            :aria-describedby="'message-help'"
            @keydown.meta.enter.prevent="submitMessage"
            @keydown.ctrl.enter.prevent="submitMessage"
          ></textarea>

          <button
            class="button button-primary"
            type="submit"
          >
            Enviar mensaje
          </button>

        </form>

        <p id="message-help" class="small-note">
          {{ draft.length }}/180 caracteres · Ctrl/⌘ + Enter para enviar.
        </p>

        <p class="notice" role="status" aria-live="polite">
          {{ notice }}
        </p>

      </div>

      <aside class="chat-note route-reveal">

        <p class="eyebrow">Acuerdo del taller</p>

        <h2>Un espacio para conversar.</h2>

        <p>
          Un espacio creativo funciona mejor cuando cuidamos
          la conversación y las obras ajenas.
        </p>

        <ul>
          <li>Habla de la obra con respeto.</li>
          <li>Comparte ideas, no datos personales.</li>
          <li>Cuida tu privacidad y la de otras personas.</li>
        </ul>

      </aside>

    </section>

  </div>
</template>
