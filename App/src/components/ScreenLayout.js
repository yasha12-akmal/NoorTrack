import { ScrollView, StyleSheet, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import AppHeader from './AppHeader'
import { COLORS } from '../theme/tokens'

export default function ScreenLayout({ eyebrow, title, children }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.container}>
        {Boolean(eyebrow) && <Text style={styles.eyebrow}>{eyebrow}</Text>}
        {Boolean(title) && <Text style={styles.title}>{title}</Text>}
        {children}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.cream100,
  },
  container: {
    padding: 16,
    paddingTop: 14,
    paddingBottom: 24,
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.sage700,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.ink900,
    marginBottom: 12,
  },
})
