import { useNavigation } from '@react-navigation/native'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { BrandLogo } from './Icons'
import { COLORS } from '../theme/tokens'

export default function AppHeader() {
  const navigation = useNavigation()

  return (
    <View style={styles.header}>
      <TouchableOpacity
        style={styles.brandRow}
        onPress={() => navigation.navigate('MainTabs', { screen: 'Home' })}
        accessibilityRole="button"
        accessibilityLabel="Go to Home"
      >
        <View style={styles.brandMark}>
          <BrandLogo size={24} color={COLORS.cream50} />
        </View>
        <Text style={styles.brandText}>NoorTrack</Text>
      </TouchableOpacity>
    </View>
  )
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: COLORS.cream50,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cream300,
    paddingHorizontal: 16,
    paddingVertical: 12,
    alignItems: 'flex-start',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandMark: {
    width: 42,
    height: 42,
    borderRadius: 11,
    backgroundColor: COLORS.sage700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.ink900,
  },
})
