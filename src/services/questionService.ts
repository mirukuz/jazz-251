import { KEY_INFO, ALL_KEYS } from '../data/musicTheory'
import type { Question, KeyName } from '../types'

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

function keyId(key: KeyName): Question {
  const info = KEY_INFO[key]
  const { options, correctIndex } = makeOptions(key, otherKeys(key, 3))
  return {
    id: crypto.randomUUID(), type: 'key-id', key,
    prompt: `${info.V} 是哪个大调的 V 级？`,
    options, correctIndex,
    distractorTypes: ['key-signature', 'scale-degree', 'key-signature'],
    highlightedKeys: [info.vRoot],
  }
}

const MODE_LABEL = { ii: 'Dorian', V: 'Mixolydian', I: 'Ionian' } as const
type ScaleFn = 'ii' | 'V' | 'I'

function scale(key: KeyName): Question {
  const info = KEY_INFO[key]
  const fn = (['ii', 'V', 'I'] as ScaleFn[])[Math.floor(Math.random() * 3)]
  const scaleKey: 'iiScale' | 'vScale' | 'iScale' =
    fn === 'ii' ? 'iiScale' : fn === 'V' ? 'vScale' : 'iScale'
  const correctNotes = info[scaleKey]
  const correct = correctNotes.join(', ')
  const wrongs = otherKeys(key, 3).map(k => KEY_INFO[k][scaleKey].join(', '))
  const { options, correctIndex } = makeOptions(correct, wrongs)
  return {
    id: crypto.randomUUID(), type: 'scale', key,
    prompt: `${key} 调的 ${fn} 级（${MODE_LABEL[fn]}）有哪些音？`,
    options, correctIndex,
    distractorTypes: ['key-signature', 'key-signature', 'key-signature'],
    highlightedKeys: correctNotes,
  }
}

function iiVI(key: KeyName): Question {
  const info = KEY_INFO[key]
  const correct = `${info.ii} → ${info.V} → ${info.I}`
  const wrongs = otherKeys(key, 3).map(k => `${KEY_INFO[k].ii} → ${KEY_INFO[k].V} → ${KEY_INFO[k].I}`)
  const { options, correctIndex } = makeOptions(correct, wrongs)
  return {
    id: crypto.randomUUID(), type: 'ii-v-i', key,
    prompt: `${key} 大调的 II-V-I 进行是？`,
    options, correctIndex,
    distractorTypes: ['key-signature', 'scale-degree', 'key-signature'],
    highlightedKeys: [info.iiRoot, info.vRoot, key],
  }
}

const GENERATORS = [keyId, scale, iiVI]

export function generateRandomQuestion(): Question {
  const key = randomKey()
  return GENERATORS[Math.floor(Math.random() * GENERATORS.length)](key)
}
