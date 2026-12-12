import { createContext, useContext, useState } from 'react'
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { BrandLogo, CheckIcon, FlameIcon } from './Icons'
import { COLORS, RADII } from '../theme/tokens'

const SidebarContext = createContext({
  openSidebar: () => {},
  closeSidebar: () => {},
})

export function useSidebar() {
  return useContext(SidebarContext)
}

const MENU_ITEMS = [
  { key: 'Home', label: 'Home (Today)', tab: 'Home', icon: 'home' },
  { key: 'Prayers', label: 'Prayer Tracker', tab: 'Prayers', icon: 'check' },
  { key: 'Habits', label: 'Habit Tracker', tab: 'Habits', icon: 'check' },
  { key: 'Streaks', label: 'Streaks & Badges', tab: 'Streaks', icon: 'flame' },
  {
    key: 'PrayerHistory',
    label: 'Prayer History',
    tab: 'More',
    screen: 'PrayerHistory',
    icon: 'check',
  },
  {
    key: 'Calendar',
    label: 'Calendar',
    tab: 'More',
    screen: 'Calendar',
    icon: 'home',
  },
  {
    key: 'Reminders',
    label: 'Reminders',
    tab: 'More',
    screen: 'Reminders',
    icon: 'flame',
  },
  {
    key: 'Profile',
    label: 'Profile & Settings',
    tab: 'More',
    screen: 'Profile',
    icon: 'home',
  },
]

function SidebarIcon({ type, active }) {
  const color = active ? COLORS.cream50 : COLORS.sage700
  if (type === 'flame') return <FlameIcon size={18} color={color} />
  if (type === 'check') return <CheckIcon size={16} color={color} />
  return <BrandLogo size={18} color={color} />
}

export function SidebarMenuButton() {
  const { openSidebar } = useSidebar()
  return (
    <TouchableOpacity
      style={styles.menuBtn}
      onPress={openSidebar}
      accessibilityRole="button"
      accessibilityLabel="Open navigation menu"
    >
      <View style={styles.menuLines}>
        <View style={styles.menuLine} />
        <View style={styles.menuLine} />
        <View style={styles.menuLine} />
      </View>
      <Text style={styles.menuBtnText}>Menu</Text>
    </TouchableOpacity>
  )
}

export function SidebarProvider({
  navigationRef,
  activeRouteName,
  userName,
  onLogout,
  children,
}) {
  const [visible, setVisible] = useState(false)

  const openSidebar = () => setVisible(true)
  const closeSidebar = () => setVisible(false)

  const handleSelect = (item) => {
    setVisible(false)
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
        animationType="fade"
        onRequestClose={closeSidebar}
      >
        <View style={styles.overlay}>
          <SafeAreaView style={styles.drawer} edges={['top', 'bottom']}>
            <View style={styles.drawerHeader}>
              <View style={styles.brandRow}>
                <View style={styles.brandMark}>
                  <BrandLogo size={20} color={COLORS.cream50} />
                </View>
                <View>
                  <Text style={styles.brandTitle}>NoorTrack</Text>
                  <Text style={styles.brandSub}>Daily Rhythm</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.closeBtn}
                onPress={closeSidebar}
                accessibilityLabel="Close menu"
              >
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.navList} showsVerticalScrollIndicator={false}>
              {MENU_ITEMS.map((item) => {
                const isActive = activeRouteName === item.key
                return (
                  <TouchableOpacity
                    key={item.key}
                    style={[styles.navItem, isActive && styles.navItemActive]}
                    onPress={() => handleSelect(item)}
                  >
                    <SidebarIcon type={item.icon} active={isActive} />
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
                  setVisible(false)
                  if (onLogout) onLogout()
                }}
              >
                <Text style={styles.logoutText}>Log Out</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>

          <Pressable style={styles.backdrop} onPress={closeSidebar} />
        </View>
      </Modal>
    </SidebarContext.Provider>
  )
}

const styles = StyleSheet.create({
  menuBtn: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    marginBottom: 12,
  },
  menuLines: { gap: 3.5 },
  menuLine: {
    width: 16,
    height: 2,
    backgroundColor: COLORS.ink900,
    borderRadius: 1,
  },
  menuBtnText: { fontSize: 15, fontWeight: '700', color: COLORS.ink900 },
  overlay: {
    flex: 1,
    flexDirection: 'row',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(24, 34, 27, 0.38)',
  },
  drawer: {
    width: 270,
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
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.cream300,
    marginBottom: 12,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandMark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: COLORS.sage700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandTitle: { fontSize: 19, fontWeight: '700', color: COLORS.ink900 },
  brandSub: { fontSize: 12, fontWeight: '600', color: COLORS.sage700 },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeText: { fontSize: 18, fontWeight: '700', color: COLORS.ink700 },
  navList: { flex: 1 },
  navItem: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    marginBottom: 4,
  },
  navItemActive: {
    backgroundColor: COLORS.sage700,
  },
  navLabel: { fontSize: 16, fontWeight: '700', color: COLORS.ink700 },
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
