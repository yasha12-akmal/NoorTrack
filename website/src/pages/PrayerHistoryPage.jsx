import { useState } from 'react'
import { BrandLogo } from '../components/Icons'
import {
  formatReadableDate,
  getDateKey,
  getDayRecord,
  loadPrayerRecords,
  PRAYER_META,
  shiftDateKey,
} from '../utils/prayerStorage'

export default function PrayerHistoryPage({
  onNavigateHome,
  onOpenDashboard,
  onOpenTracker,
}) {
  const todayKey = getDateKey()
  const [selectedDate, setSelectedDate] = useState(todayKey)
  const [period, setPeriod] = useState('weekly')
  const [records] = useState(() => loadPrayerRecords())

  const periodDaysCount = period === 'weekly' ? 7 : 30
  const periodKeys = Array.from({ length: periodDaysCount }, (_, idx) =>
    shiftDateKey(selectedDate, -idx)
  )

  let totalCompleted = 0
  const totalPossible = periodDaysCount * PRAYER_META.length

  const daySummaries = periodKeys.map((dateKey) => {
    const dayRec = getDayRecord(records, dateKey)
    const completed = PRAYER_META.filter((p) => dayRec[p.id]).length
    totalCompleted += completed
    return {
      dateKey,
      record: dayRec,
      completed,
      missed: PRAYER_META.length - completed,
    }
  })

  const totalMissed = totalPossible - totalCompleted
  const periodPct = Math.round((totalCompleted / totalPossible) * 100)

  const selectedDayRecord = getDayRecord(records, selectedDate)
  const selectedCompleted = PRAYER_META.filter((p) => selectedDayRecord[p.id]).length

  return (
    <div className="prayer-page">
      <main className="prayer-main">
        <div className="container prayer-container">
          <div className="prayer-header">
            <div>
              <h1 className="prayer-title">Prayer History</h1>
              <p className="prayer-subtitle">
                Review completed and missed prayers across your week or month.
              </p>
            </div>

            <div className="date-controls">
              <input
                type="date"
                className="date-input"
                aria-label="Filter by date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) setSelectedDate(e.target.value)
                }}
              />
              <div className="period-toggle" role="tablist" aria-label="Progress period">
                <button
                  type="button"
                  role="tab"
                  aria-selected={period === 'weekly'}
                  className={`period-toggle__btn ${period === 'weekly' ? 'is-active' : ''}`}
                  onClick={() => setPeriod('weekly')}
                >
                  Weekly
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={period === 'monthly'}
                  className={`period-toggle__btn ${period === 'monthly' ? 'is-active' : ''}`}
                  onClick={() => setPeriod('monthly')}
                >
                  Monthly
                </button>
              </div>
            </div>
          </div>

          {/* Weekly / Monthly Progress Summary */}
          <section className="prayer-summary-card" aria-label="Period progress summary">
            <div className="prayer-summary-top">
              <div>
                <h2 className="prayer-summary-date">
                  {period === 'weekly' ? '7-Day' : '30-Day'} Progress
                </h2>
                <p className="prayer-summary-counts">
                  <strong>{totalCompleted} Completed</strong> •{' '}
                  <span>{totalMissed} Missed</span>
                </p>
              </div>
              <span className="dash-badge">{periodPct}%</span>
            </div>

            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={periodPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="progress-fill" style={{ width: `${periodPct}%` }} />
            </div>
          </section>

          {/* Selected Date Detail Card */}
          <section className="history-selected-card" aria-label="Selected date prayers">
            <div className="history-card__top">
              <h2 className="history-card__date">{formatReadableDate(selectedDate)}</h2>
              <span className="dash-badge">{selectedCompleted} / 5 Completed</span>
            </div>
            <div className="history-chips">
              {PRAYER_META.map((p) => {
                const done = selectedDayRecord[p.id]
                return (
                  <span
                    key={p.id}
                    className={`history-chip ${done ? 'is-done' : 'is-missed'}`}
                  >
                    {p.name}: {done ? 'Completed' : 'Missed'}
                  </span>
                )
              })}
            </div>
          </section>

          {/* History Day Cards */}
          <section className="history-grid" aria-label="Recent prayer history cards">
            {daySummaries.slice(0, 7).map((day) => (
              <button
                type="button"
                key={day.dateKey}
                className={`history-day-card ${
                  day.dateKey === selectedDate ? 'is-selected' : ''
                }`}
                onClick={() => setSelectedDate(day.dateKey)}
              >
                <div className="history-card__top">
                  <span className="history-day-card__date">
                    {formatReadableDate(day.dateKey)}
                  </span>
                  <span className="history-day-card__score">
                    {day.completed}/5
                  </span>
                </div>
                <div className="history-mini-dots">
                  {PRAYER_META.map((p) => (
                    <span
                      key={p.id}
                      className={`history-mini-dot ${
                        day.record[p.id] ? 'is-done' : 'is-missed'
                      }`}
                      title={`${p.name}: ${day.record[p.id] ? 'Completed' : 'Missed'}`}
                    >
                      {p.name[0]}
                    </span>
                  ))}
                </div>
              </button>
            ))}
          </section>
        </div>
      </main>
    </div>
  )
}
