export type KeyName = 'C' | 'Db' | 'D' | 'Eb' | 'E' | 'F' | 'F#' | 'G' | 'Ab' | 'A' | 'Bb' | 'B'
export type QuestionType = 'key-id' | 'scale' | 'ii-v-i'
export type DistractorType = 'scale-degree' | 'key-signature'
export type AppView = 'practice' | 'stats'

export interface Question {
  id: string
  type: QuestionType
  key: KeyName
  prompt: string
  options: string[]
  correctIndex: number
  distractorTypes: DistractorType[]
  highlightedKeys: string[]
}

export interface UserProgress {
  userId: string
  streak: number
  recentResults: boolean[]
  pressureMode: boolean
}
