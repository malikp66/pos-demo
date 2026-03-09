import { cn } from '@repo/ui/lib/utils'
import { useEffect } from 'react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import {
  data,
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  redirect,
  Scripts,
  ScrollRestoration,
} from 'react-router'
import { useChangeLanguage } from 'remix-i18next/react'
import type { Route } from './+types/root'
import './app.css'
import { RouterTopLoader } from './components/top-loader'
import { getInstance, i18nextMiddleware, localeCookie } from './middlewares/i8n'
import { getSession } from './session.server'

export const middleware = [i18nextMiddleware]

export async function loader({ context, request, params }: Route.LoaderArgs) {
  const i18next = getInstance(context)
  const url = new URL(request.url)
  const supportedLangs = ['en', 'id', 'ms']

  // Ambil param locale dari path
  const pathParts = url.pathname.split('/').filter(Boolean)
  const localeParam = pathParts[0]
  // Ambil locale dari cookie
  const cookieLocale = (await localeCookie.parse(request.headers.get('Cookie'))) || null

  // Urutan: param > cookie > default
  let redirectLang = 'id'
  if (localeParam && supportedLangs.includes(localeParam)) {
    redirectLang = localeParam
  } else if (cookieLocale && supportedLangs.includes(cookieLocale)) {
    redirectLang = cookieLocale
  }

  // Jika path tidak diawali localization
  if (!localeParam || !supportedLangs.includes(localeParam)) {
    // Build new path dengan menambahkan locale di depan, path tetap utuh
    let newPath = url.pathname
    // pastikan tidak double slash
    newPath = newPath.startsWith('/') ? newPath : `/${newPath}`
    return redirect(`/${redirectLang}${newPath}`, {
      headers: { 'Set-Cookie': await localeCookie.serialize(redirectLang) },
    })
  }

  const session = await getSession(request.headers.get('Cookie'))
  const flashSuccess = session.get('success')
  const flashError = session.get('error')

  // jika sudah match, set locale sesuai param
  await i18next.changeLanguage(localeParam)

  return data(
    {
      locale: localeParam,
      flash: {
        success: flashSuccess,
        error: flashError,
      },
    },
    { headers: { 'Set-Cookie': await localeCookie.serialize(localeParam) } },
  )
}

export const links: Route.LinksFunction = () => [
  { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
  {
    rel: 'preconnect',
    href: 'https://fonts.gstatic.com',
    crossOrigin: 'anonymous',
  },
  {
    rel: 'stylesheet',
    href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,200..800;1,200..800&family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap',
  },
]

export function Layout({ children }: { children: React.ReactNode }) {
  const { i18n } = useTranslation('common')

  return (
    <html lang={i18n.language}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body className={cn('antialiased relative')}>
        <RouterTopLoader />
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  )
}

export default function App({ loaderData }: Route.ComponentProps) {
  useChangeLanguage(loaderData.locale)

  useEffect(() => {
    if (loaderData?.flash.success) {
      toast.success(loaderData.flash?.success ?? '')
    }

    if (loaderData?.flash.error) {
      toast.error(loaderData.flash?.error ?? '')
    }
  }, [loaderData?.flash])

  return <Outlet />
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const is404 = isRouteErrorResponse(error) && error.status === 404
  const is500 =
    (isRouteErrorResponse(error) && error.status >= 500) ||
    (!isRouteErrorResponse(error) && error instanceof Error)

  const errorCode = isRouteErrorResponse(error) ? error.status : 500
  const errorMessage = is404
    ? 'Halaman tidak ditemukan'
    : isRouteErrorResponse(error)
      ? error.statusText
      : error instanceof Error
        ? error.message
        : 'Terjadi kesalahan tak terduga'

  const stack =
    import.meta.env.DEV && error instanceof Error && !isRouteErrorResponse(error)
      ? error.stack
      : undefined

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-12">
      {/* Glow BG */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[300px] h-[300px] rounded-full bg-amber-400/10 blur-[100px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
        {/* Logo */}
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 shadow-inner ring-1 ring-primary/20">
          <img src="/gands-logo.png" alt="Gands" className="w-10 object-contain" />
        </div>

        {/* Error Code */}
        <div className="text-7xl font-black text-foreground tracking-tighter mb-2 leading-none">
          {errorCode}
        </div>

        {/* Badge */}
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-4 ${
            is404
              ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
              : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
          }`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${is404 ? 'bg-amber-500' : 'bg-red-500'}`} />
          {is404 ? 'Halaman Tidak Ditemukan' : 'Internal Server Error'}
        </div>

        {/* Message */}
        <p className="text-muted-foreground text-sm leading-relaxed mb-8 max-w-[280px]">
          {is404
            ? 'Maaf, halaman yang Anda cari tidak ada atau sudah dipindahkan.'
            : `Terjadi kesalahan pada server kami. Tim kami sudah diberitahu dan segera memperbaikinya.`}
        </p>

        {/* Dev stack trace */}
        {stack && (
          <div className="w-full mb-6 text-left">
            <details className="group">
              <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground font-mono mb-2 select-none">
                ▶ Stack trace (dev mode)
              </summary>
              <pre className="text-xs bg-muted/50 rounded-xl p-3 overflow-x-auto border border-border/50 text-red-500 font-mono">
                <code>{stack}</code>
              </pre>
            </details>
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-3 w-full">
          <a
            href="/"
            className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-primary/20 hover:shadow-primary/30 transition-all active:scale-[0.98]"
          >
            🏠 Kembali ke Beranda
          </a>
          <a
            href="javascript:history.back()"
            className="w-full h-11 rounded-xl border border-border bg-card text-foreground font-medium text-sm flex items-center justify-center gap-2 hover:bg-muted transition-colors active:scale-[0.98]"
          >
            ← Halaman Sebelumnya
          </a>
        </div>
      </div>
    </main>
  )
}
