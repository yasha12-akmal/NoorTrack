import { loadSession } from './authSession'

export const HABIT_CATEGORIES = [
  'Quran Reading',
  'Dhikr',
  'Reading',
  'Daily Routine',
]

function getHabitsKey() {
  const email = loadSession()?.email?.trim().toLowerCase() || 'guest'
  return `noortrack_habits_v2_${email}`
}

export const DEFAULT_HABITS = [
  { id: 'quran', name: 'Read 4 Pages Qur’an', category: 'Quran Reading', done: false },
  { id: 'dhikr', name: 'Morning & Evening Dhikr', category: 'Dhikr', done: false },
  { id: 'reading', name: '20 Min Beneficial Reading', category: 'Reading', done: false },
  { id: 'routine', name: 'Drink 8 Glasses Water', category: 'Daily Routine', done: false },
  { id: 'darood', name: 'Recite Darood Sharif', category: 'Dhikr', done: false },
]

export function loadHabits() {
  try {
    const raw = localStorage.getItem(getHabitsKey())
    if (!raw) {
      localStorage.setItem(getHabitsKey(), JSON.stringify(DEFAULT_HABITS))
      return DEFAULT_HABITS
    }
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) {
      return parsed
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_HABITS
}

export function saveHabits(habits) {
  try {
    localStorage.setItem(getHabitsKey(), JSON.stringify(habits))
  } catch {
    // ignore storage errors
  }
}
