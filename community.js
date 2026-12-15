import { computed, reactive, watch } from 'vue'
import { collection, deleteDoc, doc, getDocs, setDoc } from 'firebase/firestore'
import { account } from './account.js'
import { db } from '../firebase.js'

const STORE_KEYS = {
  profile: 'saveart.profile.v1',
  messages: 'saveart.messages.v1',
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
  messages: read(STORE_KEYS.messages, []),
  favorites: read(STORE_KEYS.favorites, []),
  lastNotice: '',
})

let worksLoadId = 0

watch(() => [account.user?.uid || null, account.ready], async ([uid, ready]) => {
  const loadId = ++worksLoadId
  state.works = []
  state.worksReady = false
  if (!ready) return
  if (!uid) {
    state.worksReady = true
    return
  }

  try {
    const snapshot = await getDocs(collection(db, 'users', uid, 'works'))
    if (loadId !== worksLoadId) return
    state.works = snapshot.docs.map((savedDoc) => ({
      ...savedDoc.data(),
      id: savedDoc.id,
      owned: true,
    }))
  } catch {
    if (loadId === worksLoadId) {
      state.lastNotice = 'No se pudieron cargar tus obras. Revisa las reglas de Firestore e inténtalo de nuevo.'
    }
  } finally {
    if (loadId === worksLoadId) state.worksReady = true
  }
}, { immediate: true })

watch(() => [account.user?.uid || null, account.alias], ([uid, alias]) => {
  if (!uid || !alias) return
  state.profile = alias
  persist(STORE_KEYS.profile, alias)
}, { immediate: true })

export function useCommunity() {
  function setProfile(alias) {
    const cleanAlias = alias.trim().slice(0, 24)
    if (!cleanAlias) return false
    state.profile = cleanAlias
    persist(STORE_KEYS.profile, cleanAlias)
    return true
  }

  function clearProfile() {
    state.profile = null
    try { localStorage.removeItem(STORE_KEYS.profile) } catch {}
  }

  async function saveWork(work) {
    const uid = account.user?.uid
    if (!uid) {
      state.lastNotice = 'Inicia sesión para guardar obras en tu cuenta.'
      return false
    }

    const record = { ...work, ownerUid: uid, owned: true }
    const size = new TextEncoder().encode(JSON.stringify(record)).length
    if (size > 900 * 1024) {
      state.lastNotice = 'Esta obra es demasiado grande para Firestore. Reduce la cantidad de trazos e inténtalo otra vez.'
      return false
    }

    try {
      await setDoc(doc(db, 'users', uid, 'works', work.id), record)
      state.works = [record, ...state.works.filter((saved) => saved.id !== work.id)]
      state.lastNotice = 'Tu obra quedó guardada en tu cuenta de SaveArt.'
      return true
    } catch {
      state.lastNotice = 'No se pudo guardar en Firestore. Revisa las reglas y vuelve a intentarlo.'
      return false
    }
  }

  async function deleteWork(id) {
    const uid = account.user?.uid
    if (!uid) return false
    try {
      await deleteDoc(doc(db, 'users', uid, 'works', id))
      state.works = state.works.filter((work) => work.id !== id)
      return true
    } catch {
      state.lastNotice = 'No se pudo eliminar la obra de tu cuenta.'
      return false
    }
  }

  function toggleFavorite(id) {
    state.favorites = state.favorites.includes(id)
      ? state.favorites.filter((item) => item !== id)
      : [...state.favorites, id]
    persist(STORE_KEYS.favorites, state.favorites)
  }

  function sendMessage(message) {
    const next = [...state.messages, message].slice(-80)
    if (!persist(STORE_KEYS.messages, next)) return false
    state.messages = next
    return true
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
  paused: typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
})
