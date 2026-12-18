import { useEffect, useState } from 'react'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { clearSession, loadSession } from './utils/authSession'
import AppLayout from './components/AppLayout'
import LandingPage from './pages/LandingPage'
import AuthPage from './pages/AuthPage'
import DashboardPage from './pages/DashboardPage'
import PrayerTrackerPage from './pages/PrayerTrackerPage'
import HabitTrackerPage from './pages/HabitTrackerPage'
import TasbeehPage from './pages/TasbeehPage'
import StreaksPage from './pages/StreaksPage'
import RemindersPage from './pages/RemindersPage'
import CalendarPage from './pages/CalendarPage'
import ProfilePage, {
  deriveNameFromEmail,
  loadProfile,
  saveProfile,
} from './pages/ProfilePage'

export default function App() {
  const navigate = useNavigate()
  const location = useLocation()
  const [authMode, setAuthMode] = useState('signup')
  const [userName, setUserName] = useState(
    () => loadSession()?.name || loadProfile().name
  )
  const [userEmail, setUserEmail] = useState(
    () => loadSession()?.email || loadProfile().email
  )

  useEffect(() => {
    const activeSession = loadSession()
    if (activeSession?.email && (location.pathname === '/' || location.pathname === '/auth')) {
      setUserName(activeSession.name || '')
      setUserEmail(activeSession.email)
      navigate('/dashboard', { replace: true })
    }
  }, [])

  const handleLogout = () => {
    clearSession()
    handleOpenAuth('signin')
  }

  const handleNavigateHome = (sectionId = null) => {
    navigate('/')
    if (sectionId) {
      setTimeout(() => {
        const target = document.getElementById(sectionId)
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' })
        }
      }, 40)
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  const handleOpenAuth = (mode = 'signup') => {
    setAuthMode(mode)
    navigate('/auth')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleOpenDashboard = (name = '', email = '') => {
    if (name || email) {
      const current = loadProfile(name, email)
      const resolvedName =
        name || current.name || deriveNameFromEmail(email || current.email)
      const nextProfile = {
        ...current,
        name: resolvedName,
        email: email || current.email,
      }
      saveProfile(nextProfile)
      setUserName(nextProfile.name)
      setUserEmail(nextProfile.email)
    }
    navigate('/dashboard')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goTo = (path) => {
    navigate(path)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const wrapWithSidebar = (page) => (
    <AppLayout userName={userName} onLogout={handleLogout}>
      {page}
    </AppLayout>
  )

  return (
    <Routes>
      <Route
        path="/"
        element={
          <LandingPage
            onNavigateHome={handleNavigateHome}
            onOpenAuth={handleOpenAuth}
          />
        }
      />
      <Route
        path="/auth"
        element={
          <AuthPage
            initialMode={authMode}
            onNavigateHome={handleNavigateHome}
            onModeChange={setAuthMode}
            onOpenDashboard={handleOpenDashboard}
          />
        }
      />
      <Route
        path="/dashboard"
        element={wrapWithSidebar(
          <DashboardPage
            userName={userName}
            onNavigateHome={handleNavigateHome}
            onOpenAuth={handleOpenAuth}
            onOpenPrayerTracker={() => goTo('/prayer-tracker')}
            onOpenPrayerHistory={() => goTo('/prayer-history')}
            onOpenHabitTracker={() => goTo('/habits')}
            onOpenStreaks={() => goTo('/streaks')}
            onOpenReminders={() => goTo('/reminders')}
            onOpenCalendar={() => goTo('/calendar')}
            onOpenProfile={() => goTo('/profile')}
          />
        )}
      />
      <Route
        path="/prayer-tracker"
        element={wrapWithSidebar(
          <PrayerTrackerPage
            onNavigateHome={handleNavigateHome}
            onOpenDashboard={() => goTo('/dashboard')}
          />
        )}
      />
      <Route
        path="/habits"
        element={wrapWithSidebar(
          <HabitTrackerPage
            onNavigateHome={handleNavigateHome}
            onOpenDashboard={() => goTo('/dashboard')}
            onOpenStreaks={() => goTo('/streaks')}
          />
        )}
      />
      <Route
        path="/tasbeeh"
        element={wrapWithSidebar(<TasbeehPage userEmail={userEmail} />)}
      />
      <Route
        path="/streaks"
        element={wrapWithSidebar(
          <StreaksPage
            onNavigateHome={handleNavigateHome}
            onOpenDashboard={() => goTo('/dashboard')}
            onOpenHabitTracker={() => goTo('/habits')}
          />
        )}
      />
      <Route
        path="/reminders"
        element={wrapWithSidebar(
          <RemindersPage
            onNavigateHome={handleNavigateHome}
            onOpenDashboard={() => goTo('/dashboard')}
            onOpenCalendar={() => goTo('/calendar')}
            onOpenProfile={() => goTo('/profile')}
          />
        )}
      />
      <Route
        path="/calendar"
        element={wrapWithSidebar(
          <CalendarPage
            onNavigateHome={handleNavigateHome}
            onOpenDashboard={() => goTo('/dashboard')}
            onOpenPrayerTracker={() => goTo('/prayer-tracker')}
          />
        )}
      />
      <Route
        path="/profile"
        element={wrapWithSidebar(
          <ProfilePage
            userName={userName}
            userEmail={userEmail}
            onOpenDashboard={() => goTo('/dashboard')}
            onOpenReminders={() => goTo('/reminders')}
            onLogout={handleLogout}
            onProfileUpdate={(name, email) => {
              setUserName(name)
              setUserEmail(email)
            }}
          />
        )}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
