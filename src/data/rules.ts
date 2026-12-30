/** Harder ways to play. A rule is chosen when a hero sets out. It can be lost, but never taken up later. */
export type RuleId = 'one' | 'self' | 'fierce'
export interface Rule { id: RuleId; name: string; short: string; text: string; more: string[]; icon: string; colour: string; frame: string; title: string }
export const RULES: Rule[] = [
  { id: 'one', name: 'One Life', short: 'Fall once, and it is over', icon: 'rules/one', colour: '#d8483a', frame: 'one', title: 'the Unfallen',
    text: 'If this hero falls in a fight, the One Life is gone for good.',
    more: ['The hero can carry on as an ordinary one, or be laid to rest.', 'Their best stays on the One Life board, with a mark beside it.', 'They cannot fall while the game is closed. They limp home instead.'] },
  { id: 'self', name: 'Self-Made', short: 'No buying from shops', icon: 'rules/self', colour: '#5f9a4a', frame: 'self', title: 'the Self-Made',
    text: 'Nothing bought with gold from a shop. Make it, find it or win it.',
    more: ['The few things that only a shop has are still for sale.', 'You can sell, and pay for building, fields and bank space.', 'Marks, seals and tickets are earned, so they can be spent.'] },
  { id: 'fierce', name: 'Fierce World', short: 'Every creature is tougher', icon: 'rules/fierce', colour: '#8a5ad0', frame: 'fierce', title: 'the Fierce',
    text: 'Every creature has half as much health again, and hits a quarter harder.',
    more: ['They are harder to hit, too.', 'What they carry is the same, and so is what they teach for each blow.'] },
]
export const RULE = Object.fromEntries(RULES.map((r) => [r.id, r])) as Record<RuleId, Rule>
/** all three at once */
export const STARLESS = { id: 'starless', name: 'Starless', short: 'All three at once', icon: 'rules/starless', colour: '#c8b060', frame: 'starless', title: 'Who Walked in the Dark', text: 'One Life, Self-Made and in a Fierce World. There is a board for that as well.' }
export type Rules = Partial<Record<RuleId, 1>>
export const FIERCE = { hp: 1.5, scale: 1.25 }
/** total levels at which a hero with a rule earns its frame, for all of your heroes, and its title */
export const FRAME_AT = 300, TITLE_AT = 1000
/** all the names a rule can go by on the Hi Scores */
export const RULE_BOARDS = [...RULES.map((r) => ({ id: r.id as string, name: r.name, icon: r.icon, blurb: r.text })), { id: STARLESS.id, name: STARLESS.name, icon: STARLESS.icon, blurb: 'All three rules at once: one life, no shops, and a fierce world.' }]
