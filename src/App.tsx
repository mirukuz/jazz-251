import { AppProvider, useApp } from './context/AppContext'
import { Header } from './components/layout/Header'
import { Sidebar } from './components/layout/Sidebar'
import { BottomTabs } from './components/layout/BottomTabs'
import { PracticeScreen } from './components/screens/PracticeScreen'
import { HeatmapView } from './components/stats/HeatmapView'
import type { LevelNumber } from './types'

function AppShell() {
  const { state, dispatch } = useApp()
  const { progress, view } = state
  const stat = progress.levelStats[progress.currentLevel]

  function selectLevel(level: LevelNumber) {
    dispatch({ type: 'SET_LEVEL', level })
    dispatch({ type: 'SET_VIEW', view: 'practice' })
  }

  return (
    <div className="flex flex-col h-screen bg-gray-900 overflow-hidden">
      <Header
        currentLevel={progress.currentLevel}
        streak={stat.streak}
        recentResults={stat.recentResults}
        pressureMode={progress.pressureMode}
        onTogglePressure={() => dispatch({ type: 'TOGGLE_PRESSURE_MODE' })}
      />

      <div className="flex flex-1 overflow-hidden">
        <div className="hidden md:flex">
          <Sidebar
            currentLevel={progress.currentLevel}
            unlockedLevels={progress.unlockedLevels}
            levelStats={progress.levelStats}
            onSelectLevel={selectLevel}
            onShowStats={() => dispatch({ type: 'SET_VIEW', view: 'stats' })}
          />
        </div>
        {view === 'practice' ? <PracticeScreen /> : <HeatmapView />}
      </div>

      <div className="md:hidden">
        <BottomTabs
          currentLevel={progress.currentLevel}
          unlockedLevels={progress.unlockedLevels}
          view={view}
          onSelectLevel={selectLevel}
          onShowStats={() => dispatch({ type: 'SET_VIEW', view: 'stats' })}
        />
      </div>
    </div>
  )
}

export default function App() {
  return <AppProvider><AppShell /></AppProvider>
}
