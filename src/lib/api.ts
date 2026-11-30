const API_BASE = ''

export type AuthUser = {
  id: string
  email: string
  name: string
  phone: string
  role: string
  location: string
  bio: string
  portfolioUrl: string | null
  resumeUrl: string | null
  avatarUrl: string | null
  accountType: 'USER' | 'ADMIN' | 'DEV_ADMIN'
  createdAt: string
}

function authHeader(token?: string | null): Record<string, string> {
  const t = token ?? localStorage.getItem('kc_token')
  return t ? { Authorization: `Bearer ${t}` } : {}
}

export async function api<T>(
  path: string,
  options: RequestInit & { token?: string | null } = {},
): Promise<T> {
  const { token, headers, ...rest } = options
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      ...authHeader(token),
      ...(headers as Record<string, string> | undefined),
    },
  })

  const contentType = res.headers.get('content-type') ?? ''
  if (!contentType.includes('application/json')) {
    throw new Error('API returned non-JSON response')
  }

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message =
      typeof data.error === 'string'
        ? data.error
        : data.error
          ? JSON.stringify(data.error)
          : 'Request failed'
    throw new Error(message)
  }
  return data as T
}

export function mediaUrl(path?: string | null) {
  if (!path) return null
  if (path.startsWith('http')) return path
  return path
}
