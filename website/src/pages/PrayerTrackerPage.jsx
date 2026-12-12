import { useState } from 'react'
import { BrandLogo, CheckIcon } from '../components/Icons'
import {
  formatReadableDate,
  getDateKey,
  getDayRecord,
  loadPrayerRecords,
  PRAYER_META,
  savePrayerRecords,
  shiftDateKey,
} from '../utils/prayerStorage'

export default function PrayerTrackerPage({
  onNavigateHome,
  onOpenDashboard,
  onOpenHistory,
}) {
  const todayKey = getDateKey()
  const [selectedDate, setSelectedDate] = useState(todayKey)
  const [records, setRecords] = useState(() => loadPrayerRecords())

  const dayRecord = getDayRecord(records, selectedDate)
  const completedCount = PRAYER_META.filter((p) => dayRecord[p.id]).length
  const remainingCount = PRAYER_META.length - completedCount
  const progressPct = Math.round((completedCount / PRAYER_META.length) * 100)

  const togglePrayer = (prayerId) => {
    setRecords((prev) => {
      const currentDay = getDayRecord(prev, selectedDate)
      const updated = {
        ...prev,
        [selectedDate]: {
          ...currentDay,
          [prayerId]: !currentDay[prayerId],
        },
      }
      savePrayerRecords(updated)
      return updated
    })
  }

  return (
    <div className="prayer-page">
      <main className="prayer-main">
        <div className="container prayer-container">
          <div className="prayer-header">
            <div>
              <h1 className="prayer-title">Prayer Tracker</h1>
              <p className="prayer-subtitle">
                Mark each of the five daily prayers as completed or undo anytime.
              </p>
            </div>

            <div className="date-controls" aria-label="Date selection">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => setSelectedDate((d) => shiftDateKey(d, -1))}
              >
                Prev Day
              </button>
              <input
                type="date"
                className="date-input"
                aria-label="Select date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) setSelectedDate(e.target.value)
                }}
              />
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => setSelectedDate(todayKey)}
              >
                Today
              </button>
            </div>
          </div>

          {/* Progress Summary Card */}
          <section className="prayer-summary-card" aria-label="Prayer progress">
            <div className="prayer-summary-top">
              <div>
                <h2 className="prayer-summary-date">{formatReadableDate(selectedDate)}</h2>
                <p className="prayer-summary-counts">
                  <strong>{completedCount} Completed</strong> •{' '}
                  <span>{remainingCount} Remaining</span>
                </p>
              </div>
              <span className="dash-badge">{progressPct}%</span>
            </div>

            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </section>

          {/* Five Daily Prayers List */}
          <section className="prayer-list-card" aria-label="Five daily prayers">
            {PRAYER_META.map((prayer) => {
              const isDone = dayRecord[prayer.id]
              return (
                <div
                  key={prayer.id}
                  className={`prayer-row ${isDone ? 'is-done' : ''}`}
                >
                  <button
                    type="button"
                    className="prayer-row__toggle"
                    onClick={() => togglePrayer(prayer.id)}
                    aria-pressed={isDone}
                  >
                    <span className={`prayer-row__check ${isDone ? 'is-done' : ''}`}>
                      {isDone && <CheckIcon size={14} />}
                    </span>
                    <span>
                      <span className="prayer-row__name">{prayer.name}</span>
                      <span className="prayer-row__time">{prayer.time}</span>
                    </span>
                  </button>

                  <div className="prayer-row__actions">
                    <span className={`prayer-status ${isDone ? 'is-done' : ''}`}>
                      {isDone ? 'Completed' : 'Remaining'}
                    </span>
                    <button
                      type="button"
                      className={`btn btn--sm ${isDone ? 'btn--secondary' : 'btn--primary'}`}
                      onClick={() => togglePrayer(prayer.id)}
                    >
                      {isDone ? 'Undo' : 'Mark Completed'}
                    </button>
                  </div>
                </div>
              )
            })}
          </section>
        </div>
      </main>
    </div>
  )
}
