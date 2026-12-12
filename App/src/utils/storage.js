import AsyncStorage from '@react-native-async-storage/async-storage'

export const PRAYER_META = [
  { id: 'fajr', name: 'Fajr', time: '05:18 AM' },
  { id: 'dhuhr', name: 'Dhuhr', time: '12:25 PM' },
  { id: 'asr', name: 'Asr', time: '03:42 PM' },
  { id: 'maghrib', name: 'Maghrib', time: '05:54 PM' },
  { id: 'isha', name: 'Isha', time: '07:20 PM' },
]

export const HABIT_CATEGORIES = [
  'Quran Reading',
  'Dhikr',
  'Reading',
  'Daily Routine',
]

export const DEFAULT_HABITS = [
  { id: 'quran', name: 'Read 4 Pages Qur’an', category: 'Quran Reading', done: false },
  { id: 'dhikr', name: 'Morning & Evening Dhikr', category: 'Dhikr', done: true },
  { id: 'reading', name: '20 Min Beneficial Reading', category: 'Reading', done: false },
  { id: 'routine', name: 'Drink 8 Glasses Water', category: 'Daily Routine', done: true },
]

export const DEFAULT_REMINDERS = {
  prayers: [
    { id: 'fajr', name: 'Fajr', enabled: true, time: '05:15 AM' },
    { id: 'dhuhr', name: 'Dhuhr', enabled: true, time: '12:25 PM' },
    { id: 'asr', name: 'Asr', enabled: true, time: '03:40 PM' },
    { id: 'maghrib', name: 'Maghrib', enabled: true, time: '05:50 PM' },
    { id: 'isha', name: 'Isha', enabled: true, time: '07:20 PM' },
  ],
  habits: [
    { id: 'adhkar', name: 'Morning Adhkar', enabled: true, time: '05:35 AM' },
    { id: 'quran', name: 'Qur’an Reading', enabled: true, time: '06:15 PM' },
    { id: 'dhikr', name: 'Evening Dhikr', enabled: false, time: '08:30 PM' },
  ],
}

export const DEFAULT_PROFILE = {
  name: '',
  email: '',
  mercyDays: true,
  timeFormat: '12h',
  calculationMethod: 'ISNA',
}

const KEYS = {
  PRAYERS: 'noortrack_prayer_records_v1',
  HABITS: 'noortrack_habits_v1',
  REMINDERS: 'noortrack_reminders_v1',
  PROFILE: 'noortrack_profile_v1',
  ACCOUNTS: 'noortrack_accounts_v1',
}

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

export function deriveNameFromEmail(email = '') {
  const localPart = email.split('@')[0]?.trim() || ''
  if (!localPart) return ''
  return localPart.charAt(0).toUpperCase() + localPart.slice(1)
}

function buildSeedRecords() {
  const today = new Date()
  const seed = {}
  const samplePatterns = [
    { fajr: true, dhuhr: true, asr: false, maghrib: false, isha: false },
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

export async function loadPrayerRecords() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.PRAYERS)
    if (!raw) {
      const seeded = buildSeedRecords()
      await AsyncStorage.setItem(KEYS.PRAYERS, JSON.stringify(seeded))
      return seeded
    }
    return JSON.parse(raw)
  } catch {
    return buildSeedRecords()
  }
}

export async function savePrayerRecords(records) {
  try {
    await AsyncStorage.setItem(KEYS.PRAYERS, JSON.stringify(records))
  } catch {
    // ignore storage errors
  }
}

export async function loadHabits() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.HABITS)
    if (!raw) {
      await AsyncStorage.setItem(KEYS.HABITS, JSON.stringify(DEFAULT_HABITS))
      return DEFAULT_HABITS
    }
    return JSON.parse(raw)
  } catch {
    return DEFAULT_HABITS
  }
}

export async function saveHabits(habits) {
  try {
    await AsyncStorage.setItem(KEYS.HABITS, JSON.stringify(habits))
  } catch {
    // ignore storage errors
  }
}

export async function loadReminders() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.REMINDERS)
    if (!raw) {
      await AsyncStorage.setItem(KEYS.REMINDERS, JSON.stringify(DEFAULT_REMINDERS))
      return DEFAULT_REMINDERS
    }
    return JSON.parse(raw)
  } catch {
    return DEFAULT_REMINDERS
  }
}

export async function saveReminders(reminders) {
  try {
    await AsyncStorage.setItem(KEYS.REMINDERS, JSON.stringify(reminders))
  } catch {
    // ignore storage errors
  }
}

export async function loadProfile() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.PROFILE)
    if (raw) {
      return { ...DEFAULT_PROFILE, ...JSON.parse(raw) }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PROFILE
}

export async function saveProfile(profile) {
  try {
    await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile))
  } catch {
    // ignore storage errors
  }
}

export async function loadAccounts() {
  try {
    const raw = await AsyncStorage.getItem(KEYS.ACCOUNTS)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {
    // ignore storage errors
  }
  return []
}

export async function saveAccounts(accounts) {
  try {
    await AsyncStorage.setItem(KEYS.ACCOUNTS, JSON.stringify(accounts))
  } catch {
    // ignore storage errors
  }
}

export function computeStreakStats(records) {
  const todayKey = getDateKey()
  const sortedKeys = Object.keys(records).sort()

  let totalCompletedPrayers = 0
  let hasFullDay = false

  sortedKeys.forEach((key) => {
    const rec = getDayRecord(records, key)
    const count = PRAYER_META.filter((p) => rec[p.id]).length
    totalCompletedPrayers += count
    if (count === 5) hasFullDay = true
  })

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
      if (running > longestStreak) longestStreak = running
      prevKey = key
    } else {
      running = 0
      prevKey = null
    }
  })

  return { currentStreak, longestStreak, totalCompletedPrayers, hasFullDay }
}
