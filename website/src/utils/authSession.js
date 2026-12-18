const ACCOUNTS_STORAGE_KEY = 'noortrack_accounts_v1'
const SESSION_STORAGE_KEY = 'noortrack_session_v1'
const REMEMBERED_EMAIL_KEY = 'noortrack_remembered_email_v1'

export function saveRememberedEmail(email, rememberMe) {
  try {
    if (rememberMe && email) {
      localStorage.setItem(REMEMBERED_EMAIL_KEY, email.trim().toLowerCase())
    } else {
      localStorage.removeItem(REMEMBERED_EMAIL_KEY)
    }
  } catch {
    // ignore storage errors
  }
}

export function loadRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBERED_EMAIL_KEY) || ''
  } catch {
    return ''
  }
}

export function hashPassword(password) {
  let hash = 2166136261
  for (let i = 0; i < password.length; i += 1) {
    hash ^= password.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return `nt_${(hash >>> 0).toString(16)}_${password.length}`
}

export function loadAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // ignore storage errors
  }
  return []
}

export function saveAccounts(accounts) {
  try {
    localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts))
  } catch {
    // ignore storage errors
  }
}

export function saveSession(session, rememberMe) {
  const payload = JSON.stringify({
    name: session.name,
    email: session.email,
    remembered: Boolean(rememberMe),
    createdAt: Date.now(),
  })
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY)
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
    if (rememberMe) {
      localStorage.setItem(SESSION_STORAGE_KEY, payload)
    } else {
      sessionStorage.setItem(SESSION_STORAGE_KEY, payload)
    }
  } catch {
    // ignore storage errors
  }
}

export function loadSession() {
  try {
    const persistent = localStorage.getItem(SESSION_STORAGE_KEY)
    if (persistent) return JSON.parse(persistent)
    const temp = sessionStorage.getItem(SESSION_STORAGE_KEY)
    if (temp) return JSON.parse(temp)
  } catch {
    // ignore storage errors
  }
  return null
}

export function clearSession() {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY)
    sessionStorage.removeItem(SESSION_STORAGE_KEY)
  } catch {
    // ignore storage errors
  }
}
