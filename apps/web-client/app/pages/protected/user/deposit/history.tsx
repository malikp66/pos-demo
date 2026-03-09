import type { DepositStatus, PaymentMethodType } from '@repo/db/types'
import { Calendar } from '@repo/ui/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@repo/ui/components/ui/popover'
import { cn } from '@repo/ui/lib/utils'
import { useQuery } from '@tanstack/react-query'
import { useAtomValue } from 'jotai'
import {
  ArrowLeftIcon,
  CalendarIcon,
  CheckCircle2Icon,
  ClockIcon,
  CreditCardIcon,
  PrinterIcon,
  RefreshCwIcon,
  XCircleIcon,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { userAtom } from '~/store/user'
import { apiClient } from '~/utils/axios'
import { formatDate, formatPrice } from '~/utils/format'

// ─── Status Helpers ────────────────────────────────────────────────────────────

function getStatusConfig(status: string) {
  switch (status) {
    case 'success':
    case 'completed':
      return {
        label: 'Sukses',
        color: 'text-green-500',
        icon: <CheckCircle2Icon className="w-4 h-4 text-green-500" />,
      }
    case 'pending':
      return {
        label: 'Pending',
        color: 'text-yellow-500',
        icon: <ClockIcon className="w-4 h-4 text-yellow-500" />,
      }
    case 'expired':
      return {
        label: 'Expired',
        color: 'text-zinc-400',
        icon: <XCircleIcon className="w-4 h-4 text-zinc-400" />,
      }
    default:
      return {
        label: 'Gagal',
        color: 'text-red-500',
        icon: <XCircleIcon className="w-4 h-4 text-red-500" />,
      }
  }
}

// ─── Component ─────────────────────────────────────────────────────────────────

export default function DepositHistory() {
  const navigate = useNavigate()
  const user = useAtomValue(userAtom)

  const [page, setPage] = useState(1)
  const [showCalendar, setShowCalendar] = useState(false)
  const [dateRange, setDateRange] = useState<{ start: Date | undefined; end: Date | undefined }>({
    start: undefined,
    end: undefined,
  })
  const [pickingEnd, setPickingEnd] = useState(false)

  const depositHistory = useQuery({
    queryKey: ['depositHistory', page, dateRange],
    queryFn: async () =>
      apiClient
        .get<DepositHistoryResponse>('/deposit/history', {
          params: {
            page,
            limit: 20,
            start_date: dateRange.start?.toISOString().split('T')[0],
            end_date: dateRange.end?.toISOString().split('T')[0],
          },
        })
        .then((res) => res.data)
        .catch((err) => {
          throw err.response?.data || err
        }),
  })

  const deposits = depositHistory.data?.data || []
  const pagination = depositHistory.data?.meta.pagination
  const balance = user.isSuccess && user.data ? user.data.balance : null

  const handlePrint = () => window.print()
  const clearDateFilter = () => {
    setDateRange({ start: undefined, end: undefined })
    setShowCalendar(false)
    setPickingEnd(false)
  }

  return (
    <div className="space-y-4">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-full bg-muted/70 hover:bg-muted transition-colors active:scale-95"
          >
            <ArrowLeftIcon className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold text-foreground">Mutasi Saldo</h1>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2">
          {/* Calendar */}
          <Popover open={showCalendar} onOpenChange={setShowCalendar}>
            <PopoverTrigger asChild>
              <button
                className={cn(
                  'p-2.5 rounded-xl border transition-colors active:scale-95',
                  dateRange.start
                    ? 'bg-primary/10 border-primary/30 text-primary'
                    : 'bg-card border-border text-muted-foreground hover:text-foreground hover:bg-muted',
                )}
              >
                <CalendarIcon className="w-4 h-4" />
              </button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="end">
              <div className="p-3 border-b border-border">
                <p className="text-xs font-semibold text-muted-foreground">
                  {!pickingEnd ? 'Pilih tanggal mulai' : 'Pilih tanggal berakhir'}
                </p>
                {dateRange.start && (
                  <p className="text-xs text-foreground mt-0.5">
                    Mulai: {dateRange.start.toLocaleDateString('id-ID')}
                    {dateRange.end && ` — Akhir: ${dateRange.end.toLocaleDateString('id-ID')}`}
                  </p>
                )}
              </div>
              <Calendar
                mode="single"
                selected={pickingEnd ? dateRange.end : dateRange.start}
                onSelect={(d) => {
                  if (!pickingEnd) {
                    setDateRange({ start: d, end: undefined })
                    setPickingEnd(true)
                  } else {
                    setDateRange((prev) => ({ ...prev, end: d }))
                    setShowCalendar(false)
                    setPickingEnd(false)
                    setPage(1)
                  }
                }}
              />
              {dateRange.start && (
                <div className="p-2 border-t border-border">
                  <button
                    onClick={clearDateFilter}
                    className="w-full text-xs text-muted-foreground hover:text-foreground py-1 transition-colors"
                  >
                    Reset filter tanggal
                  </button>
                </div>
              )}
            </PopoverContent>
          </Popover>

          {/* Print */}
          <button
            onClick={handlePrint}
            className="p-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-colors active:scale-95"
          >
            <PrinterIcon className="w-4 h-4" />
          </button>

          {/* Refresh */}
          <button
            onClick={() => depositHistory.refetch()}
            className={cn(
              'p-2.5 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-muted transition-colors active:scale-95',
              depositHistory.isFetching && 'animate-spin text-primary border-primary/30',
            )}
          >
            <RefreshCwIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Balance Card */}
      <div className="rounded-2xl bg-zinc-900 dark:bg-zinc-900 text-white p-5 shadow-md">
        <p className="text-xs font-medium text-zinc-400 mx-auto text-center mb-1">Saldo Saat Ini</p>
        <p className="text-2xl font-extrabold text-center text-primary tracking-tight">
          {balance !== null ? formatPrice(balance) : '—'}
        </p>
      </div>

      {/* Active date filter indicator */}
      {dateRange.start && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <CalendarIcon className="w-3 h-3" />
          <span>
            Filter: {dateRange.start.toLocaleDateString('id-ID')}
            {dateRange.end ? ` — ${dateRange.end.toLocaleDateString('id-ID')}` : ''}
          </span>
          <button onClick={clearDateFilter} className="text-primary hover:underline ml-auto">
            Hapus
          </button>
        </div>
      )}

      {/* Section Label */}
      <p className="text-[11px] font-bold uppercase text-muted-foreground tracking-widest pt-1">
        Riwayat Mutasi
      </p>

      {/* Loading */}
      {depositHistory.isLoading && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-card border border-border/50 rounded-2xl p-4 animate-pulse">
              <div className="flex justify-between">
                <div className="space-y-2">
                  <div className="w-28 h-4 bg-muted rounded" />
                  <div className="w-20 h-3 bg-muted rounded" />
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

      {/* Empty */}
      {depositHistory.isSuccess && deposits.length === 0 && (
        <div className="flex flex-col items-center justify-center py-16 text-center text-muted-foreground">
          <CreditCardIcon className="w-10 h-10 mb-3 opacity-30" />
          <p className="text-sm">Belum ada mutasi</p>
        </div>
      )}

      {/* History Cards */}
      {depositHistory.isSuccess && deposits.length > 0 && (
        <div className="space-y-3">
          {deposits.map((item) => {
            const statusInfo = getStatusConfig(item.status)
            return (
              <Link
                key={item.id}
                to={`/user/deposit/history/${item.deposit_id}`}
                className="flex items-center justify-between bg-card border border-border/50 rounded-2xl p-4 shadow-sm hover:shadow-md hover:border-border transition-all"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-sm text-foreground truncate">Top Up Saldo</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatDate(item.created_at)} · {item.payment_method.name}
                  </p>
                </div>
                <div className="text-right shrink-0 ml-3">
                  <p className="font-bold text-sm text-foreground">
                    +{formatPrice(item.amount_pay)}
                  </p>
                  <div className={cn('flex items-center gap-1 justify-end mt-1', statusInfo.color)}>
                    {statusInfo.icon}
                    <span className="text-xs font-semibold">{statusInfo.label}</span>
                  </div>
                </div>
              </Link>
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

export interface DepositHistoryResponse {
  success: boolean
  message: string
  data: DepositHistoryData[]
  meta: DepositHistoryMeta
}

export interface DepositHistoryData {
  id: string
  deposit_id: string
  amount_pay: number
  created_at: string
  expired_at: string
  status: DepositStatus
  payment_method: DepositHistoryPaymentMethod
}

export interface DepositHistoryPaymentMethod {
  id: string
  name: string
  type: PaymentMethodType
}

export interface DepositHistoryMeta {
  pagination: DepositHistoryPagination
}

export interface DepositHistoryPagination {
  total: number
  page: number
  limit: number
  total_pages: number
}
