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
