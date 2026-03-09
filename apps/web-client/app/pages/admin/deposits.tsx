import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/ui/select'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { apiClient } from '~/utils/axios'
import { formatDate, formatPrice } from '~/utils/format'
import type { Route } from '../+types'

export const meta = ({}: Route.MetaArgs) => {
  return [{ title: 'Admin - Deposits | Gands' }]
}

export default function AdminDeposits() {
  const [userIdFilter, setUserIdFilter] = useState<string>('all')

  const { data, isLoading, isError } = useQuery({
    queryKey: ['adminDeposits', userIdFilter],
    queryFn: async () => {
      const res = await apiClient.get('/admin/deposits', {
        params: { user_id: userIdFilter === 'all' ? undefined : userIdFilter },
      })
      return res.data.data
    },
  })

  const { data: usersList } = useQuery({
    queryKey: ['adminUsersList'],
    queryFn: async () => {
      const res = await apiClient.get('/admin/users/list')
      return res.data.data
    },
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col space-y-2 mb-4">
        <h2 className="text-xl font-bold tracking-tight">Deposits</h2>
        <p className="text-sm text-muted-foreground">
          Monitoring deposit masuk untuk semua cabang (users).
        </p>
      </div>

      {/* Filter */}
      <div className="bg-white p-3 rounded-xl border border-border shadow-sm mb-4 flex items-center gap-3">
        <label className="text-sm font-semibold text-zinc-600 tracking-wide whitespace-nowrap">
          Filter Data:
        </label>
        <Select value={userIdFilter} onValueChange={setUserIdFilter}>
          <SelectTrigger className="w-full bg-muted/20 border-zinc-200 focus:ring-amber-400 focus:border-amber-400 rounded-xl h-10 font-medium">
            <SelectValue placeholder="Semua User/Cabang" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-zinc-200 shadow-lg">
            <SelectItem value="all" className="font-medium focus:bg-amber-50 focus:text-amber-700">
              Semua User/Cabang
            </SelectItem>
            {usersList?.map((user: any) => (
              <SelectItem
                key={user.id}
                value={user.id}
                className="font-medium focus:bg-amber-50 focus:text-amber-700"
              >
                {user.name} <span className="text-zinc-400 text-xs ml-1">({user.role})</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : isError ? (
        <div className="p-4 text-red-500 text-center text-sm border border-red-100 rounded-lg">
          Gagal memuat deposit.
        </div>
      ) : data?.length === 0 ? (
        <div className="p-8 text-center text-muted-foreground border border-dashed rounded-xl">
          Belum ada deposit ditemukan.
        </div>
      ) : (
        <div className="grid gap-4">
          {data?.map((deposit: any) => (
            <div
              key={deposit.id}
              className="bg-white rounded-[20px] border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col space-y-3 relative overflow-hidden"
            >
              <div
                className={`absolute left-0 top-0 bottom-0 w-1 ${
                  deposit.status === 'SUCCESS'
                    ? 'bg-emerald-500'
                    : deposit.status === 'PENDING'
                      ? 'bg-amber-400'
                      : 'bg-red-500'
                }`}
              ></div>

              <div className="flex justify-between items-start">
                <div className="flex flex-col">
                  <span className="font-bold text-lg leading-none mb-1">
                    {formatPrice(deposit.amount)}
                  </span>
                  <span className="text-xs text-muted-foreground font-medium bg-muted/30 w-fit px-2 py-0.5 rounded-md">
                    {deposit.payment_method} - {deposit.bank}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                    deposit.status === 'SUCCESS'
                      ? 'bg-emerald-100 text-emerald-700'
                      : deposit.status === 'PENDING'
                        ? 'bg-amber-100 text-amber-700'
                        : 'bg-red-100 text-red-700'
                  }`}
                >
                  {deposit.status}
                </span>
              </div>

              <div className="h-px bg-gray-100 w-full my-2"></div>

              <div className="flex justify-between items-center text-sm">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded-full bg-blue-50 text-blue-700 font-bold flex items-center justify-center text-[10px]">
                    {deposit.user?.name?.charAt(0) || 'U'}
                  </div>
                  <span className="font-semibold text-gray-700">{deposit.user?.name || '-'}</span>
                </div>
                <span className="text-gray-500 text-xs">{formatDate(deposit.created_at)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
