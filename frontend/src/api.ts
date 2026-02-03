const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000'
import { initFirebaseClient, getIdToken } from './firebaseClient'

if (import.meta.env.VITE_USE_FIREBASE_AUTH === 'true') initFirebaseClient()

export async function api(path: string, opts: any = {}) {
  let token: string | null = null
  const headers = opts.headers || {}

  if (import.meta.env.VITE_USE_FIREBASE_AUTH === 'true') {
    try { token = await getIdToken() } catch (e) { token = null }
  }

  if (!token) token = localStorage.getItem('token')
  if (token) headers['Authorization'] = `Bearer ${token}`
  headers['Content-Type'] = headers['Content-Type'] || 'application/json'
  const res = await fetch(API_BASE + path, { ...opts, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw data
  return data
}
