import { useQuery } from '@tanstack/react-query'
import { PlusIcon, ShoppingCartIcon, UsersIcon } from 'lucide-react'
import { Link } from 'react-router'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useLocale } from 'remix-i18next/react'
import { apiClient } from '~/utils/axios'
import { formatPrice } from '~/utils/format'
import type { Route } from '../+types'

export const meta = (_: Route.MetaArgs) => {
  return [{ title: 'Admin Dashboard | Gands' }]
}

function BranchChart({ branchData }: { branchData: any[] }) {
  if (!branchData || branchData.length === 0) {
    return <div className="text-center text-zinc-400 text-sm py-8">Belum ada data cabang.</div>
  }

  // Recharts BarChart variant (side-by-side) — we use a custom tooltip and gradient
  // data shape: [{ name, saldo, orders }]
  return (
    <ResponsiveContainer width="100%" height={200}>
      <AreaChart data={branchData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="gradSaldo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.35} />
            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.02} />
          </linearGradient>
          <linearGradient id="gradOrders" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#fb923c" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#fb923c" stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f4f4f5" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: '#a1a1aa', fontWeight: 600 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis hide />
        <Tooltip
          contentStyle={{
            background: 'white',
            border: '1px solid #f4f4f5',
            borderRadius: 16,
            boxShadow: '0 8px 30px rgba(0,0,0,0.06)',
            fontSize: 12,
            padding: '10px 14px',
          }}
          labelStyle={{ fontWeight: 700, color: '#27272a', marginBottom: 4 }}
          formatter={(value: number, name: string) => {
            if (name === 'saldo') return [formatPrice(value), 'Saldo']
            return [value, 'Orders']
          }}
        />
        <Area
          type="monotone"
          dataKey="saldo"
          stroke="#f59e0b"
          strokeWidth={2.5}
          fill="url(#gradSaldo)"
          dot={{ r: 4, fill: '#f59e0b', strokeWidth: 0 }}
          activeDot={{ r: 6, fill: '#f59e0b', strokeWidth: 0 }}
        />
        <Area
          type="monotone"
          dataKey="orders"
          stroke="#fb923c"
          strokeWidth={2.5}
          fill="url(#gradOrders)"
          dot={{ r: 4, fill: '#fb923c', strokeWidth: 0 }}
          activeDot={{ r: 6, fill: '#fb923c', strokeWidth: 0 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export default function AdminDashboard() {
  const locale = useLocale()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['adminDashboard'],
    queryFn: async () => {
      const res = await apiClient.get('/admin/dashboard')
      return res.data.data
    },
  })

  const { data: branchData, isLoading: branchLoading } = useQuery({
    queryKey: ['adminBranchStats'],
    queryFn: async () => {
      const res = await apiClient.get('/admin/branch-stats')
      return res.data.data
    },
  })

  if (isLoading) {
    return (
      <div className="flex justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (isError) {
    return <div className="p-4 text-red-500 text-center text-sm">Gagal memuat data dashboard.</div>
  }

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-8">
      <div className="flex flex-col space-y-1 mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          Dashboard Administrator
        </h2>
        <p className="text-sm text-muted-foreground">
          Ringkasan performa dan metrik utama Gands POS.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Total Saldo Card */}
        <div className="rounded-[24px] border border-zinc-200 bg-white shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] py-5 px-6 col-span-2 transition-all hover:shadow-md active:scale-[0.99] mt-2 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
          <div className="flex items-center justify-between relative z-10">
            <div className="flex flex-col">
              <span className="text-sm font-semibold text-zinc-500 mb-1.5 uppercase tracking-wider">
                Total Saldo
              </span>
              <div className="flex items-baseline text-zinc-900">
                <span className="text-xl font-bold mr-1">Rp</span>
                <span className="text-4xl font-black tracking-tight">
                  {data?.total_deposits || 0}
                </span>
              </div>
            </div>

            <Link
              to={`/${locale}/admin/topup`}
              className="flex flex-col flex-shrink-0 items-center justify-center space-y-2 mt-1 focus:outline-none hover:opacity-80 transition-opacity"
            >
              <div className="bg-amber-400 text-amber-950 w-12 h-12 flex items-center justify-center rounded-2xl shadow-[0_4px_14px_0_rgba(251,191,36,0.39)]">
                <PlusIcon className="w-6 h-6" />
              </div>
              <span className="text-[11px] font-bold tracking-wide text-zinc-600">Isi Saldo</span>
            </Link>
          </div>
        </div>

        {/* Total Users */}
        <div className="rounded-[20px] border border-zinc-200 bg-white shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] p-5 transition-all hover:shadow-md active:scale-[0.98]">
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-widest leading-none">
              Total Users
            </h3>
            <div className="p-2 bg-amber-50 rounded-xl">
              <UsersIcon className="h-5 w-5 text-amber-500" />
            </div>
          </div>
          <div className="text-3xl font-black text-zinc-900 tracking-tight">
            {data?.total_users || 0}
          </div>
        </div>

        {/* Total Orders */}
        <div className="rounded-[20px] border border-zinc-200 bg-white shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] p-5 transition-all hover:shadow-md active:scale-[0.98]">
          <div className="flex items-start justify-between mb-3">
            <h3 className="text-sm font-semibold text-zinc-500 uppercase tracking-widest leading-none">
              Total Orders
            </h3>
            <div className="p-2 bg-amber-50 rounded-xl">
              <ShoppingCartIcon className="h-5 w-5 text-amber-500" />
            </div>
          </div>
          <div className="text-3xl font-black text-zinc-900 tracking-tight">
            {data?.total_orders || 0}
          </div>
        </div>
      </div>

      {/* Branch Comparison Chart */}
      <div className="rounded-[24px] border border-zinc-200 bg-white shadow-[0_2px_10px_-3px_rgba(6,81,237,0.1)] p-5 overflow-hidden">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-zinc-800 tracking-tight">Perbandingan Cabang</h3>
            <p className="text-xs text-zinc-400 mt-0.5">Saldo & total order per cabang</p>
          </div>
          <div className="flex items-center gap-3 text-[11px] font-semibold">
            <span className="flex items-center gap-1.5 text-amber-600">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
              Saldo
            </span>
            <span className="flex items-center gap-1.5 text-orange-500">
              <span className="w-2.5 h-2.5 rounded-full bg-orange-400 inline-block" />
              Orders
            </span>
          </div>
        </div>

        {branchLoading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-amber-400" />
          </div>
        ) : (
          <BranchChart branchData={branchData || []} />
        )}
      </div>
    </div>
  )
}
