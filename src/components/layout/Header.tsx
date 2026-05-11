import type { LevelNumber } from '../../types'
import { calculateAccuracy } from '../../services/progressService'

interface Props {
  currentLevel: LevelNumber
  streak: number
  recentResults: boolean[]
  pressureMode: boolean
  onTogglePressure: () => void
}

export function Header({ currentLevel, streak, recentResults, pressureMode, onTogglePressure }: Props) {
  return (
    <header className="flex items-center justify-between px-4 py-3 bg-gray-900 border-b border-gray-700 shrink-0">
      <div className="flex items-center gap-4">
        <span className="text-sm font-semibold text-blue-400">第 {currentLevel} 关</span>
        <span className="text-sm text-yellow-400">🔥 {streak}</span>
        <span className="text-sm text-green-400">{calculateAccuracy(recentResults)}%</span>
      </div>
      <button
        onClick={onTogglePressure}
        className={`text-xs px-3 py-1 rounded-full border transition-all ${pressureMode ? 'border-red-500 text-red-400 bg-red-950' : 'border-gray-600 text-gray-400 hover:border-gray-400'}`}
      >
        压力 {pressureMode ? '开' : '关'}
      </button>
    </header>
  )
}
