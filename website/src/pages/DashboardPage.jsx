import { useEffect, useState } from 'react'
import { BrandLogo, CheckIcon, FlameIcon } from '../components/Icons'
import {
  getDateKey,
  getDayRecord,
  loadPrayerRecords,
  PRAYER_META,
  savePrayerRecords,
} from '../utils/prayerStorage'
import { loadHabits, saveHabits } from '../utils/habitStorage'

const STORAGE_KEY = 'noortrack_dashboard_progress_v1'

const DEFAULT_PRAYERS = [
  { id: 'fajr', name: 'Fajr', time: '05:18 AM', done: true },
  { id: 'dhuhr', name: 'Dhuhr', time: '12:25 PM', done: true },
  { id: 'asr', name: 'Asr', time: '03:42 PM', done: false },
  { id: 'maghrib', name: 'Maghrib', time: '05:54 PM', done: false },
  { id: 'isha', name: 'Isha', time: '07:20 PM', done: false },
]

const DEFAULT_HABITS = [
  { id: 'adhkar', name: 'Morning Adhkar', category: 'Dhikr', done: true },
  { id: 'quran', name: 'Read 4 Pages Qur’an', category: 'Tilawah', done: false },
  { id: 'water', name: 'Drink 8 Glasses Water', category: 'Wellness', done: true },
  { id: 'gratitude', name: 'Evening Gratitude Note', category: 'Reflection', done: false },
]

const PAST_WEEK_DAYS = [
  { label: 'Mon', pct: 100 },
  { label: 'Tue', pct: 80 },
  { label: 'Wed', pct: 100 },
  { label: 'Thu', pct: 100 },
  { label: 'Fri', pct: 80 },
  { label: 'Sat', pct: 100 },
]

function loadSavedProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed.prayers) && Array.isArray(parsed.habits)) {
      return parsed
    }
    return null
  } catch {
    return null
  }
}

