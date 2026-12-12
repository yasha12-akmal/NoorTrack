import { useCallback, useState } from 'react'
import { useFocusEffect } from '@react-navigation/native'
import {
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import ScreenLayout from '../components/ScreenLayout'
import { COLORS, RADII } from '../theme/tokens'
import {
  DEFAULT_PROFILE,
  deriveNameFromEmail,
  loadProfile,
  saveProfile,
} from '../utils/storage'

export default function ProfileScreen({ onLogout, onProfileUpdate }) {
  const [profile, setProfile] = useState(DEFAULT_PROFILE)
  const [savedMsg, setSavedMsg] = useState('')

  useFocusEffect(
    useCallback(() => {
      loadProfile().then(setProfile)
    }, [])
  )

  const handleSave = async () => {
    const cleanEmail = profile.email.trim()
    const cleanName = profile.name.trim() || deriveNameFromEmail(cleanEmail)
    const next = { ...profile, name: cleanName, email: cleanEmail }
    setProfile(next)
    await saveProfile(next)
    if (onProfileUpdate) onProfileUpdate(next)
    setSavedMsg('Profile & preferences saved.')
  }

  return (
    <ScreenLayout eyebrow="Account & Preferences" title="Profile & Settings">

        {Boolean(savedMsg) && (
          <View style={styles.successBanner}>
            <Text style={styles.successText}>{savedMsg}</Text>
          </View>
        )}

        <View style={styles.card}>
          <Text style={styles.label}>Full Name</Text>
          <TextInput
            style={styles.input}
            value={profile.name}
            placeholder="Your name"
            placeholderTextColor={COLORS.ink500}
            onChangeText={(t) => {
              setProfile((p) => ({ ...p, name: t }))
              setSavedMsg('')
            }}
          />

          <Text style={styles.label}>Email Address</Text>
          <TextInput
            style={styles.input}
            value={profile.email}
            placeholder="name@gmail.com"
            placeholderTextColor={COLORS.ink500}
            keyboardType="email-address"
            autoCapitalize="none"
            onChangeText={(t) => {
              setProfile((p) => ({ ...p, email: t }))
              setSavedMsg('')
            }}
          />

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchTitle}>Mercy-Day Streak Protection</Text>
              <Text style={styles.switchSub}>
                Preserve streaks during travel or rest days
              </Text>
            </View>
            <Switch
              value={profile.mercyDays}
              onValueChange={(v) => {
                setProfile((p) => ({ ...p, mercyDays: v }))
                setSavedMsg('')
              }}
              trackColor={{ false: '#D0D5D1', true: COLORS.sage700 }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#D0D5D1"
            />
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
            <Text style={styles.saveBtnText}>Save Changes</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.logoutBtn} onPress={onLogout}>
            <Text style={styles.logoutBtnText}>Log Out</Text>
          </TouchableOpacity>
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
  successBanner: {
    backgroundColor: COLORS.sage100,
    borderWidth: 1,
    borderColor: COLORS.sage200,
    borderRadius: RADII.md,
    padding: 14,
    marginBottom: 14,
  },
  successText: { fontSize: 15, fontWeight: '700', color: COLORS.sage800 },
  card: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.lg,
    padding: 18,
  },
  label: { fontSize: 16, fontWeight: '600', color: COLORS.ink900, marginBottom: 6 },
  input: {
    minHeight: 48,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.cream300,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    fontSize: 16,
    color: COLORS.ink900,
    marginBottom: 16,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.cream200,
    marginBottom: 16,
  },
  switchTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink900 },
  switchSub: { fontSize: 14, color: COLORS.ink500 },
  saveBtn: {
    minHeight: 48,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sage700,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  saveBtnText: { fontSize: 16, fontWeight: '700', color: COLORS.cream50 },
  logoutBtn: {
    minHeight: 48,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.cream50,
    borderWidth: 1.5,
    borderColor: COLORS.errorBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutBtnText: { fontSize: 16, fontWeight: '700', color: COLORS.errorText },
})
