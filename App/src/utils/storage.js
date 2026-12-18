import AsyncStorage from '@react-native-async-storage/async-storage'
import * as SecureStore from 'expo-secure-store'
import { Platform } from 'react-native'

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
  { id: 'dhikr', name: 'Morning & Evening Dhikr', category: 'Dhikr', done: false },
  { id: 'reading', name: '20 Min Beneficial Reading', category: 'Reading', done: false },
  { id: 'routine', name: 'Drink 8 Glasses Water', category: 'Daily Routine', done: false },
  { id: 'darood', name: 'Recite Darood Sharif', category: 'Dhikr', done: false },
]

export const DEFAULT_REMINDERS = {
  prayers: [
    { id: 'fajr', name: 'Fajr', enabled: false, time: '05:15 AM' },
    { id: 'dhuhr', name: 'Dhuhr', enabled: false, time: '12:25 PM' },
    { id: 'asr', name: 'Asr', enabled: false, time: '03:40 PM' },
    { id: 'maghrib', name: 'Maghrib', enabled: false, time: '05:50 PM' },
    { id: 'isha', name: 'Isha', enabled: false, time: '07:20 PM' },
  ],
  habits: [
    { id: 'adhkar', name: 'Morning Adhkar', enabled: false, time: '05:35 AM' },
    { id: 'quran', name: 'Qur’an Reading', enabled: false, time: '06:15 PM' },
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
  SESSION: 'noortrack_session_v1',
  REMEMBERED_EMAIL: 'noortrack_remembered_email_v1',
}

export async function saveRememberedEmail(email, rememberMe) {
  try {
    if (rememberMe && email) {
      await AsyncStorage.setItem(
        KEYS.REMEMBERED_EMAIL,
        email.trim().toLowerCase()
      )
    } else {
      await AsyncStorage.removeItem(KEYS.REMEMBERED_EMAIL)
    }
  } catch {
    // ignore storage errors
  }
}

export async function loadRememberedEmail() {
  try {
    return (await AsyncStorage.getItem(KEYS.REMEMBERED_EMAIL)) || ''
  } catch {
    return ''
  }
}

export function hashPassword(password) {
  let hash = 2166136261
  for (let i = 0; i < password.length; i += 1) {
    hash ^= password.charCodeAt(i)
    hash = Math.imul(hash, 16777619)
  }
  return `nt_${(hash >>> 0).toString(16)}_${password.length}`
}

export async function saveSession(session, rememberMe) {
  if (!rememberMe) {
    await clearSession()
    return
  }
  const payload = JSON.stringify({
    name: session.name,
    email: session.email,
    remembered: true,
    createdAt: Date.now(),
  })
  try {
    if (Platform.OS === 'web') {
      await AsyncStorage.setItem(KEYS.SESSION, payload)
    } else {
      await SecureStore.setItemAsync(KEYS.SESSION, payload)
    }
  } catch {
    // ignore storage errors
  }
}

export async function loadSession() {
  try {
    const raw =
      Platform.OS === 'web'
        ? await AsyncStorage.getItem(KEYS.SESSION)
        : await SecureStore.getItemAsync(KEYS.SESSION)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore storage errors
  }
  return null
}

export async function clearSession() {
  try {
    if (Platform.OS === 'web') {
      await AsyncStorage.removeItem(KEYS.SESSION)
    } else {
      await SecureStore.deleteItemAsync(KEYS.SESSION)
    }
  } catch {
    // ignore storage errors
  }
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

async function getUserKey(baseKey) {
  const profile = await loadProfile()
  const email = profile?.email?.trim().toLowerCase() || 'guest'
  return `${baseKey}_v2_${email}`
}

export async function loadPrayerRecords() {
  try {
    const key = await getUserKey(KEYS.PRAYERS)
    const raw = await AsyncStorage.getItem(key)
    if (!raw) {
      return {}
    }
    return JSON.parse(raw)
  } catch {
    return {}
  }
}

export async function savePrayerRecords(records) {
  try {
    const key = await getUserKey(KEYS.PRAYERS)
    await AsyncStorage.setItem(key, JSON.stringify(records))
  } catch {
    // ignore storage errors
  }
}

export async function loadHabits() {
  try {
    const key = await getUserKey(KEYS.HABITS)
    const raw = await AsyncStorage.getItem(key)
    if (!raw) {
      await AsyncStorage.setItem(key, JSON.stringify(DEFAULT_HABITS))
      return DEFAULT_HABITS
    }
    return JSON.parse(raw)
  } catch {
    return DEFAULT_HABITS
  }
}

export async function saveHabits(habits) {
  try {
    const key = await getUserKey(KEYS.HABITS)
    await AsyncStorage.setItem(key, JSON.stringify(habits))
  } catch {
    // ignore storage errors
  }
}

export async function loadReminders() {
  try {
    const key = await getUserKey(KEYS.REMINDERS)
    const raw = await AsyncStorage.getItem(key)
    if (!raw) {
      await AsyncStorage.setItem(key, JSON.stringify(DEFAULT_REMINDERS))
      return DEFAULT_REMINDERS
    }
    return JSON.parse(raw)
  } catch {
    return DEFAULT_REMINDERS
  }
}

export async function saveReminders(reminders) {
  try {
    const key = await getUserKey(KEYS.REMINDERS)
    await AsyncStorage.setItem(key, JSON.stringify(reminders))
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
