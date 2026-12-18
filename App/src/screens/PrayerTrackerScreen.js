import { useCallback, useState } from 'react'
import { useFocusEffect } from '@react-navigation/native'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { CheckIcon } from '../components/Icons'
import ScreenLayout from '../components/ScreenLayout'
import { COLORS, RADII } from '../theme/tokens'
import {
  formatReadableDate,
  getDateKey,
  getDayRecord,
  loadPrayerRecords,
  loadProfile,
  savePrayerRecords,
  shiftDateKey,
} from '../utils/storage'
import { getPrayerSchedule, loadSavedLocation } from '../utils/prayerTimes'

export default function PrayerTrackerScreen() {
  const todayKey = getDateKey()
  const [selectedDate, setSelectedDate] = useState(todayKey)
  const [records, setRecords] = useState({})
  const [coords, setCoords] = useState({ lat: 21.4225, lng: 39.8262 })
  const [calcMethod, setCalcMethod] = useState('ISNA')

  useFocusEffect(
    useCallback(() => {
      loadPrayerRecords().then(setRecords)
      loadSavedLocation().then((saved) => {
        if (saved) setCoords(saved)
      })
      loadProfile().then((p) => {
        if (p.calculationMethod) setCalcMethod(p.calculationMethod)
      })
    }, [])
  )

  const [y, m, d] = selectedDate.split('-').map(Number)
  const { prayers: dynamicPrayers, sunrise } = getPrayerSchedule(
    coords.lat,
    coords.lng,
    calcMethod,
    new Date(y, m - 1, d)
  )

  const dayRecord = getDayRecord(records, selectedDate)
  const completedCount = dynamicPrayers.filter((p) => dayRecord[p.id]).length
  const progressPct = Math.round((completedCount / dynamicPrayers.length) * 100)

  const togglePrayer = async (prayerId) => {
    const updated = {
      ...records,
      [selectedDate]: {
        ...dayRecord,
        [prayerId]: !dayRecord[prayerId],
      },
    }
    setRecords(updated)
    await savePrayerRecords(updated)
  }

  return (
    <ScreenLayout eyebrow="Daily Salah Log" title="Prayer Tracker">

        {/* Date Picker Row */}
        <View style={styles.dateRow}>
          <TouchableOpacity
            style={styles.dateBtn}
            onPress={() => setSelectedDate((d) => shiftDateKey(d, -1))}
          >
            <Text style={styles.dateBtnText}>Prev Day</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dateBtn}
            onPress={() => setSelectedDate(todayKey)}
          >
            <Text style={styles.dateBtnText}>Today</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.dateBtn}
            onPress={() => setSelectedDate((d) => shiftDateKey(d, 1))}
          >
            <Text style={styles.dateBtnText}>Next Day</Text>
          </TouchableOpacity>
        </View>

        {/* Progress Card */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>{formatReadableDate(selectedDate)}</Text>
            <Text style={styles.badge}>{progressPct}%</Text>
          </View>
          <Text style={styles.muted}>
            {completedCount} Completed • {5 - completedCount} Remaining
          </Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
          </View>
        </View>

        {/* Sunrise */}
        <View style={[styles.card, { paddingVertical: 14 }]}>
          <View style={[styles.rowBetween, { marginBottom: 0 }]}>
            <Text style={styles.prayerName}>Sunrise</Text>
            <Text style={styles.badge}>{sunrise}</Text>
          </View>
        </View>

        {/* Five Prayers */}
        {dynamicPrayers.map((prayer) => {
          const done = dayRecord[prayer.id]
          return (
            <View
              key={prayer.id}
              style={[styles.prayerRow, done && styles.prayerRowDone]}
            >
              <View style={styles.prayerLeft}>
                <View style={[styles.checkBox, done && styles.checkBoxDone]}>
                  {done && <CheckIcon size={14} />}
                </View>
                <View>
                  <Text style={styles.prayerName}>{prayer.name}</Text>
                  <Text style={styles.prayerTime}>{prayer.time}</Text>
                </View>
              </View>
              <TouchableOpacity
                style={[styles.actionBtn, done ? styles.undoBtn : styles.doneBtn]}
                onPress={() => togglePrayer(prayer.id)}
              >
                <Text style={done ? styles.undoBtnText : styles.doneBtnText}>
                  {done ? 'Undo' : 'Mark Done'}
                </Text>
              </TouchableOpacity>
            </View>
          )
        })}
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.cream100 },
  container: { padding: 20, paddingBottom: 32 },
  eyebrow: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.sage700,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.ink900, marginBottom: 14 },
  dateRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  dateBtn: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    justifyContent: 'center',
  },
  dateBtnText: { fontSize: 15, fontWeight: '600', color: COLORS.ink900 },
  card: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.lg,
    padding: 18,
    marginBottom: 16,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  cardTitle: { fontSize: 19, fontWeight: '700', color: COLORS.ink900 },
  badge: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.sage800,
    backgroundColor: COLORS.sage100,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  muted: { fontSize: 16, color: COLORS.ink700, marginBottom: 10 },
  progressTrack: {
    height: 10,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sage100,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: COLORS.sage700 },
  prayerRow: {
    minHeight: 68,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.md,
    padding: 14,
    marginBottom: 10,
  },
  prayerRowDone: { backgroundColor: COLORS.sage50, borderColor: COLORS.sage200 },
  prayerLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  checkBox: {
    width: 26,
    height: 26,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: COLORS.sage600,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBoxDone: { backgroundColor: COLORS.sage700, borderColor: COLORS.sage700 },
  prayerName: { fontSize: 17, fontWeight: '700', color: COLORS.ink900 },
  prayerTime: { fontSize: 14, color: COLORS.ink500 },
  actionBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: RADII.pill,
    justifyContent: 'center',
  },
  doneBtn: { backgroundColor: COLORS.sage700 },
  undoBtn: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.sage400,
  },
  doneBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.cream50 },
  undoBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.sage800 },
})
