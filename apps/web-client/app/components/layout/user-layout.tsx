import { UserRole } from '@repo/db/types'
import { cn } from '@repo/ui/lib/utils'
import { useAtom, useAtomValue } from 'jotai'
import { useHydrateAtoms } from 'jotai/utils'
import { queryClientAtom } from 'jotai-tanstack-query'
import {
  ArrowRightLeftIcon,
  BarChartIcon,
  BellIcon,
  FileTextIcon,
  HeadsetIcon,
  HistoryIcon,
  HomeIcon,
  ShoppingCartIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
} from 'lucide-react'
import { useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { useLocation } from 'react-router'
import LinkWithLocale from '~/components/link'
import { deviceIdAtom } from '~/store/device-id'
import { queryClient } from '~/store/store'
import { userAtom } from '~/store/user'
import { generateDeviceIdSync } from '~/utils/device-id'
import Sidebar from '../sidebar'

const navItems = [
  { label: 'Home', icon: <HomeIcon className="w-6 h-6" />, href: '/' },
  { label: 'History', icon: <HistoryIcon className="w-6 h-6" />, href: '/user/orders' },
  { label: 'Reports', icon: <FileTextIcon className="w-6 h-6" />, href: '/user/deposit/history' },
  { label: 'CS', icon: <HeadsetIcon className="w-6 h-6" />, href: '/support' },
  { label: 'Profile', icon: <UserIcon className="w-6 h-6" />, href: '/user' },
]

const adminNavItems = [
  { label: 'Dash', icon: <BarChartIcon className="w-6 h-6" />, href: '/admin' },
  { label: 'Deposit', icon: <WalletIcon className="w-6 h-6" />, href: '/admin/deposits' },
  { label: 'Orders', icon: <ShoppingCartIcon className="w-6 h-6" />, href: '/admin/orders' },
  {
    label: 'Mutations',
    icon: <ArrowRightLeftIcon className="w-6 h-6" />,
    href: '/admin/mutations',
  },
  { label: 'Users', icon: <UsersIcon className="w-6 h-6" />, href: '/admin/users' },
]

function UserHeader({ user }: { user: any }) {
  return (
    <header className="sticky top-0 z-[60] bg-background/95 backdrop-blur-xl border-b border-border/50 px-4 py-3 flex items-center justify-between shadow-sm">
      <div className="flex flex-col min-w-[80px]">
        {user?.isSuccess && user?.data && (
          <>
            <span className="text-xs text-muted-foreground font-medium">Selamat datang,</span>
            <span className="text-sm font-bold text-foreground leading-tight truncate max-w-[90px]">
              {user.data.name}
            </span>
          </>
        )}
      </div>

      <LinkWithLocale to="/" className="flex-shrink-0 absolute left-1/2 -translate-x-1/2">
        <img src="/gands-logo.png" alt="Gands Logo" className="h-8 object-contain" />
      </LinkWithLocale>

      {user?.isSuccess && user?.data ? (
        <button className="relative p-2 rounded-full hover:bg-muted transition-colors active:scale-95">
          <BellIcon className="w-5 h-5 text-foreground" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-full border border-background"></span>
        </button>
      ) : (
        <LinkWithLocale
          to="/auth/login"
          className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
        >
          Masuk
        </LinkWithLocale>
      )}
    </header>
  )
}

function BottomNav({ location, user }: { location: any; user: any }) {
  const isRoleAdmin = user?.isSuccess && user?.data?.role === UserRole.ADMIN
  const effectiveNavItems = isRoleAdmin ? adminNavItems : navItems

  return (
    <div className="fixed bottom-5 left-0 right-0 z-50 flex justify-center pointer-events-none px-4 max-w-[480px] mx-auto">
      <nav className="bg-white/95 backdrop-blur-xl border border-amber-100 pointer-events-auto px-4 py-2.5 flex justify-between items-center shadow-[0_8px_32px_rgba(0,0,0,0.12)] rounded-full w-full max-w-[340px]">
        {effectiveNavItems.map((item) => {
          const isActive =
            location.pathname === item.href ||
            (item.href !== '/' && location.pathname.startsWith(item.href))
          return (
            <LinkWithLocale
              key={item.label}
              to={item.href}
              className={cn(
                'flex items-center justify-center p-3 transition-all duration-300 rounded-[20px] active:scale-95',
                isActive
                  ? 'bg-amber-400/20 text-amber-600'
                  : 'text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100',
              )}
            >
              <div className={cn('transition-transform duration-300', isActive ? 'scale-110' : '')}>
                {item.icon}
              </div>
            </LinkWithLocale>
          )
        })}
      </nav>
    </div>
  )
}

export default function UserLayout({ children }: { children: React.ReactNode }) {
  useHydrateAtoms([[queryClientAtom, queryClient]])
  const [deviceId, setDeviceId] = useAtom(deviceIdAtom)
  const user = useAtomValue(userAtom)
  const location = useLocation()

  useEffect(() => {
    if (!deviceId) {
      setDeviceId(generateDeviceIdSync())
    }
  }, [deviceId, setDeviceId])

  const isAuthRoute = location.pathname.includes('/auth')

  return (
    <div className="flex flex-col min-h-screen bg-muted/20">
      {/* Mobile Preview Container */}
      <div className="flex flex-col min-h-[100dvh] relative bg-background w-full max-w-[480px] mx-auto sm:border-x sm:border-border/50 sm:shadow-2xl">
        {/* Header */}
        {!isAuthRoute && <UserHeader user={user} />}

        {/* Main Content */}
        <main className={cn('flex-1 px-4', isAuthRoute ? 'py-0' : 'py-6 pb-28')}>{children}</main>

        {/* Floating Bottom Navigation */}
        {!isAuthRoute && <BottomNav location={location} user={user} />}
      </div>

      {!isAuthRoute && <Sidebar />}
      <Toaster position="top-right" reverseOrder={false} />
    </div>
  )
}
