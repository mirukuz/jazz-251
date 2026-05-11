import { useEffect, useState, useCallback } from 'react'
import { useApp } from '../../context/AppContext'
import { useTimer } from '../../hooks/useTimer'
import { QuestionCard } from '../practice/QuestionCard'
import { AnswerOptions } from '../practice/AnswerOptions'
import { KeyboardVisual } from '../practice/KeyboardVisual'
import { CountdownBar } from '../practice/CountdownBar'

const TIMER_MS = 3000
const FEEDBACK_MS = 1200

export function PracticeScreen() {
  const { state, dispatch, submitAnswer } = useApp()
  const { currentQuestion, progress } = state
  const [selected, setSelected] = useState<number | null>(null)
  const [timerActive, setTimerActive] = useState(false)
  const [kbHighlights, setKbHighlights] = useState<string[]>([])

  const durationMs = TIMER_MS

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

  const next = () => dispatch({ type: 'NEXT_QUESTION' })

  useEffect(() => {
    if (!state.showFeedback) {
      setKbHighlights([])
      return
    }
    setKbHighlights(currentQuestion?.highlightedKeys ?? [])
    setTimerActive(false)
  }, [state.showFeedback])

  // Space / Enter advances to next question while feedback is showing
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (!state.showFeedback) return
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); next() }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state.showFeedback])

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
        <div className="flex flex-col items-center gap-3 w-full">
          <p className={`text-sm font-semibold ${state.lastAnswerCorrect ? 'text-green-400' : 'text-red-400'}`}>
            {state.lastAnswerCorrect
              ? `✓ 正确！连击 ${progress.streak}`
              : `✗ 正确答案：${currentQuestion.options[currentQuestion.correctIndex]}`}
          </p>
          <button
            onClick={next}
            className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:scale-95 text-white text-sm font-semibold transition-all"
          >
            下一题 <span className="text-xs opacity-60 ml-1">Space</span>
          </button>
        </div>
      )}

      <KeyboardVisual
        highlightedKeys={kbHighlights}
        onKeyClick={undefined}
      />

      <CountdownBar progress={timerProgress} active={progress.pressureMode && timerActive && !state.showFeedback} />
    </main>
  )
}
