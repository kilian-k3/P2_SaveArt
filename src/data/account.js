import { reactive, readonly } from 'vue'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth, db } from '../firebase.js'

const state = reactive({
  user: null,
  alias: null,
  ready: false,
  profileMissing: false,
})

onAuthStateChanged(auth, async (user) => {
  state.ready = false
  state.user = user
  state.alias = null
  state.profileMissing = false

  if (!user) {
    state.ready = true
    return
  }

  try {
    const profileSnapshot = await getDoc(doc(db, 'users', user.uid))
    if (state.user?.uid !== user.uid) return

    state.alias = profileSnapshot.exists()
      ? profileSnapshot.data().alias || user.displayName || null
      : user.displayName || null
    state.profileMissing = !profileSnapshot.exists()
  } catch {
    if (state.user?.uid === user.uid) {
      state.alias = user.displayName || null
      state.profileMissing = true
    }
  } finally {
    if (state.user?.uid === user.uid) state.ready = true
  }
})

export const account = readonly(state)

export async function registerAccount({ email, password, alias }) {
  const cleanAlias = alias.trim().slice(0, 24)
  const credential = await createUserWithEmailAndPassword(auth, email.trim(), password)
  await updateProfile(credential.user, { displayName: cleanAlias })
  await setDoc(doc(db, 'users', credential.user.uid), {
    email: credential.user.email,
    alias: cleanAlias,
    createdAt: serverTimestamp(),
  })

  state.user = credential.user
  state.alias = cleanAlias
  state.ready = true
  state.profileMissing = false
  return credential.user
}

export async function signInAccount({ email, password }) {
  const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
  const profileSnapshot = await getDoc(doc(db, 'users', credential.user.uid))
  const alias = profileSnapshot.exists()
    ? profileSnapshot.data().alias || credential.user.displayName || null
    : credential.user.displayName || null

  state.user = credential.user
  state.alias = alias
  state.ready = true
  state.profileMissing = !profileSnapshot.exists()
  return { user: credential.user, alias }
}

export async function saveAccountAlias(alias) {
  const user = auth.currentUser
  const cleanAlias = alias.trim().slice(0, 24)
  if (!user) throw new Error('Inicia sesión para guardar tu alias.')
  if (!cleanAlias) throw new Error('Escribe un alias artístico.')

  await setDoc(doc(db, 'users', user.uid), {
    email: user.email,
    alias: cleanAlias,
  }, { merge: true })
  await updateProfile(user, { displayName: cleanAlias })

  state.user = user
  state.alias = cleanAlias
  state.ready = true
  state.profileMissing = false
  return cleanAlias
}

export async function signOutAccount() {
  await signOut(auth)
}
