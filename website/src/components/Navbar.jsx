import { useState } from 'react'
import { BrandLogo, CloseIcon, MenuIcon } from './Icons'

export default function Navbar({ onNavigateHome, onOpenAuth, activeAuthMode = null }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogoClick = (event) => {
    event.preventDefault()
    setMobileMenuOpen(false)
    onNavigateHome()
  }

  const handleSectionClick = (sectionId) => {
    setMobileMenuOpen(false)
    onNavigateHome(sectionId)
  }

  const handleAuthClick = (mode) => {
    setMobileMenuOpen(false)
    onOpenAuth(mode)
  }

  return (
    <>
      <header className="navbar">
        <div className="container navbar__inner">
          <a
            href="#top"
            className="brand"
            aria-label="NoorTrack Home"
            onClick={handleLogoClick}
          >
            <span className="brand__mark">
              <BrandLogo size={20} />
            </span>
            <span className="brand__text">
              <span className="brand__name">NoorTrack</span>
              <span className="brand__tag">Prayer &amp; Habit Tracker</span>
            </span>
          </a>

          <div className="navbar__right">
            <nav aria-label="Primary Navigation">
              <ul className="navbar__links">
                <li>
                  <a
                    href="#features"
                    className="navbar__link"
                    onClick={(e) => {
                      e.preventDefault()
                      handleSectionClick('features')
                    }}
                  >
                    Features
                  </a>
                </li>
                <li>
                  <a
                    href="#how-it-works"
                    className="navbar__link"
                    onClick={(e) => {
                      e.preventDefault()
                      handleSectionClick('how-it-works')
                    }}
                  >
                    How It Works
                  </a>
                </li>
              </ul>
            </nav>

            <div className="navbar__actions">
              <button
                type="button"
                className={`btn btn--sm ${
                  activeAuthMode === 'signin' ? 'btn--secondary' : 'btn--ghost'
                }`}
                onClick={() => handleAuthClick('signin')}
              >
                Sign In
              </button>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => handleAuthClick('signup')}
              >
                Get Started
              </button>
            </div>
          </div>

          <button
            type="button"
            className="navbar__mobile-btn"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
          >
            {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
          </button>
        </div>
      </header>

      <div className={`mobile-menu ${mobileMenuOpen ? 'is-open' : ''}`}>
        <div className="mobile-menu__links">
          <a
            href="#features"
            className="navbar__link"
            onClick={(e) => {
              e.preventDefault()
              handleSectionClick('features')
            }}
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="navbar__link"
            onClick={(e) => {
              e.preventDefault()
              handleSectionClick('how-it-works')
            }}
          >
            How It Works
          </a>
        </div>
        <div className="mobile-menu__actions">
          <button
            type="button"
            className="btn btn--secondary btn--sm"
            onClick={() => handleAuthClick('signin')}
          >
            Sign In
          </button>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => handleAuthClick('signup')}
          >
            Get Started
          </button>
        </div>
      </div>
    </>
  )
}
