import { useRef, useState } from 'react'
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { BrandLogo } from '../components/Icons'
import { COLORS, RADII } from '../theme/tokens'

const { width } = Dimensions.get('window')

const SLIDES = [
  {
    id: '1',
    title: 'Mindful Five-Prayer Log',
    desc: 'Track Fajr, Dhuhr, Asr, Maghrib, and Isha with one calm tap every day.',
  },
  {
    id: '2',
    title: 'Prayer-Anchored Habits',
    desc: 'Pair Qur’an reading, dhikr, and daily routines right after your prayers.',
  },
  {
    id: '3',
    title: 'Gentle, Protected Streaks',
    desc: 'Build lasting consistency with encouraging streaks and Mercy-Day protection.',
  },
]

export default function OnboardingScreen({ navigation, route }) {
  const initialSlide = route?.params?.initialSlide ?? 0
  const [activeIndex, setActiveIndex] = useState(initialSlide)
  const listRef = useRef(null)

  const handleGetStarted = () => {
    navigation.replace('Auth')
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.brandRow}>
          <View style={styles.brandMark}>
            <BrandLogo size={20} color={COLORS.cream50} />
          </View>
          <Text style={styles.brandText}>NoorTrack</Text>
        </View>
        <TouchableOpacity
          style={styles.skipBtn}
          onPress={handleGetStarted}
          accessibilityRole="button"
        >
          <Text style={styles.skipText}>Skip</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        horizontal
        pagingEnabled
        initialScrollIndex={initialSlide}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        onMomentumScrollEnd={(e) => {
          const idx = Math.round(e.nativeEvent.contentOffset.x / width)
          setActiveIndex(idx)
        }}
        renderItem={({ item }) => (
          <View style={[styles.slide, { width }]}>
            <View style={styles.card}>
              <Text style={styles.slideTitle}>{item.title}</Text>
              <Text style={styles.slideDesc}>{item.desc}</Text>
            </View>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((s, idx) => (
            <View
              key={s.id}
              style={[styles.dot, activeIndex === idx && styles.dotActive]}
            />
          ))}
        </View>

        <TouchableOpacity
          style={styles.primaryBtn}
          onPress={handleGetStarted}
          accessibilityRole="button"
        >
          <Text style={styles.primaryBtnText}>Get Started</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.cream100,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingTop: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandMark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.sage700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandText: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.ink900,
  },
  skipBtn: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: 'center',
    alignItems: 'flex-end',
    paddingHorizontal: 8,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.sage700,
  },
  slide: {
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.xl,
    padding: 32,
  },
  slideTitle: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.ink900,
    marginBottom: 12,
  },
  slideDesc: {
    fontSize: 17,
    lineHeight: 26,
    color: COLORS.ink700,
  },
  footer: {
    paddingHorizontal: 24,
    paddingBottom: 28,
    gap: 20,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.cream300,
  },
  dotActive: {
    width: 24,
    backgroundColor: COLORS.sage700,
  },
  primaryBtn: {
    minHeight: 50,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sage700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.cream50,
  },
})
