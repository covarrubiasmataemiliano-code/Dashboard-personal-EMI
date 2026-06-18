import { NextRequest, NextResponse } from 'next/server'

/**
 * Dashboard Auth Middleware
 *
 * Protege todas las rutas /api/* con una API Key.
 * El cliente debe enviar el header: Authorization: Bearer <DASHBOARD_SECRET_KEY>
 *
 * Para el acceso desde el navegador (páginas), se permite acceso libre
 * ya que el frontend está en el mismo origen y las llamadas fetch
 * a /api/* incluyen automáticamente el token desde las variables de entorno
 * en el servidor (Server Components / Route Handlers).
 *
 * Configura DASHBOARD_SECRET_KEY en las variables de entorno de Vercel.
 */
export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Sólo proteger rutas API
  if (pathname.startsWith('/api')) {
    const secretKey = process.env.DASHBOARD_SECRET_KEY

    // Si no hay clave configurada, bloquear en producción
    if (!secretKey && process.env.NODE_ENV === 'production') {
      return NextResponse.json(
        { error: 'Server misconfiguration: DASHBOARD_SECRET_KEY is not set' },
        { status: 500 }
      )
    }

    // En desarrollo sin clave configurada → permitir (DX friendly)
    if (!secretKey && process.env.NODE_ENV !== 'production') {
      return NextResponse.next()
    }

    const authHeader = req.headers.get('authorization')
    const token = authHeader?.startsWith('Bearer ')
      ? authHeader.slice(7)
      : null

    if (token !== secretKey) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/api/:path*'],
}
