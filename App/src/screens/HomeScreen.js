import { useCallback, useEffect, useState } from 'react'
import { useFocusEffect } from '@react-navigation/native'
import * as Location from 'expo-location'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import ScreenLayout from '../components/ScreenLayout'
import { COLORS, RADII } from '../theme/tokens'
import { AUTHENTIC_AYAHS, DAILY_REMINDERS } from '../utils/companionData'
import {
  getNextPrayerInfo,
  getQiblaAlignmentText,
  loadSavedLocation,
  saveLocation,
} from '../utils/prayerTimes'
import { calculateQiblaBearing } from '../utils/qibla'
import { loadProfile } from '../utils/storage'

export default function HomeScreen({ userName }) {
  const [displayName, setDisplayName] = useState(userName || '')
  const [calcMethod, setCalcMethod] = useState('ISNA')
  const [now, setNow] = useState(() => new Date())
  const [coords, setCoords] = useState({ lat: 21.4225, lng: 39.8262, isDefault: true })
  const [qiblaBearing, setQiblaBearing] = useState(null)
  const [deviceHeading, setDeviceHeading] = useState(null)
  const [hasCompass, setHasCompass] = useState(false)
  const [qiblaError, setQiblaError] = useState('')
  const [qiblaLoading, setQiblaLoading] = useState(false)
  const [ayahIndex, setAyahIndex] = useState(0)
  const [reminderIndex, setReminderIndex] = useState(0)

  useFocusEffect(
    useCallback(() => {
      loadProfile().then((p) => {
        if (p.name) setDisplayName(p.name)
        if (p.calculationMethod) setCalcMethod(p.calculationMethod)
      })
      loadSavedLocation().then((saved) => {
        if (saved) {
          setCoords(saved)
          setQiblaBearing(calculateQiblaBearing(saved.lat, saved.lng))
        }
      })
    }, [])
  )

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    let sub = null
    Location.watchHeadingAsync((headingObj) => {
      const h =
        headingObj.trueHeading >= 0 ? headingObj.trueHeading : headingObj.magHeading
      if (typeof h === 'number' && !Number.isNaN(h)) {
        setHasCompass(true)
        setDeviceHeading((prev) => {
          if (prev === null) return Math.round(h)
          return Math.abs(prev - h) >= 2 ? Math.round(h) : prev
        })
      }
    })
      .then((s) => {
        sub = s
      })
      .catch(() => {
        setHasCompass(false)
      })
    return () => {
      if (sub) sub.remove()
    }
  }, [])

  const handleFindQibla = async () => {
    try {
      setQiblaLoading(true)
      setQiblaError('')
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== 'granted') {
        setQiblaError('Location permission denied. Enable it in settings.')
        setQiblaLoading(false)
        return
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      })
      const { latitude, longitude } = pos.coords
      await saveLocation(latitude, longitude)
      setCoords({ lat: latitude, lng: longitude, isDefault: false })
      setQiblaBearing(calculateQiblaBearing(latitude, longitude))
    } catch {
      setQiblaError('Unable to retrieve location. Please try again.')
    } finally {
      setQiblaLoading(false)
    }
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
  const timezoneName = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local'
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
    <ScreenLayout
      eyebrow={todayLabel}
      title={`Assalamu Alaikum${displayName ? `, ${displayName}` : ''}`}
    >
      {/* Live Local Time */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardEyebrow}>Live Local Time</Text>
          <Text style={styles.badge}>{timezoneName}</Text>
        </View>
        <Text style={styles.clockText}>{timeString}</Text>
        <Text style={styles.itemSub}>{todayLabel}</Text>
      </View>

      {/* Qibla Direction */}
      <View style={styles.qiblaCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.cardEyebrow}>Qibla Direction</Text>
          <Text style={styles.qiblaDeg}>
            {qiblaBearing !== null ? `${qiblaBearing}° N` : '—°'}
          </Text>
          <Text style={styles.qiblaStatus}>{qiblaStatus}</Text>
          <TouchableOpacity
            style={styles.qiblaBtn}
            onPress={handleFindQibla}
            disabled={qiblaLoading}
          >
            <Text style={styles.qiblaBtnText}>
              {qiblaLoading ? 'Locating...' : 'Find Qibla'}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.compassCircle}>
          <Text style={styles.compassN}>N</Text>
          <Text style={styles.compassMakkah}>Makkah</Text>
          <View
            style={[
              styles.needleWrap,
              { transform: [{ rotate: `${needleRotation}deg` }] },
            ]}
          >
            <View style={styles.needleArrow} />
          </View>
          <View style={styles.compassCenter} />
        </View>
      </View>

      {/* Next Prayer Countdown */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardEyebrow}>
            Time Until Next Prayer ({calcMethod})
          </Text>
        </View>
        <Text style={styles.countdownText}>{nextPrayer.countdown}</Text>
        <Text style={styles.itemSub}>
          {coords.isDefault
            ? 'Using default coordinates. Tap "Find Qibla" above for your location.'
            : 'Calculated for your current location.'}
        </Text>
      </View>

      {/* Ayah of the Day */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardEyebrow}>Ayah of the Day</Text>
          <TouchableOpacity
            style={styles.smallBtn}
            onPress={() => setAyahIndex((i) => (i + 1) % AUTHENTIC_AYAHS.length)}
          >
            <Text style={styles.smallBtnText}>Next Ayah</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.ayahArabic}>{currentAyah.arabic}</Text>
        <Text style={styles.ayahTranslation}>“{currentAyah.translation}”</Text>
        <Text style={styles.itemSub}>{currentAyah.reference}</Text>
      </View>

      {/* Daily Islamic Reminder */}
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={styles.cardEyebrow}>Daily Islamic Reminder</Text>
          <TouchableOpacity
            style={styles.smallBtn}
            onPress={() =>
              setReminderIndex((i) => (i + 1) % DAILY_REMINDERS.length)
            }
          >
            <Text style={styles.smallBtnText}>Next Reminder</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.reminderTitle}>{currentReminder.title}</Text>
        <Text style={styles.reminderText}>{currentReminder.text}</Text>
        <Text style={styles.itemSub}>{currentReminder.source}</Text>
      </View>
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.md,
    padding: 14,
    marginBottom: 12,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardEyebrow: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.sage700,
    textTransform: 'uppercase',
  },
  badge: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.sage800,
    backgroundColor: COLORS.sage100,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADII.pill,
  },
  clockText: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.ink900,
    marginBottom: 2,
  },
  itemSub: { fontSize: 13, color: COLORS.ink500 },
  qiblaCard: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.md,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 12,
  },
  qiblaDeg: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.ink900,
    marginVertical: 2,
  },
  qiblaStatus: { fontSize: 13, color: COLORS.ink500, marginBottom: 8 },
  qiblaBtn: {
    minHeight: 38,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sage700,
    alignSelf: 'flex-start',
    justifyContent: 'center',
  },
  qiblaBtnText: { fontSize: 14, fontWeight: '700', color: COLORS.cream50 },
  compassCircle: {
    width: 84,
    height: 84,
    borderRadius: 42,
    backgroundColor: COLORS.sage50,
    borderWidth: 2,
    borderColor: COLORS.sage400,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compassN: {
    position: 'absolute',
    top: 3,
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.ink500,
  },
  compassMakkah: {
    position: 'absolute',
    bottom: 3,
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.sage800,
    textTransform: 'uppercase',
  },
  needleWrap: {
    position: 'absolute',
    inset: 0,
    alignItems: 'center',
    paddingTop: 14,
  },
  needleArrow: {
    width: 0,
    height: 0,
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderBottomWidth: 26,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: COLORS.sage700,
  },
  compassCenter: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.amber500,
  },
  nextPrayerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.ink900,
    marginBottom: 4,
  },
  countdownText: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.sage700,
    marginBottom: 4,
  },
  smallBtn: {
    minHeight: 32,
    paddingHorizontal: 10,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sage100,
    justifyContent: 'center',
  },
  smallBtnText: { fontSize: 12, fontWeight: '700', color: COLORS.sage800 },
  ayahArabic: {
    fontSize: 20,
    lineHeight: 32,
    color: COLORS.sage800,
    textAlign: 'right',
    marginBottom: 8,
  },
  ayahTranslation: {
    fontSize: 14.5,
    lineHeight: 21,
    fontWeight: '600',
    color: COLORS.ink900,
    marginBottom: 6,
  },
  reminderTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink900,
    marginBottom: 4,
  },
  reminderText: {
    fontSize: 14.5,
    lineHeight: 21,
    color: COLORS.ink700,
    marginBottom: 6,
  },
})
