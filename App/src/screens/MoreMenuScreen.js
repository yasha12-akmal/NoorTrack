import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import ScreenLayout from '../components/ScreenLayout'
import { COLORS, RADII } from '../theme/tokens'

const MORE_ITEMS = [
  {
    route: 'PrayerHistory',
    title: 'Prayer History',
    desc: 'View completed & missed prayers with weekly/monthly stats',
  },
  {
    route: 'Calendar',
    title: 'Monthly Calendar',
    desc: 'Monthly overview with completion dots and daily records',
  },
  {
    route: 'Reminders',
    title: 'Reminders',
    desc: 'Manage prayer and habit notification toggles and times',
  },
  {
    route: 'Profile',
    title: 'Profile & Settings',
    desc: 'Edit name, email, preferences, or log out',
  },
]

export default function MoreMenuScreen({ navigation }) {
  return (
    <ScreenLayout eyebrow="More Tools" title="Explore NoorTrack">

        {MORE_ITEMS.map((item) => (
          <TouchableOpacity
            key={item.route}
            style={styles.card}
            onPress={() => navigation.navigate(item.route)}
          >
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle}>{item.title}</Text>
              <Text style={styles.cardDesc}>{item.desc}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}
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
  card: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.lg,
    padding: 18,
    marginBottom: 12,
  },
  cardTitle: { fontSize: 18, fontWeight: '700', color: COLORS.ink900, marginBottom: 3 },
  cardDesc: { fontSize: 15, color: COLORS.ink700 },
  arrow: { fontSize: 24, fontWeight: '700', color: COLORS.sage700 },
})
