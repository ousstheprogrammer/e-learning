const KEY = 'edusmart.token'
export const tokenStore = { get: () => localStorage.getItem(KEY), set: (t: string) => localStorage.setItem(KEY, t), clear: () => localStorage.removeItem(KEY) }

export class ApiError extends Error {
  status: number; detail: any
  constructor(status: number, message: string, detail?: any) { super(message); this.status = status; this.detail = detail }
}

export async function api<T = any>(path: string, opts: { method?: string; body?: any; form?: FormData } = {}): Promise<T> {
  const headers: Record<string, string> = {}
  const t = tokenStore.get()
  if (t) headers.Authorization = `Bearer ${t}`
  let body: any
  if (opts.form) body = opts.form
  else if (opts.body !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(opts.body) }
  let res: Response
  try { res = await fetch(`/api${path}`, { method: opts.method || (body ? 'POST' : 'GET'), headers, body }) }
  catch { throw new ApiError(0, "Impossible de joindre le serveur. Vérifiez que l'API est lancée.") }
  if (res.status === 401 && t) { tokenStore.clear(); window.dispatchEvent(new Event('edusmart:logout')) }
  if (!res.ok) {
    let d: any = null
    try { d = await res.json() } catch {}
    const detail = d?.detail
    const msg = typeof detail === 'string' ? detail : detail?.message || (Array.isArray(detail) ? detail.map((x: any) => x.msg).join(' · ') : `Erreur ${res.status}`)
    throw new ApiError(res.status, msg, detail)
  }
  return res.json()
}
export const fmtMin = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')}` : `${m} min`)
export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' })
export const fmtDay = (iso: string) => new Date(iso + 'T00:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
export const ago = (iso: string) => {
  const s = (Date.now() - new Date(iso + 'Z').getTime()) / 1000
  if (s < 60) return "à l'instant"; if (s < 3600) return `il y a ${Math.floor(s / 60)} min`
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`; return `il y a ${Math.floor(s / 86400)} j`
}
