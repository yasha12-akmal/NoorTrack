import { useState } from 'react'
import { BrandLogo } from '../components/Icons'
import { loadSession } from '../utils/authSession'

function getRemindersKey() {
  const email = loadSession()?.email?.trim().toLowerCase() || 'guest'
  return `noortrack_reminders_v2_${email}`
}

const DEFAULT_REMINDERS = {
  prayers: [
    { id: 'fajr', name: 'Fajr', enabled: false, time: '05:15' },
    { id: 'dhuhr', name: 'Dhuhr', enabled: false, time: '12:25' },
    { id: 'asr', name: 'Asr', enabled: false, time: '15:40' },
    { id: 'maghrib', name: 'Maghrib', enabled: false, time: '17:50' },
    { id: 'isha', name: 'Isha', enabled: false, time: '19:20' },
  ],
  habits: [
    { id: 'adhkar', name: 'Morning Adhkar', enabled: false, time: '05:35' },
    { id: 'quran', name: 'Qur’an Reading', enabled: false, time: '18:15' },
    { id: 'dhikr', name: 'Evening Dhikr', enabled: false, time: '20:30' },
  ],
}

function loadReminders() {
  try {
    const raw = localStorage.getItem(getRemindersKey())
    if (!raw) {
      localStorage.setItem(getRemindersKey(), JSON.stringify(DEFAULT_REMINDERS))
      return DEFAULT_REMINDERS
    }
    const parsed = JSON.parse(raw)
    if (parsed && Array.isArray(parsed.prayers) && Array.isArray(parsed.habits)) {
      return parsed
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_REMINDERS
}

export default function RemindersPage({
  onNavigateHome,
  onOpenDashboard,
  onOpenCalendar,
  onOpenProfile,
}) {
  const [reminders, setReminders] = useState(() => loadReminders())
  const [savedNotice, setSavedNotice] = useState('')

  const persist = (next) => {
    setReminders(next)
    try {
      localStorage.setItem(getRemindersKey(), JSON.stringify(next))
      setSavedNotice('Reminder preferences saved.')
    } catch {
      // ignore storage errors
    }
  }

  const toggleItem = (group, id) => {
    persist({
      ...reminders,
      [group]: reminders[group].map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item
      ),
    })
  }

  const updateTime = (group, id, time) => {
    persist({
      ...reminders,
      [group]: reminders[group].map((item) =>
        item.id === id ? { ...item, time } : item
      ),
    })
  }

  return (
    <div className="prayer-page">
      <main className="prayer-main">
        <div className="container prayer-container">
          <div className="prayer-header">
            <div>
              <h1 className="prayer-title">Reminders</h1>
              <p className="prayer-subtitle">
                Configure quiet daily reminders for your five prayers and anchored habits.
              </p>
            </div>
            {savedNotice && <span className="dash-badge">{savedNotice}</span>}
          </div>

          {/* Prayer Reminders */}
          <section className="prayer-list-card" aria-label="Prayer reminders">
            <h2 className="dash-card__title" style={{ marginBottom: '6px' }}>
              Five Daily Prayers
            </h2>
            {reminders.prayers.map((item) => (
              <div key={item.id} className="reminder-row">
                <div className="reminder-row__info">
                  <span className="prayer-row__name">{item.name}</span>
                </div>
                <div className="reminder-row__controls">
                  <input
                    type="time"
                    className="date-input"
                    aria-label={`${item.name} reminder time`}
                    value={item.time}
                    disabled={!item.enabled}
                    onChange={(e) => updateTime('prayers', item.id, e.target.value)}
                  />
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.enabled}
                    aria-label={`Toggle ${item.name} reminder`}
                    className={`switch-btn ${item.enabled ? 'is-on' : ''}`}
                    onClick={() => toggleItem('prayers', item.id)}
                  >
                    <span className="switch-thumb" />
                  </button>
                </div>
              </div>
            ))}
          </section>

          {/* Habit Reminders */}
          <section className="prayer-list-card" aria-label="Habit reminders">
            <h2 className="dash-card__title" style={{ marginBottom: '6px' }}>
              Habit Reminders
            </h2>
            {reminders.habits.map((item) => (
              <div key={item.id} className="reminder-row">
                <div className="reminder-row__info">
                  <span className="prayer-row__name">{item.name}</span>
                </div>
                <div className="reminder-row__controls">
                  <input
                    type="time"
                    className="date-input"
                    aria-label={`${item.name} reminder time`}
                    value={item.time}
                    disabled={!item.enabled}
                    onChange={(e) => updateTime('habits', item.id, e.target.value)}
                  />
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.enabled}
                    aria-label={`Toggle ${item.name} reminder`}
                    className={`switch-btn ${item.enabled ? 'is-on' : ''}`}
                    onClick={() => toggleItem('habits', item.id)}
                  >
                    <span className="switch-thumb" />
                  </button>
                </div>
              </div>
            ))}
          </section>
        </div>
      </main>
    </div>
  )
}
