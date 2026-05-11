# Jazz II-V-I Brain Trainer Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-friendly React web app that trains jazz musicians to instantly recognize II-V-I chord progressions in all 12 keys through timed flashcard exercises with 4 progressive levels.

**Architecture:** Single-page React + Vite app with Tailwind CSS dark theme. All data access goes through a service layer (currently localStorage) to enable future backend migration. Four progressive levels unlock at ≥80% accuracy over last 20 attempts.

**Tech Stack:** React 18, TypeScript, Vite, Tailwind CSS v3, Vitest, @testing-library/react

---

## File Map

```
src/
  types/index.ts                          shared TypeScript types
  data/musicTheory.ts                     all 12-key lookup table (pure data)
  services/
    questionService.ts                    pure question generation algorithm
    progressService.ts                    localStorage progress I/O
    statsService.ts                       localStorage per-key accuracy I/O
  context/AppContext.tsx                  global state via useReducer
  hooks/useTimer.ts                       countdown timer hook
  components/
    practice/
      KeyboardVisual.tsx                  one-octave abstract keyboard
      CountdownBar.tsx                    green→red progress bar
      AnswerOptions.tsx                   2×2 answer grid with hotkey labels
      QuestionCard.tsx                    large prompt display
    layout/
      Header.tsx                          level / streak / accuracy / pressure toggle
      Sidebar.tsx                         desktop level list
      BottomTabs.tsx                      mobile tab bar
    screens/
      PracticeScreen.tsx                  main game loop
    stats/
      HeatmapView.tsx                     12-key accuracy grid
  App.tsx                                 shell wiring all pieces together
  main.tsx                                React entry point
  index.css                               Tailwind base
  test-setup.ts                           jest-dom matchers
```

---

## Task 1: Scaffold Project

**Files:**
- Create: `package.json`, `vite.config.ts`, `tailwind.config.js`, `postcss.config.js`, `tsconfig.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/index.css`, `src/test-setup.ts`

- [ ] **Step 1: Initialize Vite React TypeScript project**

```bash
cd /Users/zxc/Documents/programming/jazz-practice
npm create vite@latest . -- --template react-ts --force
```

Expected: Vite scaffold files created (index.html, src/, etc.)

- [ ] **Step 2: Install dependencies**

```bash
npm install
npm install -D tailwindcss@3 postcss autoprefixer
npm install -D vitest @vitest/ui @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
npx tailwindcss init -p
```

- [ ] **Step 3: Configure Tailwind**

Replace `tailwind.config.js`:
```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: { extend: {} },
  plugins: [],
}
```

Replace `src/index.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;

* { box-sizing: border-box; }
body { margin: 0; background-color: #111827; color: #f9fafb; font-family: system-ui, sans-serif; }
```

- [ ] **Step 4: Configure Vitest**

Replace `vite.config.ts`:
```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
})
```

Create `src/test-setup.ts`:
```ts
import '@testing-library/jest-dom'
```

In `package.json` add to scripts:
```json
"test": "vitest",
"test:run": "vitest run"
```

- [ ] **Step 5: Replace App.tsx with placeholder**

```tsx
export default function App() {
  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 flex items-center justify-center">
      <h1 className="text-2xl font-bold">Jazz II-V-I Trainer</h1>
    </div>
  )
}
```

- [ ] **Step 6: Verify dev server**

```bash
npm run dev
```

Expected: Server at http://localhost:5173, dark background with "Jazz II-V-I Trainer" text.

- [ ] **Step 7: Commit**

```bash
git init && git add . && git commit -m "feat: scaffold Vite React TypeScript with Tailwind and Vitest"
```

---

## Task 2: Define Types

**Files:**
- Create: `src/types/index.ts`
- Create: `src/types/index.test.ts`

- [ ] **Step 1: Write failing test**

Create `src/types/index.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import type { UserProgress, LevelStat } from './index'

describe('UserProgress shape', () => {
  it('accepts a valid progress object', () => {
    const stat: LevelStat = { totalAttempts: 0, correct: 0, streak: 0, recentResults: [] }
    const p: UserProgress = {
      userId: 'local',
      currentLevel: 1,
      unlockedLevels: [1],
      levelStats: { 1: stat, 2: stat, 3: stat, 4: stat },
      pressureMode: false,
    }
    expect(p.userId).toBe('local')
    expect(p.currentLevel).toBe(1)
    expect(p.pressureMode).toBe(false)
  })
})
```

- [ ] **Step 2: Run — expect FAIL (module not found)**

```bash
npm run test:run -- src/types/index.test.ts
```

Expected: FAIL

- [ ] **Step 3: Implement types**

Create `src/types/index.ts`:
```ts
export type KeyName = 'C' | 'Db' | 'D' | 'Eb' | 'E' | 'F' | 'F#' | 'G' | 'Ab' | 'A' | 'Bb' | 'B'
export type LevelNumber = 1 | 2 | 3 | 4
export type DistractorType = 'scale-degree' | 'key-signature'
export type AppView = 'practice' | 'stats'

export interface Question {
  id: string
  level: LevelNumber
  key: KeyName
  prompt: string
  options: string[]
  correctIndex: number
  distractorTypes: DistractorType[]
  highlightedKeys: string[]
}

export interface LevelStat {
  totalAttempts: number
  correct: number
  streak: number
  recentResults: boolean[]
}

export interface UserProgress {
  userId: string
  currentLevel: LevelNumber
  unlockedLevels: LevelNumber[]
  levelStats: Record<LevelNumber, LevelStat>
  pressureMode: boolean
}
```

- [ ] **Step 4: Run — expect PASS**

```bash
npm run test:run -- src/types/index.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add src/types/ && git commit -m "feat: add shared TypeScript types"
```

---

## Task 3: Music Theory Data

**Files:**
- Create: `src/data/musicTheory.ts`
- Create: `src/data/musicTheory.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/data/musicTheory.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { KEY_INFO, ALL_KEYS, isBlackKey } from './musicTheory'

describe('ALL_KEYS', () => {
  it('has exactly 12 keys', () => {
    expect(ALL_KEYS).toHaveLength(12)
  })
})

describe('KEY_INFO correctness', () => {
  it('C major: Dm7 - G7 - Cmaj7', () => {
    expect(KEY_INFO['C'].ii).toBe('Dm7')
    expect(KEY_INFO['C'].V).toBe('G7')
    expect(KEY_INFO['C'].I).toBe('Cmaj7')
  })

  it('G major: Am7 - D7 - Gmaj7', () => {
    expect(KEY_INFO['G'].ii).toBe('Am7')
    expect(KEY_INFO['G'].V).toBe('D7')
    expect(KEY_INFO['G'].I).toBe('Gmaj7')
  })

  it('Bb major: Cm7 - F7 - Bbmaj7', () => {
    expect(KEY_INFO['Bb'].ii).toBe('Cm7')
    expect(KEY_INFO['Bb'].V).toBe('F7')
    expect(KEY_INFO['Bb'].I).toBe('Bbmaj7')
  })

  it('G7 guide tones are B and F (3rd and b7th)', () => {
    expect(KEY_INFO['C'].guideTones).toEqual(['B', 'F'])
  })

  it('Cmaj7 guide tones are E and B (3rd and 7th)', () => {
    expect(KEY_INFO['C'].iGuideTones).toEqual(['E', 'B'])
  })

  it('each key has exactly 4 V chord tones', () => {
    ALL_KEYS.forEach(key => {
      expect(KEY_INFO[key].vChordTones).toHaveLength(4)
    })
  })

  it('each key has exactly 2 guide tones', () => {
    ALL_KEYS.forEach(key => {
      expect(KEY_INFO[key].guideTones).toHaveLength(2)
    })
  })
})

describe('isBlackKey', () => {
  it('Bb is a black key', () => { expect(isBlackKey('Bb')).toBe(true) })
  it('Eb is a black key', () => { expect(isBlackKey('Eb')).toBe(true) })
  it('C# is a black key', () => { expect(isBlackKey('C#')).toBe(true) })
  it('C is not a black key', () => { expect(isBlackKey('C')).toBe(false) })
  it('F is not a black key', () => { expect(isBlackKey('F')).toBe(false) })
})
```

