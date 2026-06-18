/**
 * Wrapper de fetch autenticado para llamadas internas a /api/*.
 * En Server Components (SSR) usa la URL absoluta con el token.
 * En Client Components (browser) llama a la ruta relativa sin token
 * ya que el middleware sólo aplica a /api/* desde fuera del origen.
 *
 * NOTA: En Next.js 14 App Router, el middleware NO protege las rutas
 * cuando son llamadas desde Server Components en el mismo proceso.
 * Esta utilidad es para coherencia y para llamadas externas (Railway CLI, scripts).
 */

const BASE_URL =
  process.env.NEXT_PUBLIC_APP_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000')

const SECRET_KEY = process.env.DASHBOARD_SECRET_KEY

function buildHeaders(init?: HeadersInit): HeadersInit {
  const headers = new Headers(init)
  if (SECRET_KEY) {
    headers.set('Authorization', `Bearer ${SECRET_KEY}`)
  }
  headers.set('Content-Type', 'application/json')
  return headers
}

/**
 * fetch autenticado para llamadas server-side a rutas /api/*
 */
export async function fetchApi(
  path: string,
  init?: RequestInit
): Promise<Response> {
  const url = `${BASE_URL}${path}`
  return fetch(url, {
    ...init,
    headers: buildHeaders(init?.headers),
    cache: init?.cache ?? 'no-store',
  })
}
