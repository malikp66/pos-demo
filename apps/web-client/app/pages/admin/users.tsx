import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/ui/select'
import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router'
import { useLocale } from 'remix-i18next/react'
import { apiClient } from '~/utils/axios'
import { formatPrice } from '~/utils/format'
import type { Route } from '../+types'

export const meta = ({}: Route.MetaArgs) => {
  return [{ title: 'Admin - Users | Gands' }]
}

export default function AdminUsers() {
  const [roleFilter, setRoleFilter] = useState<string>('all')
  const locale = useLocale()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['adminUsers', roleFilter],
    queryFn: async () => {
      const res = await apiClient.get('/admin/users', {
        params: { role: roleFilter === 'all' ? undefined : roleFilter },
      })
      return res.data.data
    },
  })

  return (
    <div className="space-y-4">
      <div className="flex flex-col space-y-2 mb-4">
        <h2 className="text-xl font-bold tracking-tight">Users Management</h2>
        <p className="text-sm text-muted-foreground">
          Melihat status dan balance cabang/users secara mobile.
        </p>
      </div>

      {/* Filter */}
      <div className="bg-white p-3 rounded-xl border border-border shadow-sm mb-4 flex items-center gap-3">
        <label className="text-sm font-semibold text-zinc-600 tracking-wide whitespace-nowrap">
          Filter Role:
        </label>
        <Select value={roleFilter} onValueChange={setRoleFilter}>
          <SelectTrigger className="w-full bg-muted/20 border-zinc-200 focus:ring-amber-400 focus:border-amber-400 rounded-xl h-10 font-medium">
            <SelectValue placeholder="Semua Role" />
          </SelectTrigger>
          <SelectContent className="rounded-xl border-zinc-200 shadow-lg">
            <SelectItem value="all" className="font-medium focus:bg-amber-50 focus:text-amber-700">
              Semua Role
            </SelectItem>
            <SelectItem value="user" className="font-medium focus:bg-amber-50 focus:text-amber-700">
              USER (Cabang/Guest)
            </SelectItem>
            <SelectItem
              value="admin"
              className="font-medium focus:bg-amber-50 focus:text-amber-700"
            >
              ADMIN
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : isError ? (
        <div className="p-4 text-red-500 text-center text-sm border border-red-100 rounded-lg">
          Gagal memuat list users.
        </div>
      ) : data?.length === 0 ? (
        <div className="p-8 text-center text-muted-foreground border border-dashed rounded-xl">
          Belum ada user ditemukan.
        </div>
      ) : (
        <div className="grid gap-4">
          {data?.map((userItem: any) => (
            <div
              key={userItem.id}
              className="bg-white rounded-[20px] border border-gray-100 p-5 shadow-sm hover:shadow-md transition-shadow flex flex-col space-y-3 relative overflow-hidden"
            >
              <div
                className={`absolute left-0 top-0 bottom-0 w-1 ${
                  userItem.role?.toUpperCase() === 'ADMIN' ? 'bg-amber-400' : 'bg-orange-500'
                }`}
              ></div>

              <div className="flex justify-between items-start">
                <div className="flex flex-col">
                  <span className="font-bold text-lg leading-none mb-1 text-gray-900">
                    {userItem.name}
                  </span>
                  <span className="text-sm font-medium text-muted-foreground">
                    {userItem.email}
                  </span>
                </div>
                <span
                  className={`text-[10px] font-black tracking-wider px-2.5 py-1 rounded-md ${
                    userItem.role?.toUpperCase() === 'ADMIN'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-orange-100 text-orange-700'
                  }`}
                >
                  {userItem.role?.toUpperCase()}
                </span>
              </div>

              <div className="h-px bg-gray-100 w-full my-2"></div>

              {userItem.role?.toUpperCase() !== 'ADMIN' && (
                <div className="flex flex-col space-y-2 mt-1">
                  <div className="flex justify-between items-center bg-gray-50/50 p-2.5 rounded-xl border border-gray-100/50">
                    <span className="text-gray-500 text-xs font-semibold uppercase tracking-wider">
                      Saldo Cabang
                    </span>
                    <span className="font-black text-lg text-emerald-700 tracking-tight">
                      {formatPrice(userItem.balance)}
                    </span>
                  </div>
                  <Link
                    to={`/${locale}/admin/users/${userItem.id}/topup`}
                    className="w-full h-10 flex justify-center items-center bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-xl text-xs font-bold transition-colors"
                  >
                    + Alokasikan Saldo
                  </Link>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
