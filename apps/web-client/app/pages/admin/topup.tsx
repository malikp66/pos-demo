import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@repo/ui/components/ui/button'
import { Input } from '@repo/ui/components/ui/input'
import { ChevronLeftIcon, WalletIcon } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { useNavigate } from 'react-router'
import { useLocale } from 'remix-i18next/react'
import { z } from 'zod'
import { useFormMutation } from '~/hooks/use-form-mutation'
import { apiClient } from '~/utils/axios'
import type { Route } from '../+types'

export const meta = ({}: Route.MetaArgs) => {
  return [{ title: 'Isi Saldo Digiflazz | Admin Gands' }]
}

const PRESET_AMOUNTS = [10000, 20000, 50000, 100000, 250000, 500000]
const BANKS = ['BCA', 'MANDIRI', 'BRI']

const topupSchema = z.object({
  amount: z.number().min(10000, 'Minimal topup Rp 10.000'),
  bank: z.enum(['BCA', 'MANDIRI', 'BRI'], { required_error: 'Pilih bank tujuan' }),
  owner_name: z.string().min(3, 'Nama pemilik rekening minimal 3 karakter'),
})

type TopupSchema = z.infer<typeof topupSchema>

export default function AdminTopup() {
  const navigate = useNavigate()
  const locale = useLocale()
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null)
  const [showResult, setShowResult] = useState<{
    amount: number
    bank: string
    owner_name: string
    notes: string
  } | null>(null)

  const form = useForm<TopupSchema>({
    resolver: zodResolver(topupSchema),
    defaultValues: {
      amount: 0,
    },
  })

  const amount = form.watch('amount')
  const selectedBank = form.watch('bank')

  const topupMutation = useFormMutation({
    form,
    mutationKey: ['admin-topup-digiflazz'],
    mutationFn: async (data: TopupSchema) => {
      const res = await apiClient.post('/admin/digiflazz-deposit', data)
      return res.data.data
    },
    onSuccess: (data) => {
      toast.success('Permintaan deposit berhasil dibuat')
      setShowResult(data)
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || error.message || 'Gagal mengajukan deposit')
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

  if (showResult) {
    return (
      <div className="flex flex-col min-h-[100dvh] bg-white text-zinc-900 animate-in fade-in duration-300 relative z-50">
        <div className="px-5 py-6 flex items-center border-b border-zinc-100 bg-white/95 backdrop-blur-md sticky top-0 z-[60]">
          <button
            onClick={() => navigate(`/${locale}/admin`, { replace: true })}
            className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center hover:bg-zinc-100 transition-colors"
          >
            <ChevronLeftIcon className="w-5 h-5 absolute z-10 -ml-0.5" />
          </button>
          <h1 className="font-bold text-lg ml-2 tracking-tight">Instruksi Transfer</h1>
        </div>

        <div className="flex-1 px-5 pt-6 pb-24 space-y-6">
          <div className="bg-white rounded-[28px] p-6 text-center border border-zinc-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -mr-10 -mt-10"></div>
            <p className="text-sm font-semibold text-zinc-500 uppercase tracking-widest mb-2">
              Mohon Transfer Tepat
            </p>
            <h2 className="text-4xl font-black text-amber-500 mb-5 tracking-tight">
              Rp {showResult.amount.toLocaleString('id-ID')}
            </h2>
            <div className="bg-zinc-50 rounded-2xl p-5 text-left border border-zinc-100 space-y-4">
              <div>
                <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-wider mb-1">
                  Bank Tujuan
                </p>
                <p className="font-black text-zinc-800 text-lg">{showResult.bank}</p>
              </div>
              <div>
                <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-wider mb-1">
                  Atas Nama
                </p>
                <p className="font-black text-zinc-800 text-lg">{showResult.owner_name}</p>
              </div>
              <div className="pt-3 border-t border-zinc-200">
                <p className="text-[11px] text-zinc-500 font-bold uppercase tracking-wider mb-2">
                  Catatan Tambahan
                </p>
                <p className="text-sm font-medium text-zinc-700 bg-white p-4 rounded-xl border border-zinc-100 leading-relaxed shadow-sm">
                  {showResult.notes}
                </p>
              </div>
            </div>
            <p className="text-[13px] text-red-500 mt-6 font-semibold px-2">
              *Transfer harus persis sama sampai 3 digit terakhir agar diproses otomatis oleh
              Digiflazz.
            </p>
          </div>

          <Button
            onClick={() => navigate(`/${locale}/admin`, { replace: true })}
            className="w-full h-14 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-base shadow-[0_4px_14px_0_rgba(251,191,36,0.39)] transition-all"
          >
            Selesai
          </Button>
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
        <h1 className="font-bold text-lg ml-3 tracking-tight">Isi Saldo Digiflazz</h1>
      </div>

      <div className="px-5 pt-6 pb-24 space-y-6">
        {/* Saldo Warning Box */}
        <div className="bg-white rounded-[24px] p-6 flex flex-col items-center justify-center border border-zinc-200 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-2xl -mr-10 -mt-10"></div>
          <span className="text-xs font-bold text-zinc-500 mb-1.5 uppercase tracking-widest">
            Saldo Minimum Top-up
          </span>
          <h2 className="text-3xl font-black text-zinc-900 tracking-tight">Rp 10.000</h2>
        </div>

        <form onSubmit={form.handleSubmit((d) => topupMutation.mutate(d))} className="space-y-6">
          {/* Nominal Pilihan */}
          <div className="space-y-3">
            <label className="text-xs font-bold text-zinc-500 tracking-widest uppercase">
              Pilih Nominal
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
          </div>

          {/* Metode Pembayaran (Banks) */}
          <div className="space-y-3">
            <label className="text-[11px] font-bold text-zinc-500 tracking-widest uppercase mb-2 block">
              Metode Pembayaran
            </label>
            <div className="grid grid-cols-3 gap-3">
              {BANKS.map((bank) => (
                <button
                  key={bank}
                  type="button"
                  onClick={() => {
                    form.setValue('bank', bank as any)
                    form.clearErrors('bank')
                  }}
                  className={`py-3.5 rounded-xl font-bold text-sm transition-all border ${
                    selectedBank === bank
                      ? 'bg-amber-100/50 text-amber-700 border-amber-400 shadow-sm scale-[0.98]'
                      : 'bg-white text-zinc-500 border-zinc-200 hover:border-zinc-300 shadow-sm'
                  }`}
                >
                  {bank}
                </button>
              ))}
            </div>
            {form.formState.errors.bank && (
              <p className="text-red-500 text-xs mt-1 font-medium">
                {form.formState.errors.bank.message}
              </p>
            )}
          </div>

          {/* Nama Rekening */}
          <div className="space-y-3">
            <label className="text-[11px] font-bold text-zinc-500 tracking-widest uppercase mb-2 block">
              Nama Pemilik Rekening
            </label>
            <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden px-4 shadow-sm focus-within:border-amber-400 focus-within:ring-1 focus-within:ring-amber-400 transition-all">
              <Input
                {...form.register('owner_name')}
                placeholder="JOHN DOE"
                className="h-14 bg-transparent border-none px-0 text-zinc-900 font-bold text-base placeholder:text-zinc-300 placeholder:font-semibold focus-visible:ring-0"
              />
            </div>
            {form.formState.errors.owner_name && (
              <p className="text-red-500 text-xs mt-1 font-medium">
                {form.formState.errors.owner_name.message}
              </p>
            )}
            <p className="text-[11px] text-zinc-500 font-medium">
              *Nama pengirim di m-banking harus sesuai agar cepat diproses.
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
              <span>{topupMutation.isPending ? 'Memproses...' : 'Lanjut Pembayaran'}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
