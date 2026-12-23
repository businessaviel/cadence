import {
  Activity,
  Apple,
  Ban,
  BedDouble,
  Bike,
  BookOpen,
  Brain,
  Brush,
  CircleDot,
  Clock,
  Droplet,
  Dumbbell,
  Flower2,
  Footprints,
  Guitar,
  Library,
  Moon,
  Music,
  Palette,
  PenLine,
  Pill,
  Salad,
  Sparkles,
  Sprout,
  Sun,
  Target,
  type LucideIcon,
} from 'lucide-react';

export const HABIT_ICON_NAMES = [
  'Droplet',
  'Footprints',
  'Library',
  'Flower2',
  'Apple',
  'BedDouble',
  'Activity',
  'Target',
  'PenLine',
  'Sprout',
  'Palette',
  'Music',
  'Brush',
  'Sun',
  'CircleDot',
  'Dumbbell',
  'Bike',
  'Brain',
  'Pill',
  'BookOpen',
  'Salad',
  'Ban',
  'Moon',
  'Clock',
  'Guitar',
  'Sparkles',
] as const;

export type HabitIconName = (typeof HABIT_ICON_NAMES)[number];

const LUCIDE_ICON_MAP: Record<HabitIconName, LucideIcon> = {
  Droplet,
  Footprints,
  Library,
  Flower2,
  Apple,
  BedDouble,
  Activity,
  Target,
  PenLine,
  Sprout,
  Palette,
  Music,
  Brush,
  Sun,
  CircleDot,
  Dumbbell,
  Bike,
  Brain,
  Pill,
  BookOpen,
  Salad,
  Ban,
  Moon,
  Clock,
  Guitar,
  Sparkles,
};

const LEGACY_EMOJI_TO_ICON: Record<string, HabitIconName> = {
  '💧': 'Droplet',
  '🏃': 'Footprints',
  '📚': 'Library',
  '🧘': 'Flower2',
  '🍎': 'Apple',
  '😴': 'BedDouble',
  '💪': 'Activity',
  '🎯': 'Target',
  '✍️': 'PenLine',
  '✍': 'PenLine',
  '🌱': 'Sprout',
  '🎨': 'Palette',
  '🎵': 'Music',
  '🧹': 'Brush',
  '☀️': 'Sun',
  '☀': 'Sun',
  '⚽': 'CircleDot',
  '🏋️': 'Dumbbell',
  '🏋': 'Dumbbell',
  '🚴': 'Bike',
  '🧠': 'Brain',
  '💊': 'Pill',
  '📖': 'BookOpen',
  '🥗': 'Salad',
  '🚭': 'Ban',
  '💤': 'Moon',
  '🕐': 'Clock',
  '🎸': 'Guitar',
};

const VALID_ICON_SET = new Set<string>(HABIT_ICON_NAMES);

export function isHabitIconName(value: string): value is HabitIconName {
  return VALID_ICON_SET.has(value);
}

/**
 * Convertit un ancien emoji (ou nom d'icône) vers un identifiant d'icône Lucide valide.
 * Retourne 'Sparkles' par défaut si la valeur n'est pas reconnue.
 */
export function emojiToLucideIconName(raw: string): HabitIconName {
  const normalized = raw.trim();
  if (isHabitIconName(normalized)) return normalized;
  const withoutVariation = normalized.replace(/\uFE0F/g, '');
  return (
    LEGACY_EMOJI_TO_ICON[normalized] ??
    LEGACY_EMOJI_TO_ICON[withoutVariation] ??
    'Sparkles'
  );
}

export function pickRandomHabitIconName(): HabitIconName {
  return HABIT_ICON_NAMES[Math.floor(Math.random() * HABIT_ICON_NAMES.length)];
}

interface HabitIconProps {
  emoji: string;
  className?: string;
  strokeWidth?: number;
}

/**
 * Rend exclusivement une icône Lucide pour chaque habitude (zéro emoji dans l'UI).
 */
export function HabitIcon({
  emoji,
  className = 'w-4 h-4 text-[#5eb3f6]',
  strokeWidth = 1.65,
}: HabitIconProps) {
  const iconName = emojiToLucideIconName(emoji);
  const Icon = LUCIDE_ICON_MAP[iconName] ?? Sparkles;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
