import { useEffect } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { BrandLogo } from '../components/Icons'
import { COLORS, RADII } from '../theme/tokens'
import { loadSession } from '../utils/storage'

export default function SplashScreen({ navigation, onSessionRestored }) {
  useEffect(() => {
    const timer = setTimeout(async () => {
      const session = await loadSession()
      if (session?.email) {
        if (onSessionRestored) onSessionRestored(session)
        navigation.replace('MainTabs')
      } else {
        navigation.replace('Onboarding')
      }
    }, 1600)
    return () => clearTimeout(timer)
  }, [navigation])

  return (
    <View style={styles.container}>
      <View style={styles.logoBox}>
        <BrandLogo size={42} color={COLORS.cream50} />
      </View>
      <Text style={styles.title}>NoorTrack</Text>
      <Text style={styles.subtitle}>Daily Prayer & Habit Tracker</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream100,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  logoBox: {
    width: 84,
    height: 84,
    borderRadius: RADII.lg,
    backgroundColor: COLORS.sage700,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: COLORS.ink900,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.sage700,
  },
})
