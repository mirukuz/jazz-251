import type { KeyName } from '../types'
import { ALL_KEYS } from '../data/musicTheory'

const STORAGE_KEY = 'jazz_trainer_key_stats'

interface KeyStat { key: KeyName; attempts: number; correct: number }
type KeyStats = Record<KeyName, KeyStat>

function initKeyStats(): KeyStats {
  return Object.fromEntries(ALL_KEYS.map(k => [k, { key: k, attempts: 0, correct: 0 }])) as KeyStats
}

function getKeyStats(): KeyStats {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as KeyStats) : initKeyStats()
  } catch {
    return initKeyStats()
  }
}

export function recordKeyAnswer(key: KeyName, correct: boolean): void {
  const stats = getKeyStats()
  stats[key] = { key, attempts: stats[key].attempts + 1, correct: stats[key].correct + (correct ? 1 : 0) }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats))
}

export function getKeyAccuracy(key: KeyName): number {
  const stats = getKeyStats()
  const s = stats[key]
  return s.attempts === 0 ? 0 : Math.round((s.correct / s.attempts) * 100)
}

export function getAllKeyStats(): KeyStats {
  return getKeyStats()
}
