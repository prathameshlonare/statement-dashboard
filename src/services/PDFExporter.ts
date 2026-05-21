import jsPDF from 'jspdf'
import { applyPlugin } from 'jspdf-autotable'
import type { Transaction, CategoryBreakdown } from '../types'

applyPlugin(jsPDF)

function formatINR(amount: number): string {
  const prefix = amount < 0 ? '-' : ''
  const n = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Math.abs(amount))
  return `${prefix}Rs. ${n}`
}

function cleanDesc(desc: string): string {
  if (!desc) return ''
  let c = desc
    .replace(/\d{2}\/\d{2}\/\d{4}/g, ' ')
    .replace(/[\d,]+\.\d{2}/g, ' ')
    .replace(/\b\d{10,16}\b/g, ' ')
    .replace(/\s+-\s+/g, ' ')
    .replace(/9999-/g, '')
    .replace(/\b(?:UPI|NEFT|IMPS|RTGS|CHQ|CASH|ATM|POS|ECS|IB|FT)\b/gi, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
  while (c.match(/^[/,.\s]+/)) c = c.replace(/^[/,.\s]+/, '').trim()
  while (c.match(/[/,.\s]+$/)) c = c.replace(/[/,.\s]+$/, '').trim()
  return c
}

function formatPeriod(period: string): string {
  if (!period || period.startsWith('statement-')) return period
  const [year, month] = period.split('-')
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  return `${months[parseInt(month) - 1]} ${year}`
}

const COLORS = {
  primary: [30, 64, 175] as [number, number, number],
  primaryLight: [59, 130, 246] as [number, number, number],
  accent: [239, 68, 68] as [number, number, number],
  accentGreen: [5, 150, 105] as [number, number, number],
  gray50: [249, 250, 251] as [number, number, number],
  gray100: [243, 244, 246] as [number, number, number],
  gray400: [156, 163, 175] as [number, number, number],
  gray500: [107, 114, 128] as [number, number, number],
  gray600: [75, 85, 99] as [number, number, number],
  gray700: [55, 65, 81] as [number, number, number],
  gray900: [17, 24, 39] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
}

function addFooter(doc: jsPDF) {
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(...COLORS.gray400)
    doc.text(
      `Statement Dashboard Report | Page ${i} of ${pageCount}`,
      doc.internal.pageSize.width / 2,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    )
  }
}

