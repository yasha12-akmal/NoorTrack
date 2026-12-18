import { useState } from 'react'
import { BrandLogo, CheckIcon } from '../components/Icons'

const PROFILE_STORAGE_KEY = 'noortrack_profile_v1'

export function deriveNameFromEmail(email = '') {
  const localPart = email.split('@')[0]?.trim() || ''
  if (!localPart) return ''
  return localPart.charAt(0).toUpperCase() + localPart.slice(1)
}

const DEFAULT_PROFILE = {
  name: '',
  email: '',
  mercyDays: true,
  timeFormat: '12h',
  calculationMethod: 'ISNA',
}

export function loadProfile(fallbackName = '', fallbackEmail = '') {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      const resolvedEmail = parsed.email || fallbackEmail || ''
      const resolvedName =
        parsed.name || fallbackName || deriveNameFromEmail(resolvedEmail)
      return {
        ...DEFAULT_PROFILE,
        ...parsed,
        name: resolvedName,
        email: resolvedEmail,
      }
    }
  } catch {
    // ignore storage errors
  }
  const resolvedEmail = fallbackEmail || ''
  return {
    ...DEFAULT_PROFILE,
    name: fallbackName || deriveNameFromEmail(resolvedEmail),
    email: resolvedEmail,
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
  } catch {
    // ignore storage errors
  }
}

export default function ProfilePage({
  userName = '',
  userEmail = '',
  onOpenDashboard,
  onOpenReminders,
  onLogout,
  onProfileUpdate,
}) {
  const [profile, setProfile] = useState(() => loadProfile(userName, userEmail))
  const [savedNotice, setSavedNotice] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    const cleaned = {
      ...profile,
      name: profile.name.trim() || DEFAULT_PROFILE.name,
      email: profile.email.trim() || DEFAULT_PROFILE.email,
    }
    setProfile(cleaned)
    saveProfile(cleaned)
    if (onProfileUpdate) {
      onProfileUpdate(cleaned.name, cleaned.email)
    }
    setSavedNotice('Profile and preferences saved.')
  }

  return (
    <div className="prayer-page">
      <main className="prayer-main">
        <div className="container prayer-container">
          <div className="prayer-header">
            <div>
              <h1 className="prayer-title">Profile &amp; Settings</h1>
              <p className="prayer-subtitle">
                Manage your account details and daily tracker preferences.
              </p>
            </div>
          </div>

          {savedNotice && (
            <div className="auth-success" role="status" aria-live="polite">
              <span className="auth-success__icon">
                <CheckIcon size={15} />
              </span>
              <p className="auth-success__text">{savedNotice}</p>
            </div>
          )}

          <form className="dash-card profile-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="profile-name" className="form-label">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                className="form-input"
                value={profile.name}
                onChange={(e) => {
                  setProfile((p) => ({ ...p, name: e.target.value }))
                  setSavedNotice('')
                }}
              />
            </div>

            <div className="form-field">
              <label htmlFor="profile-email" className="form-label">
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                className="form-input"
                value={profile.email}
                onChange={(e) => {
                  setProfile((p) => ({ ...p, email: e.target.value }))
                  setSavedNotice('')
                }}
              />
            </div>

            <div className="profile-prefs-grid">
              <div className="form-field">
                <label htmlFor="profile-time-format" className="form-label">
                  Time Format
                </label>
                <select
                  id="profile-time-format"
                  className="form-input habit-select"
                  value={profile.timeFormat}
                  onChange={(e) => {
                    setProfile((p) => ({ ...p, timeFormat: e.target.value }))
                    setSavedNotice('')
                  }}
                >
                  <option value="12h">12-Hour (AM/PM)</option>
                  <option value="24h">24-Hour</option>
                </select>
              </div>

              <div className="form-field">
                <label htmlFor="profile-calc" className="form-label">
                  Calculation Method
                </label>
                <select
                  id="profile-calc"
                  className="form-input habit-select"
                  value={profile.calculationMethod}
                  onChange={(e) => {
                    setProfile((p) => ({ ...p, calculationMethod: e.target.value }))
                    setSavedNotice('')
                  }}
                >
                  <option value="ISNA">ISNA (North America)</option>
                  <option value="Karachi">Karachi (University of Islamic Sciences)</option>
                  <option value="MWL">Muslim World League</option>
                  <option value="UmmAlQura">Umm Al-Qura</option>
                </select>
              </div>
            </div>

            <div className="reminder-row" style={{ marginTop: '4px' }}>
              <div>
                <div className="prayer-row__name">Mercy-Day Streak Protection</div>
                <div className="prayer-row__time">
                  Preserve streaks during travel, illness, or rest days
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={profile.mercyDays}
                aria-label="Toggle Mercy-Day streak protection"
                className={`switch-btn ${profile.mercyDays ? 'is-on' : ''}`}
                onClick={() => {
                  setProfile((p) => ({ ...p, mercyDays: !p.mercyDays }))
                  setSavedNotice('')
                }}
              >
                <span className="switch-thumb" />
              </button>
            </div>

            <div className="profile-actions">
              <button type="submit" className="btn btn--primary">
                Save Changes
              </button>
              <button
                type="button"
                className="btn btn--secondary habit-delete-btn"
                onClick={() => onLogout()}
              >
                Logout
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
