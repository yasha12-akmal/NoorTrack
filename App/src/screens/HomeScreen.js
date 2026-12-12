import { useCallback, useState } from 'react'
import { useFocusEffect } from '@react-navigation/native'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { CheckIcon, FlameIcon } from '../components/Icons'
import ScreenLayout from '../components/ScreenLayout'
import { COLORS, RADII } from '../theme/tokens'
import {
  computeStreakStats,
  getDateKey,
  getDayRecord,
  loadHabits,
  loadPrayerRecords,
  loadProfile,
  PRAYER_META,
  saveHabits,
  savePrayerRecords,
} from '../utils/storage'

export default function HomeScreen({ userName }) {
  const todayKey = getDateKey()
  const [displayName, setDisplayName] = useState(userName || '')
  const [records, setRecords] = useState({})
  const [habits, setHabits] = useState([])

  useFocusEffect(
    useCallback(() => {
      loadProfile().then((p) => {
        if (p.name) setDisplayName(p.name)
      })
      loadPrayerRecords().then(setRecords)
      loadHabits().then(setHabits)
    }, [])
  )

  const todayRecord = getDayRecord(records, todayKey)
  const prayersDone = PRAYER_META.filter((p) => todayRecord[p.id]).length
  const habitsDone = habits.filter((h) => h.done).length
  const habitPct = habits.length > 0 ? Math.round((habitsDone / habits.length) * 100) : 0
  const { currentStreak } = computeStreakStats(records)

  const todayLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  })

  const togglePrayer = async (id) => {
    const next = {
      ...records,
      [todayKey]: {
        ...todayRecord,
        [id]: !todayRecord[id],
      },
    }
    setRecords(next)
    await savePrayerRecords(next)
  }

  const toggleHabit = async (id) => {
    const next = habits.map((h) => (h.id === id ? { ...h, done: !h.done } : h))
    setHabits(next)
    await saveHabits(next)
  }

  return (
    <ScreenLayout
      eyebrow={todayLabel}
      title={`Assalamu Alaikum${displayName ? `, ${displayName}` : ''}`}
    >

        {/* Streak Card */}
        <View style={styles.streakCard}>
          <View>
            <Text style={styles.cardEyebrow}>Current Prayer Streak</Text>
            <Text style={styles.streakValue}>{currentStreak} Days</Text>
          </View>
          <View style={styles.streakPill}>
            <FlameIcon size={18} color={COLORS.amber700} />
            <Text style={styles.streakPillText}>Active</Text>
          </View>
        </View>

        {/* Today's Prayers */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Today’s Prayers</Text>
            <Text style={styles.badge}>{prayersDone}/5</Text>
          </View>
          {PRAYER_META.map((p) => {
            const done = todayRecord[p.id]
            return (
              <TouchableOpacity
                key={p.id}
                style={[styles.itemRow, done && styles.itemRowDone]}
                onPress={() => togglePrayer(p.id)}
              >
                <View style={styles.itemLeft}>
                  <View style={[styles.checkbox, done && styles.checkboxDone]}>
                    {done && <CheckIcon size={14} />}
                  </View>
                  <View>
                    <Text style={styles.itemTitle}>{p.name}</Text>
                    <Text style={styles.itemSub}>{p.time}</Text>
                  </View>
                </View>
                <Text style={[styles.tag, done && styles.tagDone]}>
                  {done ? 'Prayed' : 'Pending'}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>

        {/* Today's Habits */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Habit Progress</Text>
            <Text style={styles.badge}>{habitPct}%</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${habitPct}%` }]} />
          </View>
          {habits.map((h) => (
            <TouchableOpacity
              key={h.id}
              style={[styles.itemRow, h.done && styles.itemRowDone]}
              onPress={() => toggleHabit(h.id)}
            >
              <View style={styles.itemLeft}>
                <View style={[styles.checkbox, h.done && styles.checkboxDone]}>
                  {h.done && <CheckIcon size={14} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{h.name}</Text>
                  <Text style={styles.itemSub}>{h.category}</Text>
                </View>
              </View>
              <Text style={[styles.tag, h.done && styles.tagDone]}>
                {h.done ? 'Done' : 'To Do'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.cream100 },
  container: { padding: 20, paddingBottom: 32 },
  date: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.sage700,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  greeting: {
    fontSize: 28,
    fontWeight: '700',
    color: COLORS.ink900,
    marginBottom: 18,
  },
  streakCard: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.lg,
    padding: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardEyebrow: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.sage700,
    textTransform: 'uppercase',
  },
  streakValue: {
    fontSize: 30,
    fontWeight: '700',
    color: COLORS.ink900,
    marginTop: 2,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.amber100,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
  },
  streakPillText: { fontSize: 15, fontWeight: '700', color: COLORS.amber700 },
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
    marginBottom: 12,
  },
  cardTitle: { fontSize: 20, fontWeight: '700', color: COLORS.ink900 },
  badge: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.sage800,
    backgroundColor: COLORS.sage100,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  progressTrack: {
    height: 10,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sage100,
    overflow: 'hidden',
    marginBottom: 14,
  },
  progressFill: { height: '100%', backgroundColor: COLORS.sage700 },
  itemRow: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADII.md,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    marginBottom: 8,
  },
  itemRowDone: {
    backgroundColor: COLORS.sage50,
    borderColor: COLORS.sage200,
  },
  itemLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: COLORS.sage600,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxDone: {
    backgroundColor: COLORS.sage700,
    borderColor: COLORS.sage700,
  },
  itemTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink900 },
  itemSub: { fontSize: 14, color: COLORS.ink500 },
  tag: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.ink700,
    backgroundColor: COLORS.cream200,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADII.pill,
  },
  tagDone: { backgroundColor: COLORS.sage100, color: COLORS.sage800 },
})
