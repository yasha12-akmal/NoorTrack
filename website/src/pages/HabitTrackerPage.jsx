import { useState } from 'react'
import { BrandLogo, CheckIcon } from '../components/Icons'
import { HABIT_CATEGORIES, loadHabits, saveHabits } from '../utils/habitStorage'

export default function HabitTrackerPage({
  onNavigateHome,
  onOpenDashboard,
  onOpenStreaks,
}) {
  const [habits, setHabits] = useState(() => loadHabits())
  const [newName, setNewName] = useState('')
  const [newCategory, setNewCategory] = useState(HABIT_CATEGORIES[0])
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editCategory, setEditCategory] = useState(HABIT_CATEGORIES[0])

  const completedCount = habits.filter((h) => h.done).length
  const totalCount = habits.length
  const progressPct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0

  const updateHabits = (nextHabits) => {
    setHabits(nextHabits)
    saveHabits(nextHabits)
  }

  const handleAddHabit = (event) => {
    event.preventDefault()
    const trimmed = newName.trim()
    if (!trimmed) return

    const created = {
      id: `habit-${Date.now()}`,
      name: trimmed,
      category: newCategory,
      done: false,
    }
    updateHabits([...habits, created])
    setNewName('')
  }

  const toggleHabit = (id) => {
    updateHabits(
      habits.map((item) => (item.id === id ? { ...item, done: !item.done } : item))
    )
  }

  const startEdit = (habit) => {
    setEditingId(habit.id)
    setEditName(habit.name)
    setEditCategory(habit.category)
  }

  const saveEdit = (id) => {
    const trimmed = editName.trim()
    if (!trimmed) return
    updateHabits(
      habits.map((item) =>
        item.id === id ? { ...item, name: trimmed, category: editCategory } : item
      )
    )
    setEditingId(null)
  }

  const deleteHabit = (id) => {
    updateHabits(habits.filter((item) => item.id !== id))
    if (editingId === id) {
      setEditingId(null)
    }
  }

  return (
    <div className="habit-page">
      <main className="prayer-main">
        <div className="container prayer-container">
          <div className="prayer-header">
            <div>
              <h1 className="prayer-title">Habit Tracker</h1>
              <p className="prayer-subtitle">
                Build consistency in Quran reading, dhikr, reading, and daily routines.
              </p>
            </div>
          </div>

          {/* Daily Habit Progress */}
          <section className="prayer-summary-card" aria-label="Daily habit progress">
            <div className="prayer-summary-top">
              <div>
                <h2 className="prayer-summary-date">Today’s Habit Progress</h2>
                <p className="prayer-summary-counts">
                  <strong>{completedCount} Completed</strong> •{' '}
                  <span>{totalCount - completedCount} Remaining</span>
                </p>
              </div>
              <span className="dash-badge">{progressPct}%</span>
            </div>
            <div
              className="progress-track"
              role="progressbar"
              aria-valuenow={progressPct}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className="progress-fill" style={{ width: `${progressPct}%` }} />
            </div>
          </section>

          {/* Add Habit Form */}
          <section className="habit-form-card" aria-label="Add a new habit">
            <form className="habit-add-form" onSubmit={handleAddHabit}>
              <input
                type="text"
                className="form-input"
                placeholder="Add a new habit (e.g. Read 2 Pages Tafsir)"
                aria-label="New habit name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <select
                className="form-input habit-select"
                aria-label="Habit category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
              >
                {HABIT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <button type="submit" className="btn btn--primary btn--sm">
                Add Habit
              </button>
            </form>
          </section>

          {/* Habit List */}
          <section className="prayer-list-card" aria-label="Habits list">
            {habits.length === 0 ? (
              <p className="habit-empty">
                No habits yet. Add your first Quran, Dhikr, or routine habit above.
              </p>
            ) : (
              habits.map((habit) => {
                const isEditing = editingId === habit.id
                return (
                  <div
                    key={habit.id}
                    className={`prayer-row ${habit.done ? 'is-done' : ''}`}
                  >
                    {isEditing ? (
                      <div className="habit-edit-row">
                        <input
                          type="text"
                          className="form-input"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          aria-label="Edit habit name"
                        />
                        <select
                          className="form-input habit-select"
                          value={editCategory}
                          onChange={(e) => setEditCategory(e.target.value)}
                          aria-label="Edit habit category"
                        >
                          {HABIT_CATEGORIES.map((cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => saveEdit(habit.id)}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="habit-toggle-btn"
                          onClick={() => toggleHabit(habit.id)}
                          aria-pressed={habit.done}
                        >
                          <span className={`prayer-row__check ${habit.done ? 'is-done' : ''}`}>
                            {habit.done && <CheckIcon size={14} />}
                          </span>
                          <span>
                            <span className="prayer-row__name">{habit.name}</span>
                            <span className="habit-cat-pill">{habit.category}</span>
                          </span>
                        </button>

                        <div className="prayer-row__actions">
                          <button
                            type="button"
                            className="btn btn--secondary btn--sm"
                            onClick={() => startEdit(habit)}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn--ghost btn--sm habit-delete-btn"
                            onClick={() => deleteHabit(habit.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </>
                    )}
                  </div>
                )
              })
            )}
          </section>
        </div>
      </main>
    </div>
  )
}
