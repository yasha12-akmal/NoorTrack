import { useState } from 'react'
import {
  CORE_FEATURES,
  HOW_IT_WORKS_STEPS,
  INITIAL_HERO_HABITS,
  INITIAL_HERO_PRAYERS,
} from '../data/landingData'
import Navbar from '../components/Navbar'
import {
  BrandLogo,
  CheckIcon,
  FeatureIcon,
  FlameIcon,
} from '../components/Icons'

const WEEK_PREVIEW = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

export default function LandingPage({ onNavigateHome, onOpenAuth }) {
  const [prayers, setPrayers] = useState(INITIAL_HERO_PRAYERS)
  const [habits, setHabits] = useState(INITIAL_HERO_HABITS)

  const totalItems = prayers.length + habits.length
  const completedItems =
    prayers.filter((item) => item.done).length +
    habits.filter((item) => item.done).length
  const completionPct = Math.round((completedItems / totalItems) * 100)

  const togglePrayer = (id) => {
    setPrayers((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    )
  }

  const toggleHabit = (id) => {
    setHabits((prev) =>
      prev.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    )
  }

  return (
    <div className="landing-page" id="top">
      <Navbar onNavigateHome={onNavigateHome} onOpenAuth={onOpenAuth} />

      <main>
        {/* Hero Section */}
        <section className="hero">
          <div className="container hero__grid">
            <div>
              <div className="hero__badge">
                <span className="eyebrow__dot" />
                Daily Prayer &amp; Habit Tracker with Streaks
              </div>

              <h1 className="hero__title">
                Build peaceful consistency in every <em>prayer</em> and daily habit.
              </h1>

              <p className="hero__subtitle">
                NoorTrack brings your five daily prayers, personal habits, gentle
                reminders, and meaningful streaks into one calm sage-and-cream space.
              </p>

              <div className="hero__cta-row">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={() => onOpenAuth('signup')}
                >
                  Get Started
                </button>
                <a href="#features" className="btn btn--secondary">
                  Explore Features
                </a>
              </div>

              <div className="hero__pillars">
                <div className="hero-pillar">
                  <span className="hero-pillar__icon">
                    <CheckIcon size={13} />
                  </span>
                  <span>5 Daily Prayer Logs</span>
                </div>
                <div className="hero-pillar">
                  <span className="hero-pillar__icon">
                    <CheckIcon size={13} />
                  </span>
                  <span>Protected Streaks</span>
                </div>
                <div className="hero-pillar">
                  <span className="hero-pillar__icon">
                    <CheckIcon size={13} />
                  </span>
                  <span>Gentle Reminders</span>
                </div>
              </div>
            </div>

            {/* Interactive Live Preview Card */}
            <div className="hero-preview-wrap">
              <div className="hero-preview-arch" aria-hidden="true" />
              <div className="preview-card" aria-label="Interactive NoorTrack daily preview">
                <div className="preview-card__top">
                  <div>
                    <div className="preview-card__date">Interactive Preview • Today</div>
                    <h2 className="preview-card__heading">Today’s NoorTrack Rhythm</h2>
                  </div>
                  <div className="streak-pill" title="Current active streak">
                    <FlameIcon size={16} />
                    <span>{completedItems === totalItems ? '19' : '18'} Day Streak</span>
                  </div>
                </div>

                <div className="progress-summary">
                  <div className="progress-summary__row">
                    <span>
                      Daily Progress ({completedItems} of {totalItems} completed)
                    </span>
                    <span>{completionPct}%</span>
                  </div>
                  <div
                    className="progress-track"
                    role="progressbar"
                    aria-valuenow={completionPct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="progress-fill"
                      style={{ width: `${completionPct}%` }}
                    />
                  </div>
                </div>

                <div className="preview-section-label">
                  <span>Daily Prayer Log</span>
                  <span className="preview-hint">Click to toggle</span>
                </div>

                <div className="check-list">
                  {prayers.map((prayer) => (
                    <button
                      key={prayer.id}
                      type="button"
                      className={`check-item ${prayer.done ? 'is-done' : ''}`}
                      onClick={() => togglePrayer(prayer.id)}
                      aria-pressed={prayer.done}
                    >
                      <span className="check-item__left">
                        <span className="check-box">
                          {prayer.done && <CheckIcon size={13} />}
                        </span>
                        <span>
                          <span className="check-item__name">{prayer.name}</span>
                          <span className="check-item__meta"> • {prayer.time}</span>
                        </span>
                      </span>
                      <span className="check-item__tag">
                        {prayer.done ? 'Prayed' : 'Upcoming'}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="preview-section-label">
                  <span>Anchored Habits</span>
                </div>

                <div className="check-list">
                  {habits.map((habit) => (
                    <button
                      key={habit.id}
                      type="button"
                      className={`check-item ${habit.done ? 'is-done' : ''}`}
                      onClick={() => toggleHabit(habit.id)}
                      aria-pressed={habit.done}
                    >
                      <span className="check-item__left">
                        <span className="check-box">
                          {habit.done && <CheckIcon size={13} />}
                        </span>
                        <span>
                          <span className="check-item__name">{habit.name}</span>
                          <span className="check-item__meta"> • {habit.anchor}</span>
                        </span>
                      </span>
                      <span className="check-item__tag">
                        {habit.done ? 'Done' : 'Pending'}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="week-strip">
                  <span className="week-strip__label">This Week’s Streak</span>
                  <div className="week-dots">
                    {WEEK_PREVIEW.map((day, idx) => {
                      const isToday = idx === WEEK_PREVIEW.length - 1
                      return (
                        <span
                          key={`${day}-${idx}`}
                          className={`week-dot ${
                            isToday
                              ? completedItems === totalItems
                                ? 'week-dot--complete'
                                : 'week-dot--today'
                              : ''
                          }`}
                        >
                          {day}
                        </span>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Features Section: Prayer Log, Habits, Streaks, Reminders */}
        <section className="section section--cream-alt" id="features">
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">
                <span className="eyebrow__dot" />
                Core Features
              </span>
              <h2 className="section-title">
                Everything you need for daily prayers and steady habits.
              </h2>
              <p className="section-subtitle">
                Designed with clear typography, calming colors, and effortless actions so
                you can focus on presence rather than screen clutter.
              </p>
            </div>

            <div className="features-grid">
              {CORE_FEATURES.map((feature) => (
                <article className="feature-card" key={feature.id}>
                  <div className="feature-card__top">
                    <div className="feature-card__icon">
                      <FeatureIcon type={feature.icon} />
                    </div>
                    <span className="feature-card__tag">{feature.tag}</span>
                  </div>
                  <h3 className="feature-card__title">{feature.title}</h3>
                  <p className="feature-card__desc">{feature.description}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Short How It Works Section */}
        <section className="section" id="how-it-works">
          <div className="container">
            <div className="section-header">
              <span className="eyebrow">
                <span className="eyebrow__dot" />
                How It Works
              </span>
              <h2 className="section-title">
                Three calm steps from intention to daily rhythm.
              </h2>
              <p className="section-subtitle">
                Start in under a minute and keep your daily prayers and habits in sync.
              </p>
            </div>

            <div className="steps-grid">
              {HOW_IT_WORKS_STEPS.map((step) => (
                <div className="step-card" key={step.num}>
                  <span className="step-card__num">{step.num}</span>
                  <h3 className="step-card__title">{step.title}</h3>
                  <p className="step-card__desc">{step.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Final CTA Banner */}
        <section className="cta-section">
          <div className="container">
            <div className="cta-banner">
              <div className="cta-banner__decor" aria-hidden="true" />
              <div className="cta-banner__decor cta-banner__decor--left" aria-hidden="true" />
              <h2 className="cta-banner__title">
                Ready to start your NoorTrack streak today?
              </h2>
              <p className="cta-banner__subtitle">
                Begin with your five daily prayers and one meaningful habit. Your full
                10-screen web and mobile experience grows right from here.
              </p>
              <div className="cta-banner__actions">
                <button
                  type="button"
                  className="btn btn--cream"
                  onClick={() => onOpenAuth('signup')}
                >
                  Get Started
                </button>
                <a href="#how-it-works" className="btn btn--outline-cream">
                  See How It Works
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer__top">
            <a href="#top" className="brand">
              <span className="brand__mark">
                <BrandLogo size={18} />
              </span>
              <span className="brand__text">
                <span className="brand__name">NoorTrack</span>
                <span className="brand__tag">Daily Prayer &amp; Habit Tracker</span>
              </span>
            </a>

            <nav aria-label="Footer Navigation">
              <ul className="footer__nav-row">
                <li>
                  <a href="#top">Home</a>
                </li>
                <li>
                  <a href="#features">Features</a>
                </li>
                <li>
                  <a href="#how-it-works">How It Works</a>
                </li>
              </ul>
            </nav>
          </div>

          <div className="footer__bottom">
            <span>© {new Date().getFullYear()} NoorTrack HCI Project</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
