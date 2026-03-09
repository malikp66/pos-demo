import { cn } from '@repo/ui/lib/utils'
import {
  AlertTriangleIcon,
  ArrowLeftIcon,
  CheckCircle2Icon,
  ChevronDownIcon,
  FacebookIcon,
  HeadsetIcon,
  InstagramIcon,
  MailIcon,
  MessageCircleIcon,
  RefreshCcwIcon,
  RotateCcwIcon,
  SearchIcon,
  SendIcon,
  ShieldCheckIcon,
} from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router'

const WHATSAPP_URL = 'https://wa.me/6282122504669'
const TELEGRAM_URL = 'https://t.me/gands'
const INSTAGRAM_URL = 'https://instagram.com/gands'
const FACEBOOK_URL = 'https://facebook.com/gands'
const SUPPORT_EMAIL = 'support@gands.id'

const FAQ_ITEMS = [
  {
    q: 'Transaksi pelanggan pending / belum berhasil',
    a: 'Cek Status Pesanan menggunakan Order ID. Jika status masih pending lebih dari 5 menit setelah pembayaran, hubungi admin pusat atau CS kami segera.',
  },
  {
    q: 'Topup/pulsa lambat atau tidak masuk ke pelanggan',
    a: 'Pastikan nomor/ID game pelanggan sudah benar sebelum transaksi. Jika sudah benar dan tetap gagal, gunakan fitur Cek Status dengan Order ID lalu eskalasi ke admin pusat.',
  },
  {
    q: 'Saldo cabang tidak cukup untuk transaksi',
    a: 'Saldo cabang dikelola oleh admin pusat. Hubungi admin pusat untuk pengisian ulang saldo (deposit). Kasir cabang tidak dapat melakukan top up saldo secara mandiri.',
  },
  {
    q: 'Akun kasir tidak bisa login',
    a: 'Akun kasir dibuat dan dikelola oleh admin pusat. Jika lupa kata sandi atau akun terblokir, hubungi admin pusat atau gunakan tombol "Lupa Kata Sandi" di halaman login.',
  },
]