- [ ] **Step 2: Run — expect FAIL**

```bash
npm run test:run -- src/data/musicTheory.test.ts
```

- [ ] **Step 3: Implement musicTheory.ts**

Create `src/data/musicTheory.ts`:
```ts
import type { KeyName } from '../types'

export const ALL_KEYS: KeyName[] = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B']

const BLACK_KEY_SET = new Set(['C#','Db','D#','Eb','F#','Gb','G#','Ab','A#','Bb'])

export function isBlackKey(note: string): boolean {
  return BLACK_KEY_SET.has(note)
}

export interface KeyInfoEntry {
  ii: string
  V: string
  I: string
  iiRoot: string
  vRoot: string
  vChordTones: [string, string, string, string]
  guideTones: [string, string]
  iGuideTones: [string, string]
  voiceLeading: [{ from: string; to: string }, { from: string; to: string }]
}

export const KEY_INFO: Record<KeyName, KeyInfoEntry> = {
  'C':  { ii:'Dm7',   V:'G7',   I:'Cmaj7',  iiRoot:'D',  vRoot:'G',  vChordTones:['G','B','D','F'],      guideTones:['B','F'],   iGuideTones:['E','B'],   voiceLeading:[{from:'B',to:'C'},{from:'F',to:'E'}] },
  'Db': { ii:'Ebm7',  V:'Ab7',  I:'Dbmaj7', iiRoot:'Eb', vRoot:'Ab', vChordTones:['Ab','C','Eb','Gb'],   guideTones:['C','Gb'],  iGuideTones:['F','C'],   voiceLeading:[{from:'C',to:'Db'},{from:'Gb',to:'F'}] },
  'D':  { ii:'Em7',   V:'A7',   I:'Dmaj7',  iiRoot:'E',  vRoot:'A',  vChordTones:['A','C#','E','G'],     guideTones:['C#','G'],  iGuideTones:['F#','C#'], voiceLeading:[{from:'C#',to:'D'},{from:'G',to:'F#'}] },
  'Eb': { ii:'Fm7',   V:'Bb7',  I:'Ebmaj7', iiRoot:'F',  vRoot:'Bb', vChordTones:['Bb','D','F','Ab'],    guideTones:['D','Ab'],  iGuideTones:['G','D'],   voiceLeading:[{from:'D',to:'Eb'},{from:'Ab',to:'G'}] },
  'E':  { ii:'F#m7',  V:'B7',   I:'Emaj7',  iiRoot:'F#', vRoot:'B',  vChordTones:['B','D#','F#','A'],    guideTones:['D#','A'],  iGuideTones:['G#','D#'], voiceLeading:[{from:'D#',to:'E'},{from:'A',to:'G#'}] },
  'F':  { ii:'Gm7',   V:'C7',   I:'Fmaj7',  iiRoot:'G',  vRoot:'C',  vChordTones:['C','E','G','Bb'],     guideTones:['E','Bb'],  iGuideTones:['A','E'],   voiceLeading:[{from:'E',to:'F'},{from:'Bb',to:'A'}] },
  'F#': { ii:'G#m7',  V:'C#7',  I:'F#maj7', iiRoot:'G#', vRoot:'C#', vChordTones:['C#','E#','G#','B'],   guideTones:['E#','B'],  iGuideTones:['A#','E#'], voiceLeading:[{from:'E#',to:'F#'},{from:'B',to:'A#'}] },
  'G':  { ii:'Am7',   V:'D7',   I:'Gmaj7',  iiRoot:'A',  vRoot:'D',  vChordTones:['D','F#','A','C'],     guideTones:['F#','C'],  iGuideTones:['B','F#'],  voiceLeading:[{from:'F#',to:'G'},{from:'C',to:'B'}] },
  'Ab': { ii:'Bbm7',  V:'Eb7',  I:'Abmaj7', iiRoot:'Bb', vRoot:'Eb', vChordTones:['Eb','G','Bb','Db'],   guideTones:['G','Db'],  iGuideTones:['C','G'],   voiceLeading:[{from:'G',to:'Ab'},{from:'Db',to:'C'}] },
  'A':  { ii:'Bm7',   V:'E7',   I:'Amaj7',  iiRoot:'B',  vRoot:'E',  vChordTones:['E','G#','B','D'],     guideTones:['G#','D'],  iGuideTones:['C#','G#'], voiceLeading:[{from:'G#',to:'A'},{from:'D',to:'C#'}] },
  'Bb': { ii:'Cm7',   V:'F7',   I:'Bbmaj7', iiRoot:'C',  vRoot:'F',  vChordTones:['F','A','C','Eb'],     guideTones:['A','Eb'],  iGuideTones:['D','A'],   voiceLeading:[{from:'A',to:'Bb'},{from:'Eb',to:'D'}] },
  'B':  { ii:'C#m7',  V:'F#7',  I:'Bmaj7',  iiRoot:'C#', vRoot:'F#', vChordTones:['F#','A#','C#','E'],   guideTones:['A#','E'],  iGuideTones:['D#','A#'], voiceLeading:[{from:'A#',to:'B'},{from:'E',to:'D#'}] },
}
```

- [ ] **Step 4: Run — expect PASS**

```bash
npm run test:run -- src/data/musicTheory.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add src/data/ && git commit -m "feat: add music theory lookup table for all 12 major keys"
```

---

## Task 4: Question Service

