# HoopStats: NBA Analytics Dashboard

A fast NBA analytics dashboard built with React + Vite. Uses ESPN public endpoints for player identity, season averages, and game logs (no API key).

## Features

- Live player search from current NBA rosters (no hardcoded IDs)\n+- Player profile with headshot fallback\n+- Season averages overview\n+- Charts (points trend, rebounds/assists, shooting %)\n+- Filterable game logs + compare mode\n+- Caching with TTL + in-flight request de-duplication\n+- Parser unit tests (Vitest)\n+
## Tech Stack

- React 18\n+- Vite\n+- Chart.js + react-chartjs-2\n+- ESPN public APIs\n+- Vitest (unit tests)\n+
## Run Locally

```bash
npm install
npm run dev
```

## Tests

```bash
npm run test
```

## Build

```bash
npm run build
npm run preview
```
