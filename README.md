# CurrencyFX — Real-Time Currency Converter & Analytics

A responsive currency converter, historical exchange rate dashboard, and favorites tracker built with React, TypeScript, Tailwind CSS, Recharts, and the [Frankfurter API](https://www.frankfurter.app/).

## Features

- **Live Currency Conversion**: Instant conversion with quick-amount presets, inverse rate display, input sanitization, and one-click copy.
- **Historical Exchange Rate Trends**: Interactive 7-day, 30-day, and 90-day area charts with current, change %, average, high, and low stats.
- **Popular Rates & Pinned Favorites**: Live grid of major currencies synced with a single rate source of truth.
- **Conversion History**: Automatic & manual history tracking with one-click **Repeat** (restoring currencies and amount).
- **24-Hour Local Caching & Offline Fallback**: Caches latest rates (24h) and historical series (6h) in `localStorage` with clear live/cached/offline indicators.
- **Dark & Light Mode**: Persistent theme toggle with keyboard-accessible dropdowns and dialogs.

## Scripts

```sh
npm ci
npm run dev      # Start Vite dev server
npm test         # Run Vitest unit tests
npm run lint     # Run oxlint
npm run build    # Type-check and build production bundle
```
