const API_BASE = import.meta.env.VITE_API_BASE || 'http://localhost:4000'

export async function api(path: string, opts: any = {}) {
  const token = localStorage.getItem('token')
  const headers = opts.headers || {}
  if (token) headers['Authorization'] = `Bearer ${token}`
  headers['Content-Type'] = headers['Content-Type'] || 'application/json'
  const res = await fetch(API_BASE + path, { ...opts, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw data
  return data
}
