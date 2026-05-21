import { loadMerchantRules, saveMerchantRules } from './Storage'

interface NormalizerState {
  rules: Record<string, string[]>
  cache: Map<string, string>
}

let state: NormalizerState | null = null

function getState(): NormalizerState {
  if (!state) {
    state = {
      rules: loadMerchantRules(),
      cache: new Map(),
    }
  }
  return state
}

const CLEANUP_REGEX = [
  /[0-9]{6,}/g,
  /\b(TDS|GST|VAT|TAX|FEE|CHARGES)\b/gi,
  /\b(ONLINE|NETBANKING|MOBILE|APP|WEB)\b/gi,
  /\b(PAYMENT|PAY|TXN|TRF|TRANSFER)\b/gi,
  /\b(MR|MRS|MS|SHRI|SMT|DR)\b/gi,
  /\s+/g,
]

function cleanName(name: string): string {
  let result = name.trim().toUpperCase()
  for (const regex of CLEANUP_REGEX) {
    result = result.replace(regex, ' ')
  }
  return result.replace(/\s+/g, ' ').trim()
}

function levenshtein(a: string, b: string): number {
  const matrix: number[][] = []
  for (let i = 0; i <= b.length; i++) matrix[i] = [i]
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b[i - 1] === a[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1]
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1,
        )
      }
    }
  }
  return matrix[b.length][a.length]
}

function similarity(a: string, b: string): number {
  const maxLen = Math.max(a.length, b.length)
  if (maxLen === 0) return 1
  return 1 - levenshtein(a, b) / maxLen
}

export function normalizeMerchant(rawName: string): string {
  const cleaned = cleanName(rawName)
  const s = getState()

  if (s.cache.has(cleaned)) return s.cache.get(cleaned)!

  for (const [canonical, aliases] of Object.entries(s.rules)) {
    const aliasUpper = aliases.map(a => a.toUpperCase())
    if (aliasUpper.includes(cleaned) || aliasUpper.some(a => cleaned.includes(a))) {
      s.cache.set(cleaned, canonical)
      return canonical
    }
  }

  const knownCanonicals = new Set(Object.keys(s.rules))
  let bestMatch: string | null = null
  let bestScore = 0

  for (const canonical of knownCanonicals) {
    const score = similarity(cleaned, cleanName(canonical))
    if (score > 0.75 && score > bestScore) {
      bestScore = score
      bestMatch = canonical
    }
  }

  if (bestMatch) {
    s.cache.set(cleaned, bestMatch)
    return bestMatch
  }

  s.cache.set(cleaned, cleaned)
  return cleaned
}

export function getMerchantGroups(transactions: Array<{ description: string }>): Map<string, number> {
  const groups = new Map<string, number>()
  for (const t of transactions) {
    const name = normalizeMerchant(t.description)
    groups.set(name, (groups.get(name) || 0) + 1)
  }
  return groups
}

export function learnRule(rawName: string, canonical: string): void {
  const s = getState()
  const cleaned = cleanName(rawName)
  if (!s.rules[canonical]) s.rules[canonical] = []
  if (!s.rules[canonical].includes(cleaned)) {
    s.rules[canonical].push(cleaned)
  }
  s.cache.set(cleaned, canonical)
  saveMerchantRules(s.rules)
}

export function getLearnedRules(): Record<string, string[]> {
  return { ...getState().rules }
}
