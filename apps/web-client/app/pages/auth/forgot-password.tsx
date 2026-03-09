import { Button } from '@repo/ui/components/ui/button'
import { ShieldAlertIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router'
import { getInstance } from '~/middlewares/i8n'
import type { Route } from './+types/forgot-password'

export async function loader({ context }: Route.LoaderArgs) {
  const { _t } = getInstance(context)

  return {
    meta: {
      title: `${t('appName', { ns: 'common' })} | Lupa Kata Sandi`,
      description: 'Halaman lupa kata sandi.',
    },
  }
}

export default function ForgotPassword({ loaderData }: Route.ComponentProps) {
  const { _t } = useTranslation('common')

  return (
    <>
      <title>{loaderData?.meta.title}</title>
      <meta property="og:title" content={loaderData.meta.title} />
      <meta name="description" content={loaderData.meta.description} />

      <main className="container mx-auto p-6 md:p-0 flex items-center justify-center min-h-[70vh]">
        <div className="max-w-md w-full bg-white shadow-md rounded-xl p-8 text-center space-y-6">
          <div className="flex justify-center">
            <div className="p-4 bg-orange-100/50 rounded-full">
              <ShieldAlertIcon className="w-12 h-12 text-orange-500" />
            </div>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-slate-800">Lupa Kata Sandi?</h1>
            <p className="text-slate-600 text-sm leading-relaxed">
              Karena akun aplikasi ini adalah akun kasir untuk pegawai cabang, Anda tidak dapat
              mereset kata sandi sendiri demi keamanan.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-100 rounded-lg p-4">
            <p className="text-sm font-medium text-slate-700">
              Silakan hubungi{' '}
              <span className="text-primary font-bold">Administrator atau Pemilik Konter</span> Anda
              untuk meminta reset kata sandi baru.
            </p>
          </div>

          <div className="pt-4">
            <Button asChild className="w-full" variant="outline">
              <Link to="/auth/login">Kembali ke Halaman Login</Link>
            </Button>
          </div>
        </div>
      </main>
    </>
  )
}
