import { useState } from 'react'
import { BrandLogo } from '../components/Icons'
import { loadHabits } from '../utils/habitStorage'
import {
  formatReadableDate,
  getDateKey,
  getDayRecord,
  loadPrayerRecords,
  PRAYER_META,
} from '../utils/prayerStorage'

const WEEKDAY_HEADERS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function CalendarPage({
  onNavigateHome,
  onOpenDashboard,
  onOpenPrayerTracker,
}) {
  const today = new Date()
  const todayKey = getDateKey(today)

  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey)

  const records = loadPrayerRecords()
  const habits = loadHabits()
  const habitsDoneCount = habits.filter((h) => h.done).length

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay()
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1)
      setViewMonth(11)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1)
      setViewMonth(0)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const cells = []
  for (let i = 0; i < firstDayOfMonth; i += 1) {
    cells.push({ empty: true, key: `empty-${i}` })
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const dt = new Date(viewYear, viewMonth, day)
    const key = getDateKey(dt)
    const rec = records[key]
    let status = 'none'
    let completed = 0
    if (rec) {
      completed = PRAYER_META.filter((p) => rec[p.id]).length
      if (completed === 5) status = 'completed'
      else if (completed > 0) status = 'partial'
      else status = 'missed'
    } else if (key < todayKey) {
      status = 'missed'
    }
    cells.push({ empty: false, day, key, status, completed })
  }

  const selectedRecord = getDayRecord(records, selectedDateKey)
  const selectedCompleted = PRAYER_META.filter((p) => selectedRecord[p.id]).length

  return (
    <div className="prayer-page">
      <main className="prayer-main">
        <div className="container prayer-container">
          <div className="prayer-header">
            <div>
              <h1 className="prayer-title">Calendar</h1>
              <p className="prayer-subtitle">
                Click any date to inspect your saved prayer and habit records.
              </p>
            </div>

            <div className="date-controls">
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={goPrevMonth}
              >
                Prev Month
              </button>
              <span className="dash-badge">{monthLabel}</span>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={goNextMonth}
              >
                Next Month
              </button>
            </div>
          </div>

          <div className="calendar-layout">
            {/* Monthly Grid */}
            <section className="dash-card" aria-label="Monthly calendar">
              <div className="calendar-grid">
                {WEEKDAY_HEADERS.map((label) => (
                  <div key={label} className="calendar-weekday">
                    {label}
                  </div>
                ))}
                {cells.map((cell) =>
                  cell.empty ? (
                    <div key={cell.key} className="calendar-cell is-empty" />
                  ) : (
                    <button
                      type="button"
                      key={cell.key}
                      className={`calendar-cell status-${cell.status} ${
                        cell.key === selectedDateKey ? 'is-selected' : ''
                      }`}
                      onClick={() => setSelectedDateKey(cell.key)}
                    >
                      <span className="calendar-cell__num">{cell.day}</span>
                      <span className={`calendar-dot status-${cell.status}`} />
                    </button>
                  )
                )}
              </div>

              <div className="calendar-legend">
                <span className="legend-item">
                  <span className="calendar-dot status-completed" /> Completed (5/5)
                </span>
                <span className="legend-item">
                  <span className="calendar-dot status-partial" /> Partial (1–4/5)
                </span>
                <span className="legend-item">
                  <span className="calendar-dot status-missed" /> Missed
                </span>
              </div>
            </section>

            {/* Selected Day Details */}
            <section className="dash-card" aria-label="Selected date records">
              <div className="dash-card__header">
                <div>
                  <h2 className="dash-card__title">
                    {formatReadableDate(selectedDateKey)}
                  </h2>
                  <p className="dash-card__muted">
                    {selectedCompleted} of 5 prayers completed
                  </p>
                </div>
                <span className="dash-badge">{selectedCompleted}/5</span>
              </div>

              <div className="history-chips" style={{ marginBottom: '18px' }}>
                {PRAYER_META.map((p) => {
                  const done = selectedRecord[p.id]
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

              <div className="calendar-habit-note">
                <strong>Daily Habits:</strong> {habitsDoneCount} of {habits.length}{' '}
                habits currently completed.
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}
