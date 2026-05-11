import { useEffect, useState, useCallback } from 'react'
import { useApp } from '../../context/AppContext'
import { useTimer } from '../../hooks/useTimer'
import { QuestionCard } from '../practice/QuestionCard'
import { AnswerOptions } from '../practice/AnswerOptions'
import { KeyboardVisual } from '../practice/KeyboardVisual'
import { CountdownBar } from '../practice/CountdownBar'

const LEVEL_TIME_MS: Record<number, number> = { 1: 3000, 2: 3000, 3: 4000, 4: 2000 }
const FEEDBACK_MS = 1200

export function PracticeScreen() {
  const { state, dispatch, submitAnswer } = useApp()
  const { currentQuestion, progress } = state
  const [selected, setSelected] = useState<number | null>(null)
  const [timerActive, setTimerActive] = useState(false)
  const [kbHighlights, setKbHighlights] = useState<string[]>([])

  const level = progress.currentLevel
  const durationMs = LEVEL_TIME_MS[level] ?? 3000

  const handleExpire = useCallback(() => {
    if (state.showFeedback) return
    submitAnswer(-1)
    setTimerActive(false)
  }, [state.showFeedback, submitAnswer])

  const { progress: timerProgress } = useTimer({
    durationMs,
    onExpire: handleExpire,
    active: timerActive && progress.pressureMode && !state.showFeedback,
  })

  useEffect(() => {
    if (currentQuestion) {
      setSelected(null)
      setTimerActive(true)
    }
  }, [currentQuestion?.id])

  useEffect(() => {
    if (!state.showFeedback) {
      setKbHighlights([])
      return
    }
    // Show highlights immediately when feedback starts
    setKbHighlights(currentQuestion?.highlightedKeys ?? [])
    setTimerActive(false)
    // Clear keyboard highlights 200ms before next question so the fade-out
    // animation finishes before the new question text appears
    const clearT = setTimeout(() => setKbHighlights([]), FEEDBACK_MS - 200)
    const t = setTimeout(() => dispatch({ type: 'NEXT_QUESTION' }), FEEDBACK_MS)
    return () => { clearTimeout(clearT); clearTimeout(t) }
  }, [state.showFeedback, dispatch])

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (state.showFeedback || !currentQuestion) return
      const idx = ['a', 'b', 'c', 'd'].indexOf(e.key.toLowerCase())
      if (idx >= 0 && idx < currentQuestion.options.length) {
        setSelected(idx)
        submitAnswer(idx)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state.showFeedback, currentQuestion, submitAnswer])

  const bgHue = Math.round(timerProgress * 120)
  const bgStyle = progress.pressureMode && timerActive
    ? { backgroundColor: `hsl(${bgHue},25%,7%)` }
    : {}

  if (!currentQuestion) {
    return <div className="flex-1 flex items-center justify-center text-gray-500">加载中...</div>
  }

  const stat = progress.levelStats[level]

  return (
    <main
      className="flex-1 flex flex-col items-center justify-between p-4 gap-4 overflow-auto transition-colors duration-150"
      style={bgStyle}
    >
      <QuestionCard question={currentQuestion} />

      <AnswerOptions
        options={currentQuestion.options}
        onSelect={(i) => { setSelected(i); submitAnswer(i) }}
        selected={selected}
        correctIndex={currentQuestion.correctIndex}
        showResult={state.showFeedback}
      />

      {state.showFeedback && (
        <p className={`text-sm font-semibold ${state.lastAnswerCorrect ? 'text-green-400' : 'text-red-400'}`}>
          {state.lastAnswerCorrect
            ? `✓ 正确！连击 ${stat.streak}`
            : `✗ 正确答案：${currentQuestion.options[currentQuestion.correctIndex]}`}
        </p>
      )}

      <KeyboardVisual
        highlightedKeys={kbHighlights}
        onKeyClick={undefined}
      />

      <CountdownBar progress={timerProgress} active={progress.pressureMode && timerActive && !state.showFeedback} />
    </main>
  )
}
