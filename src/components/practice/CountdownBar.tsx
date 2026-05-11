interface Props { progress: number; active: boolean }

export function CountdownBar({ progress, active }: Props) {
  if (!active) return null
  const hue = Math.round(progress * 120)
  return (
    <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-none"
        style={{ width: `${progress * 100}%`, backgroundColor: `hsl(${hue},80%,50%)` }}
      />
    </div>
  )
}
