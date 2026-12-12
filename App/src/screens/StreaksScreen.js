import { useCallback, useState } from 'react'
import { useFocusEffect } from '@react-navigation/native'
import { StyleSheet, Text, View } from 'react-native'
import { CheckIcon, FlameIcon } from '../components/Icons'
import ScreenLayout from '../components/ScreenLayout'
import { COLORS, RADII } from '../theme/tokens'
import {
  computeStreakStats,
  getDateKey,
  getDayRecord,
  loadHabits,
  loadPrayerRecords,
  PRAYER_META,
  shiftDateKey,
} from '../utils/storage'

export default function StreaksScreen() {
  const [records, setRecords] = useState({})
  const [habits, setHabits] = useState([])
  const todayKey = getDateKey()

  useFocusEffect(
    useCallback(() => {
      loadPrayerRecords().then(setRecords)
      loadHabits().then(setHabits)
    }, [])
  )

  const { currentStreak, longestStreak, totalCompletedPrayers, hasFullDay } =
    computeStreakStats(records)

  const habitsDone = habits.filter((h) => h.done).length
  const habitPct = habits.length > 0 ? Math.round((habitsDone / habits.length) * 100) : 0
  const todayRecord = getDayRecord(records, todayKey)

  const weeklyChart = Array.from({ length: 7 }, (_, idx) => {
    const key = shiftDateKey(todayKey, idx - 6)
    const rec = getDayRecord(records, key)
    const count = PRAYER_META.filter((p) => rec[p.id]).length
    const [y, m, d] = key.split('-').map(Number)
    const label =
      idx === 6
        ? 'Today'
        : new Date(y, m - 1, d).toLocaleDateString('en-US', { weekday: 'short' })
    return { key, label, pct: Math.round((count / 5) * 100) }
  })

  const badges = [
    {
      id: 'first-step',
      title: 'First Step',
      desc: 'Logged at least 1 prayer',
      unlocked: totalCompletedPrayers >= 1,
    },
    {
      id: 'dawn-seeker',
      title: 'Dawn Seeker',
      desc: 'Completed Fajr prayer today',
      unlocked: Boolean(todayRecord.fajr),
    },
    {
      id: 'steady-heart',
      title: 'Steady Heart',
      desc: 'Reached a 3+ day prayer streak',
      unlocked: longestStreak >= 3,
    },
    {
      id: 'full-day',
      title: 'Full Day Salah',
      desc: 'Completed all 5 prayers in a day',
      unlocked: hasFullDay,
    },
    {
      id: 'habit-builder',
      title: 'Habit Builder',
      desc: 'Completed 50%+ of daily habits',
      unlocked: habitPct >= 50,
    },
  ]

  return (
    <ScreenLayout eyebrow="Consistency & Milestones" title="Streaks & Badges">

        {/* Metrics Grid */}
        <View style={styles.metricsGrid}>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Current Streak</Text>
            <Text style={styles.metricVal}>{currentStreak} Days</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Longest Streak</Text>
            <Text style={styles.metricVal}>{longestStreak} Days</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Prayers Logged</Text>
            <Text style={styles.metricVal}>{totalCompletedPrayers}</Text>
          </View>
          <View style={styles.metricCard}>
            <Text style={styles.metricLabel}>Habit Progress</Text>
            <Text style={styles.metricVal}>{habitPct}%</Text>
          </View>
        </View>

        {/* Weekly Chart */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Weekly Prayer Chart</Text>
          <View style={styles.barsRow}>
            {weeklyChart.map((day) => (
              <View key={day.key} style={styles.barCol}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      day.label === 'Today' && styles.barFillToday,
                      { height: `${Math.max(day.pct, 10)}%` },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>{day.label}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Badges */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Achievement Badges</Text>
          {badges.map((b) => (
            <View
              key={b.id}
              style={[styles.badgeRow, !b.unlocked && styles.badgeRowLocked]}
            >
              <View
                style={[styles.badgeIcon, !b.unlocked && styles.badgeIconLocked]}
              >
                {b.unlocked ? (
                  <CheckIcon size={16} color={COLORS.cream50} />
                ) : (
                  <FlameIcon size={16} color={COLORS.ink500} />
                )}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.badgeTitle}>{b.title}</Text>
                <Text style={styles.badgeDesc}>{b.desc}</Text>
              </View>
            </View>
          ))}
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
  title: { fontSize: 28, fontWeight: '700', color: COLORS.ink900, marginBottom: 16 },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginBottom: 16,
  },
  metricCard: {
    width: '48%',
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.lg,
    padding: 16,
  },
  metricLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.sage700,
    marginBottom: 4,
  },
  metricVal: { fontSize: 24, fontWeight: '700', color: COLORS.ink900 },
  card: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.lg,
    padding: 18,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.ink900,
    marginBottom: 14,
  },
  barsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    height: 120,
    alignItems: 'flex-end',
  },
  barCol: { alignItems: 'center', flex: 1, height: '100%' },
  barTrack: {
    width: 24,
    flex: 1,
    backgroundColor: COLORS.cream200,
    borderRadius: RADII.pill,
    justifyContent: 'flex-end',
    overflow: 'hidden',
    marginBottom: 6,
  },
  barFill: { width: '100%', backgroundColor: COLORS.sage600, borderRadius: RADII.pill },
  barFillToday: { backgroundColor: COLORS.amber500 },
  barLabel: { fontSize: 13, fontWeight: '600', color: COLORS.ink700 },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    borderRadius: RADII.md,
    backgroundColor: COLORS.sage50,
    borderWidth: 1,
    borderColor: COLORS.sage200,
    marginBottom: 10,
  },
  badgeRowLocked: { backgroundColor: COLORS.cream200, borderColor: COLORS.cream300, opacity: 0.7 },
  badgeIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: COLORS.sage700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeIconLocked: { backgroundColor: COLORS.cream300 },
  badgeTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink900 },
  badgeDesc: { fontSize: 14, color: COLORS.ink700 },
})
