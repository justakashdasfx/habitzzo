import { useState } from 'react'
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core'
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { restrictToVerticalAxis } from '@dnd-kit/modifiers'
import { CSS } from '@dnd-kit/utilities'
import { Archive, CaretRight, DotsSixVertical, Plus } from '../phosphor'
import { toast } from 'sonner'
import { useStore } from '../store'
import { activeHabits, archivedHabits } from '../lib'
import { scheduleLabel, scheduleShort } from '../lib/schedule'
import { createHabit, habitFields } from '../lib/habits'
import { HabitTile } from '../icons'
import HabitSheet from '../components/HabitSheet'
import SettingsButton from '../components/SettingsButton'
import '../styles/habits.css'

function RowBody({ habit, archived }) {
  return (
    <>
      <HabitTile icon={habit.icon} color={habit.color} />
      <span className="habit-copy">
        <span className="habit-name">
          {habit.name}
          {archived && <span className="mini-badge"><Archive size={11} /> Archived</span>}
        </span>
        {habit.desc && <span className="habit-desc">{habit.desc}</span>}
      </span>
      <span className="hmeta" title={scheduleLabel(habit.schedule)}>
        {habit.type === 'number'
          ? `${habit.target}${habit.unit ? ` ${habit.unit}` : ''} · ${scheduleShort(habit.schedule)}`
          : habit.type === 'log'
            ? `${habit.unit || 'Log'} · ${scheduleShort(habit.schedule)}`
            : scheduleShort(habit.schedule)}
      </span>
      <CaretRight size={15} className="chev" aria-hidden="true" />
    </>
  )
}

function ActiveRow({ habit, onEdit }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: habit.id })
  return (
    <div
      ref={setNodeRef}
      className={'habit-row hrow' + (isDragging ? ' lifted' : '')}
      style={{ transform: CSS.Transform.toString(transform), transition }}
    >
      <button
        type="button"
        className="grip"
        aria-label={`Reorder ${habit.name}. Press space, then use the arrow keys.`}
        {...attributes}
        {...listeners}
      >
        <DotsSixVertical size={20} />
      </button>
      <button type="button" className="hmain" onClick={() => onEdit(habit)}>
        <RowBody habit={habit} />
      </button>
    </div>
  )
}

function ArchivedRow({ habit, onEdit }) {
  return (
    <div className="habit-row hrow archived">
      <span className="grip-spacer" aria-hidden="true" />
      <button type="button" className="hmain" onClick={() => onEdit(habit)}>
        <RowBody habit={habit} archived />
      </button>
    </div>
  )
}

export default function Habits() {
  const habitsMap = useStore((s) => s.habits)
  const put = useStore((s) => s.put)
  const remove = useStore((s) => s.remove)
  const habits = activeHabits(habitsMap)
  const archived = archivedHabits(habitsMap)
  const [sheet, setSheet] = useState({ open: false, habit: null })
  const activeIndex = sheet.habit ? habits.findIndex((h) => h.id === sheet.habit.id) : -1
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  const close = () => setSheet((s) => ({ ...s, open: false }))
  const edit = (habit) => setSheet({ open: true, habit })

  const applyOrder = (ids) => ids.forEach((id, i) => {
    if (habitsMap[id].order !== i) put('habits', id, { order: i })
  })

  const onDragEnd = ({ active, over }) => {
    if (!over || active.id === over.id) return
    const ids = habits.map((h) => h.id)
    applyOrder(arrayMove(ids, ids.indexOf(active.id), ids.indexOf(over.id)))
  }

  const onMove = (habit, delta) => {
    const from = habits.findIndex((h) => h.id === habit.id)
    const to = from + delta
    if (from === -1 || to < 0 || to >= habits.length) return
    const ids = habits.map((h) => h.id)
    applyOrder(arrayMove(ids, from, to))
  }

  const onSave = (d) => {
    if (sheet.habit) {
      put('habits', sheet.habit.id, habitFields(d))
    } else {
      createHabit(d, habitsMap, put)
    }
    close()
  }

  const onDelete = (habit) => {
    remove('habits', habit.id)
    close()
    toast('Habit deleted', {
      description: habit.name,
      action: { label: 'Undo', onClick: () => put('habits', habit.id, { deleted: false }) },
    })
  }

  const onArchive = (habit) => {
    const next = !habit.archived
    if (next) {
      put('habits', habit.id, { archived: true })
    } else {
      const maxOrder = Math.max(-1, ...[...habits, ...archived].map((h) => h.order ?? 0))
      put('habits', habit.id, { archived: false, order: maxOrder + 1 })
    }
    close()
    toast(next ? 'Habit archived' : 'Habit restored', {
      description: next ? 'Its history is kept.' : 'It is back on Home and Habits.',
      action: {
        label: 'Undo',
        onClick: () => put('habits', habit.id, { archived: habit.archived, order: habit.order }),
      },
    })
  }

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Habits</h1>
          <p className="page-sub">Small things, done consistently.</p>
        </div>
        <SettingsButton />
      </header>

      {habits.length === 0 ? (
        <section className="card empty">
          <span className="empty-icon"><Plus size={22} /></span>
          <h2>{archived.length ? 'No active habits' : 'No habits yet'}</h2>
          <p>{archived.length ? 'Restore an archived habit or add a new one.' : 'Add the first habit you want to track each day.'}</p>
          <button className="btn primary" onClick={() => setSheet({ open: true, habit: null })}>
            <Plus size={16} weight="bold" /> Add habit
          </button>
        </section>
      ) : (
        <>
          <div className="section-head">
            <h2>Active</h2>
            <span className="count">{habits.length}</span>
          </div>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            modifiers={[restrictToVerticalAxis]}
            onDragEnd={onDragEnd}
          >
            <SortableContext items={habits.map((h) => h.id)} strategy={verticalListSortingStrategy}>
              <div className="card habit-list sortable">
                {habits.map((habit) => <ActiveRow key={habit.id} habit={habit} onEdit={edit} />)}
              </div>
            </SortableContext>
          </DndContext>
          <p className="reorder-hint">Drag the handle to reorder, or open a habit and use Up/Down.</p>
        </>
      )}

      {archived.length > 0 && (
        <>
          <div className="section-head">
            <h2>Archived</h2>
            <span className="count">{archived.length}</span>
          </div>
          <div className="card habit-list">
            {archived.map((habit) => <ArchivedRow key={habit.id} habit={habit} onEdit={edit} />)}
          </div>
        </>
      )}

      <HabitSheet
        open={sheet.open}
        habit={sheet.habit}
        onClose={close}
        onSave={onSave}
        onDelete={onDelete}
        onArchive={onArchive}
        onMove={onMove}
        canMoveUp={activeIndex > 0}
        canMoveDown={activeIndex >= 0 && activeIndex < habits.length - 1}
      />
    </>
  )
}
