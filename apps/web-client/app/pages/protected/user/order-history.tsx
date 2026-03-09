import type { OrderStatus, PaymentStatus, RefundStatus } from '@repo/db/types'
import { cn } from '@repo/ui/lib/utils'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeftIcon, CheckCircle2Icon, ClockIcon, PackageIcon, XCircleIcon } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { apiClient } from '~/utils/axios'
import { formatDate, formatPrice } from '~/utils/format'

// ─── Status Helpers ────────────────────────────────────────────────────────────

function getStatusLabel(paymentStatus: string, orderStatus: string) {
  if (orderStatus === 'completed') return 'Sukses'
  if (paymentStatus === 'pending' || orderStatus === 'pending') return 'Pending'
  if (paymentStatus === 'expired') return 'Expired'
  if (paymentStatus === 'failed' || orderStatus === 'failed') return 'Gagal'
  if (paymentStatus === 'cancelled' || orderStatus === 'cancelled') return 'Dibatalkan'
  return orderStatus
}

function getStatusColor(paymentStatus: string, orderStatus: string) {
  if (orderStatus === 'completed') return 'text-green-400'
  if (paymentStatus === 'pending' || orderStatus === 'pending') return 'text-yellow-400'
  if (paymentStatus === 'expired') return 'text-gray-400'
  if (paymentStatus === 'failed' || orderStatus === 'failed') return 'text-red-400'
  if (paymentStatus === 'cancelled' || orderStatus === 'cancelled') return 'text-red-400'
  return 'text-muted-foreground'
}

function getStatusIcon(paymentStatus: string, orderStatus: string) {
  if (orderStatus === 'completed') return <CheckCircle2Icon className="w-4 h-4 text-green-400" />
  if (paymentStatus === 'pending' || orderStatus === 'pending')
    return <ClockIcon className="w-4 h-4 text-yellow-400" />
  if (paymentStatus === 'expired') return <XCircleIcon className="w-4 h-4 text-gray-400" />
  return <XCircleIcon className="w-4 h-4 text-red-400" />
}

// ─── Tab Filters ───────────────────────────────────────────────────────────────

const TABS = [
  { label: 'Semua', value: '' },
  { label: 'Sukses', value: 'success' },
  { label: 'Pending', value: 'pending' },
  { label: 'Gagal', value: 'failed' },
]

// ─── Component ─────────────────────────────────────────────────────────────────

export default function OrderHistoryPage() {
  const navigate = useNavigate()
  const [page, setPage] = useState(1)
  const [activeTab, setActiveTab] = useState('')

  const orderHistory = useQuery({
    queryKey: ['orderHistory', page, activeTab],
    queryFn: async () =>
      apiClient
        .get<OrderHistoryResponse>('/order/history', {
          params: {
            page,
            limit: 20,
            payment_status: activeTab || undefined,
            sort: 'created_at_desc',
          },
        })
        .then((res) => res.data)
        .catch((err) => {
          throw err.response?.data || err
        }),
    retry: 2,
  })

  const orders = orderHistory.data?.data || []
  const pagination = orderHistory.data?.meta.pagination

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full bg-muted/70 hover:bg-muted transition-colors active:scale-95"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold text-foreground">Riwayat Order</h1>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 flex-wrap">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => {
              setActiveTab(tab.value)
              setPage(1)
            }}
            className={cn(
              'px-4 py-1.5 rounded-full text-sm font-semibold transition-all border',
              activeTab === tab.value
                ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                : 'bg-background text-muted-foreground border-border hover:border-primary/50 hover:text-foreground',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {orderHistory.isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-card border border-border/50 rounded-2xl p-4 animate-pulse">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <div className="w-32 h-4 bg-muted rounded" />
                  <div className="w-24 h-3 bg-muted rounded" />
                </div>
                <div className="text-right space-y-2">
                  <div className="w-24 h-4 bg-muted rounded" />
                  <div className="w-16 h-3 bg-muted rounded ml-auto" />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Error */}
      {orderHistory.isError && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <XCircleIcon className="w-12 h-12 text-red-400 mb-3" />
          <p className="text-muted-foreground">Gagal memuat riwayat order.</p>
        </div>
      )}

      {/* Empty */}
      {orderHistory.isSuccess && orders.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <PackageIcon className="w-12 h-12 text-muted-foreground/50 mb-3" />
          <p className="font-semibold text-foreground">Belum Ada Order</p>
          <p className="text-sm text-muted-foreground mt-1">Order Anda akan muncul di sini.</p>
        </div>
      )}

      {/* Order Cards */}
      {orderHistory.isSuccess && orders.length > 0 && (
        <div className="space-y-3">
          {orders.map((order) => {
            const statusLabel = getStatusLabel(order.payment_status, order.order_status)
            const statusColor = getStatusColor(order.payment_status, order.order_status)
            const statusIcon = getStatusIcon(order.payment_status, order.order_status)

            return (
              <div
                key={order.id}
                className="bg-card border border-border/50 rounded-2xl p-4 shadow-sm hover:shadow-md hover:border-border transition-all"
              >
                <div className="flex items-start justify-between gap-2">
                  {/* Left side */}
                  <div className="flex items-start gap-3 min-w-0">
                    <div className="p-2 rounded-xl bg-primary/10 text-primary shrink-0 mt-0.5">
                      <PackageIcon className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-sm text-foreground truncate">
                        Order #{order.order_id.slice(0, 12)}…
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {formatDate(order.created_at)}
                      </p>
                    </div>
                  </div>

                  {/* Right side */}
                  <div className="text-right shrink-0">
                    <p className="font-bold text-sm text-foreground">
                      {formatPrice(order.total_price)}
                    </p>
                    <div className={cn('flex items-center gap-1 justify-end mt-1', statusColor)}>
                      {statusIcon}
                      <span className="text-xs font-semibold">{statusLabel}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.total_pages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={page <= 1}
            className="px-4 py-2 rounded-xl bg-card border border-border text-sm font-medium disabled:opacity-40 hover:bg-muted transition-colors active:scale-95"
          >
            ← Sebelumnya
          </button>
          <span className="text-sm text-muted-foreground">
            {page} / {pagination.total_pages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(p + 1, pagination.total_pages))}
            disabled={page >= pagination.total_pages}
            className="px-4 py-2 rounded-xl bg-card border border-border text-sm font-medium disabled:opacity-40 hover:bg-muted transition-colors active:scale-95"
          >
            Selanjutnya →
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface OrderHistoryResponse {
  success: boolean
  message: string
  data: OrederHistoryData[]
  meta: Meta
}

export interface OrederHistoryData {
  id: string
  order_id: string
  total_price: number
  payment_status: PaymentStatus
  order_status: OrderStatus
  refund_status: RefundStatus
  created_at: string
  updated_at: string
}

export interface Meta {
  pagination: Pagination
}

export interface Pagination {
  total: number
  total_pages: number
  page: number
  limit: number
}
