import { useAtomValue } from 'jotai'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Outlet, useNavigate } from 'react-router'
import { isAuthenticatedAtom, isRefreshTokenExpiredAtom } from '~/store/token'
import { userAtom } from '~/store/user'

export default function Protected() {
  const isAuthenticated = useAtomValue(isAuthenticatedAtom)
  const isRefreshExpired = useAtomValue(isRefreshTokenExpiredAtom)
  const navigate = useNavigate()
  const { i18n } = useTranslation()

  const user = useAtomValue(userAtom)
  const isLoggedIn = isAuthenticated && !isRefreshExpired

  useEffect(() => {
    if (!isLoggedIn) {
      navigate(`/${i18n.language}/auth/login`, { replace: true })
    } else if (user.isSuccess && user.data?.role === 'ADMIN') {
      // If the admin is trying to access the root page, redirect to the admin dashboard
      navigate(`/${i18n.language}/admin`, { replace: true })
    }
  }, [isLoggedIn, user.isSuccess, navigate, i18n.language])

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-linear-to-br from-amber-50 to-orange-100">
        <div className="relative flex items-center justify-center w-20 h-20 mb-6">
          <div className="absolute inset-0 animate-ping rounded-full bg-primary/20"></div>
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary z-10"></div>
          <img
            src="/gands-logo.png"
            alt="Gands"
            className="absolute w-8 object-contain z-20 animate-pulse"
          />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Memuat...</h2>
        <p className="text-slate-600 font-medium">Harap tunggu sebentar.</p>
      </div>
    )
  }

  return <Outlet />
}
