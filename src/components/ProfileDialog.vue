<script setup>
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import { account, registerAccount, saveAccountAlias, signInAccount, signOutAccount } from '../data/account.js'
import { useCommunity } from '../data/community.js'

const props = defineProps({
  open: Boolean,
  initialMode: { type: String, default: 'register' },
})
const emit = defineEmits(['close'])
const { profile, setProfile, clearProfile } = useCommunity()
const mode = ref('register')
const email = ref('')
const password = ref('')
const alias = ref('')
const error = ref('')
const busy = ref(false)
const emailInput = ref(null)
const aliasInput = ref(null)

function friendlyError(reason) {
  if (reason?.code === 'auth/email-already-in-use') return 'Ya existe una cuenta con ese correo. Prueba iniciar sesión.'
  if (reason?.code === 'auth/invalid-email') return 'Escribe un correo válido.'
  if (reason?.code === 'auth/weak-password') return 'La contraseña debe tener al menos 6 caracteres.'
  if (reason?.code === 'auth/invalid-credential') return 'El correo o la contraseña no coinciden.'
  if (reason?.code === 'auth/operation-not-allowed') return 'Activa Correo electrónico/contraseña en los métodos de acceso de Firebase Authentication.'
  if (reason?.code === 'auth/network-request-failed') return 'No se pudo conectar. Comprueba tu conexión e inténtalo otra vez.'
  if (reason?.code === 'permission-denied') return 'Firebase ha rechazado el acceso. Comprueba las reglas de Firestore.'
  return reason?.message || 'No se pudo completar la operación. Inténtalo otra vez.'
}

async function submit() {
  if (busy.value) return
  error.value = ''
  busy.value = true

  try {
    if (account.user) {
      const savedAlias = await saveAccountAlias(alias.value)
      setProfile(savedAlias)
      emit('close')
      return
    }

    if (mode.value === 'register') {
      const cleanAlias = alias.value.trim().slice(0, 24)
      await registerAccount({ email: email.value, password: password.value, alias: cleanAlias })
      setProfile(cleanAlias)
      emit('close')
      return
    }

    const result = await signInAccount({ email: email.value, password: password.value })
    if (result.alias) {
      setProfile(result.alias)
      emit('close')
    } else {
      alias.value = profile.value || ''
      error.value = 'La cuenta no tiene alias guardado. Añade uno aquí para completar tu perfil.'
    }
  } catch (reason) {
    error.value = friendlyError(reason)
  } finally {
    busy.value = false
  }
}

async function logout() {
  error.value = ''
  busy.value = true
  try {
    await signOutAccount()
    clearProfile()
    emit('close')
  } catch (reason) {
    error.value = friendlyError(reason)
  } finally {
    busy.value = false
  }
}

function onKeydown(event) {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => window.addEventListener('keydown', onKeydown))
onUnmounted(() => window.removeEventListener('keydown', onKeydown))

async function focusInput() {
  if (!props.open) return
  error.value = ''
  if (account.user) alias.value = account.alias || profile.value || ''
  await nextTick()
  if (account.user || mode.value === 'register') aliasInput.value?.focus()
  else emailInput.value?.focus()
}

watch(() => [props.open, account.user?.uid, account.alias, account.ready, mode.value], focusInput, { immediate: true })
watch(() => props.open, (open) => {
  if (open) mode.value = props.initialMode === 'login' ? 'login' : 'register'
})
</script>

<template>
  <Teleport to="body">
    <div v-if="open" class="dialog-backdrop" @click.self="emit('close')">
      <section class="profile-dialog" role="dialog" aria-modal="true" aria-labelledby="profile-title">
        <button class="dialog-close" type="button" aria-label="Cerrar" @click="emit('close')">×</button>
        <p class="eyebrow">Tu rincón en el taller</p>

        <template v-if="!account.ready">
          <h2 id="profile-title">Comprobando tu cuenta…</h2>
          <p role="status">Un momento, estamos recuperando tu sesión.</p>
        </template>

        <template v-else-if="account.user">
          <h2 id="profile-title">Tu cuenta SaveArt</h2>
          <p>Sesión iniciada como <strong>{{ account.user.email }}</strong>. Tus obras se guardan en esta cuenta.</p>
          <form @submit.prevent="submit">
            <label for="artist-alias">Alias artístico</label>
            <input id="artist-alias" ref="aliasInput" v-model="alias" maxlength="24" required autocomplete="nickname" placeholder="Por ejemplo, LápizAzul" />
            <p v-if="account.profileMissing" class="small-note">Completa el alias para crear el perfil que falta en Firestore.</p>
            <p v-if="error" class="notice" role="alert">{{ error }}</p>
            <div class="dialog-actions">
              <button class="button button-secondary" type="button" :disabled="busy" @click="logout">Cerrar sesión</button>
              <button class="button button-primary" type="submit" :disabled="busy">{{ busy ? 'Guardando…' : 'Guardar alias' }}</button>
            </div>
          </form>
        </template>

        <template v-else>
          <h2 id="profile-title">{{ mode === 'register' ? 'Crea tu cuenta artística' : 'Vuelve al taller' }}</h2>
          <p>{{ mode === 'register' ? 'Regístrate para guardar tus obras en tu cuenta y recuperarlas al iniciar sesión.' : 'Inicia sesión para ver las obras de tu cuenta.' }}</p>
          <div class="account-tabs" role="group" aria-label="Acceso a la cuenta">
            <button class="text-button" type="button" :aria-pressed="mode === 'register'" @click="mode = 'register'; error = ''">Crear cuenta</button>
            <button class="text-button" type="button" :aria-pressed="mode === 'login'" @click="mode = 'login'; error = ''">Iniciar sesión</button>
          </div>
          <form @submit.prevent="submit">
            <template v-if="mode === 'register'">
              <label for="artist-alias">Alias artístico</label>
              <input id="artist-alias" ref="aliasInput" v-model="alias" maxlength="24" required autocomplete="nickname" placeholder="Por ejemplo, LápizAzul" />
            </template>
            <label for="account-email">Correo electrónico</label>
            <input id="account-email" ref="emailInput" v-model="email" type="email" required autocomplete="email" placeholder="tu@correo.com" />
            <label for="account-password">Contraseña</label>
            <input id="account-password" v-model="password" type="password" required minlength="6" :autocomplete="mode === 'register' ? 'new-password' : 'current-password'" placeholder="Al menos 6 caracteres" />
            <p v-if="error" class="notice" role="alert">{{ error }}</p>
            <div class="dialog-actions">
              <button class="button button-secondary" type="button" :disabled="busy" @click="emit('close')">Ahora no</button>
              <button class="button button-primary" type="submit" :disabled="busy">{{ busy ? 'Un momento…' : mode === 'register' ? 'Crear cuenta' : 'Iniciar sesión' }}</button>
            </div>
          </form>
          <p class="small-note">La contraseña la gestiona Firebase Authentication; SaveArt no la guarda en Firestore.</p>
        </template>
      </section>
    </div>
  </Teleport>
</template>
