import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@repo/ui/components/ui/button'
import { ChevronLeftIcon, WalletIcon } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useNavigate, useParams } from 'react-router'
import { useLocale } from 'remix-i18next/react'
import { z } from 'zod'
import { useFormMutation } from '~/hooks/use-form-mutation'
import { apiClient } from '~/utils/axios'
import { formatPrice } from '~/utils/format'
import type { Route } from '../+types'

export const meta = ({}: Route.MetaArgs) => {
  return [{ title: 'Alokasikan Saldo Cabang | Admin Gands' }]
}

const PRESET_AMOUNTS = [10000, 20000, 50000, 100000, 250000, 500000]

const topupSchema = z.object({
  amount: z.number().min(10000, 'Minimal alokasi Rp 10.000'),
})

type TopupSchema = z.infer<typeof topupSchema>

export default function AdminUserTopup() {
  const navigate = useNavigate()
  const locale = useLocale()
  const { id } = useParams()
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null)
  const [isSuccess, setIsSuccess] = useState(false)
  const [allocatedAmount, setAllocatedAmount] = useState(0)

  const form = useForm<TopupSchema>({
    resolver: zodResolver(topupSchema),
    defaultValues: {
      amount: 0,
    },
  })

  const amount = form.watch('amount')

  const topupMutation = useFormMutation({
    form,
    mutationKey: ['admin-topup-user', id],
    mutationFn: async (data: TopupSchema) => {
      const res = await apiClient.post(`/admin/users/${id}/topup`, data)
      return res.data.data
    },
    onSuccess: (data) => {
      toast.success('Berhasil mengalokasikan saldo cabang')
      setAllocatedAmount(form.getValues('amount'))
      setIsSuccess(true)
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || error.message || 'Gagal mengalokasikan saldo')
    },
  })

  const handlePresetClick = (val: number) => {
    setSelectedPreset(val)
    form.setValue('amount', val)
    form.clearErrors('amount')
  }

  const handleCustomAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSelectedPreset(null)
    const val = e.target.value.replace(/\D/g, '')
    form.setValue('amount', val ? parseInt(val, 10) : 0)
  }

  if (isSuccess) {
    return (
      <div className="flex flex-col min-h-[100dvh] bg-white text-zinc-900 animate-in fade-in duration-300 relative z-50">
        <div className="px-5 py-6 flex items-center border-b border-zinc-100 bg-white/95 backdrop-blur-md sticky top-0 z-[60]">
          <button
            onClick={() => navigate(`/${locale}/admin/users`, { replace: true })}
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center hover:bg-zinc-100 transition-colors"
          >
            <ChevronLeftIcon className="w-5 h-5 absolute z-10 -ml-0.5" />
          </button>
          <h1 className="font-bold text-lg ml-2 tracking-tight">Alokasi Berhasil</h1>
        </div>

        <div className="flex-1 px-5 pt-8 pb-24 space-y-6 flex flex-col items-center">
          <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mb-4">
            <svg
              className="w-12 h-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={3}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-3xl font-black text-zinc-900 tracking-tight text-center">
            {formatPrice(allocatedAmount)}
          </h2>
          <p className="text-zinc-500 font-medium text-center px-4">
            Saldo cabang berhasil dialokasikan dari Saldo Utama.
          </p>

          <div className="pt-8 w-full mt-auto">
            <Button
              onClick={() => navigate(`/${locale}/admin/users`, { replace: true })}
              className="w-full h-14 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-base shadow-[0_4px_14px_0_rgba(251,191,36,0.39)] transition-all"
            >
              Selesai
            </Button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col min-h-[100dvh] bg-white text-zinc-900 animate-in fade-in duration-300 relative z-50">
      <div className="px-5 py-6 flex items-center bg-white/95 backdrop-blur-md sticky top-0 z-[60] border-b border-zinc-100">
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 bg-zinc-100 rounded-full flex items-center justify-center hover:bg-zinc-200 transition-colors -ml-2"
        >
          <ChevronLeftIcon className="w-5 h-5 absolute z-10 -ml-0.5 text-zinc-700" />
        </button>
        <h1 className="font-bold text-lg ml-3 tracking-tight">Alokasikan Saldo</h1>
      </div>

      <div className="px-5 pt-6 pb-24 space-y-6">
        <form onSubmit={form.handleSubmit((d) => topupMutation.mutate(d))} className="space-y-6">
          {/* Nominal Pilihan */}
          <div className="space-y-3">
            <label className="text-[11px] font-bold text-zinc-500 tracking-widest uppercase mb-2 block">
              Pilih Nominal Alokasi
            </label>
            <div className="grid grid-cols-2 gap-3">
              {PRESET_AMOUNTS.map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => handlePresetClick(val)}
                  className={`py-4 rounded-xl font-bold text-[15px] transition-all border ${
                    selectedPreset === val
                      ? 'bg-zinc-900 text-white border-zinc-900 shadow-md scale-[0.98]'
                      : 'bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300 shadow-sm'
                  }`}
                >
                  {val.toLocaleString('id-ID')}
                </button>
              ))}
            </div>
          </div>

          {/* Nominal Lainnya */}
          <div className="bg-white rounded-2xl p-5 border border-zinc-200 shadow-sm">
            <label className="text-[11px] font-bold text-zinc-500 tracking-widest uppercase mb-2 block">
              Nominal Lainnya
            </label>
            <div className="flex items-center">
              <span className="text-xl font-bold text-zinc-400 mr-2">Rp</span>
              <input
                type="text"
                value={amount > 0 ? amount.toLocaleString('id-ID') : ''}
                onChange={handleCustomAmountChange}
                placeholder="0"
                className="bg-transparent border-none text-2xl font-black text-zinc-900 focus:outline-none w-full placeholder:text-zinc-300"
              />
            </div>
            {form.formState.errors.amount && (
              <p className="text-red-500 text-xs mt-2 font-medium">
                {form.formState.errors.amount.message}
              </p>
            )}
            <p className="text-[11px] text-zinc-500 mt-2 font-medium">
              *Saldo ini akan ditambahkan langsung ke akun Cabang dari saldo sistem/utama.
            </p>
          </div>

          {/* Submit Button */}
          <div className="pt-4">
            <Button
              type="submit"
              disabled={topupMutation.isPending || amount < 10000}
              className="w-full h-14 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-base shadow-[0_4px_14px_0_rgba(251,191,36,0.39)] transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center space-x-2"
            >
              <WalletIcon className="w-5 h-5 mr-1" />
              <span>{topupMutation.isPending ? 'Memproses...' : 'Alokasikan Saldo'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
