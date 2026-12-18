import { useEffect, useState } from 'react'
import { getDateKey } from '../utils/prayerStorage'

const BUILTIN_DHIKR = [
  'SubhanAllah',
  'Alhamdulillah',
  'Allahu Akbar',
  'Astaghfirullah',
  'La ilaha illallah',
  'Durood Shareef',
]

const TARGET_OPTIONS = [33, 99, 100]

function getStorageKey(userEmail) {
  const safeUser = (userEmail || 'guest').trim().toLowerCase() || 'guest'
  return `noortrack_tasbeeh_v1_${safeUser}`
}

function loadTasbeehState(userEmail) {
  const todayKey = getDateKey()
  try {
    const raw = localStorage.getItem(getStorageKey(userEmail))
    if (raw) {
      const parsed = JSON.parse(raw)
      const customTasbeehs = Array.isArray(parsed.customTasbeehs)
        ? parsed.customTasbeehs
        : []
      const countsByDhikr =
        parsed.countsByDhikr && typeof parsed.countsByDhikr === 'object'
          ? parsed.countsByDhikr
          : {}
      return {
        dhikr: parsed.dhikr || BUILTIN_DHIKR[0],
        countsByDhikr,
        customTasbeehs,
        target: typeof parsed.target === 'number' ? parsed.target : 33,
        todayDate: todayKey,
        todayTotal:
          parsed.todayDate === todayKey && typeof parsed.todayTotal === 'number'
            ? Math.max(0, parsed.todayTotal)
            : 0,
      }
    }
  } catch {
    // ignore storage errors
  }
  return {
    dhikr: BUILTIN_DHIKR[0],
    countsByDhikr: {},
    customTasbeehs: [],
    target: 33,
    todayDate: todayKey,
    todayTotal: 0,
  }
}

