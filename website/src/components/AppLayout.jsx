import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { BrandLogo, CloseIcon, MenuIcon } from './Icons'

const SIDEBAR_LINKS = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/prayer-tracker', label: 'Daily Prayer Tracker' },
  { path: '/prayer-history', label: 'Prayer History' },
  { path: '/habits', label: 'Habit Tracker' },
  { path: '/streaks', label: 'Streaks & Badges' },
  { path: '/reminders', label: 'Reminders' },
  { path: '/calendar', label: 'Calendar' },
  { path: '/profile', label: 'Profile & Settings' },
]

export default function AppLayout({ userName = '', onLogout, children }) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const displayName = userName?.trim() || 'Member'
  const initial = displayName.charAt(0).toUpperCase()

  const handleNavClick = (path) => {
    setMobileOpen(false)
    navigate(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleLogoutClick = () => {
    setMobileOpen(false)
    if (onLogout) {
      onLogout()
    } else {
      navigate('/')
    }
  }

  return (
    <div className="app-shell">
      {/* Mobile Menu Trigger */}
      <div className="app-mobile-bar">
        <button
          type="button"
          className="app-mobile-toggle"
          aria-label={mobileOpen ? 'Close sidebar menu' : 'Open sidebar menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
          <span>Menu</span>
        </button>
      </div>

      {mobileOpen && (
        <div
          className="app-sidebar-backdrop"
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Shared Left Sidebar */}
      <aside className={`app-sidebar ${mobileOpen ? 'is-open' : ''}`} aria-label="App Navigation">
        <div className="app-sidebar__top">
          <a
            href="/dashboard"
            className="app-sidebar__brand"
            onClick={(e) => {
              e.preventDefault()
              handleNavClick('/dashboard')
            }}
          >
            <span className="brand__mark">
              <BrandLogo size={20} />
            </span>
            <span className="brand__text">
              <span className="brand__name">NoorTrack</span>
              <span className="brand__tag">Daily Rhythm</span>
            </span>
          </a>

          <nav aria-label="Sidebar Links">
            <ul className="app-sidebar__nav">
              {SIDEBAR_LINKS.map((item) => {
                const isActive = location.pathname === item.path
                return (
                  <li key={item.path}>
                    <button
                      type="button"
                      className={`app-sidebar__link ${isActive ? 'is-active' : ''}`}
                      onClick={() => handleNavClick(item.path)}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className="app-sidebar__dot" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </nav>
        </div>

        <div className="app-sidebar__bottom">
          <div className="app-sidebar__divider" />
          <div className="app-sidebar__user">
            <span className="app-sidebar__avatar" aria-hidden="true">
              {initial}
            </span>
            <div className="app-sidebar__user-info">
              <div className="app-sidebar__user-name">{displayName}</div>
              <div className="app-sidebar__user-role">Active Member</div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn--secondary btn--sm app-sidebar__logout"
            onClick={handleLogoutClick}
          >
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Page Content */}
      <div className="app-content">{children}</div>
    </div>
  )
}
