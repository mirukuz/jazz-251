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
  const variant = Math.floor(Math.random() * 3) as 0 | 1 | 2
  const prompts: [string, string[]] [] = [
    [`${info.ii} 是哪个大调的 ii 级？`,  [info.iiRoot]],
    [`${info.V} 是哪个大调的 V 级？`,    [info.vRoot]],
    [`${info.I} 是哪个大调？`,            [key]],
  ]
  const [prompt, highlightedKeys] = prompts[variant]
  return {
    id: crypto.randomUUID(), level: 1, key,
    prompt, options, correctIndex,
    distractorTypes: ['key-signature', 'scale-degree', 'key-signature'],
    highlightedKeys,
  }
}

function level2(key: KeyName): Question {
  const info = KEY_INFO[key]
  const correct = `${info.guideTones[0]} 和 ${info.guideTones[1]}`
  const wrongs = otherKeys(key, 3).map(k => `${KEY_INFO[k].guideTones[0]} 和 ${KEY_INFO[k].guideTones[1]}`)
  const { options, correctIndex } = makeOptions(correct, wrongs)
  return {
    id: crypto.randomUUID(), level: 2, key,
    prompt: `${info.V} 的导音（3音和b7音）是？`,
    options, correctIndex,
    distractorTypes: ['key-signature', 'scale-degree', 'key-signature'],
    highlightedKeys: [...info.guideTones],
  }
}

function level3(key: KeyName): Question {
  const info = KEY_INFO[key]
  const correct = `${info.guideTones[0]} → ${info.iGuideTones[0]}`
  const wrongs = otherKeys(key, 3).map(k => `${KEY_INFO[k].guideTones[0]} → ${KEY_INFO[k].iGuideTones[0]}`)
  const { options, correctIndex } = makeOptions(correct, wrongs)
  return {
    id: crypto.randomUUID(), level: 3, key,
    prompt: `${info.V} → ${info.I}，3音如何解决？`,
    options, correctIndex,
    distractorTypes: ['scale-degree', 'key-signature', 'scale-degree'],
    highlightedKeys: [...info.guideTones, ...info.iGuideTones],
  }
}

function level4(key: KeyName): Question {
  const info = KEY_INFO[key]
  const correct = `${info.ii} → ${info.V} → ${info.I}`
  const wrongs = otherKeys(key, 3).map(k => `${KEY_INFO[k].ii} → ${KEY_INFO[k].V} → ${KEY_INFO[k].I}`)
  const { options, correctIndex } = makeOptions(correct, wrongs)
  return {
    id: crypto.randomUUID(), level: 4, key,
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
    case 4: return level4(key)
  }
}
