import type { LangCode } from '../i18n';

/**
 * 32 citations courtes et motivantes autour des habitudes et de la régularité.
 * Sélectionnée chaque jour selon le numéro du jour dans l'année.
 */
const QUOTES_FR: string[] = [
  'Les petits gestes répétés bâtissent de grands changements.',
  'La régularité bat l’intensité à chaque fois.',
  'Commence petit, reste constant, laisse le temps agir.',
  'Une journée imparfaite cochée vaut mieux qu’une semaine remise à demain.',
  'Tes habitudes d’aujourd’hui dessinent ta vie de demain.',
  'Le secret n’est pas la motivation, mais le rythme.',
  'Un pas après l’autre, la chaîne ne se brise pas.',
  'Ne cherche pas la perfection, cherche la continuité.',
  'Chaque case cochée est une promesse tenue envers toi-même.',
  'Fais-le maintenant, même pendant cinq minutes.',
  'La discipline est une forme calme de respect de soi.',
  'Ce que tu fais chaque jour compte plus que ce que tu fais parfois.',
  'Rends l’habitude si simple que tu ne puisses pas dire non.',
  'Deux minutes d’élan suffisent souvent à lancer toute la séance.',
  'La constance transforme l’effort en réflexe.',
  'Garde le cap : les résultats arrivent en silence puis d’un coup.',
  'Une série brisée n’est pas un échec, reprends dès demain.',
  'Construis un système qui t’aide les jours sans énergie.',
  'Protège tes habitudes comme tes rendez-vous les plus précieux.',
  'La progression est rarement linéaire, mais la direction compte.',
  'Célèbre chaque victoire minuscule : elles s’additionnent vite.',
  'Aujourd’hui est le meilleur jour pour relancer une bonne routine.',
  'L’action crée l’envie, rarement l’inverse.',
  'Moins d’excuses, plus de simplicité.',
  'Concentre-toi sur le jour présent : coche aujourd’hui.',
  'Une habitude ancrée libère ton esprit pour l’essentiel.',
  'Reste patient avec toi-même, mais fidèle à ton engagement.',
  'Les résultats suivent toujours les habitudes, jamais l’inverse.',
  'Fais de la régularité ton super-pouvoir discret.',
  'Chaque jour où tu te présentes renforce ton identité.',
  'La constance calme bat la précipitation.',
  'Continue d’avancer : tu es déjà plus loin qu’hier.',
];

const QUOTES_EN: string[] = [
  'Small repeated actions build remarkable change.',
  'Consistency beats intensity every single time.',
  'Start small, stay steady, let time do the work.',
  'An imperfect checked day beats a perfect day postponed.',
  'Today’s habits quietly shape tomorrow’s life.',
  'The secret is not motivation, it is rhythm.',
  'One step at a time keeps the chain unbroken.',
  'Aim for continuity, not perfection.',
  'Every check-in is a promise kept to yourself.',
  'Do it now, even if only for five minutes.',
  'Discipline is a quiet form of self-respect.',
  'What you do daily matters more than what you do once in a while.',
  'Make the habit so easy you cannot say no.',
  'Two minutes of momentum often unlocks the whole session.',
  'Consistency turns effort into second nature.',
  'Stay the course: progress arrives quietly, then all at once.',
  'A missed day is not failure—just show up tomorrow.',
  'Build routines that carry you on low-energy days.',
  'Protect your habits like your most important appointments.',
  'Progress is rarely linear, but direction always matters.',
  'Celebrate tiny wins—they compound faster than you think.',
  'Today is the best day to restart a good routine.',
  'Action creates motivation, rarely the other way around.',
  'Less friction, more follow-through.',
  'Focus on today only: check the box in front of you.',
  'An anchored habit frees your mind for what matters most.',
  'Be patient with yourself, and loyal to your commitment.',
  'Results always lag behind habits, never the other way around.',
  'Make steadiness your quiet superpower.',
  'Every day you show up strengthens who you are becoming.',
  'Calm consistency always outlasts frantic bursts.',
  'Keep going—you are already further than yesterday.',
];

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / 86_400_000);
}

export function getDailyQuote(lang: LangCode, date: Date = new Date()): string {
  const pool = lang === 'fr' ? QUOTES_FR : QUOTES_EN;
  const idx = Math.abs(getDayOfYear(date)) % pool.length;
  return pool[idx];
}
