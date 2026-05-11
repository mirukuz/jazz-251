import type { UserProgress } from '../types'

const STORAGE_KEY = 'jazz_trainer_progress'

export function getDefaultProgress(): UserProgress {
  return { userId: 'local', streak: 0, recentResults: [], pressureMode: false }
}

export function getProgress(): UserProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as UserProgress) : getDefaultProgress()
  } catch {
    return getDefaultProgress()
  }
}

export function saveProgress(progress: UserProgress): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
}

export function calculateAccuracy(results: boolean[]): number {
  if (results.length === 0) return 0
  return Math.round((results.filter(Boolean).length / results.length) * 100)
}

export function recordAnswer(progress: UserProgress, correct: boolean): UserProgress {
  const recentResults = [...progress.recentResults, correct].slice(-20)
  const updated: UserProgress = {
    ...progress,
    streak: correct ? progress.streak + 1 : 0,
    recentResults,
  }
  saveProgress(updated)
  return updated
}
