# Jazz II-V-I Brain Trainer

A mobile-friendly web app for internalizing jazz II-V-I chord progressions in all 12 keys — no piano required.

**Live:** https://mirukuz.github.io/jazz-251/

## What it does

Three question types, randomly mixed:

| Type | Example |
|------|---------|
| 调性识别 | `G7 是哪个大调的 V 级？` → C |
| 音阶音 | `C 调的 V 级（Mixolydian）有哪些音？` → G, A, B, C, D, E, F |
| II-V-I 冲刺 | `C 大调的 II-V-I 进行是？` → Dm7 → G7 → Cmaj7 |

After answering, the correct notes light up on a one-octave keyboard so you build a visual map of the scale in your head.

**Pressure mode** — the background shifts from green to red as a countdown timer runs, forcing you to react on instinct rather than reason through the answer.

## Shortcuts

| Key | Action |
|-----|--------|
| A / B / C / D | Select answer |
| Space / Enter | Next question (after answering) |

## Stack

React 18 · TypeScript · Vite · Tailwind CSS · Vitest

## Dev

```bash
npm install
npm run dev      # http://localhost:5173
npm run test:run # run tests once
npm test         # watch mode
npm run build    # production build
```

Progress is stored in `localStorage`. To reset, clear site data in DevTools.
