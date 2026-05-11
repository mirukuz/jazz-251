import { describe, it, expect } from 'vitest'
import type { UserProgress } from './index'

describe('UserProgress shape', () => {
  it('accepts a valid progress object', () => {
    const p: UserProgress = {
      userId: 'local',
      streak: 0,
      recentResults: [],
      pressureMode: false,
    }
    expect(p.userId).toBe('local')
    expect(p.streak).toBe(0)
    expect(p.pressureMode).toBe(false)
  })
})
