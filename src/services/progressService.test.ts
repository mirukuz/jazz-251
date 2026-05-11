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
