export const INITIAL_HERO_PRAYERS = [
  { id: 'fajr', name: 'Fajr', time: '05:18 AM', done: true },
  { id: 'dhuhr', name: 'Dhuhr', time: '12:25 PM', done: true },
  { id: 'asr', name: 'Asr', time: '03:42 PM', done: true },
  { id: 'maghrib', name: 'Maghrib', time: '05:54 PM', done: false },
  { id: 'isha', name: 'Isha', time: '07:20 PM', done: false },
]

export const INITIAL_HERO_HABITS = [
  { id: 'adhkar', name: 'Morning Adhkar', anchor: 'After Fajr', done: true },
  { id: 'quran', name: 'Read 4 Pages Qur’an', anchor: 'After Maghrib', done: false },
]

export const CORE_FEATURES = [
  {
    id: 'prayer-log',
    icon: 'clock',
    tag: 'Prayer Log',
    title: 'Daily Five-Prayer Log',
    description:
      'Log Fajr, Dhuhr, Asr, Maghrib, and Isha with one calm tap. Clearly distinguish on-time prayers from late make-up check-ins without visual clutter.',
  },
  {
    id: 'habits',
    icon: 'leaf',
    tag: 'Habits',
    title: 'Prayer-Anchored Habits',
    description:
      'Build lasting routines—like morning adhkar, daily Qur’an reading, hydration, or evening reflection—by pairing each habit directly with a daily prayer.',
  },
  {
    id: 'streaks',
    icon: 'flame',
    tag: 'Streaks',
    title: 'Gentle, Protected Streaks',
    description:
      'Stay encouraged with clear streak counters and a sage consistency view. Built-in Mercy Days protect your momentum during travel, illness, or rest.',
  },
  {
    id: 'reminders',
    icon: 'bell',
    tag: 'Reminders',
    title: 'Thoughtful Prayer & Habit Reminders',
    description:
      'Receive quiet, timely nudges before a prayer window closes or when an anchored habit is due—keeping you on track without noisy alarm fatigue.',
  },
]

export const HOW_IT_WORKS_STEPS = [
  {
    num: '01',
    title: 'Choose Your Prayers & Habits',
    description:
      'Set your local prayer schedule and pick a few daily habits—like adhkar, Qur’an pages, or wellness routines—to pair with each salah.',
  },
  {
    num: '02',
    title: 'Check In & Stay Reminded',
    description:
      'Get gentle reminders when windows open and log each prayer or habit in seconds across web or mobile.',
  },
  {
    num: '03',
    title: 'Grow Calm, Lasting Streaks',
    description:
      'Watch your consistency grow day by day with encouraging streaks and Mercy Days that respect real life.',
  },
]
