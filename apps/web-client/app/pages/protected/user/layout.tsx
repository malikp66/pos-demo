import { useAtomValue } from 'jotai'
import { useEffect } from 'react'
import { Outlet, useNavigate } from 'react-router'
import { useLocale } from 'remix-i18next/react'
import { isAccessTokenExpiredAtom, isAuthenticatedAtom } from '~/store/token'
import { userAtom } from '~/store/user'

export default function UserLayout() {
  const isAuthenticated = useAtomValue(isAuthenticatedAtom)
  const isExpiredAccessToken = useAtomValue(isAccessTokenExpiredAtom)
  const navigate = useNavigate()
  const locale = useLocale()

  const user = useAtomValue(userAtom)

  useEffect(() => {
    if (!isAuthenticated || isExpiredAccessToken) {
      navigate(`/${locale}/auth/login`, { replace: true })
    } else if (user.isSuccess && user.data?.role === 'ADMIN') {
      navigate(`/${locale}/admin`, { replace: true })
    }
  }, [isAuthenticated, isExpiredAccessToken, user.isSuccess, locale, navigate])

  if (!isAuthenticated || isExpiredAccessToken) {
    return null
  }

  return (
    <div className="w-full h-full">
      <Outlet />
    </div>
  )
}
