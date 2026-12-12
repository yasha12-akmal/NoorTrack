import { ScrollView, StyleSheet, Text } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { SidebarMenuButton } from './MobileSidebar'
import { COLORS } from '../theme/tokens'

export default function ScreenLayout({ eyebrow, title, children }) {
  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.container}>
        <SidebarMenuButton />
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
    padding: 20,
    paddingBottom: 32,
  },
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
})
