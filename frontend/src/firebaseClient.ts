import { initializeApp } from 'firebase/app'
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut as fbSignOut } from 'firebase/auth'

export function initFirebaseClient() {
  if (typeof window === 'undefined') return
  try {
    const enabled = import.meta.env.VITE_USE_FIREBASE_AUTH === 'true'
    if (!enabled) return
    const cfgRaw = import.meta.env.VITE_FIREBASE_CONFIG || ''
    if (!cfgRaw) {
      console.warn('VITE_FIREBASE_CONFIG not set')
      return
    }
    const cfg = JSON.parse(cfgRaw)
    initializeApp(cfg)
    console.log('Firebase client initialized')
  } catch (e) {
    console.error('Failed to init Firebase client', e)
  }
}

export async function getIdToken(): Promise<string | null> {
  try {
    const auth = getAuth()
    const user = auth.currentUser
    if (!user) return null
    return await user.getIdToken()
  } catch (e) {
    console.error('Failed to get ID token', e)
    return null
  }
}

export async function signInEmail(email: string, password: string) {
  const auth = getAuth()
  return await signInWithEmailAndPassword(auth, email, password)
}

export async function signUpEmail(email: string, password: string) {
  const auth = getAuth()
  return await createUserWithEmailAndPassword(auth, email, password)
}

export async function signInWithGoogle() {
  const auth = getAuth()
  const provider = new GoogleAuthProvider()
  return await signInWithPopup(auth, provider)
}

export async function signOut() {
  const auth = getAuth()
  return await fbSignOut(auth)
}
