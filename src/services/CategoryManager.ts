export const DEFAULT_CATEGORIES = [
  'Food',
  'Transport',
  'Bills',
  'Shopping',
  'Entertainment',
  'Transfers',
  'Other'
] as const

export type Category = typeof DEFAULT_CATEGORIES[number]
