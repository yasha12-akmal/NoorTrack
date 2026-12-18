import { useRef, useState } from 'react'
import { StatusBar } from 'expo-status-bar'
import { useFonts } from 'expo-font'
import { Ionicons } from '@expo/vector-icons'
import { NavigationContainer, StackActions } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context'
import { SidebarProvider, useSidebar } from './src/components/MobileSidebar'
import { COLORS } from './src/theme/tokens'
import { clearSession } from './src/utils/storage'

import SplashScreen from './src/screens/SplashScreen'
import OnboardingScreen from './src/screens/OnboardingScreen'
import AuthScreen from './src/screens/AuthScreen'
import HomeScreen from './src/screens/HomeScreen'
import PrayerTrackerScreen from './src/screens/PrayerTrackerScreen'
import HabitTrackerScreen from './src/screens/HabitTrackerScreen'
import TasbeehScreen from './src/screens/TasbeehScreen'
import StreaksScreen from './src/screens/StreaksScreen'
import MoreMenuScreen from './src/screens/MoreMenuScreen'
import CalendarScreen from './src/screens/CalendarScreen'
import RemindersScreen from './src/screens/RemindersScreen'
import ProfileScreen from './src/screens/ProfileScreen'

const RootStack = createNativeStackNavigator()
const Tab = createBottomTabNavigator()
const MoreStack = createNativeStackNavigator()

const TAB_ICONS = {
  Home: { active: 'home', inactive: 'home-outline' },
  Prayers: { active: 'moon', inactive: 'moon-outline' },
  Habits: { active: 'checkmark-circle', inactive: 'checkmark-circle-outline' },
  Streaks: { active: 'flame', inactive: 'flame-outline' },
  Menu: { active: 'menu', inactive: 'menu-outline' },
}

function MoreStackNavigator({ onLogout, onProfileUpdate }) {
  return (
    <MoreStack.Navigator screenOptions={{ headerShown: false }}>
      <MoreStack.Screen name="MoreMenu" component={MoreMenuScreen} />
      <MoreStack.Screen name="Tasbeeh" component={TasbeehScreen} />
      <MoreStack.Screen name="Calendar" component={CalendarScreen} />
      <MoreStack.Screen name="Reminders" component={RemindersScreen} />
      <MoreStack.Screen name="Profile">
        {(props) => (
          <ProfileScreen
            {...props}
            onLogout={onLogout}
            onProfileUpdate={onProfileUpdate}
          />
        )}
      </MoreStack.Screen>
    </MoreStack.Navigator>
  )
}

function MainTabs({ userName, onLogout, onProfileUpdate }) {
  const insets = useSafeAreaInsets()
  const { openSidebar } = useSidebar()
  const bottomPad = Math.max(insets.bottom, 8)

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.sage700,
        tabBarInactiveTintColor: COLORS.ink500,
        tabBarIcon: ({ focused, color }) => {
          const iconSet = TAB_ICONS[route.name] || TAB_ICONS.Home
          return (
            <Ionicons
              name={focused ? iconSet.active : iconSet.inactive}
              size={20}
              color={color}
            />
          )
        },
        tabBarStyle: {
          backgroundColor: COLORS.cream50,
          borderTopColor: COLORS.cream300,
          height: 52 + bottomPad,
          paddingBottom: bottomPad,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11.5,
          fontWeight: '700',
        },
      })}
    >
      <Tab.Screen name="Home">
        {(props) => <HomeScreen {...props} userName={userName} />}
      </Tab.Screen>
      <Tab.Screen name="Prayers" component={PrayerTrackerScreen} />
      <Tab.Screen name="Habits" component={HabitTrackerScreen} />
      <Tab.Screen name="Streaks" component={StreaksScreen} />
      <Tab.Screen
        name="Menu"
        listeners={{
          tabPress: (e) => {
            e.preventDefault()
            openSidebar()
          },
        }}
      >
        {(props) => (
          <MoreStackNavigator
            {...props}
            onLogout={onLogout}
            onProfileUpdate={onProfileUpdate}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  )
}

export default function App() {
  const [fontsLoaded] = useFonts({
    ...Ionicons.font,
  })
  const [userName, setUserName] = useState('')
  const [activeRouteName, setActiveRouteName] = useState('Home')
  const navigationRef = useRef(null)

  if (!fontsLoaded) {
    return null
  }

  const handleLogout = async () => {
    await clearSession()
    setUserName('')
    if (navigationRef.current) {
      navigationRef.current.dispatch(StackActions.replace('Auth'))
    }
  }

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SidebarProvider
        navigationRef={navigationRef}
        activeRouteName={activeRouteName}
        userName={userName}
        onLogout={handleLogout}
      >
        <NavigationContainer
          ref={navigationRef}
          onStateChange={() => {
            const current = navigationRef.current?.getCurrentRoute()?.name
            if (current) setActiveRouteName(current)
          }}
        >
          <RootStack.Navigator screenOptions={{ headerShown: false }}>
            <RootStack.Screen name="Splash">
              {(props) => (
                <SplashScreen
                  {...props}
                  onSessionRestored={(session) => setUserName(session.name || '')}
                />
              )}
            </RootStack.Screen>
            <RootStack.Screen name="Onboarding" component={OnboardingScreen} />
            <RootStack.Screen name="Auth">
              {(props) => (
                <AuthScreen
                  {...props}
                  onAuthSuccess={(profile) => setUserName(profile.name)}
                />
              )}
            </RootStack.Screen>
            <RootStack.Screen name="MainTabs">
              {(props) => (
                <MainTabs
                  {...props}
                  userName={userName}
                  onProfileUpdate={(p) => setUserName(p.name)}
                  onLogout={handleLogout}
                />
              )}
            </RootStack.Screen>
          </RootStack.Navigator>
        </NavigationContainer>
      </SidebarProvider>
    </SafeAreaProvider>
  )
}
