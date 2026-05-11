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
    prompt: `${info.V} 是哪个大调的 V 级？`,
    options, correctIndex,
    distractorTypes: ['key-signature', 'scale-degree', 'key-signature'],
    highlightedKeys: [info.vRoot],
  }
}

const MODE_LABEL = { ii: 'Dorian', V: 'Mixolydian', I: 'Ionian' } as const
type ScaleFn = 'ii' | 'V' | 'I'

function level2(key: KeyName): Question {
  const info = KEY_INFO[key]
  const fn = (['ii', 'V', 'I'] as ScaleFn[])[Math.floor(Math.random() * 3)]
  const scaleKey: 'iiScale' | 'vScale' | 'iScale' =
    fn === 'ii' ? 'iiScale' : fn === 'V' ? 'vScale' : 'iScale'
  const correctNotes = info[scaleKey]
  const correct = correctNotes.join(', ')
  const wrongs = otherKeys(key, 3).map(k => KEY_INFO[k][scaleKey].join(', '))
  const { options, correctIndex } = makeOptions(correct, wrongs)
  return {
    id: crypto.randomUUID(), level: 2, key,
    prompt: `${key} 调的 ${fn} 级（${MODE_LABEL[fn]}）有哪些音？`,
    options, correctIndex,
    distractorTypes: ['key-signature', 'key-signature', 'key-signature'],
    highlightedKeys: correctNotes,
  }
}

function level3(key: KeyName): Question {
  const info = KEY_INFO[key]
  const correct = `${info.ii} → ${info.V} → ${info.I}`
  const wrongs = otherKeys(key, 3).map(k => `${KEY_INFO[k].ii} → ${KEY_INFO[k].V} → ${KEY_INFO[k].I}`)
  const { options, correctIndex } = makeOptions(correct, wrongs)
  return {
    id: crypto.randomUUID(), level: 3, key,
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
  }
}
