import { type FormEvent, type ReactNode, useEffect, useState, useRef } from 'react'
import { Link, NavLink, Navigate, Outlet, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  LayoutDashboard, Image, Users, Megaphone, Globe, Library,
  Clapperboard, Calendar, Briefcase, Inbox, MessagesSquare, Flag,
  ShieldCheck, LogOut, ExternalLink, Menu, X,
  FileText, Film, UserCheck, GraduationCap, Trash2,
  Search, Download, FileVideo,
  Activity, Star, Zap, ArrowRight, Clock, CheckCircle2,
  CircleDot, Tag, Globe2, MapPin, User2, Mic, Monitor,
  SlidersHorizontal, ChevronDown,
} from 'lucide-react'
import { RequireAdmin } from '@/components/auth/RequireAuth'
import { PillButton } from '@/components/ui/PillButton'
import { api, mediaUrl } from '@/lib/api'
import { getAdminToken, useAuth } from '@/lib/auth'

const GENRE_OPTIONS = [
  'COMEDY',
  'THRILLER',
  'ROMANCE',
  'HISTORY',
  'SCI-FI',
  'HORROR',
  'ACTION',
  'SUPERNATURAL',
  'OTHER',
] as const

const LANGUAGES = ['Tamil', 'English', 'Telugu', 'Malayalam', 'Kannada', 'Hindi', 'Other'] as const

function adminApi<T>(path: string, options: RequestInit = {}) {
  return api<T>(path, {
    ...options,
    token: getAdminToken(),
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  })
}

async function adminUpload<T>(path: string, form: FormData) {
  return api<T>(path, {
    method: 'POST',
    token: getAdminToken(),
    body: form,
  })
}

const fieldClass =
  'mt-1 w-full rounded-lg border border-white/15 bg-zinc-950/60 px-3 py-2 text-sm normal-case text-white outline-none focus:border-white/40 transition-colors'

function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-white/10 bg-zinc-900/30 px-6 py-16 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-zinc-800/60">
        <Inbox className="h-5 w-5 text-zinc-500" />
      </div>
      <p className="text-base font-semibold text-white">{title}</p>
      <p className="mt-1.5 text-sm text-zinc-500">{hint}</p>
    </div>
  )
}

