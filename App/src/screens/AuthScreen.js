import { useEffect, useState } from 'react'
import {
  BackHandler,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { Ionicons } from '@expo/vector-icons'
import { BrandLogo } from '../components/Icons'
import { COLORS, RADII } from '../theme/tokens'
import {
  hashPassword,
  loadAccounts,
  loadProfile,
  loadRememberedEmail,
  saveAccounts,
  saveProfile,
  saveRememberedEmail,
  saveSession,
} from '../utils/storage'

function getPasswordChecks(password) {
  return [
    { key: 'len', label: 'At least 4 characters', met: password.length >= 4 },
    { key: 'upper', label: 'One capital letter (A–Z)', met: /[A-Z]/.test(password) },
    { key: 'lower', label: 'One small letter (a–z)', met: /[a-z]/.test(password) },
    { key: 'num', label: 'One number (0–9)', met: /[0-9]/.test(password) },
    {
      key: 'special',
      label: 'One special character (@ # ! $ ...)',
      met: /[^A-Za-z0-9]/.test(password),
    },
  ]
}

function validateAuth(values, mode) {
  const errors = {}
  if (mode === 'signup') {
    const trimmedName = values.name.trim()
    if (!trimmedName) {
      errors.name = 'Please enter your full name.'
    } else if (trimmedName.length < 2) {
      errors.name = 'Name must be at least 2 characters.'
    }
  }

  const trimmedEmail = values.email.trim()
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.'
  } else if (!emailPattern.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email, like name@gmail.com'
  }

  if (!values.password) {
    errors.password = 'Please enter your password.'
  } else if (mode === 'signup') {
    const allMet = getPasswordChecks(values.password).every((c) => c.met)
    if (!allMet) {
      errors.password = 'Please meet all password requirements below.'
    }
  } else if (values.password.length < 4) {
    errors.password = 'Password must be at least 4 characters'
  }

  return errors
}

