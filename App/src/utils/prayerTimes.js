import AsyncStorage from '@react-native-async-storage/async-storage'
import { CalculationMethod, Coordinates, PrayerTimes } from 'adhan'

const LOCATION_STORAGE_KEY = 'noortrack_location_v1'

export async function loadSavedLocation() {
  try {
    const raw = await AsyncStorage.getItem(LOCATION_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw)
      if (typeof parsed.lat === 'number' && typeof parsed.lng === 'number') {
        return { lat: parsed.lat, lng: parsed.lng, isDefault: false }
      }
    }
  } catch {
    // ignore storage errors
  }
  return null
}

export async function saveLocation(lat, lng) {
  try {
    await AsyncStorage.setItem(LOCATION_STORAGE_KEY, JSON.stringify({ lat, lng }))
  } catch {
    // ignore storage errors
  }
}

function getParams(methodKey) {
  switch (methodKey) {
    case 'Karachi':
      return CalculationMethod.Karachi()
    case 'MWL':
      return CalculationMethod.MuslimWorldLeague()
    case 'UmmAlQura':
      return CalculationMethod.UmmAlQura()
    case 'ISNA':
    default:
      return CalculationMethod.NorthAmerica()
  }
}

function formatPrayerTime(date) {
  return date.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  })
}

export function getPrayerSchedule(lat, lng, methodKey = 'ISNA', date = new Date()) {
  const coords = new Coordinates(lat, lng)
  const params = getParams(methodKey)
  const times = new PrayerTimes(coords, date, params)

  return {
    sunrise: formatPrayerTime(times.sunrise),
    prayers: [
      { id: 'fajr', name: 'Fajr', time: formatPrayerTime(times.fajr), date: times.fajr },
      { id: 'dhuhr', name: 'Dhuhr', time: formatPrayerTime(times.dhuhr), date: times.dhuhr },
      { id: 'asr', name: 'Asr', time: formatPrayerTime(times.asr), date: times.asr },
      { id: 'maghrib', name: 'Maghrib', time: formatPrayerTime(times.maghrib), date: times.maghrib },
      { id: 'isha', name: 'Isha', time: formatPrayerTime(times.isha), date: times.isha },
    ],
  }
}

export function getNextPrayerInfo(lat, lng, methodKey = 'ISNA', now = new Date()) {
  const { prayers } = getPrayerSchedule(lat, lng, methodKey, now)
  let next = prayers.find((item) => item.date > now)

  if (!next) {
    const tomorrow = new Date(now)
    tomorrow.setDate(now.getDate() + 1)
    const tomorrowSchedule = getPrayerSchedule(lat, lng, methodKey, tomorrow)
    next = tomorrowSchedule.prayers[0]
  }

  const diffMs = Math.max(0, next.date.getTime() - now.getTime())
  const totalSec = Math.floor(diffMs / 1000)
  const hrs = String(Math.floor(totalSec / 3600)).padStart(2, '0')
  const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0')
  const secs = String(totalSec % 60).padStart(2, '0')

  return {
    name: next.name,
    formattedTime: next.time,
    countdown: `${hrs}h : ${mins}m : ${secs}s`,
  }
}

export function getQiblaAlignmentText(qiblaBearing, deviceHeading, hasCompass) {
  if (qiblaBearing === null) return 'Tap "Find Qibla" to detect direction.'
  if (!hasCompass || deviceHeading === null) {
    return `Qibla is ${qiblaBearing}° from North (live compass unavailable).`
  }
  const diff = ((qiblaBearing - deviceHeading + 540) % 360) - 180
  const absDiff = Math.round(Math.abs(diff))
  if (absDiff <= 5) return 'You are facing Qibla'
  if (diff > 5) return `Turn right ${absDiff}°`
  return `Turn left ${absDiff}°`
}
