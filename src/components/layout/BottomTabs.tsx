import type { AppView } from '../../types'

interface Props {
  view: AppView
  onPractice: () => void
  onShowStats: () => void
}

export function BottomTabs({ view, onPractice, onShowStats }: Props) {
  return (
    <nav className="flex items-center border-t border-gray-700 bg-gray-900 shrink-0">
      <button
        onClick={onPractice}
        className={`flex-1 py-3 text-center text-sm font-medium transition-all
          ${view === 'practice' ? 'text-blue-400 border-t-2 border-blue-400' : 'text-gray-400'}`}
      >
        练习
      </button>
      <button
        onClick={onShowStats}
        className={`flex-1 py-3 text-center text-sm transition-all
          ${view === 'stats' ? 'text-blue-400 border-t-2 border-blue-400' : 'text-gray-400'}`}
      >
        📊 统计
      </button>
    </nav>
  )
}
