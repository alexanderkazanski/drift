import { useCallback, useEffect, useState } from 'react'
import { supabase, supabaseConfigured } from './supabase'
import { useAuth } from './auth'

const CACHE_KEY = 'drift-pro-products'

export type ProductSlug = 'drift' | 'stillpoint' | 'stillwaters' | 'lens' | 'attention' | 'pass'

function readCache(email?: string): ProductSlug[] {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return []
    const cached = JSON.parse(raw)
    return cached.email === email ? cached.products : []
  } catch {
    return []
  }
}

/** Looks up the email's unlocked product slugs via the security-definer RPC. */
export async function fetchProProducts(email: string): Promise<ProductSlug[]> {
  if (!supabaseConfigured || !supabase) return []
  const { data, error } = await supabase.rpc('pro_products', { p_email: email })
  if (error || !data) return []
  return data as ProductSlug[]
}

export function usePro() {
  const { user } = useAuth()
  const email = user?.email ?? undefined
  const [products, setProducts] = useState<ProductSlug[]>(() => readCache(email))

  const refresh = useCallback(async () => {
    if (!email) {
      setProducts([])
      return
    }
    const p = await fetchProProducts(email)
    localStorage.setItem(CACHE_KEY, JSON.stringify({ email, products: p }))
    setProducts(p)
  }, [email])

  useEffect(() => {
    void refresh()
  }, [refresh])

  return {
    products,
    isPro: products.includes('pass') || products.includes('drift'),
    refresh,
  }
}
