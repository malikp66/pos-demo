import { cn } from '@repo/ui/lib/utils'
import { useQuery } from '@tanstack/react-query'
import { useAtom, useAtomValue } from 'jotai'
import {
  ArrowRightIcon,
  BarChart3Icon,
  CheckCircle2Icon,
  ClockIcon,
  CreditCardIcon,
  FileTextIcon,
  HistoryIcon,
  LogOutIcon,
  ShieldCheckIcon,
  ShoppingBagIcon,
  WalletIcon,
  XCircleIcon,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router'
import LinkWithLocale from '~/components/link'
import { authTokenAtom } from '~/store/token'
import { userAtom } from '~/store/user'
import { apiClient } from '~/utils/axios'
import { formatDate, formatPrice } from '~/utils/format'

// ─── Types ─────────────────────────────────────────────────────────────────────

interface RecentOrder {
  order_id: string
  total_price: number
  order_status: 'success' | 'failed' | 'pending' | 'none'
  payment_status: 'success' | 'failed' | 'pending' | 'expired'
  customer_input: string
  created_at: string
  product_snapshot: { name: string; category_name: string }
}

interface DashboardData {
  balance: number
  totalOrder: number
  totalOrderPrice: number
  monthlyExpenses: number
  monthlyOrderSuccess: number
  recentOrders: RecentOrder[]
}

interface DashboardResponse {
  success: boolean
  data: DashboardData
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

function statusConfig(orderStatus: string, paymentStatus: string) {
  if (orderStatus === 'success' && paymentStatus === 'success')
    return {
      label: 'Berhasil',
      icon: <CheckCircle2Icon className="w-3.5 h-3.5 text-green-500" />,
      color: 'text-green-500',
    }
  if (orderStatus === 'pending' || paymentStatus === 'pending')
    return {
      label: 'Diproses',
      icon: <ClockIcon className="w-3.5 h-3.5 text-yellow-500" />,
      color: 'text-yellow-500',
    }
  return {
    label: 'Gagal',
    icon: <XCircleIcon className="w-3.5 h-3.5 text-red-500" />,
    color: 'text-red-500',
  }
}

function censorInput(input: string) {
  if (!input) return input
  if (input.startsWith('0') || input.startsWith('+')) {
    return input.length > 6
      ? `${input.slice(0, 4)}****${input.slice(-3)}`
      : `${input.slice(0, 3)}****`
  }
  return input.length > 6
    ? `${input.slice(0, 3)}****${input.slice(-2)}`
    : `${input.slice(0, 2)}****`
}

const MENU_ITEMS = [
  {
    icon: <HistoryIcon className="w-5 h-5 text-primary" />,
    label: 'Riwayat Transaksi',
    desc: 'Semua pesanan cabang',
    to: '/user/orders',
  },
  {
    icon: <FileTextIcon className="w-5 h-5 text-blue-500" />,
    label: 'Mutasi Saldo',
    desc: 'Laporan mutasi saldo',
    to: '/user/deposit/history',
  },
  {
    icon: <CreditCardIcon className="w-5 h-5 text-green-500" />,
    label: 'Deposit Saldo',
    desc: 'Ajukan top up saldo cabang',
    to: '/user/deposit',
  },
  {
    icon: <ShieldCheckIcon className="w-5 h-5 text-purple-500" />,
    label: 'Profil & Keamanan',
    desc: 'Data akun cabang',
    to: '/user/profile',
  },
]

// ─── Component ─────────────────────────────────────────────────────────────────

export default function UserDashboard() {
  const user = useAtomValue(userAtom)
  const [, setAuthToken] = useAtom(authTokenAtom)
  const navigate = useNavigate()
  const { i18n } = useTranslation()

  const dashboard = useQuery({
    queryKey: ['dashboard'],
    queryFn: async (): Promise<DashboardResponse> =>
      apiClient
        .get('/user/dashboard')
        .then((r) => r.data)
        .catch((e) => {
          throw e
        }),
  })

  const data = dashboard.data?.data
  const isLoading = dashboard.isLoading

  const handleLogout = async () => {
    try {
      await apiClient.post('/auth/logout')
    } catch {}
    setAuthToken(null)
    toast.success('Berhasil keluar')
    navigate(`/${i18n.language}/auth/login`, { replace: true })
  }

  const successRate =
    data?.totalOrder && data.totalOrder > 0
      ? Math.round((data.monthlyOrderSuccess / data.totalOrder) * 100)
      : 0

  return (
    <div className="space-y-4 pb-6">
      {/* Profile Card */}
      <div className="rounded-2xl bg-zinc-900 text-white p-5 shadow-md relative overflow-hidden">
        <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
        <div className="flex items-start justify-between relative z-10">
          <div>
            <p className="text-xs text-zinc-400 mb-0.5">Akun Cabang</p>
            {user.isSuccess && user.data ? (
              <>
                <h1 className="text-xl font-extrabold text-white leading-tight truncate max-w-[200px]">
                  {user.data.name}
                </h1>
                <p className="text-xs text-zinc-400 mt-0.5">{user.data.email}</p>
              </>
            ) : (
              <div className="space-y-1">
                <div className="w-40 h-6 bg-white/10 rounded animate-pulse" />
                <div className="w-28 h-3 bg-white/10 rounded animate-pulse" />
              </div>
            )}
          </div>
          <div className="w-12 h-12 rounded-2xl bg-primary/20 flex items-center justify-center">
            <ShoppingBagIcon className="w-6 h-6 text-primary" />
          </div>
        </div>

        {/* Balance */}
        <div className="mt-4 pt-4 border-t border-white/10 relative z-10">
          <p className="text-xs text-zinc-400 mb-0.5">Saldo Cabang</p>
          {isLoading ? (
            <div className="w-36 h-7 bg-white/10 rounded animate-pulse" />
          ) : (
            <p className="text-2xl font-extrabold text-primary tracking-tight">
              {formatPrice(data?.balance ?? user.data?.balance ?? 0)}
            </p>
          )}
          <p className="text-xs text-zinc-500 mt-0.5">Limit transaksi tersedia</p>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-card border border-border/50 p-4">
          <div className="flex items-center gap-2 mb-1">
            <ShoppingBagIcon className="w-4 h-4 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">Total Order</p>
          </div>
          {isLoading ? (
            <div className="w-16 h-6 bg-muted rounded animate-pulse" />
          ) : (
            <p className="text-xl font-bold text-foreground">{data?.totalOrder ?? 0}</p>
          )}
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatPrice(data?.totalOrderPrice ?? 0)}
          </p>
        </div>

        <div className="rounded-2xl bg-card border border-border/50 p-4">
          <div className="flex items-center gap-2 mb-1">
            <BarChart3Icon className="w-4 h-4 text-muted-foreground" />
            <p className="text-xs text-muted-foreground">Sukses Rate</p>
          </div>
          {isLoading ? (
            <div className="w-16 h-6 bg-muted rounded animate-pulse" />
          ) : (
            <p
              className={cn(
                'text-xl font-bold',
                successRate >= 90
                  ? 'text-green-500'
                  : successRate >= 70
                    ? 'text-yellow-500'
                    : 'text-red-500',
              )}
            >
              {successRate}%
            </p>
          )}
          <div className="w-full bg-muted rounded-full h-1.5 mt-1.5">
            <div
              className={cn(
                'h-1.5 rounded-full transition-all',
                successRate >= 90
                  ? 'bg-green-500'
                  : successRate >= 70
                    ? 'bg-yellow-500'
                    : 'bg-red-500',
              )}
              style={{ width: `${successRate}%` }}
            />
          </div>
        </div>
      </div>

      {/* Quick Menu */}
      <section className="rounded-2xl border border-border/50 bg-card/60 overflow-hidden">
        <p className="text-[11px] font-bold uppercase text-muted-foreground tracking-widest px-4 pt-4 pb-2">
          Menu Cepat
        </p>
        {MENU_ITEMS.map((item, i) => (
          <LinkWithLocale
            key={item.to}
            to={item.to}
            className={cn(
              'flex items-center justify-between px-4 py-3.5 hover:bg-muted/40 transition-colors active:bg-muted',
              i < MENU_ITEMS.length - 1 && 'border-b border-border/40',
            )}
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-muted/60 flex items-center justify-center">
                {item.icon}
              </div>
              <div>
                <p className="text-sm font-medium text-foreground">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.desc}</p>
              </div>
            </div>
            <ArrowRightIcon className="w-4 h-4 text-muted-foreground" />
          </LinkWithLocale>
        ))}
      </section>

      {/* Recent Transactions */}
      <section className="rounded-2xl border border-border/50 bg-card/60 p-4">
        <div className="flex items-center justify-between mb-3">
          <p className="text-[11px] font-bold uppercase text-muted-foreground tracking-widest">
            Transaksi Terbaru
          </p>
          <LinkWithLocale to="/user/orders" className="text-xs text-primary font-medium">
            Lihat semua
          </LinkWithLocale>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="flex justify-between animate-pulse">
                <div className="space-y-1.5">
                  <div className="w-32 h-4 bg-muted rounded" />
                  <div className="w-24 h-3 bg-muted rounded" />
                </div>
                <div className="text-right space-y-1.5">
                  <div className="w-20 h-4 bg-muted rounded" />
                  <div className="w-14 h-3 bg-muted rounded ml-auto" />
                </div>
              </div>
            ))}
          </div>
        ) : !data?.recentOrders?.length ? (
          <div className="text-center py-6 text-sm text-muted-foreground">
            Belum ada transaksi hari ini
          </div>
        ) : (
          <div className="space-y-3">
            {data.recentOrders.slice(0, 3).map((order) => {
              const st = statusConfig(order.order_status, order.payment_status)
              return (
                <LinkWithLocale
                  key={order.order_id}
                  to={`/order/detail/${order.order_id}`}
                  className="flex items-center justify-between"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">
                      {order.product_snapshot.name}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {censorInput(order.customer_input)} · {formatDate(order.created_at)}
                    </p>
                  </div>
                  <div className="text-right shrink-0 ml-3">
                    <p className="text-sm font-semibold text-foreground">
                      {formatPrice(order.total_price)}
                    </p>
                    <div
                      className={cn(
                        'flex items-center gap-1 justify-end text-xs font-medium mt-0.5',
                        st.color,
                      )}
                    >
                      {st.icon}
                      {st.label}
                    </div>
                  </div>
                </LinkWithLocale>
              )
            })}
          </div>
        )}
      </section>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full flex items-center justify-center gap-2 h-12 rounded-2xl border border-red-200 bg-red-50 text-red-600 hover:bg-red-100 transition-colors text-sm font-semibold active:scale-[0.98]"
      >
        <LogOutIcon className="w-4 h-4" />
        Keluar dari Akun
      </button>
    </div>
  )
}
