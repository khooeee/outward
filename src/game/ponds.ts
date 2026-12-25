export const ponds = {
  willow: { name: 'Willow Pond', fish: 'Minnow', multiplier: 2 },
  blue: { name: 'Blue Pond', fish: 'Trout', multiplier: 3 },
} as const

export type Pond = keyof typeof ponds
export const pondIds = Object.keys(ponds) as Pond[]
