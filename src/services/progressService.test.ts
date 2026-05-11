import { describe, it, expect, beforeEach } from 'vitest'
import { getProgress, saveProgress, getDefaultProgress, recordAnswer, calculateAccuracy } from './progressService'

beforeEach(() => { localStorage.clear() })

describe('getProgress', () => {
  it('returns default when nothing stored', () => {
    const p = getProgress()
    expect(p.userId).toBe('local')
    expect(p.streak).toBe(0)
    expect(p.recentResults).toEqual([])
  })

  it('returns stored progress after save', () => {
    const p = getDefaultProgress()
    saveProgress({ ...p, streak: 5 })
    expect(getProgress().streak).toBe(5)
  })
})

describe('calculateAccuracy', () => {
  it('returns 0 for empty', () => { expect(calculateAccuracy([])).toBe(0) })
  it('returns 100 for all correct', () => { expect(calculateAccuracy([true, true])).toBe(100) })
  it('returns 80 for 4/5', () => { expect(calculateAccuracy([true, true, true, true, false])).toBe(80) })
})

describe('recordAnswer', () => {
  it('increments streak on correct', () => {
    const p = getDefaultProgress()
    expect(recordAnswer(p, true).streak).toBe(1)
  })

  it('resets streak on wrong', () => {
    let p = getDefaultProgress()
    p = recordAnswer(p, true)
    expect(recordAnswer(p, false).streak).toBe(0)
  })

  it('appends to recentResults', () => {
    let p = getDefaultProgress()
    p = recordAnswer(p, true)
    p = recordAnswer(p, false)
    expect(p.recentResults).toEqual([true, false])
  })

  it('caps recentResults at 20', () => {
    let p = getDefaultProgress()
    for (let i = 0; i < 25; i++) p = recordAnswer(p, true)
    expect(p.recentResults).toHaveLength(20)
  })
})
