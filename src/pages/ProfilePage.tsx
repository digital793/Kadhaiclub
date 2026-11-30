import { type FormEvent, useEffect, useState } from 'react'
import {
  FileText,
  Globe,
  MessageSquare,
  Search,
  X,
  ExternalLink,
  MapPin,
  Sparkles,
  ArrowRight,
} from 'lucide-react'
import { Footer } from '@/components/layout/Footer'
import { Navbar } from '@/components/layout/Navbar'
import { PillButton } from '@/components/ui/PillButton'
import { api, mediaUrl } from '@/lib/api'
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

type MineResponse = {
  submissions: Array<{ id: string; type: string; title: string; status: string }>
  casting: Array<{
    id: string
    status: string
    casting: { project: string; role: string }
  }>
}

type CreatorSummary = {
  id: string
  name: string
  role: string
  location: string
  bio: string
  avatarUrl: string | null
  portfolioUrl: string | null
  resumeUrl: string | null
  createdAt: string
}

type CreatorDetail = CreatorSummary & {
  submissionsCount?: number
  phone?: string | null
}

export function ProfilePage() {
  const { user, logout, updateProfile } = useAuth()
  const [mine, setMine] = useState<MineResponse | null>(null)
  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [msg, setMsg] = useState('')
  const [error, setError] = useState('')

  // Creators directory state
  const [creators, setCreators] = useState<CreatorSummary[]>([])
  const [creatorSearch, setCreatorSearch] = useState('')
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | null>(null)
  const [creatorDetail, setCreatorDetail] = useState<CreatorDetail | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)

  useEffect(() => {
    void api<MineResponse>('/api/submissions/mine').then(setMine).catch(() => setMine(null))
  }, [])

  // Load community creators
  useEffect(() => {
    void api<{ items: CreatorSummary[] }>('/api/content/all-creators')
      .then((d) => setCreators(d.items ?? []))
      .catch(() => setCreators([]))
  }, [])

  // When a creator is selected, fetch full details including chat rooms
  useEffect(() => {
    if (!selectedCreatorId) {
      setCreatorDetail(null)
      return
    }
    setLoadingDetail(true)
    void api<{ creator: CreatorDetail }>(`/api/content/creators/${selectedCreatorId}`)
      .then((d) => setCreatorDetail(d.creator))
      .catch(() => {
        // Fallback to basic info from creators list
        const basic = creators.find((c) => c.id === selectedCreatorId)
        if (basic) {
          setCreatorDetail({ ...basic })
        }
      })
      .finally(() => setLoadingDetail(false))
  }, [selectedCreatorId, creators])

  if (!user) return null

  const onSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMsg('')
    try {
      const form = new FormData(e.currentTarget)
      const avatar = form.get('avatar')
      const resume = form.get('resume')
      if (avatar instanceof File && !avatar.size) form.delete('avatar')
      if (resume instanceof File && !resume.size) form.delete('resume')
      await updateProfile(form)
      setMsg('Profile updated successfully!')
      setEditing(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setBusy(false)
    }
  }

  const filteredCreators = creators.filter((c) => {
    const q = creatorSearch.toLowerCase().trim()
    if (!q) return true
    return (
      c.name.toLowerCase().includes(q) ||
      c.role.toLowerCase().includes(q) ||
      c.location.toLowerCase().includes(q) ||
      c.bio.toLowerCase().includes(q)
    )
  })

  return (
    <div className="min-h-svh bg-kc-black text-kc-white">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 pt-28 pb-20 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <h1 className="font-display text-3xl font-bold tracking-[0.04em] uppercase sm:text-4xl">
            Creator Profile & Community
          </h1>
          <p className="mt-2 text-sm text-kc-muted">
            Manage your credentials, track submissions, and explore active creators in the Kadhai Club.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
          {/* Main Column: User's Own Profile */}
          <div className="space-y-8 lg:col-span-7 xl:col-span-8">
            {/* User Profile Card */}
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-zinc-900/60 to-zinc-950/80 p-6 sm:p-8 backdrop-blur-md shadow-2xl">
              <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left sm:gap-6">
                <div
                  className="size-28 shrink-0 overflow-hidden rounded-full border-2 border-white/20 bg-zinc-800/80 shadow-lg sm:size-32"
                  style={
                    mediaUrl(user.avatarUrl)
                      ? {
                          backgroundImage: `url(${mediaUrl(user.avatarUrl)})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }
                      : undefined
                  }
                >
                  {!user.avatarUrl && (
                    <div className="flex h-full w-full items-center justify-center text-3xl font-bold text-white/40">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex-1 sm:mt-0">
                  <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                    <h2 className="text-2xl font-bold text-white">{user.name}</h2>
                    <span className="rounded-full bg-red-500/15 border border-red-500/30 px-3 py-0.5 text-xs font-semibold text-red-300">
                      {user.role.charAt(0) + user.role.slice(1).toLowerCase()}
                    </span>
                  </div>

                  <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-zinc-400 sm:justify-start">
                    <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                    {user.location} · Member since {new Date(user.createdAt).getFullYear()}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-zinc-300">
                    {user.bio || 'No bio provided yet.'}
                  </p>
                </div>
              </div>

              {/* Info grid */}
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <Info label="Email Address" value={user.email} />
                <Info label="Contact Phone" value={user.phone} />
                <Info
                  label="Portfolio Link"
                  value={user.portfolioUrl ? 'Visit portfolio website' : 'Not added'}
                  href={user.portfolioUrl}
                  isExternal
                />
                <Info
                  label="Resume / CV"
                  value={user.resumeUrl ? 'View resume PDF' : 'Not uploaded'}
                  href={mediaUrl(user.resumeUrl)}
                  isExternal
                />
              </div>

              <div className="mt-8 flex justify-center sm:justify-start">
                <PillButton
                  type="button"
                  variant={editing ? 'outline' : 'solid'}
                  onClick={() => {
                    setEditing((v) => !v)
                    setMsg('')
                    setError('')
                  }}
                >
                  {editing ? 'Cancel edit' : 'Edit profile & documents'}
                </PillButton>
              </div>

              {/* Edit Form */}
              {editing && (
                <form
                  onSubmit={(e) => void onSave(e)}
                  className="mt-8 space-y-4 rounded-2xl border border-white/15 bg-black/40 p-6"
                  encType="multipart/form-data"
                >
                  <p className="text-sm text-kc-muted">
                    Update your details below. Upload a new photo or resume only if you wish to replace existing files.
                  </p>
                  <label className="block text-sm">
                    Full name
                    <input name="name" required defaultValue={user.name} className={fieldClass} />
                  </label>
                  <label className="block text-sm">
                    Contact number
                    <input name="phone" required defaultValue={user.phone} className={fieldClass} />
                  </label>
                  <label className="block text-sm">
                    Role
                    <select name="role" required defaultValue={user.role} className={fieldClass}>
                      {roles.map((role) => (
                        <option key={role} value={role} className="bg-kc-black">
                          {role.charAt(0) + role.slice(1).toLowerCase()}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-sm">
                    Location
                    <input name="location" required defaultValue={user.location} className={fieldClass} />
                  </label>
                  <label className="block text-sm">
                    Bio
                    <textarea
                      name="bio"
                      required
                      minLength={10}
                      rows={3}
                      defaultValue={user.bio}
                      className={fieldClass}
                    />
                  </label>
                  <label className="block text-sm">
                    Portfolio URL
                    <input
                      name="portfolioUrl"
                      type="url"
                      defaultValue={user.portfolioUrl ?? ''}
                      className={fieldClass}
                      placeholder="https://"
                    />
                  </label>
                  <label className="block text-sm">
                    Profile photo (optional)
                    <input name="avatar" type="file" accept="image/*" className="mt-2 block w-full text-sm" />
                    {user.avatarUrl ? (
                      <span className="mt-1 block text-xs text-kc-muted">Current photo on file</span>
                    ) : null}
                  </label>
                  <label className="block text-sm">
                    Resume (PDF/Docx, optional)
                    <input
                      name="resume"
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="mt-2 block w-full text-sm"
                    />
                    {user.resumeUrl ? (
                      <a
                        href={mediaUrl(user.resumeUrl) ?? '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 block text-xs text-kc-muted underline"
                      >
                        Current resume on file — open
                      </a>
                    ) : (
                      <span className="mt-1 block text-xs text-kc-muted">No resume uploaded yet</span>
                    )}
                  </label>

                  {error ? <p className="text-sm text-kc-accent">{error}</p> : null}
                  {msg ? <p className="text-sm text-emerald-400">{msg}</p> : null}

                  <PillButton type="submit" variant="solid" fullWidth disabled={busy}>
                    {busy ? 'Saving…' : 'Save changes'}
                  </PillButton>
                </form>
              )}
            </div>

            {/* My Submissions */}
            <div className="rounded-3xl border border-white/10 bg-zinc-950/60 p-6 sm:p-8">
              <h3 className="font-display text-xl font-bold tracking-[0.04em] uppercase">
                My Submissions & Auditions
              </h3>
              <div className="mt-4 space-y-3">
                {mine?.submissions.map((s) => (
                  <Row
                    key={s.id}
                    name={`${s.type === 'SCRIPT' ? 'Script' : 'Project'} - “${s.title}”`}
                    status={s.status}
                  />
                ))}
                {mine?.casting.map((c) => (
                  <Row
                    key={c.id}
                    name={`Casting - “${c.casting.project}” (${c.casting.role})`}
                    status={c.status}
                  />
                ))}
                {!mine?.submissions?.length && !mine?.casting?.length ? (
                  <p className="text-sm text-kc-muted py-4">No submissions or audition tapes submitted yet.</p>
                ) : null}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-950/40 p-5">
              <div className="flex items-center gap-3">
                <MessageSquare className="h-5 w-5 text-red-400" />
                <div>
                  <p className="text-sm font-semibold">Join the Creator Chatroom</p>
                  <p className="text-xs text-zinc-400">Connect with fellow writers, directors, and actors.</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <PillButton href="/chatroom" variant="outline">
                  Open chatroom
                </PillButton>
                <button
                  type="button"
                  onClick={logout}
                  className="rounded-full border border-red-500/40 px-5 py-2 text-xs font-semibold text-red-400 hover:bg-red-500/10 transition"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar: Existing Community Creators */}
          <div className="space-y-4 lg:col-span-5 xl:col-span-4">
            <div className="rounded-3xl border border-white/10 bg-zinc-900/40 p-6 backdrop-blur-md">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-red-400" />
                  <h3 className="font-display text-lg font-bold tracking-[0.04em] uppercase text-white">
                    Community Creators
                  </h3>
                </div>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-xs font-semibold text-zinc-300">
                  {creators.length}
                </span>
              </div>
              <p className="mt-1 text-xs text-zinc-400">
                Browse fellow creators, view resumes, portfolios, and active chatrooms.
              </p>

              {/* Search Bar */}
              <div className="relative mt-4">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
                <input
                  type="text"
                  value={creatorSearch}
                  onChange={(e) => setCreatorSearch(e.target.value)}
                  placeholder="Search creators by name or role…"
                  className="w-full rounded-xl border border-white/15 bg-black/40 py-2 pl-9 pr-3 text-xs text-white placeholder-zinc-500 outline-none focus:border-red-500"
                />
              </div>

              {/* Creators List */}
              <div className="mt-4 max-h-[600px] space-y-2.5 overflow-y-auto pr-1">
                {filteredCreators.length === 0 ? (
                  <p className="py-6 text-center text-xs text-zinc-500">No creators found matching search.</p>
                ) : (
                  filteredCreators.map((creator) => (
                    <button
                      key={creator.id}
                      type="button"
                      onClick={() => setSelectedCreatorId(creator.id)}
                      className="group flex w-full items-center gap-3.5 rounded-2xl border border-white/[0.07] bg-zinc-950/50 p-3 text-left transition-all hover:border-red-500/40 hover:bg-zinc-900/80 cursor-pointer"
                    >
                      <div
                        className="size-11 shrink-0 overflow-hidden rounded-full border border-white/10 bg-zinc-800"
                        style={
                          mediaUrl(creator.avatarUrl)
                            ? {
                                backgroundImage: `url(${mediaUrl(creator.avatarUrl)})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                              }
                            : undefined
                        }
                      >
                        {!creator.avatarUrl && (
                          <div className="flex h-full w-full items-center justify-center text-sm font-semibold text-white/40">
                            {creator.name.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <p className="truncate text-xs font-semibold text-white group-hover:text-red-300">
                            {creator.name}
                          </p>
                          <span className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] font-medium text-zinc-400">
                            {creator.role.charAt(0) + creator.role.slice(1).toLowerCase()}
                          </span>
                        </div>
                        <p className="truncate text-[11px] text-zinc-400 mt-0.5">
                          {creator.location} {creator.bio ? `· ${creator.bio}` : ''}
                        </p>
                      </div>

                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-zinc-500 opacity-0 group-hover:opacity-100 group-hover:text-red-400 transition" />
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Creator Detail Modal */}
      {selectedCreatorId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-white/20 bg-zinc-950 p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedCreatorId(null)}
              className="absolute right-5 top-5 rounded-full border border-white/10 bg-white/5 p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            {loadingDetail ? (
              <div className="py-16 text-center text-sm text-zinc-400">Loading creator profile…</div>
            ) : creatorDetail ? (
              <div>
                {/* Creator Header */}
                <div className="flex flex-col items-center text-center sm:flex-row sm:items-start sm:text-left sm:gap-5">
                  <div
                    className="size-24 shrink-0 overflow-hidden rounded-full border-2 border-red-500/40 bg-zinc-800 shadow-xl"
                    style={
                      mediaUrl(creatorDetail.avatarUrl)
                        ? {
                            backgroundImage: `url(${mediaUrl(creatorDetail.avatarUrl)})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                          }
                        : undefined
                    }
                  >
                    {!creatorDetail.avatarUrl && (
                      <div className="flex h-full w-full items-center justify-center text-2xl font-bold text-white/40">
                        {creatorDetail.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 sm:mt-0 flex-1">
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-start">
                      <h3 className="text-2xl font-bold text-white">{creatorDetail.name}</h3>
                      <span className="rounded-full bg-red-500/15 border border-red-500/30 px-3 py-0.5 text-xs font-semibold text-red-300">
                        {creatorDetail.role.charAt(0) + creatorDetail.role.slice(1).toLowerCase()}
                      </span>
                    </div>

                    <p className="mt-1 flex items-center justify-center gap-1.5 text-xs text-zinc-400 sm:justify-start">
                      <MapPin className="h-3.5 w-3.5 text-zinc-500" />
                      {creatorDetail.location} · Joined {new Date(creatorDetail.createdAt).toLocaleDateString()}
                    </p>

                    <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                      {creatorDetail.bio || 'No bio shared.'}
                    </p>
                  </div>
                </div>

                {/* Portfolio & Resume Actions */}
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {creatorDetail.resumeUrl ? (
                    <a
                      href={mediaUrl(creatorDetail.resumeUrl) ?? '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-emerald-300 hover:bg-emerald-500/20 transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <FileText className="h-4 w-4" />
                        <span className="text-xs font-semibold">View Resume / CV (PDF)</span>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-xs text-zinc-500">
                      <FileText className="h-4 w-4" />
                      <span>No resume uploaded</span>
                    </div>
                  )}

                  {creatorDetail.portfolioUrl ? (
                    <a
                      href={creatorDetail.portfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center justify-between rounded-2xl border border-sky-500/30 bg-sky-500/10 p-3.5 text-sky-300 hover:bg-sky-500/20 transition"
                    >
                      <div className="flex items-center gap-2.5">
                        <Globe className="h-4 w-4" />
                        <span className="text-xs font-semibold">Visit Portfolio Website</span>
                      </div>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <div className="flex items-center gap-2.5 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-xs text-zinc-500">
                      <Globe className="h-4 w-4" />
                      <span>No portfolio link</span>
                    </div>
                  )}
                </div>

                {/* Full Profile Details */}
                <div className="mt-8 space-y-4">
                  <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                    <Sparkles className="h-4 w-4 text-red-400" />
                    <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
                      Full Profile
                    </h4>
                  </div>

                  {/* Info cards row */}
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Role / Craft</p>
                      <p className="mt-1.5 text-sm font-semibold text-white">
                        {creatorDetail.role.charAt(0) + creatorDetail.role.slice(1).toLowerCase()}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Location</p>
                      <p className="mt-1.5 text-sm font-semibold text-white flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-zinc-500 shrink-0" />
                        {creatorDetail.location || '—'}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Member Since</p>
                      <p className="mt-1.5 text-sm font-semibold text-white">
                        {new Date(creatorDetail.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })}
                      </p>
                    </div>
                    <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">Community Status</p>
                      <p className="mt-1.5 text-sm font-semibold text-emerald-400">Active Creator</p>
                    </div>
                  </div>

                  {/* Bio full text */}
                  <div className="rounded-2xl border border-white/10 bg-zinc-900/60 p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500 mb-2">About</p>
                    <p className="text-sm leading-relaxed text-zinc-300 whitespace-pre-line">
                      {creatorDetail.bio || 'This creator hasn\'t written a bio yet.'}
                    </p>
                  </div>
                </div>

                <div className="mt-8 flex justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedCreatorId(null)}
                    className="rounded-full border border-white/20 px-6 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/10 hover:text-white transition"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <p className="py-10 text-center text-sm text-zinc-500">Creator details not found.</p>
            )}
          </div>
        </div>
      )}

      <Footer />
    </div>
  )
}

function Info({
  label,
  value,
  href,
  isExternal,
}: {
  label: string
  value: string
  href?: string | null
  isExternal?: boolean
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-950/40 p-4 text-center">
      <p className="text-[11px] tracking-wider text-zinc-400 uppercase font-semibold">{label}</p>
      {href ? (
        <a
          href={href}
          className="mt-1.5 flex items-center justify-center gap-1 text-sm font-medium text-kc-white hover:text-kc-red transition underline truncate"
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noreferrer' : undefined}
        >
          <span>{value}</span>
          {isExternal && <ExternalLink className="h-3 w-3 inline" />}
        </a>
      ) : (
        <p className="mt-1.5 text-sm font-medium text-zinc-200 truncate">{value}</p>
      )}
    </div>
  )
}

function Row({ name, status }: { name: string; status: string }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-white/10 py-3 text-sm">
      <span>{name}</span>
      <span className="font-medium text-emerald-400">{status}</span>
    </div>
  )
}
