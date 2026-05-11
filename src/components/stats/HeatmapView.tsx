import { ALL_KEYS } from '../../data/musicTheory'
import { getAllKeyStats, getKeyAccuracy } from '../../services/statsService'

function colorClass(acc: number, attempts: number): string {
  if (attempts === 0) return 'bg-gray-700 text-gray-500'
  if (acc >= 80) return 'bg-green-800 text-green-300'
  if (acc >= 60) return 'bg-yellow-800 text-yellow-300'
  return 'bg-red-900 text-red-300'
}

export function HeatmapView() {
  const stats = getAllKeyStats()
  return (
    <div className="flex-1 overflow-auto p-6">
      <h2 className="text-xl font-bold mb-4 text-white">各调正确率</h2>
      <div className="grid grid-cols-4 gap-3">
        {ALL_KEYS.map(key => {
          const s = stats[key]
          const acc = getKeyAccuracy(key)
          return (
            <div key={key} className={`${colorClass(acc, s.attempts)} rounded-xl p-4 text-center`}>
              <div className="font-bold text-lg">{key}</div>
              <div className="text-sm">{s.attempts > 0 ? `${acc}%` : '—'}</div>
              <div className="text-xs opacity-60">{s.attempts} 题</div>
            </div>
          )
        })}
      </div>
      <div className="mt-6 flex gap-4 text-xs text-gray-500">
        <span><span className="inline-block w-3 h-3 rounded bg-green-800 mr-1"/>≥80%</span>
        <span><span className="inline-block w-3 h-3 rounded bg-yellow-800 mr-1"/>60-79%</span>
        <span><span className="inline-block w-3 h-3 rounded bg-red-900 mr-1"/>&lt;60%</span>
        <span><span className="inline-block w-3 h-3 rounded bg-gray-700 mr-1"/>未练习</span>
      </div>
    </div>
  )
}
