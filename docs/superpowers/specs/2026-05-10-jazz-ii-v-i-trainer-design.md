# Jazz II-V-I Brain Trainer — Design Spec

**Date:** 2026-05-10  
**Stack:** React + Vite, Tailwind CSS (dark theme)  
**Deployment:** Static site (GitHub Pages / Vercel), no backend required initially

---

## Overview

A web app that helps jazz musicians internalize II-V-I chord progressions in all 12 keys without a piano. Users practice through timed flashcard-style exercises with a visual abstract keyboard. Four progressive levels unlock as the user achieves ≥80% accuracy per level.

---

## Architecture

### Frontend Only (Phase 1)

Single-page React app with no routing library. All state managed via React context + `useReducer`. Progress and stats persisted to `localStorage` via a service layer.

```
src/
  components/      # UI only — never access storage directly
  services/        # All I/O abstracted here
    progressService.ts
    statsService.ts
    questionService.ts   # Pure algorithm, no I/O
  types/
    index.ts       # Shared data types
  context/
    AppContext.tsx  # Global state
  hooks/
    useTimer.ts
    useQuestion.ts
```

### Backend Migration Path (Phase 2)

All data access goes through `services/`. Components never read/write `localStorage` directly. When a backend is added:

- `progressService` swaps `localStorage.setItem` for `PUT /api/progress`
- `statsService` swaps `localStorage.getItem` for `GET /api/stats`
- `questionService` stays unchanged (pure algorithm)
- All data models include a `userId` field (defaults to `"local"` in Phase 1)
- Auth state managed in `AuthContext` — currently always returns a guest user

---

## Data Models

```ts
type UserId = string // "local" in Phase 1, real UUID in Phase 2

interface UserProgress {
  userId: UserId
  currentLevel: 1 | 2 | 3 | 4
  levelStats: Record<number, LevelStat>
}

interface LevelStat {
  totalAttempts: number
  correct: number
  streak: number
}

interface Question {
  id: string
  level: 1 | 2 | 3 | 4
  key: string          // e.g. "Bb"
  prompt: string
  options: string[]
  correctIndex: number
  distractorTypes: ('scale-degree' | 'key-signature')[]
}
```

---

## Levels & Question Logic

All levels use the same 12-key pool. Level unlocks when accuracy ≥ 80% over last 20 attempts.

### Level 1 — Key Recognition
- **Prompt:** Given a ii chord (e.g. "Dm7"), name the I key
- **Time limit:** 3 seconds
- **Distractor rule:** Mix one "wrong scale degree" answer and one "wrong key signature" answer so errors are categorized

### Level 2 — V7 Altered Tones
- **Prompt:** Given a key, identify which black keys appear in the V7 Mixolydian scale
- **Time limit:** 3 seconds
- **Focus:** Builds awareness of b7 and avoidance of leading tones

### Level 3 — Voice Leading (Guide Tones)
- **Prompt:** On the visual keyboard, tap the correct 3→7 or 7→3 voice leading connection between two chords
- **Time limit:** 4 seconds
- **Mobile:** Large touch targets (≥48px), displayed as big buttons not piano keys

### Level 4 — Circle of Fifths Sprint
- **Prompt:** Random key, full II-V-I with altered V, answer all three chords in sequence
- **Time limit:** 2 seconds per chord
- **Pressure mode:** Always active at this level

---

## Pressure Mode

Available in every level. When active:
- Countdown bar visible below the keyboard
- Background color transitions: `green → yellow → red` over the time limit
- Timeout counts as wrong answer
- Toggled per-session, remembered in `localStorage`

---

## UI Layout

### Desktop (≥640px)

```
┌─────────────────────────────────────────┐
│  Header: Level | Streak | Accuracy      │
├──────────┬──────────────────────────────┤
│ Level    │  Question card (large text)  │
│ sidebar  │  Answer options (2x2 grid)   │
│          │  Abstract 1-octave keyboard  │
│          │  Countdown bar               │
└──────────┴──────────────────────────────┘
```

### Mobile (≤640px)

```
┌─────────────────────┐
│ Lv①  Streak 12  87% │
├─────────────────────┤
│   Question (large)  │
│  [A]  [B]           │
│  [C]  [D]           │
│  [keyboard strip]   │
│  [countdown bar]    │
├─────────────────────┤
│ ①  ②  ③  ④  📊     │
└─────────────────────┘
```

- Minimum tap target: 48px
- Keyboard input (hotkeys A/B/C/D): desktop only
- Click/tap: both platforms

---

## Visual Keyboard Component

- Renders one octave (C to B): 7 white keys, 5 black keys
- When a question involves specific notes, those keys pulse with a glow highlight
- Does NOT label all 88 keys — only shows relevant context
- Level 3: keys become tappable answer targets

---

## Distractor Generation

Wrong options are deliberately crafted to surface two failure modes:

| Distractor type | Example | What it reveals |
|---|---|---|
| `scale-degree` | Off-by-one chord function | User doesn't know diatonic chord order |
| `key-signature` | Enharmonic or adjacent key | User confuses key signatures |

After a wrong answer, a brief tooltip shows which type of error occurred.

---

## Stats & Progress

- Per-level accuracy tracked in `localStorage` (via `statsService`)
- Home screen shows accuracy heatmap across all 12 keys
- All data structured as JSON compatible with future REST API

---

## Out of Scope (Phase 1)

- User accounts / login
- Multi-device sync
- Audio playback
- Minor key II-V-I (only major keys in Phase 1)
- Social / leaderboard features
