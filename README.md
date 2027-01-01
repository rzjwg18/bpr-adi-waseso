# BPR ADI WASESO
**Indonesian BPR Management Simulator**

A browser-based management simulation about running an Indonesian rural bank (BPR). This is an independent project and does not modify or include the source code of the reference game.

## Current build: 0.1.0
- Custom Director Utama character setup
- Executive dashboard and daily simulation loop
- Basic loan pipeline with simulated initial scoring and approval decisions
- Savings and deposit growth actions
- Staff recruitment and exam-based promotion prototype
- Simplified finance overview
- Operational event scenarios
- Local browser save using localStorage

## Run locally
```bash
npm install
npm run dev
```

## Important simulation note
All starting figures, rates, scoring and financial movements in this prototype are gameplay assumptions, not official OJK thresholds, accounting guidance, or representations of a real BPR. Regulatory modules will need versioned rules and careful validation before being treated as realistic compliance simulations.

## Development principles
- Build only in feature branches; keep `main` stable.
- Keep the reference repository read-only.
- Prefer original implementation and independently authored code.
- Indonesian BPR context, IDR currency, bilingual interface.
