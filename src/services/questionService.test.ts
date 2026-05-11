import { describe, it, expect } from 'vitest'
import { generateRandomQuestion, shuffle } from './questionService'
import { KEY_INFO } from '../data/musicTheory'

describe('shuffle', () => {
  it('preserves all elements', () => {
    const arr = [1, 2, 3, 4, 5]
    expect(shuffle([...arr]).sort()).toEqual(arr.sort())
  })
})

describe('generateRandomQuestion', () => {
  it('always has 4 options', () => {
    for (let i = 0; i < 20; i++) {
      expect(generateRandomQuestion().options).toHaveLength(4)
    }
  })

  it('correct option matches expected answer for key-id type', () => {
    for (let i = 0; i < 50; i++) {
      const q = generateRandomQuestion()
      if (q.type !== 'key-id') continue
      expect(q.options[q.correctIndex]).toBe(q.key)
      expect(q.prompt).toContain(KEY_INFO[q.key].V)
    }
  })

  it('correct option has 7 notes for scale type', () => {
    for (let i = 0; i < 50; i++) {
      const q = generateRandomQuestion()
      if (q.type !== 'scale') continue
      expect(q.options[q.correctIndex].split(', ')).toHaveLength(7)
      expect(q.highlightedKeys).toHaveLength(7)
    }
  })

  it('correct option contains ii, V, I chords for ii-v-i type', () => {
    for (let i = 0; i < 50; i++) {
      const q = generateRandomQuestion()
      if (q.type !== 'ii-v-i') continue
      const correct = q.options[q.correctIndex]
      const info = KEY_INFO[q.key]
      expect(correct).toContain(info.ii)
      expect(correct).toContain(info.V)
      expect(correct).toContain(info.I)
    }
  })

  it('generates all three question types across 100 calls', () => {
    const types = new Set(Array.from({ length: 100 }, () => generateRandomQuestion().type))
    expect(types.has('key-id')).toBe(true)
    expect(types.has('scale')).toBe(true)
    expect(types.has('ii-v-i')).toBe(true)
  })

  it('generates variety of keys', () => {
    const keys = new Set(Array.from({ length: 50 }, () => generateRandomQuestion().key))
    expect(keys.size).toBeGreaterThan(4)
  })
})
