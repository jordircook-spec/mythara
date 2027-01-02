/** Two ways of fighting that are skills of their own. One of them everybody hears coming, and the other nobody does. */
import type { SkillId } from '../engine/types'

export type Art = 'berserking' | 'assassination'
export const ARTS: Art[] = ['berserking', 'assassination']
export interface Lesson { level: number; name: string; text: string }

/** rage: what fills it, and what it does when it is full. `L` is your level in Berserking */
export const RAGE = {
  /** for a blow of yours that lands, from a weapon of ordinary speed, and for one that lands on you */
  give: 9, take: 9,
  lasts: (L: number) => 8000 + L * 40, hit: (L: number) => 20 + L * 0.2, speed: (L: number) => 10 + L * 0.05,
  /** you are not looking after yourself */
  open: 20,
}
/** the shadows: your first blow on anybody who has not seen you, and the last one. `L` is your level in Assassination */
export const SHADE = { first: (L: number) => 25 + L * 0.25, crit: (L: number) => 1 + L * 0.03, finish: (L: number) => 3 + L * 0.03, light: 15, again: 30_000, unseen: 6000 }

export const LESSONS: Record<Art, Lesson[]> = {
  berserking: [
    { level: 1, name: 'Rage', text: 'Every blow you give or take builds it. When it is full you go berserk: you hit harder and faster for a while, and you forget to duck' },
    { level: 20, name: 'Cornered', text: 'Rage builds half as fast again when you are below half health' },
    { level: 40, name: 'Red Mist', text: 'While you are berserk, 5% of the damage you do comes back to you as health' },
    { level: 60, name: 'Unstoppable', text: 'While you are berserk, nothing can stun you or slow you down' },
    { level: 80, name: 'Next', text: 'Whenever somebody falls while you are berserk, you stay that way for 3 seconds longer' },
    { level: 99, name: 'Too Cross to Die', text: 'Once in every rage, a blow that would have killed you leaves you with a single point of health' },
  ],
  assassination: [
    { level: 1, name: 'From the Shadows', text: 'Your first blow on anybody always lands, and lands hard. Foes who are nearly finished are finished' },
    { level: 20, name: 'Something on the Blade', text: 'Your first blow leaves poison behind' },
    { level: 40, name: 'Weak Spot', text: 'Your critical hits do 80% more damage, and not 60%' },
    { level: 60, name: 'Where Did They Go?', text: 'In a long fight you slip back into the shadows every 30 seconds, and get your first blow all over again' },
    { level: 80, name: 'Tidy', text: 'You finish foes off from a third further away, and bosses take half as much damage again when they are that far gone' },
    { level: 99, name: 'Nobody Is There', text: 'For the first 6 seconds of a fight, nothing can find you to hit you' },
  ],
}
export const artOf = (stance: string): Art | undefined => (stance === 'berserk' ? 'berserking' : stance === 'shadow' ? 'assassination' : undefined)
export const isArt = (k: SkillId): k is Art => k === 'berserking' || k === 'assassination'
