import { createContext, useContext, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { BrandLogo } from './Icons'
import { COLORS, RADII, SHADOWS } from '../theme/tokens'

const SidebarContext = createContext({
  openSidebar: () => {},
  closeSidebar: () => {},
})

export function useSidebar() {
  return useContext(SidebarContext)
}

const MENU_ITEMS = [
  { key: 'Home', label: 'Dashboard', tab: 'Home' },
  { key: 'Prayers', label: 'Daily Prayer Tracker', tab: 'Prayers' },
  { key: 'Habits', label: 'Habit Tracker', tab: 'Habits' },
  {
    key: 'Tasbeeh',
    label: 'Tasbeeh',
    tab: 'Menu',
    screen: 'Tasbeeh',
  },
  { key: 'Streaks', label: 'Streaks & Badges', tab: 'Streaks' },
  {
    key: 'Reminders',
    label: 'Reminders',
    tab: 'Menu',
    screen: 'Reminders',
  },
  {
    key: 'Calendar',
    label: 'Calendar',
    tab: 'Menu',
    screen: 'Calendar',
  },
  {
    key: 'Profile',
    label: 'Profile & Settings',
    tab: 'Menu',
    screen: 'Profile',
  },
]

export function SidebarProvider({
  navigationRef,
  activeRouteName,
  userName,
  onLogout,
  children,
}) {
  const [visible, setVisible] = useState(false)
  const slideAnim = useRef(new Animated.Value(-270)).current

  const openSidebar = () => setVisible(true)
  const closeSidebar = () => {
    Animated.timing(slideAnim, {
      toValue: -270,
      duration: 200,
      useNativeDriver: true,
    }).start(() => setVisible(false))
  }

  useEffect(() => {
    if (visible) {
      slideAnim.setValue(-270)
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }).start()
    }
  }, [visible, slideAnim])

  const handleSelect = (item) => {
    closeSidebar()
    if (!navigationRef?.current) return
    if (item.screen) {
      navigationRef.current.navigate('MainTabs', {
        screen: item.tab,
        params: { screen: item.screen },
      })
    } else {
      navigationRef.current.navigate('MainTabs', { screen: item.tab })
    }
  }

  const displayName = userName?.trim() || 'Member'
  const initial = displayName.charAt(0).toUpperCase()

  return (
    <SidebarContext.Provider value={{ openSidebar, closeSidebar }}>
      {children}

      <Modal
        visible={visible}
        transparent
        animationType="none"
        onRequestClose={closeSidebar}
      >
        <View style={styles.overlay}>
          <Animated.View
            style={[
              styles.drawerWrap,
              { transform: [{ translateX: slideAnim }] },
            ]}
          >
            <SafeAreaView style={styles.drawer} edges={['top', 'bottom']}>
              <View style={styles.drawerHeader}>
                <TouchableOpacity
                  style={styles.brandRow}
                  onPress={() => handleSelect(MENU_ITEMS[0])}
                  accessibilityRole="button"
                  accessibilityLabel="Go to Dashboard"
                >
                  <View style={styles.brandMark}>
                    <BrandLogo size={20} color={COLORS.cream50} />
                  </View>
                  <View>
                    <Text style={styles.brandTitle}>NoorTrack</Text>
                    <Text style={styles.brandSub}>Daily Rhythm</Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.closeBtn}
                  onPress={closeSidebar}
                  accessibilityLabel="Close menu"
                >
                  <Text style={styles.closeText}>✕</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                style={styles.navList}
                showsVerticalScrollIndicator={false}
              >
                {MENU_ITEMS.map((item) => {
                  const isActive = activeRouteName === item.key
                  return (
                    <TouchableOpacity
                      key={item.key}
                      style={[
                        styles.navItem,
                        isActive && styles.navItemActive,
                      ]}
                      onPress={() => handleSelect(item)}
                    >
                      <View
                        style={[
                          styles.navDot,
                          isActive && styles.navDotActive,
                        ]}
                      />
                      <Text
                        style={[
                          styles.navLabel,
                          isActive && styles.navLabelActive,
                        ]}
                      >
                        {item.label}
                      </Text>
                    </TouchableOpacity>
                  )
                })}
              </ScrollView>

              <View style={styles.drawerFooter}>
                <View style={styles.userRow}>
                  <View style={styles.avatar}>
                    <Text style={styles.avatarText}>{initial}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.userName} numberOfLines={1}>
                      {displayName}
                    </Text>
                    <Text style={styles.userRole}>Active Member</Text>
                  </View>
                </View>
                <TouchableOpacity
                  style={styles.logoutBtn}
                  onPress={() => {
                    closeSidebar()
                    if (onLogout) onLogout()
                  }}
                >
                  <Text style={styles.logoutText}>Log Out</Text>
                </TouchableOpacity>
              </View>
            </SafeAreaView>
          </Animated.View>

          <Pressable style={styles.backdrop} onPress={closeSidebar} />
        </View>
      </Modal>
    </SidebarContext.Provider>
  )
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 34, 27, 0.38)',
  },
  drawerWrap: {
    width: 268,
    height: '100%',
  },
  drawer: {
    flex: 1,
    backgroundColor: COLORS.cream50,
    borderRightWidth: 1,
    borderRightColor: COLORS.cream300,
    paddingHorizontal: 16,
    paddingVertical: 16,
    justifyContent: 'space-between',
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cream300,
    marginBottom: 12,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.sage700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: { fontSize: 20, fontWeight: '700', color: COLORS.ink900 },
  brandSub: { fontSize: 12, fontWeight: '600', color: COLORS.sage700 },
  closeBtn: {
    minWidth: 40,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { fontSize: 18, fontWeight: '700', color: COLORS.ink700 },
  navList: { flex: 1 },
  navItem: {
    minHeight: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    marginBottom: 4,
  },
  navItemActive: {
    backgroundColor: COLORS.sage700,
    ...SHADOWS.card,
  },
  navDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#9BA59E',
  },
  navDotActive: {
    backgroundColor: COLORS.cream50,
  },
  navLabel: { fontSize: 15.5, fontWeight: '700', color: COLORS.ink700 },
  navLabelActive: { color: COLORS.cream50 },
  drawerFooter: {
    borderTopWidth: 1,
    borderTopColor: COLORS.cream300,
    paddingTop: 14,
    gap: 12,
  },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: COLORS.sage100,
    borderWidth: 1,
    borderColor: COLORS.sage200,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 16, fontWeight: '700', color: COLORS.sage800 },
  userName: { fontSize: 16, fontWeight: '700', color: COLORS.ink900 },
  userRole: { fontSize: 13, color: COLORS.ink500 },
  logoutBtn: {
    minHeight: 44,
    borderRadius: RADII.pill,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    backgroundColor: COLORS.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoutText: { fontSize: 15, fontWeight: '700', color: COLORS.ink900 },
})
