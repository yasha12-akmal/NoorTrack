import { useCallback, useState } from 'react'
import { useFocusEffect } from '@react-navigation/native'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import ScreenLayout from '../components/ScreenLayout'
import { COLORS, RADII } from '../theme/tokens'
import {
  formatReadableDate,
  getDateKey,
  getDayRecord,
  loadPrayerRecords,
  PRAYER_META,
  shiftDateKey,
} from '../utils/storage'

export default function PrayerHistoryScreen() {
  const todayKey = getDateKey()
  const [selectedDate, setSelectedDate] = useState(todayKey)
  const [period, setPeriod] = useState('weekly')
  const [records, setRecords] = useState({})

  useFocusEffect(
    useCallback(() => {
      loadPrayerRecords().then(setRecords)
    }, [])
  )

  const periodDaysCount = period === 'weekly' ? 7 : 30
  const periodKeys = Array.from({ length: periodDaysCount }, (_, idx) =>
    shiftDateKey(selectedDate, -idx)
  )

  let totalCompleted = 0
  const totalPossible = periodDaysCount * PRAYER_META.length

  const daySummaries = periodKeys.map((dateKey) => {
    const dayRec = getDayRecord(records, dateKey)
    const completed = PRAYER_META.filter((p) => dayRec[p.id]).length
    totalCompleted += completed
    return { dateKey, record: dayRec, completed }
  })

  const totalMissed = totalPossible - totalCompleted
  const periodPct = Math.round((totalCompleted / totalPossible) * 100)
  const selectedDayRecord = getDayRecord(records, selectedDate)
  const selectedCompleted = PRAYER_META.filter((p) => selectedDayRecord[p.id]).length

  return (
    <ScreenLayout eyebrow="Prayer History" title="Completed & Missed Prayers">

        {/* Date Controls & Weekly/Monthly Toggle */}
        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={styles.smallBtn}
            onPress={() => setSelectedDate((d) => shiftDateKey(d, -1))}
          >
            <Text style={styles.smallBtnText}>Prev Day</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.smallBtn}
            onPress={() => setSelectedDate(todayKey)}
          >
            <Text style={styles.smallBtnText}>Today</Text>
          </TouchableOpacity>
          <View style={styles.periodToggle}>
            <TouchableOpacity
              style={[styles.periodBtn, period === 'weekly' && styles.periodBtnActive]}
              onPress={() => setPeriod('weekly')}
            >
              <Text
                style={[
                  styles.periodText,
                  period === 'weekly' && styles.periodTextActive,
                ]}
              >
                Weekly
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.periodBtn, period === 'monthly' && styles.periodBtnActive]}
              onPress={() => setPeriod('monthly')}
            >
              <Text
                style={[
                  styles.periodText,
                  period === 'monthly' && styles.periodTextActive,
                ]}
              >
                Monthly
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Summary Card */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>
              {period === 'weekly' ? '7-Day' : '30-Day'} Progress
            </Text>
            <Text style={styles.badge}>{periodPct}%</Text>
          </View>
          <Text style={styles.muted}>
            {totalCompleted} Completed • {totalMissed} Missed
          </Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${periodPct}%` }]} />
          </View>
        </View>

        {/* Selected Date Card */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>{formatReadableDate(selectedDate)}</Text>
            <Text style={styles.badge}>{selectedCompleted}/5</Text>
          </View>
          <View style={styles.chipsWrap}>
            {PRAYER_META.map((p) => {
              const done = selectedDayRecord[p.id]
              return (
                <View
                  key={p.id}
                  style={[styles.chip, done ? styles.chipDone : styles.chipMissed]}
                >
                  <Text style={done ? styles.chipTextDone : styles.chipTextMissed}>
                    {p.name}: {done ? 'Completed' : 'Missed'}
                  </Text>
                </View>
              )
            })}
          </View>
        </View>

        {/* Recent Days List */}
        {daySummaries.slice(0, 7).map((day) => (
          <TouchableOpacity
            key={day.dateKey}
            style={[
              styles.dayCard,
              day.dateKey === selectedDate && styles.dayCardSelected,
            ]}
            onPress={() => setSelectedDate(day.dateKey)}
          >
            <View style={styles.rowBetween}>
              <Text style={styles.dayDate}>{formatReadableDate(day.dateKey)}</Text>
              <Text style={styles.dayScore}>{day.completed}/5</Text>
            </View>
            <View style={styles.dotsRow}>
              {PRAYER_META.map((p) => (
                <View
                  key={p.id}
                  style={[
                    styles.miniDot,
                    day.record[p.id] ? styles.miniDotDone : styles.miniDotMissed,
                  ]}
                >
                  <Text
                    style={
                      day.record[p.id] ? styles.miniDotTextDone : styles.miniDotTextMissed
                    }
                  >
                    {p.name[0]}
                  </Text>
                </View>
              ))}
            </View>
          </TouchableOpacity>
        ))}
      </ScreenLayout>
    )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.cream100 },
  container: { padding: 20, paddingBottom: 36 },
  eyebrow: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.sage700,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.ink900,
    marginBottom: 16,
  },
  continueBtn: {
    minHeight: 48,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sage700,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  continueBtnText: { fontSize: 17, fontWeight: '700', color: COLORS.cream50 },
  controlsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
    alignItems: 'center',
  },
  smallBtn: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    justifyContent: 'center',
  },
  smallBtnText: { fontSize: 15, fontWeight: '600', color: COLORS.ink900 },
  periodToggle: {
    flexDirection: 'row',
    backgroundColor: COLORS.cream200,
    borderRadius: RADII.pill,
    padding: 3,
  },
  periodBtn: {
    minHeight: 40,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    justifyContent: 'center',
  },
  periodBtnActive: { backgroundColor: COLORS.sage700 },
  periodText: { fontSize: 15, fontWeight: '600', color: COLORS.ink700 },
  periodTextActive: { color: COLORS.cream50 },
  card: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.lg,
    padding: 18,
    marginBottom: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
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
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  chip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADII.pill },
  chipDone: { backgroundColor: COLORS.sage100 },
  chipMissed: { backgroundColor: COLORS.cream200 },
  chipTextDone: { fontSize: 14, fontWeight: '600', color: COLORS.sage800 },
  chipTextMissed: { fontSize: 14, fontWeight: '600', color: COLORS.ink700 },
  dayCard: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1.5,
    borderColor: COLORS.cream300,
    borderRadius: RADII.md,
    padding: 16,
    marginBottom: 10,
  },
  dayCardSelected: {
    borderColor: COLORS.sage700,
    backgroundColor: COLORS.sage50,
  },
  dayDate: { fontSize: 16, fontWeight: '700', color: COLORS.ink900 },
  dayScore: { fontSize: 16, fontWeight: '700', color: COLORS.sage800 },
  dotsRow: { flexDirection: 'row', gap: 8, marginTop: 6 },
  miniDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  miniDotDone: { backgroundColor: COLORS.sage700 },
  miniDotMissed: { backgroundColor: COLORS.cream200 },
  miniDotTextDone: { fontSize: 13, fontWeight: '700', color: COLORS.cream50 },
  miniDotTextMissed: { fontSize: 13, fontWeight: '700', color: COLORS.ink500 },
})
