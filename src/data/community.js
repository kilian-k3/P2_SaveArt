import { computed, reactive, watch } from 'vue'

import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore'

import { account } from './account.js'
import { db } from '../firebase.js'

const STORE_KEYS = {
  profile: 'saveart.profile.v1',
  favorites: 'saveart.favorites.v1',
}

// Leer datos del almacenamiento local.
function read(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

// Guardar datos en el almacenamiento local.
function persist(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

const state = reactive({
  profile: read(STORE_KEYS.profile, null),
  works: [],
  worksReady: false,
  messages: [],
  favorites: read(STORE_KEYS.favorites, []),
  lastNotice: '',
})

let worksLoadId = 0
let messagesUnsubscribe = null

// ==========================================
// CARGAR LAS OBRAS DEL USUARIO DESDE FIREBASE
// ==========================================

watch(
  () => [account.user?.uid || null, account.ready],

  async ([uid, ready]) => {
    const loadId = ++worksLoadId

    state.works = []
    state.worksReady = false

    if (!ready) return

    if (!uid) {
      state.worksReady = true
      return
    }

    try {
      const snapshot = await getDocs(
        collection(db, 'users', uid, 'works')
      )

      if (loadId !== worksLoadId) return

      state.works = snapshot.docs.map((savedDoc) => ({
        ...savedDoc.data(),
        id: savedDoc.id,
        owned: true,
      }))

    } catch (error) {
      console.error('Error cargando obras:', error)

      if (loadId === worksLoadId) {
        state.lastNotice =
          'No se pudieron cargar tus obras. Revisa las reglas de Firestore.'
      }

    } finally {
      if (loadId === worksLoadId) {
        state.worksReady = true
      }
    }
  },

  { immediate: true }
)

// ==========================================
// MANTENER EL ALIAS DEL USUARIO
// ==========================================

watch(
  () => [account.user?.uid || null, account.alias],

  ([uid, alias]) => {
    if (!uid || !alias) return

    state.profile = alias
    persist(STORE_KEYS.profile, alias)
  },

  { immediate: true }
)

// ==========================================
// ESCUCHAR LAS PUBLICACIONES EN TIEMPO REAL
// ==========================================

watch(
  () => [account.user?.uid || null, account.ready],

  ([uid, ready]) => {
    if (messagesUnsubscribe) {
      messagesUnsubscribe()
      messagesUnsubscribe = null
    }

    state.messages = []

    if (!ready || !uid) return

    const messagesQuery = query(
      collection(db, 'posts'),
      orderBy('createdAt', 'asc')
    )

    messagesUnsubscribe = onSnapshot(
      messagesQuery,

      (snapshot) => {
        state.messages = snapshot.docs.map((messageDoc) => ({
          id: messageDoc.id,
          ...messageDoc.data(),
        }))
      },

      (error) => {
        console.error('Error cargando el muro:', error)

        state.lastNotice =
          'No se pudieron cargar los mensajes del muro.'
      }
    )
  },

  { immediate: true }
)

// ==========================================
// COMPOSABLE PRINCIPAL
// ==========================================

export function useCommunity() {

  // Establecer el perfil.
  function setProfile(alias) {
    const cleanAlias = alias.trim().slice(0, 24)

    if (!cleanAlias) return false

    state.profile = cleanAlias
    persist(STORE_KEYS.profile, cleanAlias)

    return true
  }

  // Eliminar el perfil local.
  function clearProfile() {
    state.profile = null

    try {
      localStorage.removeItem(STORE_KEYS.profile)
    } catch {}
  }

  // ==========================================
  // GUARDAR UNA OBRA
  // ==========================================

  async function saveWork(work) {
    const uid = account.user?.uid

    if (!uid) {
      state.lastNotice =
        'Inicia sesión para guardar obras en tu cuenta.'

      return false
    }

    const record = {
      ...work,
      ownerUid: uid,
      owned: true,
    }

    const size = new TextEncoder().encode(
      JSON.stringify(record)
    ).length

    if (size > 900 * 1024) {
      state.lastNotice =
        'Esta obra es demasiado grande para Firestore.'

      return false
    }

    try {
      await setDoc(
        doc(db, 'users', uid, 'works', work.id),
        record
      )

      state.works = [
        record,
        ...state.works.filter(
          (saved) => saved.id !== work.id
        ),
      ]

      state.lastNotice =
        'Tu obra quedó guardada en SaveArt.'

      return true

    } catch (error) {
      console.error('Error guardando obra:', error)

      state.lastNotice =
        'No se pudo guardar la obra.'

      return false
    }
  }

  // ==========================================
  // ELIMINAR UNA OBRA
  // ==========================================

  async function deleteWork(id) {
    const uid = account.user?.uid

    if (!uid) return false

    try {
      await deleteDoc(
        doc(db, 'users', uid, 'works', id)
      )

      state.works = state.works.filter(
        (work) => work.id !== id
      )

      return true

    } catch (error) {
      console.error('Error eliminando obra:', error)

      state.lastNotice =
        'No se pudo eliminar la obra.'

      return false
    }
  }

  // ==========================================
  // GESTIONAR FAVORITOS
  // ==========================================

  function toggleFavorite(id) {
    state.favorites = state.favorites.includes(id)
      ? state.favorites.filter(
          (item) => item !== id
        )
      : [...state.favorites, id]

    persist(STORE_KEYS.favorites, state.favorites)
  }

  // ==========================================
  // PUBLICAR MENSAJES EN EL MURO
  // ==========================================

  async function sendMessage(message) {
    const uid = account.user?.uid

    if (!uid) {
      state.lastNotice =
        'Inicia sesión para publicar mensajes.'

      return false
    }

    try {
      console.log(
        'Proyecto Firebase:',
        db.app.options.projectId
      )

      console.log(
        'Usuario conectado:',
        uid
      )

      console.log(
        'Intentando publicar mensaje...'
      )

      const documentRef = await addDoc(
        collection(db, 'posts'),
        {
          uid,
          alias: message.alias,
          texto: message.texto,
          hora: message.hora,
          createdAt: serverTimestamp(),
        }
      )

      console.log(
        'Mensaje guardado correctamente:',
        documentRef.path
      )

      state.lastNotice =
        'Mensaje publicado correctamente.'

      return true

    } catch (error) {
      console.error(
        'ERROR PUBLICANDO:',
        error
      )

      state.lastNotice =
        `Error: ${error.code || error.message}`

      return false
    }
  }

  // ==========================================
  // DATOS Y FUNCIONES DISPONIBLES
  // ==========================================

  return {
    profile: computed(() => state.profile),

    works: computed(() => state.works),

    worksReady: computed(() => state.worksReady),

    messages: computed(() => state.messages),

    favorites: computed(() => state.favorites),

    lastNotice: computed(() => state.lastNotice),

    setProfile,
    clearProfile,
    saveWork,
    deleteWork,
    toggleFavorite,
    sendMessage,
  }
}

// ==========================================
// CONFIGURACIÓN DE ANIMACIONES
// ==========================================

export const motion = reactive({
  paused:
    typeof window !== 'undefined' &&
    window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches,
})
