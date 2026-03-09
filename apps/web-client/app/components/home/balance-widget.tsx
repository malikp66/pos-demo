import { useAtomValue } from 'jotai'
import { HistoryIcon, WalletIcon } from 'lucide-react'
import { Link } from 'react-router'
import { userAtom } from '~/store/user'
import { formatPrice } from '~/utils/format'

export default function BalanceWidget() {
  const user = useAtomValue(userAtom)

  if (!user.isSuccess || !user.data) {
    return (
      <div className="w-full flex items-center justify-between p-4 bg-card border border-border/50 rounded-2xl shadow-sm mt-4 animate-pulse">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-muted"></div>
          <div className="space-y-2">
            <div className="w-20 h-3 bg-muted rounded"></div>
            <div className="w-32 h-5 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full flex items-center justify-between p-4 bg-linear-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-2xl shadow-sm mt-4">
      <div className="flex items-center gap-3">
        <div className="p-2.5 bg-primary/20 text-primary rounded-full">
          <WalletIcon className="w-6 h-6" />
        </div>
        <div className="flex flex-col">
          <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Saldo Cabang
          </span>
          <span className="text-lg font-bold text-foreground">
            {formatPrice(user.data.balance)}
          </span>
        </div>
      </div>
      <Link
        to="/user/deposit/history"
        className="flex items-center justify-center p-2.5 bg-background border border-border shadow-sm rounded-full bg-background hover:bg-muted transition-colors active:scale-95"
      >
        <HistoryIcon className="w-5 h-5 text-foreground" />
      </Link>
    </div>
  )
}
