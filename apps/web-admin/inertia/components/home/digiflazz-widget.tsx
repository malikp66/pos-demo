import { Button } from '@repo/ui/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/ui/dialog'
import { Input } from '@repo/ui/components/ui/input'
import { Label } from '@repo/ui/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components/ui/select'
import { useMutation, useQuery } from '@tanstack/react-query'
import axios from 'axios'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { formatPrice } from '~/utils'

type DepositForm = {
  amount: number
  bank: string
  owner_name: string
}

export default function DigiflazzWidget() {
  const [isDepositOpen, setIsDepositOpen] = useState(false)
  const [depositResult, setDepositResult] = useState<any>(null)

  const {
    data: balance,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ['digiflazz-balance'],
    queryFn: async () => {
      const res = await axios.get('/admin/providers/digiflazz/balance')
      return res.data.data.saldo
    },
  })

  const { register, handleSubmit, setValue, watch, reset } = useForm<DepositForm>({
    defaultValues: {
      amount: 10000,
      bank: '',
      owner_name: '',
    },
  })

  const bankValue = watch('bank')

  const depositMutation = useMutation({
    mutationFn: async (data: DepositForm) => {
      const res = await axios.post('/admin/providers/digiflazz/deposit', data)
      return res.data.data
    },
    onSuccess: (data) => {
      setDepositResult(data)
      toast.success('Permintaan deposit berhasil dibuat')
      reset()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Gagal membuat deposit')
    },
  })

  const onSubmit = (data: DepositForm) => {
    if (data.amount < 10000) {
      toast.error('Minimal deposit Rp 10.000')
      return
    }
    depositMutation.mutate(data)
  }

  return (
    <div className="rounded-lg border bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white shadow-md relative overflow-hidden">
      <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 rounded-full bg-white/10 blur-2xl"></div>

      <div className="flex items-center justify-between relative z-10">
        <div>
          <p className="text-blue-100 text-sm font-medium mb-1">Saldo Utama (Digiflazz)</p>
          {isLoading ? (
            <div className="h-8 w-32 bg-white/20 animate-pulse rounded"></div>
          ) : (
            <h3 className="text-3xl font-bold tracking-tight">
              {formatPrice(Number(balance || 0))}
            </h3>
          )}
        </div>

        <Button
          onClick={() => {
            setIsDepositOpen(true)
            setDepositResult(null)
          }}
          variant="secondary"
          className="font-semibold"
        >
          Isi Saldo
        </Button>
      </div>

      <Dialog open={isDepositOpen} onOpenChange={setIsDepositOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Deposit Saldo Digiflazz</DialogTitle>
            <DialogDescription>
              Isi saldo utama yang akan digunakan untuk transaksi PPOB di semua cabang.
            </DialogDescription>
          </DialogHeader>

          {depositResult ? (
            <div className="space-y-4 py-4">
              <div className="bg-green-50 text-green-800 p-4 rounded-lg border border-green-200">
                <p className="font-semibold text-center mb-2">Instruksi Transfer</p>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Bank Tujuan:</span>
                    <span className="font-bold">{depositResult.bank}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Nominal Transfer:</span>
                    <span className="font-bold text-lg text-primary">
                      {formatPrice(depositResult.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Atas Nama:</span>
                    <span className="font-medium text-right">{depositResult.owner_name}</span>
                  </div>
                  <div className="pt-2 mt-2 border-t border-green-200 text-xs text-center">
                    {depositResult.notes}
                  </div>
                </div>
              </div>
              <Button
                className="w-full"
                onClick={() => {
                  setIsDepositOpen(false)
                  refetch()
                }}
              >
                Selesai
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="amount">Nominal Deposit</Label>
                <Input
                  id="amount"
                  type="number"
                  min="10000"
                  {...register('amount', { valueAsNumber: true, min: 10000 })}
                />
                <p className="text-xs text-muted-foreground">Minimal Rp 10.000</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bank">Pilih Bank</Label>
                <Select value={bankValue} onValueChange={(val) => setValue('bank', val)}>
                  <SelectTrigger id="bank">
                    <SelectValue placeholder="Pilih Bank Tujuan" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BCA">BCA (Perusahaan)</SelectItem>
                    <SelectItem value="MANDIRI">Mandiri (Perusahaan)</SelectItem>
                    <SelectItem value="BRI">BRI (Perusahaan)</SelectItem>
                    <SelectItem value="BNI">BNI (Perusahaan)</SelectItem>
                    <SelectItem value="Flip">Flip (Perorangan)</SelectItem>
                    <SelectItem value="ShopeePay">ShopeePay (Perorangan)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="owner_name">Nama Pengirim</Label>
                <Input
                  id="owner_name"
                  placeholder="Nama pemilik rekening bank pengirim"
                  {...register('owner_name', { required: true })}
                />
              </div>

              <DialogFooter className="pt-4">
                <Button type="button" variant="outline" onClick={() => setIsDepositOpen(false)}>
                  Batal
                </Button>
                <Button type="submit" disabled={depositMutation.isPending || !bankValue}>
                  {depositMutation.isPending ? 'Memproses...' : 'Buat Tiket Deposit'}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
