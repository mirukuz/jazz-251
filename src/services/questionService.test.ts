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

  it('correct option is always the key name', () => {
    for (let i = 0; i < 30; i++) {
      const q = generateQuestion(1)
      expect(q.options[q.correctIndex]).toBe(q.key)
    }
  })

  it('prompt references the ii, V, or I chord of the key', () => {
    for (let i = 0; i < 30; i++) {
      const q = generateQuestion(1)
      const info = KEY_INFO[q.key]
      const mentionsChord = q.prompt.includes(info.ii) || q.prompt.includes(info.V) || q.prompt.includes(info.I)
      expect(mentionsChord).toBe(true)
    }
  })

  it('generates all three prompt variants across many calls', () => {
    const prompts = Array.from({ length: 100 }, () => generateQuestion(1).prompt)
    const hasIi = prompts.some(p => p.includes('ii'))
    const hasV  = prompts.some(p => p.includes('V'))
    const hasI  = prompts.some(p => p.includes('大调？'))
    expect(hasIi).toBe(true)
    expect(hasV).toBe(true)
    expect(hasI).toBe(true)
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
