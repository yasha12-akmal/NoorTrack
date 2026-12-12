import { useCallback, useState } from 'react'
import { useFocusEffect } from '@react-navigation/native'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import ScreenLayout from '../components/ScreenLayout'
import { COLORS, RADII } from '../theme/tokens'
import {
  formatReadableDate,
  getDateKey,
  getDayRecord,
  loadHabits,
  loadPrayerRecords,
  PRAYER_META,
} from '../utils/storage'

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

export default function CalendarScreen() {
  const today = new Date()
  const todayKey = getDateKey(today)
  const [viewYear, setViewYear] = useState(today.getFullYear())
  const [viewMonth, setViewMonth] = useState(today.getMonth())
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey)
  const [records, setRecords] = useState({})
  const [habits, setHabits] = useState([])

  useFocusEffect(
    useCallback(() => {
      loadPrayerRecords().then(setRecords)
      loadHabits().then(setHabits)
    }, [])
  )

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  })

  const firstDay = new Date(viewYear, viewMonth, 1).getDay()
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1)
      setViewMonth(11)
    } else {
      setViewMonth((m) => m - 1)
    }
  }

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1)
      setViewMonth(0)
    } else {
      setViewMonth((m) => m + 1)
    }
  }

  const cells = []
  for (let i = 0; i < firstDay; i += 1) {
    cells.push({ empty: true, key: `e-${i}` })
  }
  for (let d = 1; d <= daysInMonth; d += 1) {
    const dt = new Date(viewYear, viewMonth, d)
    const key = getDateKey(dt)
    const rec = records[key]
    let status = 'none'
    if (rec) {
      const done = PRAYER_META.filter((p) => rec[p.id]).length
      if (done === 5) status = 'completed'
      else if (done > 0) status = 'partial'
      else status = 'missed'
    } else if (key < todayKey) {
      status = 'missed'
    }
    cells.push({ empty: false, day: d, key, status })
  }

  const selectedRecord = getDayRecord(records, selectedDateKey)
  const selectedCompleted = PRAYER_META.filter((p) => selectedRecord[p.id]).length
  const habitsDone = habits.filter((h) => h.done).length

  return (
    <ScreenLayout eyebrow="Monthly Overview" title="Calendar">

        <View style={styles.monthRow}>
          <TouchableOpacity style={styles.monthBtn} onPress={goPrevMonth}>
            <Text style={styles.monthBtnText}>Prev</Text>
          </TouchableOpacity>
          <Text style={styles.monthLabel}>{monthLabel}</Text>
          <TouchableOpacity style={styles.monthBtn} onPress={goNextMonth}>
            <Text style={styles.monthBtnText}>Next</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <View style={styles.grid}>
            {WEEKDAYS.map((w, idx) => (
              <Text key={`${w}-${idx}`} style={styles.weekday}>
                {w}
              </Text>
            ))}
            {cells.map((cell) =>
              cell.empty ? (
                <View key={cell.key} style={styles.cellEmpty} />
              ) : (
                <TouchableOpacity
                  key={cell.key}
                  style={[
                    styles.cell,
                    cell.key === selectedDateKey && styles.cellSelected,
                  ]}
                  onPress={() => setSelectedDateKey(cell.key)}
                >
                  <Text style={styles.cellNum}>{cell.day}</Text>
                  <View
                    style={[
                      styles.dot,
                      cell.status === 'completed' && styles.dotCompleted,
                      cell.status === 'partial' && styles.dotPartial,
                      cell.status === 'missed' && styles.dotMissed,
                    ]}
                  />
                </TouchableOpacity>
              )
            )}
          </View>
        </View>

        {/* Selected Date Records */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>{formatReadableDate(selectedDateKey)}</Text>
            <Text style={styles.badge}>{selectedCompleted}/5</Text>
          </View>
          <View style={styles.chipsWrap}>
            {PRAYER_META.map((p) => {
              const done = selectedRecord[p.id]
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
          <Text style={styles.habitNote}>
            Daily Habits: {habitsDone} of {habits.length} completed
          </Text>
        </View>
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
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  monthBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    justifyContent: 'center',
  },
  monthBtnText: { fontSize: 15, fontWeight: '600', color: COLORS.ink900 },
  monthLabel: { fontSize: 18, fontWeight: '700', color: COLORS.ink900 },
  card: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.lg,
    padding: 16,
    marginBottom: 16,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  weekday: {
    width: '14.28%',
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink500,
    marginBottom: 8,
  },
  cellEmpty: { width: '14.28%', height: 48 },
  cell: {
    width: '14.28%',
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: RADII.sm,
  },
  cellSelected: {
    backgroundColor: COLORS.sage100,
    borderWidth: 1.5,
    borderColor: COLORS.sage700,
  },
  cellNum: { fontSize: 15, fontWeight: '700', color: COLORS.ink900 },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginTop: 2,
    backgroundColor: COLORS.cream300,
  },
  dotCompleted: { backgroundColor: COLORS.sage700 },
  dotPartial: { backgroundColor: COLORS.amber500 },
  dotMissed: { backgroundColor: COLORS.missedDot },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: COLORS.ink900 },
  badge: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.sage800,
    backgroundColor: COLORS.sage100,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  chip: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADII.pill },
  chipDone: { backgroundColor: COLORS.sage100 },
  chipMissed: { backgroundColor: COLORS.cream200 },
  chipTextDone: { fontSize: 14, fontWeight: '600', color: COLORS.sage800 },
  chipTextMissed: { fontSize: 14, fontWeight: '600', color: COLORS.ink700 },
  habitNote: { fontSize: 15, fontWeight: '600', color: COLORS.sage800 },
})
