import { useCallback, useState } from 'react'
import { useFocusEffect } from '@react-navigation/native'
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { CheckIcon } from '../components/Icons'
import ScreenLayout from '../components/ScreenLayout'
import { COLORS, RADII } from '../theme/tokens'
import { HABIT_CATEGORIES, loadHabits, saveHabits } from '../utils/storage'

export default function HabitTrackerScreen() {
  const [habits, setHabits] = useState([])
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState(HABIT_CATEGORIES[0])
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')

  useFocusEffect(
    useCallback(() => {
      loadHabits().then(setHabits)
    }, [])
  )

  const updateHabits = async (next) => {
    setHabits(next)
    await saveHabits(next)
  }

  const handleAdd = async () => {
    const trimmed = newName.trim()
    if (!trimmed) return
    await updateHabits([
      ...habits,
      { id: `habit-${Date.now()}`, name: trimmed, category: newCategory, done: false },
    ])
    setNewName('')
  }

  const toggleHabit = async (id) => {
    await updateHabits(
      habits.map((h) => (h.id === id ? { ...h, done: !h.done } : h))
    )
  }

  const saveEdit = async (id) => {
    const trimmed = editName.trim()
    if (!trimmed) return
    await updateHabits(
      habits.map((h) => (h.id === id ? { ...h, name: trimmed } : h))
    )
    setEditingId(null)
  }

  const confirmDelete = (habit) => {
    Alert.alert(
      'Delete Habit',
      `Are you sure you want to delete "${habit.name}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => updateHabits(habits.filter((h) => h.id !== habit.id)),
        },
      ]
    )
  }

  const doneCount = habits.filter((h) => h.done).length
  const pct = habits.length > 0 ? Math.round((doneCount / habits.length) * 100) : 0

  return (
    <ScreenLayout eyebrow="Daily Routines" title="Habit Tracker">

        {/* Progress */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.cardTitle}>Today’s Progress</Text>
            <Text style={styles.badge}>{pct}%</Text>
          </View>
          <Text style={styles.muted}>
            {doneCount} of {habits.length} habits completed
          </Text>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${pct}%` }]} />
          </View>
        </View>

        {/* Add Habit */}
        <View style={styles.card}>
          <TextInput
            style={styles.input}
            placeholder="Add a new habit..."
            placeholderTextColor={COLORS.ink500}
            value={newName}
            onChangeText={setNewName}
          />
          <View style={styles.catRow}>
            {HABIT_CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, newCategory === cat && styles.catChipActive]}
                onPress={() => setNewCategory(cat)}
              >
                <Text
                  style={[
                    styles.catText,
                    newCategory === cat && styles.catTextActive,
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          <TouchableOpacity style={styles.addBtn} onPress={handleAdd}>
            <Text style={styles.addBtnText}>Add Habit</Text>
          </TouchableOpacity>
        </View>

        {/* Habit List */}
        {habits.map((habit) => {
          const isEditing = editingId === habit.id
          return (
            <View
              key={habit.id}
              style={[styles.habitCard, habit.done && styles.habitCardDone]}
            >
              {isEditing ? (
                <View style={styles.editRow}>
                  <TextInput
                    style={[styles.input, { flex: 1, marginBottom: 0 }]}
                    value={editName}
                    onChangeText={setEditName}
                  />
                  <TouchableOpacity
                    style={styles.saveBtn}
                    onPress={() => saveEdit(habit.id)}
                  >
                    <Text style={styles.saveBtnText}>Save</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  <TouchableOpacity
                    style={styles.habitToggle}
                    onPress={() => toggleHabit(habit.id)}
                  >
                    <View style={[styles.checkBox, habit.done && styles.checkBoxDone]}>
                      {habit.done && <CheckIcon size={14} />}
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.habitName}>{habit.name}</Text>
                      <Text style={styles.habitCat}>{habit.category}</Text>
                    </View>
                  </TouchableOpacity>
                  <View style={styles.actionsRow}>
                    <TouchableOpacity
                      style={styles.smallActionBtn}
                      onPress={() => {
                        setEditingId(habit.id)
                        setEditName(habit.name)
                      }}
                    >
                      <Text style={styles.smallActionText}>Edit</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={styles.smallActionBtn}
                      onPress={() => confirmDelete(habit)}
                    >
                      <Text style={styles.deleteText}>Delete</Text>
                    </TouchableOpacity>
                  </View>
                </>
              )}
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
  input: {
    minHeight: 48,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.cream300,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    fontSize: 16,
    color: COLORS.ink900,
    marginBottom: 12,
  },
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  catChip: {
    minHeight: 40,
    paddingHorizontal: 12,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.cream200,
    justifyContent: 'center',
  },
  catChipActive: { backgroundColor: COLORS.sage700 },
  catText: { fontSize: 14, fontWeight: '600', color: COLORS.ink700 },
  catTextActive: { color: COLORS.cream50 },
  addBtn: {
    minHeight: 48,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sage700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: { fontSize: 16, fontWeight: '700', color: COLORS.cream50 },
  habitCard: {
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.md,
    padding: 14,
    marginBottom: 10,
  },
  habitCardDone: { backgroundColor: COLORS.sage50, borderColor: COLORS.sage200 },
  habitToggle: { flexDirection: 'row', alignItems: 'center', gap: 12 },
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
  habitName: { fontSize: 16, fontWeight: '700', color: COLORS.ink900 },
  habitCat: { fontSize: 14, color: COLORS.ink500 },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 8,
  },
  smallActionBtn: { minHeight: 44, paddingHorizontal: 12, justifyContent: 'center' },
  smallActionText: { fontSize: 15, fontWeight: '700', color: COLORS.sage800 },
  deleteText: { fontSize: 15, fontWeight: '700', color: COLORS.errorText },
  editRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  saveBtn: {
    minHeight: 44,
    paddingHorizontal: 16,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sage700,
    justifyContent: 'center',
  },
  saveBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.cream50 },
})
