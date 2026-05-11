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
