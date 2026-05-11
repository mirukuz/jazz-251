export type KeyName = 'C' | 'Db' | 'D' | 'Eb' | 'E' | 'F' | 'F#' | 'G' | 'Ab' | 'A' | 'Bb' | 'B'
export type LevelNumber = 1 | 2 | 3 | 4
export type DistractorType = 'scale-degree' | 'key-signature'
export type AppView = 'practice' | 'stats'

export interface Question {
  id: string
  level: LevelNumber
  key: KeyName
  prompt: string
  options: string[]
  correctIndex: number
  distractorTypes: DistractorType[]
  highlightedKeys: string[]
}

export interface LevelStat {
  totalAttempts: number
  correct: number
  streak: number
  recentResults: boolean[]
}

export interface UserProgress {
  userId: string
  currentLevel: LevelNumber
  unlockedLevels: LevelNumber[]
  levelStats: Record<LevelNumber, LevelStat>
  pressureMode: boolean
}