**Files:**
- Create: `src/services/questionService.ts`
- Create: `src/services/questionService.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/services/questionService.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { generateQuestion, shuffle } from './questionService'
import { KEY_INFO } from '../data/musicTheory'

describe('shuffle', () => {
  it('preserves all elements', () => {
    const arr = [1, 2, 3, 4, 5]
    const result = shuffle([...arr])
    expect(result.sort()).toEqual(arr.sort())
  })
})

describe('Level 1 questions', () => {
  it('has 4 options', () => {
    expect(generateQuestion(1).options).toHaveLength(4)
  })

  it('correct option is the key name (I chord root)', () => {
    const q = generateQuestion(1)
    expect(q.options[q.correctIndex]).toBe(q.key)
  })

  it('prompt contains the ii chord', () => {
    const q = generateQuestion(1)
    expect(q.prompt).toContain(KEY_INFO[q.key].ii)
  })

  it('generates variety across 50 calls', () => {
    const keys = new Set(Array.from({ length: 50 }, () => generateQuestion(1).key))
    expect(keys.size).toBeGreaterThan(4)
  })
})

describe('Level 2 questions', () => {
  it('has 4 options', () => {
    expect(generateQuestion(2).options).toHaveLength(4)
  })

  it('correct option contains both guide tones of the V chord', () => {
    const q = generateQuestion(2)
    const correct = q.options[q.correctIndex]
    const [t1, t2] = KEY_INFO[q.key].guideTones
    expect(correct).toContain(t1)
    expect(correct).toContain(t2)
  })

  it('level is 2', () => {
    expect(generateQuestion(2).level).toBe(2)
  })
})

describe('Level 3 questions', () => {
  it('has 4 options', () => {
    expect(generateQuestion(3).options).toHaveLength(4)
  })

  it('highlights keys', () => {
    expect(generateQuestion(3).highlightedKeys.length).toBeGreaterThan(0)
  })
})

describe('Level 4 questions', () => {
  it('has 4 options', () => {
    expect(generateQuestion(4).options).toHaveLength(4)
  })

  it('correct option contains ii, V, and I chord names', () => {
    const q = generateQuestion(4)
    const correct = q.options[q.correctIndex]
    const info = KEY_INFO[q.key]
    expect(correct).toContain(info.ii)
    expect(correct).toContain(info.V)
    expect(correct).toContain(info.I)
  })
})
```

- [ ] **Step 2: Run — expect FAIL**

```bash
npm run test:run -- src/services/questionService.test.ts
```

- [ ] **Step 3: Implement questionService.ts**

Create `src/services/questionService.ts`:
```ts
import { KEY_INFO, ALL_KEYS } from '../data/musicTheory'
import type { Question, LevelNumber, KeyName } from '../types'

export function shuffle<T>(arr: T[]): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]]
  }
  return arr
}

function randomKey(): KeyName {
  return ALL_KEYS[Math.floor(Math.random() * ALL_KEYS.length)]
}

function otherKeys(exclude: KeyName, count: number): KeyName[] {
  return shuffle(ALL_KEYS.filter(k => k !== exclude)).slice(0, count)
}

function makeOptions(correct: string, distractors: string[]): { options: string[]; correctIndex: number } {
  const all = shuffle([correct, ...distractors])
  return { options: all, correctIndex: all.indexOf(correct) }
}

function level1(key: KeyName): Question {
  const info = KEY_INFO[key]
  const { options, correctIndex } = makeOptions(key, otherKeys(key, 3))
  return {
    id: crypto.randomUUID(), level: 1, key,
    prompt: `${info.ii} 属于哪个大调的 ii 级？`,
    options, correctIndex,
    distractorTypes: ['key-signature', 'scale-degree', 'key-signature'],
    highlightedKeys: [info.iiRoot],
  }
}

function level2(key: KeyName): Question {
  const info = KEY_INFO[key]
  const correct = `${info.guideTones[0]} 和 ${info.guideTones[1]}`
  const wrongs = otherKeys(key, 3).map(k => `${KEY_INFO[k].guideTones[0]} 和 ${KEY_INFO[k].guideTones[1]}`)
  const { options, correctIndex } = makeOptions(correct, wrongs)
  return {
    id: crypto.randomUUID(), level: 2, key,
    prompt: `${info.V} 的导音（3音和b7音）是？`,
    options, correctIndex,
    distractorTypes: ['key-signature', 'scale-degree', 'key-signature'],
    highlightedKeys: [...info.guideTones],
  }
}

function level3(key: KeyName): Question {
  const info = KEY_INFO[key]
  const correct = `${info.guideTones[0]} → ${info.iGuideTones[0]}`
  const wrongs = otherKeys(key, 3).map(k => `${KEY_INFO[k].guideTones[0]} → ${KEY_INFO[k].iGuideTones[0]}`)
  const { options, correctIndex } = makeOptions(correct, wrongs)
  return {
    id: crypto.randomUUID(), level: 3, key,
    prompt: `${info.V} → ${info.I}，3音如何解决？`,
    options, correctIndex,
    distractorTypes: ['scale-degree', 'key-signature', 'scale-degree'],
    highlightedKeys: [...info.guideTones, ...info.iGuideTones],
  }
}

function level4(key: KeyName): Question {
  const info = KEY_INFO[key]
  const correct = `${info.ii} → ${info.V} → ${info.I}`
  const wrongs = otherKeys(key, 3).map(k => `${KEY_INFO[k].ii} → ${KEY_INFO[k].V} → ${KEY_INFO[k].I}`)
  const { options, correctIndex } = makeOptions(correct, wrongs)
  return {
    id: crypto.randomUUID(), level: 4, key,
    prompt: `${key} 大调的 II-V-I 进行是？`,
    options, correctIndex,
    distractorTypes: ['key-signature', 'scale-degree', 'key-signature'],
    highlightedKeys: [info.iiRoot, info.vRoot, key],
  }
}

export function generateQuestion(level: LevelNumber): Question {
  const key = randomKey()
  switch (level) {
    case 1: return level1(key)
    case 2: return level2(key)
    case 3: return level3(key)
    case 4: return level4(key)
  }
}
```

- [ ] **Step 4: Run — expect PASS**

```bash
npm run test:run -- src/services/questionService.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add src/services/questionService.ts src/services/questionService.test.ts
git commit -m "feat: implement question generation for all 4 levels"
```

---

## Task 5: Progress & Stats Services

