import { BrandLogo, CheckIcon, FlameIcon } from '../components/Icons'
import { loadHabits } from '../utils/habitStorage'
import {
  getDateKey,
  getDayRecord,
  loadPrayerRecords,
  PRAYER_META,
  shiftDateKey,
} from '../utils/prayerStorage'

function computeStreakStats(records) {
  const todayKey = getDateKey()
  const sortedKeys = Object.keys(records).sort()

  let totalCompletedPrayers = 0
  let hasFullDay = false

  sortedKeys.forEach((key) => {
    const rec = getDayRecord(records, key)
    const count = PRAYER_META.filter((p) => rec[p.id]).length
    totalCompletedPrayers += count
    if (count === 5) {
      hasFullDay = true
    }
  })

  // Current streak: consecutive days ending today (or yesterday) with >= 1 prayer
  let currentStreak = 0
  let cursor = todayKey
  const todayCount = PRAYER_META.filter((p) => getDayRecord(records, todayKey)[p.id]).length
  if (todayCount === 0) {
    cursor = shiftDateKey(todayKey, -1)
  }

  for (let i = 0; i < 365; i += 1) {
    const rec = records[cursor]
    if (!rec) break
    const count = PRAYER_META.filter((p) => rec[p.id]).length
    if (count > 0) {
      currentStreak += 1
      cursor = shiftDateKey(cursor, -1)
    } else {
      break
    }
  }

  // Longest streak across all saved dates
  let longestStreak = currentStreak
  let running = 0
  let prevKey = null
  sortedKeys.forEach((key) => {
    const count = PRAYER_META.filter((p) => getDayRecord(records, key)[p.id]).length
    if (count > 0) {
      if (prevKey && shiftDateKey(prevKey, 1) === key) {
        running += 1
      } else {
        running = 1
      }
      if (running > longestStreak) {
        longestStreak = running
      }
      prevKey = key
    } else {
      running = 0
      prevKey = null
    }
  })

  return { currentStreak, longestStreak, totalCompletedPrayers, hasFullDay }
}

export default function StreaksPage({
  onNavigateHome,
  onOpenDashboard,
  onOpenHabitTracker,
}) {
  const records = loadPrayerRecords()
  const habits = loadHabits()
  const todayKey = getDateKey()

  const { currentStreak, longestStreak, totalCompletedPrayers, hasFullDay } =
    computeStreakStats(records)

  const habitsDone = habits.filter((h) => h.done).length
  const habitPct = habits.length > 0 ? Math.round((habitsDone / habits.length) * 100) : 0

  const todayRecord = getDayRecord(records, todayKey)

  // Last 7 days chart from actual saved records
  const weeklyChart = Array.from({ length: 7 }, (_, idx) => {
    const key = shiftDateKey(todayKey, idx - 6)
    const rec = getDayRecord(records, key)
    const count = PRAYER_META.filter((p) => rec[p.id]).length
    const [y, m, d] = key.split('-').map(Number)
    const label =
      idx === 6
        ? 'Today'
        : new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short' })
    return { key, label, pct: Math.round((count / 5) * 100), count }
  })

  const badges = [
    {
      id: 'first-step',
      title: 'First Step',
      desc: 'Logged at least 1 prayer',
      unlocked: totalCompletedPrayers >= 1,
    },
    {
      id: 'dawn-seeker',
      title: 'Dawn Seeker',
      desc: 'Completed Fajr prayer today',
      unlocked: Boolean(todayRecord.fajr),
    },
    {
      id: 'steady-heart',
      title: 'Steady Heart',
      desc: 'Reached a 3+ day prayer streak',
      unlocked: longestStreak >= 3,
    },
    {
      id: 'full-day',
      title: 'Full Day Salah',
      desc: 'Completed all 5 prayers in a day',
      unlocked: hasFullDay,
    },
    {
      id: 'habit-builder',
      title: 'Habit Builder',
      desc: 'Completed 50%+ of daily habits',
      unlocked: habitPct >= 50,
    },
  ]

  const motivationalMessage =
    currentStreak >= 5
      ? `MashaAllah! Your ${currentStreak}-day streak shows steady devotion. Keep protecting your daily rhythm.`
      : currentStreak >= 1
        ? `You’re on a ${currentStreak}-day streak. Small, consistent steps every day build lasting light.`
        : 'Every prayer is a fresh beginning. Log one prayer today to start your streak.'

  return (
    <div className="habit-page">
      <main className="prayer-main">
        <div className="container prayer-container">
          <div className="prayer-header">
            <div>
              <h1 className="prayer-title">Streaks &amp; Achievements</h1>
              <p className="prayer-subtitle">{motivationalMessage}</p>
            </div>
          </div>

          {/* 4 Key Metrics */}
          <section className="streaks-metrics-grid" aria-label="Streak statistics">
            <article className="dash-card">
              <div className="dash-card__eyebrow">Current Streak</div>
              <div className="streak-big-number">{currentStreak} Days</div>
              <span className="streak-pill">
                <FlameIcon size={15} /> Active
              </span>
            </article>

            <article className="dash-card">
              <div className="dash-card__eyebrow">Longest Streak</div>
              <div className="streak-big-number">{longestStreak} Days</div>
              <p className="dash-card__muted">Personal best</p>
            </article>

            <article className="dash-card">
              <div className="dash-card__eyebrow">Completed Prayers</div>
              <div className="streak-big-number">{totalCompletedPrayers}</div>
              <p className="dash-card__muted">From saved records</p>
            </article>

            <article className="dash-card">
              <div className="dash-card__eyebrow">Habit Progress</div>
              <div className="streak-big-number">{habitPct}%</div>
              <p className="dash-card__muted">
                {habitsDone} of {habits.length} done today
              </p>
            </article>
          </section>

          {/* Weekly Chart */}
          <section className="dash-card" style={{ marginBottom: '22px' }}>
            <div className="dash-card__header">
              <div>
                <h2 className="dash-card__title">Weekly Prayer Chart</h2>
                <p className="dash-card__muted">Last 7 days from your saved prayer log</p>
              </div>
            </div>
            <div className="weekly-bars" aria-label="7-day prayer completion chart">
              {weeklyChart.map((day) => (
                <div className="weekly-bar-col" key={day.key}>
                  <div className="weekly-bar-track" title={`${day.count}/5 prayers`}>
                    <div
                      className={`weekly-bar-fill ${day.label === 'Today' ? 'is-today' : ''}`}
                      style={{ height: `${Math.max(day.pct, 8)}%` }}
                    />
                  </div>
                  <span className="weekly-bar-label">{day.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Achievement Badges */}
          <section className="dash-card">
            <div className="dash-card__header">
              <div>
                <h2 className="dash-card__title">Achievement Badges</h2>
                <p className="dash-card__muted">
                  Unlocked automatically as you log prayers and habits
                </p>
              </div>
            </div>
            <div className="badges-grid">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className={`badge-card ${badge.unlocked ? 'is-unlocked' : 'is-locked'}`}
                >
                  <div className="badge-card__icon">
                    {badge.unlocked ? <CheckIcon size={16} /> : <FlameIcon size={16} />}
                  </div>
                  <div>
                    <div className="badge-card__title">{badge.title}</div>
                    <div className="badge-card__desc">{badge.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
