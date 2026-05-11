const WHITE_KEYS = ['C', 'D', 'E', 'F', 'G', 'A', 'B']
// Index of the left white key for each black key.
// Black key left edge = (leftWhiteIndex + 0.7) * wPct,
// which centers the key on the C–D / D–E / F–G / G–A / A–B boundary.
const BLACK_KEY_POSITIONS: Record<string, number> = {
  'Db': 0, 'Eb': 1, 'F#': 3, 'Ab': 4, 'Bb': 5,
}
const ENHARMONIC: Record<string, string> = {
  'C#': 'Db', 'D#': 'Eb', 'Gb': 'F#', 'G#': 'Ab', 'A#': 'Bb',
  'E#': 'F',  'B#': 'C',  'Cb': 'B',  'Fb': 'E',
}

function isHighlighted(note: string, highlighted: string[]): boolean {
  return highlighted.some(h => h === note || ENHARMONIC[h] === note || ENHARMONIC[note] === h)
}

interface Props {
  highlightedKeys: string[]
  onKeyClick: ((note: string) => void) | undefined
}

export function KeyboardVisual({ highlightedKeys, onKeyClick }: Props) {
  const wPct = 100 / 7
  return (
    <div className="relative w-full max-w-xs mx-auto h-24 select-none">
      {WHITE_KEYS.map((note, i) => {
        const lit = isHighlighted(note, highlightedKeys)
        return (
          <button
            key={note}
            data-white-key=""
            data-highlighted={lit}
            onClick={() => onKeyClick?.(note)}
            className={`absolute bottom-0 border border-gray-600 rounded-b transition-all
              ${lit ? 'bg-blue-300 shadow-[0_0_10px_3px_rgba(147,197,253,0.7)]' : 'bg-gray-100 hover:bg-gray-200'}
              ${onKeyClick ? 'cursor-pointer' : 'cursor-default'}`}
            style={{ left: `${i * wPct}%`, width: `${wPct}%`, height: '100%' }}
          />
        )
      })}
      {Object.entries(BLACK_KEY_POSITIONS).map(([note, pos]) => {
        const lit = isHighlighted(note, highlightedKeys)
        return (
          <button
            key={note}
            data-black-key=""
            data-highlighted={lit}
            onClick={() => onKeyClick?.(note)}
            className={`absolute top-0 z-10 rounded-b transition-all
              ${lit ? 'bg-blue-500 shadow-[0_0_10px_3px_rgba(96,165,250,0.8)]' : 'bg-gray-900 hover:bg-gray-700'}
              ${onKeyClick ? 'cursor-pointer' : 'cursor-default'}`}
            style={{ left: `${(pos + 0.7) * wPct}%`, width: `${wPct * 0.6}%`, height: '60%' }}
          />
        )
      })}
    </div>
  )
}