**Files:**
- Create: `src/services/progressService.ts`
- Create: `src/services/statsService.ts`
- Create: `src/services/progressService.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/services/progressService.test.ts`:
```ts
import { describe, it, expect, beforeEach } from 'vitest'
import { getProgress, saveProgress, getDefaultProgress, recordAnswer, calculateAccuracy, shouldUnlockNextLevel } from './progressService'

beforeEach(() => { localStorage.clear() })

describe('getProgress', () => {
  it('returns default when nothing stored', () => {
    const p = getProgress()
    expect(p.userId).toBe('local')
    expect(p.currentLevel).toBe(1)
    expect(p.unlockedLevels).toEqual([1])
  })

  it('returns stored progress after save', () => {
    const p = getDefaultProgress()
    p.currentLevel = 2
    saveProgress(p)
    expect(getProgress().currentLevel).toBe(2)
  })
})

describe('calculateAccuracy', () => {
  it('returns 0 for empty', () => { expect(calculateAccuracy([])).toBe(0) })
  it('returns 100 for all correct', () => { expect(calculateAccuracy([true, true])).toBe(100) })
  it('returns 80 for 4/5', () => { expect(calculateAccuracy([true,true,true,true,false])).toBe(80) })
})

describe('shouldUnlockNextLevel', () => {
  it('true when last 20 are ≥80% correct', () => {
    expect(shouldUnlockNextLevel(Array(20).fill(true))).toBe(true)
  })
  it('false when accuracy is 75%', () => {
    expect(shouldUnlockNextLevel([...Array(15).fill(true), ...Array(5).fill(false)])).toBe(false)
  })
  it('false when fewer than 10 attempts', () => {
    expect(shouldUnlockNextLevel([true, true, true])).toBe(false)
  })
})

describe('recordAnswer', () => {
  it('increments totalAttempts', () => {
    const p = getDefaultProgress()
    const updated = recordAnswer(p, 1, true)
    expect(updated.levelStats[1].totalAttempts).toBe(1)
  })

  it('increments streak on correct', () => {
    const p = getDefaultProgress()
    const updated = recordAnswer(p, 1, true)
    expect(updated.levelStats[1].streak).toBe(1)
  })

  it('resets streak on wrong', () => {
    let p = getDefaultProgress()
    p = recordAnswer(p, 1, true)
    p = recordAnswer(p, 1, false)
    expect(p.levelStats[1].streak).toBe(0)
  })

  it('unlocks level 2 after ≥80% in 20 attempts', () => {
    let p = getDefaultProgress()
    for (let i = 0; i < 20; i++) p = recordAnswer(p, 1, true)
    expect(p.unlockedLevels).toContain(2)
  })
})
```

- [ ] **Step 2: Run — expect FAIL**

```bash
npm run test:run -- src/services/progressService.test.ts
```

- [ ] **Step 3: Implement progressService.ts**

Create `src/services/progressService.ts`:
```ts
import type { UserProgress, LevelNumber, LevelStat } from '../types'

const STORAGE_KEY = 'jazz_trainer_progress'

function emptyLevelStat(): LevelStat {
  return { totalAttempts: 0, correct: 0, streak: 0, recentResults: [] }
}

export function getDefaultProgress(): UserProgress {
  return {
    userId: 'local',
    currentLevel: 1,
    unlockedLevels: [1],
    levelStats: { 1: emptyLevelStat(), 2: emptyLevelStat(), 3: emptyLevelStat(), 4: emptyLevelStat() },
    pressureMode: false,
  }
}

export function getProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as UserProgress) : getDefaultProgress()
  } catch {
    return getDefaultProgress()
  }
}

export function saveProgress(progress: UserProgress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
}

export function calculateAccuracy(results: boolean[]): number {
  if (results.length === 0) return 0
  return Math.round((results.filter(Boolean).length / results.length) * 100)
}

export function shouldUnlockNextLevel(recentResults: boolean[]): boolean {
  if (recentResults.length < 10) return false
  return calculateAccuracy(recentResults) >= 80
}

export function recordAnswer(progress: UserProgress, level: LevelNumber, correct: boolean): UserProgress {
  const stat = progress.levelStats[level]
  const recentResults = [...stat.recentResults, correct].slice(-20)
  const newStat: LevelStat = {
    totalAttempts: stat.totalAttempts + 1,
    correct: stat.correct + (correct ? 1 : 0),
    streak: correct ? stat.streak + 1 : 0,
    recentResults,
  }
  const updated: UserProgress = {
    ...progress,
    levelStats: { ...progress.levelStats, [level]: newStat },
  }
  if (shouldUnlockNextLevel(recentResults) && level < 4) {
    const next = (level + 1) as LevelNumber
    if (!updated.unlockedLevels.includes(next)) {
      updated.unlockedLevels = [...updated.unlockedLevels, next]
    }
  }
  saveProgress(updated)
  return updated
}
```

- [ ] **Step 4: Implement statsService.ts**

Create `src/services/statsService.ts`:
```ts
import type { KeyName } from '../types'
import { ALL_KEYS } from '../data/musicTheory'

const STORAGE_KEY = 'jazz_trainer_key_stats'

interface KeyStat { key: KeyName; attempts: number; correct: number }
type KeyStats = Record<KeyName, KeyStat>

function initKeyStats(): KeyStats {
  return Object.fromEntries(ALL_KEYS.map(k => [k, { key: k, attempts: 0, correct: 0 }])) as KeyStats
}

function getKeyStats(): KeyStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as KeyStats) : initKeyStats()
  } catch {
    return initKeyStats()
  }
}

export function recordKeyAnswer(key: KeyName, correct: boolean): void {
  const stats = getKeyStats()
  stats[key] = { key, attempts: stats[key].attempts + 1, correct: stats[key].correct + (correct ? 1 : 0) }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
}

export function getKeyAccuracy(key: KeyName): number {
  const stats = getKeyStats()
  const s = stats[key]
  return s.attempts === 0 ? 0 : Math.round((s.correct / s.attempts) * 100)
}

export function getAllKeyStats(): KeyStats {
  return getKeyStats()
}
```

- [ ] **Step 5: Run — expect PASS**

```bash
npm run test:run -- src/services/progressService.test.ts
```

- [ ] **Step 6: Commit**

```bash
git add src/services/progressService.ts src/services/statsService.ts src/services/progressService.test.ts
git commit -m "feat: add progress and stats services with localStorage abstraction"
```

---

## Task 6: App Context

**Files:**
- Create: `src/context/AppContext.tsx`

- [ ] **Step 1: Implement AppContext**

