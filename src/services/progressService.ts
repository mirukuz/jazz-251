import type { UserProgress, LevelNumber, LevelStat } from '../types'

const STORAGE_KEY = 'jazz_trainer_progress'

function emptyLevelStat(): LevelStat {
  return { totalAttempts: 0, correct: 0, streak: 0, recentResults: [] }
}

export function getDefaultProgress(): UserProgress {
  return {
    userId: 'local',
    currentLevel: 1,
    unlockedLevels: [1],
    levelStats: { 1: emptyLevelStat(), 2: emptyLevelStat(), 3: emptyLevelStat(), 4: emptyLevelStat() },
    pressureMode: false,
  }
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

export function shouldUnlockNextLevel(recentResults: boolean[]): boolean {
  if (recentResults.length < 10) return false
  return calculateAccuracy(recentResults) >= 80
}

export function recordAnswer(progress: UserProgress, level: LevelNumber, correct: boolean): UserProgress {
  const stat = progress.levelStats[level]
  const recentResults = [...stat.recentResults, correct].slice(-20)
  const newStat: LevelStat = {
    totalAttempts: stat.totalAttempts + 1,
    correct: stat.correct + (correct ? 1 : 0),
    streak: correct ? stat.streak + 1 : 0,
    recentResults,
  }
  const updated: UserProgress = {
    ...progress,
    levelStats: { ...progress.levelStats, [level]: newStat },
  }
  if (shouldUnlockNextLevel(recentResults) && level < 4) {
    const next = (level + 1) as LevelNumber
    if (!updated.unlockedLevels.includes(next)) {
      updated.unlockedLevels = [...updated.unlockedLevels, next]
    }
  }
  saveProgress(updated)
  return updated
}
