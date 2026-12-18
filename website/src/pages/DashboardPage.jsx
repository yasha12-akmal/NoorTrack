import { useEffect, useState } from 'react'
import { calculateQiblaBearing } from '../utils/qibla'
import { AUTHENTIC_AYAHS, DAILY_REMINDERS } from '../utils/companionData'
import {
  getNextPrayerInfo,
  getQiblaAlignmentText,
  loadSavedLocation,
  saveLocation,
} from '../utils/prayerTimes'
import { loadProfile } from './ProfilePage'

export default function DashboardPage({ userName = '' }) {
  const [now, setNow] = useState(() => new Date())
  const [coords, setCoords] = useState(
    () => loadSavedLocation() || { lat: 21.4225, lng: 39.8262, isDefault: true }
  )
  const [qiblaBearing, setQiblaBearing] = useState(() => {
    const saved = loadSavedLocation()
    return saved ? calculateQiblaBearing(saved.lat, saved.lng) : null
  })
  const [deviceHeading, setDeviceHeading] = useState(null)
  const [hasCompass, setHasCompass] = useState(false)
  const [qiblaError, setQiblaError] = useState('')
  const [qiblaLoading, setQiblaLoading] = useState(false)
  const [ayahIndex, setAyahIndex] = useState(0)
  const [reminderIndex, setReminderIndex] = useState(0)

  const profile = loadProfile()
  const calcMethod = profile.calculationMethod || 'ISNA'

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const handleOrientation = (event) => {
      const heading =
        typeof event.webkitCompassHeading === 'number'
          ? event.webkitCompassHeading
          : typeof event.alpha === 'number'
            ? (360 - event.alpha) % 360
            : null
      if (heading !== null && !Number.isNaN(heading)) {
        setHasCompass(true)
        setDeviceHeading((prev) => {
          if (prev === null) return Math.round(heading)
          return Math.abs(prev - heading) >= 1 ? Math.round(heading) : prev
        })
      }
    }
    window.addEventListener('deviceorientationabsolute', handleOrientation)
    window.addEventListener('deviceorientation', handleOrientation)
    return () => {
      window.removeEventListener('deviceorientationabsolute', handleOrientation)
      window.removeEventListener('deviceorientation', handleOrientation)
    }
  }, [])

  const handleFindQibla = async () => {
    setQiblaError('')
    if (
      typeof DeviceOrientationEvent !== 'undefined' &&
      typeof DeviceOrientationEvent.requestPermission === 'function'
    ) {
      try {
        await DeviceOrientationEvent.requestPermission()
      } catch {
        // Ignore if user declines orientation permission
      }
    }
    if (!navigator.geolocation) {
      setQiblaError('Geolocation is not supported by your browser.')
      return
    }
    setQiblaLoading(true)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        saveLocation(latitude, longitude)
        setCoords({ lat: latitude, lng: longitude, isDefault: false })
        const bearing = calculateQiblaBearing(latitude, longitude)
        setQiblaBearing(bearing)
        setQiblaLoading(false)
      },
      (err) => {
        setQiblaLoading(false)
        if (err.code === 1) {
          setQiblaError('Location permission denied. Please allow location access.')
        } else {
          setQiblaError('Unable to retrieve your location. Please try again.')
        }
      },
      { enableHighAccuracy: true, timeout: 10000 }
    )
  }

  const todayLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

  const timeString = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  })
  const timezoneName = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time'
  const needleRotation =
    qiblaBearing !== null
      ? (qiblaBearing - (deviceHeading ?? 0) + 360) % 360
      : 0
  const qiblaStatus =
    qiblaError || getQiblaAlignmentText(qiblaBearing, deviceHeading, hasCompass)

  const nextPrayer = getNextPrayerInfo(coords.lat, coords.lng, calcMethod, now)
  const currentAyah = AUTHENTIC_AYAHS[ayahIndex]
  const currentReminder = DAILY_REMINDERS[reminderIndex]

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
                Your personal Islamic daily companion.
              </p>
            </div>
          </section>

          {/* Row 1: Live Local Time & Qibla Direction */}
          <section className="dashboard-stats-grid" aria-label="Time and Qibla">
            <article className="dash-card">
              <div className="dash-card__header">
                <span className="dash-card__eyebrow">Live Local Time</span>
                <span className="dash-badge">{timezoneName}</span>
              </div>
              <div className="clock-big-time">{timeString}</div>
              <p className="dash-card__muted">{todayLabel}</p>
            </article>

            <article className="dash-card qibla-card">
              <div className="qibla-info">
                <span className="dash-card__eyebrow">Qibla Direction</span>
                <div className="qibla-degrees">
                  {qiblaBearing !== null ? `${qiblaBearing}° N` : '—°'}
                </div>
                <p className="dash-card__muted" style={{ marginBottom: '12px' }}>
                  {qiblaStatus}
                </p>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={handleFindQibla}
                  disabled={qiblaLoading}
                >
                  {qiblaLoading ? 'Locating...' : 'Find Qibla'}
                </button>
              </div>

              <div className="qibla-compass" aria-label="Qibla compass">
                <span className="qibla-compass__n">N</span>
                <span className="qibla-compass__makkah">Makkah</span>
                <div
                  className="qibla-needle-wrap"
                  style={{ transform: `rotate(${needleRotation}deg)` }}
                >
                  <div className="qibla-needle" />
                </div>
                <div className="qibla-center-dot" />
              </div>
            </article>
          </section>

          {/* Row 2: Next Prayer Countdown */}
          <section style={{ marginBottom: '24px' }} aria-label="Next Prayer Countdown">
            <article className="dash-card next-prayer-card">
              <div>
                <span className="dash-card__eyebrow">
                  Time Until Next Prayer ({calcMethod})
                </span>
                <p className="dash-card__muted" style={{ marginTop: '6px' }}>
                  {coords.isDefault
                    ? 'Location not yet granted. Tap "Find Qibla" above for your exact prayer times.'
                    : 'Calculated for your current location.'}
                </p>
              </div>
              <div className="next-prayer-countdown" aria-live="polite">
                {nextPrayer.countdown}
              </div>
            </article>
          </section>

          {/* Row 3: Ayah of the Day & Daily Islamic Reminder */}
          <section className="dashboard-main-grid" aria-label="Daily Inspiration">
            <article className="dash-card">
              <div className="dash-card__header">
                <span className="dash-card__eyebrow">Ayah of the Day</span>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() =>
                    setAyahIndex((i) => (i + 1) % AUTHENTIC_AYAHS.length)
                  }
                >
                  Next Ayah
                </button>
              </div>
              <p className="ayah-arabic" dir="rtl" lang="ar">
                {currentAyah.arabic}
              </p>
              <p className="ayah-translation">“{currentAyah.translation}”</p>
              <p className="dash-card__muted">{currentAyah.reference}</p>
            </article>

            <article className="dash-card">
              <div className="dash-card__header">
                <span className="dash-card__eyebrow">Daily Islamic Reminder</span>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() =>
                    setReminderIndex((i) => (i + 1) % DAILY_REMINDERS.length)
                  }
                >
                  Next Reminder
                </button>
              </div>
              <h2 className="dash-card__title" style={{ marginBottom: '10px' }}>
                {currentReminder.title}
              </h2>
              <p className="reminder-body">{currentReminder.text}</p>
              <p className="dash-card__muted">{currentReminder.source}</p>
            </article>
          </section>
        </div>
      </main>
    </div>
  )
}
