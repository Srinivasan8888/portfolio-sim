# Portfolio Simulator

Monte-Carlo your early-stage VC portfolio construction.

Configure six factors. The app simulates 80,000 portfolios across 16 size
candidates and surfaces the optimal investment count for your goal.

## Running locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Stack

- **Next.js 16** (App Router, React 19)
- **TypeScript** strict
- **Tailwind v4** with CSS-variable design tokens
- **Web Worker** for off-main-thread Monte-Carlo
- **Hand-rolled SVG chart** (no Recharts, no D3)

## Project layout

```
src/
├── app/
│   ├── globals.css        Design tokens + base styles
│   ├── layout.tsx          Font shell
│   └── page.tsx            Server-renders the default simulation
├── components/
│   └── portfolio-sim/
│       ├── PortfolioSimulatorApp.tsx   Top-level (view state, worker hook)
│       ├── SimulatorChrome.tsx          Top bar + footer
│       ├── IntroView.tsx                Editorial + 6-step configurator
│       ├── DashboardView.tsx            Sidebar + results dashboard
│       ├── Card.tsx
│       ├── Chart.tsx                    Accessible inline SVG line chart
│       ├── GoalWeights.tsx
│       ├── KPITile.tsx
│       ├── NumberedStep.tsx
│       ├── PillToggle.tsx
│       ├── ProbabilityStrip.tsx
│       └── Slider.tsx
└── lib/
    └── portfolio-sim/
        ├── types.ts
        ├── tokens.ts             Chart palette (mirror of globals.css)
        ├── simulation.ts          Monte-Carlo engine + DEFAULT_INPUTS
        ├── sim.worker.ts          Worker entry
        └── useSimulation.ts       Hook (worker + main-thread fallback)
```

## Model assumptions

- Power-law return distribution calibrated on historical early-stage data
- 5,000 simulations per candidate size; 16 candidate sizes (5 to 200)
- 3× round-size increase for follow-ons
- 10:1 max-to-min ticket ratio for variable sizing
- Optimum = `argmax` of (goal weights × probability of returning at least Nx)

## Build

```bash
npm run build
npm run start
```

## Production deployment

Standard Next.js. Vercel, Cloudflare Pages, or any Node host works.
The route is statically prerendered, so a CDN in front is fine.