export default function AuthScreen({ navigation, onAuthSuccess }) {
  const [mode, setMode] = useState('signup')
  const [values, setValues] = useState({ name: '', email: '', password: '' })
  const [touched, setTouched] = useState({ name: false, email: false, password: false })
  const [hasSubmitted, setHasSubmitted] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [authError, setAuthError] = useState('')

  const handleBack = () => {
    navigation.replace('Onboarding', { initialSlide: 2 })
    return true
  }

  useEffect(() => {
    loadRememberedEmail().then((savedEmail) => {
      if (savedEmail) {
        setValues((prev) => ({ ...prev, email: savedEmail }))
        setRememberMe(true)
      } else {
        setRememberMe(false)
      }
    })
  }, [])

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', handleBack)
    return () => sub.remove()
  }, [navigation])

  const errors = validateAuth(values, mode)
  const passwordChecks = getPasswordChecks(values.password)
  const isSignUpValid = mode === 'signup' && Object.keys(errors).length === 0

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setTouched({ name: false, email: false, password: false })
    setHasSubmitted(false)
    setAuthError('')
  }

  const handleSubmit = async () => {
    setHasSubmitted(true)
    setAuthError('')
    const currentErrors = validateAuth(values, mode)
    if (Object.keys(currentErrors).length > 0) return

    const cleanEmail = values.email.trim().toLowerCase()
    const hashed = hashPassword(values.password)
    const accounts = await loadAccounts()
    const existingAccount = accounts.find((acc) => acc.email === cleanEmail)

    if (mode === 'signup') {
      if (existingAccount) {
        setAuthError('An account with this email already exists. Please sign in.')
        return
      }
      const cleanName = values.name.trim()
      const newAccount = {
        name: cleanName,
        email: cleanEmail,
        passwordHash: hashed,
      }
      await saveAccounts([...accounts, newAccount])
      await saveSession({ name: cleanName, email: cleanEmail }, true)

      const existingProfile = await loadProfile()
      const nextProfile = {
        ...existingProfile,
        name: cleanName,
        email: cleanEmail,
      }
      await saveProfile(nextProfile)
      if (onAuthSuccess) onAuthSuccess(nextProfile)
      navigation.replace('MainTabs')
      return
    }

    // Sign In mode
    if (!existingAccount) {
      setAuthError('No account found with this email. Please sign up first.')
      return
    }
    const matchesHash = existingAccount.passwordHash
      ? existingAccount.passwordHash === hashed
      : existingAccount.password === values.password
    if (!matchesHash) {
      setAuthError('Incorrect password. Please try again.')
      return
    }

    await saveRememberedEmail(existingAccount.email, rememberMe)
    await saveSession(
      { name: existingAccount.name, email: existingAccount.email },
      rememberMe
    )

    const existingProfile = await loadProfile()
    const nextProfile = {
      ...existingProfile,
      name: existingAccount.name,
      email: existingAccount.email,
    }
    await saveProfile(nextProfile)
    if (onAuthSuccess) onAuthSuccess(nextProfile)
    navigation.replace('MainTabs')
  }

  const showNameError = mode === 'signup' && (touched.name || hasSubmitted) && errors.name
  const showEmailError = (touched.email || hasSubmitted) && errors.email
  const showPasswordError = (touched.password || hasSubmitted) && errors.password

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.topBar}>
            <TouchableOpacity
              style={styles.backBtn}
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel="Back to Onboarding"
            >
              <Ionicons name="arrow-back" size={20} color={COLORS.ink900} />
              <Text style={styles.backBtnText}>Back</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.brandHeader}>
            <View style={styles.brandMark}>
              <BrandLogo size={24} color={COLORS.cream50} />
            </View>
            <Text style={styles.brandName}>NoorTrack</Text>
          </View>

          <View style={styles.card}>
            <View style={styles.toggleRow}>
              <TouchableOpacity
                style={[styles.toggleBtn, mode === 'signup' && styles.toggleBtnActive]}
                onPress={() => switchMode('signup')}
              >
                <Text
                  style={[
                    styles.toggleText,
                    mode === 'signup' && styles.toggleTextActive,
                  ]}
                >
                  Sign Up
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.toggleBtn, mode === 'signin' && styles.toggleBtnActive]}
                onPress={() => switchMode('signin')}
              >
                <Text
                  style={[
                    styles.toggleText,
                    mode === 'signin' && styles.toggleTextActive,
                  ]}
                >
                  Sign In
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.title}>
              {mode === 'signup' ? 'Create your account' : 'Welcome back'}
            </Text>
            <Text style={styles.subtitle}>
              {mode === 'signup'
                ? 'Start tracking your daily prayers and habits.'
                : 'Sign in to continue your daily rhythm.'}
            </Text>

            {Boolean(authError) && (
              <View style={styles.authErrorBox}>
                <Text style={styles.authErrorText}>{authError}</Text>
              </View>
            )}

            {mode === 'signup' && (
              <View style={styles.field}>
                <Text style={styles.label}>Full Name</Text>
                <TextInput
                  style={[styles.input, showNameError && styles.inputInvalid]}
                  placeholder="Enter your name"
                  placeholderTextColor={COLORS.ink500}
                  value={values.name}
                  onChangeText={(t) => {
                    setValues((p) => ({ ...p, name: t }))
                    setAuthError('')
                  }}
                  onBlur={() => setTouched((p) => ({ ...p, name: true }))}
                />
                {showNameError && <Text style={styles.errorText}>{errors.name}</Text>}
              </View>
            )}

            <View style={styles.field}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={[styles.input, showEmailError && styles.inputInvalid]}
                placeholder="name@gmail.com"
                placeholderTextColor={COLORS.ink500}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                value={values.email}
                onChangeText={(t) => {
                  setValues((p) => ({ ...p, email: t }))
                  setAuthError('')
                }}
                onBlur={() => setTouched((p) => ({ ...p, email: true }))}
              />
              {showEmailError && <Text style={styles.errorText}>{errors.email}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.passwordWrap}>
                <TextInput
                  style={[
                    styles.input,
                    styles.passwordInput,
                    showPasswordError && styles.inputInvalid,
                  ]}
                  placeholder={
                    mode === 'signup' ? 'Create a strong password' : 'Enter your password'
                  }
                  placeholderTextColor={COLORS.ink500}
                  secureTextEntry={!showPassword}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  textContentType={mode === 'signup' ? 'newPassword' : 'password'}
                  value={values.password}
                  onChangeText={(t) => {
                    setValues((p) => ({ ...p, password: t }))
                    setAuthError('')
                  }}
                  onBlur={() => setTouched((p) => ({ ...p, password: true }))}
                />
                <TouchableOpacity
                  style={styles.showBtn}
                  onPress={() => setShowPassword((p) => !p)}
                >
                  <Text style={styles.showBtnText}>{showPassword ? 'Hide' : 'Show'}</Text>
                </TouchableOpacity>
              </View>
              {showPasswordError && (
                <Text style={styles.errorText}>{errors.password}</Text>
              )}

              {mode === 'signup' && (
                <View style={styles.checklist}>
                  {passwordChecks.map((rule) => (
                    <View key={rule.key} style={styles.checkRow}>
                      <Ionicons
                        name={rule.met ? 'checkmark-circle' : 'ellipse-outline'}
                        size={17}
                        color={rule.met ? COLORS.sage700 : '#7D8780'}
                      />
                      <Text
                        style={[
                          styles.checkText,
                          rule.met && styles.checkTextMet,
                        ]}
                      >
                        {rule.label}
                      </Text>
                    </View>
                  ))}
                </View>
              )}
              {mode === 'signin' && (
                <TouchableOpacity
                  style={styles.rememberRow}
                  onPress={() => setRememberMe((prev) => !prev)}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: rememberMe }}
                >
                  <Ionicons
                    name={rememberMe ? 'checkbox' : 'square-outline'}
                    size={22}
                    color={rememberMe ? COLORS.sage700 : COLORS.ink500}
                  />
                  <Text style={styles.rememberText}>Remember Me</Text>
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity
              style={[
                styles.submitBtn,
                mode === 'signup' && !isSignUpValid && styles.submitBtnDisabled,
              ]}
              disabled={mode === 'signup' && !isSignUpValid}
              onPress={handleSubmit}
            >
              <Text style={styles.submitBtnText}>
                {mode === 'signup' ? 'Create Account' : 'Sign In'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.cream100,
  },
  scroll: {
    flexGrow: 1,
    padding: 20,
    paddingBottom: 32,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  backBtn: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backBtnText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.ink900,
  },
  brandHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginBottom: 18,
  },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: COLORS.sage700,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.ink900,
  },
  card: {
    backgroundColor: COLORS.cream50,
    borderWidth: 1,
    borderColor: COLORS.cream300,
    borderRadius: RADII.xl,
    padding: 24,
  },
  toggleRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.cream200,
    borderRadius: RADII.pill,
    padding: 4,
    marginBottom: 20,
  },
  toggleBtn: {
    flex: 1,
    minHeight: 44,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleBtnActive: {
    backgroundColor: COLORS.sage700,
  },
  toggleText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink700,
  },
  toggleTextActive: {
    color: COLORS.cream50,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: COLORS.ink900,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 16,
    color: COLORS.ink700,
    marginBottom: 18,
  },
  authErrorBox: {
    backgroundColor: COLORS.errorBg,
    borderWidth: 1,
    borderColor: COLORS.errorBorder,
    borderRadius: RADII.md,
    padding: 12,
    marginBottom: 16,
  },
  authErrorText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.errorText,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.ink900,
    marginBottom: 6,
  },
  input: {
    minHeight: 48,
    backgroundColor: COLORS.white,
    borderWidth: 1.5,
    borderColor: COLORS.cream300,
    borderRadius: RADII.md,
    paddingHorizontal: 14,
    fontSize: 16,
    color: COLORS.ink900,
  },
  inputInvalid: {
    borderColor: COLORS.errorBorder,
    backgroundColor: COLORS.errorBg,
  },
  passwordWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  passwordInput: {
    paddingRight: 76,
  },
  showBtn: {
    position: 'absolute',
    right: 6,
    minHeight: 40,
    minWidth: 58,
    paddingHorizontal: 10,
    borderRadius: RADII.sm,
    backgroundColor: COLORS.sage50,
    alignItems: 'center',
    justifyContent: 'center',
  },
  showBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.sage800,
  },
  errorText: {
    marginTop: 6,
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.errorText,
  },
  checklist: {
    marginTop: 10,
    gap: 6,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  checkText: {
    fontSize: 14,
    color: '#6C756F',
    fontWeight: '500',
  },
  checkTextMet: {
    color: COLORS.sage700,
    fontWeight: '700',
  },
  submitBtn: {
    minHeight: 50,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.sage700,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  submitBtnDisabled: {
    opacity: 0.48,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 12,
    minHeight: 44,
  },
  rememberText: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.ink900,
  },
  submitBtnText: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.cream50,
  },
})
