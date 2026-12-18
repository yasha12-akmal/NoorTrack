import { useCallback, useEffect, useState } from 'react'
import { useFocusEffect } from '@react-navigation/native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Vibration,
  View,
} from 'react-native'
import ScreenLayout from '../components/ScreenLayout'
import { COLORS, RADII } from '../theme/tokens'
import { getDateKey, loadProfile } from '../utils/storage'

const BUILTIN_DHIKR = [
  'SubhanAllah',
  'Alhamdulillah',
  'Allahu Akbar',
  'Astaghfirullah',
  'La ilaha illallah',
  'Durood Shareef',
]

const TARGET_OPTIONS = [33, 99, 100]

function getStorageKey(email) {
  const safeUser = (email || 'guest').trim().toLowerCase() || 'guest'
  return `noortrack_tasbeeh_v1_${safeUser}`
}

export default function TasbeehScreen() {
  const [userEmail, setUserEmail] = useState('')
  const [dhikr, setDhikr] = useState(BUILTIN_DHIKR[0])
  const [countsByDhikr, setCountsByDhikr] = useState({})
  const [customTasbeehs, setCustomTasbeehs] = useState([])
  const [target, setTarget] = useState(33)
  const [todayTotal, setTodayTotal] = useState(0)

  const [showAddForm, setShowAddForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newTarget, setNewTarget] = useState('')
  const [addError, setAddError] = useState('')

  const loadState = async (email) => {
    const todayKey = getDateKey()
    try {
      const raw = await AsyncStorage.getItem(getStorageKey(email))
      if (raw) {
        const parsed = JSON.parse(raw)
        if (parsed.dhikr) setDhikr(parsed.dhikr)
        if (parsed.countsByDhikr && typeof parsed.countsByDhikr === 'object') {
          setCountsByDhikr(parsed.countsByDhikr)
        }
        if (Array.isArray(parsed.customTasbeehs)) {
          setCustomTasbeehs(parsed.customTasbeehs)
        }
        if (typeof parsed.target === 'number') setTarget(parsed.target)
        if (parsed.todayDate === todayKey && typeof parsed.todayTotal === 'number') {
          setTodayTotal(Math.max(0, parsed.todayTotal))
        } else {
          setTodayTotal(0)
        }
      }
    } catch {
      // ignore storage errors
    }
  }

  useFocusEffect(
    useCallback(() => {
      loadProfile().then((p) => {
        setUserEmail(p.email || '')
        loadState(p.email || '')
      })
    }, [])
  )

  useEffect(() => {
    const todayKey = getDateKey()
    AsyncStorage.setItem(
      getStorageKey(userEmail),
      JSON.stringify({
        dhikr,
        countsByDhikr,
        customTasbeehs,
        target,
        todayDate: todayKey,
        todayTotal,
      })
    ).catch(() => {})
  }, [dhikr, countsByDhikr, customTasbeehs, target, todayTotal, userEmail])

  const count = Math.max(0, countsByDhikr[dhikr] || 0)
  const activeCustom = customTasbeehs.find((c) => c.name === dhikr)
  const activeTarget = activeCustom?.target || target || 33
  const progressPct = Math.min(100, Math.round((count / activeTarget) * 100))
  const targetReached = count >= activeTarget

  const handleIncrement = () => {
    Vibration.vibrate(25)
    setCountsByDhikr((prev) => ({
      ...prev,
      [dhikr]: Math.max(0, prev[dhikr] || 0) + 1,
    }))
    setTodayTotal((t) => t + 1)
  }

  const handleDecrement = () => {
    setCountsByDhikr((prev) => ({
      ...prev,
      [dhikr]: Math.max(0, (prev[dhikr] || 0) - 1),
    }))
  }

  const handleReset = () => {
    if (count === 0) return
    Alert.alert('Reset Counter', `Reset "${dhikr}" count to 0?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () =>
          setCountsByDhikr((prev) => ({ ...prev, [dhikr]: 0 })),
      },
    ])
  }

  const handleAddCustom = () => {
    const trimmed = newName.trim()
    if (!trimmed) {
      setAddError('Please enter a Tasbeeh name.')
      return
    }
    const allNames = [...BUILTIN_DHIKR, ...customTasbeehs.map((c) => c.name)].map(
      (n) => n.toLowerCase()
    )
    if (allNames.includes(trimmed.toLowerCase())) {
      setAddError('This Tasbeeh already exists.')
      return
    }
    const parsedTarget = parseInt(newTarget, 10)
    const targetVal =
      !Number.isNaN(parsedTarget) && parsedTarget > 0 ? parsedTarget : 33

    setCustomTasbeehs((prev) => [...prev, { name: trimmed, target: targetVal }])
    setCountsByDhikr((prev) => ({ ...prev, [trimmed]: 0 }))
    setDhikr(trimmed)
    setNewName('')
    setNewTarget('')
    setAddError('')
    setShowAddForm(false)
  }

  const confirmDeleteCustom = (name) => {
    Alert.alert('Delete Tasbeeh', `Delete custom Tasbeeh "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          setCustomTasbeehs((prev) => prev.filter((c) => c.name !== name))
          setCountsByDhikr((prev) => {
            const next = { ...prev }
            delete next[name]
            return next
          })
          if (dhikr === name) setDhikr(BUILTIN_DHIKR[0])
        },
      },
    ])
  }

  return (
    <ScreenLayout eyebrow="Daily Dhikr" title="Tasbeeh">
      <View style={styles.summaryPill}>
        <Text style={styles.summaryText}>Today’s Total: {todayTotal}</Text>
      </View>

      {/* Dhikr Options */}
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.sectionLabel}>Select Dhikr</Text>
          <TouchableOpacity
            style={styles.addToggleBtn}
            onPress={() => {
              setShowAddForm((p) => !p)
              setAddError('')
            }}
          >
            <Text style={styles.addToggleText}>
              {showAddForm ? 'Cancel' : '+ Add New Tasbeeh'}
            </Text>
          </TouchableOpacity>
        </View>

        {showAddForm && (
          <View style={styles.addFormBox}>
            <TextInput
              style={styles.input}
              placeholder="Custom Dhikr name"
              placeholderTextColor={COLORS.ink500}
              value={newName}
              onChangeText={(t) => {
                setNewName(t)
                setAddError('')
              }}
            />
            <TextInput
              style={styles.input}
              placeholder="Target (optional, default 33)"
              placeholderTextColor={COLORS.ink500}
              keyboardType="number-pad"
              value={newTarget}
              onChangeText={setNewTarget}
            />
            {Boolean(addError) && <Text style={styles.errorText}>{addError}</Text>}
            <TouchableOpacity style={styles.saveCustomBtn} onPress={handleAddCustom}>
              <Text style={styles.saveCustomText}>Save Tasbeeh</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={styles.chipsWrap}>
          {BUILTIN_DHIKR.map((option) => {
            const active = dhikr === option
            return (
              <TouchableOpacity
                key={option}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setDhikr(option)}
              >
                <Text style={[styles.chipText, active && styles.chipTextActive]}>
                  {option}
                </Text>
              </TouchableOpacity>
            )
          })}

          {customTasbeehs.map((custom) => {
            const active = dhikr === custom.name
            return (
              <View key={custom.name} style={styles.customWrap}>
                <TouchableOpacity
                  style={[styles.chip, active && styles.chipActive]}
                  onPress={() => setDhikr(custom.name)}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {custom.name}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteChipBtn}
                  onPress={() => confirmDeleteCustom(custom.name)}
                >
                  <Text style={styles.deleteChipText}>✕</Text>
                </TouchableOpacity>
              </View>
            )
          })}
        </View>
      </View>

      {/* Counter Card */}
      <View style={styles.counterCard}>
        <Text style={styles.selectedDhikr}>{dhikr}</Text>
        <Text style={styles.digitalCount}>{count}</Text>

        {targetReached && (
          <View style={styles.congratsBox}>
            <Text style={styles.congratsText}>
              MashaAllah! Target of {activeTarget} reached.
            </Text>
          </View>
        )}

        <View style={styles.progressHeader}>
          <Text style={styles.progressLabel}>
            Progress ({count} / {activeTarget})
          </Text>
          <Text style={styles.progressLabel}>{progressPct}%</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressPct}%` }]} />
        </View>

        <View style={styles.controlsRow}>
          <TouchableOpacity
            style={[styles.sideBtn, count === 0 && styles.btnDisabled]}
            onPress={handleDecrement}
            disabled={count === 0}
          >
            <Text style={styles.sideBtnText}>−1</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.tapBtn} onPress={handleIncrement}>
            <Text style={styles.tapBtnText}>Tap</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.sideBtn, count === 0 && styles.btnDisabled]}
            onPress={handleReset}
            disabled={count === 0}
          >
            <Text style={styles.sideBtnText}>Reset</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.targetRow}>
          <Text style={styles.targetLabel}>Target:</Text>
          {TARGET_OPTIONS.map((t) => (
            <TouchableOpacity
              key={t}
              style={[styles.targetBtn, activeTarget === t && styles.targetBtnActive]}
              onPress={() => setTarget(t)}
            >
              <Text
                style={[
                  styles.targetBtnText,
                  activeTarget === t && styles.targetBtnTextActive,
                ]}
              >
                {t}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </ScreenLayout>
  )
}

const styles = StyleSheet.create({
  summaryPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.sage100,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: RADII.pill,
    marginBottom: 14,
  },
  summaryText: { fontSize: 15, fontWeight: '700', color: COLORS.sage800 },
  card: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.lg,
    padding: 16,
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.sage700,
    textTransform: 'uppercase',
  },
  addToggleBtn: {
    minHeight: 38,
    paddingHorizontal: 12,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sage700,
    justifyContent: 'center',
  },
  addToggleText: { fontSize: 13, fontWeight: '700', color: COLORS.cream50 },
  addFormBox: {
    backgroundColor: COLORS.sage50,
    borderWidth: 1,
    borderColor: COLORS.sage200,
    borderRadius: RADII.md,
    padding: 12,
    marginBottom: 14,
  },
  input: {
    minHeight: 46,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.sm,
    paddingHorizontal: 12,
    fontSize: 16,
    color: COLORS.ink900,
    marginBottom: 10,
  },
  errorText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.errorText,
    marginBottom: 8,
  },
  saveCustomBtn: {
    minHeight: 44,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sage700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveCustomText: { fontSize: 15, fontWeight: '700', color: COLORS.cream50 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.cream300,
    justifyContent: 'center',
  },
  chipActive: { backgroundColor: COLORS.sage700, borderColor: COLORS.sage700 },
  chipText: { fontSize: 15, fontWeight: '600', color: COLORS.ink900 },
  chipTextActive: { color: COLORS.cream50 },
  customWrap: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  deleteChipBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteChipText: { fontSize: 14, fontWeight: '700', color: COLORS.errorText },
  counterCard: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.lg,
    padding: 18,
    alignItems: 'center',
  },
  selectedDhikr: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.sage800,
    marginBottom: 4,
  },
  digitalCount: {
    fontSize: 46,
    fontWeight: '700',
    color: COLORS.ink900,
    marginBottom: 10,
  },
  congratsBox: {
    backgroundColor: COLORS.sage100,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    marginBottom: 14,
  },
  congratsText: { fontSize: 15, fontWeight: '700', color: COLORS.sage800 },
  progressHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressLabel: { fontSize: 15, fontWeight: '600', color: COLORS.ink700 },
  progressTrack: {
    width: '100%',
    height: 10,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sage100,
    overflow: 'hidden',
    marginBottom: 24,
  },
  progressFill: { height: '100%', backgroundColor: COLORS.sage700 },
  controlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 18,
    marginBottom: 24,
  },
  tapBtn: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: COLORS.sage700,
    borderWidth: 3,
    borderColor: COLORS.sage200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tapBtnText: { fontSize: 18, fontWeight: '700', color: COLORS.cream50 },
  sideBtn: {
    minWidth: 74,
    minHeight: 48,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.sage400,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  btnDisabled: { opacity: 0.45 },
  sideBtnText: { fontSize: 16, fontWeight: '700', color: COLORS.sage800 },
  targetRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  targetLabel: { fontSize: 16, fontWeight: '600', color: COLORS.ink700 },
  targetBtn: {
    minWidth: 50,
    minHeight: 44,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.cream300,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  targetBtnActive: { backgroundColor: COLORS.sage700, borderColor: COLORS.sage700 },
  targetBtnText: { fontSize: 16, fontWeight: '700', color: COLORS.ink900 },
  targetBtnTextActive: { color: COLORS.cream50 },
})
