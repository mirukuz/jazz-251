import { createContext, useContext, useReducer, ReactNode } from 'react'
import type { UserProgress, LevelNumber, AppView, Question } from '../types'
import { getProgress, saveProgress, recordAnswer } from '../services/progressService'
import { recordKeyAnswer } from '../services/statsService'
import { generateQuestion } from '../services/questionService'

interface AppState {
  progress: UserProgress
  currentQuestion: Question | null
  view: AppView
  lastAnswerCorrect: boolean | null
  showFeedback: boolean
}

type AppAction =
  | { type: 'LOAD_PROGRESS'; progress: UserProgress }
  | { type: 'UPDATE_PROGRESS'; progress: UserProgress }
  | { type: 'SET_VIEW'; view: AppView }
  | { type: 'SET_LEVEL'; level: LevelNumber }
  | { type: 'NEXT_QUESTION' }
  | { type: 'ANSWER'; correct: boolean }
  | { type: 'TOGGLE_PRESSURE_MODE' }

function nextQ(level: LevelNumber): Question { return generateQuestion(level) }

function reducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'LOAD_PROGRESS':
      // used only on mount — generates first question
      return { ...state, progress: action.progress, currentQuestion: nextQ(action.progress.currentLevel) }
    case 'UPDATE_PROGRESS':
      // used after answering — updates stats without changing the current question
      return { ...state, progress: action.progress }
    case 'SET_VIEW':
      return { ...state, view: action.view }
    case 'SET_LEVEL': {
      const updated = { ...state.progress, currentLevel: action.level }
      saveProgress(updated)
      return { ...state, progress: updated, currentQuestion: nextQ(action.level), showFeedback: false, lastAnswerCorrect: null }
    }
    case 'NEXT_QUESTION':
      return { ...state, currentQuestion: nextQ(state.progress.currentLevel), showFeedback: false, lastAnswerCorrect: null }
    case 'ANSWER':
      return { ...state, lastAnswerCorrect: action.correct, showFeedback: true }
    case 'TOGGLE_PRESSURE_MODE': {
      const updated = { ...state.progress, pressureMode: !state.progress.pressureMode }
      saveProgress(updated)
      return { ...state, progress: updated }
    }
    default:
      return state
  }
}

interface AppContextValue {
  state: AppState
  dispatch: React.Dispatch<AppAction>
  submitAnswer: (index: number) => void
}

const AppContext = createContext<AppContextValue | null>(null)

function initialState(): AppState {
  const progress = getProgress()
  return {
    progress,
    currentQuestion: generateQuestion(progress.currentLevel),
    view: 'practice',
    lastAnswerCorrect: null,
    showFeedback: false,
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, initialState)

  function submitAnswer(index: number) {
    const { currentQuestion, progress } = state
    if (!currentQuestion || state.showFeedback) return
    const correct = index === currentQuestion.correctIndex
    recordKeyAnswer(currentQuestion.key, correct)
    const updated = recordAnswer(progress, progress.currentLevel, correct)
    // UPDATE_PROGRESS updates stats without touching currentQuestion
    // ANSWER shows the feedback overlay — question stays visible during feedback delay
    dispatch({ type: 'UPDATE_PROGRESS', progress: updated })
    dispatch({ type: 'ANSWER', correct })
  }

  return (
    <AppContext.Provider value={{ state, dispatch, submitAnswer }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used inside AppProvider')
  return ctx
}