function Panel({
  title,
  description,
  children,
  action,
}: {
  title: string
  description?: string
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-1 border-b border-white/[0.06]">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-white">{title}</h2>
          {description ? <p className="mt-1 text-sm text-zinc-500 leading-relaxed">{description}</p> : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function AdminLoginPage() {
  const { adminLogin, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (isAdmin) return <Navigate to="/admin" replace />

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await adminLogin(email, password)
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-zinc-950 px-4 text-white">
      <form
        onSubmit={onSubmit}
        autoComplete="off"
        className="w-full max-w-md rounded-2xl border border-white/10 bg-zinc-900 p-8"
      >
        <h1 className="text-2xl font-bold">Admin login</h1>
        <p className="mt-2 text-sm text-zinc-400">Manage site content, SEO, banners, and operations</p>
        <label className="mt-6 block text-sm">
          Email
          <input
            className="mt-2 w-full rounded-lg border border-white/20 bg-transparent px-3 py-2"
            type="email"
            name="admin-email"
            autoComplete="off"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        <label className="mt-4 block text-sm">
          Password
          <input
            type="password"
            name="admin-password"
            autoComplete="new-password"
            className="mt-2 w-full rounded-lg border border-white/20 bg-transparent px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error ? <p className="mt-3 text-sm text-red-400">{error}</p> : null}
        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full rounded-full bg-white py-2.5 text-sm font-semibold text-black"
        >
          {busy ? 'Signing in…' : 'Enter admin'}
        </button>
      </form>
    </div>
  )
}

type NavItem = { path: string; label: string; icon: ReactNode }
type NavSection = { title: string; items: readonly NavItem[] }

function AdminShell() {
  const { logout, user } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  const sections: NavSection[] = [
    {
      title: 'Dashboard',
      items: [{ path: '', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> }],
    },
    {
      title: 'Site',
      items: [
        { path: 'heroes', label: 'Hero Banners', icon: <Image className="h-4 w-4" /> },
        { path: 'creators', label: 'Featured Creators', icon: <Star className="h-4 w-4" /> },
        { path: 'instagram', label: 'Instagram Feed', icon: <Monitor className="h-4 w-4" /> },
        { path: 'seo', label: 'SEO Settings', icon: <Globe className="h-4 w-4" /> },
        { path: 'media', label: 'Media Library', icon: <Library className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Listings',
      items: [
        { path: 'casting', label: 'Casting Calls', icon: <Megaphone className="h-4 w-4" /> },
        { path: 'events', label: 'Events', icon: <Calendar className="h-4 w-4" /> },
        { path: 'internships', label: 'Internships', icon: <Briefcase className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Reviews',
      items: [
        { path: 'submissions', label: 'Submissions', icon: <Inbox className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Community',
      items: [
        { path: 'chat', label: 'Chat Rooms', icon: <MessagesSquare className="h-4 w-4" /> },
        { path: 'chat-reports', label: 'Flagged Reports', icon: <Flag className="h-4 w-4" /> },
      ],
    },
    {
      title: 'Access',
      items: [
        { path: 'users', label: 'Members', icon: <Users className="h-4 w-4" /> },
        { path: 'admins', label: 'Administrators', icon: <ShieldCheck className="h-4 w-4" /> },
      ],
    },
  ]

  const isNavActive = (path: string) => {
    if (path === '') return location.pathname === '/admin' || location.pathname === '/admin/'
    return location.pathname.startsWith(`/admin/${path}`)
  }

  const SidebarNav = (
    <nav className="space-y-1">
      {sections.map((section) => (
        <div key={section.title} className="mb-4">
          <p className="mb-1 px-3 text-[10px] font-semibold tracking-[0.14em] text-zinc-600 uppercase">
            {section.title}
          </p>
          <div className="space-y-0.5">
            {section.items.map((item) => {
              const active = isNavActive(item.path)
              return (
                <NavLink
                  key={item.path || 'overview'}
                  to={item.path ? `/admin/${item.path}` : '/admin'}
                  end={item.path === ''}
                  onClick={() => setMobileOpen(false)}
                  className={`group relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                    active
                      ? 'bg-white text-zinc-950'
                      : 'text-zinc-400 hover:bg-white/5 hover:text-zinc-100'
                  }`}
                >
                  <span className={active ? 'text-zinc-950' : 'text-zinc-500 group-hover:text-zinc-300'}>
                    {item.icon}
                  </span>
                  {item.label}
                  {active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-zinc-950/40" />
                  )}
                </NavLink>
              )
            })}
          </div>
        </div>
      ))}
    </nav>
  )

  const SidebarFooter = (
    <div className="border-t border-white/[0.07] px-2 pt-4 space-y-1">
      <div className="flex items-center gap-2.5 rounded-lg px-3 py-2">
        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-white">
          {user?.email?.[0]?.toUpperCase() ?? 'A'}
        </div>
        <p className="truncate text-xs text-zinc-500">{user?.email}</p>
      </div>
      <Link
        to="/"
        className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-zinc-400 hover:bg-white/5 hover:text-zinc-100 transition-colors"
        onClick={() => setMobileOpen(false)}
      >
        <ExternalLink className="h-4 w-4" />
        View site
      </Link>
      <button
        type="button"
        onClick={logout}
        className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-zinc-400 hover:bg-red-500/10 hover:text-red-400 transition-colors"
      >
        <LogOut className="h-4 w-4" />
        Sign out
      </button>
    </div>
  )

  return (
    <div className="min-h-svh bg-[#0a0a0b] text-zinc-100">
      <div className="flex min-h-svh">
        {/* Desktop Sidebar */}
        <aside className="sticky top-0 hidden h-svh w-56 shrink-0 flex-col border-r border-white/[0.07] bg-[#0d0d0f] lg:flex">
          <div className="shrink-0 border-b border-white/[0.07] px-4 py-4">
            <div className="flex items-center gap-2">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white">
                <Clapperboard className="h-3.5 w-3.5 text-zinc-950" />
              </div>
              <div>
                <p className="text-[10px] font-medium tracking-wider text-zinc-600 uppercase">Kadhai Club</p>
                <p className="text-xs font-bold text-white leading-tight">Admin Console</p>
              </div>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-2 py-4 [scrollbar-width:none]">
            {SidebarNav}
          </div>
          <div className="shrink-0 px-2 pb-4">
            {SidebarFooter}
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Top Header */}
          <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0d0d0f]/95 backdrop-blur-sm px-4 py-3 lg:px-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="rounded-lg border border-white/15 p-1.5 text-zinc-400 hover:text-white lg:hidden"
                onClick={() => setMobileOpen((v) => !v)}
              >
                {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </button>
              <div className="lg:hidden flex items-center gap-2">
                <Clapperboard className="h-4 w-4 text-white" />
                <span className="text-sm font-bold">Admin</span>
              </div>
              <div className="hidden lg:flex items-center gap-2 text-sm text-zinc-500">
                <Activity className="h-3.5 w-3.5" />
                <span>Admin Console</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/"
                className="hidden lg:flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-400 hover:border-white/20 hover:text-white transition-all"
              >
                <ExternalLink className="h-3 w-3" /> View site
              </Link>
              <button
                type="button"
                onClick={logout}
                className="hidden lg:flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-zinc-400 hover:border-red-500/30 hover:text-red-400 transition-all"
              >
                <LogOut className="h-3 w-3" /> Sign out
              </button>
            </div>
          </header>

          {/* Mobile Sidebar Overlay */}
          {mobileOpen && (
            <div className="border-b border-white/[0.07] bg-[#0d0d0f] px-2 py-4 lg:hidden">
              {SidebarNav}
              {SidebarFooter}
            </div>
          )}

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  )
}

const STAT_META: Record<string, { label: string; icon: ReactNode; color: string; bg: string; link: string }> = {
  users:          { label: 'Members',         icon: <Users className="h-5 w-5" />,          color: 'text-sky-400',     bg: 'bg-sky-500/10 border-sky-500/20',     link: '/admin/users' },
  casting:        { label: 'Casting Calls',   icon: <Megaphone className="h-5 w-5" />,     color: 'text-rose-400',    bg: 'bg-rose-500/10 border-rose-500/20',   link: '/admin/casting' },
  events:         { label: 'Events',          icon: <Calendar className="h-5 w-5" />,      color: 'text-amber-400',   bg: 'bg-amber-500/10 border-amber-500/20', link: '/admin/events' },
  internships:    { label: 'Internships',     icon: <Briefcase className="h-5 w-5" />,     color: 'text-violet-400',  bg: 'bg-violet-500/10 border-violet-500/20', link: '/admin/internships' },
  submissions:    { label: 'Submissions',     icon: <FileText className="h-5 w-5" />,      color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20', link: '/admin/submissions' },
  castingApps:    { label: 'Casting Apps',   icon: <UserCheck className="h-5 w-5" />,     color: 'text-pink-400',    bg: 'bg-pink-500/10 border-pink-500/20',   link: '/admin/submissions?tab=casting' },
  internshipApps: { label: 'Internship Apps',icon: <GraduationCap className="h-5 w-5" />, color: 'text-teal-400',    bg: 'bg-teal-500/10 border-teal-500/20',  link: '/admin/submissions?tab=internships' },
  rooms:          { label: 'Chat Rooms',     icon: <MessagesSquare className="h-5 w-5" />, color: 'text-indigo-400',  bg: 'bg-indigo-500/10 border-indigo-500/20', link: '/admin/chat' },
}

const QUICK_ACTIONS = [
  { href: '/admin/heroes',       label: 'Upload Hero Banners',  icon: <Image className="h-4 w-4" />,          desc: 'Update homepage hero slides' },
  { href: '/admin/submissions',  label: 'Review Submissions',   icon: <Inbox className="h-4 w-4" />,          desc: 'Scripts, films, casting & more' },
  { href: '/admin/casting',      label: 'Add Casting Call',     icon: <Megaphone className="h-4 w-4" />,     desc: 'Post a new casting opportunity' },
  { href: '/admin/users',        label: 'Manage Members',       icon: <Users className="h-4 w-4" />,          desc: 'View all registered creators' },
  { href: '/admin/chat',         label: 'Chat Rooms',           icon: <MessagesSquare className="h-4 w-4" />, desc: 'Moderate chat & retention' },
  { href: '/admin/instagram',    label: 'Instagram Feed',       icon: <Monitor className="h-4 w-4" />,       desc: 'Manage reel embeds' },
]

function AdminOverview() {
  const [stats, setStats] = useState<Record<string, number> | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    void adminApi<Record<string, number>>('/api/admin/stats')
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load'))
  }, [])

  if (error) {
    return <EmptyState title="Could not load overview" hint={`${error}. Make sure the API server is running on port 4000.`} />
  }

  return (
    <Panel
      title="Dashboard Overview"
      description="Real-time platform metrics. Click any card to navigate directly."
    >
      {/* Stats Grid */}
      {!stats ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-white/[0.06] bg-zinc-900/60 h-28" />
          ))}
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Object.entries(stats).map(([key, value]) => {
            const meta = STAT_META[key]
            if (!meta) return null
            return (
              <Link
                key={key}
                to={meta.link}
                className="group relative overflow-hidden rounded-2xl border border-white/[0.07] bg-zinc-900/60 p-5 transition-all hover:border-white/15 hover:bg-zinc-900/80"
              >
                <div className={`inline-flex rounded-xl border p-2 ${meta.bg}`}>
                  <span className={meta.color}>{meta.icon}</span>
                </div>
                <p className="mt-3 text-3xl font-bold tabular-nums tracking-tight text-white">
                  {value}
                </p>
                <p className="mt-0.5 text-xs font-medium text-zinc-500">{meta.label}</p>
                <ArrowRight className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-700 transition-all group-hover:right-3 group-hover:text-zinc-400" />
              </Link>
            )
          })}
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <p className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-zinc-500">
          <Zap className="h-3.5 w-3.5" /> Quick Actions
        </p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {QUICK_ACTIONS.map(({ href, label, icon, desc }) => (
            <Link
              key={href}
              to={href}
              className="group flex items-center gap-3 rounded-xl border border-white/[0.07] bg-zinc-900/40 px-4 py-3 text-sm transition-all hover:border-white/15 hover:bg-zinc-900/70"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-zinc-400 group-hover:bg-white/10 group-hover:text-white transition-colors">
                {icon}
              </span>
              <div className="min-w-0">
                <p className="font-medium text-zinc-200 group-hover:text-white transition-colors">{label}</p>
                <p className="text-[11px] text-zinc-500 truncate">{desc}</p>
              </div>
              <ArrowRight className="ml-auto h-3.5 w-3.5 shrink-0 text-zinc-700 group-hover:text-zinc-400 transition-all" />
            </Link>
          ))}
        </div>
      </div>
    </Panel>
  )
}

type HeroItem = {
  id: string
  pageKey: string
  title: string | null
  subtitle: string | null
  imageUrl: string | null
  mediaType?: 'IMAGE' | 'VIDEO' | string | null
  ctaLabel: string | null
  ctaHref: string | null
  isActive: boolean
}

function AdminHeroes() {
  const [items, setItems] = useState<HeroItem[]>([])
  const [pageKeys, setPageKeys] = useState<string[]>([])
  const [selected, setSelected] = useState('home')
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    imageUrl: '',
    mediaType: 'IMAGE' as 'IMAGE' | 'VIDEO',
    ctaLabel: '',
    ctaHref: '',
    isActive: true,
  })
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const load = async () => {
    const data = await adminApi<{ items: HeroItem[]; pageKeys: string[] }>('/api/admin/content/heroes')
    setItems(data.items)
    setPageKeys(data.pageKeys)
    const current = data.items.find((i) => i.pageKey === selected) ?? data.items[0]
    if (current) {
      setSelected(current.pageKey)
      setForm({
        title: current.title ?? '',
        subtitle: current.subtitle ?? '',
        imageUrl: current.imageUrl ?? '',
        mediaType: current.mediaType === 'VIDEO' ? 'VIDEO' : 'IMAGE',
        ctaLabel: current.ctaLabel ?? '',
        ctaHref: current.ctaHref ?? '',
        isActive: current.isActive,
      })
    }
  }

  useEffect(() => {
    void load().catch(() => undefined)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pick = (pageKey: string) => {
    setSelected(pageKey)
    const current = items.find((i) => i.pageKey === pageKey)
    setForm({
      title: current?.title ?? '',
      subtitle: current?.subtitle ?? '',
      imageUrl: current?.imageUrl ?? '',
      mediaType: current?.mediaType === 'VIDEO' ? 'VIDEO' : 'IMAGE',
      ctaLabel: current?.ctaLabel ?? '',
      ctaHref: current?.ctaHref ?? '',
      isActive: current?.isActive ?? true,
    })
  }

  const save = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setMsg('')
    try {
      await adminApi(`/api/admin/content/heroes/${selected}`, {
        method: 'PUT',
        body: JSON.stringify({
          title: form.title || null,
          subtitle: form.subtitle || null,
          imageUrl: form.imageUrl || null,
          mediaType: form.mediaType,
          ctaLabel: form.ctaLabel || null,
          ctaHref: form.ctaHref || null,
          isActive: form.isActive,
        }),
      })
      setMsg('Hero saved. Public pages will use this banner.')
      await load()
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  const uploadMediaFile = async (file: File) => {
    const fd = new FormData()
    fd.append('image', file)
    setBusy(true)
    try {
      const data = await adminUpload<{ item: HeroItem }>(`/api/admin/content/heroes/${selected}/image`, fd)
      setForm((f) => ({
        ...f,
        imageUrl: data.item.imageUrl ?? '',
        mediaType: data.item.mediaType === 'VIDEO' ? 'VIDEO' : 'IMAGE',
      }))
      setMsg(data.item.mediaType === 'VIDEO' ? 'Video uploaded' : 'Image uploaded')
      await load()
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  const preview = mediaUrl(form.imageUrl)
  const previewIsVideo = form.mediaType === 'VIDEO' || Boolean(preview && /\.(mp4|webm|mov|m4v)(\?|$)/i.test(preview))

  return (
    <Panel
      title="Hero banners"
      description="Upload an image or video for each public page hero. Switch anytime — both are stored as files on the server."
    >
      <div className="flex flex-wrap gap-2">
        {(pageKeys.length ? pageKeys : ['home']).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => pick(key)}
            className={`rounded-full border px-3 py-1.5 text-xs ${
              selected === key ? 'border-white bg-white text-black' : 'border-white/20'
            }`}
          >
            {key}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <form onSubmit={save} className="grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-2">
          {(['title', 'subtitle', 'ctaLabel', 'ctaHref'] as const).map((key) => (
            <label
              key={key}
              className={`text-xs tracking-wide text-zinc-400 uppercase ${key === 'subtitle' ? 'sm:col-span-2' : ''}`}
            >
              {key}
              {key === 'subtitle' ? (
                <textarea
                  className={`${fieldClass} min-h-[80px]`}
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              ) : (
                <input
                  className={fieldClass}
                  value={form[key]}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              )}
            </label>
          ))}
          <label className="text-xs tracking-wide text-zinc-400 uppercase sm:col-span-2">
            Banner media file (image or video)
            <input
              type="file"
              accept="image/*,video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov"
              className={`${fieldClass} file:mr-3`}
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void uploadMediaFile(file)
              }}
            />
            <span className="mt-1 block normal-case tracking-normal text-zinc-500">
              MP4/WebM/MOV up to ~80MB, or any image. Current:{' '}
              {form.imageUrl ? (previewIsVideo ? 'video' : 'image') : 'none'}
            </span>
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-300 sm:col-span-2">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
            />
            Active on public site
          </label>
          <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
            <PillButton type="submit" variant="solid" disabled={busy}>
              {busy ? 'Saving…' : 'Save hero text'}
            </PillButton>
            {msg ? <span className="text-sm text-zinc-400">{msg}</span> : null}
          </div>
        </form>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-900">
          <div className="relative aspect-[16/10] bg-zinc-800">
            {preview && previewIsVideo ? (
              <video
                key={preview}
                src={preview}
                className="absolute inset-0 h-full w-full object-cover"
                muted
                loop
                playsInline
                autoPlay
              />
            ) : preview ? (
              <img src={preview} alt="" className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-sm text-zinc-500">
                No media yet
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-black/60 p-4 text-center">
              <p className="text-sm font-semibold uppercase tracking-wide">{form.title || selected}</p>
              {form.subtitle ? <p className="mt-1 text-xs text-zinc-300">{form.subtitle}</p> : null}
            </div>
          </div>
        </div>
      </div>
    </Panel>
  )
}

function AdminSeo() {
  const [site, setSite] = useState({
    siteName: '',
    defaultTitle: '',
    defaultDescription: '',
    defaultKeywords: '',
    ogImageUrl: '',
    twitterHandle: '',
    faviconUrl: '',
  })
  const [pages, setPages] = useState<
    Array<{
      pageKey: string
      metaTitle: string | null
      metaDescription: string | null
      metaKeywords: string | null
      ogImageUrl: string | null
      canonicalUrl: string | null
      noIndex: boolean
    }>
  >([])
  const [pageKeys, setPageKeys] = useState<string[]>([])
  const [selected, setSelected] = useState('home')
  const [pageForm, setPageForm] = useState({
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    ogImageUrl: '',
    canonicalUrl: '',
    noIndex: false,
  })
  const [msg, setMsg] = useState('')

  const load = async () => {
    const [siteData, pagesData] = await Promise.all([
      adminApi<{ item: typeof site }>('/api/admin/content/seo/site'),
      adminApi<{ items: typeof pages; pageKeys: string[] }>('/api/admin/content/seo/pages'),
    ])
    setSite({
      siteName: siteData.item.siteName ?? '',
      defaultTitle: siteData.item.defaultTitle ?? '',
      defaultDescription: siteData.item.defaultDescription ?? '',
      defaultKeywords: siteData.item.defaultKeywords ?? '',
      ogImageUrl: siteData.item.ogImageUrl ?? '',
      twitterHandle: siteData.item.twitterHandle ?? '',
      faviconUrl: siteData.item.faviconUrl ?? '',
    })
    setPages(pagesData.items)
    setPageKeys(pagesData.pageKeys)
    const key = selected || pagesData.pageKeys[0] || 'home'
    setSelected(key)
    const row = pagesData.items.find((p) => p.pageKey === key)
    setPageForm({
      metaTitle: row?.metaTitle ?? '',
      metaDescription: row?.metaDescription ?? '',
      metaKeywords: row?.metaKeywords ?? '',
      ogImageUrl: row?.ogImageUrl ?? '',
      canonicalUrl: row?.canonicalUrl ?? '',
      noIndex: row?.noIndex ?? false,
    })
  }

  useEffect(() => {
    void load().catch(() => undefined)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const pickPage = (key: string) => {
    setSelected(key)
    const row = pages.find((p) => p.pageKey === key)
    setPageForm({
      metaTitle: row?.metaTitle ?? '',
      metaDescription: row?.metaDescription ?? '',
      metaKeywords: row?.metaKeywords ?? '',
      ogImageUrl: row?.ogImageUrl ?? '',
      canonicalUrl: row?.canonicalUrl ?? '',
      noIndex: row?.noIndex ?? false,
    })
  }

  return (
    <div className="space-y-10">
      <Panel title="Site-wide SEO" description="Defaults used when a page has no specific SEO overrides.">
        <form
          className="grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-2"
          onSubmit={async (e) => {
            e.preventDefault()
            await adminApi('/api/admin/content/seo/site', { method: 'PUT', body: JSON.stringify(site) })
            setMsg('Site SEO saved')
            await load()
          }}
        >
          {(Object.keys(site) as Array<keyof typeof site>)
            .filter((key) => key !== 'ogImageUrl' && key !== 'faviconUrl')
            .map((key) => (
            <label
              key={key}
              className={`text-xs tracking-wide text-zinc-400 uppercase ${
                key.includes('Description') || key.includes('Keywords') ? 'sm:col-span-2' : ''
              }`}
            >
              {key}
              {key.includes('Description') ? (
                <textarea
                  className={`${fieldClass} min-h-[90px]`}
                  value={site[key]}
                  onChange={(e) => setSite((s) => ({ ...s, [key]: e.target.value }))}
                />
              ) : (
                <input
                  className={fieldClass}
                  value={site[key]}
                  onChange={(e) => setSite((s) => ({ ...s, [key]: e.target.value }))}
                />
              )}
            </label>
          ))}
          <label className="text-xs tracking-wide text-zinc-400 uppercase sm:col-span-2">
            Default OG image file
            <input
              type="file"
              accept="image/*"
              className={`${fieldClass} file:mr-3`}
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                const fd = new FormData()
                fd.append('image', file)
                const data = await adminUpload<{ item: { ogImageUrl?: string | null } }>(
                  '/api/admin/content/seo/site/og-image',
                  fd,
                )
                setSite((s) => ({ ...s, ogImageUrl: data.item.ogImageUrl ?? '' }))
                setMsg('Site OG image uploaded')
              }}
            />
            {site.ogImageUrl ? (
              <img src={mediaUrl(site.ogImageUrl) ?? ''} alt="" className="mt-2 h-20 rounded-lg object-cover" />
            ) : null}
          </label>
          <div className="sm:col-span-2">
            <PillButton type="submit" variant="solid">
              Save site SEO
            </PillButton>
          </div>
        </form>
      </Panel>

      <Panel title="Page SEO" description="Per-page title, description, keywords, OG image, and indexing.">
        <div className="flex flex-wrap gap-2">
          {pageKeys.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => pickPage(key)}
              className={`rounded-full border px-3 py-1.5 text-xs ${
                selected === key ? 'border-white bg-white text-black' : 'border-white/20'
              }`}
            >
              {key}
            </button>
          ))}
        </div>
        <form
          className="mt-4 grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-2"
          onSubmit={async (e) => {
            e.preventDefault()
            await adminApi(`/api/admin/content/seo/pages/${selected}`, {
              method: 'PUT',
              body: JSON.stringify({
                metaTitle: pageForm.metaTitle || null,
                metaDescription: pageForm.metaDescription || null,
                metaKeywords: pageForm.metaKeywords || null,
                ogImageUrl: pageForm.ogImageUrl || null,
                canonicalUrl: pageForm.canonicalUrl || null,
                noIndex: pageForm.noIndex,
              }),
            })
            setMsg(`SEO saved for ${selected}`)
            await load()
          }}
        >
          <label className="text-xs tracking-wide text-zinc-400 uppercase sm:col-span-2">
            metaTitle
            <input
              className={fieldClass}
              value={pageForm.metaTitle}
              onChange={(e) => setPageForm((f) => ({ ...f, metaTitle: e.target.value }))}
            />
          </label>
          <label className="text-xs tracking-wide text-zinc-400 uppercase sm:col-span-2">
            metaDescription
            <textarea
              className={`${fieldClass} min-h-[90px]`}
              value={pageForm.metaDescription}
              onChange={(e) => setPageForm((f) => ({ ...f, metaDescription: e.target.value }))}
            />
          </label>
          <label className="text-xs tracking-wide text-zinc-400 uppercase">
            metaKeywords
            <input
              className={fieldClass}
              value={pageForm.metaKeywords}
              onChange={(e) => setPageForm((f) => ({ ...f, metaKeywords: e.target.value }))}
            />
          </label>
          <label className="text-xs tracking-wide text-zinc-400 uppercase sm:col-span-2">
            OG image file
            <input
              type="file"
              accept="image/*"
              className={`${fieldClass} file:mr-3`}
              onChange={async (e) => {
                const file = e.target.files?.[0]
                if (!file) return
                const fd = new FormData()
                fd.append('image', file)
                const data = await adminUpload<{ item: { ogImageUrl?: string | null } }>(
                  `/api/admin/content/seo/pages/${selected}/og-image`,
                  fd,
                )
                setPageForm((f) => ({ ...f, ogImageUrl: data.item.ogImageUrl ?? '' }))
                setMsg(`OG image uploaded for ${selected}`)
              }}
            />
            {pageForm.ogImageUrl ? (
              <img
                src={mediaUrl(pageForm.ogImageUrl) ?? ''}
                alt=""
                className="mt-2 h-20 rounded-lg object-cover"
              />
            ) : null}
          </label>
          <label className="text-xs tracking-wide text-zinc-400 uppercase sm:col-span-2">
            canonicalUrl
            <input
              className={fieldClass}
              value={pageForm.canonicalUrl}
              onChange={(e) => setPageForm((f) => ({ ...f, canonicalUrl: e.target.value }))}
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-zinc-300 sm:col-span-2">
            <input
              type="checkbox"
              checked={pageForm.noIndex}
              onChange={(e) => setPageForm((f) => ({ ...f, noIndex: e.target.checked }))}
            />
            noIndex (hide from search engines)
          </label>
          <div className="sm:col-span-2 flex items-center gap-3">
            <PillButton type="submit" variant="solid">
              Save page SEO
            </PillButton>
            {msg ? <span className="text-sm text-zinc-400">{msg}</span> : null}
          </div>
        </form>
      </Panel>
    </div>
  )
}

function AdminCreators() {
  type Featured = {
    id: string
    userId: string
    name: string
    role: string
    email?: string
    avatarUrl: string | null
    sortOrder: number
    isActive: boolean
    submissions: number
  }
  type Candidate = {
    id: string
    name: string
    email: string
    role: string
    location: string
    avatarUrl: string | null
    submissions: number
    isFeatured: boolean
  }

  const [items, setItems] = useState<Featured[]>([])
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [q, setQ] = useState('')
  const [msg, setMsg] = useState('')

  const loadFeatured = () =>
    void adminApi<{ items: Featured[] }>('/api/admin/content/creators').then((d) => setItems(d.items))

  const loadCandidates = (query = q) =>
    void adminApi<{ items: Candidate[] }>(
      `/api/admin/content/creators/candidates?q=${encodeURIComponent(query)}`,
    ).then((d) => setCandidates(d.items))

  useEffect(() => {
    loadFeatured()
    loadCandidates('')
  }, [])

  const refresh = () => {
    loadFeatured()
    loadCandidates()
  }

  return (
    <Panel
      title="Featured creators"
      description="Every registered member (and anyone who submits work) is a creator. Only people you feature here appear on Home + Community."
    >
      <div className="rounded-2xl border border-white/10 p-4">
        <h3 className="text-sm font-medium text-white">Currently featured</h3>
        {items.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">None yet — pick members below.</p>
        ) : (
          <div className="mt-3 space-y-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-3 text-sm"
              >
                <div className="flex items-center gap-3">
                  {item.avatarUrl ? (
                    <img
                      src={mediaUrl(item.avatarUrl) ?? ''}
                      alt=""
                      className="size-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="size-12 rounded-full bg-white/10" />
                  )}
                  <div>
                    <p className="font-medium">
                      {item.name} · {item.role}
                    </p>
                    <p className="text-zinc-400">
                      {item.email} · {item.submissions} submission(s) ·{' '}
                      {item.isActive ? 'Visible on site' : 'Hidden'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="rounded-full border border-white/20 px-3 py-1 text-xs"
                    onClick={async () => {
                      await adminApi(`/api/admin/content/creators/${item.id}`, {
                        method: 'PUT',
                        body: JSON.stringify({ isActive: !item.isActive }),
                      })
                      refresh()
                    }}
                  >
                    {item.isActive ? 'Hide' : 'Show'}
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-red-400/40 px-3 py-1 text-xs text-red-400"
                    onClick={async () => {
                      await adminApi(`/api/admin/content/creators/${item.id}`, { method: 'DELETE' })
                      setMsg('Removed from featured')
                      refresh()
                    }}
                  >
                    Unfeature
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-white/10 p-4">
        <h3 className="text-sm font-medium text-white">Pick a member to feature</h3>
        <div className="mt-3 flex flex-wrap gap-2">
          <input
            className={`${fieldClass} max-w-sm`}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name or email"
          />
          <PillButton type="button" variant="outline" onClick={() => loadCandidates(q)}>
            Search
          </PillButton>
        </div>
        {candidates.length === 0 ? (
          <p className="mt-3 text-sm text-zinc-500">No members found. People appear after they register.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {candidates.map((user) => (
              <div
                key={user.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 px-3 py-2 text-sm"
              >
                <div className="flex items-center gap-3">
                  {user.avatarUrl ? (
                    <img
                      src={mediaUrl(user.avatarUrl) ?? ''}
                      alt=""
                      className="size-10 rounded-full object-cover"
                    />
                  ) : (
                    <div className="size-10 rounded-full bg-white/10" />
                  )}
                  <div>
                    <p className="font-medium">
                      {user.name} · {user.role}
                    </p>
                    <p className="text-zinc-400">
                      {user.email} · {user.location} · {user.submissions} submission(s)
                    </p>
                  </div>
                </div>
                {user.isFeatured ? (
                  <span className="text-xs text-zinc-500">Already featured</span>
                ) : (
                  <button
                    type="button"
                    className="rounded-full border border-white/20 px-3 py-1 text-xs hover:bg-white/10"
                    onClick={async () => {
                      try {
                        await adminApi('/api/admin/content/creators', {
                          method: 'POST',
                          body: JSON.stringify({ userId: user.id }),
                        })
                        setMsg(`Featured ${user.name}`)
                        refresh()
                      } catch (err) {
                        setMsg(err instanceof Error ? err.message : 'Failed')
                      }
                    }}
                  >
                    Feature on site
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
        {msg ? <p className="mt-3 text-sm text-zinc-400">{msg}</p> : null}
      </div>
    </Panel>
  )
}

function AdminInstagram() {
  type Slide = {
    id: string
    imageUrl: string
    previewUrl: string | null
    postUrl: string | null
    caption: string | null
    sortOrder: number
    isActive: boolean
  }
  const [items, setItems] = useState<Slide[]>([])
  const [mode, setMode] = useState<'links' | 'upload'>('links')
  const [bulkUrls, setBulkUrls] = useState('')
  const [postUrl, setPostUrl] = useState('')
  const [caption, setCaption] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const load = () =>
    void adminApi<{ items: Slide[] }>('/api/admin/content/instagram').then((d) => setItems(d.items))

  useEffect(() => {
    load()
  }, [])

  useEffect(() => {
    if (!file) {
      setPreview(null)
      return
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!bulkUrls.trim()) {
      setMsg('Paste at least one Instagram post or reel link')
      return
    }
    setBusy(true)
    setMsg('Fetching thumbnails & importing from Instagram...')
    try {
      const res = await adminApi<{
        success: boolean
        addedCount: number
        failedCount: number
        failed: string[]
      }>('/api/admin/content/instagram/bulk', {
        method: 'POST',
        body: JSON.stringify({ text: bulkUrls }),
      })
      setBulkUrls('')
      setMsg(
        `Successfully imported ${res.addedCount} reel${res.addedCount === 1 ? '' : 's'}${
          res.failedCount > 0 ? ` (${res.failedCount} failed)` : ''
        }!`,
      )
      load()
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Import failed')
    } finally {
      setBusy(false)
    }
  }

  const handleManualAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file && !postUrl.trim()) {
      setMsg('Provide an Instagram link or choose an image file')
      return
    }
    setBusy(true)
    setMsg('Saving slide...')
    try {
      if (file) {
        const fd = new FormData()
        fd.append('file', file)
        if (postUrl.trim()) fd.append('postUrl', postUrl.trim())
        if (caption.trim()) fd.append('caption', caption.trim())
        fd.append('sortOrder', String(items.length))
        await adminUpload('/api/admin/content/instagram', fd)
      } else {
        await adminApi('/api/admin/content/instagram', {
          method: 'POST',
          body: JSON.stringify({
            postUrl: postUrl.trim(),
            caption: caption.trim() || undefined,
            sortOrder: items.length,
          }),
        })
      }
      setFile(null)
      setPostUrl('')
      setCaption('')
      setMsg('Slide added successfully!')
      load()
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Panel
      title="Instagram Community Scroller"
      description="Add Instagram posts/reels — thumbnails are automatically scraped and stored locally for lightning-fast loading."
    >
      <div className="flex gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={() => setMode('links')}
          className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
            mode === 'links'
              ? 'bg-kc-red text-white'
              : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          Paste Instagram Links (Bulk or Single)
        </button>
        <button
          type="button"
          onClick={() => setMode('upload')}
          className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
            mode === 'upload'
              ? 'bg-kc-red text-white'
              : 'bg-white/5 text-zinc-400 hover:bg-white/10 hover:text-white'
          }`}
        >
          Manual Image Upload
        </button>
      </div>

      {mode === 'links' ? (
        <form
          className="grid gap-3 rounded-2xl border border-white/10 p-4 bg-zinc-950/40"
          onSubmit={handleBulkImport}
        >
          <label className="text-xs font-medium text-zinc-300">
            Instagram Post / Reel Links
            <span className="block text-[11px] font-normal text-zinc-400 mt-0.5">
              Paste one or multiple Instagram URLs (separated by lines, spaces, or commas).
            </span>
            <textarea
              className={`${fieldClass} mt-2 min-h-[110px] font-mono text-xs`}
              value={bulkUrls}
              onChange={(e) => setBulkUrls(e.target.value)}
              placeholder={`https://www.instagram.com/reel/DY9MgW6uS__/\nhttps://www.instagram.com/reel/DY7KZHoyIDA/\nhttps://www.instagram.com/p/...`}
              required
            />
          </label>
          <div className="flex items-center gap-3 pt-1">
            <PillButton type="submit" variant="solid" disabled={busy}>
              {busy ? 'Fetching thumbnails...' : 'Import Links & Auto-Fetch Thumbnails'}
            </PillButton>
            {msg ? <span className="text-xs text-zinc-300">{msg}</span> : null}
          </div>
        </form>
      ) : (
        <form
          className="grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-2 bg-zinc-950/40"
          onSubmit={handleManualAdd}
        >
          <label className="text-xs font-medium text-zinc-300 sm:col-span-2">
            Default image (required if no post link)
            <input
              type="file"
              accept="image/*"
              className={`${fieldClass} file:mr-3 mt-1.5`}
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            />
          </label>
          {preview ? (
            <div className="sm:col-span-2">
              <img src={preview} alt="" className="h-28 w-20 rounded-lg object-cover border border-white/10" />
            </div>
          ) : null}
          <label className="text-xs font-medium text-zinc-300 sm:col-span-2">
            Instagram post link (optional)
            <input
              className={`${fieldClass} mt-1.5`}
              value={postUrl}
              onChange={(e) => setPostUrl(e.target.value)}
              placeholder="https://www.instagram.com/p/..."
            />
          </label>
          <label className="text-xs font-medium text-zinc-300 sm:col-span-2">
            Caption (optional)
            <input
              className={`${fieldClass} mt-1.5`}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Short alt text"
            />
          </label>
          <div className="sm:col-span-2 flex items-center gap-3 pt-1">
            <PillButton type="submit" variant="solid" disabled={busy}>
              {busy ? 'Saving…' : 'Add Slide'}
            </PillButton>
            {msg ? <span className="text-xs text-zinc-300">{msg}</span> : null}
          </div>
        </form>
      )}

      <div className="flex items-center justify-between pt-2">
        <h3 className="text-sm font-semibold text-white">
          Active Slides ({items.length})
        </h3>
        {items.length > 0 && (
          <span className="text-xs text-zinc-400">
            Auto-loops across the home page community carousel
          </span>
        )}
      </div>

      {items.length === 0 ? (
        <EmptyState
          title="No Instagram slides"
          hint="Paste Instagram links above to populate the home community scroller."
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-white/10 bg-zinc-950/60 p-3.5 text-sm transition-all hover:border-white/20"
            >
              <div className="flex gap-3">
                <img
                  src={mediaUrl(item.imageUrl) ?? ''}
                  alt={item.caption || ''}
                  className="h-28 w-20 shrink-0 rounded-lg object-cover border border-white/10"
                />
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex size-5 items-center justify-center rounded-full bg-white/10 text-[11px] font-bold text-zinc-300">
                      {idx + 1}
                    </span>
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
                        item.isActive ? 'bg-emerald-500/20 text-emerald-400' : 'bg-zinc-800 text-zinc-400'
                      }`}
                    >
                      {item.isActive ? 'Visible' : 'Hidden'}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-xs font-medium text-white/90">
                    {item.caption || 'Instagram Reel / Post'}
                  </p>
                  {item.postUrl ? (
                    <a
                      href={item.postUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="block truncate text-[11px] text-kc-red hover:underline"
                    >
                      {item.postUrl}
                    </a>
                  ) : (
                    <p className="text-[11px] text-zinc-500">No link</p>
                  )}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/5 pt-2.5">
                <button
                  type="button"
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-zinc-300 hover:bg-white/10"
                  onClick={async () => {
                    const next = window.prompt('Edit Instagram Post URL', item.postUrl ?? '')
                    if (next === null) return
                    await adminApi(`/api/admin/content/instagram/${item.id}`, {
                      method: 'PUT',
                      body: JSON.stringify({
                        postUrl: next.trim() || null,
                        refreshPreview: true,
                      }),
                    })
                    load()
                  }}
                >
                  Edit link
                </button>
                <button
                  type="button"
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-zinc-300 hover:bg-white/10"
                  title="Re-fetch thumbnail from Instagram"
                  onClick={async () => {
                    await adminApi(`/api/admin/content/instagram/${item.id}`, {
                      method: 'PUT',
                      body: JSON.stringify({ refreshPreview: true }),
                    })
                    load()
                  }}
                >
                  Re-fetch
                </button>
                <button
                  type="button"
                  className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-zinc-300 hover:bg-white/10"
                  onClick={async () => {
                    await adminApi(`/api/admin/content/instagram/${item.id}`, {
                      method: 'PUT',
                      body: JSON.stringify({ isActive: !item.isActive }),
                    })
                    load()
                  }}
                >
                  {item.isActive ? 'Hide' : 'Show'}
                </button>
                <button
                  type="button"
                  className="ml-auto rounded-lg border border-red-500/30 px-2.5 py-1 text-[11px] text-red-400 hover:bg-red-500/10"
                  onClick={async () => {
                    if (confirm('Delete this Instagram slide?')) {
                      await adminApi(`/api/admin/content/instagram/${item.id}`, { method: 'DELETE' })
                      load()
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Panel>
  )
}

function AdminMedia() {
  const [items, setItems] = useState<
    Array<{ id: string; filename: string; url: string; alt: string | null; mimeType: string | null; size: number | null }>
  >([])
  const [alt, setAlt] = useState('')
  const [msg, setMsg] = useState('')

  const load = () =>
    void adminApi<{ items: typeof items }>('/api/admin/content/media').then((d) => setItems(d.items))

  useEffect(() => {
    load()
  }, [])

  return (
    <Panel title="Media library" description="Upload image files to the server. Used by heroes, creators, and SEO automatically when you pick a file there.">
      <form
        className="flex flex-wrap items-end gap-3 rounded-2xl border border-white/10 p-4"
        onSubmit={async (e) => {
          e.preventDefault()
          const input = (e.currentTarget.elements.namedItem('file') as HTMLInputElement) ?? null
          const file = input?.files?.[0]
          if (!file) {
            setMsg('Choose a file first')
            return
          }
          const fd = new FormData()
          fd.append('file', file)
          fd.append('alt', alt)
          await adminUpload('/api/admin/content/media', fd)
          setAlt('')
          if (input) input.value = ''
          setMsg('Uploaded')
          load()
        }}
      >
        <label className="text-xs tracking-wide text-zinc-400 uppercase">
          File
          <input name="file" type="file" accept="image/*,video/*" className={`${fieldClass} file:mr-3`} />
        </label>
        <label className="text-xs tracking-wide text-zinc-400 uppercase">
          Alt text
          <input className={fieldClass} value={alt} onChange={(e) => setAlt(e.target.value)} />
        </label>
        <PillButton type="submit" variant="solid">
          Upload
        </PillButton>
        {msg ? <span className="text-sm text-zinc-400">{msg}</span> : null}
      </form>

      {items.length === 0 ? (
        <EmptyState title="No media yet" hint="Upload hero images, OG images, or content photos here." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((item) => (
            <div key={item.id} className="overflow-hidden rounded-2xl border border-white/10">
              {item.mimeType?.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(item.url) ? (
                <img src={mediaUrl(item.url) ?? ''} alt={item.alt ?? ''} className="aspect-video w-full object-cover" />
              ) : (
                <div className="flex aspect-video items-center justify-center bg-zinc-900 text-xs text-zinc-500">
                  {item.mimeType || 'file'}
                </div>
              )}
              <div className="space-y-2 p-3 text-xs">
                <p className="truncate font-medium">{item.filename}</p>
                <p className="break-all text-zinc-400">{item.url}</p>
                <button
                  type="button"
                  className="text-zinc-300 underline"
                  onClick={() => void navigator.clipboard.writeText(item.url)}
                >
                  Copy URL
                </button>
                <button
                  type="button"
                  className="ml-3 text-red-400"
                  onClick={async () => {
                    await adminApi(`/api/admin/content/media/${item.id}`, { method: 'DELETE' })
                    load()
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Panel>
  )
}

function AdminCasting() {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([])
  const [form, setForm] = useState({
    role: 'Lead Actress',
    project: 'Kadhal kanavu',
    demographics: 'F, 20-28',
    location: 'Coimbatore',
    date: 'Oct 21',
    closes: 'Closes Aug 16',
    aboutRole: 'Role description',
    aboutProject: 'Project description',
    shootDates: 'TBD',
  })

  const load = () => void adminApi<{ items: Array<Record<string, unknown>> }>('/api/admin/casting').then((d) => setItems(d.items))
  useEffect(() => {
    load()
  }, [])

  const create = async (e: FormEvent) => {
    e.preventDefault()
    await adminApi('/api/admin/casting', { method: 'POST', body: JSON.stringify(form) })
    load()
  }

  return (
    <Panel title="Casting calls" description="Publish and remove open roles shown on the public casting page.">
      <form onSubmit={create} className="grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-2">
        {Object.entries(form).map(([key, value]) => (
          <label key={key} className="text-xs tracking-wide text-zinc-400 uppercase">
            {key}
            <input
              className={fieldClass}
              value={value}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            />
          </label>
        ))}
        <div className="sm:col-span-2">
          <PillButton type="submit" variant="solid">
            Publish casting call
          </PillButton>
        </div>
      </form>
      {items.length === 0 ? (
        <EmptyState title="No casting calls yet" hint="Publish one with the form above." />
      ) : (
        <AdminTable
          rows={items}
          columns={['role', 'project', 'location', 'closes', 'isPublished']}
          editPath={(id) => `/admin/casting/${id}/edit`}
          onDelete={async (id) => {
            await adminApi(`/api/admin/casting/${id}`, { method: 'DELETE' })
            load()
          }}
        />
      )}
    </Panel>
  )
}

function AdminEvents() {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([])
  const initialForm = {
    title: 'Talent Hunt',
    location: 'Campus roadshow stop',
    time: '16:00 - 19:00',
    entry: 'Walk-in | Free',
    tags: 'Writers,Actors,Directors',
    description: 'Open mic + portfolio reviews.',
    status: 'UPCOMING',
    imageUrl: '',
  }
  const [form, setForm] = useState(initialForm)
  const load = () => void adminApi<{ items: Array<Record<string, unknown>> }>('/api/admin/events').then((d) => setItems(d.items))
  useEffect(() => {
    load()
  }, [])

  return (
    <Panel title="Events" description="Create upcoming/past events for the public events page.">
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          await adminApi('/api/admin/events', {
            method: 'POST',
            body: JSON.stringify({
              ...form,
              tags: form.tags.split(',').map((t) => t.trim()),
            }),
          })
          setForm(initialForm)
          load()
        }}
        className="grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-2"
      >
        {Object.entries(form)
          .filter(([key]) => key !== 'imageUrl')
          .map(([key, value]) => (
            <label key={key} className="text-xs tracking-wide text-zinc-400 uppercase">
              {key}
              <input
                className={fieldClass}
                value={value}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              />
            </label>
          ))}
        <label className="text-xs tracking-wide text-zinc-400 uppercase sm:col-span-2">
          Event Highlight Image
          <input
            type="file"
            accept="image/*"
            className={`${fieldClass} file:mr-3`}
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              const fd = new FormData()
              fd.append('file', file)
              try {
                const data = await adminUpload<{ item: { url: string } }>('/api/admin/content/media', fd)
                setForm((f) => ({ ...f, imageUrl: data.item.url }))
              } catch (err) {
                alert(err instanceof Error ? err.message : 'Upload failed')
              }
            }}
          />
          {form.imageUrl && (
            <div className="mt-2 relative h-32 w-48 rounded-lg overflow-hidden border border-white/10 bg-zinc-950">
              <img
                src={mediaUrl(form.imageUrl) || ''}
                alt="Event preview"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                className="absolute top-1 right-1 rounded-full bg-black/70 p-1 text-xs text-white hover:bg-black"
                onClick={() => setForm((f) => ({ ...f, imageUrl: '' }))}
              >
                ✕
              </button>
            </div>
          )}
        </label>
        <div className="sm:col-span-2">
          <PillButton type="submit" variant="solid">
            Publish event
          </PillButton>
        </div>
      </form>
      {items.length === 0 ? (
        <EmptyState title="No events yet" hint="Publish an event to populate this list." />
      ) : (
        <AdminTable
          rows={items}
          columns={['title', 'location', 'status', 'isPublished']}
          editPath={(id) => `/admin/events/${id}/edit`}
          onDelete={async (id) => {
            await adminApi(`/api/admin/events/${id}`, { method: 'DELETE' })
            load()
          }}
        />
      )}
    </Panel>
  )
}

function AdminInternships() {
  const [items, setItems] = useState<Array<Record<string, unknown>>>([])
  const [form, setForm] = useState({
    title: 'Writing intern',
    location: 'Chennai',
    closes: 'Closes Aug 16',
    category: 'WRITING',
    compensation: 'Paid',
    employmentType: 'Full time',
    whatYouWillDo: 'Write short scripts.',
    whatYouBring: 'Strong Tamil & English.',
    whoYouWorkWith: 'Content team',
    duration: '3 - 6 Months',
  })
  const load = () =>
    void adminApi<{ items: Array<Record<string, unknown>> }>('/api/admin/internships').then((d) => setItems(d.items))
  useEffect(() => {
    load()
  }, [])

  return (
    <Panel title="Internships" description="Post internship openings that appear on the public site.">
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          await adminApi('/api/admin/internships', { method: 'POST', body: JSON.stringify(form) })
          load()
        }}
        className="grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-2"
      >
        {Object.entries(form).map(([key, value]) => (
          <label key={key} className="text-xs tracking-wide text-zinc-400 uppercase">
            {key}
            <input
              className={fieldClass}
              value={value}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            />
          </label>
        ))}
        <div className="sm:col-span-2">
          <PillButton type="submit" variant="solid">
            Publish internship
          </PillButton>
        </div>
      </form>
      {items.length === 0 ? (
        <EmptyState title="No internships yet" hint="Publish one with the form above." />
      ) : (
        <AdminTable
          rows={items}
          columns={['title', 'location', 'category', 'closes']}
          editPath={(id) => `/admin/internships/${id}/edit`}
          onDelete={async (id) => {
            await adminApi(`/api/admin/internships/${id}`, { method: 'DELETE' })
            load()
          }}
        />
      )}
    </Panel>
  )
}

function MultiSelectDropdown({
  label,
  options,
  selected,
  onChange,
  placeholder = 'All',
}: {
  label: string
  options: Array<{ label: string; value: string }>
  selected: string[]
  onChange: (selected: string[]) => void
  placeholder?: string
}) {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    if (open) {
      document.addEventListener('mousedown', handleClickOutside)
      return () => document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [open])

  const toggleOption = (val: string) => {
    if (selected.includes(val)) {
      onChange(selected.filter((x) => x !== val))
    } else {
      onChange([...selected, val])
    }
  }

  const selectAll = () => {
    onChange(options.map((o) => o.value))
  }

  const clearAll = () => {
    onChange([])
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`${fieldClass} mt-0 flex items-center justify-between gap-2 text-left cursor-pointer hover:border-white/40`}
      >
        <span className="truncate text-xs">
          {selected.length === 0 ? (
            <span className="text-zinc-400">{placeholder}</span>
          ) : (
            <span className="text-white font-semibold">
              {label} ({selected.length})
            </span>
          )}
        </span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute left-0 z-50 mt-1 max-h-64 w-full min-w-[220px] overflow-y-auto rounded-xl border border-white/20 bg-zinc-950 p-2 shadow-2xl backdrop-blur-md">
          <div className="flex items-center justify-between border-b border-white/10 pb-1.5 mb-1.5 px-1 text-[11px]">
            <button
              type="button"
              onClick={selectAll}
              className="text-zinc-400 hover:text-white cursor-pointer font-medium"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={clearAll}
              className="text-red-400 hover:text-red-300 cursor-pointer font-medium"
            >
              Clear
            </button>
          </div>
          <div className="space-y-1">
            {options.map((opt) => {
              const isChecked = selected.includes(opt.value)
              return (
                <label
                  key={opt.value}
                  className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-zinc-300 hover:bg-white/10 cursor-pointer select-none"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleOption(opt.value)}
                    className="rounded border-white/20 bg-zinc-900 text-red-500 focus:ring-0 focus:ring-offset-0"
                  />
                  <span className={`truncate ${isChecked ? 'text-white font-medium' : ''}`}>
                    {opt.label}
                  </span>
                </label>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

type SubmissionCategory = 'scripts' | 'projects' | 'casting' | 'internships'

function AdminSubmissions() {
  const [searchParams, setSearchParams] = useSearchParams()
  const initialCategory = (searchParams.get('tab') as SubmissionCategory) || 'scripts'
  const [activeCategory, setActiveCategory] = useState<SubmissionCategory>(
    ['scripts', 'projects', 'casting', 'internships'].includes(initialCategory)
      ? initialCategory
      : 'scripts',
  )

  const [submissions, setSubmissions] = useState<Array<Record<string, any>>>([])
  const [castingApps, setCastingApps] = useState<Array<Record<string, any>>>([])
  const [internshipApps, setInternshipApps] = useState<Array<Record<string, any>>>([])
  const [castingCallsList, setCastingCallsList] = useState<Array<Record<string, any>>>([])
  const [internshipsList, setInternshipsList] = useState<Array<Record<string, any>>>([])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [actionBusy, setActionBusy] = useState<string | null>(null)

  // Sub-filter states (multi-select)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedGenres, setSelectedGenres] = useState<string[]>([])
  const [selectedRoles, setSelectedRoles] = useState<string[]>([])
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([])
  const [selectedFormats, setSelectedFormats] = useState<string[]>([])
  const [selectedLanguages, setSelectedLanguages] = useState<string[]>([])
  const [selectedCastingCallIds, setSelectedCastingCallIds] = useState<string[]>([])
  const [selectedGenders, setSelectedGenders] = useState<string[]>([])
  const [selectedInternshipIds, setSelectedInternshipIds] = useState<string[]>([])
  const [selectedInternshipCategories, setSelectedInternshipCategories] = useState<string[]>([])

  const loadAll = async () => {
    setLoading(true)
    setError('')
    try {
      const [subsRes, castingRes, internRes, callsRes, intListRes] = await Promise.all([
        adminApi<{ items: Array<Record<string, any>> }>('/api/admin/submissions').catch(() => ({ items: [] })),
        adminApi<{ items: Array<Record<string, any>> }>('/api/admin/casting-applications').catch(() => ({ items: [] })),
        adminApi<{ items: Array<Record<string, any>> }>('/api/admin/internship-applications').catch(() => ({ items: [] })),
        adminApi<{ items: Array<Record<string, any>> }>('/api/admin/casting').catch(() => ({ items: [] })),
        adminApi<{ items: Array<Record<string, any>> }>('/api/admin/internships').catch(() => ({ items: [] })),
      ])
      setSubmissions(subsRes.items || [])
      setCastingApps(castingRes.items || [])
      setInternshipApps(internRes.items || [])
      setCastingCallsList(callsRes.items || [])
      setInternshipsList(intListRes.items || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load submissions')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const handleTabChange = (tab: SubmissionCategory) => {
    setActiveCategory(tab)
    setSearchParams({ tab }, { replace: true })
    // Reset filters on tab switch
    setSearchQuery('')
    setSelectedGenres([])
    setSelectedRoles([])
    setSelectedStatuses([])
    setSelectedFormats([])
    setSelectedLanguages([])
    setSelectedCastingCallIds([])
    setSelectedGenders([])
    setSelectedInternshipIds([])
    setSelectedInternshipCategories([])
  }

  // Update Status handler
  const handleStatusChange = async (
    id: string,
    status: string,
    type: 'submission' | 'casting' | 'internship',
  ) => {
    setActionBusy(id)
    try {
      if (type === 'submission') {
        await adminApi(`/api/admin/submissions/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        })
      } else if (type === 'casting') {
        await adminApi(`/api/admin/casting-applications/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        })
      } else {
        await adminApi(`/api/admin/internship-applications/${id}`, {
          method: 'PATCH',
          body: JSON.stringify({ status }),
        })
      }
      await loadAll()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to update status')
    } finally {
      setActionBusy(null)
    }
  }

  const scripts = submissions.filter((s) => s.type === 'SCRIPT')
  const projects = submissions.filter((s) => s.type === 'PROJECT')

  // Helper to safely parse additionalDetails
  const getExtra = (item: Record<string, any>): Record<string, any> => {
    if (!item.additionalDetails) return {}
    try {
      return JSON.parse(item.additionalDetails)
    } catch {
      return {}
    }
  }

  // Filtered lists
  const filteredScripts = scripts.filter((item) => {
    const extra = getExtra(item)
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch =
      !q ||
      item.title?.toLowerCase().includes(q) ||
      item.user?.name?.toLowerCase().includes(q) ||
      item.user?.email?.toLowerCase().includes(q) ||
      extra.fullName?.toLowerCase().includes(q) ||
      extra.email?.toLowerCase().includes(q) ||
      item.logline?.toLowerCase().includes(q) ||
      item.synopsis?.toLowerCase().includes(q)

    const itemGenre = (item.genre || '').toUpperCase()
    const matchesGenre =
      selectedGenres.length === 0 ||
      selectedGenres.some((sg) =>
        sg === 'OTHER'
          ? itemGenre.startsWith('OTHER') || !GENRE_OPTIONS.filter((g) => g !== 'OTHER').includes(itemGenre as any)
          : itemGenre === sg || itemGenre.includes(sg),
      )

    const itemRole = extra.yourRole || item.projectRole || item.user?.role || ''
    const matchesRole =
      selectedRoles.length === 0 ||
      selectedRoles.some((sr) => itemRole.toLowerCase() === sr.toLowerCase())

    const matchesStatus =
      selectedStatuses.length === 0 || selectedStatuses.includes(item.status)

    return matchesSearch && matchesGenre && matchesRole && matchesStatus
  })

  const filteredProjects = projects.filter((item) => {
    const extra = getExtra(item)
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch =
      !q ||
      item.title?.toLowerCase().includes(q) ||
      item.user?.name?.toLowerCase().includes(q) ||
      item.user?.email?.toLowerCase().includes(q) ||
      extra.fullName?.toLowerCase().includes(q) ||
      extra.email?.toLowerCase().includes(q) ||
      item.logline?.toLowerCase().includes(q) ||
      item.synopsis?.toLowerCase().includes(q)

    const itemGenre = (item.genre || '').toUpperCase()
    const matchesGenre =
      selectedGenres.length === 0 ||
      selectedGenres.some((sg) =>
        sg === 'OTHER'
          ? itemGenre.startsWith('OTHER') || !GENRE_OPTIONS.filter((g) => g !== 'OTHER').includes(itemGenre as any)
          : itemGenre === sg || itemGenre.includes(sg),
      )

    const itemRole = extra.yourRole || item.projectRole || item.user?.role || ''
    const matchesRole =
      selectedRoles.length === 0 ||
      selectedRoles.some((sr) => itemRole.toLowerCase() === sr.toLowerCase())

    const itemFormat = extra.format || ''
    const matchesFormat =
      selectedFormats.length === 0 ||
      selectedFormats.some((sf) => itemFormat.toLowerCase() === sf.toLowerCase())

    const itemLang = extra.language || ''
    const matchesLang =
      selectedLanguages.length === 0 ||
      selectedLanguages.some((sl) => itemLang.toLowerCase() === sl.toLowerCase())

    const matchesStatus =
      selectedStatuses.length === 0 || selectedStatuses.includes(item.status)

    return matchesSearch && matchesGenre && matchesRole && matchesFormat && matchesLang && matchesStatus
  })

  const filteredCasting = castingApps.filter((item) => {
    const extra = getExtra(item)
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch =
      !q ||
      item.name?.toLowerCase().includes(q) ||
      item.user?.name?.toLowerCase().includes(q) ||
      item.user?.email?.toLowerCase().includes(q) ||
      extra.email?.toLowerCase().includes(q) ||
      item.casting?.role?.toLowerCase().includes(q) ||
      item.casting?.project?.toLowerCase().includes(q)

    const matchesCall =
      selectedCastingCallIds.length === 0 || selectedCastingCallIds.includes(item.castingId)

    const itemGender = extra.gender || ''
    const matchesGender =
      selectedGenders.length === 0 ||
      selectedGenders.some((sg) => itemGender.toLowerCase() === sg.toLowerCase())

    const itemLangs = (item.languages || extra.languages || '').toLowerCase()
    const matchesLang =
      selectedLanguages.length === 0 ||
      selectedLanguages.some((sl) => itemLangs.includes(sl.toLowerCase()))

    const matchesStatus =
      selectedStatuses.length === 0 || selectedStatuses.includes(item.status)

    return matchesSearch && matchesCall && matchesGender && matchesLang && matchesStatus
  })

  const filteredInternships = internshipApps.filter((item) => {
    const extra = getExtra(item)
    const q = searchQuery.toLowerCase().trim()
    const matchesSearch =
      !q ||
      item.name?.toLowerCase().includes(q) ||
      item.user?.name?.toLowerCase().includes(q) ||
      item.user?.email?.toLowerCase().includes(q) ||
      extra.email?.toLowerCase().includes(q) ||
      item.internship?.title?.toLowerCase().includes(q)

    const matchesPosition =
      selectedInternshipIds.length === 0 || selectedInternshipIds.includes(item.internshipId)

    const itemCategory = item.internship?.category || ''
    const matchesCat =
      selectedInternshipCategories.length === 0 ||
      selectedInternshipCategories.some((sc) => itemCategory.toUpperCase() === sc.toUpperCase())

    const matchesStatus =
      selectedStatuses.length === 0 || selectedStatuses.includes(item.status)

    return matchesSearch && matchesPosition && matchesCat && matchesStatus
  })

  // Theme configurations
  const themeConfig = {
    scripts: {
      label: 'Scripts',
      icon: <FileText className="h-4 w-4" />,
      count: scripts.length,
      pendingCount: scripts.filter((s) => s.status === 'SUBMITTED').length,
      accentColor: 'text-emerald-400',
      activeTab: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 shadow-emerald-500/10 shadow-lg',
      cardBorder: 'border-emerald-500/20 hover:border-emerald-500/40 bg-gradient-to-b from-emerald-950/15 to-zinc-950/80',
      badge: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30',
    },
    projects: {
      label: 'Projects / Films',
      icon: <Film className="h-4 w-4" />,
      count: projects.length,
      pendingCount: projects.filter((p) => p.status === 'SUBMITTED').length,
      accentColor: 'text-violet-400',
      activeTab: 'bg-violet-500/15 text-violet-300 border-violet-500/40 shadow-violet-500/10 shadow-lg',
      cardBorder: 'border-violet-500/20 hover:border-violet-500/40 bg-gradient-to-b from-violet-950/15 to-zinc-950/80',
      badge: 'bg-violet-500/10 text-violet-300 border-violet-500/30',
    },
    casting: {
      label: 'Casting Calls',
      icon: <UserCheck className="h-4 w-4" />,
      count: castingApps.length,
      pendingCount: castingApps.filter((c) => c.status === 'SUBMITTED').length,
      accentColor: 'text-rose-400',
      activeTab: 'bg-rose-500/15 text-rose-300 border-rose-500/40 shadow-rose-500/10 shadow-lg',
      cardBorder: 'border-rose-500/20 hover:border-rose-500/40 bg-gradient-to-b from-rose-950/15 to-zinc-950/80',
      badge: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
    },
    internships: {
      label: 'Internships',
      icon: <Briefcase className="h-4 w-4" />,
      count: internshipApps.length,
      pendingCount: internshipApps.filter((i) => i.status === 'SUBMITTED').length,
      accentColor: 'text-sky-400',
      activeTab: 'bg-sky-500/15 text-sky-300 border-sky-500/40 shadow-sky-500/10 shadow-lg',
      cardBorder: 'border-sky-500/20 hover:border-sky-500/40 bg-gradient-to-b from-sky-950/15 to-zinc-950/80',
      badge: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
    },
  }

  // Extract custom genres for filters
  const allUsedGenres = Array.from(
    new Set([
      ...scripts.map((s) => (s.genre || '').toUpperCase().trim()),
      ...projects.map((p) => (p.genre || '').toUpperCase().trim()),
    ]),
  ).filter(Boolean)

  const genreOptions = [
    ...GENRE_OPTIONS.map((g) => ({ label: g, value: g })),
    ...allUsedGenres
      .filter((g) => !GENRE_OPTIONS.includes(g as any) && !g.startsWith('OTHER'))
      .map((g) => ({ label: `Custom: ${g}`, value: g })),
  ]

  const hasActiveFilters =
    Boolean(searchQuery) ||
    selectedGenres.length > 0 ||
    selectedRoles.length > 0 ||
    selectedStatuses.length > 0 ||
    selectedFormats.length > 0 ||
    selectedLanguages.length > 0 ||
    selectedCastingCallIds.length > 0 ||
    selectedGenders.length > 0 ||
    selectedInternshipIds.length > 0 ||
    selectedInternshipCategories.length > 0

  return (
    <Panel
      title="Submissions & Applications Hub"
      description="Review and manage scripts, film projects, casting audition tapes, and internship applications in one unified place."
    >
      {/* 4 Main Form Category Tabs with Thematic Colors */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 pb-1">
        {(
          [
            { key: 'scripts' as const, ...themeConfig.scripts },
            { key: 'projects' as const, ...themeConfig.projects },
            { key: 'casting' as const, ...themeConfig.casting },
            { key: 'internships' as const, ...themeConfig.internships },
          ]
        ).map((tab) => {
          const isActive = activeCategory === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => handleTabChange(tab.key)}
              className={`group flex flex-col items-start justify-between rounded-2xl border p-4 text-left transition-all cursor-pointer ${
                isActive
                  ? `${tab.activeTab}`
                  : 'border-white/[0.07] bg-zinc-900/40 text-zinc-400 hover:border-white/20 hover:bg-zinc-900/70 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5 text-sm font-semibold">
                <span
                  className={`flex h-7 w-7 items-center justify-center rounded-lg transition-colors ${
                    isActive ? 'bg-white/10 text-white' : 'bg-white/5 text-zinc-400 group-hover:text-white'
                  }`}
                >
                  {tab.icon}
                </span>
                <span>{tab.label}</span>
              </div>
              <div className="mt-3.5 flex items-center justify-between w-full">
                <span className="text-2xl font-bold font-display text-white">
                  {tab.count}
                </span>
                {tab.pendingCount > 0 ? (
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                    <CircleDot className="h-2.5 w-2.5 animate-pulse" />
                    {tab.pendingCount} pending
                  </span>
                ) : (
                  <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-zinc-600" />
                    all reviewed
                  </span>
                )}
              </div>
            </button>
          )
        })}
      </div>

      {/* Dynamic Sub-Filters Bar */}
      <div className="rounded-2xl border border-white/[0.08] bg-zinc-900/40 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-zinc-400">
            <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
            Filters for {themeConfig[activeCategory].label} (Supports Multi-Selection)
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setSelectedGenres([])
                setSelectedRoles([])
                setSelectedStatuses([])
                setSelectedFormats([])
                setSelectedLanguages([])
                setSelectedCastingCallIds([])
                setSelectedGenders([])
                setSelectedInternshipIds([])
                setSelectedInternshipCategories([])
              }}
              className="flex items-center gap-1 text-xs text-red-400 hover:text-red-300 cursor-pointer transition-colors"
            >
              <Trash2 className="h-3 w-3" />
              Clear filters
            </button>
          )}
        </div>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Keyword Search */}
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${themeConfig[activeCategory].label}...`}
              className={`${fieldClass} mt-0 pl-9`}
            />
          </div>

          {/* Scripts Sub-Filters */}
          {activeCategory === 'scripts' && (
            <>
              <MultiSelectDropdown
                label="Genres"
                placeholder="All Genres"
                options={genreOptions}
                selected={selectedGenres}
                onChange={setSelectedGenres}
              />

              <MultiSelectDropdown
                label="Roles"
                placeholder="All Roles"
                options={[
                  { label: 'Writer', value: 'Writer' },
                  { label: 'Co-Writer', value: 'Co-Writer' },
                  { label: 'Director / Writer', value: 'Director / Writer' },
                  { label: 'Other', value: 'Other' },
                ]}
                selected={selectedRoles}
                onChange={setSelectedRoles}
              />

              <MultiSelectDropdown
                label="Statuses"
                placeholder="All Statuses"
                options={[
                  { label: 'SUBMITTED (New)', value: 'SUBMITTED' },
                  { label: 'REVIEWING', value: 'REVIEWING' },
                  { label: 'SELECTED', value: 'SELECTED' },
                  { label: 'REJECTED', value: 'REJECTED' },
                ]}
                selected={selectedStatuses}
                onChange={setSelectedStatuses}
              />
            </>
          )}

          {/* Projects Sub-Filters */}
          {activeCategory === 'projects' && (
            <>
              <MultiSelectDropdown
                label="Genres"
                placeholder="All Genres"
                options={GENRE_OPTIONS.map((g) => ({ label: g, value: g }))}
                selected={selectedGenres}
                onChange={setSelectedGenres}
              />

              <MultiSelectDropdown
                label="Formats"
                placeholder="All Formats"
                options={[
                  { label: 'Short Film', value: 'Short Film' },
                  { label: 'Feature Film', value: 'Feature Film' },
                  { label: 'Web Series', value: 'Web Series' },
                  { label: 'Series', value: 'Series' },
                  { label: 'Short-form / Digital', value: 'Short-form / Digital' },
                  { label: 'Other', value: 'Other' },
                ]}
                selected={selectedFormats}
                onChange={setSelectedFormats}
              />

              <MultiSelectDropdown
                label="Languages"
                placeholder="All Languages"
                options={LANGUAGES.map((l) => ({ label: l, value: l }))}
                selected={selectedLanguages}
                onChange={setSelectedLanguages}
              />

              <MultiSelectDropdown
                label="Statuses"
                placeholder="All Statuses"
                options={[
                  { label: 'SUBMITTED', value: 'SUBMITTED' },
                  { label: 'REVIEWING', value: 'REVIEWING' },
                  { label: 'SELECTED', value: 'SELECTED' },
                  { label: 'REJECTED', value: 'REJECTED' },
                ]}
                selected={selectedStatuses}
                onChange={setSelectedStatuses}
              />
            </>
          )}

          {/* Casting Sub-Filters */}
          {activeCategory === 'casting' && (
            <>
              <MultiSelectDropdown
                label="Casting Calls"
                placeholder="All Casting Calls"
                options={castingCallsList.map((call) => ({
                  label: `${call.role} (${call.project})`,
                  value: call.id,
                }))}
                selected={selectedCastingCallIds}
                onChange={setSelectedCastingCallIds}
              />

              <MultiSelectDropdown
                label="Genders"
                placeholder="All Genders"
                options={[
                  { label: 'Male', value: 'Male' },
                  { label: 'Female', value: 'Female' },
                  { label: 'Others', value: 'Others' },
                ]}
                selected={selectedGenders}
                onChange={setSelectedGenders}
              />

              <MultiSelectDropdown
                label="Languages"
                placeholder="All Languages"
                options={LANGUAGES.filter((l) => l !== 'Other').map((l) => ({
                  label: l,
                  value: l,
                }))}
                selected={selectedLanguages}
                onChange={setSelectedLanguages}
              />

              <MultiSelectDropdown
                label="Statuses"
                placeholder="All Statuses"
                options={[
                  { label: 'SUBMITTED', value: 'SUBMITTED' },
                  { label: 'SHORTLISTED', value: 'SHORTLISTED' },
                  { label: 'SELECTED', value: 'SELECTED' },
                  { label: 'REJECTED', value: 'REJECTED' },
                ]}
                selected={selectedStatuses}
                onChange={setSelectedStatuses}
              />
            </>
          )}

          {/* Internships Sub-Filters */}
          {activeCategory === 'internships' && (
            <>
              <MultiSelectDropdown
                label="Positions"
                placeholder="All Positions"
                options={internshipsList.map((intern) => ({
                  label: `${intern.title} (${intern.location})`,
                  value: intern.id,
                }))}
                selected={selectedInternshipIds}
                onChange={setSelectedInternshipIds}
              />

              <MultiSelectDropdown
                label="Categories"
                placeholder="All Categories"
                options={[
                  { label: 'Writing', value: 'WRITING' },
                  { label: 'Production', value: 'PRODUCTION' },
                  { label: 'Marketing', value: 'MARKETING' },
                  { label: 'Other', value: 'OTHER' },
                ]}
                selected={selectedInternshipCategories}
                onChange={setSelectedInternshipCategories}
              />

              <MultiSelectDropdown
                label="Statuses"
                placeholder="All Statuses"
                options={[
                  { label: 'SUBMITTED', value: 'SUBMITTED' },
                  { label: 'SHORTLISTED', value: 'SHORTLISTED' },
                  { label: 'SELECTED', value: 'SELECTED' },
                  { label: 'REJECTED', value: 'REJECTED' },
                ]}
                selected={selectedStatuses}
                onChange={setSelectedStatuses}
              />
            </>
          )}
        </div>
      </div>


      {loading ? (
        <div className="p-8 text-center text-zinc-500">Loading submissions & applications...</div>
      ) : error ? (
        <EmptyState title="Could not load items" hint={error} />
      ) : null}

      {/* Card Grid by Category */}
      {!loading && !error && (
        <>
          {/* SCRIPTS LIST */}
          {activeCategory === 'scripts' && (
            <div>
              <div className="flex items-center justify-between pb-3">
                <span className="text-xs font-medium text-zinc-500">
                  Showing {filteredScripts.length} of {scripts.length} Scripts
                </span>
              </div>
              {filteredScripts.length === 0 ? (
                <EmptyState title="No scripts match your filters" hint="Try adjusting your genre, role, or status filter." />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
                  {filteredScripts.map((item) => {
                    const extra = getExtra(item)
                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${themeConfig.scripts.cardBorder}`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                              <FileText className="h-3 w-3" /> Script
                            </span>
                            <StatusBadge status={item.status} />
                          </div>

                          <div>
                            <h3 className="text-lg font-bold text-white leading-snug">
                              {item.title}
                            </h3>
                            <p className="mt-1 text-xs text-zinc-400">
                              By {extra.fullName || item.user?.name || 'Creator'} ({extra.email || item.user?.email})
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                              <Tag className="h-3 w-3 text-zinc-500" />
                              {item.genre || 'General'}
                            </span>
                            {extra.language && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                                <Globe2 className="h-3 w-3 text-zinc-500" />
                                {extra.language}
                              </span>
                            )}
                            {(extra.yourRole || item.projectRole) && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                                <User2 className="h-3 w-3 text-zinc-500" />
                                {extra.yourRole || item.projectRole}
                              </span>
                            )}
                            {extra.runtime && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                                <Clock className="h-3 w-3 text-zinc-500" />
                                {extra.runtime}
                              </span>
                            )}
                          </div>

                          {item.logline && (
                            <p className="line-clamp-2 text-xs italic text-zinc-400 leading-relaxed bg-black/40 p-2.5 rounded-lg border border-white/[0.05]">
                              "{item.logline}"
                            </p>
                          )}
                        </div>

                        <div className="mt-4 border-t border-white/[0.08] pt-3 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {item.scriptUrl && (
                              <a
                                href={mediaUrl(item.scriptUrl) || ''}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-white transition"
                              >
                                <FileText className="h-3.5 w-3.5" /> View PDF
                              </a>
                            )}
                            {extra.pitchVideoUrl && (
                              <a
                                href={extra.pitchVideoUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-white transition"
                              >
                                <FileVideo className="h-3.5 w-3.5" /> Pitch Reel
                              </a>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <StatusSelect
                              value={item.status}
                              disabled={actionBusy === item.id}
                              onChange={(newStatus) => handleStatusChange(item.id, newStatus, 'submission')}
                              options={['SUBMITTED', 'REVIEWING', 'SELECTED', 'REJECTED']}
                            />
                            <Link
                              to={`/admin/submissions/${item.id}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-black hover:bg-zinc-200 transition"
                            >
                              Details <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* PROJECTS LIST */}
          {activeCategory === 'projects' && (
            <div>
              <div className="flex items-center justify-between pb-3">
                <span className="text-xs font-medium text-zinc-500">
                  Showing {filteredProjects.length} of {projects.length} Film Projects
                </span>
              </div>
              {filteredProjects.length === 0 ? (
                <EmptyState title="No film projects match your filters" hint="Try adjusting your format, genre, or status filter." />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
                  {filteredProjects.map((item) => {
                    const extra = getExtra(item)
                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${themeConfig.projects.cardBorder}`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 text-xs font-semibold text-violet-300">
                              <Film className="h-3 w-3" /> Project / Film
                            </span>
                            <StatusBadge status={item.status} />
                          </div>

                          <div>
                            <h3 className="text-lg font-bold text-white leading-snug">
                              {item.title}
                            </h3>
                            <p className="mt-1 text-xs text-zinc-400">
                              By {extra.fullName || item.user?.name || 'Creator'} ({extra.email || item.user?.email})
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {extra.format && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-violet-500/15 border border-violet-500/30 text-violet-300 px-2.5 py-1 text-[11px] font-semibold">
                                <Film className="h-3 w-3" /> {extra.format}
                              </span>
                            )}
                            <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                              <Tag className="h-3 w-3 text-zinc-500" />
                              {item.genre || 'General'}
                            </span>
                            {extra.language && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                                <Globe2 className="h-3 w-3 text-zinc-500" />
                                {extra.language}
                              </span>
                            )}
                            {(extra.yourRole || item.projectRole) && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                                <User2 className="h-3 w-3 text-zinc-500" />
                                {extra.yourRole || item.projectRole}
                              </span>
                            )}
                          </div>

                          {item.logline && (
                            <p className="line-clamp-2 text-xs italic text-zinc-400 leading-relaxed bg-black/40 p-2.5 rounded-lg border border-white/[0.05]">
                              "{item.logline}"
                            </p>
                          )}
                        </div>

                        <div className="mt-4 border-t border-white/[0.08] pt-3 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {(item.videoUrl || extra.projectLink) && (
                              <a
                                href={item.videoUrl || extra.projectLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 text-violet-200 px-3 py-1.5 text-xs font-semibold transition"
                              >
                                <Film className="h-3.5 w-3.5" /> Watch Reel / Film
                              </a>
                            )}
                            {extra.supportingMaterialUrl && (
                              <a
                                href={mediaUrl(extra.supportingMaterialUrl) || ''}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-white transition"
                              >
                                <Download className="h-3.5 w-3.5" /> Deck / Material
                              </a>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <StatusSelect
                              value={item.status}
                              disabled={actionBusy === item.id}
                              onChange={(newStatus) => handleStatusChange(item.id, newStatus, 'submission')}
                              options={['SUBMITTED', 'REVIEWING', 'SELECTED', 'REJECTED']}
                            />
                            <Link
                              to={`/admin/submissions/${item.id}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-black hover:bg-zinc-200 transition"
                            >
                              Details <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* CASTING APPLICATIONS LIST */}
          {activeCategory === 'casting' && (
            <div>
              <div className="flex items-center justify-between pb-3">
                <span className="text-xs font-medium text-zinc-500">
                  Showing {filteredCasting.length} of {castingApps.length} Casting Auditions
                </span>
              </div>
              {filteredCasting.length === 0 ? (
                <EmptyState title="No casting applications match your filters" hint="Try adjusting your casting call, gender, language, or status filter." />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
                  {filteredCasting.map((item) => {
                    const extra = getExtra(item)
                    const castingInfo = item.casting || {}
                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${themeConfig.casting.cardBorder}`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-semibold text-rose-300">
                              <UserCheck className="h-3 w-3" /> Audition for: {castingInfo.role || 'Casting'}
                            </span>
                            <StatusBadge status={item.status} />
                          </div>

                          <div>
                            <h3 className="text-lg font-bold text-white leading-snug">
                              {item.name || item.user?.name}
                            </h3>
                            <p className="mt-1 text-xs text-zinc-400">
                              Project: <span className="text-white font-medium">{castingInfo.project}</span> · {extra.email || item.user?.email}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {extra.gender && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 px-2.5 py-1 text-[11px] font-semibold">
                                <User2 className="h-3 w-3" />
                                {extra.gender}{extra.age ? `, ${extra.age} yrs` : ''}
                              </span>
                            )}
                            {(item.languages || extra.languages) && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                                <Mic className="h-3 w-3 text-zinc-500" />
                                {item.languages || extra.languages}
                              </span>
                            )}
                            {extra.state && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                                <MapPin className="h-3 w-3 text-zinc-500" />
                                {extra.district ? `${extra.district}, ` : ''}{extra.state}
                              </span>
                            )}
                          </div>

                          {extra.actingExperience && (
                            <p className="line-clamp-2 text-xs text-zinc-400 leading-relaxed bg-black/40 p-2.5 rounded-lg border border-white/[0.05]">
                              {extra.actingExperience}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 border-t border-white/[0.08] pt-3 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {item.selfTapeUrl && (
                              <a
                                href={item.selfTapeUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 px-3 py-1.5 text-xs font-semibold transition"
                              >
                                <FileVideo className="h-3.5 w-3.5" /> Self-Tape
                              </a>
                            )}
                            {extra.headshotUrl && (
                              <a
                                href={mediaUrl(extra.headshotUrl) || ''}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-white transition"
                              >
                                <Image className="h-3.5 w-3.5" /> Headshot
                              </a>
                            )}
                            {extra.resumeUrl && (
                              <a
                                href={mediaUrl(extra.resumeUrl) || ''}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-white transition"
                              >
                                <FileText className="h-3.5 w-3.5" /> Resume
                              </a>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <StatusSelect
                              value={item.status}
                              disabled={actionBusy === item.id}
                              onChange={(newStatus) => handleStatusChange(item.id, newStatus, 'casting')}
                              options={['SUBMITTED', 'SHORTLISTED', 'SELECTED', 'REJECTED']}
                            />
                            <Link
                              to={`/admin/applications/casting/${item.id}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-black hover:bg-zinc-200 transition"
                            >
                              Details <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* INTERNSHIP APPLICATIONS LIST */}
          {activeCategory === 'internships' && (
            <div>
              <div className="flex items-center justify-between pb-3">
                <span className="text-xs font-medium text-zinc-500">
                  Showing {filteredInternships.length} of {internshipApps.length} Internship Applications
                </span>
              </div>
              {filteredInternships.length === 0 ? (
                <EmptyState title="No internship applications match your filters" hint="Try adjusting your position, category, or status filter." />
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-2">
                  {filteredInternships.map((item) => {
                    const extra = getExtra(item)
                    const internInfo = item.internship || {}
                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col justify-between rounded-2xl border p-5 transition-all ${themeConfig.internships.cardBorder}`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-0.5 text-xs font-semibold text-sky-300">
                              <Briefcase className="h-3 w-3" /> {internInfo.title || 'Internship'}
                            </span>
                            <StatusBadge status={item.status} />
                          </div>

                          <div>
                            <h3 className="text-lg font-bold text-white leading-snug">
                              {item.name || item.user?.name}
                            </h3>
                            <p className="mt-1 text-xs text-zinc-400">
                              {internInfo.location} · {extra.email || item.user?.email}
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {internInfo.category && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-sky-500/15 border border-sky-500/30 text-sky-300 px-2.5 py-1 text-[11px] font-semibold uppercase">
                                <Tag className="h-3 w-3" />
                                {internInfo.category}
                              </span>
                            )}
                            {item.roleInterested && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                                <UserCheck className="h-3 w-3 text-zinc-500" />
                                Role: {item.roleInterested}
                              </span>
                            )}
                            {extra.state && (
                              <span className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-300">
                                <MapPin className="h-3 w-3 text-zinc-500" />
                                {extra.district ? `${extra.district}, ` : ''}{extra.state}
                              </span>
                            )}
                          </div>

                          {item.reason && (
                            <p className="line-clamp-2 text-xs text-zinc-400 leading-relaxed bg-black/40 p-2.5 rounded-lg border border-white/[0.05]">
                              {item.reason}
                            </p>
                          )}
                        </div>

                        <div className="mt-4 border-t border-white/[0.08] pt-3 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            {(item.resumeUrl || extra.resumeUrl) && (
                              <a
                                href={mediaUrl(item.resumeUrl || extra.resumeUrl) || ''}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 px-3 py-1.5 text-xs font-semibold transition"
                              >
                                <FileText className="h-3.5 w-3.5" /> View Resume
                              </a>
                            )}
                            {(item.portfolioUrl || extra.portfolio) && (
                              <a
                                href={item.portfolioUrl || extra.portfolio}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-white transition"
                              >
                                <Globe className="h-3.5 w-3.5" /> Portfolio
                              </a>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <StatusSelect
                              value={item.status}
                              disabled={actionBusy === item.id}
                              onChange={(newStatus) => handleStatusChange(item.id, newStatus, 'internship')}
                              options={['SUBMITTED', 'SHORTLISTED', 'SELECTED', 'REJECTED']}
                            />
                            <Link
                              to={`/admin/applications/internship/${item.id}`}
                              className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-bold text-black hover:bg-zinc-200 transition"
                            >
                              Details <ArrowRight className="h-3 w-3" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </Panel>
  )
}

function StatusBadge({ status }: { status: string }) {
  const isSelected = status === 'SELECTED'
  const isRejected = status === 'REJECTED'
  const isShortlisted = status === 'SHORTLISTED' || status === 'REVIEWING'

  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
        isSelected
          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
          : isRejected
            ? 'bg-red-500/20 text-red-400 border border-red-500/40'
            : isShortlisted
              ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40'
              : 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
      }`}
    >
      {status}
    </span>
  )
}

function StatusSelect({
  value,
  onChange,
  disabled,
  options,
}: {
  value: string
  onChange: (s: string) => void
  disabled?: boolean
  options: string[]
}) {
  return (
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-lg border border-white/20 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-white hover:border-white/40 cursor-pointer outline-none"
    >
      {options.map((opt) => (
        <option key={opt} value={opt} className="bg-zinc-900 text-white">
          Mark: {opt}
        </option>
      ))}
    </select>
  )
}

function RenderAdditionalDetails({ detailsJSON }: { detailsJSON: string | null | undefined }) {
  if (!detailsJSON) return null
  let extraDetails: Record<string, any> = {}
  try {
    extraDetails = JSON.parse(detailsJSON)
  } catch (e) {
    return null
  }
  if (Object.keys(extraDetails).length === 0) return null

  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
      <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Additional Details</h2>
      <div className="grid gap-4 sm:grid-cols-2 text-sm">
        {Object.entries(extraDetails).map(([key, val]) => {
          if (val === null || val === undefined || val === '') return null
          
          const label = key
            .replace(/([A-Z])/g, ' $1')
            .trim()
            .replace(/^\w/, (c) => c.toUpperCase())

          if (typeof val === 'string' && (val.startsWith('/uploads/') || val.startsWith('uploads/'))) {
            return (
              <div key={key} className="sm:col-span-2 flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-white/5">
                <span className="text-xs text-zinc-500 uppercase">{label}</span>
                <a
                  href={mediaUrl(val) || ''}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold px-4 py-2 transition"
                >
                  View Attachment
                </a>
              </div>
            )
          }

          return (
            <div key={key} className={typeof val === 'string' && val.length > 50 ? 'sm:col-span-2' : ''}>
              <span className="text-xs text-zinc-500 block uppercase">{label}</span>
              <span className="text-zinc-300 font-medium whitespace-pre-wrap">{String(val)}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function AdminSubmissionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState<Record<string, any> | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = () => {
    adminApi<{ item: Record<string, any> }>(`/api/admin/submissions/${id}`)
      .then((d) => setItem(d.item))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load details'))
  }

  useEffect(() => {
    load()
  }, [id])

  const changeStatus = async (status: string) => {
    setBusy(true)
    try {
      await adminApi(`/api/admin/submissions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to change status')
    } finally {
      setBusy(false)
    }
  }

  if (error) return <EmptyState title="Could not load details" hint={error} />
  if (!item) return <div className="p-6 text-zinc-400">Loading submission details...</div>

  const user = item.user || {}

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/admin/submissions')}
          className="rounded-lg border border-white/10 bg-transparent px-3 py-1.5 text-sm hover:bg-white/5 cursor-pointer transition flex items-center gap-1.5"
        >
          <span>&larr;</span> Back to Submissions
        </button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs text-zinc-500 uppercase tracking-widest">Reviews / Submissions / Detail</p>
          <h1 className="mt-1 text-2xl font-bold font-display">{item.title}</h1>
          <p className="mt-1 text-zinc-400">Submitted by {user.name} ({user.email})</p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/50 p-4">
          <span className="text-sm text-zinc-400">Current Status:</span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
            item.status === 'SELECTED' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
            item.status === 'REJECTED' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
            item.status === 'REVIEWING' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
            'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
          }`}>
            {item.status}
          </span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
            <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Submission Information</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-zinc-500 uppercase">Type</p>
                <p className="mt-1 font-medium">{item.type}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase">Genre</p>
                <p className="mt-1 font-medium">{item.genre || 'N/A'}</p>
              </div>
              {item.projectRole && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-zinc-500 uppercase">Project Role</p>
                  <p className="mt-1 font-medium">{item.projectRole}</p>
                </div>
              )}
              {item.logline && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-zinc-500 uppercase">Logline</p>
                  <p className="mt-1 text-zinc-300 italic">"{item.logline}"</p>
                </div>
              )}
              {item.synopsis && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-zinc-500 uppercase">Synopsis</p>
                  <p className="mt-1 text-zinc-300 whitespace-pre-wrap leading-relaxed">{item.synopsis}</p>
                </div>
              )}
            </div>
          </div>

          <RenderAdditionalDetails detailsJSON={item.additionalDetails} />

          {(item.scriptUrl || item.videoUrl) && (
            <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
              <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Attachments / Media</h2>
              <div className="space-y-3">
                {item.scriptUrl && (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-white/5">
                    <div className="flex items-center gap-3">
                      <span className="text-red-400 text-lg">📄</span>
                      <div>
                        <p className="font-medium text-sm">Submitted Document</p>
                        <p className="text-xs text-zinc-500">PDF / Script / Treatment</p>
                      </div>
                    </div>
                    <a
                      href={mediaUrl(item.scriptUrl) || ''}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-white/10 hover:bg-white/20 text-xs font-semibold px-4 py-2 transition"
                    >
                      View Document
                    </a>
                  </div>
                )}
                {item.videoUrl && (
                  <div className="flex flex-col gap-3 p-3 rounded-lg bg-zinc-900 border border-white/5">
                    <div className="flex items-center gap-3">
                      <span className="text-blue-400 text-lg">🎬</span>
                      <div>
                        <p className="font-medium text-sm">Video Pitch / Sample Reel</p>
                        <a
                          href={item.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-zinc-400 hover:text-white underline truncate block max-w-md"
                        >
                          {item.videoUrl}
                        </a>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
            <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Submitter Profile</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {user.avatarUrl ? (
                  <img
                    src={mediaUrl(user.avatarUrl) || ''}
                    alt={user.name}
                    className="h-12 w-12 rounded-full object-cover border border-white/10"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-semibold">
                    {user.name?.charAt(0) || 'U'}
                  </div>
                )}
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-xs text-zinc-500">Registered Creator</p>
                </div>
              </div>
              <div className="space-y-2 text-sm pt-2">
                <div>
                  <span className="text-zinc-500 text-xs block">Email</span>
                  <a href={`mailto:${user.email}`} className="text-zinc-300 hover:underline">{user.email}</a>
                </div>
                <div>
                  <span className="text-zinc-500 text-xs block">Phone</span>
                  <a href={`tel:${user.phone}`} className="text-zinc-300 hover:underline">{user.phone}</a>
                </div>
                <div>
                  <span className="text-zinc-500 text-xs block">Location</span>
                  <span className="text-zinc-300">{user.location || 'Chennai'}</span>
                </div>
                {user.bio && (
                  <div>
                    <span className="text-zinc-500 text-xs block">Bio</span>
                    <p className="text-zinc-400 text-xs mt-1 leading-relaxed">{user.bio}</p>
                  </div>
                )}
                {user.resumeUrl && (
                  <div className="pt-2">
                    <a
                      href={mediaUrl(user.resumeUrl) || ''}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-400 hover:underline flex items-center gap-1"
                    >
                      📎 View User Resume
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
            <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Review Decisions</h2>
            <p className="text-xs text-zinc-400">Change the submission review status below:</p>
            <div className="flex flex-col gap-2">
              {['REVIEWING', 'SELECTED', 'REJECTED'].map((status) => (
                <button
                  key={status}
                  disabled={busy}
                  onClick={() => changeStatus(status)}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition flex items-center justify-center gap-1.5 ${
                    item.status === status
                      ? status === 'SELECTED' ? 'bg-green-500 text-black' :
                        status === 'REJECTED' ? 'bg-red-500 text-white' :
                        'bg-blue-500 text-black'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                  }`}
                >
                  {item.status === status && <span>✓</span>}
                  {status === 'REVIEWING' ? 'Set to Reviewing' :
                   status === 'SELECTED' ? 'Select Submission' : 'Reject Submission'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function AdminCastingApplicationDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState<Record<string, any> | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = () => {
    adminApi<{ item: Record<string, any> }>(`/api/admin/casting-applications/${id}`)
      .then((d) => setItem(d.item))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load details'))
  }

  useEffect(() => {
    load()
  }, [id])

  const changeStatus = async (status: string) => {
    setBusy(true)
    try {
      await adminApi(`/api/admin/casting-applications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to change status')
    } finally {
      setBusy(false)
    }
  }

  if (error) return <EmptyState title="Could not load details" hint={error} />
  if (!item) return <div className="p-6 text-zinc-400">Loading application details...</div>

  const user = item.user || {}
  const casting = item.casting || {}

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/admin/submissions?tab=casting')}
          className="rounded-lg border border-white/10 bg-transparent px-3 py-1.5 text-sm hover:bg-white/5 cursor-pointer transition flex items-center gap-1.5"
        >
          <span>&larr;</span> Back to Submissions
        </button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs text-zinc-500 uppercase tracking-widest">Reviews / Applications / Casting / Detail</p>
          <h1 className="mt-1 text-2xl font-bold font-display">{casting.role} (Casting Application)</h1>
          <p className="mt-1 text-zinc-400">For Project: <span className="font-semibold text-white">{casting.project}</span></p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/50 p-4">
          <span className="text-sm text-zinc-400">Current Status:</span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
            item.status === 'SELECTED' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
            item.status === 'REJECTED' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
            item.status === 'SHORTLISTED' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
            'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
          }`}>
            {item.status}
          </span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
            <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Application Information</h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-zinc-500 uppercase">Applicant Name</p>
                <p className="mt-1 font-medium">{item.name || user.name}</p>
              </div>
              {item.languages && (
                <div>
                  <p className="text-xs text-zinc-500 uppercase">Spoken Languages</p>
                  <p className="mt-1 font-medium">{item.languages}</p>
                </div>
              )}
              {item.reason && (
                <div>
                  <p className="text-xs text-zinc-500 uppercase">Why are you interested in this role?</p>
                  <p className="mt-1 text-zinc-300 whitespace-pre-wrap leading-relaxed">{item.reason}</p>
                </div>
              )}
            </div>
          </div>

          <RenderAdditionalDetails detailsJSON={item.additionalDetails} />

          <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
            <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Casting Call Listing Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-zinc-500 uppercase">Target Demographics</p>
                <p className="mt-1 font-medium">{casting.demographics}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase">Location</p>
                <p className="mt-1 font-medium">{casting.location}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase">Audition/Shoot Dates</p>
                <p className="mt-1 font-medium">{casting.shootDates}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase">Closes On</p>
                <p className="mt-1 font-medium">{casting.closes}</p>
              </div>
              {casting.aboutRole && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-zinc-500 uppercase">About the Role</p>
                  <p className="mt-1 text-zinc-300 whitespace-pre-wrap text-sm leading-relaxed">{casting.aboutRole}</p>
                </div>
              )}
              {casting.aboutProject && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-zinc-500 uppercase">About the Project</p>
                  <p className="mt-1 text-zinc-300 whitespace-pre-wrap text-sm leading-relaxed">{casting.aboutProject}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {item.selfTapeUrl && (
            <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
              <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Self-Tape Audition</h2>
              <div className="p-3 rounded-lg bg-zinc-900 border border-white/5 space-y-2">
                <span className="text-red-400 text-lg">🎥</span>
                <p className="font-medium text-xs">Self-Tape Link</p>
                <a
                  href={item.selfTapeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block text-xs text-blue-400 hover:underline truncate"
                >
                  {item.selfTapeUrl}
                </a>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
            <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Applicant Profile</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {user.avatarUrl ? (
                  <img
                    src={mediaUrl(user.avatarUrl) || ''}
                    alt={user.name}
                    className="h-12 w-12 rounded-full object-cover border border-white/10"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-semibold">
                    {user.name?.charAt(0) || 'U'}
                  </div>
                )}
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-xs text-zinc-500">{user.role || 'Member'}</p>
                </div>
              </div>
              <div className="space-y-2 text-sm pt-2">
                <div>
                  <span className="text-zinc-500 text-xs block">Email</span>
                  <a href={`mailto:${user.email}`} className="text-zinc-300 hover:underline">{user.email}</a>
                </div>
                <div>
                  <span className="text-zinc-500 text-xs block">Phone</span>
                  <a href={`tel:${user.phone}`} className="text-zinc-300 hover:underline">{user.phone}</a>
                </div>
                <div>
                  <span className="text-zinc-500 text-xs block">Location</span>
                  <span className="text-zinc-300">{user.location || 'Chennai'}</span>
                </div>
                {user.bio && (
                  <div>
                    <span className="text-zinc-500 text-xs block">Bio</span>
                    <p className="text-zinc-400 text-xs mt-1 leading-relaxed">{user.bio}</p>
                  </div>
                )}
                {user.resumeUrl && (
                  <div className="pt-2">
                    <a
                      href={mediaUrl(user.resumeUrl) || ''}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-blue-400 hover:underline flex items-center gap-1"
                    >
                      📎 View User Resume
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
            <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Review Decisions</h2>
            <p className="text-xs text-zinc-400">Set the application status:</p>
            <div className="flex flex-col gap-2">
              {['SHORTLISTED', 'SELECTED', 'REJECTED'].map((status) => (
                <button
                  key={status}
                  disabled={busy}
                  onClick={() => changeStatus(status)}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition flex items-center justify-center gap-1.5 ${
                    item.status === status
                      ? status === 'SELECTED' ? 'bg-green-500 text-black' :
                        status === 'REJECTED' ? 'bg-red-500 text-white' :
                        'bg-blue-500 text-black'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                  }`}
                >
                  {item.status === status && <span>✓</span>}
                  {status === 'SHORTLISTED' ? 'Shortlist Applicant' :
                   status === 'SELECTED' ? 'Select Applicant' : 'Reject Applicant'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function AdminInternshipApplicationDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [item, setItem] = useState<Record<string, any> | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const load = () => {
    adminApi<{ item: Record<string, any> }>(`/api/admin/internship-applications/${id}`)
      .then((d) => setItem(d.item))
      .catch((err) => setError(err instanceof Error ? err.message : 'Failed to load details'))
  }

  useEffect(() => {
    load()
  }, [id])

  const changeStatus = async (status: string) => {
    setBusy(true)
    try {
      await adminApi(`/api/admin/internship-applications/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      })
      load()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to change status')
    } finally {
      setBusy(false)
    }
  }

  if (error) return <EmptyState title="Could not load details" hint={error} />
  if (!item) return <div className="p-6 text-zinc-400">Loading application details...</div>

  const user = item.user || {}
  const internship = item.internship || {}

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/admin/submissions?tab=internships')}
          className="rounded-lg border border-white/10 bg-transparent px-3 py-1.5 text-sm hover:bg-white/5 cursor-pointer transition flex items-center gap-1.5"
        >
          <span>&larr;</span> Back to Submissions
        </button>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="text-xs text-zinc-500 uppercase tracking-widest">Reviews / Applications / Internship / Detail</p>
          <h1 className="mt-1 text-2xl font-bold font-display">{internship.title} (Internship Application)</h1>
          <p className="mt-1 text-zinc-400">Category: <span className="font-semibold text-white">{internship.category}</span></p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-zinc-900/50 p-4">
          <span className="text-sm text-zinc-400">Current Status:</span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
            item.status === 'SELECTED' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
            item.status === 'REJECTED' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
            item.status === 'SHORTLISTED' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
            'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
          }`}>
            {item.status}
          </span>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
            <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Application Information</h2>
            <div className="space-y-4">
              <div>
                <p className="text-xs text-zinc-500 uppercase">Applicant Name</p>
                <p className="mt-1 font-medium">{item.name || user.name}</p>
              </div>
              {item.roleInterested && (
                <div>
                  <p className="text-xs text-zinc-500 uppercase">Role Interested In</p>
                  <p className="mt-1 font-medium">{item.roleInterested}</p>
                </div>
              )}
              {item.reason && (
                <div>
                  <p className="text-xs text-zinc-500 uppercase">Why are you interested in this internship?</p>
                  <p className="mt-1 text-zinc-300 whitespace-pre-wrap leading-relaxed">{item.reason}</p>
                </div>
              )}
            </div>
          </div>

          <RenderAdditionalDetails detailsJSON={item.additionalDetails} />

          <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
            <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Internship Listing Details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-zinc-500 uppercase">Duration</p>
                <p className="mt-1 font-medium">{internship.duration}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase">Compensation</p>
                <p className="mt-1 font-medium">{internship.compensation}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase">Employment Type</p>
                <p className="mt-1 font-medium">{internship.employmentType}</p>
              </div>
              <div>
                <p className="text-xs text-zinc-500 uppercase">Location</p>
                <p className="mt-1 font-medium">{internship.location}</p>
              </div>
              {internship.whatYouWillDo && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-zinc-500 uppercase">What You Will Do</p>
                  <p className="mt-1 text-zinc-300 whitespace-pre-wrap text-sm leading-relaxed">{internship.whatYouWillDo}</p>
                </div>
              )}
              {internship.whatYouBring && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-zinc-500 uppercase">What You Bring</p>
                  <p className="mt-1 text-zinc-300 whitespace-pre-wrap text-sm leading-relaxed">{internship.whatYouBring}</p>
                </div>
              )}
              {internship.whoYouWorkWith && (
                <div className="sm:col-span-2">
                  <p className="text-xs text-zinc-500 uppercase">Who You Work With</p>
                  <p className="mt-1 text-zinc-300 whitespace-pre-wrap text-sm leading-relaxed">{internship.whoYouWorkWith}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {(item.portfolioUrl || item.resumeUrl) && (
            <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
              <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Applicant Files</h2>
              <div className="space-y-3">
                {item.resumeUrl && (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-white/5">
                    <div className="flex items-center gap-2">
                      <span className="text-red-400">📄</span>
                      <span className="text-xs font-medium">Resume</span>
                    </div>
                    <a
                      href={mediaUrl(item.resumeUrl) || ''}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold px-3 py-1.5 transition"
                    >
                      View Resume
                    </a>
                  </div>
                )}
                {item.portfolioUrl && (
                  <div className="flex items-center justify-between p-3 rounded-lg bg-zinc-900 border border-white/5">
                    <div className="flex items-center gap-2">
                      <span className="text-blue-400">🔗</span>
                      <span className="text-xs font-medium">Portfolio Link</span>
                    </div>
                    <a
                      href={item.portfolioUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-semibold px-3 py-1.5 transition"
                    >
                      Open Link
                    </a>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
            <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Applicant Profile</h2>
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                {user.avatarUrl ? (
                  <img
                    src={mediaUrl(user.avatarUrl) || ''}
                    alt={user.name}
                    className="h-12 w-12 rounded-full object-cover border border-white/10"
                  />
                ) : (
                  <div className="h-12 w-12 rounded-full bg-zinc-800 flex items-center justify-center text-sm font-semibold">
                    {user.name?.charAt(0) || 'U'}
                  </div>
                )}
                <div>
                  <p className="font-semibold">{user.name}</p>
                  <p className="text-xs text-zinc-500">Registered Creator</p>
                </div>
              </div>
              <div className="space-y-2 text-sm pt-2">
                <div>
                  <span className="text-zinc-500 text-xs block">Email</span>
                  <a href={`mailto:${user.email}`} className="text-zinc-300 hover:underline">{user.email}</a>
                </div>
                <div>
                  <span className="text-zinc-500 text-xs block">Phone</span>
                  <a href={`tel:${user.phone}`} className="text-zinc-300 hover:underline">{user.phone}</a>
                </div>
                <div>
                  <span className="text-zinc-500 text-xs block">Location</span>
                  <span className="text-zinc-300">{user.location || 'Chennai'}</span>
                </div>
                {user.bio && (
                  <div>
                    <span className="text-zinc-500 text-xs block">Bio</span>
                    <p className="text-zinc-400 text-xs mt-1 leading-relaxed">{user.bio}</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-zinc-900/30 p-6 space-y-4">
            <h2 className="text-lg font-semibold border-b border-white/10 pb-2">Review Decisions</h2>
            <p className="text-xs text-zinc-400">Set the application status:</p>
            <div className="flex flex-col gap-2">
              {['SHORTLISTED', 'SELECTED', 'REJECTED'].map((status) => (
                <button
                  key={status}
                  disabled={busy}
                  onClick={() => changeStatus(status)}
                  className={`w-full py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition flex items-center justify-center gap-1.5 ${
                    item.status === status
                      ? status === 'SELECTED' ? 'bg-green-500 text-black' :
                        status === 'REJECTED' ? 'bg-red-500 text-white' :
                        'bg-blue-500 text-black'
                      : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300'
                  }`}
                >
                  {item.status === status && <span>✓</span>}
                  {status === 'SHORTLISTED' ? 'Shortlist Applicant' :
                   status === 'SELECTED' ? 'Select Applicant' : 'Reject Applicant'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

type ChatRoomItem = {
  id: string
  name: string
  description: string | null
  isActive: boolean
  sortOrder: number
  retentionDays: number
}

type ChatMessageItem = {
  id: string
  body: string
  createdAt: string
  user: { id: string; name: string | null; email: string }
}

function AdminChatReports() {
  type Report = {
    id: string
    reason: string
    details: string | null
    status: string
    adminNote: string | null
    createdAt: string
    room: { id: string; name: string }
    reporter: { id: string; name: string; email: string }
    reportedUser: { id: string; name: string; email: string; isBanned: boolean }
    message: { id: string; body: string; createdAt: string } | null
  }
  const [items, setItems] = useState<Report[]>([])
  const [filter, setFilter] = useState('')
  const [msg, setMsg] = useState('')

  const load = () =>
    void adminApi<{ items: Report[] }>(
      `/api/admin/chat-reports${filter ? `?status=${encodeURIComponent(filter)}` : ''}`,
    ).then((d) => setItems(d.items))

  useEffect(() => {
    load()
  }, [filter])

  return (
    <Panel
      title="Chat reports"
      description="Reports filed by members. See room, reporter → reported user, linked message, and update status."
    >
      <div className="flex flex-wrap gap-2">
        {['', 'OPEN', 'REVIEWING', 'RESOLVED', 'DISMISSED'].map((s) => (
          <button
            key={s || 'all'}
            type="button"
            className={`rounded-full border px-3 py-1 text-xs ${
              filter === s ? 'border-white bg-white text-black' : 'border-white/20 hover:bg-white/5'
            }`}
            onClick={() => setFilter(s)}
          >
            {s || 'All'}
          </button>
        ))}
      </div>
      {msg ? <p className="text-sm text-zinc-400">{msg}</p> : null}

      {items.length === 0 ? (
        <EmptyState title="No reports" hint="When someone reports a chat profile or message, it shows up here." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div key={item.id} className="rounded-xl border border-white/10 p-4 text-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-white">
                    {item.reporter.name} → {item.reportedUser.name}
                  </p>
                  <p className="text-zinc-400">
                    Room: {item.room.name} · Reason: {item.reason} · {item.status}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {item.reporter.email} reported {item.reportedUser.email}
                    {item.reportedUser.isBanned ? ' (banned)' : ''} ·{' '}
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(['OPEN', 'REVIEWING', 'RESOLVED', 'DISMISSED'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      className="rounded-lg border border-white/20 px-2 py-1 text-[11px] hover:bg-white/5"
                      onClick={async () => {
                        await adminApi(`/api/admin/chat-reports/${item.id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ status }),
                        })
                        setMsg(`Marked ${status}`)
                        load()
                      }}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>
              {item.details ? <p className="mt-2 text-zinc-300">Details: {item.details}</p> : null}
              {item.message ? (
                <p className="mt-2 rounded-lg bg-white/5 px-3 py-2 text-zinc-300">
                  Linked message: “{item.message.body}”
                </p>
              ) : (
                <p className="mt-2 text-xs text-zinc-500">No specific message linked (profile report).</p>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="rounded-lg border border-white/20 px-3 py-1 text-xs"
                  onClick={async () => {
                    const note = window.prompt('Admin note', item.adminNote ?? '') ?? null
                    if (note === null) return
                    await adminApi(`/api/admin/chat-reports/${item.id}`, {
                      method: 'PATCH',
                      body: JSON.stringify({ adminNote: note }),
                    })
                    load()
                  }}
                >
                  {item.adminNote ? 'Edit note' : 'Add note'}
                </button>
                {!item.reportedUser.isBanned ? (
                  <button
                    type="button"
                    className="rounded-lg border border-red-400/40 px-3 py-1 text-xs text-red-400"
                    onClick={async () => {
                      if (!window.confirm(`Ban ${item.reportedUser.name}?`)) return
                      await adminApi(`/api/admin/users/${item.reportedUser.id}/ban`, {
                        method: 'PATCH',
                        body: JSON.stringify({ isBanned: true }),
                      })
                      await adminApi(`/api/admin/chat-reports/${item.id}`, {
                        method: 'PATCH',
                        body: JSON.stringify({ status: 'RESOLVED', adminNote: 'User banned' }),
                      })
                      setMsg('User banned')
                      load()
                    }}
                  >
                    Ban reported user
                  </button>
                ) : null}
                <button
                  type="button"
                  className="rounded-lg border border-red-400/40 px-3 py-1 text-xs text-red-400"
                  onClick={async () => {
                    await adminApi(`/api/admin/chat-reports/${item.id}`, { method: 'DELETE' })
                    load()
                  }}
                >
                  Delete report
                </button>
              </div>
              {item.adminNote ? (
                <p className="mt-2 text-xs text-zinc-500">Admin note: {item.adminNote}</p>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </Panel>
  )
}

function AdminChat() {
  const [items, setItems] = useState<ChatRoomItem[]>([])
  const [name, setName] = useState('#')
  const [description, setDescription] = useState('')
  const [retentionDays, setRetentionDays] = useState(30)
  const [msg, setMsg] = useState('')

  const load = () =>
    void adminApi<{ items: ChatRoomItem[] }>('/api/admin/chat-rooms').then((d) => setItems(d.items))

  useEffect(() => {
    load()
  }, [])

  const clampDays = (value: number) => Math.min(90, Math.max(1, value || 1))

  return (
    <Panel
      title="Chat rooms"
      description="Create rooms here. Open a room to see its chat history. Use Edit on that page to change settings or clean up messages."
    >
      <form
        className="grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault()
          const days = clampDays(retentionDays)
          await adminApi('/api/admin/chat-rooms', {
            method: 'POST',
            body: JSON.stringify({
              name,
              description: description || undefined,
              retentionDays: days,
            }),
          })
          setName('#')
          setDescription('')
          setRetentionDays(30)
          setMsg(`Room created — history kept for ${days} day(s)`)
          load()
        }}
      >
        <label className="text-xs tracking-wide text-zinc-400 uppercase">
          Room name
          <input
            className={fieldClass}
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="#General"
          />
        </label>
        <label className="text-xs tracking-wide text-zinc-400 uppercase">
          History retention (days, max 90)
          <input
            type="number"
            min={1}
            max={90}
            required
            className={fieldClass}
            value={retentionDays}
            onChange={(e) => setRetentionDays(clampDays(Number(e.target.value)))}
          />
        </label>
        <label className="text-xs tracking-wide text-zinc-400 uppercase sm:col-span-2">
          Description
          <input
            className={fieldClass}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What this room is for"
          />
        </label>
        <div className="sm:col-span-2 flex flex-wrap items-center gap-3">
          <PillButton type="submit" variant="solid">
            Add room
          </PillButton>
          {msg ? <span className="text-sm text-zinc-400">{msg}</span> : null}
        </div>
      </form>

      {items.length === 0 ? (
        <EmptyState title="No chat rooms" hint="Add a room, then open it to view chats." />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-4 text-sm"
            >
              <Link to={`/admin/chat/${item.id}`} className="min-w-0 flex-1 hover:opacity-90">
                <p className="font-medium text-white">{item.name}</p>
                <p className="text-zinc-400">
                  Keeps messages {item.retentionDays} day(s) · {item.isActive ? 'Active' : 'Hidden'}
                </p>
              </Link>
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to={`/admin/chat/${item.id}`}
                  className="rounded-lg border border-white/20 px-3 py-1 text-xs hover:bg-white/5"
                >
                  Open
                </Link>
                <button
                  type="button"
                  className="rounded-lg border border-red-400/40 px-3 py-1 text-xs text-red-400"
                  onClick={async () => {
                    await adminApi(`/api/admin/chat-rooms/${item.id}`, { method: 'DELETE' })
                    load()
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Panel>
  )
}

function AdminChatRoom() {
  const { id = '' } = useParams()
  const location = useLocation()
  const startInEdit = location.pathname.endsWith('/edit')
  const [room, setRoom] = useState<ChatRoomItem | null>(null)
  const [form, setForm] = useState({
    name: '',
    description: '',
    retentionDays: 30,
    sortOrder: 0,
    isActive: true,
  })
  const [messages, setMessages] = useState<ChatMessageItem[]>([])
  const [editing, setEditing] = useState(startInEdit)
  const [editingMessageId, setEditingMessageId] = useState<string | null>(null)
  const [draftBody, setDraftBody] = useState('')
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  const [clearConfirmStep, setClearConfirmStep] = useState<0 | 1 | 2>(0)
  const [clearBusy, setClearBusy] = useState(false)

  const load = async () => {
    if (!id) return
    const [roomRes, msgRes] = await Promise.all([
      adminApi<{ item: ChatRoomItem }>(`/api/admin/chat-rooms/${id}`),
      adminApi<{ items: ChatMessageItem[] }>(`/api/admin/chat-messages?roomId=${encodeURIComponent(id)}`),
    ])
    setRoom(roomRes.item)
    setForm({
      name: roomRes.item.name,
      description: roomRes.item.description ?? '',
      retentionDays: roomRes.item.retentionDays,
      sortOrder: roomRes.item.sortOrder,
      isActive: roomRes.item.isActive,
    })
    setMessages(msgRes.items)
  }

  const handleClearChat = async () => {
    if (clearConfirmStep === 0) {
      setClearConfirmStep(1)
      return
    }
    if (clearConfirmStep === 1) {
      setClearConfirmStep(2)
      return
    }
    // Step 2: actually clear
    setClearBusy(true)
    try {
      await adminApi(`/api/admin/chat-rooms/${id}/messages`, { method: 'DELETE' })
      await load()
      setMsg('All messages cleared successfully.')
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Failed to clear messages')
    } finally {
      setClearBusy(false)
      setClearConfirmStep(0)
    }
  }

  useEffect(() => {
    setLoading(true)
    void load()
      .catch(() => setMsg('Room not found'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <p className="text-zinc-400">Loading…</p>
  if (!room) {
    return (
      <Panel title="Chat room">
        <EmptyState title="Room not found" hint={msg || 'Go back and pick another room.'} />
        <Link to="/admin/chat" className="text-sm text-zinc-400 hover:text-white">
          ← Back to list
        </Link>
      </Panel>
    )
  }

  return (
    <Panel
      title={room.name}
      description={
        editing
          ? 'Edit room settings and clean up messages below.'
          : 'Room details and chat history. Click Edit to change settings or remove messages.'
      }
      action={
        <div className="flex flex-wrap items-center gap-2">
          <Link to="/admin/chat" className="text-sm text-zinc-400 hover:text-white">
            ← Back to list
          </Link>

          {/* Clear Chat Button — double confirmation */}
          {clearConfirmStep === 0 && (
            <button
              type="button"
              onClick={() => setClearConfirmStep(1)}
              className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 transition cursor-pointer"
            >
              🗑 Clear All Chats
            </button>
          )}
          {clearConfirmStep === 1 && (
            <div className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs text-amber-300">
              <span>⚠️ Are you sure? This will delete <strong>ALL messages</strong>.</span>
              <button
                type="button"
                className="rounded-lg border border-red-500/50 bg-red-500/20 text-red-300 px-2.5 py-1 text-xs font-semibold hover:bg-red-500/30 cursor-pointer transition"
                onClick={() => setClearConfirmStep(2)}
              >
                Yes, proceed
              </button>
              <button
                type="button"
                className="rounded-lg border border-white/20 px-2.5 py-1 text-xs hover:bg-white/5 cursor-pointer transition text-zinc-400"
                onClick={() => setClearConfirmStep(0)}
              >
                Cancel
              </button>
            </div>
          )}
          {clearConfirmStep === 2 && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/50 bg-red-500/10 px-3 py-2 text-xs text-red-300">
              <span>🚨 <strong>Final confirmation</strong> — this cannot be undone!</span>
              <button
                type="button"
                disabled={clearBusy}
                className="rounded-lg bg-red-600 hover:bg-red-700 text-white px-2.5 py-1 text-xs font-bold cursor-pointer transition disabled:opacity-50"
                onClick={() => void handleClearChat()}
              >
                {clearBusy ? 'Clearing…' : 'Delete All Messages'}
              </button>
              <button
                type="button"
                className="rounded-lg border border-white/20 px-2.5 py-1 text-xs hover:bg-white/5 cursor-pointer transition text-zinc-400"
                onClick={() => setClearConfirmStep(0)}
              >
                Cancel
              </button>
            </div>
          )}

          {editing ? (
            <button
              type="button"
              className="rounded-lg border border-white/20 px-3 py-1.5 text-xs hover:bg-white/5"
              onClick={() => {
                setEditing(false)
                setEditingMessageId(null)
                setForm({
                  name: room.name,
                  description: room.description ?? '',
                  retentionDays: room.retentionDays,
                  sortOrder: room.sortOrder,
                  isActive: room.isActive,
                })
                setMsg('')
              }}
            >
              Done
            </button>
          ) : (
            <PillButton type="button" variant="solid" onClick={() => setEditing(true)}>
              Edit
            </PillButton>
          )}
        </div>
      }
    >
      {editing ? (
        <form
          className="grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-2"
          onSubmit={async (e) => {
            e.preventDefault()
            setBusy(true)
            setMsg('')
            try {
              const days = Math.min(90, Math.max(1, form.retentionDays || 1))
              const res = await adminApi<{ item: ChatRoomItem }>(`/api/admin/chat-rooms/${id}`, {
                method: 'PATCH',
                body: JSON.stringify({
                  name: form.name,
                  description: form.description || null,
                  retentionDays: days,
                  sortOrder: form.sortOrder,
                  isActive: form.isActive,
                }),
              })
              setRoom(res.item)
              setForm({
                name: res.item.name,
                description: res.item.description ?? '',
                retentionDays: res.item.retentionDays,
                sortOrder: res.item.sortOrder,
                isActive: res.item.isActive,
              })
              setMsg('Room details saved')
            } catch (err) {
              setMsg(err instanceof Error ? err.message : 'Save failed')
            } finally {
              setBusy(false)
            }
          }}
        >
          <label className="text-xs tracking-wide text-zinc-400 uppercase">
            Room name
            <input
              className={fieldClass}
              required
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </label>
          <label className="text-xs tracking-wide text-zinc-400 uppercase">
            History retention (days, max 90)
            <input
              type="number"
              min={1}
              max={90}
              required
              className={fieldClass}
              value={form.retentionDays}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  retentionDays: Math.min(90, Math.max(1, Number(e.target.value) || 1)),
                }))
              }
            />
          </label>
          <label className="text-xs tracking-wide text-zinc-400 uppercase sm:col-span-2">
            Description
            <input
              className={fieldClass}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </label>
          <label className="text-xs tracking-wide text-zinc-400 uppercase">
            Sort order
            <input
              type="number"
              className={fieldClass}
              value={form.sortOrder}
              onChange={(e) => setForm((f) => ({ ...f, sortOrder: Number(e.target.value) || 0 }))}
            />
          </label>
          <label className="flex items-center gap-2 self-end text-sm text-zinc-300">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
            />
            Active on site
          </label>
          <div className="sm:col-span-2 flex items-center gap-3">
            <PillButton type="submit" variant="solid" disabled={busy}>
              {busy ? 'Saving…' : 'Save room details'}
            </PillButton>
            {msg ? <span className="text-sm text-zinc-400">{msg}</span> : null}
          </div>
        </form>
      ) : (
        <div className="rounded-2xl border border-white/10 p-4 text-sm">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="text-xs tracking-wide text-zinc-500 uppercase">Description</dt>
              <dd className="mt-1 text-zinc-200">{room.description || '—'}</dd>
            </div>
            <div>
              <dt className="text-xs tracking-wide text-zinc-500 uppercase">History retention</dt>
              <dd className="mt-1 text-zinc-200">{room.retentionDays} day(s)</dd>
            </div>
            <div>
              <dt className="text-xs tracking-wide text-zinc-500 uppercase">Status</dt>
              <dd className="mt-1 text-zinc-200">{room.isActive ? 'Active' : 'Hidden'}</dd>
            </div>
            <div>
              <dt className="text-xs tracking-wide text-zinc-500 uppercase">Sort order</dt>
              <dd className="mt-1 text-zinc-200">{room.sortOrder}</dd>
            </div>
          </dl>
        </div>
      )}

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-white">
          Chat history {messages.length ? `(${messages.length})` : ''}
        </h3>
        {messages.length === 0 ? (
          <EmptyState title="No messages yet" hint="Messages sent in this room will show up here." />
        ) : (
          <div className="max-h-[28rem] space-y-2 overflow-y-auto rounded-2xl border border-white/10 p-3">
            {messages.map((m) => (
              <div key={m.id} className="rounded-xl border border-white/10 bg-white/[0.02] p-3 text-sm">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-medium text-zinc-200">
                      {m.user.name || m.user.email}
                      <span className="ml-2 text-xs font-normal text-zinc-500">
                        {new Date(m.createdAt).toLocaleString()}
                      </span>
                    </p>
                  </div>
                  {editing ? (
                    <div className="flex gap-2">
                      {editingMessageId === m.id ? null : (
                        <button
                          type="button"
                          className="text-xs text-zinc-300 hover:underline"
                          onClick={() => {
                            setEditingMessageId(m.id)
                            setDraftBody(m.body)
                          }}
                        >
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        className="text-xs text-red-400 hover:underline"
                        onClick={async () => {
                          if (!window.confirm('Delete this message?')) return
                          await adminApi(`/api/admin/chat-messages/${m.id}`, { method: 'DELETE' })
                          setMessages((list) => list.filter((x) => x.id !== m.id))
                          if (editingMessageId === m.id) setEditingMessageId(null)
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  ) : null}
                </div>
                {editing && editingMessageId === m.id ? (
                  <div className="mt-2 space-y-2">
                    <textarea
                      className={`${fieldClass} min-h-[72px]`}
                      value={draftBody}
                      onChange={(e) => setDraftBody(e.target.value)}
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="rounded-lg bg-white px-3 py-1 text-xs font-medium text-black"
                        onClick={async () => {
                          const body = draftBody.trim()
                          if (!body) return
                          const res = await adminApi<{ item: ChatMessageItem }>(
                            `/api/admin/chat-messages/${m.id}`,
                            {
                              method: 'PATCH',
                              body: JSON.stringify({ body }),
                            },
                          )
                          setMessages((list) =>
                            list.map((x) => (x.id === m.id ? { ...x, body: res.item.body } : x)),
                          )
                          setEditingMessageId(null)
                        }}
                      >
                        Save message
                      </button>
                      <button
                        type="button"
                        className="rounded-lg border border-white/20 px-3 py-1 text-xs"
                        onClick={() => setEditingMessageId(null)}
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className="mt-1 whitespace-pre-wrap text-zinc-300">{m.body}</p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </Panel>
  )
}

function AdminCastingEdit() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    role: '',
    project: '',
    demographics: '',
    location: '',
    date: '',
    closes: '',
    aboutRole: '',
    aboutProject: '',
    shootDates: '',
    isPublished: true,
  })
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (!id) return
    void adminApi<{ item: typeof form }>(`/api/admin/casting/${id}`)
      .then((d) => {
        setForm({
          role: d.item.role,
          project: d.item.project,
          demographics: d.item.demographics,
          location: d.item.location,
          date: d.item.date,
          closes: d.item.closes,
          aboutRole: d.item.aboutRole,
          aboutProject: d.item.aboutProject,
          shootDates: d.item.shootDates,
          isPublished: Boolean(d.item.isPublished),
        })
      })
      .catch(() => setMsg('Not found'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <p className="text-zinc-400">Loading…</p>

  return (
    <Panel
      title="Edit casting call"
      action={
        <Link to="/admin/casting" className="text-sm text-zinc-400 hover:text-white">
          ← Back to list
        </Link>
      }
    >
      <form
        className="grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault()
          try {
            await adminApi(`/api/admin/casting/${id}`, {
              method: 'PATCH',
              body: JSON.stringify(form),
            })
            navigate('/admin/casting')
          } catch (err) {
            setMsg(err instanceof Error ? err.message : 'Save failed')
          }
        }}
      >
        {(Object.keys(form) as Array<keyof typeof form>).map((key) =>
          key === 'isPublished' ? (
            <label key={key} className="flex items-center gap-2 self-end text-sm text-zinc-300 sm:col-span-2">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
              />
              Published
            </label>
          ) : (
            <label key={key} className="text-xs tracking-wide text-zinc-400 uppercase">
              {key}
              <input
                className={fieldClass}
                value={String(form[key])}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              />
            </label>
          ),
        )}
        <div className="sm:col-span-2 flex items-center gap-3">
          <PillButton type="submit" variant="solid">
            Save changes
          </PillButton>
          {msg ? <span className="text-sm text-zinc-400">{msg}</span> : null}
        </div>
      </form>
    </Panel>
  )
}

function AdminEventsEdit() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    location: '',
    time: '',
    entry: '',
    tags: '',
    description: '',
    status: 'UPCOMING',
    isPublished: true,
    imageUrl: '',
  })
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (!id) return
    void adminApi<{
      item: {
        title: string
        location: string
        time: string
        entry: string
        tags: string[] | string
        description: string
        status: string
        isPublished: boolean
        imageUrl?: string | null
      }
    }>(`/api/admin/events/${id}`)
      .then((d) => {
        const tags = Array.isArray(d.item.tags) ? d.item.tags.join(',') : String(d.item.tags ?? '')
        setForm({
          title: d.item.title,
          location: d.item.location,
          time: d.item.time,
          entry: d.item.entry,
          tags,
          description: d.item.description,
          status: d.item.status,
          isPublished: Boolean(d.item.isPublished),
          imageUrl: d.item.imageUrl ?? '',
        })
      })
      .catch(() => setMsg('Not found'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <p className="text-zinc-400">Loading…</p>

  return (
    <Panel
      title="Edit event"
      action={
        <Link to="/admin/events" className="text-sm text-zinc-400 hover:text-white">
          ← Back to list
        </Link>
      }
    >
      <form
        className="grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault()
          try {
            await adminApi(`/api/admin/events/${id}`, {
              method: 'PATCH',
              body: JSON.stringify({
                ...form,
                tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean),
              }),
            })
            navigate('/admin/events')
          } catch (err) {
            setMsg(err instanceof Error ? err.message : 'Save failed')
          }
        }}
      >
        {(Object.keys(form) as Array<keyof typeof form>)
          .filter((key) => key !== 'imageUrl')
          .map((key) =>
            key === 'isPublished' ? (
              <label key={key} className="flex items-center gap-2 self-end text-sm text-zinc-300 sm:col-span-2">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                />
                Published
              </label>
            ) : (
              <label
                key={key}
                className={`text-xs tracking-wide text-zinc-400 uppercase ${key === 'description' ? 'sm:col-span-2' : ''}`}
              >
                {key}
                <input
                  className={fieldClass}
                  value={String(form[key])}
                  onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
                />
              </label>
            ),
          )}
        <label className="text-xs tracking-wide text-zinc-400 uppercase sm:col-span-2">
          Event Highlight Image
          <input
            type="file"
            accept="image/*"
            className={`${fieldClass} file:mr-3`}
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              const fd = new FormData()
              fd.append('file', file)
              try {
                const data = await adminUpload<{ item: { url: string } }>('/api/admin/content/media', fd)
                setForm((f) => ({ ...f, imageUrl: data.item.url }))
              } catch (err) {
                alert(err instanceof Error ? err.message : 'Upload failed')
              }
            }}
          />
          {form.imageUrl && (
            <div className="mt-2 relative h-32 w-48 rounded-lg overflow-hidden border border-white/10 bg-zinc-950">
              <img
                src={mediaUrl(form.imageUrl) || ''}
                alt="Event preview"
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                className="absolute top-1 right-1 rounded-full bg-black/70 p-1 text-xs text-white hover:bg-black"
                onClick={() => setForm((f) => ({ ...f, imageUrl: '' }))}
              >
                ✕
              </button>
            </div>
          )}
        </label>
        <div className="sm:col-span-2 flex items-center gap-3">
          <PillButton type="submit" variant="solid">
            Save changes
          </PillButton>
          {msg ? <span className="text-sm text-zinc-400">{msg}</span> : null}
        </div>
      </form>
    </Panel>
  )
}

function AdminInternshipsEdit() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    location: '',
    closes: '',
    category: 'WRITING',
    compensation: '',
    employmentType: '',
    whatYouWillDo: '',
    whatYouBring: '',
    whoYouWorkWith: '',
    duration: '',
    isPublished: true,
  })
  const [loading, setLoading] = useState(true)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (!id) return
    void adminApi<{ item: typeof form }>(`/api/admin/internships/${id}`)
      .then((d) => {
        setForm({
          title: d.item.title,
          location: d.item.location,
          closes: d.item.closes,
          category: d.item.category,
          compensation: d.item.compensation,
          employmentType: d.item.employmentType,
          whatYouWillDo: d.item.whatYouWillDo,
          whatYouBring: d.item.whatYouBring,
          whoYouWorkWith: d.item.whoYouWorkWith,
          duration: d.item.duration,
          isPublished: Boolean(d.item.isPublished),
        })
      })
      .catch(() => setMsg('Not found'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) return <p className="text-zinc-400">Loading…</p>

  return (
    <Panel
      title="Edit internship"
      action={
        <Link to="/admin/internships" className="text-sm text-zinc-400 hover:text-white">
          ← Back to list
        </Link>
      }
    >
      <form
        className="grid gap-3 rounded-2xl border border-white/10 p-4 sm:grid-cols-2"
        onSubmit={async (e) => {
          e.preventDefault()
          try {
            await adminApi(`/api/admin/internships/${id}`, {
              method: 'PATCH',
              body: JSON.stringify(form),
            })
            navigate('/admin/internships')
          } catch (err) {
            setMsg(err instanceof Error ? err.message : 'Save failed')
          }
        }}
      >
        {(Object.keys(form) as Array<keyof typeof form>).map((key) =>
          key === 'isPublished' ? (
            <label key={key} className="flex items-center gap-2 self-end text-sm text-zinc-300 sm:col-span-2">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
              />
              Published
            </label>
          ) : (
            <label key={key} className="text-xs tracking-wide text-zinc-400 uppercase">
              {key}
              <input
                className={fieldClass}
                value={String(form[key])}
                onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
              />
            </label>
          ),
        )}
        <div className="sm:col-span-2 flex items-center gap-3">
          <PillButton type="submit" variant="solid">
            Save changes
          </PillButton>
          {msg ? <span className="text-sm text-zinc-400">{msg}</span> : null}
        </div>
      </form>
    </Panel>
  )
}

function AdminUsers() {
  type Member = {
    id: string
    name: string
    email: string
    phone: string
    role: string
    location: string
    bio?: string
    portfolioUrl?: string | null
    resumeUrl?: string | null
    avatarUrl: string | null
    isBanned: boolean
    submissions: number
    castingApplications?: number
    internshipApplications?: number
    isFeatured: boolean
    featuredId: string | null
    createdAt: string
  }

  type UserFullDetails = Member & {
    accountType: string
    reportsReceivedCount: number
    chatRooms: Array<{ id: string; name: string; description: string | null; isActive: boolean }>
    submissions: Array<{
      id: string
      type: 'SCRIPT' | 'PROJECT'
      title: string
      genre: string
      synopsis?: string | null
      logline?: string | null
      scriptUrl?: string | null
      videoUrl?: string | null
      status: string
      createdAt: string
    }>
    castingApplications: Array<{
      id: string
      castingId: string
      name: string
      reason?: string | null
      languages?: string | null
      selfTapeUrl?: string | null
      status: string
      createdAt: string
      casting: { project: string; role: string; location: string }
    }>
    internshipApplications: Array<{
      id: string
      internshipId: string
      name: string
      roleInterested: string
      reason?: string | null
      portfolioUrl?: string | null
      resumeUrl?: string | null
      status: string
      createdAt: string
      internship: { title: string; location: string; category: string }
    }>
  }

  const [items, setItems] = useState<Member[]>([])
  const [search, setSearch] = useState('')
  const [selectedUserId, setSelectedUserId] = useState<string | null>(null)
  const [userDetails, setUserDetails] = useState<UserFullDetails | null>(null)
  const [loadingUser, setLoadingUser] = useState(false)
  const [userTab, setUserTab] = useState<'submissions' | 'casting' | 'internships' | 'rooms'>('submissions')

  const load = () =>
    void adminApi<{ items: Member[] }>('/api/admin/users').then((d) => setItems(d.items))

  useEffect(() => {
    load()
  }, [])

  // Load selected user full details
  useEffect(() => {
    if (!selectedUserId) {
      setUserDetails(null)
      return
    }
    setLoadingUser(true)
    void adminApi<{ user: UserFullDetails }>(`/api/admin/users/${selectedUserId}`)
      .then((d) => setUserDetails(d.user))
      .catch((err) => {
        alert(err instanceof Error ? err.message : 'Failed to load user dossier')
        setSelectedUserId(null)
      })
      .finally(() => setLoadingUser(false))
  }, [selectedUserId])

  const filtered = items.filter((u) => {
    const q = search.toLowerCase().trim()
    if (!q) return true
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.phone?.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q) ||
      u.location.toLowerCase().includes(q)
    )
  })

  return (
    <Panel
      title="Creators & User Management"
      description="Registered users are creators. Click any user to view their complete dossier including resume, portfolio, chat rooms, and submissions history."
    >
      {/* Search and Stats bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-2">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users by name, email, phone, role…"
            className={`${fieldClass} mt-0 pl-9`}
          />
        </div>
        <span className="text-xs font-semibold text-zinc-400">
          Showing {filtered.length} of {items.length} registered members
        </span>
      </div>

      {items.length === 0 ? (
        <EmptyState title="No members yet" hint="People appear here after they register or submit work." />
      ) : filtered.length === 0 ? (
        <EmptyState title="No users matched your search" hint="Try adjusting your search keyword." />
      ) : (
        <div className="space-y-3">
          {filtered.map((user) => (
            <div
              key={user.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-zinc-900/40 p-4 text-sm transition hover:border-white/20 hover:bg-zinc-900/70"
            >
              <button
                type="button"
                onClick={() => setSelectedUserId(user.id)}
                className="flex flex-1 items-center gap-3.5 text-left cursor-pointer min-w-[240px]"
              >
                {user.avatarUrl ? (
                  <img
                    src={mediaUrl(user.avatarUrl) ?? ''}
                    alt=""
                    className="size-12 rounded-full object-cover border border-white/10"
                  />
                ) : (
                  <div className="flex size-12 items-center justify-center rounded-full border border-white/10 bg-zinc-800 text-base font-bold text-white/50">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-semibold text-white hover:text-red-400 transition">{user.name}</p>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold text-zinc-300">
                      {user.role}
                    </span>
                    {user.isFeatured && (
                      <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                        Featured
                      </span>
                    )}
                    {user.isBanned && (
                      <span className="rounded-full bg-red-500/15 border border-red-500/30 px-2 py-0.5 text-[10px] font-semibold text-red-400">
                        BANNED
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {user.email} · {user.phone} · {user.location}
                  </p>
                  <div className="flex items-center gap-3 text-[11px] text-zinc-500 mt-1">
                    <span>{user.submissions} submission(s)</span>
                    {user.resumeUrl && <span className="text-emerald-400 font-medium">· Has Resume</span>}
                    {user.portfolioUrl && <span className="text-sky-400 font-medium">· Has Portfolio</span>}
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedUserId(user.id)}
                  className="rounded-full bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition cursor-pointer"
                >
                  View Details
                </button>

                {user.isFeatured && user.featuredId ? (
                  <button
                    type="button"
                    className="rounded-full border border-white/20 px-3 py-1.5 text-xs text-zinc-300 hover:bg-white/10 cursor-pointer"
                    onClick={async () => {
                      await adminApi(`/api/admin/content/creators/${user.featuredId}`, {
                        method: 'DELETE',
                      })
                      load()
                    }}
                  >
                    Unfeature
                  </button>
                ) : (
                  <button
                    type="button"
                    className="rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                    disabled={user.isBanned}
                    onClick={async () => {
                      await adminApi('/api/admin/content/creators', {
                        method: 'POST',
                        body: JSON.stringify({ userId: user.id }),
                      })
                      load()
                    }}
                  >
                    Feature
                  </button>
                )}

                <button
                  type="button"
                  className={`rounded-full border px-3 py-1.5 text-xs cursor-pointer ${
                    user.isBanned
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20'
                      : 'border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/20'
                  }`}
                  onClick={async () => {
                    await adminApi(`/api/admin/users/${user.id}/ban`, {
                      method: 'PATCH',
                      body: JSON.stringify({ isBanned: !user.isBanned }),
                    })
                    load()
                  }}
                >
                  {user.isBanned ? 'Unban' : 'Ban'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Complete User Details / Dossier Modal */}
      {selectedUserId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
          <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-white/20 bg-zinc-950 p-6 sm:p-8 shadow-2xl">
            <button
              type="button"
              onClick={() => setSelectedUserId(null)}
              className="absolute right-5 top-5 rounded-full border border-white/10 bg-white/5 p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>

            {loadingUser ? (
              <div className="py-20 text-center text-sm text-zinc-400">Loading complete user profile & dossier…</div>
            ) : userDetails ? (
              <div className="space-y-6">
                {/* Header profile card */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 border-b border-white/10 pb-6 text-center sm:text-left">
                  {userDetails.avatarUrl ? (
                    <img
                      src={mediaUrl(userDetails.avatarUrl) ?? ''}
                      alt=""
                      className="size-24 rounded-full object-cover border-2 border-red-500/40 shadow-xl"
                    />
                  ) : (
                    <div className="flex size-24 items-center justify-center rounded-full border-2 border-white/20 bg-zinc-800 text-3xl font-bold text-white/40">
                      {userDetails.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                      <h2 className="text-2xl font-bold text-white">{userDetails.name}</h2>
                      <span className="rounded-full bg-red-500/15 border border-red-500/30 px-3 py-0.5 text-xs font-semibold text-red-300">
                        {userDetails.role}
                      </span>
                      {userDetails.isFeatured && (
                        <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-xs font-semibold text-amber-300">
                          Featured on Site
                        </span>
                      )}
                      {userDetails.isBanned && (
                        <span className="rounded-full bg-red-500/20 border border-red-500/40 px-2.5 py-0.5 text-xs font-semibold text-red-400">
                          ACCOUNT BANNED
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-zinc-400">
                      Member ID: {userDetails.id} · Joined on {new Date(userDetails.createdAt).toLocaleDateString()}
                    </p>

                    <div className="mt-3 grid gap-2 sm:grid-cols-3 text-xs">
                      <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-2.5">
                        <span className="text-zinc-500 font-semibold uppercase text-[10px] block">Email</span>
                        <span className="text-white font-medium truncate block">{userDetails.email}</span>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-2.5">
                        <span className="text-zinc-500 font-semibold uppercase text-[10px] block">Phone</span>
                        <span className="text-white font-medium truncate block">{userDetails.phone || '—'}</span>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-zinc-900/60 p-2.5">
                        <span className="text-zinc-500 font-semibold uppercase text-[10px] block">Location</span>
                        <span className="text-white font-medium truncate block">{userDetails.location || '—'}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bio & Documents Row */}
                <div className="grid gap-4 sm:grid-cols-12">
                  <div className="rounded-2xl border border-white/10 bg-zinc-900/50 p-4 sm:col-span-6">
                    <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">Bio</span>
                    <p className="mt-2 text-xs leading-relaxed text-zinc-300 whitespace-pre-line">
                      {userDetails.bio || 'No bio submitted.'}
                    </p>
                  </div>

                  <div className="space-y-2.5 sm:col-span-6">
                    <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                      Documents & Links
                    </span>

                    {userDetails.resumeUrl ? (
                      <a
                        href={mediaUrl(userDetails.resumeUrl) ?? '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-300 hover:bg-emerald-500/20 transition"
                      >
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          <span className="text-xs font-semibold">View Resume / CV (PDF)</span>
                        </div>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-zinc-500">
                        <FileText className="h-4 w-4" />
                        <span>No resume uploaded</span>
                      </div>
                    )}

                    {userDetails.portfolioUrl ? (
                      <a
                        href={userDetails.portfolioUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between rounded-xl border border-sky-500/30 bg-sky-500/10 p-3 text-sky-300 hover:bg-sky-500/20 transition"
                      >
                        <div className="flex items-center gap-2">
                          <Globe className="h-4 w-4" />
                          <span className="text-xs font-semibold">Open Portfolio Website</span>
                        </div>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-zinc-500">
                        <Globe className="h-4 w-4" />
                        <span>No portfolio link</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Tab Navigation for History */}
                <div className="border-t border-white/10 pt-4">
                  <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
                    <button
                      type="button"
                      onClick={() => setUserTab('submissions')}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        userTab === 'submissions'
                          ? 'bg-emerald-500/20 border border-emerald-500/40 text-emerald-300'
                          : 'bg-white/5 border border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      Submissions ({userDetails.submissions?.length || 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserTab('casting')}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        userTab === 'casting'
                          ? 'bg-rose-500/20 border border-rose-500/40 text-rose-300'
                          : 'bg-white/5 border border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      Casting Auditions ({userDetails.castingApplications?.length || 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserTab('internships')}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        userTab === 'internships'
                          ? 'bg-sky-500/20 border border-sky-500/40 text-sky-300'
                          : 'bg-white/5 border border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      Internship Apps ({userDetails.internshipApplications?.length || 0})
                    </button>
                    <button
                      type="button"
                      onClick={() => setUserTab('rooms')}
                      className={`rounded-full px-4 py-1.5 text-xs font-semibold transition cursor-pointer ${
                        userTab === 'rooms'
                          ? 'bg-amber-500/20 border border-amber-500/40 text-amber-300'
                          : 'bg-white/5 border border-white/10 text-zinc-400 hover:text-white'
                      }`}
                    >
                      Chat Rooms ({userDetails.chatRooms?.length || 0})
                    </button>
                  </div>

                  {/* Tab Content */}
                  <div className="mt-4 max-h-60 overflow-y-auto pr-1">
                    {userTab === 'submissions' && (
                      <div className="space-y-2.5">
                        {!userDetails.submissions?.length ? (
                          <p className="py-4 text-center text-xs text-zinc-500">No script or film project submissions found.</p>
                        ) : (
                          userDetails.submissions.map((sub) => (
                            <div
                              key={sub.id}
                              className="rounded-xl border border-white/10 bg-zinc-900/40 p-3 text-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-white">
                                  {sub.type === 'SCRIPT' ? '📜 Script' : '🎬 Project'}: “{sub.title}”
                                </span>
                                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                                  {sub.status}
                                </span>
                              </div>
                              <p className="text-zinc-400 mt-1">Genre: {sub.genre}</p>
                              {sub.logline && <p className="text-zinc-300 mt-1 italic">“{sub.logline}”</p>}
                              <div className="mt-2 flex gap-3">
                                {sub.scriptUrl && (
                                  <a
                                    href={mediaUrl(sub.scriptUrl) ?? '#'}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-red-400 hover:underline flex items-center gap-1"
                                  >
                                    <FileText className="h-3 w-3" /> View Script PDF
                                  </a>
                                )}
                                {sub.videoUrl && (
                                  <a
                                    href={sub.videoUrl}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="text-sky-400 hover:underline flex items-center gap-1"
                                  >
                                    <FileVideo className="h-3 w-3" /> Watch Video
                                  </a>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {userTab === 'casting' && (
                      <div className="space-y-2.5">
                        {!userDetails.castingApplications?.length ? (
                          <p className="py-4 text-center text-xs text-zinc-500">No casting applications found.</p>
                        ) : (
                          userDetails.castingApplications.map((app) => (
                            <div
                              key={app.id}
                              className="rounded-xl border border-white/10 bg-zinc-900/40 p-3 text-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-white">
                                  {app.casting?.project} — {app.casting?.role}
                                </span>
                                <span className="rounded-full bg-rose-500/15 px-2 py-0.5 text-[10px] font-semibold text-rose-300">
                                  {app.status}
                                </span>
                              </div>
                              {app.reason && <p className="text-zinc-400 mt-1">{app.reason}</p>}
                              {app.selfTapeUrl && (
                                <a
                                  href={app.selfTapeUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="mt-2 text-rose-400 hover:underline flex items-center gap-1 font-medium"
                                >
                                  <FileVideo className="h-3 w-3" /> Play Audition Self-Tape
                                </a>
                              )}
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {userTab === 'internships' && (
                      <div className="space-y-2.5">
                        {!userDetails.internshipApplications?.length ? (
                          <p className="py-4 text-center text-xs text-zinc-500">No internship applications found.</p>
                        ) : (
                          userDetails.internshipApplications.map((intern) => (
                            <div
                              key={intern.id}
                              className="rounded-xl border border-white/10 bg-zinc-900/40 p-3 text-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-white">
                                  {intern.internship?.title} ({intern.roleInterested})
                                </span>
                                <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold text-sky-300">
                                  {intern.status}
                                </span>
                              </div>
                              {intern.reason && <p className="text-zinc-400 mt-1">{intern.reason}</p>}
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {userTab === 'rooms' && (
                      <div className="space-y-2.5">
                        {!userDetails.chatRooms?.length ? (
                          <p className="py-4 text-center text-xs text-zinc-500">Not active in specific sub-rooms yet.</p>
                        ) : (
                          userDetails.chatRooms.map((room) => (
                            <div
                              key={room.id}
                              className="flex items-center justify-between rounded-xl border border-white/10 bg-zinc-900/40 p-3 text-xs"
                            >
                              <div>
                                <p className="font-semibold text-white">{room.name}</p>
                                {room.description && <p className="text-zinc-400 text-[11px]">{room.description}</p>}
                              </div>
                              <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-zinc-300">
                                Active Circle
                              </span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
                  <div className="flex items-center gap-2">
                    {userDetails.isFeatured && userDetails.featuredId ? (
                      <button
                        type="button"
                        className="rounded-full border border-white/20 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-white/10 cursor-pointer"
                        onClick={async () => {
                          await adminApi(`/api/admin/content/creators/${userDetails.featuredId}`, {
                            method: 'DELETE',
                          })
                          setUserDetails({ ...userDetails, isFeatured: false, featuredId: null })
                          load()
                        }}
                      >
                        Unfeature on Site
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="rounded-full border border-amber-500/40 bg-amber-500/15 px-4 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                        disabled={userDetails.isBanned}
                        onClick={async () => {
                          await adminApi('/api/admin/content/creators', {
                            method: 'POST',
                            body: JSON.stringify({ userId: userDetails.id }),
                          })
                          setUserDetails({ ...userDetails, isFeatured: true })
                          load()
                        }}
                      >
                        Feature on Site
                      </button>
                    )}

                    <button
                      type="button"
                      className={`rounded-full border px-4 py-2 text-xs font-semibold cursor-pointer ${
                        userDetails.isBanned
                          ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25'
                          : 'border-red-500/40 bg-red-500/15 text-red-300 hover:bg-red-500/25'
                      }`}
                      onClick={async () => {
                        await adminApi(`/api/admin/users/${userDetails.id}/ban`, {
                          method: 'PATCH',
                          body: JSON.stringify({ isBanned: !userDetails.isBanned }),
                        })
                        setUserDetails({ ...userDetails, isBanned: !userDetails.isBanned })
                        load()
                      }}
                    >
                      {userDetails.isBanned ? 'Unban Account' : 'Ban Account'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedUserId(null)}
                    className="rounded-full border border-white/20 px-6 py-2 text-xs font-semibold text-white hover:bg-white/10 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <p className="py-10 text-center text-sm text-zinc-500">User details not found.</p>
            )}
          </div>
        </div>
      )}
    </Panel>
  )
}


function AdminAdmins() {
  type AdminUser = {
    id: string
    name: string
    email: string
    phone: string
    location: string
    createdAt: string
  }

  const { user: currentUser } = useAuth()
  const [items, setItems] = useState<AdminUser[]>([])
  const [loading, setLoading] = useState(false)
  const [msg, setMsg] = useState('')

  // Form states
  const [editingId, setEditingId] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '+91 0000000000',
    location: 'Chennai',
  })

  const load = async () => {
    setLoading(true)
    try {
      const data = await adminApi<{ items: AdminUser[] }>('/api/admin/admins')
      setItems(data.items)
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Failed to load')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  const startCreate = () => {
    setForm({
      name: '',
      email: '',
      password: '',
      phone: '+91 0000000000',
      location: 'Chennai',
    })
    setEditingId(null)
    setShowCreate(true)
    setMsg('')
  }

  const startEdit = (admin: AdminUser) => {
    setForm({
      name: admin.name,
      email: admin.email,
      password: '', // leave empty if not changing
      phone: admin.phone,
      location: admin.location,
    })
    setEditingId(admin.id)
    setShowCreate(false)
    setMsg('')
  }

  const cancelForm = () => {
    setShowCreate(false)
    setEditingId(null)
    setMsg('')
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setMsg('')
    try {
      if (editingId) {
        // Edit flow
        const payload: any = { ...form }
        if (!payload.password) delete payload.password // don't send empty password
        await adminApi(`/api/admin/admins/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        })
      } else {
        // Create flow
        if (!form.password) {
          setMsg('Password is required for new administrator')
          return
        }
        await adminApi('/api/admin/admins', {
          method: 'POST',
          body: JSON.stringify(form),
        })
      }
      cancelForm()
      load()
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Save failed')
    }
  }

  const onDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this administrator?')) return
    setMsg('')
    try {
      await adminApi(`/api/admin/admins/${id}`, { method: 'DELETE' })
      load()
    } catch (err) {
      setMsg(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  return (
    <Panel
      title="Administrators"
      description="Manage platform administrators. Create new admins or edit existing ones. You cannot delete yourself."
      action={
        !showCreate && !editingId ? (
          <PillButton type="button" variant="solid" onClick={startCreate}>
            + Add Administrator
          </PillButton>
        ) : null
      }
    >
      {msg && <p className="mb-4 text-sm text-red-400">{msg}</p>}

      {(showCreate || editingId) && (
        <form
          className="mb-6 grid gap-4 rounded-2xl border border-white/10 p-6 bg-zinc-900/60 sm:grid-cols-2"
          onSubmit={onSubmit}
        >
          <h3 className="text-lg font-medium text-white sm:col-span-2">
            {editingId ? 'Edit Administrator' : 'Create New Administrator'}
          </h3>

          <label className="text-xs tracking-wide text-zinc-400 uppercase">
            Name
            <input
              required
              className={fieldClass}
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            />
          </label>

          <label className="text-xs tracking-wide text-zinc-400 uppercase">
            Email
            <input
              required
              type="email"
              className={fieldClass}
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            />
          </label>

          <label className="text-xs tracking-wide text-zinc-400 uppercase">
            Password {editingId && '(Leave blank to keep current)'}
            <input
              required={!editingId}
              type="password"
              className={fieldClass}
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            />
          </label>

          <label className="text-xs tracking-wide text-zinc-400 uppercase">
            Phone
            <input
              className={fieldClass}
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
          </label>

          <label className="text-xs tracking-wide text-zinc-400 uppercase sm:col-span-2">
            Location
            <input
              className={fieldClass}
              value={form.location}
              onChange={(e) => setForm((f) => ({ ...f, location: e.target.value }))}
            />
          </label>

          <div className="sm:col-span-2 flex items-center gap-3">
            <PillButton type="submit" variant="solid">
              {editingId ? 'Save Changes' : 'Create Admin'}
            </PillButton>
            <PillButton type="button" variant="outline" onClick={cancelForm}>
              Cancel
            </PillButton>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-zinc-400">Loading administrators…</p>
      ) : items.length === 0 ? (
        <EmptyState title="No administrators found" hint="Use the Add button to register other admin users." />
      ) : (
        <div className="space-y-3">
          {items.map((admin) => {
            const isMe = admin.id === currentUser?.id
            return (
              <div
                key={admin.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 p-4 text-sm"
              >
                <div>
                  <p className="font-medium text-white">
                    {admin.name} {isMe ? '(You)' : ''}
                  </p>
                  <p className="text-zinc-400">
                    {admin.email} · {admin.phone} · {admin.location}
                  </p>
                  <p className="text-xs text-zinc-500 mt-1">
                    Created: {new Date(admin.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="rounded-full border border-white/20 px-3 py-1 text-xs hover:bg-white/10"
                    onClick={() => startEdit(admin)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="rounded-full border border-red-500/30 px-3 py-1 text-xs text-red-400 hover:bg-red-500/10 disabled:opacity-40 disabled:hover:bg-transparent"
                    disabled={isMe}
                    onClick={() => void onDelete(admin.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Panel>
  )
}

function AdminTable({
  rows,
  columns,
  onDelete,
  editPath,
}: {
  rows: Array<Record<string, unknown>>
  columns: string[]
  onDelete: (id: string) => Promise<void>
  editPath?: (id: string) => string
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-white/10">
      <table className="min-w-full text-left text-sm">
        <thead className="bg-white/5 text-xs tracking-wide text-zinc-400 uppercase">
          <tr>
            {columns.map((c) => (
              <th key={c} className="px-3 py-3">
                {c}
              </th>
            ))}
            <th className="px-3 py-3">actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={String(row.id)} className="border-t border-white/10">
              {columns.map((c) => (
                <td key={c} className="px-3 py-3">
                  {String(row[c] ?? '')}
                </td>
              ))}
              <td className="space-x-3 px-3 py-3">
                {editPath ? (
                  <Link to={editPath(String(row.id))} className="text-zinc-200 hover:underline">
                    Edit
                  </Link>
                ) : null}
                <button type="button" className="text-red-400" onClick={() => void onDelete(String(row.id))}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function AdminApp() {
  return (
    <Routes>
      <Route path="login" element={<AdminLoginPage />} />
      <Route
        element={
          <RequireAdmin>
            <AdminShell />
          </RequireAdmin>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="heroes" element={<AdminHeroes />} />
        <Route path="creators" element={<AdminCreators />} />
        <Route path="instagram" element={<AdminInstagram />} />
        <Route path="seo" element={<AdminSeo />} />
        <Route path="media" element={<AdminMedia />} />
        <Route path="casting" element={<AdminCasting />} />
        <Route path="casting/:id/edit" element={<AdminCastingEdit />} />
        <Route path="events" element={<AdminEvents />} />
        <Route path="events/:id/edit" element={<AdminEventsEdit />} />
        <Route path="internships" element={<AdminInternships />} />
        <Route path="internships/:id/edit" element={<AdminInternshipsEdit />} />
        <Route path="submissions" element={<AdminSubmissions />} />
        <Route path="submissions/:id" element={<AdminSubmissionDetail />} />
        <Route path="applications" element={<Navigate to="/admin/submissions" replace />} />
        <Route path="applications/casting/:id" element={<AdminCastingApplicationDetail />} />
        <Route path="applications/internship/:id" element={<AdminInternshipApplicationDetail />} />
        <Route path="chat" element={<AdminChat />} />
        <Route path="chat/:id" element={<AdminChatRoom />} />
        <Route path="chat/:id/edit" element={<AdminChatRoom />} />
        <Route path="chat-reports" element={<AdminChatReports />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="admins" element={<AdminAdmins />} />
      </Route>
    </Routes>
  )
}