export default function DashboardPage({
  userName = '',
  onNavigateHome,
  onOpenAuth,
  onOpenPrayerTracker,
  onOpenPrayerHistory,
  onOpenHabitTracker,
  onOpenStreaks,
  onOpenReminders,
  onOpenCalendar,
  onOpenProfile,
}) {
  const todayKey = getDateKey()
  const [prayers, setPrayers] = useState(() => {
    const records = loadPrayerRecords()
    const todayRecord = getDayRecord(records, todayKey)
    return PRAYER_META.map((p) => ({ ...p, done: todayRecord[p.id] }))
  })
  const [habits, setHabits] = useState(() => loadHabits())
  const [notice, setNotice] = useState('')

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          prayers,
          habits,
          updatedAt: new Date().toISOString(),
        })
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [prayers, habits])

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  const prayersDoneCount = prayers.filter((p) => p.done).length
  const habitsDoneCount = habits.filter((h) => h.done).length
  const habitsPct = Math.round((habitsDoneCount / habits.length) * 100)
  const todayOverallPct = Math.round(
    ((prayersDoneCount + habitsDoneCount) / (prayers.length + habits.length)) * 100
  )
  const currentStreak = prayersDoneCount === prayers.length ? 19 : 18

  const togglePrayer = (id) => {
    setPrayers((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
      const records = loadPrayerRecords()
      const dayMap = {}
      next.forEach((p) => {
        dayMap[p.id] = p.done
      })
      savePrayerRecords({ ...records, [todayKey]: dayMap })
      return next
    })
  }

  const toggleHabit = (id) => {
    setHabits((prev) => {
      const next = prev.map((item) =>
        item.id === id ? { ...item, done: !item.done } : item
      )
      saveHabits(next)
      return next
    })
  }

  const handleUpcomingScreen = (label) => {
    setNotice(`${label} is planned for the next screens in the 10-screen NoorTrack web suite.`)
  }

  const weeklyDays = [...PAST_WEEK_DAYS, { label: 'Today', pct: todayOverallPct }]

  return (
    <div className="dashboard-page">
      <main className="dashboard-main">
        <div className="container">
          {/* Welcome Header */}
          <section className="dashboard-welcome">
            <div>
              <p className="dashboard-date">{todayLabel}</p>
              <h1 className="dashboard-greeting">
                Assalamu Alaikum{userName ? `, ${userName}` : ''}
              </h1>
              <p className="dashboard-subtext">
                Your daily prayers, habits, and streak progress are saved automatically.
              </p>
            </div>
          </section>

          {notice && (
            <div className="dashboard-notice" role="status" aria-live="polite">
              <span>{notice}</span>
              <button
                type="button"
                className="dashboard-notice__close"
                aria-label="Dismiss message"
                onClick={() => setNotice('')}
              >
                ✕
              </button>
            </div>
          )}

          {/* Top Summary Cards: Streak & Weekly Progress */}
          <section className="dashboard-stats-grid" aria-label="Streak and weekly summary">
            <article className="dash-card dash-card--streak">
              <div className="dash-card__header">
                <span className="dash-card__eyebrow">Current Prayer Streak</span>
                <span className="streak-pill">
                  <FlameIcon size={16} />
                  Active
                </span>
              </div>
              <div className="streak-big-number">{currentStreak} Days</div>
              <p className="dash-card__muted">
                {prayersDoneCount === prayers.length
                  ? 'All 5 prayers completed today — streak extended!'
                  : `Complete all 5 prayers today to reach ${currentStreak + 1} days.`}
              </p>
            </article>

            <article className="dash-card">
              <div className="dash-card__header">
                <span className="dash-card__eyebrow">Weekly Progress</span>
                <span className="dash-badge">{todayOverallPct}% Today</span>
              </div>
              <div className="weekly-bars" aria-label="7-day completion chart">
                {weeklyDays.map((day) => (
                  <div className="weekly-bar-col" key={day.label}>
                    <div className="weekly-bar-track">
                      <div
                        className={`weekly-bar-fill ${
                          day.label === 'Today' ? 'is-today' : ''
                        }`}
                        style={{ height: `${Math.max(day.pct, 10)}%` }}
                      />
                    </div>
                    <span className="weekly-bar-label">{day.label}</span>
                  </div>
                ))}
              </div>
            </article>
          </section>

          {/* Main Grid: Five Daily Prayers + Habit Progress */}
          <section className="dashboard-main-grid">
            {/* Five Daily Prayers */}
            <article className="dash-card">
              <div className="dash-card__header">
                <div>
                  <h2 className="dash-card__title">Five Daily Prayers</h2>
                  <p className="dash-card__muted">
                    {prayersDoneCount} of {prayers.length} completed today
                  </p>
                </div>
                <span className="dash-badge">
                  {Math.round((prayersDoneCount / prayers.length) * 100)}%
                </span>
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
                      {prayer.done ? 'Prayed' : 'Pending'}
                    </span>
                  </button>
                ))}
              </div>
            </article>

            {/* Habit Progress */}
            <article className="dash-card">
              <div className="dash-card__header">
                <div>
                  <h2 className="dash-card__title">Habit Progress</h2>
                  <p className="dash-card__muted">
                    {habitsDoneCount} of {habits.length} daily habits completed
                  </p>
                </div>
                <span className="dash-badge">{habitsPct}%</span>
              </div>

              <div className="progress-summary">
                <div className="progress-summary__row">
                  <span>Daily Habit Completion</span>
                  <span>{habitsPct}%</span>
                </div>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-valuenow={habitsPct}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div className="progress-fill" style={{ width: `${habitsPct}%` }} />
                </div>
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
                        <span className="check-item__meta"> • {habit.category}</span>
                      </span>
                    </span>
                    <span className="check-item__tag">
                      {habit.done ? 'Done' : 'To Do'}
                    </span>
                  </button>
                ))}
              </div>
            </article>
          </section>
        </div>
      </main>
    </div>
  )
}