export default function Support() {
  const navigate = useNavigate()
  const [orderId, setOrderId] = useState('')
  const [contact, setContact] = useState('')
  const [loading, setLoading] = useState<string | null>(null)
  const [statusNote, setStatusNote] = useState('')
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  const handleCheckStatus = (e: React.FormEvent) => {
    e.preventDefault()
    if (!orderId || !contact) return toast.error('Isi Order ID dan Email/No. HP.')
    setLoading('check')
    setTimeout(() => {
      setLoading(null)
      setStatusNote(
        `Status pesanan ${orderId} sedang diproses. Jika pembayaran sudah dilakukan, mohon tunggu beberapa menit.`,
      )
      toast.success('Status diperbarui.')
    }, 700)
  }

  const handleResend = () => {
    if (!orderId || !contact) return toast.error('Isi Order ID dan Email/No. HP.')
    setLoading('resend')
    setTimeout(() => {
      setLoading(null)
      toast.success('Instruksi pembayaran dikirim ulang.')
    }, 600)
  }

  const handleRefund = () => {
    if (!orderId || !contact) return toast.error('Isi Order ID dan Email/No. HP.')
    setLoading('refund')
    setTimeout(() => {
      setLoading(null)
      toast.success('Pengajuan refund dikirim. Tim kami akan meninjau.')
    }, 800)
  }

  return (
    <div className="space-y-5 pb-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="p-2 rounded-full bg-muted/70 hover:bg-muted transition-colors active:scale-95"
        >
          <ArrowLeftIcon className="w-5 h-5" />
        </button>
        <div>
          <h1 className="text-lg font-bold text-foreground leading-tight">Pusat Dukungan</h1>
          <p className="text-xs text-muted-foreground">Bantuan operasional kasir Gands POS</p>
        </div>
      </div>

      {/* Cek Status Order */}
      <section className="rounded-2xl border border-border bg-card/60 p-4">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-1.5 rounded-lg bg-primary/10">
            <SearchIcon className="w-4 h-4 text-primary" />
          </div>
          <h2 className="text-sm font-semibold text-foreground">Cek Status Pesanan</h2>
        </div>
        <form className="space-y-3" onSubmit={handleCheckStatus}>
          <input
            className="w-full h-11 rounded-xl bg-muted/60 border border-border/50 px-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            placeholder="Order ID (contoh: ORD-2024-XXXX)"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            required
          />
          <input
            className="w-full h-11 rounded-xl bg-muted/60 border border-border/50 px-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            placeholder="Email / No. HP"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            required
          />
          <button
            type="submit"
            disabled={loading === 'check'}
            className="w-full h-11 rounded-xl bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-all disabled:opacity-60"
          >
            <SearchIcon className="w-4 h-4" />
            {loading === 'check' ? 'Mengecek…' : 'Cek Status'}
          </button>
        </form>
        {statusNote && (
          <div className="mt-3 rounded-xl bg-muted/50 border border-border/50 p-3 text-xs text-muted-foreground leading-relaxed">
            {statusNote}
          </div>
        )}
      </section>

      {/* Tindakan Cepat */}
      <section className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="text-xs font-bold uppercase text-muted-foreground tracking-widest mb-3">
          Tindakan Cepat
        </p>
        <div className="space-y-2">
          <button
            onClick={handleResend}
            disabled={loading === 'resend'}
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors text-sm font-medium active:scale-[0.98] disabled:opacity-60"
          >
            <RefreshCcwIcon className="w-4 h-4 text-primary shrink-0" />
            {loading === 'resend' ? 'Mengirim ulang…' : 'Kirim Ulang Instruksi Pembayaran'}
          </button>
          <button
            onClick={handleRefund}
            disabled={loading === 'refund'}
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors text-sm font-medium active:scale-[0.98] disabled:opacity-60"
          >
            <RotateCcwIcon className="w-4 h-4 text-orange-500 shrink-0" />
            {loading === 'refund' ? 'Mengajukan…' : 'Ajukan Refund'}
          </button>
          <Link
            to="/faq"
            className="w-full flex items-center gap-3 p-3 rounded-xl bg-muted/50 hover:bg-muted transition-colors text-sm font-medium active:scale-[0.98]"
          >
            <HeadsetIcon className="w-4 h-4 text-blue-500 shrink-0" />
            Lihat FAQ
          </Link>
        </div>
      </section>

      {/* Panduan Cepat / FAQ */}
      <section className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="text-xs font-bold uppercase text-muted-foreground tracking-widest mb-3">
          Panduan Cepat
        </p>
        <div className="space-y-2">
          {FAQ_ITEMS.map((item, i) => (
            <div key={i} className="rounded-xl bg-muted/40 border border-border/40 overflow-hidden">
              <button
                className="w-full flex items-center justify-between p-3 text-left"
                onClick={() => setOpenFaq(openFaq === i ? null : i)}
              >
                <span className="text-sm font-medium text-foreground leading-snug">{item.q}</span>
                <ChevronDownIcon
                  className={cn(
                    'w-4 h-4 text-muted-foreground shrink-0 ml-2 transition-transform',
                    openFaq === i && 'rotate-180',
                  )}
                />
              </button>
              {openFaq === i && (
                <div className="px-3 pb-3 text-xs text-muted-foreground leading-relaxed">
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Status Layanan */}
      <section className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="text-xs font-bold uppercase text-muted-foreground tracking-widest mb-3">
          Status Layanan
        </p>
        <div className="space-y-2">
          <StatusRow
            icon={<ShieldCheckIcon className="w-4 h-4" />}
            label="Gateway Pembayaran"
            status="Normal"
            tone="ok"
          />
          <StatusRow
            icon={<CheckCircle2Icon className="w-4 h-4" />}
            label="Provider Game"
            status="Normal"
            tone="ok"
          />
          <StatusRow
            icon={<AlertTriangleIcon className="w-4 h-4" />}
            label="Sistem Gands"
            status="Gangguan Minor"
            tone="warn"
          />
        </div>
      </section>

      {/* Hubungi Kami */}
      <section className="rounded-2xl border border-border bg-card/60 p-4">
        <p className="text-xs font-bold uppercase text-muted-foreground tracking-widest mb-3">
          Hubungi Kami
        </p>
        <div className="grid grid-cols-2 gap-2">
          {[
            {
              href: WHATSAPP_URL,
              icon: <MessageCircleIcon className="w-5 h-5" />,
              label: 'WhatsApp',
              color: 'text-green-600',
            },
            {
              href: TELEGRAM_URL,
              icon: <SendIcon className="w-5 h-5" />,
              label: 'Telegram',
              color: 'text-blue-500',
            },
            {
              href: INSTAGRAM_URL,
              icon: <InstagramIcon className="w-5 h-5" />,
              label: 'Instagram',
              color: 'text-pink-500',
            },
            {
              href: FACEBOOK_URL,
              icon: <FacebookIcon className="w-5 h-5" />,
              label: 'Facebook',
              color: 'text-blue-600',
            },
            {
              href: `mailto:${SUPPORT_EMAIL}`,
              icon: <MailIcon className="w-5 h-5" />,
              label: 'Email',
              color: 'text-amber-600',
            },
          ].map((ch) => (
            <a
              key={ch.label}
              href={ch.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 p-3 rounded-xl bg-muted/50 border border-border/40 hover:bg-muted transition-colors text-sm font-medium active:scale-[0.98]"
            >
              <span className={ch.color}>{ch.icon}</span>
              {ch.label}
            </a>
          ))}
        </div>
      </section>
    </div>
  )
}

function StatusRow({
  icon,
  label,
  status,
  tone,
}: {
  icon: React.ReactNode
  label: string
  status: string
  tone: 'ok' | 'warn' | 'down'
}) {
  const toneConfig =
    tone === 'ok'
      ? { dot: 'bg-green-500', badge: 'bg-green-500/10 text-green-600' }
      : tone === 'warn'
        ? { dot: 'bg-yellow-500', badge: 'bg-yellow-500/10 text-yellow-700' }
        : { dot: 'bg-red-500', badge: 'bg-red-500/10 text-red-600' }

  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border/40">
      <div className="flex items-center gap-2 text-muted-foreground text-sm">
        {icon}
        <span className="text-foreground">{label}</span>
      </div>
      <span
        className={cn(
          'text-xs px-2 py-0.5 rounded-full font-medium flex items-center gap-1',
          toneConfig.badge,
        )}
      >
        <span className={cn('w-1.5 h-1.5 rounded-full', toneConfig.dot)} />
        {status}
      </span>
    </div>
  )
}