Create `src/context/AppContext.tsx`:
```tsx
import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react'
import type { UserProgress, LevelNumber, AppView, Question } from '../types'
import { getProgress, recordAnswer } from '../services/progressService'
import { recordKeyAnswer } from '../services/statsService'
import { generateQuestion } from '../services/questionService'

interface AppState {
  progress: UserProgress
  currentQuestion: Question | null
  view: AppView
  lastAnswerCorrect: boolean | null
  showFeedback: boolean
}

type AppAction =
  | { type: 'LOAD_PROGRESS'; progress: UserProgress }
  | { type: 'UPDATE_PROGRESS'; progress: UserProgress }
  | { type: 'SET_VIEW'; view: AppView }
  | { type: 'SET_LEVEL'; level: LevelNumber }
  | { type: 'NEXT_QUESTION' }
  | { type: 'ANSWER'; correct: boolean }
  | { type: 'TOGGLE_PRESSURE_MODE' }

function nextQ(level: LevelNumber): Question { return generateQuestion(level) }

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOAD_PROGRESS':
      // used only on mount — generates first question
      return { ...state, progress: action.progress, currentQuestion: nextQ(action.progress.currentLevel) }
    case 'UPDATE_PROGRESS':
      // used after answering — updates stats without changing the current question
      return { ...state, progress: action.progress }
    case 'SET_VIEW':
      return { ...state, view: action.view }
    case 'SET_LEVEL':
      return { ...state, progress: { ...state.progress, currentLevel: action.level }, currentQuestion: nextQ(action.level), showFeedback: false, lastAnswerCorrect: null }
    case 'NEXT_QUESTION':
      return { ...state, currentQuestion: nextQ(state.progress.currentLevel), showFeedback: false, lastAnswerCorrect: null }
    case 'ANSWER':
      return { ...state, lastAnswerCorrect: action.correct, showFeedback: true }
    case 'TOGGLE_PRESSURE_MODE':
      return { ...state, progress: { ...state.progress, pressureMode: !state.progress.pressureMode } }
    default:
      return state
  }
}

interface AppContextValue {
  state: AppState
  dispatch: React.Dispatch<AppAction>
  submitAnswer: (index: number) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    progress: getProgress(),
    currentQuestion: null,
    view: 'practice',
    lastAnswerCorrect: null,
    showFeedback: false,
  })

  useEffect(() => {
    dispatch({ type: 'LOAD_PROGRESS', progress: getProgress() })
  }, [])

  function submitAnswer(index: number) {
    const { currentQuestion, progress } = state
    if (!currentQuestion || state.showFeedback) return
    const correct = index === currentQuestion.correctIndex
    recordKeyAnswer(currentQuestion.key, correct)
    const updated = recordAnswer(progress, progress.currentLevel, correct)
    // UPDATE_PROGRESS updates stats without touching currentQuestion
    // ANSWER shows the feedback overlay — question stays visible during feedback delay
    dispatch({ type: 'UPDATE_PROGRESS', progress: updated })
    dispatch({ type: 'ANSWER', correct })
  }

  return (
    <AppContext.Provider value={{ state, dispatch, submitAnswer }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
```

- [ ] **Step 2: Commit**

```bash
git add src/context/ && git commit -m "feat: add AppContext with useReducer global state"
```

---

## Task 7: useTimer Hook

**Files:**
- Create: `src/hooks/useTimer.ts`
- Create: `src/hooks/useTimer.test.ts`

- [ ] **Step 1: Write failing tests**

Create `src/hooks/useTimer.test.ts`:
```ts
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTimer } from './useTimer'

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('useTimer', () => {
  it('starts at progress 1', () => {
    const onExpire = vi.fn()
    const { result } = renderHook(() => useTimer({ durationMs: 2000, onExpire, active: true }))
    expect(result.current.progress).toBe(1)
  })

  it('calls onExpire after durationMs elapses', () => {
    const onExpire = vi.fn()
    renderHook(() => useTimer({ durationMs: 2000, onExpire, active: true }))
    act(() => { vi.advanceTimersByTime(2100) })
    expect(onExpire).toHaveBeenCalledOnce()
  })

  it('does not call onExpire when inactive', () => {
    const onExpire = vi.fn()
    renderHook(() => useTimer({ durationMs: 2000, onExpire, active: false }))
    act(() => { vi.advanceTimersByTime(3000) })
    expect(onExpire).not.toHaveBeenCalled()
  })

  it('resets to 1 when active becomes false', () => {
    const onExpire = vi.fn()
    const { result, rerender } = renderHook(
      ({ active }) => useTimer({ durationMs: 2000, onExpire, active }),
      { initialProps: { active: true } }
    )
    act(() => { vi.advanceTimersByTime(500) })
    rerender({ active: false })
    expect(result.current.progress).toBe(1)
  })
})
```

- [ ] **Step 2: Run — expect FAIL**

```bash
npm run test:run -- src/hooks/useTimer.test.ts
```

- [ ] **Step 3: Implement useTimer.ts**

Create `src/hooks/useTimer.ts`:
```ts
import { useEffect, useRef, useState } from 'react'

interface UseTimerOptions {
  durationMs: number
  onExpire: () => void
  active: boolean
}

export function useTimer({ durationMs, onExpire, active }: UseTimerOptions) {
  const [progress, setProgress] = useState(1)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const startRef = useRef<number>(0)
  const expiredRef = useRef(false)
  const onExpireRef = useRef(onExpire)
  onExpireRef.current = onExpire

  useEffect(() => {
    if (!active) {
      setProgress(1)
      if (intervalRef.current) clearInterval(intervalRef.current)
      return
    }
    startRef.current = Date.now()
    expiredRef.current = false
    setProgress(1)

    intervalRef.current = setInterval(() => {
      const elapsed = Date.now() - startRef.current
      const remaining = Math.max(0, 1 - elapsed / durationMs)
      setProgress(remaining)
      if (remaining === 0 && !expiredRef.current) {
        expiredRef.current = true
        if (intervalRef.current) clearInterval(intervalRef.current)
        onExpireRef.current()
      }
    }, 50)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [active, durationMs])

  return { progress }
}
```

- [ ] **Step 4: Run — expect PASS**

```bash
npm run test:run -- src/hooks/useTimer.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add src/hooks/ && git commit -m "feat: add useTimer hook with setInterval countdown"
```

---

## Task 8: KeyboardVisual Component

**Files:**
- Create: `src/components/practice/KeyboardVisual.tsx`
- Create: `src/components/practice/KeyboardVisual.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `src/components/practice/KeyboardVisual.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { KeyboardVisual } from './KeyboardVisual'

describe('KeyboardVisual', () => {
  it('renders 7 white keys', () => {
    const { container } = render(<KeyboardVisual highlightedKeys={[]} onKeyClick={undefined} />)
    expect(container.querySelectorAll('[data-white-key]')).toHaveLength(7)
  })

  it('renders 5 black keys', () => {
    const { container } = render(<KeyboardVisual highlightedKeys={[]} onKeyClick={undefined} />)
    expect(container.querySelectorAll('[data-black-key]')).toHaveLength(5)
  })

  it('highlights correct keys', () => {
    const { container } = render(<KeyboardVisual highlightedKeys={['B', 'F']} onKeyClick={undefined} />)
    expect(container.querySelectorAll('[data-highlighted="true"]')).toHaveLength(2)
  })

  it('calls onKeyClick when a key is clicked', () => {
    const onKeyClick = vi.fn()
    const { container } = render(<KeyboardVisual highlightedKeys={[]} onKeyClick={onKeyClick} />)
    const whiteKey = container.querySelector('[data-white-key]') as HTMLElement
    whiteKey.click()
    expect(onKeyClick).toHaveBeenCalled()
  })
})
```

- [ ] **Step 2: Run — expect FAIL**

```bash
npm run test:run -- src/components/practice/KeyboardVisual.test.tsx
```

- [ ] **Step 3: Implement KeyboardVisual.tsx**

Create `src/components/practice/KeyboardVisual.tsx`:
```tsx
const WHITE_KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
const BLACK_KEY_POSITIONS: Record<string, number> = {
  'Db': 0.5, 'Eb': 1.5, 'F#': 3.5, 'Ab': 4.5, 'Bb': 5.5,
}
const ENHARMONIC: Record<string, string> = {
  'C#': 'Db', 'D#': 'Eb', 'Gb': 'F#', 'G#': 'Ab', 'A#': 'Bb',
}

