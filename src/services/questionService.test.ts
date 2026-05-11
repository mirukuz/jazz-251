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

  it('correct option is the key name', () => {
    const q = generateQuestion(1)
    expect(q.options[q.correctIndex]).toBe(q.key)
  })

  it('prompt asks about the V chord', () => {
    const q = generateQuestion(1)
    expect(q.prompt).toContain(KEY_INFO[q.key].V)
    expect(q.prompt).toContain('V 级')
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

describe('Level 2 questions (scale tones)', () => {
  it('has 4 options', () => {
    expect(generateQuestion(2).options).toHaveLength(4)
  })

  it('correct option contains 7 comma-separated notes', () => {
    const q = generateQuestion(2)
    const correct = q.options[q.correctIndex]
    expect(correct.split(', ')).toHaveLength(7)
  })

  it('highlights 7 keys after answering', () => {
    expect(generateQuestion(2).highlightedKeys).toHaveLength(7)
  })

  it('generates all three function variants across many calls', () => {
    const prompts = Array.from({ length: 100 }, () => generateQuestion(2).prompt)
    expect(prompts.some(p => p.includes('ii'))).toBe(true)
    expect(prompts.some(p => p.includes('V'))).toBe(true)
    expect(prompts.some(p => p.includes('I 级'))).toBe(true)
  })
})

describe('Level 3 questions (II-V-I sprint)', () => {
  it('has 4 options', () => {
    expect(generateQuestion(3).options).toHaveLength(4)
  })

  it('correct option contains ii, V, and I chord names', () => {
    const q = generateQuestion(3)
    const correct = q.options[q.correctIndex]
    const info = KEY_INFO[q.key]
    expect(correct).toContain(info.ii)
    expect(correct).toContain(info.V)
    expect(correct).toContain(info.I)
  })
})
