import { type FormEvent, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { PillButton } from '@/components/ui/PillButton'
import { useAuth } from '@/lib/auth'

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/profile'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-svh bg-kc-black text-kc-white">
      <Navbar />
      <main className="mx-auto max-w-md px-4 pt-28 pb-16">
        <h1 className="font-display text-center text-3xl font-bold tracking-[0.04em] uppercase">
          Log in
        </h1>
        <p className="mt-2 text-center text-sm text-kc-muted">
          Login is required for chatroom and all form submissions.
        </p>

        <form onSubmit={onSubmit} className="mt-10 space-y-4">
          <label className="block text-sm">
            Email
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/25 bg-transparent px-4 py-3"
            />
          </label>
          <label className="block text-sm">
            Password
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-2 w-full rounded-xl border border-white/25 bg-transparent px-4 py-3"
            />
          </label>
          {error ? <p className="text-sm text-kc-accent">{error}</p> : null}
          <PillButton type="submit" variant="solid" fullWidth disabled={busy}>
            {busy ? 'Signing in…' : 'Log in'}
          </PillButton>
        </form>

        <p className="mt-6 text-center text-sm text-kc-muted">
          New here?{' '}
          <Link to="/register" className="text-kc-white underline">
            Create your profile
          </Link>
        </p>
      </main>
      <Footer />
    </div>
  )
}
