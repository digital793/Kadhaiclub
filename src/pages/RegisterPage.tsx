import { type FormEvent, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { PillButton } from '@/components/ui/PillButton'
import { useAuth } from '@/lib/auth'

const roles = [
  'WRITER',
  'ACTOR',
  'DIRECTOR',
  'PRODUCER',
  'CINEMATOGRAPHER',
  'EDITOR',
  'OTHER',
] as const

const fieldClass =
  'mt-2 w-full rounded-xl border border-white/25 bg-transparent px-4 py-3 text-sm text-kc-white outline-none focus:border-kc-white'

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const form = new FormData(e.currentTarget)
      await register(form)
      navigate('/profile', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="min-h-svh bg-kc-black text-kc-white">
      <Navbar />
      <main className="mx-auto max-w-xl px-4 pt-28 pb-16">
        <h1 className="font-display text-center text-3xl font-bold tracking-[0.04em] uppercase">
          Create your profile
        </h1>
        <p className="mt-2 text-center text-sm text-kc-muted">
          All profile fields are collected at registration so you can submit work and join chat.
        </p>

        <form onSubmit={onSubmit} className="mt-10 space-y-4" encType="multipart/form-data">
          <label className="block text-sm">
            Full name
            <input name="name" required className={fieldClass} placeholder="Your name" />
          </label>
          <label className="block text-sm">
            Email
            <input
              name="email"
              type="email"
              required
              className={fieldClass}
              placeholder="you@email.com"
            />
          </label>
          <label className="block text-sm">
            Password
            <input
              name="password"
              type="password"
              required
              minLength={6}
              className={fieldClass}
              placeholder="At least 6 characters"
            />
          </label>
          <label className="block text-sm">
            Contact number
            <input name="phone" required className={fieldClass} placeholder="+91 …" />
          </label>
          <label className="block text-sm">
            Role
            <select name="role" required defaultValue="WRITER" className={fieldClass}>
              {roles.map((role) => (
                <option key={role} value={role} className="bg-kc-black">
                  {role.charAt(0) + role.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Location
            <input name="location" required className={fieldClass} placeholder="Chennai" />
          </label>
          <label className="block text-sm">
            Bio
            <textarea
              name="bio"
              required
              minLength={10}
              rows={3}
              className={fieldClass}
              placeholder="About you and your craft"
            />
          </label>
          <label className="block text-sm">
            Portfolio URL
            <input name="portfolioUrl" type="url" className={fieldClass} placeholder="https://" />
          </label>
          <label className="block text-sm">
            Profile photo (optional)
            <input name="avatar" type="file" accept="image/*" className="mt-2 block w-full text-sm" />
          </label>
          <label className="block text-sm">
            Resume (PDF/Docx, optional)
            <input
              name="resume"
              type="file"
              accept=".pdf,.doc,.docx"
              className="mt-2 block w-full text-sm"
            />
          </label>

          {error ? <p className="text-sm text-kc-accent">{error}</p> : null}

          <PillButton type="submit" variant="solid" fullWidth disabled={busy}>
            {busy ? 'Creating…' : 'Create profile'}
          </PillButton>
        </form>

        <p className="mt-6 text-center text-sm text-kc-muted">
          Already have an account?{' '}
          <Link to="/login" className="text-kc-white underline">
            Log in
          </Link>
        </p>
      </main>
      <Footer />
    </div>
  )
}
