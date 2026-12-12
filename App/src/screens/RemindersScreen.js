import { useCallback, useState } from 'react'
import { useFocusEffect } from '@react-navigation/native'
import {
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native'
import ScreenLayout from '../components/ScreenLayout'
import { COLORS, RADII } from '../theme/tokens'
import { DEFAULT_REMINDERS, loadReminders, saveReminders } from '../utils/storage'

export default function RemindersScreen() {
  const [reminders, setReminders] = useState(DEFAULT_REMINDERS)
  const [savedMsg, setSavedMsg] = useState('')

  useFocusEffect(
    useCallback(() => {
      loadReminders().then(setReminders)
    }, [])
  )

  const persist = async (next) => {
    setReminders(next)
    await saveReminders(next)
    setSavedMsg('Preferences saved')
  }

  const toggleItem = (group, id) => {
    persist({
      ...reminders,
      [group]: reminders[group].map((item) =>
        item.id === id ? { ...item, enabled: !item.enabled } : item
      ),
    })
  }

  const updateTime = (group, id, time) => {
    persist({
      ...reminders,
      [group]: reminders[group].map((item) =>
        item.id === id ? { ...item, time } : item
      ),
    })
  }

  return (
    <ScreenLayout eyebrow="Gentle Nudges" title="Reminders">
      {Boolean(savedMsg) && (
        <View style={{ marginBottom: 14, alignSelf: 'flex-start' }}>
          <Text style={styles.savedBadge}>{savedMsg}</Text>
        </View>
      )}

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Five Daily Prayers</Text>
          {reminders.prayers.map((item) => (
            <View key={item.id} style={styles.row}>
              <Text style={styles.rowLabel}>{item.name}</Text>
              <View style={styles.controls}>
                <TextInput
                  style={styles.timeInput}
                  value={item.time}
                  editable={item.enabled}
                  onChangeText={(t) => updateTime('prayers', item.id, t)}
                />
                <Switch
                  value={item.enabled}
                  onValueChange={() => toggleItem('prayers', item.id)}
                  trackColor={{ false: '#D0D5D1', true: COLORS.sage700 }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor="#D0D5D1"
                />
              </View>
            </View>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Habit Reminders</Text>
          {reminders.habits.map((item) => (
            <View key={item.id} style={styles.row}>
              <Text style={styles.rowLabel}>{item.name}</Text>
              <View style={styles.controls}>
                <TextInput
                  style={styles.timeInput}
                  value={item.time}
                  editable={item.enabled}
                  onChangeText={(t) => updateTime('habits', item.id, t)}
                />
                <Switch
                  value={item.enabled}
                  onValueChange={() => toggleItem('habits', item.id)}
                  trackColor={{ false: '#D0D5D1', true: COLORS.sage700 }}
                  thumbColor="#FFFFFF"
                  ios_backgroundColor="#D0D5D1"
                />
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: { fontSize: 28, fontWeight: '700', color: COLORS.ink900 },
  savedBadge: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.sage800,
    backgroundColor: COLORS.sage100,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: RADII.pill,
  },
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
    marginBottom: 12,
  },
  row: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cream200,
  },
  rowLabel: { fontSize: 16, fontWeight: '600', color: COLORS.ink900, flex: 1 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  timeInput: {
    minHeight: 40,
    minWidth: 92,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.sm,
    paddingHorizontal: 10,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.ink900,
    textAlign: 'center',
  },
})
