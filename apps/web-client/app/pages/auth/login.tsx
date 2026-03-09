import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@repo/ui/components/ui/button'
import { Input } from '@repo/ui/components/ui/input'
import { useQueryClient } from '@tanstack/react-query'
import { useAtom } from 'jotai'
import { EyeIcon, EyeOffIcon, LockKeyholeIcon, UserIcon } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { Link, useNavigate } from 'react-router'
import { z } from 'zod'
import { useFormMutation } from '~/hooks/use-form-mutation'
import { getInstance } from '~/middlewares/i8n'
import { authTokenAtom } from '~/store/token'
import { apiClient } from '~/utils/axios'
import type { Route } from './+types/login'

const schema = z.object({
  username: z.string().min(3, 'Username minimal 3 karakter'),
  password: z
    .string()
    .min(8, 'Minimal 8 karakter')
    .regex(/[a-z]/, 'Harus ada huruf kecil')
    .regex(/[A-Z]/, 'Harus ada huruf besar')
    .regex(/[0-9]/, 'Harus ada angka')
    .regex(/[\W_]/, 'Harus ada karakter khusus'),
})

type Schema = z.infer<typeof schema>

export async function loader({ context }: Route.LoaderArgs) {
  const { t } = getInstance(context)

  return {
    meta: {
      title: `${t('appName', { ns: 'common' })} | Login`,
      description:
        'Login ke Gands untuk membeli pulsa, voucher game, dan berbagai produk PPOB dengan mudah dan aman.',
    },
  }
}

export default function Login({ loaderData }: Route.ComponentProps) {
  const { t, i18n } = useTranslation('login')
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [, setAuthToken] = useAtom(authTokenAtom)
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm({
    resolver: zodResolver(schema),
  })

  const login = useFormMutation({
    form,
    mutationKey: ['login'],
    mutationFn: async (data: Schema) =>
      apiClient
        .post('/auth/login', data)
        .then((res) => res.data.data)
        .catch((err) => {
          throw new Error(err.response?.data?.message || 'Login failed. Please try again.')
        }),
    onError: (error) => {
      toast.error(error.message)
    },
    onSuccess: (data) => {
      toast.success(t('loginSuccess'))
      setAuthToken({
        accessToken: data.access_token,
        accessTokenExpiresAt: data.access_token_expired_at,
        refreshToken: data.refresh_token,
        refreshTokenExpiresAt: data.refresh_token_expired_at,
      })
      queryClient.invalidateQueries({
        queryKey: ['userAtom'],
        exact: false,
      })
      form.reset()

      if (data.user.role === 'ADMIN') {
        navigate(`/${i18n.language}/admin`, { replace: true })
      } else {
        navigate(`/${i18n.language}`, { replace: true })
      }
    },
  })

  const handleSubmit = (data: Schema) => {
    login.mutate(data)
  }

  return (
    <>
      <title>{loaderData?.meta.title}</title>
      <meta property="og:title" content={loaderData.meta.title} />
      <meta name="description" content={loaderData.meta.description} />

      <main className="flex flex-col justify-center min-h-[calc(100dvh-140px)] px-5">
        {/* Hero */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 shadow-inner">
            <img src="/gands-logo.png" alt="Gands" className="w-10 object-contain" />
          </div>
          <h1 className="text-2xl font-extrabold text-foreground tracking-tight">{t('title')}</h1>
          <p className="text-sm text-muted-foreground mt-1 max-w-[260px]">{t('subtitle')}</p>
        </div>

        {/* Form Card */}
        <form onSubmit={form.handleSubmit(handleSubmit)} method="post" className="space-y-4">
          {/* Username Field */}
          <div className="space-y-1.5">
            <label
              htmlFor="username"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
            >
              Username
            </label>
            <div className="relative">
              <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                id="username"
                type="text"
                autoComplete="username"
                spellCheck={false}
                placeholder="Username Anda…"
                className="pl-10 h-12 rounded-xl bg-muted/60 border-border/50 focus-visible:ring-primary/40 text-base"
                {...form.register('username')}
                required
              />
            </div>
            {form.formState.errors.username && (
              <p className="text-red-500 text-xs">{form.formState.errors.username.message}</p>
            )}
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="text-xs font-semibold text-muted-foreground uppercase tracking-wider"
            >
              {t('passwordLabel')}
            </label>
            <div className="relative">
              <LockKeyholeIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Kata sandi…"
                className="pl-10 pr-11 h-12 rounded-xl bg-muted/60 border-border/50 focus-visible:ring-primary/40 text-base"
                {...form.register('password')}
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors p-0.5"
              >
                {showPassword ? (
                  <EyeOffIcon className="w-4 h-4" />
                ) : (
                  <EyeIcon className="w-4 h-4" />
                )}
              </button>
            </div>
            {form.formState.errors.password && (
              <p className="text-red-500 text-xs">{form.formState.errors.password.message}</p>
            )}
            <div className="text-right">
              <Link
                to="/auth/forgot-password"
                className="text-xs text-primary font-medium hover:underline"
              >
                {t('forgotPassword')}
              </Link>
            </div>
          </div>

          {/* Submit */}
          <Button
            type="submit"
            className="w-full h-12 rounded-xl text-base font-bold shadow-md shadow-primary/20 hover:shadow-primary/30 transition-all active:scale-[0.98]"
            disabled={login.isPending}
          >
            {login.isPending ? 'Memuat…' : t('submitButton')}
          </Button>
        </form>
      </main>
    </>
  )
}
