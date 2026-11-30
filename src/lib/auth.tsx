import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase, type AuthUser } from './supabase'

type AuthState = { user: AuthUser | null; ready: boolean }
const Ctx = createContext<AuthState>({ user: null, ready: false })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({ user: null, ready: !supabase })
  useEffect(() => {
    if (!supabase) return
    void supabase.auth.getUser().then(({ data }) => {
      setState({ user: data.user, ready: true })
    })
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setState({ user: session?.user ?? null, ready: true })
    })
    return () => sub.subscription.unsubscribe()
  }, [])
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>
}

export function useAuth() {
  return useContext(Ctx)
}

export async function signInWithEmail(email: string): Promise<{ error?: string }> {
  if (!supabase) return { error: 'Accounts are not configured yet.' }
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: window.location.origin + '/app' },
  })
  return error ? { error: error.message } : {}
}

export async function signOut() {
  if (supabase) await supabase.auth.signOut()
}
