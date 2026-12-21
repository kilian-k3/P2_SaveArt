import { computed, reactive, watch } from 'vue'

import {
  collection,
  limit,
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

function read(key, fallback) {
  try {
    const value = localStorage.getItem(key)
    return value ? JSON.parse(value) : fallback
  } catch {
    return fallback
  }
}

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

// CARGAR LAS OBRAS DEL USUARIO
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
      console.error('ERROR CARGANDO OBRAS:', error)

      if (loadId === worksLoadId) {
        state.lastNotice = `Error cargando obras: ${error.code || error.message}`
      }

    } finally {
      if (loadId === worksLoadId) {
        state.worksReady = true
      }
    }
  },
  { immediate: true }
)

// MANTENER EL ALIAS DEL USUARIO
watch(
  () => [account.user?.uid || null, account.alias],
  ([uid, alias]) => {
    if (!uid || !alias) return

    state.profile = alias
    persist(STORE_KEYS.profile, alias)
  },
  { immediate: true }
)

// ESCUCHAR EL MURO EN TIEMPO REAL
watch(
  () => [account.user?.uid || null, account.ready],
  ([uid, ready]) => {
    if (messagesUnsubscribe) {
      messagesUnsubscribe()
      messagesUnsubscribe = null
    }

    state.messages = []

    if (!ready || !uid) return

    console.log('Conectando al muro de SaveArt...')

    const messagesQuery = query(
      collection(db, 'posts'),
      orderBy('createdAt', 'desc'),
      limit(100)
    )

    messagesUnsubscribe = onSnapshot(
      messagesQuery,
      (snapshot) => {
        console.log('Mensajes recibidos:', snapshot.size)

        state.messages = snapshot.docs.map((messageDoc) => ({
          id: messageDoc.id,
          ...messageDoc.data(),
        })).reverse()

        state.lastNotice = ''
      },
      (error) => {
        console.error('ERROR ESCUCHANDO EL MURO:', error)

        state.lastNotice = `Error del muro: ${error.code || error.message}`
      }
    )
  },
  { immediate: true }
)

export function useCommunity() {

  // CONFIGURAR PERFIL
  function setProfile(alias) {
    const cleanAlias = alias.trim().slice(0, 24)

    if (!cleanAlias) return false

    state.profile = cleanAlias
    persist(STORE_KEYS.profile, cleanAlias)

    return true
  }

  function clearProfile() {
    state.profile = null

    try {
      localStorage.removeItem(STORE_KEYS.profile)
    } catch {}
  }

  // GUARDAR UNA OBRA
  async function saveWork(work) {
    const uid = account.user?.uid

    if (!uid) {
      state.lastNotice = 'Inicia sesión para guardar obras.'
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
      state.lastNotice = 'Esta obra es demasiado grande para Firestore.'
      return false
    }

    try {
      await setDoc(
        doc(db, 'users', uid, 'works', work.id),
        record
      )

      state.works = [
        record,
        ...state.works.filter((saved) => saved.id !== work.id),
      ]

      state.lastNotice = 'Tu obra quedó guardada en SaveArt.'
      return true

    } catch (error) {
      console.error('ERROR GUARDANDO OBRA:', error)

      state.lastNotice = `Error guardando obra: ${error.code || error.message}`
      return false
    }
  }

  // ELIMINAR UNA OBRA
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
      console.error('ERROR ELIMINANDO OBRA:', error)

      state.lastNotice = `Error eliminando obra: ${error.code || error.message}`
      return false
    }
  }

  // FAVORITOS
  function toggleFavorite(id) {
    state.favorites = state.favorites.includes(id)
      ? state.favorites.filter((item) => item !== id)
      : [...state.favorites, id]

    persist(STORE_KEYS.favorites, state.favorites)
  }

  // ENVIAR UN MENSAJE AL CHAT
  async function sendMessage(message) {
    const uid = account.user?.uid

    if (!uid) {
      state.lastNotice = 'Inicia sesión para publicar mensajes.'
      return false
    }

    try {
      const documentRef = await addDoc(
        collection(db, 'posts'),
        {
          uid,
          alias: account.alias || message.alias,
          texto: message.texto,
          hora: message.hora,
          createdAt: serverTimestamp(),
        }
      )

      console.log('MENSAJE PUBLICADO:', documentRef.id)

      state.lastNotice = 'Mensaje publicado correctamente.'
      return true

    } catch (error) {
      console.error('ERROR AL PUBLICAR MENSAJE:', error)

      state.lastNotice = `Error al publicar: ${error.code || error.message}`
      return false
    }
  }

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

export const motion = reactive({
  paused:
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
})
