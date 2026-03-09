import { HomeIcon, SearchIcon } from 'lucide-react'

export default function NotFound() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-12">
      {/* Glow BG */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-32 left-1/2 -translate-x-1/2 w-[500px] h-[500px] rounded-full bg-primary/10 blur-[120px]" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] rounded-full bg-amber-300/15 blur-[100px]" />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
        {/* Logo */}
        <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 shadow-inner ring-1 ring-primary/20">
          <img src="/gands-logo.png" alt="Gands" className="w-10 object-contain" />
        </div>

        {/* Error Code */}
        <div className="text-7xl font-black text-foreground tracking-tighter mb-2 leading-none">
          404
        </div>

        {/* Badge */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold mb-4 bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
          Halaman Tidak Ditemukan
        </div>

        {/* Message */}
        <p className="text-muted-foreground text-sm leading-relaxed mb-8 max-w-[280px]">
          Maaf, halaman yang Anda cari tidak ada, atau mungkin sudah dipindahkan ke tempat lain.
        </p>

        {/* Actions */}
        <div className="flex flex-col gap-3 w-full">
          <a
            href="/"
            className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-bold text-sm flex items-center justify-center gap-2 shadow-md shadow-primary/20 hover:shadow-primary/30 transition-all active:scale-[0.98]"
          >
            <HomeIcon className="w-4 h-4" />
            Kembali ke Beranda
          </a>
          <a
            href="javascript:history.back()"
            className="w-full h-11 rounded-xl border border-border bg-card text-foreground font-medium text-sm flex items-center justify-center gap-2 hover:bg-muted transition-colors active:scale-[0.98]"
          >
            ← Halaman Sebelumnya
          </a>
        </div>
      </div>
    </main>
  )
}
