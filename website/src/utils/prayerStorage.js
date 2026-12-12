export const PRAYER_META = [
  { id: 'fajr', name: 'Fajr', time: '05:18 AM' },
  { id: 'dhuhr', name: 'Dhuhr', time: '12:25 PM' },
  { id: 'asr', name: 'Asr', time: '03:42 PM' },
  { id: 'maghrib', name: 'Maghrib', time: '05:54 PM' },
  { id: 'isha', name: 'Isha', time: '07:20 PM' },
]

const RECORDS_STORAGE_KEY = 'noortrack_prayer_records_v1'

export function getDateKey(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function shiftDateKey(dateKey, deltaDays) {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  dt.setDate(dt.getDate() + deltaDays)
  return getDateKey(dt)
}

export function formatReadableDate(dateKey) {
  const [y, m, d] = dateKey.split('-').map(Number)
  const dt = new Date(y, m - 1, d)
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function buildSeedRecords() {
  const today = new Date()
  const seed = {}
  const samplePatterns = [
    { fajr: true, dhuhr: true, asr: false, maghrib: false, isha: false }, // today
    { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
    { fajr: true, dhuhr: true, asr: true, maghrib: false, isha: true },
    { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
    { fajr: false, dhuhr: true, asr: true, maghrib: true, isha: true },
    { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: false },
    { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true },
  ]

  samplePatterns.forEach((pattern, offset) => {
    const dt = new Date(today)
    dt.setDate(today.getDate() - offset)
    seed[getDateKey(dt)] = pattern
  })

  return seed
}

export function loadPrayerRecords() {
  try {
    const raw = localStorage.getItem(RECORDS_STORAGE_KEY)
    if (!raw) {
      const seeded = buildSeedRecords()
      localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(seeded))
      return seeded
    }
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object') {
      return parsed
    }
  } catch {
    // ignore storage errors
  }
  return buildSeedRecords()
}

export function savePrayerRecords(records) {
  try {
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records))
  } catch {
    // ignore storage errors
  }
}

export function getDayRecord(records, dateKey) {
  const existing = records[dateKey]
  if (existing && typeof existing === 'object') {
    return {
      fajr: Boolean(existing.fajr),
      dhuhr: Boolean(existing.dhuhr),
      asr: Boolean(existing.asr),
      maghrib: Boolean(existing.maghrib),
      isha: Boolean(existing.isha),
    }
  }
  return { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false }
}