export default function TasbeehPage({ userEmail = '' }) {
  const [state, setState] = useState(() => loadTasbeehState(userEmail))
  const [showAddForm, setShowAddForm] = useState(false)
  const [newName, setNewName] = useState('')
  const [newTarget, setNewTarget] = useState('')
  const [addError, setAddError] = useState('')

  useEffect(() => {
    setState(loadTasbeehState(userEmail))
  }, [userEmail])

  useEffect(() => {
    try {
      localStorage.setItem(getStorageKey(userEmail), JSON.stringify(state))
    } catch {
      // ignore storage errors
    }
  }, [state, userEmail])

  const currentCount = Math.max(0, state.countsByDhikr[state.dhikr] || 0)
  const activeCustom = state.customTasbeehs.find((c) => c.name === state.dhikr)
  const activeTarget = activeCustom?.target || state.target || 33
  const progressPct = Math.min(100, Math.round((currentCount / activeTarget) * 100))
  const targetReached = currentCount >= activeTarget

  const handleIncrement = () => {
    const todayKey = getDateKey()
    setState((prev) => {
      const prevCount = Math.max(0, prev.countsByDhikr[prev.dhikr] || 0)
      return {
        ...prev,
        countsByDhikr: { ...prev.countsByDhikr, [prev.dhikr]: prevCount + 1 },
        todayDate: todayKey,
        todayTotal: (prev.todayDate === todayKey ? prev.todayTotal : 0) + 1,
      }
    })
  }

  const handleDecrement = () => {
    setState((prev) => {
      const prevCount = Math.max(0, prev.countsByDhikr[prev.dhikr] || 0)
      return {
        ...prev,
        countsByDhikr: {
          ...prev.countsByDhikr,
          [prev.dhikr]: Math.max(0, prevCount - 1),
        },
      }
    })
  }

  const handleReset = () => {
    if (currentCount === 0) return
    if (window.confirm(`Reset your "${state.dhikr}" count to 0?`)) {
      setState((prev) => ({
        ...prev,
        countsByDhikr: { ...prev.countsByDhikr, [prev.dhikr]: 0 },
      }))
    }
  }

  const handleAddCustom = (event) => {
    event.preventDefault()
    const trimmed = newName.trim()
    if (!trimmed) {
      setAddError('Please enter a Tasbeeh name.')
      return
    }
    const allNames = [
      ...BUILTIN_DHIKR,
      ...state.customTasbeehs.map((c) => c.name),
    ].map((n) => n.toLowerCase())

    if (allNames.includes(trimmed.toLowerCase())) {
      setAddError('This Tasbeeh already exists.')
      return
    }

    const parsedTarget = parseInt(newTarget, 10)
    const targetVal =
      !Number.isNaN(parsedTarget) && parsedTarget > 0 ? parsedTarget : 33

    setState((prev) => ({
      ...prev,
      customTasbeehs: [
        ...prev.customTasbeehs,
        { name: trimmed, target: targetVal },
      ],
      dhikr: trimmed,
      countsByDhikr: { ...prev.countsByDhikr, [trimmed]: 0 },
    }))
    setNewName('')
    setNewTarget('')
    setAddError('')
    setShowAddForm(false)
  }

  const handleDeleteCustom = (name) => {
    if (!window.confirm(`Delete custom Tasbeeh "${name}"?`)) return
    setState((prev) => {
      const nextCustom = prev.customTasbeehs.filter((c) => c.name !== name)
      const nextCounts = { ...prev.countsByDhikr }
      delete nextCounts[name]
      return {
        ...prev,
        customTasbeehs: nextCustom,
        countsByDhikr: nextCounts,
        dhikr: prev.dhikr === name ? BUILTIN_DHIKR[0] : prev.dhikr,
      }
    })
  }

  return (
    <div className="prayer-page">
      <main className="prayer-main">
        <div className="container prayer-container">
          <div className="prayer-header">
            <div>
              <h1 className="prayer-title">Tasbeeh</h1>
              <p className="prayer-subtitle">
                Count your daily dhikr peacefully with saved progress.
              </p>
            </div>
            <span className="dash-badge">Today’s Total: {state.todayTotal}</span>
          </div>

          {/* Dhikr Selector */}
          <section className="dash-card" style={{ marginBottom: '22px' }}>
            <div className="tasbeeh-header-row">
              <div className="tasbeeh-section-label" style={{ marginBottom: 0 }}>
                Select Dhikr
              </div>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={() => {
                  setShowAddForm((p) => !p)
                  setAddError('')
                }}
              >
                {showAddForm ? 'Cancel' : '+ Add New Tasbeeh'}
              </button>
            </div>

            {showAddForm && (
              <form className="tasbeeh-add-form" onSubmit={handleAddCustom}>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Custom Dhikr name (e.g. Ya Hayyu Ya Qayyum)"
                  value={newName}
                  onChange={(e) => {
                    setNewName(e.target.value)
                    setAddError('')
                  }}
                />
                <input
                  type="number"
                  min="1"
                  className="form-input"
                  placeholder="Target (optional, default 33)"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                />
                <button type="submit" className="btn btn--primary btn--sm">
                  Save Tasbeeh
                </button>
                {addError && <p className="form-error">{addError}</p>}
              </form>
            )}

            <div className="tasbeeh-dhikr-grid">
              {BUILTIN_DHIKR.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`tasbeeh-chip ${state.dhikr === option ? 'is-active' : ''}`}
                  onClick={() => setState((prev) => ({ ...prev, dhikr: option }))}
                >
                  {option}
                </button>
              ))}

              {state.customTasbeehs.map((custom) => (
                <div key={custom.name} className="tasbeeh-custom-wrap">
                  <button
                    type="button"
                    className={`tasbeeh-chip ${
                      state.dhikr === custom.name ? 'is-active' : ''
                    }`}
                    onClick={() =>
                      setState((prev) => ({ ...prev, dhikr: custom.name }))
                    }
                  >
                    {custom.name}
                  </button>
                  <button
                    type="button"
                    className="tasbeeh-delete-chip"
                    aria-label={`Delete ${custom.name}`}
                    onClick={() => handleDeleteCustom(custom.name)}
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Main Counter Card */}
          <section className="dash-card tasbeeh-counter-card">
            <div className="tasbeeh-selected-dhikr">{state.dhikr}</div>
            <div className="tasbeeh-digital-count" aria-live="polite">
              {currentCount}
            </div>

            {targetReached && (
              <div className="tasbeeh-congrats" role="status">
                MashaAllah! You reached your target of {activeTarget}.
              </div>
            )}

            <div className="tasbeeh-progress-wrap">
              <div className="progress-summary__row">
                <span>
                  Target Progress ({currentCount} / {activeTarget})
                </span>
                <span>{progressPct}%</span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className="tasbeeh-controls">
              <button
                type="button"
                className="btn btn--secondary tasbeeh-side-btn"
                onClick={handleDecrement}
                disabled={currentCount === 0}
                aria-label="Decrease count"
              >
                −1
              </button>

              <button
                type="button"
                className="tasbeeh-tap-btn"
                onClick={handleIncrement}
                aria-label="Increment Tasbeeh count"
              >
                Tap
              </button>

              <button
                type="button"
                className="btn btn--secondary tasbeeh-side-btn"
                onClick={handleReset}
                disabled={currentCount === 0}
              >
                Reset
              </button>
            </div>

            {/* Target Selector */}
            <div className="tasbeeh-target-row">
              <span className="tasbeeh-target-label">Target:</span>
              {TARGET_OPTIONS.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`tasbeeh-target-btn ${
                    activeTarget === t ? 'is-active' : ''
                  }`}
                  onClick={() => setState((prev) => ({ ...prev, target: t }))}
                >
                  {t}
                </button>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