function isHighlighted(note: string, highlighted: string[]): boolean {
  return highlighted.some(h => h === note || ENHARMONIC[h] === note || ENHARMONIC[note] === h)
}

interface Props {
  highlightedKeys: string[]
  onKeyClick: ((note: string) => void) | undefined
}

export function KeyboardVisual({ highlightedKeys, onKeyClick }: Props) {
  const wPct = 100 / 7
  return (
    <div className="relative w-full max-w-xs mx-auto h-24 select-none">
      {WHITE_KEYS.map((note, i) => {
        const lit = isHighlighted(note, highlightedKeys)
        return (
          <button
            key={note}
            data-white-key=""
            data-highlighted={lit}
            onClick={() => onKeyClick?.(note)}
            className={`absolute bottom-0 border border-gray-600 rounded-b transition-all
              ${lit ? 'bg-blue-300 shadow-[0_0_10px_3px_rgba(147,197,253,0.7)]' : 'bg-gray-100 hover:bg-gray-200'}
              ${onKeyClick ? 'cursor-pointer' : 'cursor-default'}`}
            style={{ left: `${i * wPct}%`, width: `${wPct}%`, height: '100%' }}
          />
        )
      })}
      {Object.entries(BLACK_KEY_POSITIONS).map(([note, pos]) => {
        const lit = isHighlighted(note, highlightedKeys)
        return (
          <button
            key={note}
            data-black-key=""
            data-highlighted={lit}
            onClick={() => onKeyClick?.(note)}
            className={`absolute top-0 z-10 rounded-b transition-all
              ${lit ? 'bg-blue-500 shadow-[0_0_10px_3px_rgba(96,165,250,0.8)]' : 'bg-gray-900 hover:bg-gray-700'}
              ${onKeyClick ? 'cursor-pointer' : 'cursor-default'}`}
            style={{ left: `${(pos + 0.65) * wPct}%`, width: `${wPct * 0.6}%`, height: '60%' }}
          />
        )
      })}
    </div>
  )
}
```

- [ ] **Step 4: Run — expect PASS**

```bash
npm run test:run -- src/components/practice/KeyboardVisual.test.tsx
```

- [ ] **Step 5: Commit**

```bash
git add src/components/practice/KeyboardVisual.tsx src/components/practice/KeyboardVisual.test.tsx
git commit -m "feat: add one-octave KeyboardVisual component with highlight glow"
```

---

## Task 9: AnswerOptions Component

**Files:**
- Create: `src/components/practice/AnswerOptions.tsx`
- Create: `src/components/practice/AnswerOptions.test.tsx`

- [ ] **Step 1: Write failing tests**

Create `src/components/practice/AnswerOptions.test.tsx`:
```tsx
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { AnswerOptions } from './AnswerOptions'

const opts = ['C', 'Db', 'D', 'Eb']

describe('AnswerOptions', () => {
  it('renders all options', () => {
    render(<AnswerOptions options={opts} onSelect={vi.fn()} selected={null} correctIndex={0} showResult={false} />)
    opts.forEach(o => expect(screen.getByText(o)).toBeInTheDocument())
  })

  it('calls onSelect with index on click', () => {
    const onSelect = vi.fn()
    render(<AnswerOptions options={opts} onSelect={onSelect} selected={null} correctIndex={0} showResult={false} />)
    fireEvent.click(screen.getByText('Db'))
    expect(onSelect).toHaveBeenCalledWith(1)
  })

  it('shows correct answer green and wrong answer red when showResult=true', () => {
    const { container } = render(
      <AnswerOptions options={opts} onSelect={vi.fn()} selected={1} correctIndex={0} showResult={true} />
    )
    const buttons = container.querySelectorAll('button')
    expect(buttons[0].className).toMatch(/green/)
    expect(buttons[1].className).toMatch(/red/)
  })

  it('buttons are disabled when showResult=true', () => {
    const { container } = render(
      <AnswerOptions options={opts} onSelect={vi.fn()} selected={null} correctIndex={0} showResult={true} />
    )
    container.querySelectorAll('button').forEach(b => expect(b).toBeDisabled())
  })
})
```

- [ ] **Step 2: Run — expect FAIL**

```bash
npm run test:run -- src/components/practice/AnswerOptions.test.tsx
```

- [ ] **Step 3: Implement AnswerOptions.tsx**

Create `src/components/practice/AnswerOptions.tsx`:
```tsx
const HOTKEYS = ['A', 'B', 'C', 'D']

interface Props {
  options: string[]
  onSelect: (index: number) => void
  selected: number | null
  correctIndex: number
  showResult: boolean
}

