import type { Transaction, Statement } from '../types'
import { generateId } from '../utils/generateId'

function rng(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 1103515245 + 12345) & 0x7fffffff
    return s / 0x7fffffff
  }
}

function randInt(min: number, max: number, rand: () => number): number {
  return Math.floor(rand() * (max - min + 1)) + min
}

interface TxnTemplate {
  day: number
  desc: string
  isCredit: boolean
  min: number
  max: number
  channel: string
  category: string
  refPrefix: string
}

export function generateDemoStatement(period: string): Statement {
  const [yearStr, monthStr] = period.split('-')
  const year = parseInt(yearStr, 10)
  const month = parseInt(monthStr, 10)
  const daysInMonth = new Date(year, month, 0).getDate()
  const rand = rng(year * 12 + month)
  const pad = (n: number) => n.toString().padStart(2, '0')
  const dateStr = (d: number) => `${pad(d)}/${pad(month)}/${year}`

  const templates: TxnTemplate[] = [
    { day: 1, desc: 'NEFT-SALARY', isCredit: true, min: 45000, max: 52000, channel: 'NEFT', category: 'Other', refPrefix: 'SAL' },
    { day: 1, desc: 'UPI/RENT', isCredit: false, min: 10000, max: 15000, channel: 'UPI', category: 'Bills', refPrefix: 'RNT' },
    { day: 5, desc: 'AMAZON SHOPPING', isCredit: false, min: 800, max: 3500, channel: 'UPI', category: 'Shopping', refPrefix: 'AMZ' },
    { day: 8, desc: 'ZOMATO ORDER', isCredit: false, min: 250, max: 800, channel: 'UPI', category: 'Food', refPrefix: 'ZOM' },
    { day: 10, desc: 'ELECTRICITY BILL', isCredit: false, min: 1200, max: 2500, channel: 'NEFT', category: 'Bills', refPrefix: 'ELE' },
    { day: 12, desc: 'MOBILE RECHARGE', isCredit: false, min: 199, max: 999, channel: 'UPI', category: 'Bills', refPrefix: 'RCH' },
    { day: 15, desc: 'NETFLIX SUBSCRIPTION', isCredit: false, min: 199, max: 199, channel: 'UPI', category: 'Entertainment', refPrefix: 'NFL' },
    { day: 15, desc: 'AMAZON PRIME', isCredit: false, min: 149, max: 149, channel: 'UPI', category: 'Entertainment', refPrefix: 'APR' },
    { day: 18, desc: 'SWIGGY INSTAMART', isCredit: false, min: 200, max: 700, channel: 'UPI', category: 'Food', refPrefix: 'SWI' },
    { day: 20, desc: 'UBER RIDE', isCredit: false, min: 80, max: 350, channel: 'UPI', category: 'Transport', refPrefix: 'UBR' },
    { day: 22, desc: 'BIGBASKET GROCERY', isCredit: false, min: 600, max: 2000, channel: 'UPI', category: 'Food', refPrefix: 'BBK' },
    { day: 25, desc: 'ATM WITHDRAWAL', isCredit: false, min: 1000, max: 5000, channel: 'ATM', category: 'Other', refPrefix: 'ATM' },
    { day: 28, desc: 'SPOTIFY PREMIUM', isCredit: false, min: 119, max: 119, channel: 'UPI', category: 'Entertainment', refPrefix: 'SPF' },
  ]

  const additionalTxns = [
    { day: 3, desc: 'IRCTC TRAIN TICKET', isCredit: false, min: 200, max: 1500, channel: 'UPI', category: 'Transport', refPrefix: 'IRT' },
    { day: 7, desc: 'UPI-PAYMENT', isCredit: false, min: 100, max: 500, channel: 'UPI', category: 'Other', refPrefix: 'UPP' },
    { day: 11, desc: 'DINING OUT', isCredit: false, min: 300, max: 1200, channel: 'UPI', category: 'Food', refPrefix: 'DIN' },
    { day: 14, desc: 'PETROL PUMP', isCredit: false, min: 500, max: 1500, channel: 'POS', category: 'Transport', refPrefix: 'PET' },
    { day: 17, desc: 'INSURANCE PREMIUM', isCredit: false, min: 2000, max: 5000, channel: 'NEFT', category: 'Bills', refPrefix: 'INS' },
    { day: 21, desc: 'MULTIPLEX MOVIE', isCredit: false, min: 200, max: 600, channel: 'UPI', category: 'Entertainment', refPrefix: 'MOV' },
    { day: 24, desc: 'MEDICINE STORE', isCredit: false, min: 100, max: 800, channel: 'UPI', category: 'Other', refPrefix: 'MED' },
    { day: 27, desc: 'FLIPKART SHOPPING', isCredit: false, min: 500, max: 2500, channel: 'UPI', category: 'Shopping', refPrefix: 'FLP' },
  ]

  // Pick ~6 random additional transactions
  const additionalCount = randInt(5, 8, rand)
  const shuffled = [...additionalTxns].sort(() => rand() - 0.5)
  const pickedTemplates = [...templates, ...shuffled.slice(0, additionalCount)]

  // Sort by day
  pickedTemplates.sort((a, b) => a.day - b.day)

  let balance = 15000
  const transactions: Transaction[] = []

  pickedTemplates.forEach((tpl, idx) => {
    const amount = randInt(tpl.min, tpl.max, rand)
    const refNum = tpl.refPrefix + randInt(100000, 999999, rand).toString()
    const amountCleaned = tpl.isCredit ? 0 : amount
    const creditCleaned = tpl.isCredit ? amount : 0
    balance += creditCleaned - amountCleaned

    transactions.push({
      id: generateId(),
      srNo: idx + 1,
      date: dateStr(tpl.day),
      description: `${tpl.channel}-${tpl.desc}`,
      referenceNo: refNum,
      debit: amountCleaned,
      credit: creditCleaned,
      balance: Math.round(balance * 100) / 100,
      channel: tpl.channel,
      category: tpl.category,
    })
  })

  const startDay = `01/${pad(month)}/${year}`
  const endDay = dateStr(daysInMonth)

  return {
    period,
    accountNo: 'XXXXXXXXXXXX1234',
    startDate: startDay,
    endDate: endDay,
    transactions,
    createdAt: Date.now(),
  }
}

export function generateDemoPeriods(): Statement[] {
  const now = new Date()
  const currentYear = now.getFullYear()
  const currentMonth = now.getMonth() + 1

  const periods: string[] = []
  for (let i = 2; i >= 0; i--) {
    let m = currentMonth - i
    let y = currentYear
    if (m <= 0) { m += 12; y -= 1 }
    periods.push(`${y}-${m.toString().padStart(2, '0')}`)
  }

  return periods.map(p => generateDemoStatement(p))
}
