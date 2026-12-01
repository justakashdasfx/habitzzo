// Curated Phosphor icons for habits. The habit stores the key (e.g. 'drop').
import {
  Drop, Barbell, PersonSimpleRun, PersonSimpleWalk, Bicycle, PersonSimpleSwim, PersonSimpleTaiChi,
  Heartbeat, Heart, Bed, Moon, Sun, Coffee, Pill, Carrot, ForkKnife, BowlFood, Cookie, Fire,
  BookOpen, Notebook, PencilLine, Brain, Smiley, Plant, Leaf, Wind, Timer, Alarm, PhoneSlash,
  MusicNote, Guitar, PianoKeys, Broom, Shower, Tooth, Sneaker, Mountains, Target, Lightning, Star,
} from './phosphor'

export const ICONS = {
  drop: Drop,
  barbell: Barbell,
  run: PersonSimpleRun,
  walk: PersonSimpleWalk,
  bicycle: Bicycle,
  swim: PersonSimpleSwim,
  yoga: PersonSimpleTaiChi,
  pulse: Heartbeat,
  heart: Heart,
  bed: Bed,
  moon: Moon,
  sun: Sun,
  coffee: Coffee,
  pill: Pill,
  carrot: Carrot,
  meal: ForkKnife,
  bowl: BowlFood,
  snack: Cookie,
  fire: Fire,
  book: BookOpen,
  notebook: Notebook,
  pencil: PencilLine,
  brain: Brain,
  smile: Smiley,
  plant: Plant,
  leaf: Leaf,
  breath: Wind,
  timer: Timer,
  alarm: Alarm,
  nophone: PhoneSlash,
  music: MusicNote,
  guitar: Guitar,
  piano: PianoKeys,
  clean: Broom,
  shower: Shower,
  tooth: Tooth,
  shoe: Sneaker,
  hike: Mountains,
  goal: Target,
  energy: Lightning,
  star: Star,
}

export const ICON_LABELS = {
  drop: 'Water drop', barbell: 'Barbell', run: 'Running', walk: 'Walking', bicycle: 'Cycling',
  swim: 'Swimming', yoga: 'Yoga', pulse: 'Heartbeat', heart: 'Heart', bed: 'Bed', moon: 'Moon',
  sun: 'Sun', coffee: 'Coffee', pill: 'Medicine', carrot: 'Vegetables', meal: 'Meal', bowl: 'Bowl',
  snack: 'Snack', fire: 'Fire', book: 'Book', notebook: 'Notebook', pencil: 'Writing', brain: 'Mind',
  smile: 'Smile', plant: 'Plant', leaf: 'Leaf', breath: 'Breathing', timer: 'Timer', alarm: 'Alarm',
  nophone: 'No phone', music: 'Music', guitar: 'Guitar', piano: 'Piano', clean: 'Cleaning',
  shower: 'Shower', tooth: 'Teeth', shoe: 'Shoes', hike: 'Hiking', goal: 'Goal', energy: 'Energy',
  star: 'Star',
}


export const HabitIcon = ({ name, size = 22, weight = 'regular' }) => {
  const Icon = ICONS[name] || Target
  return <Icon size={size} weight={weight} aria-hidden="true" />
}

export const HabitTile = ({ icon, color, size = 40 }) => (
  <span className="tile" style={{ '--c': color, '--tile-size': `${size}px` }} aria-hidden="true">
    <HabitIcon name={icon} size={Math.round(size * 0.52)} />
  </span>
)
