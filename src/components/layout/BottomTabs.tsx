import type { LevelNumber, AppView } from '../../types'

interface Props {
  currentLevel: LevelNumber
  unlockedLevels: LevelNumber[]
  view: AppView
  onSelectLevel: (l: LevelNumber) => void
  onShowStats: () => void
}

export function BottomTabs({ currentLevel, unlockedLevels, view, onSelectLevel, onShowStats }: Props) {
  return (
    <nav className="flex items-center border-t border-gray-700 bg-gray-900 shrink-0">
      {([1, 2, 3, 4] as LevelNumber[]).map(level => {
        const unlocked = import.meta.env.DEV || unlockedLevels.includes(level)
        const active = level === currentLevel && view === 'practice'
        return (
          <button
            key={level}
            disabled={!unlocked}
            onClick={() => unlocked && onSelectLevel(level)}
            className={`flex-1 py-3 text-center text-sm font-medium transition-all
              ${active ? 'text-blue-400 border-t-2 border-blue-400' : ''}
              ${!active && unlocked ? 'text-gray-400' : ''}
              ${!unlocked ? 'text-gray-700' : ''}`}
          >
            {level}{!unlocked && ' 🔒'}
          </button>
        )
      })}
      <button
        onClick={onShowStats}
        className={`flex-1 py-3 text-center text-sm transition-all ${view === 'stats' ? 'text-blue-400 border-t-2 border-blue-400' : 'text-gray-400'}`}
      >
        📊
      </button>
    </nav>
  )
}
