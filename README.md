<div align="center">
  <img src="public/icons/icon-192x192.png" alt="Statement Dashboard" width="80" />
  <h1>Statement Dashboard</h1>
  <p><strong>100% offline bank statement analyzer. Your data never leaves your device.</strong></p>

  <p>
    <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript" alt="TypeScript 6" />
    <img src="https://img.shields.io/badge/Vite-8-646CFF?logo=vite" alt="Vite 8" />
    <img src="https://img.shields.io/badge/license-MIT-green" alt="MIT License" />
    <img src="https://img.shields.io/badge/PWA-ready-blueviolet" alt="PWA Ready" />
    <img src="https://img.shields.io/badge/privacy-first-8A2BE2" alt="Privacy First" />
  </p>
</div>

---

Upload a bank statement (PDF or CSV) and get instant financial intelligence — spending breakdowns, recurring payment detection, month-over-month comparison, budget tracking, financial health scoring, and automated insights. All processing happens in your browser. Zero servers. Zero uploads.

## Features

### 📥 Import

- **PDF parsing** with automatic text extraction via pdf.js
- **OCR fallback** via Tesseract.js for scanned/image-based statements
- **Password-protected PDF** support with interactive retry dialog
- **CSV import** with automatic column detection (Date, Description, Debit, Credit, Balance)
- **Indian banking channels** auto-detected: UPI, NEFT, IMPS, RTGS, CHQ, ATM, POS, ECS, NACH

### 📊 Analytics

- **Stats cards** — income, expenses, net balance, transaction count with animated counters
- **Daily spending bar chart** — interactive Recharts visualization
- **Category donut chart** — expense breakdown by category
- **Category management** — 7 default categories (Food, Transport, Bills, Shopping, Entertainment, Transfers, Other), manually re-categorize transactions
- **Recurring payment detection** — automatically finds subscriptions, EMIs, regular bills with confidence scoring and monthly commitment estimation
- **Month-over-month comparison** — income, expenses, savings rate, and per-category deltas with trending indicators
- **Financial Health Score** — composite 0-100 score from savings rate, spending consistency, budget adherence, recurring load, and category diversity
- **Spending Insights Engine** — rule-based alerts, warnings, and recommendations (spending spikes, budget overruns, savings rate flags)
- **Merchant Normalization** — fuzzy matching with Levenshtein distance and learnable alias rules

### 💰 Budgeting

- **Per-category budget limits** with real-time progress bars
- **Status indicators**: on-track (green), warning (amber at 80%+), exceeded (red at 100%+)
- **Add/Edit/Remove** budgets per category
- **Budget alerts** integrated into the insights engine
- **Persistent** across sessions via localStorage

### 📤 Export

- **PDF report** generation with financial summary, category breakdown, and full transaction table
- Color-coded amounts, Indian currency formatting, auto page breaks

### 🌐 Offline-first

- **PWA** — installable on any device, works offline after first load
- **100% client-side** — no backend, no API, no telemetry
- **localStorage persistence** — all data stays in your browser
- **Demo data** — seeded pseudo-random generation across 3 months for instant exploration

### 🎨 Design

- **Swiss editorial aesthetic** — zero border-radius, Instrument Serif display type, Satoshi body
- **Grain texture overlay** for tactile depth
- **Dark mode** with comprehensive color palette
- **Micro-animations** — scroll-triggered stagger, count-up, hover effects
- **Mobile-first responsive** with bottom navigation on mobile, sidebar rail on desktop

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:5173 in your browser.

### Try it without a statement

Click **"Load Demo Data"** on the welcome screen to instantly populate the dashboard with realistic sample transactions across 3 months.

## Tech Stack

| Technology | Purpose |
|---|---|
| [React 19](https://react.dev) | UI framework |
| [Vite 8](https://vitejs.dev) | Build tool |
| [TypeScript 6](https://www.typescriptlang.org) | Language |
| [Tailwind CSS](https://tailwindcss.com) | Styling |
| [shadcn/ui](https://ui.shadcn.com) + [Base UI](https://base-ui.com) | Component primitives |
| [Recharts](https://recharts.org) | Charts |
| [pdfjs-dist](https://www.npmjs.com/package/pdfjs-dist) | PDF text extraction |
| [Tesseract.js](https://tesseract.projectnaptha.com) | OCR fallback for scanned PDFs |
| [jsPDF](https://github.com/parallax/jsPDF) | PDF export |
| [lucide-react](https://lucide.dev) | Icons |
| [vite-plugin-pwa](https://vite-pwa-org.netlify.app) | PWA + service worker |

## Architecture

```
src/
├── types/                  # TypeScript interfaces
├── services/
│   ├── PDFParser.ts        # PDF text extraction + OCR
│   ├── CSVParser.ts        # CSV parsing with column detection
│   ├── TransactionProcessor.ts  # Raw text → structured transactions
│   ├── CategoryManager.ts  # Category definitions
│   ├── Storage.ts          # localStorage persistence (statements, budgets, rules)
│   ├── PDFExporter.ts      # PDF report generation
│   ├── RecurringDetector.ts  # Subscription/EMI detection
│   ├── MonthComparison.ts  # Period-over-period analysis
│   ├── HealthScore.ts      # Financial health scoring algorithm
│   ├── InsightsEngine.ts   # Rule-based spending insights
│   ├── MerchantNormalizer.ts  # Fuzzy merchant name matching
│   └── DemoData.ts         # Sample data generator
├── hooks/
│   ├── useStatement.ts     # Central state management
│   ├── useCategories.ts    # Category persistence
│   └── useBudget.ts        # Budget CRUD with localStorage
├── components/
│   ├── ui/                 # shadcn/ui primitives
│   ├── StatsCards.tsx      # Metric cards with count-up
│   ├── Charts.tsx          # Bar chart + donut chart
│   ├── CategoryTable.tsx   # Category breakdown table
│   ├── TransactionTable.tsx  # Full transaction list
│   ├── RecurringInsights.tsx  # Recurring payments display
│   ├── MonthComparison.tsx  # Period comparison
│   ├── BudgetTracker.tsx   # Budget setup + progress
│   ├── HealthScoreCard.tsx # Score display with breakdown
│   ├── InsightsFeed.tsx    # Insight cards
│   ├── InstallPWA.tsx      # PWA install banner
│   ├── EmptyState.tsx      # Welcome screen + demo loader
│   ├── TopBar.tsx          # App header with upload/export
│   ├── UploadArea.tsx      # Drag-and-drop upload zone
│   └── ...
└── App.tsx
```

## Privacy

This application is **fully offline**. No data is ever sent over a network:

- PDFs and CSVs are parsed entirely in your browser
- All extracted data is stored in `localStorage`
- No analytics, no tracking, no telemetry
- The only network requests are for the initial load of font files and the pdf.js worker (both are cached by the service worker after the first visit)

## License

MIT
