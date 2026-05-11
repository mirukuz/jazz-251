import type { LevelNumber, LevelStat } from '../../types'
import { calculateAccuracy } from '../../services/progressService'

const LABELS: Record<LevelNumber, string> = {
  1: '① 调性识别', 2: '② V级导音', 3: '③ 声部连接', 4: '④ 五度圈冲刺',
}

interface Props {
  currentLevel: LevelNumber
  unlockedLevels: LevelNumber[]
  levelStats: Record<LevelNumber, LevelStat>
  onSelectLevel: (l: LevelNumber) => void
  onShowStats: () => void
}

export function Sidebar({ currentLevel, unlockedLevels, levelStats, onSelectLevel, onShowStats }: Props) {
  return (
    <aside className="w-44 shrink-0 flex flex-col py-4 gap-1 border-r border-gray-700 bg-gray-900">
      {([1, 2, 3, 4] as LevelNumber[]).map(level => {
        const unlocked = import.meta.env.DEV || unlockedLevels.includes(level)
        const active = level === currentLevel
        return (
          <button
            key={level}
            disabled={!unlocked}
            onClick={() => unlocked && onSelectLevel(level)}
            className={`mx-2 px-3 py-2 rounded-lg text-left text-sm transition-all
              ${active ? 'bg-blue-700 text-white' : ''}
              ${!active && unlocked ? 'text-gray-300 hover:bg-gray-800' : ''}
              ${!unlocked ? 'text-gray-600 cursor-not-allowed' : ''}`}
          >
            <div>{LABELS[level]}</div>
            <div className="text-xs text-gray-400 mt-0.5">
              {unlocked ? `${calculateAccuracy(levelStats[level].recentResults)}%` : '🔒'}
            </div>
          </button>
        )
      })}
      <div className="mt-auto mx-2">
        <button onClick={onShowStats} className="w-full px-3 py-2 rounded-lg text-sm text-gray-400 hover:bg-gray-800 text-left">
          📊 统计
        </button>
      </div>
    </aside>
  )
}
