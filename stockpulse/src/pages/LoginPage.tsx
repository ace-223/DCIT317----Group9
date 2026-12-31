
import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '@/features/auth'

export function LoginPage() {
  const { user, loading, signIn } = useAuth()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const from = (
    location.state as { from?: { pathname?: string } } | null
  )?.from?.pathname

  if (loading) {
    return <p className="p-6 text-muted">Checking your session...</p>
  }

  if (user) {
    return <Navigate to={from || '/pos'} replace />
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await signIn(email.trim(), password)
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to sign in. Try again.',
      )
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-5 rounded-2xl border border-line bg-surface p-8 shadow-sm"
      >
        <div>
          <h1 className="text-2xl font-bold text-forest">StockPulse</h1>
          <p className="mt-2 text-sm text-muted">Sign in to your account</p>
        </div>

        {error && (
  <p
    role="alert"
    className="animate-shake rounded-lg bg-crit-bg p-3 text-sm text-crit-fg"
  >
    {error}
  </p>
)}

        <div className="space-y-2">
          <label htmlFor="email" className="text-sm font-medium text-ink">
            Email address
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="password" className="text-sm font-medium text-ink">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="w-full rounded-lg border border-line bg-surface px-3 py-2 text-ink"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-forest px-4 py-3 font-semibold text-white disabled:opacity-60"
        >
          {submitting ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </main>
  )
}