export function exportToPDF(
  transactions: Transaction[],
  stats: { totalIncome: number; totalExpenses: number; netBalance: number; count: number },
  categoryBreakdown: CategoryBreakdown[],
  period: string,
  accountNo: string
): void {
  const doc = new jsPDF()
  const pw = doc.internal.pageSize.width
  const margin = 14
  const contentWidth = pw - margin * 2
  const periodLabel = formatPeriod(period)

  // --- HEADER BANNER ---
  doc.setFillColor(...COLORS.primary)
  doc.rect(0, 0, pw, 50, 'F')

  doc.setTextColor(...COLORS.white)
  doc.setFontSize(22)
  doc.text('Statement Dashboard Report', margin, 22)

  doc.setFontSize(10)
  doc.text(`Period: ${periodLabel || 'N/A'}`, margin, 34)
  doc.text(`Account: ${accountNo || 'N/A'}`, margin, 42)

  // --- SUMMARY SECTION ---
  let y = 68
  doc.setFontSize(14)
  doc.setTextColor(...COLORS.gray900)
  doc.text('Financial Summary', margin, y)
  y += 10

  const cardW = (contentWidth - 8) / 2
  const cardH = 28
  const cards = [
    { label: 'Total Income', value: formatINR(stats.totalIncome), color: COLORS.accentGreen },
    { label: 'Total Expenses', value: formatINR(stats.totalExpenses), color: COLORS.accent },
    { label: 'Net Balance', value: formatINR(stats.netBalance), color: stats.netBalance >= 0 ? COLORS.accentGreen : COLORS.accent },
    { label: 'Transactions', value: String(stats.count), color: COLORS.primaryLight },
  ]

  cards.forEach((card, i) => {
    const col = i % 2
    const row = Math.floor(i / 2)
    const cx = margin + col * (cardW + 8)
    const cy = y + row * (cardH + 6)

    doc.setFillColor(...COLORS.gray100)
    doc.roundedRect(cx, cy, cardW, cardH, 3, 3, 'F')

    doc.setFontSize(9)
    doc.setTextColor(...COLORS.gray500)
    doc.text(card.label, cx + 8, cy + 10)

    doc.setFontSize(16)
    doc.setTextColor(...card.color)
    doc.text(card.value, cx + 8, cy + 24)
  })

  y += 2 * (cardH + 6) + 2

  // --- CATEGORY BREAKDOWN ---
  if (categoryBreakdown.length > 0) {
    doc.setFontSize(14)
    doc.setTextColor(...COLORS.gray900)
    doc.text('Category Breakdown', margin, y)
    y += 6

    const catData = categoryBreakdown.map(c => [
      c.category,
      formatINR(c.total),
      String(c.count),
      `${c.percentage}%`
    ])

    ;(doc as any).autoTable({
      startY: y,
      head: [['Category', 'Total Spent', 'Count', 'Percentage']],
      body: catData,
      theme: 'grid',
      margin: { left: margin, right: margin },
      headStyles: {
        fillColor: COLORS.primaryLight,
        fontSize: 9,
        halign: 'center',
      },
      bodyStyles: {
        fontSize: 9,
        textColor: COLORS.gray700,
      },
      columnStyles: {
        0: { cellWidth: contentWidth * 0.4 },
        1: { cellWidth: contentWidth * 0.3, halign: 'right' },
        2: { cellWidth: contentWidth * 0.15, halign: 'center' },
        3: { cellWidth: contentWidth * 0.15, halign: 'center' },
      },
      alternateRowStyles: {
        fillColor: COLORS.gray50,
      },
    })

    y = (doc as any).lastAutoTable.finalY + 15
  }

  // --- TRANSACTION LIST ---
  if (doc.getNumberOfPages() < 2) {
    doc.addPage()
  }

  doc.setFillColor(...COLORS.primary)
  doc.rect(0, 0, pw, 40, 'F')
  doc.setTextColor(...COLORS.white)
  doc.setFontSize(16)
  doc.text('Transaction List', margin, 17)
  doc.setFontSize(9)
  doc.text(`${transactions.length} transactions \u00B7 ${periodLabel || 'N/A'} \u00B7 ${accountNo || 'N/A'}`, margin, 28)

  const txData = transactions.map(t => [
    String(t.srNo),
    t.date,
    cleanDesc(t.description),
    t.referenceNo || '-',
    t.debit > 0 ? formatINR(t.debit) : '-',
    t.credit > 0 ? formatINR(t.credit) : '-',
    formatINR(t.balance),
    t.channel,
  ])

  ;(doc as any).autoTable({
    startY: 52,
    head: [['#', 'Date', 'Description', 'Ref No', 'Debit', 'Credit', 'Balance', 'Ch']],
    body: txData,
    theme: 'grid',
    margin: { left: margin, right: margin },
    headStyles: {
      fillColor: COLORS.primaryLight,
      fontSize: 7,
      halign: 'center',
    },
    bodyStyles: {
      fontSize: 7,
      textColor: COLORS.gray700,
    },
    columnStyles: {
      0: { cellWidth: contentWidth * 0.04, halign: 'center' },
      1: { cellWidth: contentWidth * 0.09, halign: 'center' },
      2: { cellWidth: contentWidth * 0.3 },
      3: { cellWidth: contentWidth * 0.14, halign: 'center' },
      4: { cellWidth: contentWidth * 0.12, halign: 'right' },
      5: { cellWidth: contentWidth * 0.12, halign: 'right' },
      6: { cellWidth: contentWidth * 0.12, halign: 'right' },
      7: { cellWidth: contentWidth * 0.05, halign: 'center' },
    },
    alternateRowStyles: {
      fillColor: COLORS.gray50,
    },
    didParseCell: function (data: any) {
      if (data.column.index === 4 && data.cell.raw !== '-') {
        data.cell.styles.textColor = COLORS.accent
      }
      if (data.column.index === 5 && data.cell.raw !== '-') {
        data.cell.styles.textColor = COLORS.accentGreen
      }
    },
  })

  addFooter(doc)
  doc.save(`statement-${period || 'export'}.pdf`)
}
