import { UserRole } from '@repo/db/types'
import { useAtomValue } from 'jotai'
import { LoaderCircleIcon } from 'lucide-react'
import { useEffect } from 'react'
import { Outlet, useLocation, useNavigate } from 'react-router'
import { useLocale } from 'remix-i18next/react'
import { isAuthenticatedAtom, isRefreshTokenExpiredAtom } from '~/store/token'
import { userAtom } from '~/store/user'

export default function AdminProtectedLayout() {
  const isAuthenticated = useAtomValue(isAuthenticatedAtom)
  const isRefreshExpired = useAtomValue(isRefreshTokenExpiredAtom)
  const user = useAtomValue(userAtom)
  const navigate = useNavigate()
  const locale = useLocale()

  const isLoggedIn = isAuthenticated && !isRefreshExpired
  const isAdmin = user?.isSuccess && user?.data?.role === UserRole.ADMIN

  useEffect(() => {
    if (!isLoggedIn) {
      navigate(`/${locale}/auth/login`, { replace: true })
    } else if (user.isSuccess && !isAdmin) {
      navigate(`/${locale}/`, { replace: true })
    }
  }, [isLoggedIn, isAdmin, user.isSuccess, navigate, locale])

  if (!isLoggedIn || user.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh]">
        <LoaderCircleIcon className="w-8 h-8 animate-spin text-primary" />
      </div>
    )
  }

  if (!isAdmin) return null

  return <Outlet />
}