export function AnswerOptions({ options, onSelect, selected, correctIndex, showResult }: Props) {
  function cls(i: number): string {
    const base = 'w-full p-4 rounded-xl text-base font-semibold border-2 transition-all min-h-[56px] text-left'
    if (!showResult) return `${base} border-gray-600 bg-gray-800 hover:bg-gray-700 hover:border-blue-400 active:scale-95`
    if (i === correctIndex) return `${base} border-green-500 bg-green-900 text-green-300`
    if (i === selected) return `${base} border-red-500 bg-red-900 text-red-300`
    return `${base} border-gray-700 bg-gray-800 text-gray-500`
  }

  return (
    <div className="grid grid-cols-2 gap-3 w-full">
      {options.map((opt, i) => (
        <button key={i} className={cls(i)} onClick={() => !showResult && onSelect(i)} disabled={showResult}>
          <span className="text-xs text-gray-400 mr-2">{HOTKEYS[i]}</span>
          {opt}
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 4: Run — expect PASS**

```bash
npm run test:run -- src/components/practice/AnswerOptions.test.tsx
```

- [ ] **Step 5: Commit**

```bash
git add src/components/practice/AnswerOptions.tsx src/components/practice/AnswerOptions.test.tsx
git commit -m "feat: add AnswerOptions 2x2 grid with hotkey labels and result colors"
```

---

## Task 10: Remaining UI Components

**Files:**
- Create: `src/components/practice/CountdownBar.tsx`
- Create: `src/components/practice/QuestionCard.tsx`
- Create: `src/components/layout/Header.tsx`
- Create: `src/components/layout/Sidebar.tsx`
- Create: `src/components/layout/BottomTabs.tsx`
- Create: `src/components/stats/HeatmapView.tsx`

- [ ] **Step 1: Create CountdownBar.tsx**

```tsx
interface Props { progress: number; active: boolean }

export function CountdownBar({ progress, active }: Props) {
  if (!active) return null
  const hue = Math.round(progress * 120)
  return (
    <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-none"
        style={{ width: `${progress * 100}%`, backgroundColor: `hsl(${hue},80%,50%)` }}
      />
    </div>
  )
}
```

- [ ] **Step 2: Create QuestionCard.tsx**

```tsx
import type { Question } from '../../types'

export function QuestionCard({ question }: { question: Question }) {
  return (
    <div className="w-full text-center py-4 px-2">
      <div className="text-xs text-gray-500 mb-2 uppercase tracking-widest">第 {question.level} 关</div>
      <p className="text-2xl md:text-3xl font-bold text-white leading-snug">{question.prompt}</p>
    </div>
  )
}
```

- [ ] **Step 3: Create Header.tsx**

```tsx
import type { LevelNumber } from '../../types'
import { calculateAccuracy } from '../../services/progressService'

interface Props {
  currentLevel: LevelNumber
  streak: number
  recentResults: boolean[]
  pressureMode: boolean
  onTogglePressure: () => void
}

export function Header({ currentLevel, streak, recentResults, pressureMode, onTogglePressure }: Props) {
  return (
    <header className="flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-700 shrink-0">
      <div className="flex items-center gap-4">
        <span className="text-sm font-semibold text-blue-400">第 {currentLevel} 关</span>
        <span className="text-sm text-yellow-400">🔥 {streak}</span>
        <span className="text-sm text-green-400">{calculateAccuracy(recentResults)}%</span>
      </div>
      <button
        onClick={onTogglePressure}
        className={`text-xs px-3 py-1 rounded-full border transition-all ${pressureMode ? 'border-red-500 text-red-400 bg-red-950' : 'border-gray-600 text-gray-400 hover:border-gray-400'}`}
      >
        压力 {pressureMode ? '开' : '关'}
      </button>
    </header>
  )
}
```

- [ ] **Step 4: Create Sidebar.tsx**

```tsx
import type { LevelNumber, LevelStat } from '../../types'
import { calculateAccuracy } from '../../services/progressService'

const LABELS: Record<LevelNumber, string> = {
  1: '① 调性识别', 2: '② V级导音', 3: '③ 声部连接', 4: '④ 五度圈冲刺',
}

interface Props {
  currentLevel: LevelNumber
  unlockedLevels: LevelNumber[]
  levelStats: Record<LevelNumber, LevelStat>
  onSelectLevel: (l: LevelNumber) => void
  onShowStats: () => void
}

export function Sidebar({ currentLevel, unlockedLevels, levelStats, onSelectLevel, onShowStats }: Props) {
  return (
    <aside className="w-44 shrink-0 flex flex-col py-4 gap-1 border-r border-gray-700 bg-gray-900">
      {([1, 2, 3, 4] as LevelNumber[]).map(level => {
        const unlocked = unlockedLevels.includes(level)
        const active = level === currentLevel
        return (
          <button
            key={level}
            disabled={!unlocked}
            onClick={() => unlocked && onSelectLevel(level)}
            className={`mx-2 px-3 py-2 rounded-lg text-left text-sm transition-all
              ${active ? 'bg-blue-700 text-white' : ''}
              ${!active && unlocked ? 'text-gray-300 hover:bg-gray-800' : ''}
              ${!unlocked ? 'text-gray-600 cursor-not-allowed' : ''}`}
          >
            <div>{LABELS[level]}</div>
            <div className="text-xs text-gray-400 mt-0.5">
              {unlocked ? `${calculateAccuracy(levelStats[level].recentResults)}%` : '🔒'}
            </div>
          </button>
        )
      })}
      <div className="mt-auto mx-2">
        <button onClick={onShowStats} className="w-full px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-gray-800 text-left">
          📊 统计
        </button>
      </div>
    </aside>
  )
}
```

- [ ] **Step 5: Create BottomTabs.tsx**

```tsx
import type { LevelNumber, AppView } from '../../types'

interface Props {
  currentLevel: LevelNumber
  unlockedLevels: LevelNumber[]
  view: AppView
  onSelectLevel: (l: LevelNumber) => void
  onShowStats: () => void
}

export function BottomTabs({ currentLevel, unlockedLevels, view, onSelectLevel, onShowStats }: Props) {
  return (
    <nav className="flex items-center border-t border-gray-700 bg-gray-900 shrink-0">
      {([1, 2, 3, 4] as LevelNumber[]).map(level => {
        const unlocked = unlockedLevels.includes(level)
        const active = level === currentLevel && view === 'practice'
        return (
          <button
            key={level}
            disabled={!unlocked}
            onClick={() => unlocked && onSelectLevel(level)}
            className={`flex-1 py-3 text-center text-sm font-medium transition-all
              ${active ? 'text-blue-400 border-t-2 border-blue-400' : ''}
              ${!active && unlocked ? 'text-gray-400' : ''}
              ${!unlocked ? 'text-gray-700' : ''}`}
          >
            {level}{!unlocked && ' 🔒'}
          </button>
        )
      })}
      <button
        onClick={onShowStats}
        className={`flex-1 py-3 text-center text-sm transition-all ${view === 'stats' ? 'text-blue-400 border-t-2 border-blue-400' : 'text-gray-400'}`}
      >
        📊
      </button>
    </nav>
  )
}
```

- [ ] **Step 6: Create HeatmapView.tsx**

```tsx
import { ALL_KEYS } from '../../data/musicTheory'
import { getAllKeyStats, getKeyAccuracy } from '../../services/statsService'

function colorClass(acc: number, attempts: number): string {
  if (attempts === 0) return 'bg-gray-700 text-gray-500'
  if (acc >= 80) return 'bg-green-800 text-green-300'
  if (acc >= 60) return 'bg-yellow-800 text-yellow-300'
  return 'bg-red-900 text-red-300'
}

export function HeatmapView() {
  const stats = getAllKeyStats()
  return (
    <div className="flex-1 overflow-auto p-6">
      <h2 className="text-xl font-bold mb-4 text-white">各调正确率</h2>
      <div className="grid grid-cols-4 gap-3">
        {ALL_KEYS.map(key => {
          const s = stats[key]
          const acc = getKeyAccuracy(key)
          return (
            <div key={key} className={`${colorClass(acc, s.attempts)} rounded-xl p-4 text-center`}>
              <div className="font-bold text-lg">{key}</div>
              <div className="text-sm">{s.attempts > 0 ? `${acc}%` : '—'}</div>
              <div className="text-xs opacity-60">{s.attempts} 题</div>
            </div>
          )
        })}
      </div>
      <div className="mt-6 flex gap-4 text-xs text-gray-500">
        <span><span className="inline-block w-3 h-3 rounded bg-green-800 mr-1"/>≥80%</span>
        <span><span className="inline-block w-3 h-3 rounded bg-yellow-800 mr-1"/>60-79%</span>
        <span><span className="inline-block w-3 h-3 rounded bg-red-900 mr-1"/>&lt;60%</span>
        <span><span className="inline-block w-3 h-3 rounded bg-gray-700 mr-1"/>未练习</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 7: Commit**

```bash
git add src/components/ && git commit -m "feat: add CountdownBar, QuestionCard, Header, Sidebar, BottomTabs, HeatmapView"
```

---

## Task 11: PracticeScreen — Game Loop

**Files:**
- Create: `src/components/screens/PracticeScreen.tsx`

- [ ] **Step 1: Implement PracticeScreen.tsx**

Create `src/components/screens/PracticeScreen.tsx`:
```tsx
import { useEffect, useState, useCallback } from 'react'
import { useApp } from '../../context/AppContext'
import { useTimer } from '../../hooks/useTimer'
import { QuestionCard } from '../practice/QuestionCard'
import { AnswerOptions } from '../practice/AnswerOptions'
import { KeyboardVisual } from '../practice/KeyboardVisual'
import { CountdownBar } from '../practice/CountdownBar'

const LEVEL_TIME_MS: Record<number, number> = { 1: 3000, 2: 3000, 3: 4000, 4: 2000 }
const FEEDBACK_MS = 1200

export function PracticeScreen() {
  const { state, dispatch, submitAnswer } = useApp()
  const { currentQuestion, progress } = state
  const [selected, setSelected] = useState<number | null>(null)
  const [timerActive, setTimerActive] = useState(false)

  const level = progress.currentLevel
  const durationMs = LEVEL_TIME_MS[level] ?? 3000

  const handleExpire = useCallback(() => {
    if (state.showFeedback) return
    submitAnswer(-1)
    setTimerActive(false)
  }, [state.showFeedback, submitAnswer])

  const { progress: timerProgress } = useTimer({
    durationMs,
    onExpire: handleExpire,
    active: timerActive && progress.pressureMode && !state.showFeedback,
  })

  useEffect(() => {
    if (currentQuestion) {
      setSelected(null)
      setTimerActive(true)
    }
  }, [currentQuestion?.id])

  useEffect(() => {
    if (!state.showFeedback) return
    setTimerActive(false)
    const t = setTimeout(() => dispatch({ type: 'NEXT_QUESTION' }), FEEDBACK_MS)
    return () => clearTimeout(t)
  }, [state.showFeedback, dispatch])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (state.showFeedback || !currentQuestion) return
      const idx = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase())
      if (idx >= 0 && idx < currentQuestion.options.length) {
        setSelected(idx)
        submitAnswer(idx)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state.showFeedback, currentQuestion, submitAnswer])

  const bgHue = Math.round(timerProgress * 120)
  const bgStyle = progress.pressureMode && timerActive
    ? { backgroundColor: `hsl(${bgHue},25%,7%)` }
    : {}

  if (!currentQuestion) {
    return <div className="flex-1 flex items-center justify-center text-gray-500">加载中...</div>
  }

  const stat = progress.levelStats[level]

  return (
    <main
      className="flex-1 flex flex-col items-center justify-between p-4 gap-4 overflow-auto transition-colors duration-150"
      style={bgStyle}
    >
      <QuestionCard question={currentQuestion} />

      <AnswerOptions
        options={currentQuestion.options}
        onSelect={(i) => { setSelected(i); submitAnswer(i) }}
        selected={selected}
        correctIndex={currentQuestion.correctIndex}
        showResult={state.showFeedback}
      />

      {state.showFeedback && (
        <p className={`text-sm font-semibold ${state.lastAnswerCorrect ? 'text-green-400' : 'text-red-400'}`}>
          {state.lastAnswerCorrect
            ? `✓ 正确！连击 ${stat.streak}`
            : `✗ 正确答案：${currentQuestion.options[currentQuestion.correctIndex]}`}
        </p>
      )}

      <KeyboardVisual
        highlightedKeys={state.showFeedback ? currentQuestion.highlightedKeys : []}
        onKeyClick={undefined}
      />

      <CountdownBar progress={timerProgress} active={progress.pressureMode && timerActive && !state.showFeedback} />
    </main>
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/components/screens/ && git commit -m "feat: add PracticeScreen with game loop, hotkeys, and pressure mode"
```

---

## Task 12: Wire App.tsx

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/main.tsx`

- [ ] **Step 1: Update main.tsx**

Replace `src/main.tsx`:
```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode><App /></StrictMode>
)
```

- [ ] **Step 2: Replace App.tsx**

```tsx
import { AppProvider, useApp } from './context/AppContext'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import { BottomTabs } from './components/layout/BottomTabs'
import { PracticeScreen } from './components/screens/PracticeScreen'
import { HeatmapView } from './components/stats/HeatmapView'
import type { LevelNumber } from './types'

function AppShell() {
  const { state, dispatch } = useApp()
  const { progress, view } = state
  const stat = progress.levelStats[progress.currentLevel]

  function selectLevel(level: LevelNumber) {
    dispatch({ type: 'SET_LEVEL', level })
    dispatch({ type: 'SET_VIEW', view: 'practice' })
  }

  return (
    <div className="flex flex-col h-screen bg-gray-900 overflow-hidden">
      <Header
        currentLevel={progress.currentLevel}
        streak={stat.streak}
        recentResults={stat.recentResults}
        pressureMode={progress.pressureMode}
        onTogglePressure={() => dispatch({ type: 'TOGGLE_PRESSURE_MODE' })}
      />

      <div className="flex flex-1 overflow-hidden">
        <div className="hidden md:flex">
          <Sidebar
            currentLevel={progress.currentLevel}
            unlockedLevels={progress.unlockedLevels}
            levelStats={progress.levelStats}
            onSelectLevel={selectLevel}
            onShowStats={() => dispatch({ type: 'SET_VIEW', view: 'stats' })}
          />
        </div>
        {view === 'practice' ? <PracticeScreen /> : <HeatmapView />}
      </div>

      <div className="md:hidden">
        <BottomTabs
          currentLevel={progress.currentLevel}
          unlockedLevels={progress.unlockedLevels}
          view={view}
          onSelectLevel={selectLevel}
          onShowStats={() => dispatch({ type: 'SET_VIEW', view: 'stats' })}
        />
      </div>
    </div>
  )
}

export default function App() {
  return <AppProvider><AppShell /></AppProvider>
}
```

- [ ] **Step 3: Run all tests**

```bash
npm run test:run
```

Expected: All tests pass.

- [ ] **Step 4: Run dev server and manually verify**

```bash
npm run dev
```

Open http://localhost:5173 and check:
- Dark background, header shows "第 1 关 / 🔥 0 / 0%"
- Question prompt renders in large text
- Four answer buttons in 2×2 grid with A/B/C/D labels
- Keyboard visual at bottom
- Sidebar on desktop; bottom tabs on mobile (resize window)
- Press A/B/C/D to answer; get green/red feedback, then next question auto-loads
- Toggle pressure mode in header: background shifts green→red, countdown bar appears
- After 20 attempts with ≥80% accuracy, level 2 unlocks in sidebar/tabs
- Stats view shows 12-key heatmap

- [ ] **Step 5: Commit**

```bash
git add src/App.tsx src/main.tsx && git commit -m "feat: wire all components in App shell"
```

---

## Task 13: Production Build

- [ ] **Step 1: Build**

```bash
npm run build
```

Expected: `dist/` folder created, zero errors.

- [ ] **Step 2: Preview**

```bash
npm run preview
```

Open http://localhost:4173 and repeat the manual verification from Task 12 Step 4.

- [ ] **Step 3: Final commit**

```bash
git add -A && git commit -m "feat: Jazz II-V-I Brain Trainer v1.0 complete"
```
