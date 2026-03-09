import { UserRole } from '@repo/db/types'
import { Button } from '@repo/ui/components/ui/button'
import { useAtomValue, useSetAtom } from 'jotai'
import {
  HistoryIcon,
  HomeIcon,
  MenuIcon,
  SettingsIcon,
  ShoppingBagIcon,
  TablePropertiesIcon,
  UserIcon,
  WalletIcon,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { isOpenSidebarAtom } from '~/store/sidebar'
import { userAtom } from '~/store/user'
import LinkWithLocale from './link'
import NavUser from './nav-user'

export type LocalLabel =
  | 'navbar.priceList'
  | 'navbar.news'
  | 'loading'
  | 'error'
  | 'notFound'
  | 'backToHome'
  | 'navbar.login'
  | 'navbar.register'
  | 'navbar.about'
  | 'navbar.contact'

export const navData = {
  navMain: {
    items: [
      {
        label: 'Beranda',
        href: '/',
        icon: <HomeIcon className="h-4 w-4" />,
        local_label: 'navbar.home',
      },
      {
        label: 'Cek Order',
        href: '/check-order',
        icon: <ShoppingBagIcon className="h-4 w-4" />,
        local_label: 'navbar.checkTransaction',
      },
      {
        label: 'Daftar Harga',
        href: '/price-list',
        icon: <TablePropertiesIcon className="h-4 w-4" />,
        local_label: 'navbar.priceList',
      },
    ],
  },
  navUser: {
    items: [
      {
        label: 'Dashboard',
        href: '/user',
        icon: <HomeIcon className="h-4 w-4" />,
      },
      {
        label: 'Deposit History',
        href: '/user/deposit/history',
        icon: <WalletIcon className="h-4 w-4" />,
      },
      {
        label: 'Order History',
        href: '/user/orders',
        icon: <HistoryIcon className="h-4 w-4" />,
      },
      {
        label: 'Profile',
        href: '/user/profile',
        icon: <UserIcon className="h-4 w-4" />,
      },
      {
        label: 'Settings',
        href: '/user/settings',
        icon: <SettingsIcon className="h-4 w-4" />,
      },
    ],
  },
}

export default function Header() {
  const setOpenSidebar = useSetAtom(isOpenSidebarAtom)
  const { t } = useTranslation('common')
  const user = useAtomValue(userAtom)

  return (
    <header className="w-[95%] md:max-w-7xl mx-auto sticky top-4 z-50 transition-all duration-300">
      <div className="bg-background/80 backdrop-blur-xl border border-border/50 shadow-sm rounded-full flex gap-4 px-6 py-3 justify-between items-center">
        <div className="flex items-center gap-8">
          <LinkWithLocale
            to="/"
            className="flex-shrink-0 transition-transform duration-300 hover:scale-105 active:scale-95"
          >
            <img src="/gands-logo.png" alt="Gands Logo" className="h-8 md:h-9 object-contain" />
          </LinkWithLocale>
        </div>

        {user.isSuccess && user?.data?.role !== UserRole.GUEST ? (
          <NavUser user={user.data} />
        ) : (
          <div className="hidden md:flex gap-3 items-center">
            <Button
              className="rounded-full shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-0.5"
              asChild
            >
              <LinkWithLocale to="/auth/login">{t('navbar.login')}</LinkWithLocale>
            </Button>
          </div>
        )}

        <div className="flex md:hidden gap-2 items-center">
          <Button
            variant="ghost"
            className="rounded-full active:scale-95 transition-transform"
            size="icon"
            onClick={() => setOpenSidebar(true)}
          >
            <MenuIcon className="h-5 w-5 text-foreground" />
          </Button>
        </div>
      </div>
    </header>
  )
}
