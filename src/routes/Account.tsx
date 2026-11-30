import { Link } from 'react-router-dom'
import { LogOut, Cloud, CloudOff } from 'lucide-react'
import { useAuth, signOut } from '../lib/auth'
import { supabaseConfigured } from '../lib/supabase'

export function Account() {
  const { user } = useAuth()
  return (
    <div className="pt-4 max-w-md">
      <h1 className="display text-2xl mb-6">Account</h1>
      <div className="card p-5">
        <h2 className="font-semibold text-sm mb-2">Sync</h2>
        {user ? (
          <p className="text-sm text-mist flex items-center gap-2">
            <Cloud size={16} className="text-drift shrink-0" />
            Signed in as {user.email}. Nights and ratings sync across devices.
          </p>
        ) : (
          <p className="text-sm text-mist flex items-center gap-2">
            <CloudOff size={16} className="shrink-0" />
            {supabaseConfigured
              ? 'Guest mode — nights stay on this device. Sign in to sync everywhere.'
              : 'Guest mode — nights stay on this device.'}
          </p>
        )}
      </div>
      <div className="mt-4">
        {user ? (
          <button className="btn-ghost" onClick={() => void signOut()}>
            <LogOut size={16} /> Sign out
          </button>
        ) : supabaseConfigured ? (
          <Link to="/auth" className="btn-primary">Sign in</Link>
        ) : null}
      </div>
    </div>
  )
}
