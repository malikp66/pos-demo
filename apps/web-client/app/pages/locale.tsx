import { QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { Provider, useAtom, useSetAtom } from 'jotai'
import { useHydrateAtoms } from 'jotai/utils'
import { queryClientAtom } from 'jotai-tanstack-query'
import { useEffect } from 'react'
import { Outlet, redirect } from 'react-router'
import UserLayout from '~/components/layout/user-layout'
import { queryClient, store } from '~/store/store'
import { authTokenAtom } from '~/store/token'
import { userAtom } from '~/store/user'
import type { Route } from './+types'

// export const loader = async ({
//   params,
//   request,

//   context,
// }: Route.LoaderArgs) => {
//   const url = new URL(request.url);

//   const locale = params.locale;
//   let i18next = getInstance(context);

//   // check locale match atau tidak
//   if (!locale || !i18next.languages.includes(locale)) {
//     // jika tidak cocok, redirect ke default locale
//     await i18next.changeLanguage(locale || "id");
//     return redirect(`/${i18next.language}${url.pathname}`);
//   }

//   return null; // or return some data if required
// };

export default function Locale(_args: Route.ComponentProps) {
  useHydrateAtoms([[queryClientAtom, queryClient]])
  const setAuthToken = useSetAtom(authTokenAtom)
  const [user] = useAtom(userAtom)

  useEffect(() => {
    if (user.isError) {
      setAuthToken(null)
    }
  }, [user])

  if (user.isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-linear-to-br from-amber-50 to-orange-100">
        <div className="relative flex items-center justify-center w-20 h-20 mb-6">
          <div className="absolute inset-0 animate-ping rounded-full bg-primary/20"></div>
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-primary z-10"></div>
          <img
            src="/gands-logo.png"
            alt="Gands"
            className="absolute w-8 object-contain z-20 animate-pulse"
          />
        </div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Memuat...</h2>
        <p className="text-slate-600 font-medium">Harap tunggu sebentar.</p>
      </div>
    )
  }

  if (user.isError) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-red-100">
        <h2 className="text-xl font-semibold text-red-700 mb-2">Error</h2>
        <p className="text-red-500">Failed to load user data. Please Refresh</p>
      </div>
    )
  }

  return (
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <UserLayout>
          <Outlet />
        </UserLayout>
        <ReactQueryDevtools initialIsOpen={false} />
        {/* <NProgressBar /> */}
      </Provider>
    </QueryClientProvider>
  )
}
