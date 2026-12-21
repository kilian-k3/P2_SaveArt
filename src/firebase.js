import { initializeApp } from 'firebase/app'
import { browserSessionPersistence, initializeAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

const firebaseConfig = {
  apiKey: 'AIzaSyB_im6NO_ANRP2u-FkRSp6M80BOZnKz71A',
  authDomain: 'p2-saveart.firebaseapp.com',
  projectId: 'p2-saveart',
  storageBucket: 'p2-saveart.firebasestorage.app',
  messagingSenderId: '795816902978',
  appId: '1:795816902978:web:d830370310ea22f94a48db',
  measurementId: 'G-2W13T2FGNQ',
}

const app = initializeApp(firebaseConfig)

// Mantiene el acceso durante la pestaña actual y lo olvida al cerrarla.
export const auth = initializeAuth(app, { persistence: browserSessionPersistence })
export const db = getFirestore(app)
