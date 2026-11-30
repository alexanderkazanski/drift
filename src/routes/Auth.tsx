import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { Moon, Mail } from 'lucide-react'
import { signInWithEmail } from '../lib/auth'
import { supabaseConfigured } from '../lib/supabase'

export function Auth() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string>()
  const [busy, setBusy] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError(undefined)
    const res = await signInWithEmail(email.trim())
    setBusy(false)
    if (res.error) setError(res.error)
    else setSent(true)
  }

  return (
    <div className="min-h-screen grid place-items-center px-5">
      <div className="w-full max-w-sm">
        <Link to="/" className="flex items-center gap-2 justify-center mb-8">
          <Moon size={22} className="text-drift" />
          <span className="display text-xl font-medium">Drift</span>
        </Link>
        <div className="card p-6">
          {sent ? (
            <div className="text-center">
              <Mail size={28} className="text-drift mx-auto mb-3" />
              <h1 className="display text-xl mb-2">Check your email</h1>
              <p className="text-sm text-mist">
                We sent a sign-in link to <strong>{email}</strong>. Open it on this device to pick
                up your nights.
              </p>
            </div>
          ) : (
            <>
              <h1 className="display text-xl text-center mb-1">Sign in</h1>
              <p className="text-sm text-mist text-center mb-5">
                Magic link only — no passwords, nothing to remember.
              </p>
              {supabaseConfigured ? (
                <form onSubmit={submit} className="space-y-3">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="field"
                  />
                  {error && <p className="text-sm text-red-400">{error}</p>}
                  <button type="submit" className="btn-primary w-full" disabled={busy}>
                    {busy ? 'Sending…' : 'Email me a link'}
                  </button>
                </form>
              ) : (
                <p className="text-sm text-mist text-center">
                  Accounts are not set up on this deployment yet. Everything still works — sessions
                  save on this device.
                </p>
              )}
            </>
          )}
        </div>
        <p className="text-center mt-4">
          <Link to="/app" className="text-sm text-drift font-medium">
            Continue as guest →
          </Link>
        </p>
      </div>
    </div>
  )
}
