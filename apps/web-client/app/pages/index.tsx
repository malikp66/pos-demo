import { Suspense, useId } from 'react'
import { Await, Link, redirect, useLoaderData } from 'react-router'
import BalanceWidget from '~/components/home/balance-widget'
import CategoryGrid from '~/components/home/category-grid'
import { apiClient } from '~/utils/axios'
import type { Route } from './+types'

export async function loader(_args: Route.LoaderArgs) {
  try {
    const response = await apiClient.get('/home/products')

    return {
      data: response.data?.data,
    }
  } catch (_) {
    return redirect('/error')
  }
}

export default function Index(_args: Route.ComponentProps) {
  const { data } = useLoaderData()
  const id = useId()

  return (
    <div className="w-full space-y-6 md:space-y-8">
      <BalanceWidget />
      <CategoryGrid data={data} />
    </div>
  )
}
