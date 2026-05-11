const HOTKEYS = ['1', '2', '3', '4']

interface Props {
  options: string[]
  onSelect: (index: number) => void
  selected: number | null
  correctIndex: number
  showResult: boolean
}

export function AnswerOptions({ options, onSelect, selected, correctIndex, showResult }: Props) {
  function cls(i: number): string {
    const base = 'w-full p-4 rounded-xl text-base font-semibold border-2 transition-all min-h-[56px] text-left'
    if (!showResult) return `${base} border-gray-600 bg-gray-800 hover:bg-gray-700 hover:border-blue-400 active:scale-95`
    if (i === correctIndex) return `${base} border-green-500 bg-green-900 text-green-300`
    if (i === selected) return `${base} border-red-500 bg-red-900 text-red-300`
    return `${base} border-gray-700 bg-gray-800 text-gray-500`
  }

  return (
    <div className="grid grid-cols-2 gap-3 w-full">
      {options.map((opt, i) => (
        <button key={i} className={cls(i)} onClick={() => !showResult && onSelect(i)} disabled={showResult}>
          <span className="text-xs text-gray-400 mr-2">{HOTKEYS[i]}</span>
          {opt}
        </button>
      ))}
    </div>
  )
}
