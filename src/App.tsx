import { AppProvider, useApp } from './context/AppContext'
import { Header } from './components/layout/Header'
import { BottomTabs } from './components/layout/BottomTabs'
import { PracticeScreen } from './components/screens/PracticeScreen'
import { HeatmapView } from './components/stats/HeatmapView'

function AppShell() {
  const { state, dispatch } = useApp()
  const { progress, view } = state

  return (
    <div className="flex flex-col h-screen bg-gray-900 overflow-hidden">
      <Header
        streak={progress.streak}
        recentResults={progress.recentResults}
        pressureMode={progress.pressureMode}
        onTogglePressure={() => dispatch({ type: 'TOGGLE_PRESSURE_MODE' })}
      />

      <div className="flex-1 overflow-hidden">
        {view === 'practice' ? <PracticeScreen /> : <HeatmapView />}
      </div>

      <BottomTabs
        view={view}
        onPractice={() => dispatch({ type: 'SET_VIEW', view: 'practice' })}
        onShowStats={() => dispatch({ type: 'SET_VIEW', view: 'stats' })}
      />
    </div>
  )
}

export default function App() {
  return <AppProvider><AppShell /></AppProvider>
}
